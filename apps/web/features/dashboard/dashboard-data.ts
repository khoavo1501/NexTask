import type {
  ActivityDto,
  BoardDto,
  BoardMemberDetailDto,
  TaskDto,
  UserDto,
  VoteResultsDto,
} from '@nextask/contracts';
import {
  fetchBoardActivitiesServer,
  fetchBoardMembersServer,
  fetchBoardTasksServer,
  fetchBoardVoteResultsServer,
} from '../../lib/server-api';
import type {
  BoardRole,
  DashboardActivity,
  DashboardBoard,
  DashboardData,
  DashboardMember,
  DashboardTask,
} from './types';

const BOARD_FETCH_CONCURRENCY = 4;
const MY_TASKS_PREVIEW = 5;
const RECENT_ACTIVITY_LIMIT = 5;
const DUE_WINDOW_DAYS = 7;
const DAY_MS = 86_400_000;

const PRIORITY_WEIGHT: Record<TaskDto['priority'], number> = {
  urgent: 4,
  high: 3,
  medium: 2,
  low: 1,
};

interface BoardEnrichment {
  tasks: { ok: true; items: TaskDto[] } | { ok: false };
  members: { ok: true; items: BoardMemberDetailDto[] } | { ok: false };
  voteRemaining: number | null;
  votesUsed: number | null;
  votesLimit: number | null;
  activities: ActivityDto[] | null;
}

async function mapWithLimit<T, R>(
  items: T[],
  limit: number,
  run: (item: T, index: number) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let nextIndex = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (nextIndex < items.length) {
      const index = nextIndex;
      nextIndex += 1;
      results[index] = await run(items[index]!, index);
    }
  });
  await Promise.all(workers);
  return results;
}

function utcDayMs(date: Date): number {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

function taskSnapshotTitle(activity: ActivityDto): string | null {
  const value = activity.snapshot.taskTitle;
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function compareMyTasks(a: DashboardTask, b: DashboardTask): number {
  if (a.dueDate && b.dueDate && a.dueDate !== b.dueDate) {
    return a.dueDate < b.dueDate ? -1 : 1;
  }
  if (a.dueDate && !b.dueDate) return -1;
  if (!a.dueDate && b.dueDate) return 1;
  const weight = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
  if (weight !== 0) return weight;
  return a.title.localeCompare(b.title);
}

function toRole(role: string): BoardRole {
  return role === 'owner' ? 'owner' : 'member';
}

async function loadBoardEnrichment(board: BoardDto, cookieHeader: string) {
  const [tasksRes, membersRes, votesRes, activitiesRes] = await Promise.allSettled([
    fetchBoardTasksServer(board._id, cookieHeader),
    fetchBoardMembersServer(board._id, cookieHeader),
    fetchBoardVoteResultsServer(board._id, cookieHeader),
    fetchBoardActivitiesServer(board._id, RECENT_ACTIVITY_LIMIT, cookieHeader),
  ]);

  const enrichment: BoardEnrichment = {
    tasks: { ok: false },
    members: { ok: false },
    voteRemaining: null,
    votesUsed: null,
    votesLimit: null,
    activities: null,
  };

  if (tasksRes.status === 'fulfilled' && tasksRes.value.complete) {
    enrichment.tasks = { ok: true, items: tasksRes.value.tasks };
  }
  if (membersRes.status === 'fulfilled') {
    enrichment.members = { ok: true, items: membersRes.value };
  }
  if (votesRes.status === 'fulfilled') {
    const { viewer }: VoteResultsDto = votesRes.value;
    enrichment.voteRemaining = Math.max(0, viewer.limit - viewer.used);
    enrichment.votesUsed = viewer.used;
    enrichment.votesLimit = viewer.limit;
  }
  if (activitiesRes.status === 'fulfilled') {
    enrichment.activities = activitiesRes.value;
  }

  return enrichment;
}

export async function loadDashboardData(
  cookieHeader: string,
  user: UserDto,
  boards: BoardDto[],
): Promise<DashboardData> {
  const enrichments = await mapWithLimit(boards, BOARD_FETCH_CONCURRENCY, (board) =>
    loadBoardEnrichment(board, cookieHeader),
  );

  let tasksReady = true;
  let votesReady = true;
  let activitySuccesses = 0;
  let activityFailures = 0;

  const memberNames = new Map<string, string>();

  const dashboardBoards: DashboardBoard[] = boards.map((board, index) => {
    const enrichment = enrichments[index]!;
    const orderedColumns = [...board.columns].sort((a, b) => a.order - b.order);
    const doneColumnIds = new Set(orderedColumns.filter((c) => c.isDone).map((c) => c.id));

    let taskDone: number | null = null;
    let taskTotal: number | null = null;
    let columns = orderedColumns.map((column) => ({
      id: column.id,
      name: column.name,
      order: column.order,
      isDone: column.isDone,
      taskCount: null as number | null,
    }));

    if (enrichment.tasks.ok) {
      const tasks = enrichment.tasks.items;
      taskTotal = tasks.length;
      taskDone = tasks.filter((task) => doneColumnIds.has(task.columnId)).length;
      const counts = new Map<string, number>();
      for (const task of tasks) {
        counts.set(task.columnId, (counts.get(task.columnId) ?? 0) + 1);
      }
      columns = columns.map((column) => ({
        ...column,
        taskCount: counts.get(column.id) ?? 0,
      }));
    } else {
      tasksReady = false;
    }

    let members: DashboardMember[] | null = null;
    if (enrichment.members.ok) {
      members = enrichment.members.items.map((member) => {
        if (!memberNames.has(member.userId)) memberNames.set(member.userId, member.name);
        return {
          userId: member.userId,
          name: member.name,
          role: toRole(member.role),
          isMe: member.userId === user._id,
        };
      });
      memberNames.set(user._id, user.name);
    }

    if (enrichment.voteRemaining === null) votesReady = false;
    if (enrichment.activities === null) activityFailures += 1;
    else activitySuccesses += 1;

    return {
      id: board._id,
      name: board.name,
      version: board.version,
      role: toRole(board.viewerRole),
      columns,
      updatedAt: board.updatedAt,
      members,
      membersTotal: board.members.length,
      taskDone,
      taskTotal,
    };
  });

  // Gộp dữ liệu task của tất cả board để tính số liệu và danh sách việc của tôi.
  const myTasksAll: DashboardTask[] = [];
  const myBoardIds = new Set<string>();
  if (tasksReady) {
    boards.forEach((board, index) => {
      const enrichment = enrichments[index]!;
      if (!enrichment.tasks.ok) return;
      for (const task of enrichment.tasks.items) {
        if (task.assigneeId !== user._id) continue;
        myBoardIds.add(board._id);
        myTasksAll.push({
          id: task._id,
          title: task.title,
          boardId: board._id,
          boardName: board.name,
          priority: task.priority,
          dueDate: task.dueDate,
        });
      }
    });
    myTasksAll.sort(compareMyTasks);
  }

  const todayMs = utcDayMs(new Date());
  let dueSoon = 0;
  let overdue = 0;
  for (const task of myTasksAll) {
    if (!task.dueDate) continue;
    const due = new Date(task.dueDate);
    if (Number.isNaN(due.getTime())) continue;
    const dueDay = utcDayMs(due);
    if (dueDay < todayMs) overdue += 1;
    else if (dueDay <= todayMs + DUE_WINDOW_DAYS * DAY_MS) dueSoon += 1;
  }

  let votesRemaining = 0;
  let votesUsed = 0;
  let votesLimit = 0;
  if (votesReady) {
    for (const enrichment of enrichments) {
      if (enrichment.voteRemaining === null) continue;
      votesRemaining += enrichment.voteRemaining;
      votesUsed += enrichment.votesUsed ?? 0;
      votesLimit += enrichment.votesLimit ?? 0;
    }
  }

  // Có ít nhất một board tải được hoạt động thì vẫn hiển thị các dòng thật đã gom được.
  // Board chưa có hoạt động (boards rỗng) vẫn coi là sẵn sàng để hiện trạng thái trống.
  const activitiesReady = activitySuccesses > 0 || activityFailures === 0;
  let activities: DashboardActivity[] = [];
  if (activitiesReady) {
    const merged: DashboardActivity[] = [];
    boards.forEach((board, index) => {
      const enrichment = enrichments[index]!;
      for (const activity of enrichment.activities ?? []) {
        merged.push({
          id: activity._id,
          actorId: activity.actorId,
          actorName:
            memberNames.get(activity.actorId) ??
            (activity.actorId === user._id ? user.name : 'Thành viên'),
          boardId: board._id,
          boardName: board.name,
          action: activity.action,
          taskTitle: taskSnapshotTitle(activity),
          createdAt: activity.createdAt,
        });
      }
    });
    merged.sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0));
    activities = merged.slice(0, RECENT_ACTIVITY_LIMIT);
  }

  let boardsOwned = 0;
  for (const board of dashboardBoards) {
    if (board.role === 'owner') boardsOwned += 1;
  }

  return {
    boards: dashboardBoards,
    stats: {
      boardsTotal: dashboardBoards.length,
      boardsOwned,
      boardsMember: dashboardBoards.length - boardsOwned,
      myOpen: myTasksAll.length,
      myBoards: myBoardIds.size,
      dueSoon,
      overdue,
      votesReady,
      votesRemaining,
      votesUsed,
      votesLimit,
    },
    tasksReady,
    myTasks: myTasksAll,
    activitiesReady,
    activities,
  };
}

export function previewMyTasks(tasks: DashboardTask[]): DashboardTask[] {
  return tasks.slice(0, MY_TASKS_PREVIEW);
}

/** Dựng dashboard tối thiểu từ danh sách board khi không lấy được /auth/me. */
export function buildFallbackDashboard(boards: BoardDto[]): DashboardData {
  const dashboardBoards: DashboardBoard[] = boards.map((board) => {
    const orderedColumns = [...board.columns].sort((a, b) => a.order - b.order);
    return {
      id: board._id,
      name: board.name,
      version: board.version,
      role: toRole(board.viewerRole),
      columns: orderedColumns.map((column) => ({
        id: column.id,
        name: column.name,
        order: column.order,
        isDone: column.isDone,
        taskCount: null,
      })),
      updatedAt: board.updatedAt,
      members: null,
      membersTotal: board.members.length,
      taskDone: null,
      taskTotal: null,
    };
  });
  const boardsOwned = dashboardBoards.filter((board) => board.role === 'owner').length;
  return {
    boards: dashboardBoards,
    stats: {
      boardsTotal: dashboardBoards.length,
      boardsOwned,
      boardsMember: dashboardBoards.length - boardsOwned,
      myOpen: 0,
      myBoards: 0,
      dueSoon: 0,
      overdue: 0,
      votesReady: false,
      votesRemaining: 0,
      votesUsed: 0,
      votesLimit: 0,
    },
    tasksReady: false,
    myTasks: [],
    activitiesReady: false,
    activities: [],
  };
}
