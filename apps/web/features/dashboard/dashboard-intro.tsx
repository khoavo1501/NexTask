import { IconCalendar, IconCheck, IconColumns, IconVote } from '../../components/icons';
import { Greeting } from './client-time';
import type { DashboardStats } from './types';

function contextLine(stats: DashboardStats, tasksReady: boolean): string | null {
  if (stats.boardsTotal === 0 || !tasksReady) return null;
  if (stats.overdue > 0 && stats.dueSoon > 0) {
    return `Bạn có ${stats.dueSoon} task sắp đến hạn trong 7 ngày tới và ${stats.overdue} task đã quá hạn.`;
  }
  if (stats.overdue > 0) {
    return `Bạn có ${stats.overdue} task đã quá hạn cần xử lý.`;
  }
  if (stats.dueSoon > 0) {
    return `Bạn có ${stats.dueSoon} task sắp đến hạn trong 7 ngày tới.`;
  }
  if (stats.myOpen > 0) {
    return `Bạn đang có ${stats.myOpen} task mở trên ${stats.myBoards} board.`;
  }
  return 'Chưa có task nào được giao cho bạn — thử xem bảng trắng của nhóm.';
}

interface DashboardIntroProps {
  userName: string | null;
  stats: DashboardStats | null;
  tasksReady: boolean;
}

export function DashboardIntro({ userName, stats, tasksReady }: DashboardIntroProps) {
  if (!stats) {
    return (
      <section aria-label="Chào và tóm tắt nhanh">
        <Greeting userName={userName} />
      </section>
    );
  }
  const context = contextLine(stats, tasksReady);
  const tasksValue = tasksReady ? String(stats.myOpen) : '—';
  const dueValue = tasksReady ? String(stats.dueSoon) : '—';
  const votesValue = stats.votesReady ? String(stats.votesRemaining) : '—';

  const taskSub = !tasksReady
    ? 'Chưa tải được'
    : stats.myOpen > 0
      ? `Trên ${stats.myBoards} board`
      : 'Chưa có task nào';
  const dueSub = !tasksReady
    ? 'Chưa tải được'
    : stats.overdue > 0
      ? `${stats.overdue} task đã quá hạn`
      : 'Trong 7 ngày tới';
  const voteSub = stats.votesReady
    ? stats.boardsTotal > 0
      ? `${stats.votesUsed}/${stats.votesLimit} phiếu đã dùng · ${stats.boardsTotal} board`
      : 'Chưa có board nào'
    : 'Chưa tải được';

  return (
    <section aria-label="Chào và tóm tắt nhanh">
      <Greeting userName={userName} />
      {context ? (
        <p className="mt-2 max-w-[64ch] text-[13.5px] leading-relaxed text-ink-2 sm:text-[14.5px]">
          {context}
        </p>
      ) : null}

      <dl className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-6 sm:grid-cols-4 sm:gap-3">
        <div className="rounded-[10px] border border-line bg-surface px-3.5 py-3">
          <dt className="flex items-center gap-1.5 text-[11.5px] font-semibold leading-snug text-ink-3">
            <IconColumns className="size-3.5 shrink-0" />
            Board tham gia
          </dt>
          <dd className="mt-1 font-display text-[24px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-ink">
            {stats.boardsTotal}
          </dd>
          <dd className="mt-1.5 text-[11.5px] leading-snug text-ink-3">
            {stats.boardsTotal > 0
              ? `Chủ board ${stats.boardsOwned} · Thành viên ${stats.boardsMember}`
              : 'Chưa tham gia board nào'}
          </dd>
        </div>

        <div className="rounded-[10px] border border-line bg-surface px-3.5 py-3">
          <dt className="flex items-center gap-1.5 text-[11.5px] font-semibold leading-snug text-ink-3">
            <IconCheck className="size-3.5 shrink-0" />
            Task đang mở của tôi
          </dt>
          <dd className="mt-1 font-display text-[24px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-ink">
            {tasksValue}
          </dd>
          <dd className="mt-1.5 text-[11.5px] leading-snug text-ink-3">{taskSub}</dd>
        </div>

        <div className="rounded-[10px] border border-line bg-surface px-3.5 py-3">
          <dt className="flex items-center gap-1.5 text-[11.5px] font-semibold leading-snug text-ink-3">
            <IconCalendar className="size-3.5 shrink-0" />
            Sắp đến hạn
          </dt>
          <dd className="mt-1 font-display text-[24px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-ink">
            {dueValue}
          </dd>
          <dd
            className={`mt-1.5 text-[11.5px] leading-snug ${
              tasksReady && stats.overdue > 0 ? 'font-medium text-halt' : 'text-ink-3'
            }`}
          >
            {dueSub}
          </dd>
        </div>

        <div className="rounded-[10px] border border-line bg-surface px-3.5 py-3">
          <dt
            className="flex items-center gap-1.5 text-[11.5px] font-semibold leading-snug text-ink-3"
            title="Mỗi board có ngân sách phiếu riêng; số này cộng phần còn lại của các board bạn tham gia."
          >
            <IconVote className="size-3.5 shrink-0" />
            Phiếu vote còn lại
          </dt>
          <dd className="mt-1 font-display text-[24px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-ink">
            {votesValue}
          </dd>
          <dd className="mt-1.5 text-[11.5px] leading-snug text-ink-3">{voteSub}</dd>
        </div>
      </dl>
    </section>
  );
}
