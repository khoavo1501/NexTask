export type FrameId = 'start' | 'stop' | 'continue';
export type ColumnId = 'todo' | 'doing' | 'review' | 'done';
export type Priority = 'high' | 'medium' | 'low';
export type NoteTint = 'sun' | 'blue' | 'green';
export type DemoVariant = 'full' | 'compact';

export interface DemoNote {
  id: string;
  text: string;
  frame: FrameId;
  tint: NoteTint;
}

export interface DemoTask {
  id: string;
  title: string;
  column: ColumnId;
  priority: Priority;
  fromNoteId?: string;
}

export interface UndoEntry {
  taskId: string;
  note: DemoNote;
  frameIndex: number;
  deadline: number;
}

export interface DemoState {
  notes: DemoNote[];
  tasks: DemoTask[];
  votes: Record<string, number>;
  votesUsed: number;
  selectedNoteId: string | null;
  landedTaskId: string | null;
  undo: UndoEntry | null;
}

export const VOTE_LIMIT = 3;
export const UNDO_WINDOW_MS = 10 * 60 * 1000;

export const FRAMES: ReadonlyArray<{ id: FrameId; label: string; dot: string }> = [
  { id: 'start', label: 'Start', dot: '#17694a' },
  { id: 'stop', label: 'Stop', dot: '#b93131' },
  { id: 'continue', label: 'Continue', dot: '#1f5fbf' },
];

export const COLUMNS: ReadonlyArray<{ id: ColumnId; label: string }> = [
  { id: 'todo', label: 'Cần làm' },
  { id: 'doing', label: 'Đang làm' },
  { id: 'review', label: 'Xem lại' },
  { id: 'done', label: 'Xong' },
];

export const PRIORITY_LABELS: Record<Priority, string> = {
  high: 'Cao',
  medium: 'Trung bình',
  low: 'Thấp',
};

export function columnLabel(id: ColumnId): string {
  return COLUMNS.find((column) => column.id === id)?.label ?? id;
}

export function frameLabel(id: FrameId): string {
  return FRAMES.find((frame) => frame.id === id)?.label ?? id;
}

export function columnsFor(variant: DemoVariant): ColumnId[] {
  return variant === 'compact' ? ['todo', 'doing', 'done'] : ['todo', 'doing', 'review', 'done'];
}

export function createInitialState(variant: DemoVariant): DemoState {
  const notes: DemoNote[] =
    variant === 'compact'
      ? [
          { id: 'n1', text: 'Chốt scope trong ngày', frame: 'start', tint: 'sun' },
          { id: 'n2', text: 'Viết checklist release', frame: 'start', tint: 'blue' },
          { id: 'n3', text: 'Họp tràn sang giờ trưa', frame: 'stop', tint: 'green' },
          { id: 'n4', text: 'Daily 15 phút đúng giờ', frame: 'continue', tint: 'sun' },
        ]
      : [
          { id: 'n1', text: 'Chốt scope trong ngày', frame: 'start', tint: 'sun' },
          { id: 'n2', text: 'Viết checklist release', frame: 'start', tint: 'blue' },
          { id: 'n3', text: 'Họp tràn sang giờ trưa', frame: 'stop', tint: 'green' },
          { id: 'n4', text: 'Daily 15 phút đúng giờ', frame: 'continue', tint: 'sun' },
          { id: 'n5', text: 'Demo cuối sprint', frame: 'continue', tint: 'blue' },
        ];

  const tasks: DemoTask[] =
    variant === 'compact'
      ? [
          { id: 't0', title: 'Chuẩn bị agenda retro', column: 'todo', priority: 'high' },
          { id: 't1', title: 'Dọn bảng task cũ', column: 'doing', priority: 'medium' },
          { id: 't2', title: 'Đặt lịch họp retro', column: 'done', priority: 'low' },
        ]
      : [
          { id: 't0', title: 'Chuẩn bị agenda retro', column: 'todo', priority: 'high' },
          { id: 't1', title: 'Dọn bảng task cũ', column: 'doing', priority: 'medium' },
          { id: 't2', title: 'Chốt format báo cáo', column: 'review', priority: 'medium' },
          { id: 't3', title: 'Đặt lịch họp retro', column: 'done', priority: 'low' },
        ];

  return {
    notes,
    tasks,
    votes: {},
    votesUsed: 0,
    selectedNoteId: null,
    landedTaskId: null,
    undo: null,
  };
}

export type DemoAction =
  | { type: 'SELECT_NOTE'; noteId: string | null }
  | { type: 'VOTE'; noteId: string }
  | { type: 'PROMOTE'; noteId: string; taskId: string; at: number }
  | { type: 'UNDO_PROMOTE' }
  | { type: 'EXPIRE_UNDO'; at: number }
  | { type: 'CLEAR_LANDED' }
  | { type: 'MOVE_NOTE'; noteId: string; frame: FrameId; beforeNoteId: string | null }
  | { type: 'MOVE_TASK'; taskId: string; column: ColumnId; beforeTaskId: string | null }
  | { type: 'RESET'; state: DemoState };

function insertById<T extends { id: string }>(list: T[], item: T, beforeId: string | null): T[] {
  if (beforeId) {
    const index = list.findIndex((entry) => entry.id === beforeId);
    if (index >= 0 && beforeId !== item.id) {
      return [...list.slice(0, index), item, ...list.slice(index)];
    }
  }
  return [...list, item];
}

function moveNote(
  state: DemoState,
  noteId: string,
  frame: FrameId,
  beforeNoteId: string | null,
): DemoState {
  const note = state.notes.find((entry) => entry.id === noteId);
  if (!note) return state;
  if (beforeNoteId === noteId) return state;
  if (note.frame === frame && beforeNoteId === null) {
    const siblings = state.notes.filter((entry) => entry.frame === frame);
    if (siblings[siblings.length - 1]?.id === noteId) return state;
  }
  const rest = state.notes.filter((entry) => entry.id !== noteId);
  const moved = { ...note, frame };
  const target = beforeNoteId
    ? rest.find((entry) => entry.id === beforeNoteId && entry.frame === frame)
    : null;
  return { ...state, notes: insertById(rest, moved, target ? target.id : null) };
}

function moveTask(
  state: DemoState,
  taskId: string,
  column: ColumnId,
  beforeTaskId: string | null,
): DemoState {
  const task = state.tasks.find((entry) => entry.id === taskId);
  if (!task) return state;
  if (beforeTaskId === taskId) return state;
  if (task.column === column && beforeTaskId === null) {
    const siblings = state.tasks.filter((entry) => entry.column === column);
    if (siblings[siblings.length - 1]?.id === taskId) return state;
  }
  const rest = state.tasks.filter((entry) => entry.id !== taskId);
  const moved = { ...task, column };
  const target = beforeTaskId
    ? rest.find((entry) => entry.id === beforeTaskId && entry.column === column)
    : null;
  return { ...state, tasks: insertById(rest, moved, target ? target.id : null) };
}

export function demoReducer(state: DemoState, action: DemoAction): DemoState {
  switch (action.type) {
    case 'SELECT_NOTE': {
      if (state.selectedNoteId === action.noteId) return state;
      if (action.noteId && !state.notes.some((note) => note.id === action.noteId)) return state;
      return { ...state, selectedNoteId: action.noteId };
    }
    case 'VOTE': {
      if (state.votesUsed >= VOTE_LIMIT) return state;
      if (!state.notes.some((note) => note.id === action.noteId)) return state;
      return {
        ...state,
        votesUsed: state.votesUsed + 1,
        votes: { ...state.votes, [action.noteId]: (state.votes[action.noteId] ?? 0) + 1 },
        selectedNoteId: action.noteId,
      };
    }
    case 'PROMOTE': {
      const note = state.notes.find((entry) => entry.id === action.noteId);
      if (!note) return state;
      const siblings = state.notes.filter((entry) => entry.frame === note.frame);
      const frameIndex = siblings.findIndex((entry) => entry.id === note.id);
      const task: DemoTask = {
        id: action.taskId,
        title: note.text,
        column: 'todo',
        priority: 'medium',
        fromNoteId: note.id,
      };
      return {
        ...state,
        notes: state.notes.filter((entry) => entry.id !== note.id),
        tasks: [task, ...state.tasks],
        selectedNoteId: null,
        landedTaskId: task.id,
        undo: { taskId: task.id, note, frameIndex, deadline: action.at + UNDO_WINDOW_MS },
      };
    }
    case 'UNDO_PROMOTE': {
      const undo = state.undo;
      if (!undo) return state;
      const rest = state.tasks.filter((entry) => entry.id !== undo.taskId);
      if (rest.length === state.tasks.length) {
        return { ...state, undo: null };
      }
      const sameFrame = state.notes.filter((entry) => entry.frame === undo.note.frame);
      const anchor = sameFrame[Math.min(undo.frameIndex, sameFrame.length - 1)];
      const notes = insertById(
        state.notes.filter((entry) => entry.id !== undo.note.id),
        undo.note,
        anchor ? anchor.id : null,
      );
      return {
        ...state,
        tasks: rest,
        notes,
        undo: null,
        landedTaskId: state.landedTaskId === undo.taskId ? null : state.landedTaskId,
        selectedNoteId: undo.note.id,
      };
    }
    case 'EXPIRE_UNDO': {
      if (!state.undo || action.at < state.undo.deadline) return state;
      return { ...state, undo: null };
    }
    case 'CLEAR_LANDED': {
      if (!state.landedTaskId) return state;
      return { ...state, landedTaskId: null };
    }
    case 'MOVE_NOTE':
      return moveNote(state, action.noteId, action.frame, action.beforeNoteId);
    case 'MOVE_TASK':
      return moveTask(state, action.taskId, action.column, action.beforeTaskId);
    case 'RESET':
      return action.state;
    default:
      return state;
  }
}
