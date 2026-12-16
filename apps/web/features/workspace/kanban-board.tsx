'use client';

import type { BoardDto, BoardMemberDetailDto, TaskDto, TaskPriority } from '@nextask/contracts';
import { useEffect, useRef, useState } from 'react';
import { EmptyState } from '../../components/empty-state';
import { IconAlert, IconCalendar, IconCheck, IconPlus, IconSearch } from '../../components/icons';
import { EmptyKanbanIllustration } from '../../components/illustrations';
import { dueMeta, initials } from '../../lib/display';
import {
  dueToneClass,
  priorityLabels,
  priorityOptions,
  priorityTone,
} from '../../lib/task-presentation';

export interface KanbanFilters {
  q: string;
  assigneeId: string;
  priority: '' | TaskPriority;
}

interface KanbanBoardProps {
  board: BoardDto;
  tasks: TaskDto[];
  members: BoardMemberDetailDto[];
  filters: KanbanFilters;
  hasMore: boolean;
  loadingMore: boolean;
  loadingFilters?: boolean;
  landedTaskId?: string | null;
  onLoadMore: () => void;
  onFiltersChange: (filters: KanbanFilters) => void;
  onEditTask: (task: TaskDto) => void;
  onDemoteTask: (task: TaskDto) => void;
  onCreateTask: (columnId: string) => void;
  onMoveTask: (
    taskId: string,
    columnId: string,
    beforeTaskId: string | null,
    expectedVersion: number,
  ) => Promise<void>;
}

export function KanbanBoard({
  board,
  tasks,
  members,
  filters,
  hasMore,
  loadingMore,
  loadingFilters = false,
  landedTaskId = null,
  onLoadMore,
  onFiltersChange,
  onEditTask,
  onDemoteTask,
  onCreateTask,
  onMoveTask,
}: KanbanBoardProps) {
  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<string | null>(null);
  const [dragOverTaskId, setDragOverTaskId] = useState<string | null>(null);
  // Ô tìm kiếm giữ giá trị cục bộ để gõ không re-render toàn bộ board; chỉ gửi
  // bộ lọc lên sau khi người dùng ngừng gõ, còn select thì áp dụng ngay.
  const [query, setQuery] = useState(filters.q);
  const queryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const filtersRef = useRef(filters);
  filtersRef.current = filters;
  const onFiltersChangeRef = useRef(onFiltersChange);
  onFiltersChangeRef.current = onFiltersChange;

  useEffect(() => {
    if (queryTimerRef.current) return;
    setQuery(filters.q);
  }, [filters.q]);

  useEffect(
    () => () => {
      if (queryTimerRef.current) clearTimeout(queryTimerRef.current);
    },
    [],
  );

  function commitFilters(next: KanbanFilters) {
    if (queryTimerRef.current) {
      clearTimeout(queryTimerRef.current);
      queryTimerRef.current = null;
    }
    onFiltersChangeRef.current(next);
  }

  const filtersActive = query.trim() !== '' || filters.assigneeId !== '' || filters.priority !== '';
  const dragLocked = filtersActive || hasMore;
  const sortedColumns = [...board.columns].sort((a, b) => a.order - b.order);
  const memberNames = new Map(members.map((member) => [member.userId, member.name]));

  function tasksForColumn(columnId: string): TaskDto[] {
    return tasks
      .filter((task) => task.columnId === columnId)
      .sort((a, b) =>
        a.order < b.order ? -1 : a.order > b.order ? 1 : a._id.localeCompare(b._id),
      );
  }

  function assigneeName(assigneeId: string | null): string {
    if (!assigneeId) return 'Chưa giao';
    return (
      memberNames.get(assigneeId) ?? (assigneeId === board.ownerId ? 'Chủ board' : 'Thành viên')
    );
  }

  function dropTask(columnId: string, beforeTaskId: string | null, draggedId = draggingTaskId) {
    if (dragLocked) return;
    if (!draggedId || beforeTaskId === draggedId) return;
    const task = tasks.find((entry) => entry._id === draggedId);
    if (!task) return;
    void onMoveTask(draggedId, columnId, beforeTaskId, task.version);
    setDraggingTaskId(null);
    setDragOverColumn(null);
    setDragOverTaskId(null);
  }

  function clearFilters() {
    setQuery('');
    commitFilters({ q: '', assigneeId: '', priority: '' });
  }

  function handleQueryChange(next: string) {
    setQuery(next);
    if (queryTimerRef.current) clearTimeout(queryTimerRef.current);
    queryTimerRef.current = setTimeout(() => {
      queryTimerRef.current = null;
      onFiltersChangeRef.current({ ...filtersRef.current, q: next });
    }, 250);
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="shrink-0 border-b border-line px-3 pb-2.5 pt-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <h2 className="font-display text-[16px] font-semibold tracking-[-0.01em] text-ink">
            Kanban
          </h2>
          <p aria-live="polite" className="text-[11.5px] text-ink-3">
            {loadingFilters ? 'Đang lọc…' : 'Kéo thẻ để đổi cột hoặc vị trí trong cột.'}
          </p>
        </div>

        <div className="mt-2.5 flex items-center gap-1.5">
          <div className="relative min-w-0 flex-1">
            <IconSearch className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-ink-3" />
            <input
              type="search"
              aria-label="Tìm task"
              placeholder="Tìm thẻ theo tiêu đề…"
              value={query}
              onChange={(event) => handleQueryChange(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  commitFilters({ ...filtersRef.current, q: query });
                } else if (event.key === 'Escape' && query !== '') {
                  event.preventDefault();
                  setQuery('');
                  commitFilters({ ...filtersRef.current, q: '' });
                }
              }}
              className="field field-sm w-full pl-8 text-[12.5px]"
            />
          </div>
          <button
            type="button"
            onClick={clearFilters}
            disabled={!filtersActive}
            title="Bỏ toàn bộ bộ lọc để xem lại mọi thẻ"
            className="btn btn-secondary btn-sm shrink-0 px-2.5"
          >
            Xóa lọc
          </button>
        </div>

        <div className="mt-1.5 grid grid-cols-2 gap-1.5">
          <select
            aria-label="Lọc người gán"
            value={filters.assigneeId}
            onChange={(event) =>
              commitFilters({ ...filters, q: query, assigneeId: event.target.value })
            }
            className="field field-sm w-full text-[12px]"
          >
            <option value="">Mọi người</option>
            <option value="none">Chưa giao</option>
            {members.map((member) => (
              <option key={member.userId} value={member.userId}>
                {member.name}
              </option>
            ))}
          </select>
          <select
            aria-label="Lọc ưu tiên"
            value={filters.priority}
            onChange={(event) =>
              commitFilters({
                ...filters,
                q: query,
                priority: event.target.value as KanbanFilters['priority'],
              })
            }
            className="field field-sm w-full text-[12px]"
          >
            {priorityOptions.map((option) => (
              <option key={option.value || 'all'} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {filtersActive ? (
          <p className="mt-2 flex items-start gap-1.5 rounded-[6px] border border-high/30 bg-high/10 px-2 py-1.5 text-[11.5px] font-medium leading-snug text-high">
            <IconAlert className="mt-px size-3.5 shrink-0" />
            <span>Đang lọc nên chưa kéo thả được. Bấm “Xóa lọc” để kéo thẻ.</span>
          </p>
        ) : hasMore ? (
          <p className="mt-2 text-[11.5px] leading-snug text-ink-3">
            Còn thẻ chưa tải về — tải hết để kéo thả.
          </p>
        ) : null}

        {hasMore ? (
          <button
            type="button"
            onClick={onLoadMore}
            disabled={loadingMore}
            className="btn btn-secondary btn-sm mt-2"
          >
            {loadingMore ? 'Đang tải thêm…' : 'Tải thêm thẻ'}
          </button>
        ) : null}
      </header>

      {tasks.length === 0 && !filtersActive ? (
        <div className="shrink-0 px-2.5 pt-2.5">
          <EmptyState
            size="sm"
            illustration={<EmptyKanbanIllustration />}
            illustrationClassName="mx-auto w-full max-w-[156px]"
            title="Kanban chưa có thẻ"
            description="Chuyển một ghi chú từ bảng trắng thành task, hoặc bấm + ở đầu cột để thêm thẻ."
          />
        </div>
      ) : null}

      <div
        aria-busy={loadingFilters}
        className="scroll-slim flex min-h-0 flex-1 gap-2.5 overflow-x-auto p-2.5"
      >
        {sortedColumns.map((column) => {
          const columnTasks = tasksForColumn(column.id);
          const isOver = dragOverColumn === column.id;

          return (
            <section
              key={column.id}
              aria-label={column.name}
              data-column-id={column.id}
              onDragOver={(event) => {
                if (dragLocked) return;
                event.preventDefault();
                event.dataTransfer.dropEffect = 'move';
                setDragOverColumn(column.id);
              }}
              onDragLeave={() => {
                setDragOverColumn((current) => (current === column.id ? null : current));
              }}
              onDrop={(event) => {
                if (dragLocked) return;
                event.preventDefault();
                const taskId = event.dataTransfer.getData('text/plain') || draggingTaskId;
                dropTask(column.id, null, taskId ?? '');
              }}
              className={`flex w-[228px] shrink-0 flex-col rounded-[10px] border sm:w-[236px] ${
                isOver
                  ? 'border-focus bg-focus/[0.06]'
                  : column.isDone
                    ? 'border-go/30 bg-go/[0.05]'
                    : 'border-line bg-surface-2'
              }`}
            >
              <div className="flex items-center justify-between gap-1 px-2.5 pb-1.5 pt-2.5">
                <h3 className="flex min-w-0 items-center gap-1.5 font-display text-[13.5px] font-semibold leading-tight text-ink">
                  {column.isDone ? <IconCheck className="size-3.5 shrink-0 text-go" /> : null}
                  <span className="truncate">{column.name}</span>
                </h3>
                <div className="flex shrink-0 items-center gap-1">
                  <span
                    title={`${columnTasks.length} thẻ trong cột`}
                    className="rounded-[4px] border border-line bg-surface px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-ink-2"
                  >
                    {columnTasks.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => onCreateTask(column.id)}
                    aria-label={`Tạo task trong ${column.name}`}
                    title={`Thêm thẻ vào ${column.name}`}
                    className="grid size-6 place-items-center rounded-[5px] text-ink-2 transition-colors hover:bg-surface hover:text-ink"
                  >
                    <IconPlus className="size-3.5" />
                  </button>
                </div>
              </div>

              <div className="scroll-slim flex min-h-24 flex-1 flex-col gap-2 overflow-y-auto px-2 pb-2">
                {columnTasks.map((task) => {
                  const isDragging = draggingTaskId === task._id;
                  const isDragTarget = dragOverTaskId === task._id;
                  const landed = landedTaskId === task._id;
                  const prio = priorityTone[task.priority];
                  const due = task.dueDate ? dueMeta(task.dueDate) : null;
                  const assignee = assigneeName(task.assigneeId);

                  return (
                    <article
                      key={task._id}
                      draggable={!dragLocked}
                      data-task-id={task._id}
                      onDragStart={(event) => {
                        if (dragLocked) return;
                        setDraggingTaskId(task._id);
                        event.dataTransfer.effectAllowed = 'move';
                        event.dataTransfer.setData('text/plain', task._id);
                      }}
                      onDragEnd={() => {
                        setDraggingTaskId(null);
                        setDragOverColumn(null);
                        setDragOverTaskId(null);
                      }}
                      onDragOver={(event) => {
                        if (dragLocked) return;
                        event.preventDefault();
                        event.stopPropagation();
                        event.dataTransfer.dropEffect = 'move';
                        setDragOverTaskId(task._id);
                        setDragOverColumn(column.id);
                      }}
                      onDragLeave={() => {
                        setDragOverTaskId((current) => (current === task._id ? null : current));
                      }}
                      onDrop={(event) => {
                        if (dragLocked) return;
                        event.preventDefault();
                        event.stopPropagation();
                        const taskId = event.dataTransfer.getData('text/plain') || draggingTaskId;
                        dropTask(column.id, task._id, taskId ?? '');
                      }}
                      className={`group relative shrink-0 select-none rounded-[6px] border bg-surface py-2.5 pl-3 pr-2 transition-colors ${
                        landed
                          ? 'promote-landed border-note-line'
                          : isDragTarget
                            ? 'border-focus ring-2 ring-focus/25'
                            : 'border-line hover:border-line-strong'
                      } ${isDragging ? 'opacity-45' : ''} ${
                        dragLocked ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`absolute inset-y-0 left-0 w-[3px] rounded-l-[6px] ${prio.bar}`}
                      />

                      <div className="flex items-start justify-between gap-2">
                        <span
                          className={`inline-flex items-center rounded-[4px] border px-1.5 py-0.5 text-[10.5px] font-semibold leading-tight ${prio.chip}`}
                        >
                          {priorityLabels[task.priority]}
                        </span>
                        {due ? (
                          <span
                            title={`Hạn hoàn thành: ${due.full}`}
                            className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[11px] font-medium tabular-nums ${dueToneClass[due.tone]}`}
                          >
                            <IconCalendar className="size-3" />
                            {due.label}
                          </span>
                        ) : null}
                      </div>

                      <h4 className="mt-1.5 break-words text-[13.5px] font-semibold leading-snug text-ink">
                        {task.title}
                      </h4>

                      {task.labels.length > 0 ? (
                        <ul aria-label="Nhãn" className="mt-2 flex flex-wrap gap-1">
                          {task.labels.slice(0, 3).map((label) => (
                            <li
                              key={label}
                              className="max-w-full truncate rounded-[4px] border border-line bg-surface-2 px-1.5 py-0.5 text-[10.5px] font-medium text-ink-2"
                            >
                              {label}
                            </li>
                          ))}
                          {task.labels.length > 3 ? (
                            <li className="px-1 py-0.5 text-[10.5px] text-ink-3">
                              +{task.labels.length - 3}
                            </li>
                          ) : null}
                        </ul>
                      ) : null}

                      <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-line pt-2">
                        <span className="flex min-w-0 flex-1 items-center gap-1.5 text-[11px] text-ink-2">
                          {task.assigneeId ? (
                            <>
                              <span
                                aria-hidden="true"
                                className="grid size-5 shrink-0 place-items-center rounded-full border border-line bg-surface-2 text-[9px] font-bold text-ink-2"
                              >
                                {initials(assignee)}
                              </span>
                              <span className="truncate">{assignee}</span>
                            </>
                          ) : (
                            <span className="whitespace-nowrap text-ink-3">Chưa giao</span>
                          )}
                        </span>
                        <span className="flex shrink-0 items-center gap-0.5">
                          <button
                            type="button"
                            onMouseDown={(event) => event.stopPropagation()}
                            onClick={(event) => {
                              event.stopPropagation();
                              onEditTask(task);
                            }}
                            aria-label={`Sửa thẻ ${task.title}`}
                            className="whitespace-nowrap rounded-[5px] px-1.5 py-1 text-[11px] font-semibold text-keep transition-colors hover:bg-keep/10"
                          >
                            Sửa
                          </button>
                          {task.sourceItemId ? (
                            <button
                              type="button"
                              onMouseDown={(event) => event.stopPropagation()}
                              onClick={(event) => {
                                event.stopPropagation();
                                onDemoteTask(task);
                              }}
                              aria-label={`Đưa thẻ ${task.title} về bảng trắng`}
                              title="Đưa thẻ về bảng trắng"
                              className="whitespace-nowrap rounded-[5px] px-1.5 py-1 text-[11px] font-semibold text-halt transition-colors hover:bg-halt/10"
                            >
                              Về bảng trắng
                            </button>
                          ) : null}
                        </span>
                      </div>
                    </article>
                  );
                })}

                {columnTasks.length === 0 ? (
                  <p className="rounded-[6px] border border-dashed border-line-strong px-2 py-5 text-center text-[11.5px] leading-snug text-ink-3">
                    {dragLocked && filtersActive
                      ? 'Không có thẻ khớp bộ lọc.'
                      : 'Chưa có thẻ. Kéo thẻ vào đây hoặc bấm + để thêm.'}
                  </p>
                ) : null}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
