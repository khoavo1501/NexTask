'use client';

import { useEffect, useState } from 'react';
import { IconCalendar } from '../../components/icons';
import { dueMeta, formatDay, formatMediumDateTime } from '../../lib/display';
import { dueToneClass } from '../../lib/task-presentation';

function relativeLabel(iso: string, nowMs: number): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const diffMs = nowMs - date.getTime();
  if (diffMs < 0) return formatMediumDateTime(iso);
  const seconds = Math.floor(diffMs / 1000);
  if (seconds < 45) return 'vừa xong';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${Math.max(1, minutes)} phút trước`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} giờ trước`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} ngày trước`;
  if (days < 30) return `${Math.floor(days / 7)} tuần trước`;
  const day = formatDay(iso);
  return day === 'Invalid Date' ? iso : day;
}

interface RelativeTimeProps {
  iso: string;
  className?: string;
}

/**
 * Thời gian tương đối, chỉ đổi sau khi mount để không lệch hydration.
 * Trước đó hiển thị ngày tuyệt đối theo UTC (cùng độ dài với bản server) và
 * tooltip giờ tuyệt đối theo múi giờ người xem sau khi mount.
 */
export function RelativeTime({ iso, className }: RelativeTimeProps) {
  const [state, setState] = useState<{ label: string; title: string | null }>(() => {
    const day = formatDay(iso);
    return { label: day === 'Invalid Date' ? iso : day, title: null };
  });

  useEffect(() => {
    const update = () => {
      setState({ label: relativeLabel(iso, Date.now()), title: formatMediumDateTime(iso) });
    };
    update();
    const timer = setInterval(update, 60_000);
    return () => clearInterval(timer);
  }, [iso]);

  return (
    <time dateTime={iso} title={state.title ?? undefined} className={className}>
      {state.label}
    </time>
  );
}

function fallbackDueLabel(iso: string): string {
  const day = formatDay(iso);
  if (day === 'Invalid Date') return `Hạn ${iso}`;
  const [dd, mm] = day.split('/');
  return dd && mm ? `Hạn ${dd}/${mm}` : `Hạn ${day}`;
}

interface DueBadgeProps {
  iso: string;
  className?: string;
}

/** Nhãn hạn hoàn thành, đổi sang cách nói địa phương sau khi mount. */
export function DueBadge({ iso, className = '' }: DueBadgeProps) {
  const [state, setState] = useState<{
    label: string;
    tone: 'overdue' | 'today' | 'soon' | 'later';
    title: string;
  }>(() => ({
    label: fallbackDueLabel(iso),
    tone: 'later',
    title: `Hạn hoàn thành: ${formatDay(iso)}`,
  }));

  useEffect(() => {
    const meta = dueMeta(iso);
    setState({ label: meta.label, tone: meta.tone, title: `Hạn hoàn thành: ${meta.full}` });
  }, [iso]);

  return (
    <span
      title={state.title}
      className={`inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-medium tabular-nums ${dueToneClass[state.tone]} ${className}`}
    >
      <IconCalendar className="size-3 shrink-0" />
      {state.label}
    </span>
  );
}

function greetingForHour(hour: number): string {
  if (hour >= 5 && hour < 11) return 'Chào buổi sáng';
  if (hour >= 11 && hour < 13) return 'Chào buổi trưa';
  if (hour >= 13 && hour < 18) return 'Chào buổi chiều';
  return 'Chào buổi tối';
}

interface GreetingProps {
  userName: string | null;
}

/** Lời chào theo giờ địa phương của người xem; bản server dùng lời chào trung tính. */
export function Greeting({ userName }: GreetingProps) {
  const [greeting, setGreeting] = useState('Xin chào');

  useEffect(() => {
    setGreeting(greetingForHour(new Date().getHours()));
  }, []);

  const name = userName?.trim();
  return (
    <h1 className="font-display text-[28px] font-semibold leading-tight tracking-[-0.015em] text-ink sm:text-[34px]">
      <span className="sr-only">Board của bạn. </span>
      {greeting}
      {name ? `, ${name}` : ''}
    </h1>
  );
}
