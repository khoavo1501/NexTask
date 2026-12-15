export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '?';
  const lastTwo =
    words.length >= 2 ? [words[words.length - 2] ?? '', words[words.length - 1] ?? ''] : words;
  return lastTwo
    .map((word) => Array.from(word)[0] ?? '')
    .join('')
    .toUpperCase();
}

export function formatShortDateTime(value: string): string {
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

export function formatMediumDateTime(value: string): string {
  return new Intl.DateTimeFormat('vi-VN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

export function formatTime(value: string): string {
  return new Intl.DateTimeFormat('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

export function formatDay(value: string): string {
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(value));
}

export interface DueMeta {
  label: string;
  full: string;
  tone: 'overdue' | 'today' | 'soon' | 'later';
}

function startOfLocalDayUtcMs(date: Date): number {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
}

export function dueMeta(dueDate: string): DueMeta {
  const due = new Date(dueDate);
  const full = formatDay(dueDate);
  const today = startOfLocalDayUtcMs(new Date());
  const dueDay = Date.UTC(due.getUTCFullYear(), due.getUTCMonth(), due.getUTCDate());
  const days = Math.round((dueDay - today) / 86_400_000);

  if (days < 0) {
    return {
      label: days === -1 ? 'Quá hạn 1 ngày' : `Quá hạn ${Math.abs(days)} ngày`,
      full,
      tone: 'overdue',
    };
  }
  if (days === 0) return { label: 'Hạn hôm nay', full, tone: 'today' };
  if (days === 1) return { label: 'Hạn ngày mai', full, tone: 'soon' };
  if (days <= 3) return { label: `Còn ${days} ngày`, full, tone: 'soon' };

  const now = new Date();
  const short = new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    ...(due.getUTCFullYear() !== now.getFullYear() ? { year: '2-digit' as const } : {}),
    timeZone: 'UTC',
  }).format(due);
  return { label: `Hạn ${short}`, full, tone: 'later' };
}
