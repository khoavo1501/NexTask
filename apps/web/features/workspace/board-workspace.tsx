'use client';

import type {
  ActivityDto,
  BoardDto,
  BoardMemberDetailDto,
  ItemDto,
  PresenceParticipant,
  RealtimeEvent,
  TaskDto,
  VoteResultsDto,
} from '@nextask/contracts';
import { SOCKET_EVENTS } from '@nextask/contracts';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import type { Socket } from 'socket.io-client';
import { AuthHeader } from '../../components/auth-header';
import { BrandMark } from '../../components/brand-mark';
import { ErrorCard } from '../../components/error-screen';
import {
  IconArrowLeft,
  IconCheck,
  IconColumns,
  IconEdit,
  IconEye,
  IconEyeOff,
  IconRecap,
  IconSettings,
  IconUserPlus,
  IconX,
} from '../../components/icons';
import { ThemeToggle } from '../../components/theme-toggle';
import {
  ApiClientError,
  getBoard,
  getBoardMembers,
  getItems,
  getTasks,
  getVoteResults,
  demoteTask,
  isOrderConflict,
  isVersionConflict,
  moveTask,
  promoteBatch,
  promoteItem,
  undoPromote,
  unvoteItem,
  voteItem,
} from '../../lib/api';
import { createBoardSocket } from '../../lib/realtime';
import { OnboardingBoardGuide } from '../onboarding/onboarding-board-guide';
import { BatchPromoteDialog } from '../whiteboard/batch-promote-dialog';
import { PromoteDialog } from '../whiteboard/promote-dialog';
import { Whiteboard } from '../whiteboard/whiteboard';
import { ActivityPanel } from './activity-panel';
import { ColumnManagerDialog } from './column-manager-dialog';
import { DemoteTaskDialog } from './demote-task-dialog';
import { InviteDialog } from './invite-dialog';
import { KanbanBoard, type KanbanFilters } from './kanban-board';
import { RenameBoardDialog } from './rename-board-dialog';
import { ReportPanel } from './report-panel';
import { SettingsDialog } from './settings-dialog';
import { TaskEditorDialog } from './task-editor-dialog';
import { UndoPromoteDialog } from './undo-promote-dialog';
import { PresenceCluster } from './presence-cluster';
import { PromoteFlight, type PromoteFlightData, type PromoteOrigin } from './promote-flight';

interface BoardWorkspaceProps {
  boardId: string;
}

interface WorkspaceData {
  board: BoardDto;
  members: BoardMemberDetailDto[];
  items: ItemDto[];
  tasks: TaskDto[];
}

// Kích thước split desktop: bảng trắng ↔ panel công việc.
const SPLIT_STORAGE_KEY = 'nextask-aside-width';
const WHITEBOARD_STORAGE_KEY = 'nextask-whiteboard-visible';
const MIN_ASIDE_WIDTH = 320;
const MIN_WHITEBOARD_WIDTH = 380;
const SPLITTER_WIDTH = 10;
const SPLIT_MARGINS = 16;
const SPLIT_STEP = 24;
const SPLIT_STEP_LARGE = 80;

function canvasSnapshotChanged(next: ItemDto[], current: ItemDto[]): boolean {
  if (next.length !== current.length) return true;
  const currentVersions = new Map(current.map((item) => [item.shapeId, item.version]));
  return next.some((item) => {
    const currentVersion = currentVersions.get(item.shapeId);
    return currentVersion === undefined || item.version > currentVersion;
  });
}

export function BoardWorkspace({ boardId }: BoardWorkspaceProps) {
  const router = useRouter();
  const [data, setData] = useState<WorkspaceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [errorStatus, setErrorStatus] = useState<number | null>(null);
  const [promoteTarget, setPromoteTarget] = useState<ItemDto | null>(null);
  const [batchPromoteTarget, setBatchPromoteTarget] = useState<ItemDto[] | null>(null);
  const [undoTarget, setUndoTarget] = useState<ActivityDto | null>(null);
  const [showInvite, setShowInvite] = useState(false);
  const [showRename, setShowRename] = useState(false);
  const [showColumns, setShowColumns] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskDto | null>(null);
  const [demoteTarget, setDemoteTarget] = useState<TaskDto | null>(null);
  const [creatingColumnId, setCreatingColumnId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [sidebarTab, setSidebarTab] = useState<'kanban' | 'activities' | 'reports'>('kanban');
  const [mobilePane, setMobilePane] = useState<'whiteboard' | 'kanban' | 'activities' | 'reports'>(
    'whiteboard',
  );
  const [promoteOrigin, setPromoteOrigin] = useState<PromoteOrigin | null>(null);
  const [promoteFlight, setPromoteFlight] = useState<PromoteFlightData | null>(null);
  const [landedTaskId, setLandedTaskId] = useState<string | null>(null);
  const [activityRevision, setActivityRevision] = useState(0);
  const [voteResults, setVoteResults] = useState<VoteResultsDto | null>(null);
  const [filters, setFilters] = useState<KanbanFilters>({
    q: '',
    assigneeId: '',
    priority: '',
  });
  const [hasMoreTasks, setHasMoreTasks] = useState(false);
  const [nextTaskCursor, setNextTaskCursor] = useState<string | null>(null);
  const [loadingMoreTasks, setLoadingMoreTasks] = useState(false);
  const [loadingFilters, setLoadingFilters] = useState(false);
  const [participants, setParticipants] = useState<PresenceParticipant[]>([]);
  const [realtimeStatus, setRealtimeStatus] = useState<'connecting' | 'online' | 'offline'>(
    'connecting',
  );
  const [whiteboardRevision, setWhiteboardRevision] = useState(0);
  const [whiteboardVisible, setWhiteboardVisible] = useState(true);
  const [asideWidth, setAsideWidth] = useState<number | null>(null);
  const [asideActualWidth, setAsideActualWidth] = useState(0);
  const [splitContainerWidth, setSplitContainerWidth] = useState(0);
  const [resizingSplit, setResizingSplit] = useState(false);
  const splitContainerRef = useRef<HTMLDivElement | null>(null);
  const asideRef = useRef<HTMLElement | null>(null);
  const splitDragRef = useRef<{ pointerId: number; startX: number; startWidth: number } | null>(
    null,
  );
  const taskRequestRef = useRef(0);
  const filtersRef = useRef(filters);
  filtersRef.current = filters;
  const socketRef = useRef<Socket | null>(null);
  const seenEventIdsRef = useRef(new Set<string>());
  const hasJoinedRef = useRef(false);
  const itemsRef = useRef<ItemDto[]>([]);
  const itemRefreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingItemVersionsRef = useRef(new Map<string, number>());
  const pendingItemForceRefreshRef = useRef(false);
  const hasWorkspace = data !== null && !loading && !error;

  // Đọc độ rộng panel và trạng thái bảng trắng đã lưu sau khi mount để tránh lệch hydration.
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(SPLIT_STORAGE_KEY);
      if (stored) {
        const parsed = Number.parseFloat(stored);
        if (Number.isFinite(parsed)) setAsideWidth(parsed);
      }
      if (window.localStorage.getItem(WHITEBOARD_STORAGE_KEY) === '0') {
        setWhiteboardVisible(false);
        setMobilePane((pane) => (pane === 'whiteboard' ? 'kanban' : pane));
      }
    } catch {
      // Trình duyệt chặn localStorage: dùng mặc định.
    }

    // Deep-link từ dashboard: ?view=kanban | whiteboard
    const requestedView = new URLSearchParams(window.location.search).get('view');
    if (requestedView === 'kanban') {
      setMobilePane('kanban');
      setSidebarTab('kanban');
    } else if (requestedView === 'whiteboard') {
      setWhiteboardVisible(true);
      setMobilePane('whiteboard');
    }
  }, []);

  // Theo dõi kích thước thật của khung và panel để clamp và báo ARIA chính xác.
  useEffect(() => {
    if (!hasWorkspace) return;
    const container = splitContainerRef.current;
    const aside = asideRef.current;
    if (!container || !aside) return;
    const measure = () => {
      const containerWidth = container.clientWidth;
      setSplitContainerWidth(containerWidth);
      setAsideActualWidth(Math.round(aside.getBoundingClientRect().width));
      if (containerWidth >= 1024 && whiteboardVisible) {
        const maxWidth = Math.max(
          MIN_ASIDE_WIDTH,
          containerWidth - SPLIT_MARGINS - SPLITTER_WIDTH - MIN_WHITEBOARD_WIDTH,
        );
        setAsideWidth((current) => {
          if (current === null) return current;
          const clamped = Math.min(Math.max(current, MIN_ASIDE_WIDTH), maxWidth);
          return clamped === current ? current : clamped;
        });
      }
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    observer.observe(aside);
    return () => observer.disconnect();
  }, [hasWorkspace, whiteboardVisible]);

  // Giữ con trỏ và chặn chọn chữ khi đang kéo thanh chia.
  useEffect(() => {
    if (!resizingSplit) return;
    const previousCursor = document.body.style.cursor;
    const previousSelect = document.body.style.userSelect;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
    return () => {
      document.body.style.cursor = previousCursor;
      document.body.style.userSelect = previousSelect;
    };
  }, [resizingSplit]);

  function maxAsideWidth(): number {
    const container = splitContainerRef.current;
    if (!container) return Number.POSITIVE_INFINITY;
    return Math.max(
      MIN_ASIDE_WIDTH,
      container.clientWidth - SPLIT_MARGINS - SPLITTER_WIDTH - MIN_WHITEBOARD_WIDTH,
    );
  }

  function updateAsideWidth(width: number) {
    const clamped = Math.round(Math.min(Math.max(width, MIN_ASIDE_WIDTH), maxAsideWidth()));
    setAsideWidth(clamped);
    try {
      window.localStorage.setItem(SPLIT_STORAGE_KEY, String(clamped));
    } catch {
      // Không lưu được thì vẫn áp dụng cho phiên hiện tại.
    }
  }

  function resetAsideWidth() {
    setAsideWidth(null);
    try {
      window.localStorage.removeItem(SPLIT_STORAGE_KEY);
    } catch {
      // Bỏ qua khi localStorage bị chặn.
    }
  }

  function handleSplitPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const aside = asideRef.current;
    if (!aside) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    splitDragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startWidth: aside.getBoundingClientRect().width,
    };
    setResizingSplit(true);
  }

  function handleSplitPointerMove(event: PointerEvent<HTMLDivElement>) {
    const drag = splitDragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    updateAsideWidth(drag.startWidth - (event.clientX - drag.startX));
  }

  function handleSplitPointerEnd(event: PointerEvent<HTMLDivElement>) {
    const drag = splitDragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    splitDragRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setResizingSplit(false);
  }

  function handleSplitterKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const aside = asideRef.current;
    const container = splitContainerRef.current;
    if (!aside || !container) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      resetAsideWidth();
      return;
    }
    const current = aside.getBoundingClientRect().width;
    const step = event.shiftKey ? SPLIT_STEP_LARGE : SPLIT_STEP;
    let next: number | null = null;
    if (event.key === 'ArrowLeft') next = current + step;
    else if (event.key === 'ArrowRight') next = current - step;
    else if (event.key === 'Home') next = MIN_ASIDE_WIDTH;
    else if (event.key === 'End') next = container.clientWidth;
    if (next === null) return;
    event.preventDefault();
    updateAsideWidth(next);
  }

  // `silent` dùng cho đồng bộ nền (realtime, xung đột phiên bản): không bật màn hình
  // "Đang tải board…" để giao diện và ô tìm kiếm không bị thay mới/mất focus.
  const loadWorkspace = useCallback(
    async (options?: { silent?: boolean }) => {
      const silent = options?.silent === true;
      if (!silent) {
        setLoading(true);
        setError(null);
        setErrorStatus(null);
      }
      try {
        const currentFilters = filtersRef.current;
        const [board, members, items, taskPage, results] = await Promise.all([
          getBoard(boardId),
          getBoardMembers(boardId),
          getItems(boardId),
          getTasks(boardId, {
            q: currentFilters.q.trim() || undefined,
            assigneeId: currentFilters.assigneeId || undefined,
            priority: currentFilters.priority || undefined,
          }),
          getVoteResults(boardId),
        ]);
        setData({ board, members, items, tasks: taskPage.tasks });
        setVoteResults(results);
        setHasMoreTasks(taskPage.hasMore);
        setNextTaskCursor(taskPage.nextCursor);
      } catch (caught) {
        if (caught instanceof ApiClientError && caught.status === 401) {
          const nextPath = `${window.location.pathname}${window.location.search}`;
          router.replace(`/login?next=${encodeURIComponent(nextPath)}`);
          return;
        }
        const message =
          caught instanceof ApiClientError ? caught.message : 'Không tải được board, thử lại sau.';
        if (silent) {
          setNotice(message);
          return;
        }
        setError(message);
        setErrorStatus(caught instanceof ApiClientError ? caught.status : null);
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [boardId, router],
  );

  useEffect(() => {
    void loadWorkspace();
  }, [loadWorkspace]);

  useEffect(() => {
    if (data?.board.name) {
      document.title = `${data.board.name} · NexTask`;
    }
  }, [data?.board.name]);

  useEffect(() => {
    if (!landedTaskId) return;
    const timer = setTimeout(() => setLandedTaskId(null), 1800);
    return () => clearTimeout(timer);
  }, [landedTaskId]);

  const handlePromoteLanded = useCallback((taskId: string) => {
    setLandedTaskId(taskId);
  }, []);

  const handlePromoteFlightDone = useCallback(() => {
    setPromoteFlight(null);
  }, []);

  const handlePromoteRequest = useCallback((item: ItemDto, origin?: PromoteOrigin) => {
    setPromoteOrigin(origin ?? null);
    setPromoteTarget(item);
  }, []);

  useEffect(() => {
    itemsRef.current = data?.items ?? [];
  }, [data?.items]);

  useEffect(() => {
    return () => {
      if (itemRefreshTimerRef.current) clearTimeout(itemRefreshTimerRef.current);
    };
  }, []);

  const handleItemsChange = useCallback((items: ItemDto[]) => {
    itemsRef.current = items;
    setData((current) => (current ? { ...current, items } : current));
  }, []);

  const loadTasks = useCallback(
    async (currentFilters: KanbanFilters, cursor: string | null = null) => {
      const requestId = taskRequestRef.current + 1;
      taskRequestRef.current = requestId;

      try {
        const page = await getTasks(boardId, {
          q: currentFilters.q.trim() || undefined,
          assigneeId: currentFilters.assigneeId || undefined,
          priority: currentFilters.priority || undefined,
          cursor: cursor ?? undefined,
        });
        if (requestId !== taskRequestRef.current) return;
        setData((current) => {
          if (!current) return current;
          if (!cursor) return { ...current, tasks: page.tasks };
          const existing = new Set(current.tasks.map((task) => task._id));
          return {
            ...current,
            tasks: [...current.tasks, ...page.tasks.filter((task) => !existing.has(task._id))],
          };
        });
        setHasMoreTasks(page.hasMore);
        setNextTaskCursor(page.nextCursor);
        if (!cursor) setLoadingFilters(false);
      } catch (caught) {
        if (requestId !== taskRequestRef.current) return;
        if (!cursor) setLoadingFilters(false);
        setNotice(
          caught instanceof ApiClientError
            ? `${caught.message} Bấm “Xóa lọc” hoặc thử lại.`
            : 'Không tải được danh sách thẻ đã lọc. Kiểm tra kết nối rồi thử lại.',
        );
      }
    },
    [boardId],
  );

  const loadMoreTasks = useCallback(async () => {
    if (!nextTaskCursor || loadingMoreTasks) return;
    setLoadingMoreTasks(true);
    try {
      await loadTasks(filters, nextTaskCursor);
    } finally {
      setLoadingMoreTasks(false);
    }
  }, [filters, loadTasks, loadingMoreTasks, nextTaskCursor]);

  const lastFilterKeyRef = useRef<string | null>(null);
  useEffect(() => {
    // Lần mount đầu đã được loadWorkspace() tải kèm bộ lọc hiện tại.
    const key = `${filters.q}\u0000${filters.assigneeId}\u0000${filters.priority}`;
    if (lastFilterKeyRef.current === null) {
      lastFilterKeyRef.current = key;
      return;
    }
    if (lastFilterKeyRef.current === key) return;
    lastFilterKeyRef.current = key;
    setLoadingFilters(true);
    void loadTasks(filters);
  }, [filters, loadTasks]);

  const refreshRealtimeSnapshot = useCallback(async () => {
    const [items, taskPage] = await Promise.all([getItems(boardId), getTasks(boardId)]);
    const canvasChanged = canvasSnapshotChanged(items, itemsRef.current);
    itemsRef.current = items;
    setData((current) => (current ? { ...current, items, tasks: taskPage.tasks } : current));
    setHasMoreTasks(taskPage.hasMore);
    setNextTaskCursor(taskPage.nextCursor);
    if (canvasChanged) {
      setWhiteboardRevision((value) => value + 1);
      setNotice('Bảng trắng vừa thay đổi từ tab hoặc người khác. Đã tải lại.');
    }
  }, [boardId]);

  const scheduleItemRefresh = useCallback(() => {
    if (itemRefreshTimerRef.current) clearTimeout(itemRefreshTimerRef.current);
    itemRefreshTimerRef.current = setTimeout(() => {
      itemRefreshTimerRef.current = null;
      const pendingVersions = pendingItemVersionsRef.current;
      const forceRefresh = pendingItemForceRefreshRef.current;
      pendingItemVersionsRef.current = new Map();
      pendingItemForceRefreshRef.current = false;

      const localVersions = new Map(itemsRef.current.map((item) => [item.shapeId, item.version]));
      const caughtUp = [...pendingVersions.entries()].every(
        ([shapeId, version]) => (localVersions.get(shapeId) ?? 0) >= version,
      );
      if (!forceRefresh && caughtUp) return;
      void refreshRealtimeSnapshot();
    }, 300);
  }, [refreshRealtimeSnapshot]);

  const handleRealtimeEvent = useCallback(
    (event: RealtimeEvent) => {
      if (seenEventIdsRef.current.has(event.id)) return;
      seenEventIdsRef.current.add(event.id);
      if (seenEventIdsRef.current.size > 500) {
        const oldest = seenEventIdsRef.current.values().next().value;
        if (oldest) seenEventIdsRef.current.delete(oldest);
      }

      if (event.type === 'board:resync') {
        setNotice('Board cần đồng bộ lại sau thay đổi realtime. Đang tải dữ liệu…');
        void loadWorkspace({ silent: true });
        return;
      }

      if (event.type.startsWith('item:')) {
        const payloadItem = (event.payload as { item?: ItemDto } | null | undefined)?.item;
        if (payloadItem) {
          const local = itemsRef.current.find((item) => item.shapeId === payloadItem.shapeId);
          if (local) {
            const sameVersion = payloadItem.version <= local.version;
            const sameMetadata =
              sameVersion &&
              payloadItem.promotedTaskId === local.promotedTaskId &&
              payloadItem.votes.length === local.votes.length;
            if (sameMetadata) return;
            const pendingVersions = pendingItemVersionsRef.current;
            const previous = pendingVersions.get(payloadItem.shapeId) ?? 0;
            pendingVersions.set(payloadItem.shapeId, Math.max(previous, payloadItem.version));
            if (sameVersion) pendingItemForceRefreshRef.current = true;
          } else {
            const pendingVersions = pendingItemVersionsRef.current;
            const previous = pendingVersions.get(payloadItem.shapeId) ?? 0;
            pendingVersions.set(payloadItem.shapeId, Math.max(previous, payloadItem.version));
          }
        } else {
          pendingItemForceRefreshRef.current = true;
        }
        setActivityRevision((value) => value + 1);
        scheduleItemRefresh();
        return;
      }

      if (event.type.startsWith('task:')) {
        setNotice('Kanban vừa thay đổi từ tab hoặc người khác. Đã tải lại.');
        setActivityRevision((value) => value + 1);
        void loadTasks(filtersRef.current);
        return;
      }
    },
    [loadTasks, loadWorkspace, scheduleItemRefresh],
  );

  useEffect(() => {
    const socket = createBoardSocket();
    socketRef.current = socket;

    socket.on('connect', () => {
      setRealtimeStatus('online');
      socket.emit(SOCKET_EVENTS.boardJoin, { boardId }, (ack: { ok: boolean; error?: string }) => {
        if (!ack.ok) {
          setRealtimeStatus('offline');
          return;
        }
        if (hasJoinedRef.current) void loadWorkspace({ silent: true });
        hasJoinedRef.current = true;
      });
    });
    socket.on('disconnect', () => setRealtimeStatus('offline'));
    socket.on('connect_error', () => setRealtimeStatus('offline'));
    socket.on(SOCKET_EVENTS.boardEvent, handleRealtimeEvent);
    socket.on(SOCKET_EVENTS.presenceList, (list: PresenceParticipant[]) => {
      setParticipants(list);
    });
    socket.on(
      SOCKET_EVENTS.presenceCursor,
      (payload: { socketId: string; x: number; y: number }) => {
        setParticipants((current) =>
          current.map((entry) =>
            entry.socketId === payload.socketId
              ? { ...entry, cursor: { x: payload.x, y: payload.y } }
              : entry,
          ),
        );
      },
    );

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [boardId, handleRealtimeEvent, loadWorkspace]);

  const handlePromote = useCallback(
    async (input: { columnId: string; assignToMe: boolean }) => {
      if (!promoteTarget) return;

      try {
        const result = await promoteItem(boardId, promoteTarget._id, {
          columnId: input.columnId,
          assignToMe: input.assignToMe,
          expectedItemVersion: promoteTarget.version,
        });
        setData((current) => {
          if (!current) return current;
          return {
            ...current,
            items: current.items.map((item) => (item._id === result.item._id ? result.item : item)),
            tasks: [...current.tasks.filter((task) => task._id !== result.task._id), result.task],
          };
        });
        const origin = promoteOrigin;
        setPromoteTarget(null);
        setPromoteOrigin(null);
        setActivityRevision((value) => value + 1);
        setSidebarTab('kanban');
        setMobilePane((pane) => (pane === 'whiteboard' ? 'kanban' : pane));
        setNotice('Đã chuyển ghi chú thành task. Thẻ mới đã nằm trên Kanban.');
        if (origin) {
          setPromoteFlight({
            id: Date.now(),
            taskId: result.task._id,
            text: result.task.title,
            origin,
          });
        } else {
          setLandedTaskId(result.task._id);
        }
        await loadTasks(filters);
      } catch (caught) {
        if (isVersionConflict(caught)) {
          setPromoteTarget(null);
          setPromoteOrigin(null);
          setNotice(
            'Ghi chú vừa thay đổi từ tab hoặc người khác. Board đã được tải lại — thử chuyển lại nếu cần.',
          );
          await loadWorkspace({ silent: true });
          return;
        }
        throw caught;
      }
    },
    [boardId, filters, loadTasks, loadWorkspace, promoteOrigin, promoteTarget],
  );

  const handleVote = useCallback(
    async (item: ItemDto, action: 'vote' | 'unvote') => {
      try {
        const result =
          action === 'vote'
            ? await voteItem(boardId, item._id)
            : await unvoteItem(boardId, item._id);
        setData((current) =>
          current
            ? {
                ...current,
                items: current.items.map((entry) =>
                  entry._id === result.item._id ? result.item : entry,
                ),
              }
            : current,
        );
        setVoteResults((current) =>
          current
            ? {
                ...current,
                viewer: { ...current.viewer, ...result.budget },
                usage: current.usage.map((entry) =>
                  entry.userId === current.viewer.userId ? { ...entry, ...result.budget } : entry,
                ),
              }
            : current,
        );
        setActivityRevision((value) => value + 1);
        setNotice(action === 'vote' ? 'Đã bỏ phiếu cho ghi chú.' : 'Đã rút phiếu khỏi ghi chú.');
      } catch (caught) {
        if (caught instanceof ApiClientError) {
          setNotice(caught.message);
          await loadWorkspace({ silent: true });
          return;
        }
        throw caught;
      }
    },
    [boardId, loadWorkspace],
  );

  const handleBatchPromote = useCallback(
    async (input: { columnId: string; assignToMe: boolean }) => {
      if (!batchPromoteTarget) return;
      try {
        const result = await promoteBatch(boardId, {
          columnId: input.columnId,
          assignToMe: input.assignToMe,
          items: batchPromoteTarget.map((item) => ({
            itemId: item._id,
            expectedItemVersion: item.version,
          })),
        });
        setData((current) => {
          if (!current) return current;
          const itemMap = new Map(result.items.map((item) => [item._id, item]));
          return {
            ...current,
            items: current.items.map((item) => itemMap.get(item._id) ?? item),
            tasks: [
              ...current.tasks.filter(
                (task) => !result.tasks.some((incoming) => incoming._id === task._id),
              ),
              ...result.tasks,
            ],
          };
        });
        setBatchPromoteTarget(null);
        setActivityRevision((value) => value + 1);
        setWhiteboardRevision((value) => value + 1);
        setSidebarTab('kanban');
        setMobilePane((pane) => (pane === 'whiteboard' ? 'kanban' : pane));
        setNotice(
          `Đã chuyển ${result.tasks.length} ghi chú thành task. Các thẻ mới đã nằm trên Kanban.`,
        );
        await loadTasks(filters);
      } catch (caught) {
        if (
          isVersionConflict(caught) ||
          (caught instanceof ApiClientError && caught.code === 'BATCH_PROMOTE_CONFLICT')
        ) {
          setBatchPromoteTarget(null);
          setNotice(
            'Có ghi chú trong nhóm vừa thay đổi từ tab hoặc người khác. Dữ liệu đã được tải lại — chọn lại rồi thử tiếp.',
          );
          await loadWorkspace({ silent: true });
          await loadTasks(filters);
          return;
        }
        throw caught;
      }
    },
    [batchPromoteTarget, boardId, filters, loadTasks, loadWorkspace],
  );

  const handleDemote = useCallback(async () => {
    if (!demoteTarget || !data) return;
    const item = data.items.find((entry) => entry._id === demoteTarget.sourceItemId);
    if (!item) {
      setDemoteTarget(null);
      setNotice('Không tìm thấy ghi chú gốc của thẻ này. Board đã được tải lại.');
      await loadWorkspace({ silent: true });
      return;
    }

    try {
      const result = await demoteTask(boardId, demoteTarget._id, {
        expectedTaskVersion: demoteTarget.version,
        expectedItemVersion: item.version,
      });
      setData((current) => {
        if (!current) return current;
        return {
          ...current,
          items: current.items.map((entry) =>
            entry._id === result.item._id ? result.item : entry,
          ),
          tasks: current.tasks.filter((task) => task._id !== result.task._id),
        };
      });
      setDemoteTarget(null);
      setActivityRevision((value) => value + 1);
      setWhiteboardRevision((value) => value + 1);
      setNotice('Đã đưa thẻ về bảng trắng. Ghi chú gốc vẫn còn trên bảng.');
      await loadTasks(filters);
    } catch (caught) {
      if (isVersionConflict(caught)) {
        setDemoteTarget(null);
        setNotice('Thẻ hoặc ghi chú vừa thay đổi từ tab hoặc người khác. Dữ liệu đã được tải lại.');
        await loadWorkspace({ silent: true });
        await loadTasks(filters);
        return;
      }
      if (
        caught instanceof ApiClientError &&
        (caught.code === 'ALREADY_DEMOTED' || caught.code === 'TASK_NOT_DEMOTABLE')
      ) {
        setDemoteTarget(null);
        setNotice(caught.message);
        await loadWorkspace({ silent: true });
        await loadTasks(filters);
        return;
      }
      throw caught;
    }
  }, [boardId, data, demoteTarget, filters, loadTasks, loadWorkspace]);

  const handleUndoPromote = useCallback(async () => {
    if (!undoTarget) return;
    try {
      const result = await undoPromote(boardId, undoTarget._id);
      setData((current) => {
        if (!current) return current;
        return {
          ...current,
          items: current.items.map((item) => (item._id === result.item._id ? result.item : item)),
          tasks: current.tasks.filter((task) => task._id !== result.task._id),
        };
      });
      setUndoTarget(null);
      setActivityRevision((value) => value + 1);
      setWhiteboardRevision((value) => value + 1);
      setNotice('Đã hoàn tác chuyển thành task. Thẻ đã rời Kanban.');
      await loadTasks(filters);
    } catch (caught) {
      if (
        caught instanceof ApiClientError &&
        (caught.code === 'UNDO_NO_LONGER_SAFE' || caught.code === 'UNDO_NOT_AVAILABLE')
      ) {
        setUndoTarget(null);
        setNotice(caught.message);
        await loadWorkspace({ silent: true });
        await loadTasks(filters);
        return;
      }
      throw caught;
    }
  }, [boardId, filters, loadTasks, loadWorkspace, undoTarget]);

  const handleRenamed = useCallback((board: BoardDto) => {
    setData((current) => (current ? { ...current, board } : current));
  }, []);

  const handleRenameConflict = useCallback(() => {
    setShowRename(false);
    setNotice('Board vừa thay đổi từ tab hoặc người khác. Dữ liệu đã được tải lại.');
    void loadWorkspace({ silent: true });
  }, [loadWorkspace]);

  const handleMoveTask = useCallback(
    async (
      taskId: string,
      columnId: string,
      beforeTaskId: string | null,
      expectedVersion: number,
    ) => {
      setNotice(null);
      try {
        const moved = await moveTask(boardId, taskId, {
          columnId,
          beforeTaskId,
          expectedVersion,
        });
        setData((current) => {
          if (!current) return current;
          return {
            ...current,
            tasks: current.tasks.map((task) => (task._id === moved._id ? moved : task)),
          };
        });
        await loadTasks(filters);
      } catch (caught) {
        if (isVersionConflict(caught) || isOrderConflict(caught)) {
          setNotice('Kanban vừa thay đổi từ tab hoặc người khác. Dữ liệu đã được tải lại.');
          await loadWorkspace({ silent: true });
          await loadTasks(filters);
          return;
        }
        setNotice(
          caught instanceof ApiClientError
            ? `${caught.message} Thử kéo lại thẻ hoặc tải lại trang.`
            : 'Không di chuyển được thẻ. Kiểm tra kết nối rồi kéo lại.',
        );
      }
    },
    [boardId, filters, loadTasks, loadWorkspace],
  );

  const handleTaskSaved = useCallback(async () => {
    await loadTasks(filters);
  }, [filters, loadTasks]);

  const handleTaskConflict = useCallback(async () => {
    setEditingTask(null);
    setCreatingColumnId(null);
    setNotice('Thẻ vừa thay đổi từ tab hoặc người khác. Dữ liệu đã được tải lại.');
    await loadWorkspace({ silent: true });
    await loadTasks(filters);
  }, [filters, loadTasks, loadWorkspace]);

  const handleColumnsSaved = useCallback(
    async (board: BoardDto) => {
      setData((current) => (current ? { ...current, board } : current));
      setShowColumns(false);
      await loadTasks(filters);
    },
    [filters, loadTasks],
  );

  const handleColumnsConflict = useCallback(async () => {
    setShowColumns(false);
    setNotice('Cột vừa thay đổi từ tab hoặc người khác. Dữ liệu đã được tải lại.');
    await loadWorkspace({ silent: true });
    await loadTasks(filters);
  }, [filters, loadTasks, loadWorkspace]);

  const handleSettingsSaved = useCallback((board: BoardDto) => {
    setData((current) => (current ? { ...current, board } : current));
    setShowSettings(false);
    setNotice('Đã lưu quy tắc board. Báo cáo sẽ dùng các con số mới.');
  }, []);

  const handleSettingsConflict = useCallback(async () => {
    setShowSettings(false);
    setNotice('Board vừa thay đổi từ tab hoặc người khác. Dữ liệu đã được tải lại.');
    await loadWorkspace({ silent: true });
  }, [loadWorkspace]);

  if (loading) {
    return (
      <main className="flex min-h-dvh flex-col bg-board text-ink">
        <header className="border-b border-line bg-surface px-4 py-3 sm:px-6">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
            <Link
              href="/"
              aria-label="Về danh sách board"
              className="inline-flex items-center rounded-[6px]"
            >
              <BrandMark />
            </Link>
            <AuthHeader compact />
          </div>
        </header>
        <div className="grid flex-1 place-items-center px-6 py-16">
          <p className="flex items-center gap-2 text-[13.5px] text-ink-2">
            <span className="size-2 rounded-full bg-note" aria-hidden="true" />
            Đang tải board…
          </p>
        </div>
      </main>
    );
  }

  if (error || !data) {
    const forbidden = errorStatus === 403;
    const missing = errorStatus === 404;
    return (
      <main className="flex min-h-dvh flex-col bg-board text-ink">
        <header className="border-b border-line bg-surface px-4 py-3 sm:px-6">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
            <Link
              href="/"
              aria-label="Về danh sách board"
              className="inline-flex items-center rounded-[6px]"
            >
              <BrandMark />
            </Link>
            <AuthHeader compact />
          </div>
        </header>
        <div className="grid flex-1 place-items-center px-4 py-10 sm:py-12">
          <div className="w-full max-w-[480px]">
            <ErrorCard
              variant={forbidden ? 'torn' : 'dropped'}
              label={forbidden ? '403' : missing ? '404' : '!'}
              title={
                forbidden
                  ? 'Bạn chưa được cấp quyền vào board này'
                  : missing
                    ? 'Board này không tồn tại hoặc bạn chưa được mời'
                    : 'Board chưa sẵn sàng để mở'
              }
              description={
                forbidden
                  ? 'Board này chỉ dành cho thành viên được mời. Nhờ chủ board gửi link mời hoặc quay về danh sách board của bạn.'
                  : missing
                    ? 'Có thể đường dẫn đã đổi, board đã bị xoá, hoặc bạn đang đăng nhập bằng tài khoản chưa được thêm vào board này. Kiểm tra lại tài khoản hoặc nhờ chủ board gửi link mời.'
                    : `${error ?? 'Không mở được board.'} Kiểm tra kết nối mạng và bạn còn đăng nhập đúng tài khoản rồi thử lại.`
              }
              actions={
                <>
                  <button
                    type="button"
                    onClick={() => void loadWorkspace()}
                    className="btn btn-primary"
                  >
                    Thử lại
                  </button>
                  <Link href="/" className="btn btn-secondary">
                    Về danh sách board
                  </Link>
                </>
              }
            />
          </div>
        </div>
      </main>
    );
  }

  const noteCount = data.items.filter((item) => item.type === 'note').length;
  const frameCount = data.items.filter((item) => item.type === 'frame').length;
  const isOwner = data.board.viewerRole === 'owner';
  const currentUserId = voteResults?.viewer.userId ?? '';
  const paneItems = [
    { id: 'whiteboard', label: 'Bảng trắng' },
    { id: 'kanban', label: 'Kanban' },
    { id: 'activities', label: 'Hoạt động' },
    { id: 'reports', label: 'Báo cáo' },
  ] as const;

  const visiblePaneItems = paneItems.filter(
    (pane) => whiteboardVisible || pane.id !== 'whiteboard',
  );
  const showWhiteboardPane = mobilePane === 'whiteboard' && whiteboardVisible;

  function showPane(pane: (typeof paneItems)[number]['id']) {
    setMobilePane(pane);
    if (pane !== 'whiteboard') setSidebarTab(pane);
  }

  function setWhiteboardVisibility(next: boolean) {
    setWhiteboardVisible(next);
    try {
      window.localStorage.setItem(WHITEBOARD_STORAGE_KEY, next ? '1' : '0');
    } catch {
      // Không lưu được thì vẫn áp dụng cho phiên hiện tại.
    }
    if (next) {
      setMobilePane('whiteboard');
    } else if (mobilePane === 'whiteboard') {
      setMobilePane(sidebarTab);
    }
  }

  function closePromote() {
    setPromoteTarget(null);
    setPromoteOrigin(null);
  }

  const splitMax = Math.max(
    MIN_ASIDE_WIDTH,
    (splitContainerWidth || 1440) - SPLIT_MARGINS - SPLITTER_WIDTH - MIN_WHITEBOARD_WIDTH,
  );
  const splitNow = Math.min(
    Math.max(asideActualWidth || MIN_ASIDE_WIDTH, MIN_ASIDE_WIDTH),
    splitMax,
  );

  return (
    <main className="flex h-dvh min-h-0 flex-col overflow-hidden bg-board text-ink">
      <header className="shrink-0 border-b border-line bg-surface">
        <div className="flex flex-col gap-2 px-3 py-2.5 sm:px-4 xl:flex-row xl:items-center xl:justify-between xl:gap-3">
          <div className="flex min-w-0 items-center gap-2.5 xl:flex-1">
            <Link
              href="/"
              aria-label="Về danh sách board"
              title="Về danh sách board"
              className="btn btn-secondary btn-sm shrink-0 gap-1 px-2"
            >
              <IconArrowLeft className="size-4" />
              <span className="hidden sm:inline">DS board</span>
            </Link>
            <div className="min-w-0">
              <h1 className="flex min-w-0 items-center gap-2 font-display text-[18px] font-semibold leading-tight tracking-[-0.01em] text-ink">
                <span className="truncate">{data.board.name}</span>
                <span
                  className={`hidden shrink-0 rounded-[4px] border px-1.5 py-px text-[10.5px] font-semibold sm:inline ${
                    isOwner
                      ? 'border-note-line bg-note-paper text-note-ink'
                      : 'border-line bg-surface-2 text-ink-2'
                  }`}
                >
                  {isOwner ? 'Chủ board' : 'Thành viên'}
                </span>
              </h1>
              <p className="mt-0.5 truncate text-[11.5px] text-ink-3">
                {noteCount} ghi chú · {frameCount} frame · {data.tasks.length} task
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 xl:justify-end">
            <button
              type="button"
              onClick={() => setWhiteboardVisibility(!whiteboardVisible)}
              aria-label={whiteboardVisible ? 'Ẩn bảng trắng' : 'Hiện bảng trắng'}
              title={
                whiteboardVisible
                  ? 'Ẩn bảng trắng để mở rộng bảng công việc'
                  : 'Hiện lại bảng trắng'
              }
              className="btn btn-secondary btn-sm"
            >
              {whiteboardVisible ? (
                <IconEyeOff className="size-3.5" />
              ) : (
                <IconEye className="size-3.5" />
              )}
              <span className="hidden sm:inline">
                {whiteboardVisible ? 'Ẩn bảng trắng' : 'Hiện bảng trắng'}
              </span>
            </button>
            <Link
              href="/my-tasks"
              aria-label="Nhiệm vụ của tôi"
              title="Xem việc được giao cho bạn trên mọi board"
              className="btn btn-secondary btn-sm"
            >
              <IconCheck className="size-3.5" />
              <span className="hidden md:inline">Nhiệm vụ của tôi</span>
            </Link>
            <Link
              href={`/boards/${boardId}/recap`}
              aria-label="Tổng kết buổi retro"
              title="Xem tổng kết buổi retro"
              className="btn btn-secondary btn-sm"
            >
              <IconRecap className="size-3.5" />
              <span className="hidden md:inline">Tổng kết</span>
            </Link>
            {isOwner ? (
              <>
                <button
                  type="button"
                  onClick={() => setShowInvite(true)}
                  title="Tạo link mời đồng đội vào board"
                  className="btn btn-sm border border-note-line bg-note-paper text-note-ink hover:brightness-95"
                >
                  <IconUserPlus className="size-3.5" />
                  Mời
                </button>
                <button
                  type="button"
                  onClick={() => setShowRename(true)}
                  className="btn btn-secondary btn-sm"
                >
                  <IconEdit className="size-3.5" />
                  Đổi tên
                </button>
                <button
                  type="button"
                  onClick={() => setShowColumns(true)}
                  className="btn btn-secondary btn-sm"
                >
                  <IconColumns className="size-3.5" />
                  Cột
                </button>
                <button
                  type="button"
                  onClick={() => setShowSettings(true)}
                  className="btn btn-secondary btn-sm"
                >
                  <IconSettings className="size-3.5" />
                  Cài đặt
                </button>
              </>
            ) : null}
            <PresenceCluster
              participants={participants}
              status={realtimeStatus}
              currentUserId={currentUserId}
            />
            <ThemeToggle />
            <AuthHeader compact />
          </div>
        </div>
      </header>

      <OnboardingBoardGuide
        boardId={boardId}
        noteCount={noteCount}
        onOpenInvite={() => setShowInvite(true)}
      />

      {notice ? (
        <div
          role="status"
          className="flex shrink-0 items-start justify-between gap-2 border-b border-note-line bg-note-paper px-3 py-1.5 text-[12.5px] font-medium leading-snug text-note-ink sm:px-4"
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

      <div
        role="group"
        aria-label="Chọn khu vực làm việc"
        className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-line bg-surface px-2.5 py-1.5 lg:hidden"
      >
        {visiblePaneItems.map((pane) => (
          <button
            key={pane.id}
            type="button"
            onClick={() => showPane(pane.id)}
            aria-pressed={mobilePane === pane.id}
            className="tab-btn flex-1"
          >
            {pane.label}
          </button>
        ))}
      </div>

      <div ref={splitContainerRef} className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <section
          aria-label="Bảng trắng"
          className={`relative min-h-0 flex-1 overflow-hidden bg-[#f5f7f3] lg:m-2 lg:mr-0 lg:rounded-[12px] lg:border lg:border-line ${
            whiteboardVisible ? 'lg:block' : 'lg:hidden'
          } ${showWhiteboardPane ? 'block' : 'hidden'}`}
        >
          <div className="absolute inset-0">
            <Whiteboard
              key={`whiteboard-${whiteboardRevision}`}
              board={data.board}
              initialItems={data.items}
              items={data.items}
              tasks={data.tasks}
              presence={participants}
              onCursorMove={(point) => socketRef.current?.emit(SOCKET_EVENTS.presenceCursor, point)}
              onItemsChange={handleItemsChange}
              onPromoteRequest={handlePromoteRequest}
              onPromoteBatchRequest={setBatchPromoteTarget}
              currentUserId={currentUserId}
              voteUsage={voteResults?.viewer ?? { used: 0, limit: 0 }}
              onVote={(item) => handleVote(item, 'vote')}
              onUnvote={(item) => handleVote(item, 'unvote')}
            />
          </div>
        </section>

        {whiteboardVisible ? (
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label="Đổi độ rộng giữa bảng trắng và bảng công việc"
            aria-valuemin={MIN_ASIDE_WIDTH}
            aria-valuemax={splitMax}
            aria-valuenow={Math.round(splitNow)}
            aria-valuetext={`Bảng công việc rộng ${Math.round(splitNow)} pixel`}
            tabIndex={0}
            title="Kéo để đổi độ rộng · nhấp đúp để về mặc định"
            onPointerDown={handleSplitPointerDown}
            onPointerMove={handleSplitPointerMove}
            onPointerUp={handleSplitPointerEnd}
            onPointerCancel={handleSplitPointerEnd}
            onLostPointerCapture={handleSplitPointerEnd}
            onDoubleClick={resetAsideWidth}
            onKeyDown={handleSplitterKeyDown}
            className="group relative hidden w-2.5 shrink-0 cursor-col-resize touch-none select-none items-center justify-center lg:flex"
          >
            <span
              aria-hidden="true"
              className={`flex h-11 w-[11px] flex-col items-center justify-center gap-[3px] rounded-full border transition-colors ${
                resizingSplit
                  ? 'border-focus bg-surface'
                  : 'border-transparent group-hover:border-line-strong group-hover:bg-surface'
              }`}
            >
              {[0, 1, 2, 3].map((tick) => (
                <span
                  key={tick}
                  className={`h-[2px] w-[5px] rounded-full ${
                    resizingSplit
                      ? 'bg-focus'
                      : 'bg-line-strong group-hover:bg-ink-3 group-focus-visible:bg-focus'
                  }`}
                />
              ))}
            </span>
            {resizingSplit ? (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-[calc(50%+34px)] -translate-x-1/2 whitespace-nowrap rounded-[4px] border border-line-strong bg-surface px-1.5 py-0.5 text-[10.5px] font-semibold tabular-nums text-ink shadow-[var(--shadow-paper)]"
              >
                {Math.round(splitNow)}px
              </span>
            ) : null}
          </div>
        ) : null}

        <aside
          ref={asideRef}
          style={whiteboardVisible && asideWidth !== null ? { width: asideWidth } : undefined}
          className={`min-h-0 flex-1 flex-col overflow-hidden bg-surface lg:m-2 lg:flex lg:rounded-[12px] lg:border lg:border-line ${
            whiteboardVisible
              ? 'lg:ml-0 lg:w-[min(46vw,560px)] lg:flex-none xl:w-[min(44vw,620px)]'
              : ''
          } ${showWhiteboardPane ? 'hidden' : 'flex'}`}
        >
          <div
            role="group"
            aria-label="Chọn khu vực làm việc"
            className="hidden shrink-0 items-center gap-1 border-b border-line px-2.5 py-2 lg:flex"
          >
            <button
              type="button"
              onClick={() => setSidebarTab('kanban')}
              aria-pressed={sidebarTab === 'kanban'}
              className="tab-btn"
            >
              Kanban
            </button>
            <button
              type="button"
              onClick={() => setSidebarTab('activities')}
              aria-pressed={sidebarTab === 'activities'}
              className="tab-btn"
            >
              Hoạt động
            </button>
            <button
              type="button"
              onClick={() => setSidebarTab('reports')}
              aria-pressed={sidebarTab === 'reports'}
              className="tab-btn"
            >
              Báo cáo
            </button>
          </div>
          <div className="flex min-h-0 flex-1 flex-col">
            {sidebarTab === 'kanban' ? (
              <KanbanBoard
                board={data.board}
                tasks={data.tasks}
                members={data.members}
                filters={filters}
                hasMore={hasMoreTasks}
                loadingMore={loadingMoreTasks}
                loadingFilters={loadingFilters}
                landedTaskId={landedTaskId}
                onLoadMore={loadMoreTasks}
                onFiltersChange={setFilters}
                onEditTask={setEditingTask}
                onDemoteTask={setDemoteTarget}
                onCreateTask={setCreatingColumnId}
                onMoveTask={handleMoveTask}
              />
            ) : sidebarTab === 'activities' ? (
              <ActivityPanel
                boardId={boardId}
                members={data.members}
                tasks={data.tasks}
                refreshKey={activityRevision}
                onUndo={setUndoTarget}
              />
            ) : (
              <ReportPanel
                boardId={boardId}
                columns={data.board.columns}
                refreshKey={activityRevision}
              />
            )}
          </div>
        </aside>
      </div>

      {promoteTarget ? (
        <PromoteDialog
          item={promoteTarget}
          columns={data.board.columns}
          onClose={closePromote}
          onConfirm={handlePromote}
        />
      ) : null}

      {batchPromoteTarget ? (
        <BatchPromoteDialog
          items={batchPromoteTarget}
          columns={data.board.columns}
          onClose={() => setBatchPromoteTarget(null)}
          onConfirm={handleBatchPromote}
        />
      ) : null}

      {showInvite ? <InviteDialog boardId={boardId} onClose={() => setShowInvite(false)} /> : null}

      {showRename ? (
        <RenameBoardDialog
          board={data.board}
          onClose={() => setShowRename(false)}
          onRenamed={handleRenamed}
          onConflict={handleRenameConflict}
        />
      ) : null}

      {showSettings ? (
        <SettingsDialog
          board={data.board}
          onClose={() => setShowSettings(false)}
          onSaved={handleSettingsSaved}
          onConflict={handleSettingsConflict}
        />
      ) : null}

      {showColumns ? (
        <ColumnManagerDialog
          board={data.board}
          onClose={() => setShowColumns(false)}
          onSaved={handleColumnsSaved}
          onConflict={handleColumnsConflict}
        />
      ) : null}

      {demoteTarget ? (
        <DemoteTaskDialog
          task={demoteTarget}
          onClose={() => setDemoteTarget(null)}
          onConfirm={handleDemote}
        />
      ) : null}

      {undoTarget ? (
        <UndoPromoteDialog
          activity={undoTarget}
          onClose={() => setUndoTarget(null)}
          onConfirm={handleUndoPromote}
        />
      ) : null}

      {editingTask || creatingColumnId ? (
        <TaskEditorDialog
          board={data.board}
          members={data.members}
          task={editingTask}
          initialColumnId={creatingColumnId ?? undefined}
          onClose={() => {
            setEditingTask(null);
            setCreatingColumnId(null);
          }}
          onSaved={handleTaskSaved}
          onConflict={handleTaskConflict}
        />
      ) : null}

      <PromoteFlight
        flight={promoteFlight}
        onLanded={handlePromoteLanded}
        onDone={handlePromoteFlightDone}
      />
    </main>
  );
}
