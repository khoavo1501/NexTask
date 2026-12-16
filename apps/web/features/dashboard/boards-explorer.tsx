'use client';

import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { IconGrid, IconList, IconSearch, IconX } from '../../components/icons';
import { normalizeText } from '../../lib/search-text';
import { BoardCard } from './board-card';
import { NewUserEmpty } from './new-user-empty';
import type { BoardRole, DashboardBoard } from './types';

type ViewMode = 'grid' | 'list';
type RoleFilter = 'all' | BoardRole;
type SortMode = 'recent' | 'name';

const VIEW_STORAGE_KEY = 'nextask-boards-view';
const VIEW_COOKIE_KEY = 'nextask-boards-view';

const ROLE_OPTIONS: ReadonlyArray<{ value: RoleFilter; label: string }> = [
  { value: 'all', label: 'Tất cả' },
  { value: 'owner', label: 'Chủ board' },
  { value: 'member', label: 'Thành viên' },
];

function persistView(view: ViewMode) {
  try {
    window.localStorage.setItem(VIEW_STORAGE_KEY, view);
  } catch {
    // Trình duyệt chặn localStorage: vẫn nhớ trong cookie cho lần tải sau nếu được.
  }
  try {
    document.cookie = `${VIEW_COOKIE_KEY}=${view}; path=/; max-age=31536000; samesite=lax`;
  } catch {
    // Bỏ qua khi cookie bị chặn.
  }
}

interface BoardsExplorerProps {
  boards: DashboardBoard[];
  initialView: ViewMode;
}

export function BoardsExplorer({ boards, initialView }: BoardsExplorerProps) {
  const [items, setItems] = useState(boards);
  const [query, setQuery] = useState('');
  const [role, setRole] = useState<RoleFilter>('all');
  const [sort, setSort] = useState<SortMode>('recent');
  const [view, setView] = useState<ViewMode>(initialView);
  const searchRef = useRef<HTMLInputElement | null>(null);
  const deferredQuery = useDeferredValue(query);

  useEffect(() => {
    setItems(boards);
  }, [boards]);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(VIEW_STORAGE_KEY);
      if (stored === 'grid' || stored === 'list') {
        setView((current) => (current === stored ? current : stored));
      }
    } catch {
      // Không đọc được localStorage: giữ view server đã chọn.
    }
  }, []);

  const tokens = useMemo(
    () => normalizeText(deferredQuery).split(/\s+/).filter(Boolean),
    [deferredQuery],
  );

  const filtered = useMemo(() => {
    const matched = items.filter((board) => {
      if (role !== 'all' && board.role !== role) return false;
      if (tokens.length === 0) return true;
      const haystack = normalizeText(board.name);
      return tokens.every((token) => haystack.includes(token));
    });
    if (sort === 'name') {
      return matched.sort((a, b) => a.name.localeCompare(b.name, 'vi', { sensitivity: 'base' }));
    }
    return matched.sort((a, b) => {
      if (a.updatedAt !== b.updatedAt) return a.updatedAt < b.updatedAt ? 1 : -1;
      return a.name.localeCompare(b.name, 'vi', { sensitivity: 'base' });
    });
  }, [items, role, sort, tokens]);

  const hasFilter = tokens.length > 0 || role !== 'all';

  function changeView(next: ViewMode) {
    setView(next);
    persistView(next);
  }

  function clearFilters() {
    setQuery('');
    setRole('all');
    searchRef.current?.focus();
  }

  function handleRenamed(id: string, next: { name: string; version: number }) {
    setItems((current) =>
      current.map((board) =>
        board.id === id ? { ...board, name: next.name, version: next.version } : board,
      ),
    );
  }

  return (
    <section aria-labelledby="board-list-title" className="order-1 min-w-0">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2
          id="board-list-title"
          className="font-display text-[20px] font-semibold tracking-[-0.01em] text-ink sm:text-[22px]"
        >
          Tiếp tục làm việc
        </h2>
        {items.length > 0 ? (
          <span className="text-[12.5px] tabular-nums text-ink-3">
            {hasFilter ? `${filtered.length}/${items.length} board` : `${items.length} board`}
          </span>
        ) : null}
      </div>

      {items.length === 0 ? (
        <NewUserEmpty />
      ) : (
        <>
          <div
            role="search"
            aria-label="Tìm và lọc board"
            className="mt-3 flex flex-wrap items-center gap-2 rounded-[10px] border border-line bg-surface p-2.5"
          >
            <div className="relative min-w-[170px] flex-1 basis-[200px]">
              <label htmlFor="board-filter-search" className="sr-only">
                Tìm board trong danh sách
              </label>
              <IconSearch
                aria-hidden="true"
                className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-ink-3"
              />
              <input
                ref={searchRef}
                id="board-filter-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Tìm trong danh sách…"
                maxLength={80}
                autoComplete="off"
                className="field field-sm w-full pl-8"
              />
            </div>

            <div
              role="group"
              aria-label="Lọc theo vai trò"
              className="flex items-center gap-0.5 rounded-[8px] border border-line bg-surface p-0.5"
            >
              {ROLE_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={role === option.value}
                  onClick={() => setRole(option.value)}
                  className="tab-btn px-2.5"
                >
                  {option.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="board-sort" className="sr-only">
                Sắp xếp board
              </label>
              <select
                id="board-sort"
                value={sort}
                onChange={(event) => setSort(event.target.value === 'name' ? 'name' : 'recent')}
                className="field field-sm w-auto"
              >
                <option value="recent">Gần đây</option>
                <option value="name">Tên A–Z</option>
              </select>

              <div
                role="group"
                aria-label="Kiểu hiển thị"
                className="flex items-center gap-0.5 rounded-[8px] border border-line bg-surface p-0.5"
              >
                <button
                  type="button"
                  aria-pressed={view === 'grid'}
                  aria-label="Xem dạng lưới"
                  title="Dạng lưới"
                  onClick={() => changeView('grid')}
                  className="tab-btn w-8 px-0"
                >
                  <IconGrid className="size-4" />
                </button>
                <button
                  type="button"
                  aria-pressed={view === 'list'}
                  aria-label="Xem dạng danh sách"
                  title="Dạng danh sách"
                  onClick={() => changeView('list')}
                  className="tab-btn w-8 px-0"
                >
                  <IconList className="size-4" />
                </button>
              </div>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div
              role="status"
              className="mt-3 rounded-[10px] border border-dashed border-line-strong bg-surface/70 px-5 py-8 text-center"
            >
              <div
                aria-hidden="true"
                className="mx-auto grid size-10 place-items-center rounded-full border border-line bg-surface-2 text-ink-3"
              >
                <IconSearch className="size-4" />
              </div>
              <p className="mt-3 font-display text-[17px] font-semibold text-ink">
                Không có board nào khớp bộ lọc.
              </p>
              <p className="mx-auto mt-1.5 max-w-[44ch] text-[13px] leading-relaxed text-ink-2">
                Thử từ khoá ngắn hơn, bỏ dấu tiếng Việt hoặc xem lại tất cả board của bạn.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="btn btn-secondary btn-sm mt-4"
              >
                <IconX className="size-3.5" />
                Xoá bộ lọc
              </button>
            </div>
          ) : view === 'grid' ? (
            <ul className="mt-3 grid items-stretch gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {filtered.map((board, index) => (
                <li key={board.id} className="min-w-0">
                  <BoardCard board={board} view="grid" index={index} onRenamed={handleRenamed} />
                </li>
              ))}
            </ul>
          ) : (
            <ul className="mt-3 flex flex-col gap-2.5">
              {filtered.map((board, index) => (
                <li key={board.id} className="min-w-0">
                  <BoardCard board={board} view="list" index={index} onRenamed={handleRenamed} />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
