'use client';

import { useEffect, useRef, useState } from 'react';

export interface PromoteOrigin {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface PromoteFlightData {
  id: number;
  taskId: string;
  text: string;
  origin: PromoteOrigin;
}

interface PromoteFlightProps {
  flight: PromoteFlightData | null;
  onLanded: (taskId: string) => void;
  onDone: () => void;
}

interface GhostBox {
  from: PromoteOrigin;
  to: { left: number; top: number; width: number; height: number };
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Khoảnh khắc chuyển động duy nhất của NexTask: tờ note bay từ bảng trắng
 * sang thẻ Kanban vừa được tạo. Tôn trọng prefers-reduced-motion.
 */
export function PromoteFlight({ flight, onLanded, onDone }: PromoteFlightProps) {
  const [ghost, setGhost] = useState<GhostBox | null>(null);
  const ghostRef = useRef<HTMLDivElement | null>(null);

  // Chờ thẻ đích xuất hiện trong DOM (kể cả khi panel vừa được mở lại trên màn hẹp).
  useEffect(() => {
    if (!flight) {
      setGhost(null);
      return;
    }
    if (prefersReducedMotion()) {
      setGhost(null);
      onLanded(flight.taskId);
      onDone();
      return;
    }

    let cancelled = false;
    let frame = 0;
    let attempts = 0;

    const waitForTarget = () => {
      if (cancelled) return;
      const target = document.querySelector<HTMLElement>(`[data-task-id="${flight.taskId}"]`);
      if (!target) {
        attempts += 1;
        if (attempts > 45) {
          onLanded(flight.taskId);
          onDone();
          return;
        }
        frame = requestAnimationFrame(waitForTarget);
        return;
      }
      target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      frame = requestAnimationFrame(() => {
        if (cancelled) return;
        const rect = target.getBoundingClientRect();
        setGhost({
          from: flight.origin,
          to: { left: rect.left, top: rect.top, width: rect.width, height: rect.height },
        });
      });
    };

    waitForTarget();
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [flight, onLanded, onDone]);

  // Bay tờ note theo đường vòng rồi báo "đã chạm thẻ" để thẻ sáng viền vàng.
  useEffect(() => {
    if (!flight || !ghost) return;
    const node = ghostRef.current;
    if (!node) return;

    const { from, to } = ghost;
    const startX = from.left;
    const startY = from.top;
    const endX = to.left + to.width / 2 - from.width * 0.3;
    const endY = to.top + to.height / 2 - from.height * 0.3;
    const dx = endX - startX;
    const dy = endY - startY;

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      setGhost(null);
      onLanded(flight.taskId);
      onDone();
    };

    const animation = node.animate(
      [
        { transform: `translate(${startX}px, ${startY}px) rotate(-2deg) scale(1)`, opacity: 1 },
        {
          transform: `translate(${startX + dx * 0.5}px, ${startY + dy * 0.5 - 34}px) rotate(3deg) scale(0.82)`,
          opacity: 1,
          offset: 0.55,
        },
        {
          transform: `translate(${endX}px, ${endY}px) rotate(0deg) scale(0.5)`,
          opacity: 0.9,
        },
      ],
      { duration: 720, easing: 'cubic-bezier(0.3, 0.7, 0.25, 1)', fill: 'forwards' },
    );
    animation.addEventListener('finish', finish);
    animation.addEventListener('cancel', finish);
    const timer = window.setTimeout(finish, 1000);

    return () => {
      finished = true;
      window.clearTimeout(timer);
      animation.removeEventListener('finish', finish);
      animation.removeEventListener('cancel', finish);
      animation.cancel();
    };
  }, [flight, ghost, onLanded, onDone]);

  if (!flight || !ghost) return null;

  return (
    <div
      ref={ghostRef}
      aria-hidden="true"
      className="promote-ghost"
      style={{
        width: ghost.from.width,
        height: ghost.from.height,
        opacity: 0,
      }}
    >
      <span className="line-clamp-3">{flight.text}</span>
    </div>
  );
}
