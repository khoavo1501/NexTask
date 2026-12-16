'use client';

import Link from 'next/link';
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from 'react';
import { useEffect, useId, useReducer, useRef, useState } from 'react';
import {
  IconArrowRight,
  IconCheck,
  IconMove,
  IconNote,
  IconRefresh,
  IconUndo,
  IconX,
} from '../../components/icons';
import {
  COLUMNS,
  FRAMES,
  PRIORITY_LABELS,
  UNDO_WINDOW_MS,
  VOTE_LIMIT,
  columnLabel,
  columnsFor,
  createInitialState,
  demoReducer,
  frameLabel,
  type ColumnId,
  type DemoNote,
  type DemoTask,
  type DemoVariant,
  type FrameId,
  type NoteTint,
  type Priority,
} from './demo-state';

interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

type DragItem = { kind: 'note'; id: string } | { kind: 'task'; id: string };

type DropTarget =
  | { kind: 'note'; frame: FrameId; beforeId: string | null }
  | { kind: 'task'; column: ColumnId; beforeId: string | null };

interface DragMeta {
  item: DragItem;
  startX: number;
  startY: number;
  active: boolean;
  text: string;
  width: number;
  height: number;
  pointerId: number;
  captureEl: HTMLElement | null;
}

interface DragView {
  kind: DragItem['kind'];
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  text: string;
}

const NOTE_TINTS: Record<NoteTint, { background: string; color: string; borderColor: string }> = {
  sun: {
    background: 'var(--c-note-paper)',
    color: 'var(--c-note-ink)',
    borderColor: 'var(--c-note-line)',
  },
  blue: { background: '#b8d9f4', color: '#16242d', borderColor: '#8fb3cd' },
  green: { background: '#b7dfbf', color: '#16242d', borderColor: '#8fbd98' },
};

const NOTE_ROTATE = ['-rotate-[1.6deg]', 'rotate-[1.2deg]', '-rotate-[0.8deg]', 'rotate-[1.8deg]'];

const PRIORITY_TONE: Record<Priority, { chip: string; bar: string }> = {
  high: { chip: 'border-high/30 bg-high/10 text-high', bar: 'bg-high' },
  medium: { chip: 'border-keep/30 bg-keep/10 text-keep', bar: 'bg-keep' },
  low: { chip: 'border-line bg-surface-2 text-ink-3', bar: 'bg-ink-3/60' },
};

function formatCountdown(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function DemoBoard({ variant = 'full' }: { variant?: DemoVariant }) {
  const compact = variant === 'compact';
  const [state, dispatch] = useReducer(demoReducer, variant, createInitialState);
  const [message, setMessage] = useState('');
  const [drag, setDrag] = useState<DragView | null>(null);
  const [drop, setDrop] = useState<DropTarget | null>(null);
  const [flight, setFlight] = useState<{ taskId: string; text: string; from: Box } | null>(null);
  const [ghost, setGhost] = useState<{ from: Box; to: Box; text: string } | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [focusTarget, setFocusTarget] = useState<{
    kind: 'note' | 'task';
    id: string;
    nonce: number;
  } | null>(null);
  const [dismissedToast, setDismissedToast] = useState<string | null>(null);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<DragMeta | null>(null);
  const dropRef = useRef<DropTarget | null>(null);
  const suppressClickRef = useRef(false);
  const ghostRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;
  const taskSeqRef = useRef(0);
  const focusSeqRef = useRef(0);
  const hintId = useId();

  const columns = columnsFor(variant);
  const remainingVotes = Math.max(0, VOTE_LIMIT - state.votesUsed);
  const selectedNote = state.selectedNoteId
    ? (state.notes.find((note) => note.id === state.selectedNoteId) ?? null)
    : null;
  const undo = state.undo;
  const remainingMs = undo ? Math.max(0, undo.deadline - now) : 0;

  // Đồng hồ minh hoạ cho cửa sổ hoàn tác 10 phút.
  useEffect(() => {
    const entry = state.undo;
    if (!entry) return;
    const tick = () => {
      const at = Date.now();
      setNow(at);
      if (at >= entry.deadline) {
        dispatch({ type: 'EXPIRE_UNDO', at });
        setMessage('Đã hết 10 phút hoàn tác. Task vẫn nằm trong cột Cần làm.');
      }
    };
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [state.undo]);

  // Giữ vòng sáng vàng trên thẻ vừa nhận note một lúc rồi tắt.
  useEffect(() => {
    if (!state.landedTaskId) return;
    const timer = window.setTimeout(() => dispatch({ type: 'CLEAR_LANDED' }), 2600);
    return () => window.clearTimeout(timer);
  }, [state.landedTaskId]);

  // Trả focus về note/thẻ vừa di chuyển hoặc vừa được tạo.
  useEffect(() => {
    if (!focusTarget) return;
    const root = rootRef.current;
    if (!root) return;
    const frame = requestAnimationFrame(() => {
      const selector =
        focusTarget.kind === 'note'
          ? `[data-note-id="${focusTarget.id}"] [data-note-main]`
          : `[data-task-id="${focusTarget.id}"]`;
      root.querySelector<HTMLElement>(selector)?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [focusTarget]);

  // Chờ thẻ Kanban mới xuất hiện rồi đo vị trí đích cho chuyến bay.
  useEffect(() => {
    if (!flight) return;
    let cancelled = false;
    let frame = 0;
    let attempts = 0;

    const waitForTarget = () => {
      if (cancelled) return;
      const target = rootRef.current?.querySelector<HTMLElement>(
        `[data-task-id="${flight.taskId}"]`,
      );
      if (!target) {
        attempts += 1;
        if (attempts > 45) {
          setFlight(null);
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
          from: flight.from,
          to: { left: rect.left, top: rect.top, width: rect.width, height: rect.height },
          text: flight.text,
        });
      });
    };

    waitForTarget();
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [flight]);

  // Tờ note bay theo cung sang thẻ Kanban rồi biến mất.
  useEffect(() => {
    if (!ghost) return;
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
      setFlight(null);
    };

    const animation = node.animate(
      [
        { transform: `translate(${startX}px, ${startY}px) rotate(-2deg) scale(1)`, opacity: 1 },
        {
          transform: `translate(${startX + dx * 0.5}px, ${startY + dy * 0.5 - 30}px) rotate(3deg) scale(0.82)`,
          opacity: 1,
          offset: 0.55,
        },
        {
          transform: `translate(${endX}px, ${endY}px) rotate(0deg) scale(0.5)`,
          opacity: 0.9,
        },
      ],
      { duration: 680, easing: 'cubic-bezier(0.3, 0.7, 0.25, 1)', fill: 'forwards' },
    );
    animation.addEventListener('finish', finish);
    const timer = window.setTimeout(finish, 950);

    return () => {
      finished = true;
      window.clearTimeout(timer);
      animation.removeEventListener('finish', finish);
      animation.cancel();
    };
  }, [ghost]);

  function announceFocus(kind: 'note' | 'task', id: string) {
    focusSeqRef.current += 1;
    setFocusTarget({ kind, id, nonce: focusSeqRef.current });
  }

  function selectNote(note: DemoNote) {
    dispatch({ type: 'SELECT_NOTE', noteId: note.id });
    setMessage(`Đã chọn note “${note.text}”. Bấm Promote hoặc nhấn P để chuyển thành task.`);
  }

  function vote(noteId: string) {
    const note = stateRef.current.notes.find((entry) => entry.id === noteId);
    if (!note) return;
    if (stateRef.current.votesUsed >= VOTE_LIMIT) {
      setMessage(`Bạn đã dùng hết ${VOTE_LIMIT} phiếu. Bấm Làm lại để bỏ phiếu từ đầu.`);
      return;
    }
    const left = VOTE_LIMIT - stateRef.current.votesUsed - 1;
    dispatch({ type: 'VOTE', noteId });
    setMessage(
      left > 0
        ? `Đã bỏ phiếu cho “${note.text}”. Còn ${left} phiếu.`
        : `Đã bỏ phiếu cho “${note.text}”. Bạn đã dùng hết phiếu.`,
    );
  }

  function promote(noteId: string) {
    const current = stateRef.current;
    const note = current.notes.find((entry) => entry.id === noteId);
    if (!note) return;
    const source = rootRef.current?.querySelector<HTMLElement>(`[data-note-id="${noteId}"]`);
    const fromRect = source?.getBoundingClientRect();
    taskSeqRef.current += 1;
    const at = Date.now();
    const taskId = `demo-${at.toString(36)}-${taskSeqRef.current}`;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    setNow(at);
    dispatch({ type: 'PROMOTE', noteId, taskId, at });
    setMessage(`Đã promote “${note.text}” thành task trong cột Cần làm. Có 10 phút để hoàn tác.`);
    announceFocus('task', taskId);

    if (!reduce && fromRect) {
      setFlight({
        taskId,
        text: note.text,
        from: {
          left: fromRect.left,
          top: fromRect.top,
          width: fromRect.width,
          height: fromRect.height,
        },
      });
    }
  }

  function undoPromote() {
    const entry = stateRef.current.undo;
    if (!entry) return;
    setFlight(null);
    setGhost(null);
    dispatch({ type: 'UNDO_PROMOTE' });
    announceFocus('note', entry.note.id);
    setMessage(`Đã hoàn tác. Note “${entry.note.text}” trở lại bảng trắng.`);
  }

  function resetDemo() {
    dragRef.current = null;
    dropRef.current = null;
    setDrag(null);
    setDrop(null);
    setFlight(null);
    setGhost(null);
    setDismissedToast(null);
    setNow(Date.now());
    dispatch({ type: 'RESET', state: createInitialState(variant) });
    setMessage('Đã đưa bảng demo về trạng thái ban đầu.');
  }

  function computeDrop(item: DragItem, x: number, y: number): DropTarget | null {
    const el = document.elementFromPoint(x, y) as HTMLElement | null;
    if (!el) return null;

    if (item.kind === 'note') {
      const noteEl = el.closest<HTMLElement>('[data-note-id]');
      const frameOf = (node: HTMLElement | null): FrameId | null => {
        const raw = node?.closest<HTMLElement>('[data-frame-id]')?.dataset.frameId;
        return raw && FRAMES.some((frame) => frame.id === raw) ? (raw as FrameId) : null;
      };
      if (noteEl) {
        const overId = noteEl.dataset.noteId ?? null;
        const frame = frameOf(noteEl);
        if (!frame) return null;
        return { kind: 'note', frame, beforeId: overId };
      }
      const frame = frameOf(el);
      return frame ? { kind: 'note', frame, beforeId: null } : null;
    }

    const allowed = columnsFor(variant);
    const colOf = (node: HTMLElement | null): ColumnId | null => {
      const raw = node?.closest<HTMLElement>('[data-kanban-col]')?.dataset.kanbanCol;
      return raw && allowed.includes(raw as ColumnId) ? (raw as ColumnId) : null;
    };
    const taskEl = el.closest<HTMLElement>('[data-task-id]');
    if (taskEl) {
      const col = colOf(taskEl);
      if (!col) return null;
      return { kind: 'task', column: col, beforeId: taskEl.dataset.taskId ?? null };
    }
    const col = colOf(el);
    return col ? { kind: 'task', column: col, beforeId: null } : null;
  }

  function beginDrag(e: ReactPointerEvent<HTMLElement>, item: DragItem, text: string) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (item.kind === 'note' && (e.target as HTMLElement).closest('[data-vote]')) return;
    const el = e.currentTarget;
    dragRef.current = {
      item,
      startX: e.clientX,
      startY: e.clientY,
      active: false,
      text,
      width: el.offsetWidth,
      height: el.offsetHeight,
      pointerId: e.pointerId,
      captureEl: null,
    };
  }

  function handleDragMove(e: ReactPointerEvent<HTMLElement>) {
    const meta = dragRef.current;
    if (!meta) return;
    if (!meta.active) {
      if (Math.hypot(e.clientX - meta.startX, e.clientY - meta.startY) < 7) return;
      meta.active = true;
      // Chỉ capture khi thực sự kéo để cú bấm vào nút bên trong note vẫn tới đúng nút.
      const el = e.currentTarget;
      try {
        el.setPointerCapture(e.pointerId);
        meta.captureEl = el;
        meta.pointerId = e.pointerId;
      } catch {
        // Một số trình duyệt cũ không hỗ trợ pointer capture — vẫn kéo được trong phần tử.
      }
    }
    if (e.cancelable) e.preventDefault();
    const nextDrop = computeDrop(meta.item, e.clientX, e.clientY);
    dropRef.current = nextDrop;
    setDrop(nextDrop);
    setDrag({
      kind: meta.item.kind,
      id: meta.item.id,
      x: e.clientX,
      y: e.clientY,
      width: meta.width,
      height: meta.height,
      text: meta.text,
    });
  }

  function clearDrag() {
    const meta = dragRef.current;
    if (meta?.captureEl) {
      try {
        meta.captureEl.releasePointerCapture(meta.pointerId);
      } catch {
        // Bỏ qua nếu pointer không còn được capture.
      }
    }
    dragRef.current = null;
    dropRef.current = null;
    setDrag(null);
    setDrop(null);
  }

  function handleDragUp() {
    const meta = dragRef.current;
    const target = dropRef.current;
    const wasActive = Boolean(meta?.active);
    clearDrag();
    if (!meta || !wasActive) return;

    suppressClickRef.current = true;
    window.setTimeout(() => {
      suppressClickRef.current = false;
    }, 0);

    const current = stateRef.current;
    if (target?.kind === 'note' && meta.item.kind === 'note') {
      const note = current.notes.find((entry) => entry.id === meta.item.id);
      if (!note) return;
      const moved = note.frame !== target.frame;
      dispatch({
        type: 'MOVE_NOTE',
        noteId: meta.item.id,
        frame: target.frame,
        beforeNoteId: target.beforeId,
      });
      setMessage(
        moved
          ? `Đã chuyển “${note.text}” sang nhóm ${frameLabel(target.frame)}.`
          : `Đã đổi vị trí note “${note.text}” trong nhóm ${frameLabel(note.frame)}.`,
      );
    } else if (target?.kind === 'task' && meta.item.kind === 'task') {
      const task = current.tasks.find((entry) => entry.id === meta.item.id);
      if (!task) return;
      const moved = task.column !== target.column;
      dispatch({
        type: 'MOVE_TASK',
        taskId: meta.item.id,
        column: target.column,
        beforeTaskId: target.beforeId,
      });
      setMessage(
        moved
          ? `Đã chuyển thẻ “${task.title}” sang cột ${columnLabel(target.column)}.`
          : `Đã đổi vị trí thẻ “${task.title}”.`,
      );
    }
  }

  function handleNoteKeyDown(e: ReactKeyboardEvent<HTMLButtonElement>, note: DemoNote) {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      const index = FRAMES.findIndex((frame) => frame.id === note.frame);
      const next = FRAMES[index + (e.key === 'ArrowRight' ? 1 : -1)];
      if (!next) return;
      dispatch({ type: 'MOVE_NOTE', noteId: note.id, frame: next.id, beforeNoteId: null });
      announceFocus('note', note.id);
      setMessage(`Đã chuyển “${note.text}” sang nhóm ${next.label}.`);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const siblings = stateRef.current.notes.filter((entry) => entry.frame === note.frame);
      const index = siblings.findIndex((entry) => entry.id === note.id);
      if (e.key === 'ArrowUp') {
        const prev = siblings[index - 1];
        if (!prev) return;
        dispatch({ type: 'MOVE_NOTE', noteId: note.id, frame: note.frame, beforeNoteId: prev.id });
      } else {
        const afterNext = siblings[index + 2];
        if (!siblings[index + 1]) return;
        dispatch({
          type: 'MOVE_NOTE',
          noteId: note.id,
          frame: note.frame,
          beforeNoteId: afterNext ? afterNext.id : null,
        });
      }
      announceFocus('note', note.id);
      setMessage(`Đã đổi thứ tự note “${note.text}”.`);
    } else if (e.key === 'p' || e.key === 'P') {
      e.preventDefault();
      promote(note.id);
    } else if (e.key === 'v' || e.key === 'V') {
      e.preventDefault();
      vote(note.id);
    }
  }

  function handleTaskKeyDown(e: ReactKeyboardEvent<HTMLElement>, task: DemoTask) {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      const index = columns.indexOf(task.column);
      const next = columns[index + (e.key === 'ArrowRight' ? 1 : -1)];
      if (!next) return;
      dispatch({ type: 'MOVE_TASK', taskId: task.id, column: next, beforeTaskId: null });
      announceFocus('task', task.id);
      setMessage(`Đã chuyển thẻ “${task.title}” sang cột ${columnLabel(next)}.`);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const siblings = stateRef.current.tasks.filter((entry) => entry.column === task.column);
      const index = siblings.findIndex((entry) => entry.id === task.id);
      if (e.key === 'ArrowUp') {
        const prev = siblings[index - 1];
        if (!prev) return;
        dispatch({
          type: 'MOVE_TASK',
          taskId: task.id,
          column: task.column,
          beforeTaskId: prev.id,
        });
      } else {
        const afterNext = siblings[index + 2];
        if (!siblings[index + 1]) return;
        dispatch({
          type: 'MOVE_TASK',
          taskId: task.id,
          column: task.column,
          beforeTaskId: afterNext ? afterNext.id : null,
        });
      }
      announceFocus('task', task.id);
      setMessage(`Đã đổi thứ tự thẻ “${task.title}” trong cột ${columnLabel(task.column)}.`);
    }
  }

  const undoVisible = Boolean(state.undo) && dismissedToast !== state.undo?.taskId;
  const selectedTitle = selectedNote ? `“${selectedNote.text}”` : null;

  const banner = (
    <div
      className={`flex flex-wrap items-center gap-x-3 gap-y-2 rounded-[12px] border border-note-line/70 bg-note-paper text-note-ink ${
        compact ? 'px-3 py-2' : 'px-3.5 py-2.5 sm:px-4'
      }`}
    >
      <p
        className={`min-w-0 flex-1 text-[12.5px] leading-snug ${compact ? '' : 'sm:text-[13.5px]'}`}
      >
        <span className="mr-2 inline-block rounded-[4px] bg-note-ink px-1.5 py-0.5 align-[1px] text-[10.5px] font-bold leading-none text-[var(--c-note-soft)]">
          Bản demo
        </span>
        <span className="font-semibold">Đây là bản demo, đăng ký để lưu board thật.</span>
      </p>
      <span className="ml-auto flex shrink-0 flex-wrap items-center gap-2.5">
        {compact ? (
          <Link
            href="/demo"
            className="rounded-[4px] text-[12.5px] font-semibold underline underline-offset-4 hover:text-note-ink-soft"
          >
            Mở bản đầy đủ
          </Link>
        ) : null}
        <Link
          href="/register"
          className="inline-flex h-8 items-center gap-1 rounded-[7px] bg-note-ink px-3 text-[12.5px] font-semibold text-[var(--c-note-soft)] transition-colors hover:bg-[#241c06]"
        >
          Tạo board miễn phí
          <IconArrowRight className="size-3.5" />
        </Link>
      </span>
    </div>
  );

  const toolbar = (
    <div
      className={`mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-[12px] border border-line bg-surface-2/70 ${
        compact ? 'px-2.5 py-2' : 'px-3 py-2.5'
      }`}
    >
      <div className="flex items-center gap-2 text-[12px] text-ink-2">
        <span className="font-semibold text-ink">Phiếu của bạn</span>
        <span className="flex items-center gap-1" aria-hidden="true">
          {Array.from({ length: VOTE_LIMIT }, (_, index) => (
            <span
              key={index}
              className={`size-2.5 rounded-full border ${
                index < remainingVotes
                  ? 'border-[#8a1f1f] bg-[#b93131]'
                  : 'border-line-strong bg-transparent'
              }`}
            />
          ))}
        </span>
        <span className="tabular-nums">
          còn {remainingVotes}/{VOTE_LIMIT}
        </span>
      </div>

      <div className="ml-auto flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => {
            if (selectedNote) promote(selectedNote.id);
          }}
          disabled={!selectedNote}
          aria-label={
            selectedNote
              ? `Promote note ${selectedTitle} vào cột Cần làm`
              : 'Chọn một note trên bảng trắng để promote'
          }
          title={
            selectedNote ? 'Chuyển note đã chọn thành thẻ trong cột Cần làm' : 'Chọn một note trước'
          }
          className={`btn btn-sm border-note-line bg-note text-note-ink shadow-[2px_2px_0_rgba(16,28,36,0.14)] hover:bg-note-paper hover:text-note-ink disabled:border-line disabled:bg-surface disabled:text-ink-3 disabled:shadow-none ${
            compact ? '' : 'px-3'
          }`}
        >
          Promote
          <IconArrowRight className="size-3.5" />
        </button>
        <button
          type="button"
          onClick={resetDemo}
          aria-label="Làm lại bảng demo từ đầu"
          className="btn btn-secondary btn-sm"
        >
          <IconRefresh className="size-3.5" />
          Làm lại
        </button>
      </div>
    </div>
  );

  const whiteboardPanel = (
    <div
      className="min-w-0 rounded-[14px] border border-[#dbe2dc] bg-[#f5f7f3] text-[#2a3942]"
      style={{
        backgroundImage: 'radial-gradient(#c9d3cc 0.9px, transparent 1px)',
        backgroundSize: '15px 15px',
        padding: compact ? '10px' : '12px',
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <div className="flex items-center gap-2">
          <h3 className="font-display text-[14.5px] font-semibold text-[#16242d]">Bảng trắng</h3>
          <span className="rounded-full border border-[#c7d1ca] bg-white/70 px-2 py-0.5 text-[10.5px] font-semibold leading-tight text-[#46565f]">
            Start · Stop · Continue
          </span>
        </div>
        <p className="text-[11px] text-[#5f6e77]">
          {selectedNote
            ? `Đang chọn: ${selectedTitle}`
            : 'Chọn một note để promote hoặc chấm phiếu'}
        </p>
      </div>

      <div className="mt-2.5 grid grid-cols-1 gap-2.5 md:grid-cols-3">
        {FRAMES.map((frame) => {
          const frameNotes = state.notes.filter((note) => note.frame === frame.id);
          const isOver = drop?.kind === 'note' && drop.frame === frame.id;
          return (
            <div
              key={frame.id}
              data-frame-id={frame.id}
              role="group"
              aria-label={`Nhóm ${frame.label}`}
              className={`flex min-w-0 flex-col rounded-[10px] border-2 border-dashed p-2 transition-colors ${
                compact ? 'min-h-[126px]' : 'min-h-[150px]'
              } ${
                isOver ? 'border-[#155fd1] bg-[#155fd1]/[0.06]' : 'border-[#c7d1ca] bg-white/35'
              }`}
            >
              <p className="flex items-center gap-1.5 text-[12px] font-semibold text-[#2a3942]">
                <span
                  aria-hidden="true"
                  className="size-2 rounded-full"
                  style={{ backgroundColor: frame.dot }}
                />
                {frame.label}
                <span className="ml-auto text-[11px] font-medium tabular-nums text-[#5f6e77]">
                  {frameNotes.length}
                </span>
              </p>

              <div className="mt-2 flex flex-1 flex-col gap-2">
                {frameNotes.map((note, index) => {
                  const count = state.votes[note.id] ?? 0;
                  const selected = state.selectedNoteId === note.id;
                  const draggingThis = drag?.kind === 'note' && drag.id === note.id;
                  const beforeTarget = drop?.kind === 'note' && drop.beforeId === note.id;
                  const rotate = NOTE_ROTATE[(index + frameNotes.length) % NOTE_ROTATE.length];
                  return (
                    <div
                      key={note.id}
                      data-note-id={note.id}
                      onPointerDown={(event) =>
                        beginDrag(event, { kind: 'note', id: note.id }, note.text)
                      }
                      onPointerMove={handleDragMove}
                      onPointerUp={handleDragUp}
                      onPointerCancel={() => clearDrag()}
                      style={{ ...NOTE_TINTS[note.tint], touchAction: 'none' }}
                      className={`relative flex shrink-0 select-none flex-col rounded-[6px] border px-1.5 pb-1.5 pt-1 shadow-[2px_3px_0_rgba(16,28,36,0.14)] transition-[opacity,box-shadow] ${rotate} ${
                        selected ? 'ring-2 ring-[#155fd1] ring-offset-2 ring-offset-[#f5f7f3]' : ''
                      } ${draggingThis ? 'opacity-35' : ''} ${
                        beforeTarget
                          ? 'shadow-[0_-3px_0_0_#155fd1,2px_3px_0_rgba(16,28,36,0.14)]'
                          : ''
                      }`}
                    >
                      <button
                        type="button"
                        data-note-main
                        onClick={() => {
                          if (suppressClickRef.current) {
                            suppressClickRef.current = false;
                            return;
                          }
                          selectNote(note);
                        }}
                        onKeyDown={(event) => handleNoteKeyDown(event, note)}
                        aria-pressed={selected}
                        aria-label={`${note.text}. Nhóm ${frame.label}, ${count} phiếu. Enter để chọn, phím mũi tên để di chuyển, P để promote, V để bỏ phiếu.`}
                        className={`flex w-full cursor-grab items-start rounded-[4px] text-left font-hand leading-[1.12] active:cursor-grabbing ${
                          compact
                            ? 'min-h-[42px] text-[14.5px]'
                            : 'min-h-[46px] text-[15px] sm:text-[16px]'
                        }`}
                      >
                        <span className="break-words">{note.text}</span>
                      </button>

                      <div className="mt-1 flex items-center justify-between gap-1">
                        <span className="flex min-h-3 items-center gap-0.5" aria-hidden="true">
                          {Array.from({ length: count }, (_, dot) => (
                            <span key={dot} className="size-2 rounded-full bg-[#b93131]" />
                          ))}
                        </span>
                        <button
                          type="button"
                          data-vote
                          onClick={() => vote(note.id)}
                          disabled={remainingVotes === 0}
                          aria-label={
                            remainingVotes === 0
                              ? `Chấm — đã hết phiếu cho ${note.text}`
                              : `Chấm — bỏ phiếu cho ${note.text}. Còn ${remainingVotes} phiếu.`
                          }
                          className="inline-flex h-7 shrink-0 items-center gap-1 rounded-[5px] border border-[#16242d]/20 bg-white/70 px-2 text-[10.5px] font-semibold text-[#16242d] transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          <span aria-hidden="true" className="size-1.5 rounded-full bg-[#b93131]" />
                          Chấm
                        </button>
                      </div>
                    </div>
                  );
                })}

                {frameNotes.length === 0 ? (
                  <p className="m-auto max-w-[18ch] text-center text-[11.5px] leading-snug text-[#5f6e77]">
                    Kéo một note thả vào đây
                  </p>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  const kanbanPanel = (
    <div
      className={`min-w-0 rounded-[14px] border border-line bg-surface-2/60 ${
        compact ? 'p-2.5' : 'p-3 sm:p-3.5'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <h3 className="font-display text-[14.5px] font-semibold text-ink">Kanban</h3>
        <p className="text-[11px] text-ink-3">
          {compact
            ? 'Kéo thẻ sang cột khác, hoặc ←/→ khi thẻ đang được chọn.'
            : 'Kéo thẻ sang cột khác hoặc đổi vị trí trong cột. Với bàn phím: ←/→ đổi cột, ↑/↓ đổi thứ tự.'}
        </p>
      </div>

      <div className="scroll-slim mt-2.5 flex min-w-0 gap-2.5 overflow-x-auto pb-2">
        {columns.map((columnId) => {
          const label = COLUMNS.find((column) => column.id === columnId)?.label ?? columnId;
          const columnTasks = state.tasks.filter((task) => task.column === columnId);
          const isOver = drop?.kind === 'task' && drop.column === columnId;
          return (
            <section
              key={columnId}
              data-kanban-col={columnId}
              aria-label={`Cột ${label}`}
              className={`flex shrink-0 flex-col rounded-[10px] border p-2 transition-colors ${
                compact
                  ? 'min-h-[168px] w-[172px]'
                  : 'min-h-[190px] w-[178px] sm:w-[210px] lg:w-[236px]'
              } ${
                isOver
                  ? 'border-focus bg-focus/[0.06]'
                  : columnId === 'done'
                    ? 'border-go/30 bg-go/[0.05]'
                    : 'border-line bg-surface-2'
              }`}
            >
              <div className="flex items-center justify-between gap-1 px-0.5">
                <h4 className="flex min-w-0 items-center gap-1.5 font-display text-[13px] font-semibold leading-tight text-ink">
                  {columnId === 'done' ? <IconCheck className="size-3.5 shrink-0 text-go" /> : null}
                  <span className="truncate">{label}</span>
                </h4>
                <span className="shrink-0 rounded-[4px] border border-line bg-surface px-1.5 py-0.5 text-[10.5px] font-semibold tabular-nums text-ink-2">
                  {columnTasks.length}
                </span>
              </div>

              <div className="mt-2 flex flex-1 flex-col gap-2">
                {columnTasks.map((task) => {
                  const tone = PRIORITY_TONE[task.priority];
                  const landed = state.landedTaskId === task.id;
                  const draggingThis = drag?.kind === 'task' && drag.id === task.id;
                  const beforeTarget = drop?.kind === 'task' && drop.beforeId === task.id;
                  return (
                    <article
                      key={task.id}
                      data-task-id={task.id}
                      tabIndex={0}
                      aria-label={`Thẻ “${task.title}”. Cột ${label}, ưu tiên ${PRIORITY_LABELS[task.priority]}. Dùng phím mũi tên để di chuyển.`}
                      aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown"
                      onKeyDown={(event) => handleTaskKeyDown(event, task)}
                      onPointerDown={(event) =>
                        beginDrag(event, { kind: 'task', id: task.id }, task.title)
                      }
                      onPointerMove={handleDragMove}
                      onPointerUp={handleDragUp}
                      onPointerCancel={() => clearDrag()}
                      style={{ touchAction: 'pan-y' }}
                      className={`relative shrink-0 cursor-grab select-none rounded-[7px] border bg-surface py-2 pl-3 pr-2 shadow-[0_2px_4px_rgba(0,0,0,0.06)] transition-[opacity,box-shadow] active:cursor-grabbing ${
                        landed
                          ? 'promote-landed border-note-line'
                          : beforeTarget
                            ? 'border-focus ring-2 ring-focus/30'
                            : 'border-line hover:border-line-strong'
                      } ${draggingThis ? 'opacity-35' : ''}`}
                    >
                      <span
                        aria-hidden="true"
                        className={`absolute inset-y-0 left-0 w-[3px] rounded-l-[7px] ${tone.bar}`}
                      />

                      <div className="flex items-start justify-between gap-1.5">
                        <span
                          className={`inline-flex items-center rounded-[4px] border px-1.5 py-0.5 text-[10px] font-semibold leading-tight ${tone.chip}`}
                        >
                          {PRIORITY_LABELS[task.priority]}
                        </span>
                        <span
                          aria-hidden="true"
                          title="Kéo để di chuyển"
                          style={{ touchAction: 'none' }}
                          className="-mr-0.5 -mt-0.5 grid size-6 shrink-0 place-items-center rounded-[4px] text-ink-3"
                        >
                          <IconMove className="size-3.5" />
                        </span>
                      </div>

                      <h5 className="mt-1.5 break-words text-[12.5px] font-semibold leading-snug text-ink sm:text-[13px]">
                        {task.title}
                      </h5>

                      {task.fromNoteId ? (
                        <p className="mt-1.5 flex items-center gap-1 text-[10.5px] leading-none text-ink-3">
                          <IconNote className="size-2.5" />
                          Từ note
                        </p>
                      ) : null}
                    </article>
                  );
                })}

                {columnTasks.length === 0 ? (
                  <p className="rounded-[6px] border border-dashed border-line-strong px-2 py-5 text-center text-[11px] leading-snug text-ink-3">
                    Chưa có thẻ. Kéo thẻ vào đây.
                  </p>
                ) : null}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );

  return (
    <section
      aria-label="Bảng demo tương tác NexTask"
      aria-describedby={hintId}
      className={`relative rounded-[18px] border border-line bg-surface ${
        compact ? 'p-3 sm:p-4' : 'p-3 shadow-[var(--shadow-paper)] sm:p-4 lg:p-5'
      }`}
    >
      {banner}
      <div ref={rootRef} className="min-w-0">
        {toolbar}
        <div className="mt-3 grid grid-cols-1 gap-3">
          {whiteboardPanel}
          {kanbanPanel}
        </div>
      </div>

      <p id={hintId} className="mt-2.5 text-[11.5px] leading-relaxed text-ink-3">
        {compact
          ? 'Mẹo bàn phím: Tab tới note hoặc thẻ, Enter chọn note, ←/→ đổi nhóm hoặc cột, ↑/↓ đổi thứ tự, P để promote, V để bỏ phiếu.'
          : 'Bàn phím: Tab tới một note hoặc thẻ Kanban. Với note: Enter để chọn, ←/→ đổi nhóm, ↑/↓ đổi thứ tự, P promote, V bỏ phiếu. Với thẻ: ←/→ đổi cột, ↑/↓ đổi thứ tự. Trên cảm ứng: kéo thả trực tiếp.'}
      </p>

      <p role="status" aria-live="polite" className="sr-only">
        {message}
      </p>

      {undoVisible && undo ? (
        <div className="pointer-events-none fixed inset-x-3 bottom-4 z-[60] flex justify-center sm:inset-x-auto sm:left-1/2 sm:w-full sm:max-w-[440px] sm:-translate-x-1/2">
          <div className="pointer-events-auto w-full overflow-hidden rounded-[12px] border border-line bg-surface shadow-[var(--shadow-float)]">
            <div className="flex items-center gap-2.5 px-3 py-2.5">
              <span
                aria-hidden="true"
                className="grid size-8 shrink-0 place-items-center rounded-[7px] border border-note-line bg-note-paper text-note-ink"
              >
                <IconUndo className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12.5px] font-semibold text-ink">
                  Đã promote “{undo.note.text}”
                </p>
                <p className="text-[11.5px] tabular-nums text-ink-3">
                  Hoàn tác được trong{' '}
                  <span className="font-semibold text-ink-2">{formatCountdown(remainingMs)}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={undoPromote}
                className="btn btn-secondary btn-sm shrink-0"
              >
                <IconUndo className="size-3.5" />
                Hoàn tác
              </button>
              <button
                type="button"
                onClick={() => setDismissedToast(undo.taskId)}
                aria-label="Ẩn thông báo hoàn tác"
                className="btn-icon size-7 shrink-0"
              >
                <IconX className="size-3.5" />
              </button>
            </div>
            <div aria-hidden="true" className="h-1 w-full bg-surface-2">
              <div
                className="h-full bg-note transition-[width] duration-1000 ease-linear"
                style={{ width: `${Math.min(100, (remainingMs / UNDO_WINDOW_MS) * 100)}%` }}
              />
            </div>
          </div>
        </div>
      ) : null}

      {drag ? (
        <div
          aria-hidden="true"
          className={`pointer-events-none fixed z-[70] select-none overflow-hidden rounded-[6px] border p-2 text-[13px] leading-snug shadow-[3px_5px_0_rgba(16,28,36,0.18),0_16px_28px_-12px_rgba(16,28,36,0.5)] ${
            drag.kind === 'note' ? 'font-hand text-[16px] leading-[1.12]' : 'font-semibold'
          }`}
          style={{
            left: drag.x - drag.width / 2,
            top: drag.y - drag.height / 2,
            width: drag.width,
            transform: 'rotate(2deg) scale(0.98)',
            ...(drag.kind === 'note'
              ? {
                  background: 'var(--c-note-paper)',
                  color: 'var(--c-note-ink)',
                  borderColor: 'var(--c-note-line)',
                }
              : {
                  background: 'var(--c-surface)',
                  color: 'var(--c-ink)',
                  borderColor: 'var(--c-line)',
                }),
          }}
        >
          <span className="line-clamp-3">{drag.text}</span>
        </div>
      ) : null}

      {ghost ? (
        <div
          ref={ghostRef}
          aria-hidden="true"
          className="promote-ghost"
          style={{ width: ghost.from.width, height: ghost.from.height, opacity: 0 }}
        >
          <span className="line-clamp-3">{ghost.text}</span>
        </div>
      ) : null}
    </section>
  );
}
