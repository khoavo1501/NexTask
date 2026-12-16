'use client';

import { useRouter } from 'next/navigation';
import { useDeferredValue, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { IconArrowRight, IconColumns, IconSearch } from '../../components/icons';
import { Modal } from '../../components/ui/modal';
import { normalizeText } from '../../lib/search-text';
import { priorityLabels, priorityTone } from '../../lib/task-presentation';
import type { DashboardBoard, DashboardTask } from './types';

type ResultItem =
  | { kind: 'board'; id: string; board: DashboardBoard }
  | { kind: 'task'; id: string; task: DashboardTask };

const MAX_BOARDS = 5;
const MAX_TASKS = 6;

interface CommandPaletteProps {
  boards: DashboardBoard[];
  tasks: DashboardTask[];
  onClose: () => void;
}

export function CommandPalette({ boards, tasks, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const deferredQuery = useDeferredValue(query);
  const listRef = useRef<HTMLDivElement | null>(null);

  const tokens = useMemo(
    () => normalizeText(deferredQuery).split(/\s+/).filter(Boolean),
    [deferredQuery],
  );
  const searching = tokens.length > 0;

  const results = useMemo<ResultItem[]>(() => {
    const sortedBoards = [...boards].sort((a, b) => {
      if (a.updatedAt !== b.updatedAt) return a.updatedAt < b.updatedAt ? 1 : -1;
      return a.name.localeCompare(b.name, 'vi');
    });
    const matchingBoards = sortedBoards.filter((board) => {
      if (!searching) return true;
      const haystack = normalizeText(board.name);
      return tokens.every((token) => haystack.includes(token));
    });
    const matchingTasks = tasks.filter((task) => {
      if (!searching) return false;
      const haystack = normalizeText(`${task.title} ${task.boardName}`);
      return tokens.every((token) => haystack.includes(token));
    });

    const items: ResultItem[] = matchingBoards
      .slice(0, searching ? MAX_BOARDS : 4)
      .map((board) => ({ kind: 'board', id: board.id, board }));
    for (const task of matchingTasks.slice(0, MAX_TASKS)) {
      items.push({ kind: 'task', id: task.id, task });
    }
    return items;
  }, [boards, tasks, searching, tokens]);

  useEffect(() => {
    setActiveIndex(0);
  }, [deferredQuery]);

  const activeItem = results[activeIndex];

  useEffect(() => {
    if (!activeItem) return;
    const element = document.getElementById(`palette-${activeItem.kind}-${activeItem.id}`);
    element?.scrollIntoView({ block: 'nearest' });
  }, [activeItem]);

  function openItem(item: ResultItem) {
    onClose();
    if (item.kind === 'board') router.push(`/boards/${item.board.id}`);
    else router.push(`/boards/${item.task.boardId}`);
  }

  function handleInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'ArrowDown') {
      if (results.length === 0) return;
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % results.length);
    } else if (event.key === 'ArrowUp') {
      if (results.length === 0) return;
      event.preventDefault();
      setActiveIndex((index) => (index - 1 + results.length) % results.length);
    } else if (event.key === 'Home') {
      if (results.length === 0) return;
      event.preventDefault();
      setActiveIndex(0);
    } else if (event.key === 'End') {
      if (results.length === 0) return;
      event.preventDefault();
      setActiveIndex(results.length - 1);
    } else if (event.key === 'Enter') {
      if (!activeItem) return;
      event.preventDefault();
      openItem(activeItem);
    }
  }

  const boardResults = results.filter(
    (item): item is Extract<ResultItem, { kind: 'board' }> => item.kind === 'board',
  );
  const taskResults = results.filter(
    (item): item is Extract<ResultItem, { kind: 'task' }> => item.kind === 'task',
  );

  function optionId(item: ResultItem): string {
    return `palette-${item.kind}-${item.id}`;
  }

  function renderOption(item: ResultItem, index: number) {
    const active = index === activeIndex;
    if (item.kind === 'board') {
      return (
        <div
          key={optionId(item)}
          id={optionId(item)}
          role="option"
          aria-selected={active}
          onMouseEnter={() => setActiveIndex(index)}
          onClick={() => openItem(item)}
          className={`flex cursor-pointer items-center gap-2.5 rounded-[7px] px-2.5 py-2 ${
            active ? 'bg-surface-2' : ''
          }`}
        >
          <span
            aria-hidden="true"
            className="grid size-7 shrink-0 place-items-center rounded-[6px] border border-line bg-surface text-ink-2"
          >
            <IconColumns className="size-3.5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13.5px] font-semibold text-ink">
              {item.board.name}
            </span>
            <span className="block text-[11.5px] text-ink-3">
              Board · {item.board.role === 'owner' ? 'Chủ board' : 'Thành viên'}
            </span>
          </span>
          <IconArrowRight
            aria-hidden="true"
            className={`size-3.5 shrink-0 ${active ? 'text-ink-2' : 'text-transparent'}`}
          />
        </div>
      );
    }
    const prio = priorityTone[item.task.priority];
    return (
      <div
        key={optionId(item)}
        id={optionId(item)}
        role="option"
        aria-selected={active}
        onMouseEnter={() => setActiveIndex(index)}
        onClick={() => openItem(item)}
        className={`flex cursor-pointer items-start gap-2.5 rounded-[7px] px-2.5 py-2 ${
          active ? 'bg-surface-2' : ''
        }`}
      >
        <span className="min-w-0 flex-1">
          <span className="block break-words text-[13.5px] font-semibold leading-snug text-ink">
            {item.task.title}
          </span>
          <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] text-ink-3">
            <span className="truncate">{item.task.boardName}</span>
            <span
              className={`inline-flex items-center rounded-[4px] border px-1.5 py-0.5 text-[10px] font-semibold leading-none ${prio.chip}`}
            >
              {priorityLabels[item.task.priority]}
            </span>
          </span>
        </span>
      </div>
    );
  }

  let runningIndex = 0;
  const boardOptions = boardResults.map((item) => {
    const index = runningIndex;
    runningIndex += 1;
    return renderOption(item, index);
  });
  const taskOptions = taskResults.map((item) => {
    const index = runningIndex;
    runningIndex += 1;
    return renderOption(item, index);
  });

  return (
    <Modal labelledBy="palette-title" onClose={onClose} size="lg">
      <div className="flex items-center gap-2.5 border-b border-line px-4 py-3">
        <IconSearch className="size-4 shrink-0 text-ink-3" />
        <h2 id="palette-title" className="sr-only">
          Tìm kiếm board và nhiệm vụ
        </h2>
        <input
          data-autofocus
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls="palette-results"
          aria-autocomplete="list"
          aria-activedescendant={activeItem ? optionId(activeItem) : undefined}
          aria-label="Tìm board hoặc nhiệm vụ"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={handleInputKeyDown}
          maxLength={80}
          autoComplete="off"
          spellCheck={false}
          placeholder="Tìm board hoặc nhiệm vụ của tôi…"
          className="min-w-0 flex-1 bg-transparent text-[15px] text-ink placeholder:text-ink-3"
        />
        <button type="button" onClick={onClose} className="btn btn-ghost btn-sm shrink-0">
          Đóng
        </button>
      </div>

      <div
        ref={listRef}
        id="palette-results"
        role="listbox"
        aria-label="Kết quả tìm kiếm"
        className="scroll-slim max-h-[min(60dvh,420px)] overflow-y-auto p-1.5"
      >
        {results.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <p className="font-display text-[16px] font-semibold text-ink">
              {searching
                ? 'Không tìm thấy board hoặc nhiệm vụ nào khớp.'
                : 'Chưa có board hoặc nhiệm vụ nào để tìm.'}
            </p>
            <p className="mx-auto mt-1.5 max-w-[42ch] text-[12.5px] leading-relaxed text-ink-2">
              {searching
                ? 'Thử từ khoá ngắn hơn, bỏ dấu hoặc tìm theo tên board.'
                : 'Tạo board đầu tiên rồi thêm note để bắt đầu.'}
            </p>
          </div>
        ) : (
          <>
            {boardOptions.length > 0 ? (
              <div role="group" aria-labelledby="palette-boards-title">
                <p
                  id="palette-boards-title"
                  className="px-2.5 pb-1 pt-1.5 text-[11px] font-semibold text-ink-3"
                >
                  {searching ? 'Board khớp' : 'Board gần đây'}
                </p>
                {boardOptions}
              </div>
            ) : null}
            {taskOptions.length > 0 ? (
              <div
                role="group"
                aria-labelledby="palette-tasks-title"
                className={boardOptions.length > 0 ? 'mt-1.5 border-t border-line pt-1' : ''}
              >
                <p
                  id="palette-tasks-title"
                  className="px-2.5 pb-1 pt-1.5 text-[11px] font-semibold text-ink-3"
                >
                  Nhiệm vụ của tôi
                </p>
                {taskOptions}
              </div>
            ) : null}
          </>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line px-4 py-2.5 text-[11.5px] text-ink-3">
        <span>
          <kbd className="rounded-[4px] border border-line bg-surface-2 px-1.5 py-0.5 font-sans text-[10.5px] font-semibold text-ink-2">
            ↑↓
          </kbd>{' '}
          chọn
        </span>
        <span>
          <kbd className="rounded-[4px] border border-line bg-surface-2 px-1.5 py-0.5 font-sans text-[10.5px] font-semibold text-ink-2">
            Enter
          </kbd>{' '}
          mở
        </span>
        <span>
          <kbd className="rounded-[4px] border border-line bg-surface-2 px-1.5 py-0.5 font-sans text-[10.5px] font-semibold text-ink-2">
            Esc
          </kbd>{' '}
          đóng
        </span>
      </div>
    </Modal>
  );
}
