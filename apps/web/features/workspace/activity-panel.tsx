'use client';

import type { ActivityDto, BoardMemberDetailDto, TaskDto } from '@nextask/contracts';
import { useCallback, useEffect, useState } from 'react';
import { EmptyState } from '../../components/empty-state';
import { IconAlert, IconRefresh, IconUndo } from '../../components/icons';
import { EmptyActivityIllustration } from '../../components/illustrations';
import { ApiClientError, getActivities } from '../../lib/api';
import { formatShortDateTime } from '../../lib/display';

interface ActivityPanelProps {
  boardId: string;
  members: BoardMemberDetailDto[];
  tasks: TaskDto[];
  refreshKey: number;
  onUndo: (activity: ActivityDto) => void;
}

const actionMeta: Record<ActivityDto['action'], { label: string; bar: string }> = {
  'item.promoted': { label: 'Đã chuyển thành task', bar: 'bg-go' },
  'item.demoted': { label: 'Đã đưa thẻ về bảng trắng', bar: 'bg-halt' },
  'item.promote_undone': { label: 'Đã hoàn tác chuyển thành task', bar: 'bg-halt' },
};

export function ActivityPanel({ boardId, members, tasks, refreshKey, onUndo }: ActivityPanelProps) {
  const [activities, setActivities] = useState<ActivityDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const memberNames = new Map(members.map((member) => [member.userId, member.name]));
  const activeTaskIds = new Set(tasks.map((task) => task._id));
  const undoneActivityIds = new Set(
    activities
      .filter((activity) => activity.action === 'item.promote_undone')
      .map((activity) => activity.snapshot.originalActivityId)
      .filter((value): value is string => typeof value === 'string'),
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setActivities(await getActivities(boardId));
    } catch (caught) {
      setError(
        caught instanceof ApiClientError && caught.message
          ? `${caught.message} Bấm “Thử lại” để tải lại.`
          : 'Không tải được hoạt động của board. Kiểm tra kết nối rồi bấm “Thử lại”.',
      );
    } finally {
      setLoading(false);
    }
  }, [boardId]);

  useEffect(() => {
    void load();
  }, [load, refreshKey]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex shrink-0 items-start justify-between gap-3 border-b border-line px-3 pb-2.5 pt-3">
        <div className="min-w-0">
          <h2 className="font-display text-[16px] font-semibold tracking-[-0.01em] text-ink">
            Hoạt động
          </h2>
          <p className="mt-0.5 text-[11.5px] leading-snug text-ink-3">
            Các lần chuyển ghi chú thành task, đưa về bảng trắng và hoàn tác.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          disabled={loading}
          title="Tải lại danh sách hoạt động"
          className="btn btn-secondary btn-sm shrink-0 px-2"
        >
          <IconRefresh className="size-3.5" />
          Làm mới
        </button>
      </header>

      <div className="scroll-slim min-h-0 flex-1 overflow-y-auto px-3 py-3">
        {loading && activities.length === 0 ? (
          <p className="py-6 text-center text-[13px] text-ink-3">Đang tải hoạt động…</p>
        ) : null}

        {error ? (
          <div role="alert" className="rounded-[10px] border border-halt/30 bg-halt/10 p-3.5">
            <p className="flex items-start gap-2 text-[13px] font-medium leading-relaxed text-halt">
              <IconAlert className="mt-0.5 size-4 shrink-0" />
              <span>{error}</span>
            </p>
            <button
              type="button"
              onClick={() => void load()}
              className="btn btn-secondary btn-sm mt-2.5"
            >
              Thử lại
            </button>
          </div>
        ) : null}

        {!loading && !error && activities.length === 0 ? (
          <EmptyState
            size="sm"
            illustration={<EmptyActivityIllustration />}
            illustrationClassName="mx-auto w-full max-w-[176px]"
            title="Chưa có hoạt động nào"
            description="Khi bạn chuyển ghi chú thành task hoặc đưa thẻ về bảng trắng, thao tác sẽ hiện ở đây để xem lại hoặc hoàn tác."
          />
        ) : null}

        {!loading && !error && activities.length > 0 ? (
          <ul className="flex flex-col gap-2">
            {activities.map((activity) => {
              const meta = actionMeta[activity.action];
              const title =
                typeof activity.snapshot.taskTitle === 'string'
                  ? activity.snapshot.taskTitle
                  : 'Task';
              const canUndo =
                activity.action === 'item.promoted' &&
                Boolean(activity.refs.taskId) &&
                activeTaskIds.has(activity.refs.taskId ?? '') &&
                !undoneActivityIds.has(activity._id) &&
                Boolean(activity.undoableUntil) &&
                new Date(activity.undoableUntil ?? 0).getTime() > Date.now();

              return (
                <li
                  key={activity._id}
                  className="relative rounded-[8px] border border-line bg-surface py-2.5 pl-3.5 pr-2.5"
                >
                  <span
                    aria-hidden="true"
                    className={`absolute inset-y-0 left-0 w-[3px] rounded-l-[8px] ${meta.bar}`}
                  />
                  <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                    <p className="text-[12px] font-semibold text-ink">
                      {meta.label}
                      <span className="mx-1 font-normal text-ink-3" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-medium text-ink-2">
                        {memberNames.get(activity.actorId) ?? 'Người không rõ'}
                      </span>
                    </p>
                    <time
                      dateTime={activity.createdAt}
                      className="text-[11px] tabular-nums text-ink-3"
                    >
                      {formatShortDateTime(activity.createdAt)}
                    </time>
                  </div>
                  <p className="mt-1 break-words text-[13.5px] font-medium leading-snug text-ink">
                    {title}
                  </p>
                  {canUndo ? (
                    <button
                      type="button"
                      onClick={() => onUndo(activity)}
                      className="btn btn-secondary btn-sm mt-2 h-7 px-2 text-[11.5px]"
                    >
                      <IconUndo className="size-3.5" />
                      Hoàn tác
                    </button>
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
