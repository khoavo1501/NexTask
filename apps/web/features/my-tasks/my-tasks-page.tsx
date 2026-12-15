'use client';

import type {
  BoardDto,
  BoardMemberDetailDto,
  TaskDto,
  TaskPriority,
  UserDto,
} from '@nextask/contracts';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { AuthHeader } from '../../components/auth-header';
import { BrandMark } from '../../components/brand-mark';
import {
  IconAlert,
  IconCheck,
  IconMove,
  IconRefresh,
  IconSearch,
  IconX,
} from '../../components/icons';
import { ThemeToggle } from '../../components/theme-toggle';
import {
  ApiClientError,
  getBoardMembers,
  getMe,
  getTasks,
  isOrderConflict,
  isVersionConflict,
  listBoards,
  moveTask,
} from '../../lib/api';
import { priorityOptions } from '../../lib/task-presentation';
import { TaskEditorDialog } from '../workspace/task-editor-dialog';
import { MyTasksBoard } from './my-tasks-board';

type PriorityFilter = '' | TaskPriority;

interface BoardTasksState {
  board: BoardDto;
  tasks: TaskDto[];
  complete: boolean;
  loadError: string | null;
}

interface EditingState {
  board: BoardDto;
  members: BoardMemberDetailDto[];
  task: TaskDto;
}

const PAGE_SIZE = 100;
const MAX_TASK_PAGES = 30;
const LOGIN_REDIRECT = `/login?next=${encodeURIComponent('/my-tasks')}`;

async function fetchAllBoardTasks(
  boardId: string,
): Promise<{ tasks: TaskDto[]; complete: boolean }> {
  const tasks: TaskDto[] = [];
  let cursor: string | undefined;
  for (let page = 0; page < MAX_TASK_PAGES; page += 1) {
    const result = await getTasks(boardId, { limit: PAGE_SIZE, cursor });
    tasks.push(...result.tasks);
    if (!result.hasMore || !result.nextCursor) {
      return { tasks, complete: true };
    }
    cursor = result.nextCursor;
  }
  return { tasks, complete: false };
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

function MyTasksHeader() {
  return (
    <header className="shrink-0 border-b border-line bg-surface">
      <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:px-6">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <Link
            href="/"
            aria-label="Về danh sách board"
            title="Về danh sách board"
            className="inline-flex items-center rounded-[6px]"
          >
            <BrandMark />
          </Link>
          <nav aria-label="Điều hướng" className="flex items-center gap-1">
            <Link href="/" className="btn btn-ghost btn-sm">
              Board của bạn
            </Link>
            <Link href="/my-tasks" aria-current="page" className="btn btn-secondary btn-sm">
              <IconCheck className="size-3.5" />
              Nhiệm vụ của tôi
            </Link>
          </nav>
        </div>
        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          <AuthHeader compact />
        </div>
      </div>
    </header>
  );
}

export function MyTasksPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserDto | null>(null);
  const [boards, setBoards] = useState<BoardTasksState[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [priority, setPriority] = useState<PriorityFilter>('');
  const [boardFilter, setBoardFilter] = useState('');
  const [editing, setEditing] = useState<EditingState | null>(null);
  const [editingLoadingId, setEditingLoadingId] = useState<string | null>(null);
  const requestRef = useRef(0);
  const membersCacheRef = useRef(new Map<string, BoardMemberDetailDto[]>());

  const redirectToLogin = useCallback(() => {
    router.replace(LOGIN_REDIRECT);
  }, [router]);

  const loadAll = useCallback(
    async (options?: { silent?: boolean }) => {
      const silent = options?.silent === true;
      const requestId = requestRef.current + 1;
      requestRef.current = requestId;
      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
        setError(null);
      }

      try {
        const [me, boardList] = await Promise.all([getMe(), listBoards()]);
        const entries = await Promise.all(
          boardList.map(async (board): Promise<BoardTasksState> => {
            try {
              const { tasks, complete } = await fetchAllBoardTasks(board._id);
              return { board, tasks, complete, loadError: null };
            } catch (caught) {
              if (caught instanceof ApiClientError && caught.status === 401) throw caught;
              return {
                board,
                tasks: [],
                complete: false,
                loadError:
                  caught instanceof ApiClientError
                    ? caught.message
                    : 'Không tải được nhiệm vụ của board này.',
              };
            }
          }),
        );
        if (requestId !== requestRef.current) return;
        setUser(me);
        setBoards(entries);
        setError(null);
      } catch (caught) {
        if (requestId !== requestRef.current) return;
        if (caught instanceof ApiClientError && caught.status === 401) {
          redirectToLogin();
          return;
        }
        const message =
          caught instanceof ApiClientError
            ? caught.message
            : 'Không tải được nhiệm vụ của bạn. Kiểm tra kết nối rồi thử lại.';
        if (silent) {
          setNotice(message);
        } else {
          setError(message);
        }
      } finally {
        if (requestId === requestRef.current) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [redirectToLogin],
  );

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const refreshBoard = useCallback(
    async (boardId: string) => {
      try {
        const { tasks, complete } = await fetchAllBoardTasks(boardId);
        setBoards((current) =>
          current.map((entry) =>
            entry.board._id === boardId ? { ...entry, tasks, complete, loadError: null } : entry,
          ),
        );
      } catch (caught) {
        if (caught instanceof ApiClientError && caught.status === 401) {
          redirectToLogin();
          return;
        }
        setNotice(
          caught instanceof ApiClientError
            ? `${caught.message} Không tải lại được nhiệm vụ của board.`
            : 'Không tải lại được nhiệm vụ của board. Kiểm tra kết nối rồi thử lại.',
        );
      }
    },
    [redirectToLogin],
  );

  const handleMoveTask = useCallback(
    async (board: BoardDto, task: TaskDto, columnId: string, beforeTaskId: string | null) => {
      setNotice(null);
      try {
        const moved = await moveTask(board._id, task._id, {
          columnId,
          beforeTaskId,
          expectedVersion: task.version,
        });
        setBoards((current) =>
          current.map((entry) =>
            entry.board._id === board._id
              ? {
                  ...entry,
                  tasks: entry.tasks.map((item) => (item._id === moved._id ? moved : item)),
                }
              : entry,
          ),
        );
      } catch (caught) {
        if (caught instanceof ApiClientError && caught.status === 401) {
          redirectToLogin();
          return;
        }
        if (isVersionConflict(caught) || isOrderConflict(caught)) {
          setNotice('Thẻ vừa thay đổi từ tab hoặc người khác. Dữ liệu đã được tải lại.');
          await refreshBoard(board._id);
          return;
        }
        setNotice(
          caught instanceof ApiClientError
            ? `${caught.message} Thử kéo lại thẻ hoặc tải lại trang.`
            : 'Không di chuyển được thẻ. Kiểm tra kết nối rồi kéo lại.',
        );
      }
    },
    [redirectToLogin, refreshBoard],
  );

  const handleEditTask = useCallback(
    async (board: BoardDto, task: TaskDto) => {
      if (editingLoadingId) return;
      setEditingLoadingId(task._id);
      try {
        let members = membersCacheRef.current.get(board._id);
        if (!members) {
          members = await getBoardMembers(board._id);
          membersCacheRef.current.set(board._id, members);
        }
        setEditing({ board, members, task });
      } catch (caught) {
        if (caught instanceof ApiClientError && caught.status === 401) {
          redirectToLogin();
          return;
        }
        setNotice(
          caught instanceof ApiClientError
            ? `${caught.message} Không mở được thẻ để sửa.`
            : 'Không mở được thẻ để sửa. Kiểm tra kết nối rồi thử lại.',
        );
      } finally {
        setEditingLoadingId((current) => (current === task._id ? null : current));
      }
    },
    [editingLoadingId, redirectToLogin],
  );

  const handleTaskSaved = useCallback(async () => {
    if (!editing) return;
    await refreshBoard(editing.board._id);
    setNotice('Đã lưu thay đổi thẻ.');
  }, [editing, refreshBoard]);

  const handleTaskConflict = useCallback(async () => {
    if (!editing) return;
    const boardId = editing.board._id;
    setEditing(null);
    setNotice('Thẻ vừa thay đổi từ tab hoặc người khác. Dữ liệu đã được tải lại.');
    await refreshBoard(boardId);
  }, [editing, refreshBoard]);

  const userId = user?._id ?? '';
  const deferredQuery = useDeferredValue(query);
  const searchTokens = useMemo(
    () => normalizeText(deferredQuery).split(/\s+/).filter(Boolean),
    [deferredQuery],
  );

  const filtered = useMemo(() => {
    const visibleByBoard = new Map<string, TaskDto[]>();
    const mineByBoard = new Map<string, TaskDto[]>();
    let totalMine = 0;
    let totalVisible = 0;
    let boardsWithMine = 0;

    for (const entry of boards) {
      const mine = userId ? entry.tasks.filter((task) => task.assigneeId === userId) : [];
      mineByBoard.set(entry.board._id, mine);
      if (mine.length > 0) boardsWithMine += 1;
      totalMine += mine.length;

      if (boardFilter && entry.board._id !== boardFilter) {
        visibleByBoard.set(entry.board._id, []);
        continue;
      }

      const visible = mine.filter((task) => {
        if (priority && task.priority !== priority) return false;
        if (searchTokens.length === 0) return true;
        const haystack = normalizeText(
          `${task.title} ${task.description} ${task.labels.join(' ')}`,
        );
        return searchTokens.every((token) => haystack.includes(token));
      });
      visibleByBoard.set(entry.board._id, visible);
      totalVisible += visible.length;
    }

    return { visibleByBoard, mineByBoard, totalMine, totalVisible, boardsWithMine };
  }, [boards, userId, boardFilter, priority, searchTokens]);

  const filtersActive = query.trim() !== '' || priority !== '' || boardFilter !== '';
  const sections = boards.filter(
    (entry) => !entry.loadError && (filtered.visibleByBoard.get(entry.board._id)?.length ?? 0) > 0,
  );
  const boardErrors = boards.filter((entry) => entry.loadError);
  const hasBoardErrors = boardErrors.length > 0;

  function clearFilters() {
    setQuery('');
    setPriority('');
    setBoardFilter('');
  }

  function refreshAll() {
    if (loading || refreshing) return;
    void loadAll({ silent: true });
  }

  if (loading) {
    return (
      <main className="flex min-h-dvh flex-col bg-board text-ink">
        <MyTasksHeader />
        <div className="grid flex-1 place-items-center px-6 py-16">
          <p className="flex items-center gap-2 text-[13.5px] text-ink-2">
            <span className="size-2 rounded-full bg-note" aria-hidden="true" />
            Đang tải nhiệm vụ của bạn…
          </p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex min-h-dvh flex-col bg-board text-ink">
        <MyTasksHeader />
        <div className="grid flex-1 place-items-center px-4 py-12">
          <section className="w-full max-w-[480px] rounded-[12px] border border-line bg-surface p-6">
            <p className="inline-flex items-center gap-1.5 rounded-[5px] border border-halt/30 bg-halt/10 px-2 py-1 text-[11.5px] font-semibold text-halt">
              <IconAlert className="size-3.5" />
              Không mở được nhiệm vụ
            </p>
            <h1 className="mt-3 font-display text-[24px] font-semibold leading-tight tracking-[-0.01em] text-ink">
              Chưa tải được nhiệm vụ của bạn
            </h1>
            <p className="mt-2 text-[13.5px] leading-relaxed text-ink-2">
              {error} Kiểm tra bạn còn đăng nhập đúng tài khoản rồi thử lại.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <button type="button" onClick={() => void loadAll()} className="btn btn-primary">
                Thử lại
              </button>
              <Link href="/" className="btn btn-secondary">
                Về danh sách board
              </Link>
            </div>
          </section>
        </div>
      </main>
    );
  }

  const summaryCount = filtersActive ? filtered.totalVisible : filtered.totalMine;

  return (
    <main className="min-h-screen bg-board text-ink">
      <MyTasksHeader />

      <div className="mx-auto w-full max-w-[1320px] px-4 py-6 sm:px-6 sm:py-8">
        <section aria-labelledby="my-tasks-title">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0 sm:flex-1">
              <h1
                id="my-tasks-title"
                className="font-display text-[30px] font-semibold leading-tight tracking-[-0.015em] text-ink sm:text-[38px]"
              >
                Nhiệm vụ của tôi
              </h1>
              <p className="mt-2 max-w-[68ch] text-[14px] leading-relaxed text-ink-2 sm:text-[15px]">
                {user ? (
                  <>
                    Các thẻ được giao cho{' '}
                    <span className="font-semibold text-ink">{user.name}</span> trên mọi board bạn
                    tham gia. Kéo thả để đổi cột hoặc thứ tự ngay tại đây.
                  </>
                ) : (
                  'Các thẻ được giao cho bạn trên mọi board bạn tham gia.'
                )}
              </p>
            </div>
            <div className="flex w-full shrink-0 items-center justify-between gap-4 rounded-[10px] border border-line bg-surface px-4 py-3 shadow-[var(--shadow-paper)] sm:w-auto sm:justify-start">
              <div>
                <p className="font-display text-[24px] font-semibold leading-none tabular-nums text-ink">
                  {summaryCount}
                </p>
                <p className="mt-1 text-[11.5px] leading-tight text-ink-3">
                  {filtersActive
                    ? `khớp / ${filtered.totalMine} việc được giao`
                    : 'việc được giao cho bạn'}
                </p>
              </div>
              <div aria-hidden="true" className="h-8 w-px bg-line" />
              <div>
                <p className="font-display text-[24px] font-semibold leading-none tabular-nums text-ink">
                  {filtered.boardsWithMine}
                </p>
                <p className="mt-1 text-[11.5px] leading-tight text-ink-3">board có việc của bạn</p>
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-[12px] border border-line bg-surface p-3 shadow-[var(--shadow-paper)] sm:p-4">
            <div className="flex flex-wrap items-end gap-2.5">
              <div className="relative w-full min-w-0 sm:w-auto sm:min-w-[220px] sm:flex-1">
                <IconSearch className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-ink-3" />
                <input
                  type="search"
                  aria-label="Tìm nhiệm vụ của tôi"
                  placeholder="Tìm theo tiêu đề, mô tả hoặc nhãn…"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  className="field w-full pl-8 text-[13px]"
                />
              </div>
              <div className="grid w-full min-w-0 grid-cols-2 gap-2 sm:w-auto sm:flex-1 sm:max-w-[360px]">
                <select
                  aria-label="Lọc board"
                  value={boardFilter}
                  onChange={(event) => setBoardFilter(event.target.value)}
                  className="field text-[13px]"
                >
                  <option value="">Mọi board</option>
                  {boards.map((entry) => (
                    <option key={entry.board._id} value={entry.board._id}>
                      {entry.board.name}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Lọc ưu tiên"
                  value={priority}
                  onChange={(event) => setPriority(event.target.value as PriorityFilter)}
                  className="field text-[13px]"
                >
                  {priorityOptions.map((option) => (
                    <option key={option.value || 'all'} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex w-full shrink-0 items-center gap-1.5 sm:w-auto">
                <button
                  type="button"
                  onClick={clearFilters}
                  disabled={!filtersActive}
                  className="btn btn-secondary btn-sm"
                >
                  Xóa lọc
                </button>
                <button
                  type="button"
                  onClick={refreshAll}
                  disabled={refreshing}
                  title="Tải lại nhiệm vụ từ các board"
                  className="btn btn-secondary btn-sm"
                >
                  <IconRefresh
                    className={`size-3.5 ${refreshing ? 'motion-safe:animate-spin' : ''}`}
                  />
                  {refreshing ? 'Đang tải…' : 'Làm mới'}
                </button>
              </div>
            </div>

            {filtersActive ? (
              <p aria-live="polite" className="mt-2 text-[12px] text-ink-3">
                Đang hiển thị {filtered.totalVisible} trên {filtered.totalMine} việc được giao.
              </p>
            ) : null}

            <p className="mt-3 flex items-start gap-1.5 rounded-[8px] border border-line bg-surface-2 px-3 py-2 text-[12px] leading-relaxed text-ink-2">
              <IconMove className="mt-0.5 size-3.5 shrink-0 text-ink-3" />
              <span>
                Thả thẻ lên một thẻ khác để chèn ngay trước thẻ đó, hoặc thả vào khoảng trống của
                cột để đưa xuống cuối. Việc của người khác và thẻ đang bị ẩn bởi bộ lọc vẫn giữ
                nguyên thứ tự.
              </span>
            </p>
          </div>

          {notice ? (
            <div
              role="status"
              className="mt-4 flex items-start justify-between gap-2 rounded-[8px] border border-note-line bg-note-paper px-3 py-2 text-[12.5px] font-medium leading-snug text-note-ink"
            >
              <p className="min-w-0 flex-1 pt-0.5">{notice}</p>
              <button
                type="button"
                onClick={() => setNotice(null)}
                aria-label="Ẩn thông báo"
                title="Ẩn thông báo"
                className="-mr-1 grid size-6 shrink-0 place-items-center rounded-[5px] text-note-ink hover:bg-black/10"
              >
                <IconX className="size-3.5" />
              </button>
            </div>
          ) : null}

          <div className="mt-5 flex flex-col gap-5">
            {boardErrors.map((entry) => (
              <div
                key={entry.board._id}
                role="alert"
                className="flex flex-wrap items-start justify-between gap-3 rounded-[10px] border border-halt/30 bg-halt/10 px-3.5 py-3 text-[13px] leading-relaxed text-halt"
              >
                <div className="flex min-w-0 items-start gap-2">
                  <IconAlert className="mt-0.5 size-4 shrink-0" />
                  <div className="min-w-0">
                    <p className="font-semibold">Không tải được việc của “{entry.board.name}”</p>
                    <p className="mt-0.5 text-[12px] opacity-90">{entry.loadError}</p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void refreshBoard(entry.board._id)}
                    className="btn btn-secondary btn-sm"
                  >
                    Thử lại
                  </button>
                  <Link href={`/boards/${entry.board._id}`} className="btn btn-ghost btn-sm">
                    Mở board
                  </Link>
                </div>
              </div>
            ))}

            {sections.length > 0 ? (
              sections.map((entry) => (
                <MyTasksBoard
                  key={entry.board._id}
                  board={entry.board}
                  allTasks={entry.tasks}
                  visibleTasks={filtered.visibleByBoard.get(entry.board._id) ?? []}
                  myTaskCount={filtered.mineByBoard.get(entry.board._id)?.length ?? 0}
                  filtersActive={filtersActive}
                  dragDisabledReason={
                    entry.complete
                      ? null
                      : 'Board còn thẻ chưa tải hết nên tạm khóa kéo thả. Mở board để xem đầy đủ và kéo thả.'
                  }
                  editingTaskId={editingLoadingId}
                  onEditTask={(board, task) => void handleEditTask(board, task)}
                  onMoveTask={handleMoveTask}
                />
              ))
            ) : hasBoardErrors ? null : boards.length === 0 ? (
              <div className="rounded-[12px] border border-dashed border-line-strong bg-surface/70 px-5 py-8 sm:px-7">
                <p className="font-display text-[20px] font-semibold leading-snug text-ink">
                  Bạn chưa tham gia board nào.
                </p>
                <p className="mt-2 max-w-[56ch] text-[13.5px] leading-relaxed text-ink-2">
                  Tạo board đầu tiên hoặc nhận lời mời từ đồng đội để bắt đầu nhận việc.
                </p>
                <Link href="/" className="btn btn-primary mt-4">
                  Về danh sách board
                </Link>
              </div>
            ) : filtersActive ? (
              <div className="rounded-[12px] border border-dashed border-line-strong bg-surface/70 px-5 py-8 sm:px-7">
                <p className="font-display text-[20px] font-semibold leading-snug text-ink">
                  Không có nhiệm vụ nào khớp bộ lọc.
                </p>
                <p className="mt-2 max-w-[56ch] text-[13.5px] leading-relaxed text-ink-2">
                  Thử từ khóa ngắn hơn hoặc bỏ lọc ưu tiên/board để xem lại toàn bộ việc được giao
                  cho bạn.
                </p>
                <button type="button" onClick={clearFilters} className="btn btn-primary mt-4">
                  Xóa lọc
                </button>
              </div>
            ) : (
              <div className="rounded-[12px] border border-dashed border-line-strong bg-surface/70 px-5 py-8 sm:px-7">
                <p className="font-display text-[20px] font-semibold leading-snug text-ink">
                  Chưa có việc nào được giao cho bạn.
                </p>
                <p className="mt-2 max-w-[58ch] text-[13.5px] leading-relaxed text-ink-2">
                  Mở một board, chuyển ghi chú thành thẻ và chọn “Giao cho tôi” — thẻ sẽ xuất hiện
                  tại đây để bạn kéo thả theo tiến độ.
                </p>
                <Link href="/" className="btn btn-primary mt-4">
                  Về danh sách board
                </Link>
              </div>
            )}
          </div>
        </section>
      </div>

      {editing ? (
        <TaskEditorDialog
          board={editing.board}
          members={editing.members}
          task={editing.task}
          onClose={() => setEditing(null)}
          onSaved={handleTaskSaved}
          onConflict={handleTaskConflict}
        />
      ) : null}
    </main>
  );
}
