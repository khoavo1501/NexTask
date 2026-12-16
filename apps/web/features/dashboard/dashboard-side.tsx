import Link from 'next/link';
import { IconArrowRight } from '../../components/icons';
import { priorityLabels, priorityTone } from '../../lib/task-presentation';
import { DueBadge, RelativeTime } from './client-time';
import { CreateBoardForm } from './create-board-form';
import type { DashboardActivity, DashboardTask } from './types';

const activityVerb: Record<DashboardActivity['action'], string> = {
  'item.promoted': 'chuyển thành task',
  'item.demoted': 'đưa thẻ về bảng trắng',
  'item.promote_undone': 'hoàn tác chuyển thành task',
};

interface DashboardSideProps {
  myTasks: DashboardTask[];
  myTasksReady: boolean;
  activities: DashboardActivity[];
  activitiesReady: boolean;
  hasBoards: boolean;
}

export function DashboardSide({
  myTasks,
  myTasksReady,
  activities,
  activitiesReady,
  hasBoards,
}: DashboardSideProps) {
  const showTasks = hasBoards && myTasksReady;
  const showActivities = hasBoards && activitiesReady;

  return (
    <div className="mx-auto flex w-full max-w-[560px] flex-col gap-4 lg:mx-0 lg:max-w-none">
      <CreateBoardForm />

      {showTasks ? (
        <section
          aria-labelledby="side-tasks-title"
          className="rounded-[10px] border border-line bg-surface p-4"
        >
          <div className="flex items-baseline justify-between gap-2">
            <h2
              id="side-tasks-title"
              className="font-display text-[16px] font-semibold tracking-[-0.01em] text-ink"
            >
              Nhiệm vụ của tôi
            </h2>
            <Link
              href="/my-tasks"
              className="inline-flex items-center gap-1 rounded-[4px] text-[12px] font-semibold text-keep hover:underline"
            >
              Xem tất cả
              <IconArrowRight className="size-3" aria-hidden="true" />
            </Link>
          </div>

          {myTasks.length === 0 ? (
            <p className="mt-2.5 text-[13px] leading-relaxed text-ink-2">
              Chưa có task nào được giao cho bạn. Mở board để thêm việc vào Kanban.
            </p>
          ) : (
            <ul className="mt-2 divide-y divide-line/70">
              {myTasks.map((task) => {
                const tone = priorityTone[task.priority];
                return (
                  <li key={task.id} className="py-2 first:pt-1.5 last:pb-0">
                    <p className="break-words text-[13px] font-medium leading-snug text-ink">
                      {task.title}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="min-w-0 max-w-full truncate text-[11.5px] text-ink-3">
                        {task.boardName}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-[4px] border px-1.5 py-0.5 text-[10px] font-semibold leading-none ${tone.chip}`}
                      >
                        {priorityLabels[task.priority]}
                      </span>
                      {task.dueDate ? <DueBadge iso={task.dueDate} /> : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      ) : null}

      {showActivities ? (
        <section
          aria-labelledby="side-activity-title"
          className="rounded-[10px] border border-line bg-surface p-4"
        >
          <h2
            id="side-activity-title"
            className="font-display text-[16px] font-semibold tracking-[-0.01em] text-ink"
          >
            Hoạt động gần đây
          </h2>

          {activities.length === 0 ? (
            <p className="mt-2.5 text-[13px] leading-relaxed text-ink-2">
              Chưa có hoạt động nào trên các board của bạn.
            </p>
          ) : (
            <ul className="mt-2 divide-y divide-line/70">
              {activities.map((activity) => (
                <li key={activity.id} className="py-2 first:pt-1.5 last:pb-0">
                  <p className="break-words text-[12.5px] leading-snug text-ink-2">
                    <span className="font-semibold text-ink">{activity.actorName}</span>{' '}
                    {activityVerb[activity.action]}
                    {activity.taskTitle ? (
                      <>
                        {' '}
                        <span className="font-medium text-ink">“{activity.taskTitle}”</span>
                      </>
                    ) : null}{' '}
                    <span className="text-ink-3">trên</span>{' '}
                    <span className="font-medium text-ink">{activity.boardName}</span>
                  </p>
                  <RelativeTime
                    iso={activity.createdAt}
                    className="mt-0.5 block text-[11px] text-ink-3"
                  />
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}
    </div>
  );
}
