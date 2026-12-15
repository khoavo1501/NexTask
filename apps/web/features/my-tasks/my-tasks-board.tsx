'use client';

import type { BoardDto, TaskDto } from '@nextask/contracts';
import Link from 'next/link';
import { useState } from 'react';
import {
  IconAlert,
  IconArrowRight,
  IconCalendar,
  IconCheck,
  IconMove,
} from '../../components/icons';
import { dueMeta } from '../../lib/display';
import { dueToneClass, priorityLabels, priorityTone } from '../../lib/task-presentation';

interface MyTasksBoardProps {
  board: BoardDto;
  allTasks: TaskDto[];
  visibleTasks: TaskDto[];
  myTaskCount: number;
  filtersActive: boolean;
  dragDisabledReason?: string | null;
  editingTaskId?: string | null;
  onEditTask: (board: BoardDto, task: TaskDto) => void;
  onMoveTask: (
    board: BoardDto,
    task: TaskDto,
    columnId: string,
    beforeTaskId: string | null,
  ) => Promise<void>;
}

function compareTasks(a: TaskDto, b: TaskDto): number {
  if (a.order < b.order) return -1;
  if (a.order > b.order) return 1;
  return a._id.localeCompare(b._id);
}

function tasksInColumn(tasks: TaskDto[], columnId: string): TaskDto[] {
  return tasks.filter((task) => task.columnId === columnId).sort(compareTasks);
}

export function MyTasksBoard({
  board,
  allTasks,
  visibleTasks,
  myTaskCount,
  filtersActive,
  dragDisabledReason = null,
  editingTaskId = null,
  onEditTask,
  onMoveTask,
}: MyTasksBoardProps) {
  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<string | null>(null);
  const [dragOverTaskId, setDragOverTaskId] = useState<string | null>(null);
  const [movingTaskId, setMovingTaskId] = useState<string | null>(null);

  const sortedColumns = [...board.columns].sort((a, b) => a.order - b.order);
  const boardTaskIds = new Set(allTasks.map((task) => task._id));
  const dragDisabled = Boolean(dragDisabledReason);
  const locked = dragDisabled || movingTaskId !== null;
  const countLabel =
    filtersActive && visibleTasks.length !== myTaskCount
      ? `${visibleTasks.length} / ${myTaskCount} việc`
      : `${visibleTasks.length} việc của bạn`;

  function resetDrag() {
    setDraggingTaskId(null);
    setDragOverColumn(null);
    setDragOverTaskId(null);
  }

  // Tính `beforeTaskId` an toàn khi danh sách đang ẩn bớt thẻ (việc của người khác
  // hoặc thẻ bị lọc). Thả lên một thẻ thì neo vào chính thẻ đó; thả cuối cột thì
  // neo vào thẻ ẩn ngay sau thẻ hiển thị cuối cùng, để không xáo trộn thẻ ẩn.
  function computeDropAnchor(
    targetColumnId: string,
    beforeVisibleTaskId: string | null,
    draggedId: string,
  ): { beforeTaskId: string | null } | null {
    if (!boardTaskIds.has(draggedId)) return null;
    const currentVisible = tasksInColumn(visibleTasks, targetColumnId);
    const visibleWithoutDragged = currentVisible.filter((task) => task._id !== draggedId);
    const draggedIsVisible = currentVisible.some((task) => task._id === draggedId);

    const nextVisibleIds: string[] = [];
    if (beforeVisibleTaskId && beforeVisibleTaskId !== draggedId) {
      const targetVisible = visibleWithoutDragged.some((task) => task._id === beforeVisibleTaskId);
      if (!targetVisible) return { beforeTaskId: beforeVisibleTaskId };
      for (const task of visibleWithoutDragged) {
        if (task._id === beforeVisibleTaskId) nextVisibleIds.push(draggedId);
        nextVisibleIds.push(task._id);
      }
    } else {
      nextVisibleIds.push(...visibleWithoutDragged.map((task) => task._id), draggedId);
    }

    const currentVisibleIds = currentVisible.map((task) => task._id);
    const sameVisibleOrder =
      currentVisibleIds.length === nextVisibleIds.length &&
      currentVisibleIds.every((taskId, index) => taskId === nextVisibleIds[index]);
    if (sameVisibleOrder && draggedIsVisible) return null;

    if (beforeVisibleTaskId && beforeVisibleTaskId !== draggedId) {
      return { beforeTaskId: beforeVisibleTaskId };
    }

    const lastVisible = visibleWithoutDragged[visibleWithoutDragged.length - 1];
    if (!lastVisible) return { beforeTaskId: null };

    const columnAll = tasksInColumn(allTasks, targetColumnId).filter(
      (task) => task._id !== draggedId,
    );
    const lastIndex = columnAll.findIndex((task) => task._id === lastVisible._id);
    const nextHidden = lastIndex >= 0 ? columnAll[lastIndex + 1] : undefined;
    return { beforeTaskId: nextHidden ? nextHidden._id : null };
  }

  function dropTask(columnId: string, beforeVisibleTaskId: string | null, draggedId: string) {
    if (locked) return;
    if (!draggedId || draggedId === beforeVisibleTaskId) {
      resetDrag();
      return;
    }
    const task = allTasks.find((entry) => entry._id === draggedId);
    if (!task) {
      resetDrag();
      return;
    }
    const anchor = computeDropAnchor(columnId, beforeVisibleTaskId, draggedId);
    resetDrag();
    if (!anchor) return;

    setMovingTaskId(task._id);
    void onMoveTask(board, task, columnId, anchor.beforeTaskId).finally(() => {
      setMovingTaskId((current) => (current === task._id ? null : current));
    });
  }

  return (
    <section
      aria-labelledby={`my-tasks-board-${board._id}`}
      data-board-id={board._id}
      className="overflow-hidden rounded-[12px] border border-line bg-surface shadow-[var(--shadow-paper)]"
    >
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-3.5 py-3 sm:px-4">
        <div className="min-w-0">
          <h2
            id={`my-tasks-board-${board._id}`}
            className="truncate font-display text-[18px] font-semibold leading-tight tracking-[-0.01em] text-ink sm:text-[19px]"
          >
            {board.name}
          </h2>
          <p className="mt-0.5 text-[12px] text-ink-3">
            {countLabel} · {sortedColumns.length} cột
          </p>
        </div>
        <Link
          href={`/boards/${board._id}`}
          className="btn btn-secondary btn-sm shrink-0"
          title={`Mở board ${board.name}`}
        >
          Mở board
          <IconArrowRight className="size-3.5" />
        </Link>
      </header>

      {dragDisabledReason ? (
        <p className="mx-3 mt-3 flex items-start gap-1.5 rounded-[6px] border border-high/30 bg-high/10 px-2.5 py-2 text-[12px] font-medium leading-snug text-high sm:mx-4">
          <IconAlert className="mt-px size-3.5 shrink-0" />
          <span>{dragDisabledReason}</span>
        </p>
      ) : null}

      <div
        aria-busy={movingTaskId !== null}
        className="scroll-slim flex gap-2.5 overflow-x-auto p-3 sm:p-4"
      >
        {sortedColumns.map((column) => {
          const columnTasks = tasksInColumn(visibleTasks, column.id);
          const isOver = dragOverColumn === column.id;

          return (
            <section
              key={column.id}
              aria-label={`${column.name} — ${board.name}`}
              data-column-id={column.id}
              onDragOver={(event) => {
                if (locked || !draggingTaskId || !boardTaskIds.has(draggingTaskId)) return;
                event.preventDefault();
                event.dataTransfer.dropEffect = 'move';
                setDragOverColumn(column.id);
              }}
              onDragLeave={() => {
                setDragOverColumn((current) => (current === column.id ? null : current));
              }}
              onDrop={(event) => {
                if (locked) return;
                event.preventDefault();
                const droppedId = draggingTaskId ?? event.dataTransfer.getData('text/plain');
                dropTask(column.id, null, droppedId);
              }}
              className={`flex w-[240px] shrink-0 flex-col rounded-[10px] border ${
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
                <span
                  title={`${columnTasks.length} việc của bạn trong cột`}
                  className="shrink-0 rounded-[4px] border border-line bg-surface px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-ink-2"
                >
                  {columnTasks.length}
                </span>
              </div>

              <div className="flex min-h-[7.5rem] flex-1 flex-col gap-2 px-2 pb-2">
                {columnTasks.map((task) => {
                  const isDragging = draggingTaskId === task._id;
                  const isDragTarget = dragOverTaskId === task._id;
                  const isMoving = movingTaskId === task._id;
                  const prio = priorityTone[task.priority];
                  const due = task.dueDate ? dueMeta(task.dueDate) : null;

                  return (
                    <article
                      key={task._id}
                      draggable={!locked}
                      data-task-id={task._id}
                      onDragStart={(event) => {
                        if (locked) return;
                        setDraggingTaskId(task._id);
                        event.dataTransfer.effectAllowed = 'move';
                        event.dataTransfer.setData('text/plain', task._id);
                      }}
                      onDragEnd={resetDrag}
                      onDragOver={(event) => {
                        if (
                          locked ||
                          !draggingTaskId ||
                          draggingTaskId === task._id ||
                          !boardTaskIds.has(draggingTaskId)
                        ) {
                          return;
                        }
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
                        if (locked) return;
                        event.preventDefault();
                        event.stopPropagation();
                        const droppedId =
                          draggingTaskId ?? event.dataTransfer.getData('text/plain');
                        dropTask(column.id, task._id, droppedId);
                      }}
                      title={locked ? undefined : 'Kéo để đổi cột hoặc vị trí'}
                      className={`group relative shrink-0 select-none rounded-[6px] border bg-surface py-2.5 pl-3 pr-2 transition-colors ${
                        isDragTarget
                          ? 'border-focus ring-2 ring-focus/25'
                          : 'border-line hover:border-line-strong'
                      } ${isDragging || isMoving ? 'opacity-45' : ''} ${
                        locked ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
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
                        <span className="inline-flex min-w-0 items-center gap-1 text-[10.5px] font-medium text-ink-3">
                          <IconMove className="size-3 shrink-0" />
                          <span className="truncate">
                            {dragDisabled
                              ? 'Tạm khóa kéo thả'
                              : isMoving
                                ? 'Đang lưu vị trí…'
                                : 'Kéo thả'}
                          </span>
                        </span>
                        <button
                          type="button"
                          onMouseDown={(event) => event.stopPropagation()}
                          onClick={(event) => {
                            event.stopPropagation();
                            onEditTask(board, task);
                          }}
                          disabled={editingTaskId === task._id}
                          aria-label={`Sửa thẻ ${task.title}`}
                          className="whitespace-nowrap rounded-[5px] px-1.5 py-1 text-[11px] font-semibold text-keep transition-colors hover:bg-keep/10 disabled:opacity-60"
                        >
                          {editingTaskId === task._id ? 'Đang mở…' : 'Sửa'}
                        </button>
                      </div>
                    </article>
                  );
                })}

                {columnTasks.length === 0 ? (
                  <p className="rounded-[6px] border border-dashed border-line-strong px-2 py-5 text-center text-[11.5px] leading-snug text-ink-3">
                    {filtersActive
                      ? 'Không có việc khớp bộ lọc.'
                      : 'Chưa có việc của bạn ở cột này.'}
                    {!locked ? ' Kéo thẻ vào đây để chuyển cột.' : ''}
                  </p>
                ) : null}
              </div>
            </section>
          );
        })}
      </div>
    </section>
  );
}
