import {
  activitiesResponseSchema,
  apiErrorSchema,
  boardMembersResponseSchema,
  boardResponseSchema,
  boardsResponseSchema,
  itemsResponseSchema,
  reportResponseSchema,
  tasksListResponseSchema,
  userResponseSchema,
  voteResultsResponseSchema,
  type ActivityDto,
  type BoardDto,
  type BoardMemberDetailDto,
  type ItemDto,
  type StalledIdeasReportDto,
  type TaskDto,
  type UserDto,
  type VoteResultsDto,
} from '@nextask/contracts';
import type { z } from 'zod';

const serverApiBase = (process.env.API_INTERNAL_URL ?? 'http://localhost:4000/api/v1').replace(
  /\/$/,
  '',
);

export class ServerApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ServerApiError';
  }
}

async function fetchJsonServer<T>(
  path: string,
  schema: z.ZodType<T>,
  cookieHeader: string,
): Promise<T> {
  const response = await fetch(`${serverApiBase}${path}`, {
    headers: { cookie: cookieHeader },
    cache: 'no-store',
  });
  const json: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const parsed = apiErrorSchema.safeParse(json);
    throw new ServerApiError(
      response.status,
      parsed.success ? parsed.data.error.message : `API trả HTTP ${response.status}`,
    );
  }
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    throw new ServerApiError(500, 'Phản hồi API không đúng hợp đồng');
  }
  return parsed.data;
}

export async function fetchBoardsServer(cookieHeader: string): Promise<BoardDto[]> {
  const response = await fetch(`${serverApiBase}/boards`, {
    headers: { cookie: cookieHeader },
    cache: 'no-store',
  });
  if (!response.ok) {
    throw new ServerApiError(response.status, `API trả HTTP ${response.status}`);
  }
  const parsed = boardsResponseSchema.safeParse(await response.json());
  if (!parsed.success) {
    throw new ServerApiError(500, 'Phản hồi danh sách board không đúng hợp đồng');
  }
  return parsed.data.data;
}

export interface RecapServerData {
  board: BoardDto;
  members: BoardMemberDetailDto[];
  items: ItemDto[];
  voteResults: VoteResultsDto;
  report: StalledIdeasReportDto;
  tasks: TaskDto[];
  tasksComplete: boolean;
  activities: ActivityDto[];
}

const RECAP_PAGE_SIZE = 100;
const RECAP_MAX_TASK_PAGES = 30;

async function fetchRecapTasksServer(
  boardId: string,
  cookieHeader: string,
): Promise<{ tasks: TaskDto[]; complete: boolean }> {
  const tasks: TaskDto[] = [];
  let cursor: string | undefined;
  for (let page = 0; page < RECAP_MAX_TASK_PAGES; page += 1) {
    const params = new URLSearchParams({ limit: String(RECAP_PAGE_SIZE) });
    if (cursor) params.set('cursor', cursor);
    const body = await fetchJsonServer(
      `/boards/${boardId}/tasks?${params.toString()}`,
      tasksListResponseSchema,
      cookieHeader,
    );
    tasks.push(...body.data);
    if (!body.meta.hasMore || !body.meta.nextCursor) {
      return { tasks, complete: true };
    }
    cursor = body.meta.nextCursor;
  }
  return { tasks, complete: false };
}

export async function fetchRecapServer(
  boardId: string,
  cookieHeader: string,
): Promise<RecapServerData> {
  const [board, members, items, voteResults, report, taskResult, activities] = await Promise.all([
    fetchJsonServer(`/boards/${boardId}`, boardResponseSchema, cookieHeader),
    fetchJsonServer(`/boards/${boardId}/members`, boardMembersResponseSchema, cookieHeader),
    fetchJsonServer(`/boards/${boardId}/items`, itemsResponseSchema, cookieHeader),
    fetchJsonServer(
      `/boards/${boardId}/votes/results?limit=${RECAP_PAGE_SIZE}`,
      voteResultsResponseSchema,
      cookieHeader,
    ),
    fetchJsonServer(`/boards/${boardId}/reports/stalled-ideas`, reportResponseSchema, cookieHeader),
    fetchRecapTasksServer(boardId, cookieHeader),
    fetchJsonServer(
      `/boards/${boardId}/activities?limit=${RECAP_PAGE_SIZE}`,
      activitiesResponseSchema,
      cookieHeader,
    ),
  ]);
  return {
    board: board.data,
    members: members.data,
    items: items.data,
    voteResults: voteResults.data,
    report: report.data,
    tasks: taskResult.tasks,
    tasksComplete: taskResult.complete,
    activities: activities.data,
  };
}

export async function fetchMeServer(cookieHeader: string): Promise<UserDto> {
  const body = await fetchJsonServer('/auth/me', userResponseSchema, cookieHeader);
  return body.data;
}

const DASHBOARD_TASK_PAGE_SIZE = 100;
const DASHBOARD_MAX_TASK_PAGES = 10;

/** Tải toàn bộ task đang hoạt động của một board cho dashboard (có giới hạn số trang). */
export async function fetchBoardTasksServer(
  boardId: string,
  cookieHeader: string,
): Promise<{ tasks: TaskDto[]; complete: boolean }> {
  const tasks: TaskDto[] = [];
  let cursor: string | undefined;
  for (let page = 0; page < DASHBOARD_MAX_TASK_PAGES; page += 1) {
    const params = new URLSearchParams({ limit: String(DASHBOARD_TASK_PAGE_SIZE) });
    if (cursor) params.set('cursor', cursor);
    const body = await fetchJsonServer(
      `/boards/${boardId}/tasks?${params.toString()}`,
      tasksListResponseSchema,
      cookieHeader,
    );
    tasks.push(...body.data);
    if (!body.meta.hasMore || !body.meta.nextCursor) {
      return { tasks, complete: true };
    }
    cursor = body.meta.nextCursor;
  }
  return { tasks, complete: false };
}

export async function fetchBoardMembersServer(
  boardId: string,
  cookieHeader: string,
): Promise<BoardMemberDetailDto[]> {
  const body = await fetchJsonServer(
    `/boards/${boardId}/members`,
    boardMembersResponseSchema,
    cookieHeader,
  );
  return body.data;
}

export async function fetchBoardVoteResultsServer(
  boardId: string,
  cookieHeader: string,
): Promise<VoteResultsDto> {
  const body = await fetchJsonServer(
    `/boards/${boardId}/votes/results?limit=1`,
    voteResultsResponseSchema,
    cookieHeader,
  );
  return body.data;
}

export async function fetchBoardActivitiesServer(
  boardId: string,
  limit: number,
  cookieHeader: string,
): Promise<ActivityDto[]> {
  const params = new URLSearchParams({ limit: String(limit) });
  const body = await fetchJsonServer(
    `/boards/${boardId}/activities?${params.toString()}`,
    activitiesResponseSchema,
    cookieHeader,
  );
  return body.data;
}
