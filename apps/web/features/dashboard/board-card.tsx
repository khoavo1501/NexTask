'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import {
  IconClock,
  IconColumns,
  IconEdit,
  IconMore,
  IconNote,
  IconUsers,
} from '../../components/icons';
import { initials } from '../../lib/display';
import { RenameBoardDialog } from '../workspace/rename-board-dialog';
import { RelativeTime } from './client-time';
import type { BoardRole, DashboardBoard } from './types';

const COVER_ACCENTS = [
  'var(--c-start)',
  'var(--c-continue)',
  'var(--c-high)',
  'var(--c-stop)',
  'var(--c-note)',
] as const;

function accentFor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 99991;
  }
  return COVER_ACCENTS[hash % COVER_ACCENTS.length]!;
}

function coverStyle(seed: string): CSSProperties {
  const accent = accentFor(seed);
  return {
    background: `linear-gradient(135deg, color-mix(in srgb, ${accent} 30%, var(--c-surface-2)) 0%, color-mix(in srgb, ${accent} 8%, var(--c-surface-2)) 100%)`,
  };
}

function RoleBadge({ role }: { role: BoardRole }) {
  return (
    <span
      className={`inline-flex items-center rounded-[5px] border px-1.5 py-0.5 text-[10.5px] font-semibold leading-none ${
        role === 'owner'
          ? 'border-line bg-surface-2 text-ink-2'
          : 'border-keep/25 bg-keep/10 text-keep'
      }`}
    >
      {role === 'owner' ? 'Chủ board' : 'Thành viên'}
    </span>
  );
}

function CoverDecor() {
  return (
    <span aria-hidden="true" className="absolute bottom-2 right-3 flex items-end gap-1">
      <span className="size-4 -rotate-6 rounded-[2px] border border-note-line bg-note shadow-[1px_1px_0_rgba(16,28,36,0.12)]" />
      <span className="h-5 w-5 rotate-3 rounded-[2px] border border-line bg-surface shadow-[1px_1px_0_rgba(16,28,36,0.12)]" />
      <span className="mb-0.5 h-3.5 w-3.5 -rotate-2 rounded-[2px] border border-line bg-surface-2 shadow-[1px_1px_0_rgba(16,28,36,0.12)]" />
    </span>
  );
}

function BoardCover({ seed }: { seed: string }) {
  return (
    <div
      aria-hidden="true"
      style={coverStyle(seed)}
      className="board-cover-grid relative h-[68px] overflow-hidden rounded-t-[11px] border-b border-line"
    >
      <CoverDecor />
    </div>
  );
}

function CompactCover({ seed }: { seed: string }) {
  return (
    <div
      aria-hidden="true"
      style={coverStyle(seed)}
      className="board-cover-grid relative grid size-11 shrink-0 place-items-center overflow-hidden rounded-[8px] border border-line"
    >
      <span className="size-4 -rotate-6 rounded-[2px] border border-note-line bg-note shadow-[1px_1px_0_rgba(16,28,36,0.12)]" />
    </div>
  );
}

function ColumnPreview({ board }: { board: DashboardBoard }) {
  if (board.columns.length === 0) return null;
  const visible = board.columns.slice(0, 4);
  const extra = board.columns.length - visible.length;
  return (
    <div className="mt-3">
      <p className="text-[11.5px] font-medium text-ink-3">Cột Kanban</p>
      <div className="mt-1.5 flex items-stretch gap-1.5">
        {visible.map((column) => (
          <span
            key={column.id}
            className="flex min-w-0 flex-1 flex-col gap-0.5 rounded-[5px] border border-line bg-surface-2 px-1.5 py-1"
          >
            <span className="flex min-w-0 items-center gap-1">
              <span
                aria-hidden="true"
                className={`size-1.5 shrink-0 rounded-full ${column.isDone ? 'bg-go' : 'bg-ink-3/50'}`}
              />
              <span className="truncate text-[10.5px] font-medium leading-tight text-ink-2">
                {column.name}
              </span>
            </span>
            <span className="text-[12.5px] font-semibold leading-tight tabular-nums text-ink">
              {column.taskCount === null ? '—' : column.taskCount}
            </span>
          </span>
        ))}
        {extra > 0 ? (
          <span
            title={`${extra} cột nữa`}
            className="grid shrink-0 place-items-center rounded-[5px] border border-dashed border-line-strong px-1.5 text-[11px] font-semibold tabular-nums text-ink-3"
          >
            +{extra}
          </span>
        ) : null}
      </div>
    </div>
  );
}

function BoardProgress({ board, compact = false }: { board: DashboardBoard; compact?: boolean }) {
  const done = board.taskDone;
  const total = board.taskTotal;
  if (done === null || total === null) {
    return <p className="text-[11.5px] leading-snug text-ink-3">Chưa tải được tiến độ task</p>;
  }
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  const safeMax = total > 0 ? total : 1;
  return (
    <div>
      {compact ? null : (
        <div className="flex items-baseline justify-between gap-2 text-[11.5px] leading-snug">
          <span className="font-medium text-ink-2">Tiến độ</span>
          <span className="tabular-nums text-ink-3">
            {total > 0 ? `${done}/${total} task đã xong` : 'Chưa có task'}
          </span>
        </div>
      )}
      <div
        role="progressbar"
        aria-label="Tiến độ task đã xong"
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={done}
        aria-valuetext={total > 0 ? `${done} trên ${total} task đã xong` : 'Chưa có task'}
        className={`${compact ? '' : 'mt-1.5 '}h-1.5 overflow-hidden rounded-full bg-ink/10`}
      >
        <span
          className="block h-full rounded-full bg-go motion-safe:transition-[width] motion-safe:duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
      {compact ? (
        <p className="mt-1 text-[11.5px] leading-snug tabular-nums text-ink-3">
          {total > 0 ? `${done}/${total} task đã xong` : 'Chưa có task'}
        </p>
      ) : null}
    </div>
  );
}

function Members({ board }: { board: DashboardBoard }) {
  const members = board.members;
  if (!members) {
    return (
      <span className="inline-flex items-center gap-1.5 text-[11.5px] text-ink-3">
        <IconUsers className="size-3.5 shrink-0" />
        {board.membersTotal} thành viên
      </span>
    );
  }
  if (members.length === 0) {
    return (
      <span className="inline-flex items-center gap-1.5 text-[11.5px] text-ink-3">
        <IconUsers className="size-3.5 shrink-0" />
        Chưa có thành viên
      </span>
    );
  }
  const visible = members.slice(0, 4);
  const extra = members.length - visible.length;
  return (
    <div role="group" aria-label={`${members.length} thành viên`} className="flex items-center">
      <div className="flex items-center gap-1">
        {visible.map((member) => (
          <span
            key={member.userId}
            title={`${member.name}${member.isMe ? ' (bạn)' : ''}${
              member.role === 'owner' ? ' · Chủ board' : ''
            }`}
            className={`inline-grid size-6 place-items-center rounded-full border text-[9.5px] font-semibold ${
              member.isMe ? 'border-ink bg-ink text-board' : 'border-line bg-surface-2 text-ink-2'
            }`}
          >
            {initials(member.name)}
          </span>
        ))}
        {extra > 0 ? (
          <span
            title={members
              .slice(4)
              .map((member) => member.name)
              .join(', ')}
            className="inline-grid size-6 place-items-center rounded-full border border-line bg-surface-2 text-[9.5px] font-semibold tabular-nums text-ink-2"
          >
            +{extra}
          </span>
        ) : null}
      </div>
    </div>
  );
}

function QuickActions({ board }: { board: DashboardBoard }) {
  const linkClass =
    'inline-flex h-7 items-center gap-1 rounded-[6px] border border-line bg-surface px-2 text-[11.5px] font-semibold text-ink-2 transition-colors hover:border-line-strong hover:bg-surface-2 hover:text-ink';
  return (
    <div className="board-card-actions flex flex-wrap items-center gap-1.5">
      <Link
        href={`/boards/${board.id}?view=whiteboard`}
        aria-label="Mở bảng trắng"
        title={`Mở bảng trắng — ${board.name}`}
        className={linkClass}
      >
        <IconNote className="size-3.5 shrink-0" />
        Bảng trắng
      </Link>
      <Link
        href={`/boards/${board.id}?view=kanban`}
        aria-label="Mở Kanban"
        title={`Mở Kanban — ${board.name}`}
        className={linkClass}
      >
        <IconColumns className="size-3.5 shrink-0" />
        Kanban
      </Link>
    </div>
  );
}

function BoardMenu({
  board,
  onRenamed,
}: {
  board: DashboardBoard;
  onRenamed: (id: string, next: { name: string; version: number }) => void;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [focusFirst, setFocusFirst] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    function handlePointerDown(event: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [open]);

  useEffect(() => {
    if (!open || !focusFirst) return;
    menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
    setFocusFirst(false);
  }, [open, focusFirst]);

  function closeAndFocus() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  function handleMenuKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      closeAndFocus();
    } else if (event.key === 'Tab') {
      setOpen(false);
    }
  }

  // Chỉ API đổi tên (owner) đã có; rời board / xoá board chưa có endpoint nên chưa hiện.
  if (board.role !== 'owner') return null;

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-label={`Hành động cho board ${board.name}`}
        title="Hành động khác"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? `board-menu-${board.id}` : undefined}
        onClick={() => {
          if (!open) setFocusFirst(true);
          setOpen((value) => !value);
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown') {
            event.preventDefault();
            setOpen(true);
            setFocusFirst(true);
          }
        }}
        className="btn-icon size-7 border border-line bg-surface/90 text-ink-2 backdrop-blur-sm hover:border-line-strong"
      >
        <IconMore className="size-4" />
      </button>

      {open ? (
        <div
          ref={menuRef}
          id={`board-menu-${board.id}`}
          role="menu"
          aria-label={`Hành động cho ${board.name}`}
          onKeyDown={handleMenuKeyDown}
          className="absolute right-0 top-[calc(100%+4px)] z-30 w-44 rounded-[9px] border border-line bg-surface p-1 shadow-[var(--shadow-float)]"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              setRenaming(true);
            }}
            className="flex w-full items-center gap-2 rounded-[6px] px-2.5 py-2 text-left text-[12.5px] font-medium text-ink-2 hover:bg-surface-2 hover:text-ink"
          >
            <IconEdit className="size-3.5 shrink-0" />
            Đổi tên board
          </button>
        </div>
      ) : null}

      {renaming ? (
        <RenameBoardDialog
          board={{ _id: board.id, name: board.name, version: board.version }}
          onClose={() => {
            setRenaming(false);
            triggerRef.current?.focus();
          }}
          onRenamed={(updated) => {
            onRenamed(board.id, { name: updated.name, version: updated.version });
            router.refresh();
          }}
          onConflict={() => {
            setRenaming(false);
            router.refresh();
          }}
        />
      ) : null}
    </div>
  );
}

interface BoardCardProps {
  board: DashboardBoard;
  view: 'grid' | 'list';
  index: number;
  onRenamed: (id: string, next: { name: string; version: number }) => void;
}

const CARD_BASE =
  'board-card board-card-enter relative border border-line bg-surface shadow-[var(--shadow-paper)] hover:border-line-strong hover:shadow-[var(--shadow-float)] motion-safe:transition-[transform,box-shadow,border-color] motion-safe:duration-200 motion-safe:hover:-translate-y-0.5';

function UpdatedAt({ iso }: { iso: string }) {
  return (
    <span className="inline-flex items-center gap-1 text-[11.5px] leading-none text-ink-3">
      <IconClock className="size-3 shrink-0" />
      <RelativeTime iso={iso} />
    </span>
  );
}

function TitleLink({ board }: { board: DashboardBoard }) {
  return (
    <Link
      href={`/boards/${board.id}`}
      className="rounded-[4px] text-ink after:absolute after:inset-0 after:z-[1] after:rounded-[12px] after:content-[''] focus-visible:outline-offset-2"
    >
      {board.name}
    </Link>
  );
}

export function BoardCard({ board, view, index, onRenamed }: BoardCardProps) {
  const stagger = { '--stagger': index } as CSSProperties;

  if (view === 'list') {
    return (
      <article style={stagger} className={`${CARD_BASE} flex flex-col gap-3 rounded-[10px] p-3.5`}>
        <div className="flex items-start gap-3">
          <CompactCover seed={board.id} />
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <h3 className="min-w-0 font-display text-[16px] font-semibold leading-snug tracking-[-0.01em]">
                <TitleLink board={board} />
              </h3>
              <div className="relative z-20 -mr-1 -mt-1 shrink-0">
                <BoardMenu board={board} onRenamed={onRenamed} />
              </div>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
              <RoleBadge role={board.role} />
              <UpdatedAt iso={board.updatedAt} />
            </div>
            <div className="mt-2.5 grid gap-x-4 gap-y-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,170px)] sm:items-end">
              <ColumnPreview board={board} />
              <BoardProgress board={board} compact />
            </div>
          </div>
        </div>
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-line/70 pt-2.5">
          <Members board={board} />
          <QuickActions board={board} />
        </div>
      </article>
    );
  }

  return (
    <article style={stagger} className={`${CARD_BASE} flex h-full flex-col rounded-[12px]`}>
      <BoardCover seed={board.id} />
      <div className="flex flex-1 flex-col p-4 pt-3.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="min-w-0 font-display text-[17px] font-semibold leading-snug tracking-[-0.01em]">
            <TitleLink board={board} />
          </h3>
          <div className="relative z-20 -mr-1 -mt-1 shrink-0">
            <BoardMenu board={board} onRenamed={onRenamed} />
          </div>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
          <RoleBadge role={board.role} />
          <UpdatedAt iso={board.updatedAt} />
        </div>

        <ColumnPreview board={board} />
        <div className="mt-3">
          <BoardProgress board={board} />
        </div>

        <div className="relative z-10 mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-line/70 pt-3">
          <Members board={board} />
          <QuickActions board={board} />
        </div>
      </div>
    </article>
  );
}
