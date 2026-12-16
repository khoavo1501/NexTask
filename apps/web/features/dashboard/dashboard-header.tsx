'use client';

import type { UserDto } from '@nextask/contracts';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { BrandMark } from '../../components/brand-mark';
import { IconCheck, IconPlus, IconSearch } from '../../components/icons';
import { CommandPalette } from './command-palette';
import type { DashboardBoard, DashboardTask } from './types';
import { UserMenu } from './user-menu';

interface DashboardHeaderProps {
  user: UserDto | null;
  boards: DashboardBoard[];
  tasks: DashboardTask[];
}

export function DashboardHeader({ user, boards, tasks }: DashboardHeaderProps) {
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-board/95 backdrop-blur supports-[backdrop-filter]:bg-board/85">
        <div className="mx-auto flex h-14 w-full max-w-[1280px] items-center gap-2 px-3 sm:gap-3 sm:px-6 lg:px-8">
          <Link
            href="/"
            aria-label="NexTask — board của bạn"
            title="NexTask — board của bạn"
            className="inline-flex shrink-0 items-center rounded-[6px] text-ink"
          >
            <span className="sm:hidden">
              <BrandMark compact />
            </span>
            <span className="hidden sm:inline">
              <BrandMark />
            </span>
          </Link>

          <div className="flex min-w-0 flex-1 items-center justify-center px-0.5 sm:px-2 lg:px-6">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="hidden h-9 w-full max-w-[420px] items-center gap-2 rounded-[8px] border border-line bg-surface px-3 text-left text-[12.5px] text-ink-3 transition-colors hover:border-line-strong hover:text-ink-2 md:flex"
            >
              <IconSearch className="size-3.5 shrink-0" />
              <span className="min-w-0 flex-1 truncate">Tìm board, nhiệm vụ…</span>
              <kbd className="shrink-0 rounded-[4px] border border-line bg-surface-2 px-1.5 py-0.5 font-sans text-[10.5px] font-semibold text-ink-3">
                Ctrl K
              </kbd>
            </button>
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Tìm kiếm board và nhiệm vụ"
              title="Tìm kiếm (Ctrl+K)"
              className="btn-icon md:hidden"
            >
              <IconSearch className="size-4" />
            </button>
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
            <a
              href="#board-name"
              className="inline-flex h-8 items-center justify-center gap-1.5 rounded-[7px] border border-note-line bg-note px-2.5 text-[12.5px] font-semibold text-note-ink shadow-[1px_2px_0_rgba(16,28,36,0.16)] transition-colors hover:bg-note-paper"
            >
              <IconPlus className="size-3.5" />
              Tạo board
            </a>
            <Link
              href="/my-tasks"
              aria-label="Nhiệm vụ của tôi"
              title="Nhiệm vụ của tôi"
              className="btn btn-ghost btn-sm px-2 sm:px-2.5"
            >
              <IconCheck className="size-3.5" />
              <span className="hidden lg:inline">Nhiệm vụ của tôi</span>
            </Link>
            <UserMenu user={user} />
          </div>
        </div>
      </header>

      {paletteOpen ? (
        <CommandPalette boards={boards} tasks={tasks} onClose={() => setPaletteOpen(false)} />
      ) : null}
    </>
  );
}
