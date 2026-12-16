import type { ActivityAction, TaskPriority } from '@nextask/contracts';

export type BoardRole = 'owner' | 'member';

export interface DashboardColumn {
  id: string;
  name: string;
  order: number;
  isDone: boolean;
  /** null khi chưa tải được đầy đủ task của board. */
  taskCount: number | null;
}

export interface DashboardMember {
  userId: string;
  name: string;
  role: BoardRole;
  isMe: boolean;
}

export interface DashboardBoard {
  id: string;
  name: string;
  version: number;
  role: BoardRole;
  columns: DashboardColumn[];
  updatedAt: string;
  /** null khi không tải được danh sách thành viên chi tiết. */
  members: DashboardMember[] | null;
  membersTotal: number;
  /** null khi chưa tải được đầy đủ task của board. */
  taskDone: number | null;
  taskTotal: number | null;
}

export interface DashboardTask {
  id: string;
  title: string;
  boardId: string;
  boardName: string;
  priority: TaskPriority;
  dueDate: string | null;
}

export interface DashboardActivity {
  id: string;
  actorId: string;
  actorName: string;
  boardId: string;
  boardName: string;
  action: ActivityAction;
  taskTitle: string | null;
  createdAt: string;
}

export interface DashboardStats {
  boardsTotal: number;
  boardsOwned: number;
  boardsMember: number;
  myOpen: number;
  myBoards: number;
  dueSoon: number;
  overdue: number;
  votesReady: boolean;
  votesRemaining: number;
  votesUsed: number;
  votesLimit: number;
}

export interface DashboardData {
  boards: DashboardBoard[];
  stats: DashboardStats;
  tasksReady: boolean;
  myTasks: DashboardTask[];
  activitiesReady: boolean;
  activities: DashboardActivity[];
}
