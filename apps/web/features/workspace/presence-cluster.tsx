'use client';

import type { PresenceParticipant } from '@nextask/contracts';
import { useEffect, useRef, useState } from 'react';
import { IconChevronDown, IconUsers } from '../../components/icons';
import { initials } from '../../lib/display';

interface PresenceClusterProps {
  participants: PresenceParticipant[];
  status: 'connecting' | 'online' | 'offline';
  currentUserId: string;
}

const statusLabels = {
  connecting: 'Đang kết nối realtime…',
  online: 'Đã kết nối realtime',
  offline: 'Mất kết nối realtime — thay đổi có thể chưa đồng bộ',
} as const;

const statusDot = {
  connecting: 'bg-high',
  online: 'bg-go',
  offline: 'bg-halt',
} as const;

export function PresenceCluster({ participants, status, currentUserId }: PresenceClusterProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    function handlePointerDown(event: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const people = new Map<string, { userId: string; name: string; color: string }>();
  for (const participant of participants) {
    if (!people.has(participant.userId)) {
      people.set(participant.userId, {
        userId: participant.userId,
        name: participant.name,
        color: participant.color,
      });
    }
  }
  const list = [...people.values()];
  const visible = list.slice(0, 4);
  const extra = list.length - visible.length;

  return (
    <div ref={rootRef} className="relative flex items-center gap-1.5">
      <span
        title={statusLabels[status]}
        className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-2 py-1 pl-2 pr-2.5 text-[11.5px] font-medium text-ink-2"
      >
        <span className={`size-2 rounded-full ${statusDot[status]}`} aria-hidden="true" />
        <span className="sr-only">{statusLabels[status]}.</span>
        <span aria-hidden="true" className="tabular-nums">
          {list.length > 0 ? `${list.length} người` : 'Chỉ bạn'}
        </span>
      </span>

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label={`Xem ai đang ở trên board (${list.length} người)`}
        title="Xem ai đang ở trên board"
        className="inline-flex h-8 items-center gap-1 rounded-full border border-line bg-surface pl-1 pr-1.5 transition-colors hover:border-line-strong"
      >
        {visible.length > 0 ? (
          <span className="flex -space-x-1.5">
            {visible.map((person) => (
              <span
                key={person.userId}
                title={person.name}
                className="grid size-6 place-items-center rounded-full border-2 bg-surface text-[10px] font-bold text-ink"
                style={{ borderColor: person.color }}
              >
                {initials(person.name)}
              </span>
            ))}
          </span>
        ) : (
          <span className="grid size-6 place-items-center rounded-full bg-surface-2 text-ink-2">
            <IconUsers className="size-3.5" />
          </span>
        )}
        {extra > 0 ? (
          <span className="text-[11px] font-semibold tabular-nums text-ink-2">+{extra}</span>
        ) : null}
        <span className="sr-only">Xem ai đang ở trên board</span>
        <IconChevronDown className="size-3.5 text-ink-3" />
      </button>

      {open ? (
        <div className="absolute right-0 top-[calc(100%+8px)] z-40 w-[240px] rounded-[10px] border border-line bg-surface p-2 shadow-[var(--shadow-float)]">
          <p className="px-2 pb-1 pt-1 text-[12px] font-semibold text-ink">
            Đang ở trên board ({list.length})
          </p>
          {list.length === 0 ? (
            <p className="px-2 py-1.5 text-[12.5px] leading-relaxed text-ink-3">
              Chưa có ai khác trong phiên này. Mời đồng đội vào board để thấy họ xuất hiện ở đây.
            </p>
          ) : (
            <ul className="max-h-60 overflow-y-auto">
              {list.map((person) => (
                <li
                  key={person.userId}
                  className="flex items-center gap-2 rounded-[6px] px-2 py-1.5 text-[13px] text-ink"
                >
                  <span
                    aria-hidden="true"
                    className="size-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: person.color }}
                  />
                  <span className="min-w-0 flex-1 truncate">{person.name}</span>
                  {person.userId === currentUserId ? (
                    <span className="rounded-[4px] border border-line bg-surface-2 px-1.5 py-0.5 text-[10.5px] font-semibold text-ink-2">
                      Bạn
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
          <p className="mt-1 border-t border-line px-2 pb-1 pt-2 text-[11.5px] leading-snug text-ink-3">
            {statusLabels[status]}.
          </p>
        </div>
      ) : null}
    </div>
  );
}
