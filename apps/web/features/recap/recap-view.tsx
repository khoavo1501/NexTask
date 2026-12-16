'use client';

import type { ActivityDto, TaskDto } from '@nextask/contracts';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { AuthHeader } from '../../components/auth-header';
import { BrandMark } from '../../components/brand-mark';
import { ErrorCard } from '../../components/error-screen';
import {
  IconArrowLeft,
  IconCheck,
  IconColumns,
  IconCopy,
  IconPrint,
  IconRecap,
} from '../../components/icons';
import { ThemeToggle } from '../../components/theme-toggle';
import {
  ApiClientError,
  getActivities,
  getBoard,
  getBoardMembers,
  getItems,
  getStalledIdeasReport,
  getTasks,
  getVoteResults,
} from '../../lib/api';
import { formatDay, formatShortDateTime, initials } from '../../lib/display';
import type { RecapServerData as RecapData } from '../../lib/server-api';
import { priorityLabels, priorityTone } from '../../lib/task-presentation';

interface InitialRecapError {
  status: number | null;
  message: string;
}

type CopyState = 'idle' | 'copied' | 'failed';

const PAGE_SIZE = 100;
const MAX_TASK_PAGES = 30;

const actionMeta: Record<ActivityDto['action'], { label: string; statLabel: string; bar: string }> =
  {
    'item.promoted': {
      label: 'Đã chuyển thành task',
      statLabel: 'Chuyển thành task',
      bar: 'bg-go',
    },
    'item.demoted': {
      label: 'Đã đưa thẻ về bảng trắng',
      statLabel: 'Đưa về bảng trắng',
      bar: 'bg-halt',
    },
    'item.promote_undone': {
      label: 'Đã hoàn tác chuyển thành task',
      statLabel: 'Hoàn tác',
      bar: 'bg-halt',
    },
  };

const actionOrder: ActivityDto['action'][] = [
  'item.promoted',
  'item.demoted',
  'item.promote_undone',
];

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

function noteText(content: string): string {
  return content.trim() || 'Ghi chú chưa có nội dung';
}

function utcFallback(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const pad = (part: number) => String(part).padStart(2, '0');
  const day = pad(date.getUTCDate());
  const month = pad(date.getUTCMonth() + 1);
  const year = date.getUTCFullYear();
  const time = `${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}`;
  return `${time} ${day}/${month}/${year}`;
}

// Giờ hiển thị theo múi giờ trình duyệt; lần render đầu dùng định dạng UTC cùng độ dài để
// không lệch thuỷ hợp với HTML máy chủ và không làm nhảy bố cục, sau đó đổi sang giờ địa phương.
function RecapTime({ value }: { value: string }) {
  const [local, setLocal] = useState<string | null>(null);
  useEffect(() => {
    setLocal(formatShortDateTime(value));
  }, [value]);
  return <>{local ?? utcFallback(value)}</>;
}

function voterNames(voterIds: string[], names: Map<string, string>): string {
  const resolved = voterIds.map((id) => names.get(id) ?? 'Thành viên');
  if (resolved.length <= 3) return resolved.join(', ');
  return `${resolved.slice(0, 3).join(', ')} và ${resolved.length - 3} người khác`;
}

function VoteDots({ count, size = 'sm' }: { count: number; size?: 'sm' | 'md' }) {
  const shown = Math.min(count, 8);
  const dotClass = size === 'md' ? 'size-2.5' : 'size-2';
  return (
    <span className="inline-flex items-center gap-[3px]" aria-hidden="true">
      {Array.from({ length: shown }, (_, index) => (
        <span key={index} className={`${dotClass} rounded-full border border-note-line bg-note`} />
      ))}
      {count > shown ? (
        <span className="ml-0.5 text-[11px] font-semibold tabular-nums text-ink-2">
          +{count - shown}
        </span>
      ) : null}
    </span>
  );
}

function CountBadge({ children }: { children: ReactNode }) {
  return (
    <span className="shrink-0 rounded-[5px] border border-line bg-surface-2 px-2 py-0.5 text-[11.5px] font-semibold tabular-nums text-ink-2">
      {children}
    </span>
  );
}

function SectionHeading({
  id,
  title,
  description,
  badge,
}: {
  id: string;
  title: string;
  description: string;
  badge: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
      <div className="min-w-0">
        <h2
          id={id}
          className="font-display text-[19px] font-semibold leading-snug tracking-[-0.01em] text-ink sm:text-[21px]"
        >
          {title}
        </h2>
        <p className="mt-1 max-w-[64ch] text-[12.5px] leading-relaxed text-ink-3">{description}</p>
      </div>
      {badge}
    </header>
  );
}

function EmptyNote({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-[10px] border border-dashed border-line-strong px-4 py-5 text-[13px] leading-relaxed text-ink-2">
      {children}
    </div>
  );
}

function StatCell({ label, value, hint }: { label: string; value: number | string; hint: string }) {
  return (
    <div className="bg-surface px-4 py-3.5 sm:px-5">
      <dt className="text-[11.5px] leading-snug text-ink-3">{label}</dt>
      <dd className="mt-1 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
        <span className="font-display text-[22px] font-semibold leading-none tabular-nums text-ink">
          {value}
        </span>
        <span className="text-[11.5px] leading-snug text-ink-3">{hint}</span>
      </dd>
    </div>
  );
}

export function RecapView({
  boardId,
  initialData,
  initialError,
  initialGeneratedAt,
}: {
  boardId: string;
  initialData: RecapData | null;
  initialError: InitialRecapError | null;
  initialGeneratedAt: string | null;
}) {
  const router = useRouter();
  const [data, setData] = useState<RecapData | null>(initialData);
  const [generatedAt, setGeneratedAt] = useState(initialGeneratedAt ?? '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError?.message ?? null);
  const [errorStatus, setErrorStatus] = useState<number | null>(initialError?.status ?? null);
  const [copyState, setCopyState] = useState<CopyState>('idle');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    setErrorStatus(null);
    try {
      const [board, members, items, voteResults, report, taskResult, activities] =
        await Promise.all([
          getBoard(boardId),
          getBoardMembers(boardId),
          getItems(boardId),
          getVoteResults(boardId, 100),
          getStalledIdeasReport(boardId),
          fetchAllBoardTasks(boardId),
          getActivities(boardId, 100),
        ]);
      setData({
        board,
        members,
        items,
        voteResults,
        report,
        tasks: taskResult.tasks,
        tasksComplete: taskResult.complete,
        activities,
      });
      setGeneratedAt(new Date().toISOString());
    } catch (caught) {
      if (caught instanceof ApiClientError && caught.status === 401) {
        const nextPath = `${window.location.pathname}${window.location.search}`;
        router.replace(`/login?next=${encodeURIComponent(nextPath)}`);
        return;
      }
      setError(
        caught instanceof ApiClientError
          ? caught.message
          : 'Không tải được dữ liệu tổng kết. Kiểm tra kết nối rồi thử lại.',
      );
      setErrorStatus(caught instanceof ApiClientError ? caught.status : null);
    } finally {
      setLoading(false);
    }
  }, [boardId, router]);

  useEffect(() => {
    if (initialData || initialError) return;
    void load();
  }, [initialData, initialError, load]);

  useEffect(() => {
    if (data?.board.name) {
      document.title = `Tổng kết ${data.board.name} · NexTask`;
    }
  }, [data?.board.name]);

  useEffect(() => {
    if (copyState === 'idle') return;
    const timer = setTimeout(() => setCopyState('idle'), 4000);
    return () => clearTimeout(timer);
  }, [copyState]);

  async function handleCopy() {
    const url = window.location.href;
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        copied = true;
      }
    } catch {
      copied = false;
    }
    if (!copied) {
      try {
        const field = document.createElement('textarea');
        field.value = url;
        field.setAttribute('readonly', '');
        field.style.position = 'fixed';
        field.style.opacity = '0';
        document.body.appendChild(field);
        field.select();
        copied = document.execCommand('copy');
        document.body.removeChild(field);
      } catch {
        copied = false;
      }
    }
    setCopyState(copied ? 'copied' : 'failed');
  }

  function handlePrint() {
    window.print();
  }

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
            <div className="flex items-center gap-1.5">
              <ThemeToggle />
              <AuthHeader compact />
            </div>
          </div>
        </header>
        <div className="grid flex-1 place-items-center px-6 py-16">
          <p className="flex items-center gap-2 text-[13.5px] text-ink-2">
            <span className="size-2 rounded-full bg-note" aria-hidden="true" />
            Đang tổng hợp buổi retro…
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
            <div className="flex items-center gap-1.5">
              <ThemeToggle />
              <AuthHeader compact />
            </div>
          </div>
        </header>
        <div className="grid flex-1 place-items-center px-4 py-10 sm:py-12">
          <div className="w-full max-w-[480px]">
            <ErrorCard
              variant={forbidden ? 'torn' : 'dropped'}
              label={forbidden ? '403' : missing ? '404' : '!'}
              title={
                forbidden
                  ? 'Bạn chưa được cấp quyền xem tổng kết board này'
                  : missing
                    ? 'Board này không tồn tại hoặc bạn chưa được mời'
                    : 'Chưa tổng kết được buổi retro'
              }
              description={
                forbidden
                  ? 'Trang tổng kết chỉ dành cho thành viên của board. Nhờ chủ board gửi link mời hoặc quay về danh sách board của bạn.'
                  : missing
                    ? 'Không tìm thấy board để tổng kết. Có thể đường dẫn đã đổi, board đã bị xoá, hoặc bạn đang đăng nhập bằng tài khoản chưa được thêm vào board này.'
                    : `${error ?? 'Không tải được dữ liệu tổng kết.'} Kiểm tra kết nối mạng và bạn còn đăng nhập đúng tài khoản rồi thử lại.`
              }
              actions={
                <>
                  <button type="button" onClick={() => void load()} className="btn btn-primary">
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

  return (
    <main className="recap-root min-h-dvh bg-board text-ink">
      <div className="mx-auto flex min-h-dvh w-full max-w-[1120px] flex-col px-4 pb-10 pt-4 sm:px-6 sm:pb-12 sm:pt-5">
        <header data-print-hide className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <Link
              href="/"
              aria-label="NexTask — về danh sách board"
              className="inline-flex shrink-0 rounded-[6px]"
            >
              <BrandMark />
            </Link>
            <Link href={`/boards/${boardId}`} className="btn btn-secondary btn-sm">
              <IconArrowLeft className="size-4" />
              Về board làm việc
            </Link>
          </div>
          <div className="flex items-center gap-1.5">
            <ThemeToggle />
            <AuthHeader compact />
          </div>
        </header>

        <RecapDocument
          boardId={boardId}
          data={data}
          generatedAt={generatedAt}
          copyState={copyState}
          onCopy={() => void handleCopy()}
          onPrint={handlePrint}
        />
      </div>
    </main>
  );
}

function RecapDocument({
  boardId,
  data,
  generatedAt,
  copyState,
  onCopy,
  onPrint,
}: {
  boardId: string;
  data: RecapData;
  generatedAt: string;
  copyState: CopyState;
  onCopy: () => void;
  onPrint: () => void;
}) {
  const { board, members, items, voteResults, report, tasks, tasksComplete, activities } = data;
  const isOwner = board.viewerRole === 'owner';
  const noteCount = items.filter((item) => item.type === 'note').length;
  const frameCount = items.filter((item) => item.type === 'frame').length;
  const memberNames = new Map(members.map((member) => [member.userId, member.name]));
  const columnNames = new Map(board.columns.map((column) => [column.id, column.name]));
  const columnOrder = new Map(board.columns.map((column) => [column.id, column.order]));
  const itemsById = new Map(items.map((item) => [item._id, item]));

  const votedIdeas = voteResults.items.filter((item) => item.voteCount > 0);
  const totalVotes = voteResults.items.reduce((sum, item) => sum + item.voteCount, 0);
  const itemsTruncated = voteResults.items.length < noteCount;
  const zeroVoteNotes = itemsTruncated ? 0 : Math.max(0, noteCount - votedIdeas.length);
  const topIdea = votedIdeas[0] ?? null;
  const otherIdeas = votedIdeas.slice(1, 8);
  const hiddenVotedCount = Math.max(0, votedIdeas.length - 1 - otherIdeas.length);
  const hiddenOtherNotes = itemsTruncated ? items.length - votedIdeas.length : zeroVoteNotes;

  const promotedTasks = tasks
    .filter(
      (task) => task.lifecycle === 'active' && (task.sourceItemId !== null || task.origin !== null),
    )
    .sort((a, b) => {
      const orderA = columnOrder.get(a.columnId) ?? Number.MAX_SAFE_INTEGER;
      const orderB = columnOrder.get(b.columnId) ?? Number.MAX_SAFE_INTEGER;
      if (orderA !== orderB) return orderA - orderB;
      const byOrder = a.order.localeCompare(b.order);
      if (byOrder !== 0) return byOrder;
      return b.createdAt.localeCompare(a.createdAt);
    });
  const visibleTasks = promotedTasks.slice(0, 8);
  const moreTasks = promotedTasks.length - visibleTasks.length;

  const budgetEntries = [...voteResults.usage];
  if (!budgetEntries.some((entry) => entry.userId === voteResults.viewer.userId)) {
    budgetEntries.push(voteResults.viewer);
  }
  const budgetUsed = budgetEntries.reduce((sum, entry) => sum + entry.used, 0);
  const budgetLimit = budgetEntries.reduce((sum, entry) => sum + entry.limit, 0);

  const stuckTotal = report.summary.unpromotedIdeas + report.summary.stalledTasks;
  const actionCounts: Record<ActivityDto['action'], number> = {
    'item.promoted': 0,
    'item.demoted': 0,
    'item.promote_undone': 0,
  };
  for (const activity of activities) {
    actionCounts[activity.action] += 1;
  }
  const visibleActivities = activities.slice(0, 8);

  return (
    <article
      aria-labelledby="recap-title"
      className="recap-document mt-4 flex flex-col gap-5 sm:mt-5"
    >
      <header className="recap-masthead overflow-hidden rounded-[14px] border border-line bg-surface shadow-[var(--shadow-paper)]">
        <div className="grid gap-5 p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_232px] lg:gap-8">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-ink-2">
                <IconRecap className="size-4 text-ink-3" />
                Tổng kết buổi retro
              </p>
              <span
                className={`inline-flex shrink-0 rounded-[4px] border px-1.5 py-px text-[10.5px] font-semibold ${
                  isOwner
                    ? 'border-note-line bg-note-paper text-note-ink'
                    : 'border-line bg-surface-2 text-ink-2'
                }`}
              >
                {isOwner ? 'Chủ board' : 'Thành viên'}
              </span>
            </div>
            <h1
              id="recap-title"
              className="mt-2 break-words font-display text-[28px] font-semibold leading-[1.08] tracking-[-0.02em] text-ink sm:text-[36px]"
            >
              {board.name}
            </h1>
            <p className="mt-2.5 text-[12.5px] leading-relaxed text-ink-3">
              Chốt lúc <RecapTime value={generatedAt} /> · {members.length} thành viên · {noteCount}{' '}
              ghi chú{frameCount > 0 ? ` trong ${frameCount} frame` : ''}
            </p>
            <p className="mt-1 text-[12.5px] leading-relaxed text-ink-3">
              Quy tắc board: chuyển thành task từ {board.settings.minVotes} phiếu, thẻ kẹt sau{' '}
              {board.settings.stalledAfterDays} ngày,{' '}
              {board.settings.votingLimit === 0
                ? 'chưa bật bỏ phiếu'
                : `${board.settings.votingLimit} phiếu mỗi người`}
              .
            </p>
          </div>

          <div data-print-hide className="flex min-w-0 flex-col gap-2 lg:w-[232px]">
            <div className="flex flex-wrap gap-2 lg:flex-col">
              <button
                type="button"
                onClick={onCopy}
                className="btn btn-primary min-h-9 flex-1 whitespace-normal lg:w-full lg:flex-none"
              >
                {copyState === 'copied' ? (
                  <IconCheck className="size-4 shrink-0" />
                ) : (
                  <IconCopy className="size-4 shrink-0" />
                )}
                Sao chép link
              </button>
              <button
                type="button"
                onClick={onPrint}
                title="Mở hộp thoại in để lưu PDF hoặc in ra giấy"
                className="btn btn-secondary min-h-9 flex-1 whitespace-normal lg:w-full lg:flex-none"
              >
                <IconPrint className="size-4 shrink-0" />
                Xuất ảnh/PDF
              </button>
            </div>
            <p
              role="status"
              aria-live="polite"
              className={`min-h-[1.15rem] text-[11px] leading-snug ${
                copyState === 'failed' ? 'text-halt' : 'text-ink-3'
              }`}
            >
              {copyState === 'copied'
                ? 'Đã sao chép link trang tổng kết.'
                : copyState === 'failed'
                  ? 'Chưa sao chép được. Hãy chép địa chỉ trên thanh trình duyệt.'
                  : 'Xuất qua hộp thoại in của trình duyệt để lưu PDF hoặc in ra giấy.'}
            </p>
          </div>
        </div>

        <dl className="recap-stats grid grid-cols-2 gap-px border-t border-line bg-line sm:grid-cols-4">
          <StatCell
            label="Ghi chú có phiếu"
            value={votedIdeas.length}
            hint={totalVotes === 0 ? 'chưa có phiếu' : `tổng ${totalVotes} phiếu`}
          />
          <StatCell
            label="Task từ promote"
            value={promotedTasks.length}
            hint={tasksComplete ? 'trên Kanban' : 'trên Kanban (một phần)'}
          />
          <StatCell
            label="Đang kẹt"
            value={stuckTotal}
            hint={`${report.summary.unpromotedIdeas} ý tưởng, ${report.summary.stalledTasks} thẻ`}
          />
          <StatCell
            label="Hoạt động đã ghi"
            value={activities.length}
            hint={activities.length >= 100 ? 'gần nhất' : 'lưu tối đa 90 ngày'}
          />
        </dl>
      </header>

      <section
        aria-labelledby="recap-top-title"
        className="recap-section rounded-[12px] border border-line bg-surface p-4 sm:p-5"
      >
        <SectionHeading
          id="recap-top-title"
          title="Top ý tưởng theo số phiếu"
          description="Những ghi chú được đồng đội bình chọn nhiều nhất trên bảng trắng, xếp từ phiếu cao xuống thấp."
          badge={<CountBadge>{votedIdeas.length} ý tưởng có phiếu</CountBadge>}
        />

        {votedIdeas.length === 0 ? (
          <div className="mt-4">
            <EmptyNote>
              <p>
                Chưa có ghi chú nào nhận được phiếu bình chọn. Quay lại bảng trắng để bỏ phiếu cho
                những ý tưởng đáng làm.
              </p>
              <Link href={`/boards/${boardId}`} className="btn btn-secondary btn-sm mt-3">
                Về bảng trắng
              </Link>
            </EmptyNote>
          </div>
        ) : (
          <>
            <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,268px)_minmax(0,1fr)] lg:gap-5">
              {topIdea ? (
                <article
                  aria-label="Ý tưởng nhiều phiếu nhất"
                  className="recap-feature mx-auto w-full max-w-[300px] lg:mx-0"
                >
                  <div className="recap-feature-note note-paper relative rounded-[4px] px-4 pb-4 pt-5 shadow-[3px_4px_0_rgba(16,28,36,0.14)] [transform:rotate(-0.8deg)]">
                    <span
                      aria-hidden="true"
                      className="recap-tape absolute -top-2.5 left-1/2 h-4 w-16 -translate-x-1/2 -rotate-2 rounded-[1px] border border-line bg-surface/75"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-note-ink-soft">
                        Nhiều phiếu nhất
                      </span>
                      <VoteDots count={topIdea.voteCount} size="md" />
                    </div>
                    <p className="mt-2.5 line-clamp-6 break-words font-hand text-[22px] leading-[1.25] text-note-ink">
                      {noteText(topIdea.content)}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-note-line/60 pt-3">
                      <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-note-ink">
                        <span aria-hidden="true" className="size-2 rounded-full bg-note-ink/80" />
                        {topIdea.voteCount} phiếu
                      </span>
                      <span
                        className={`rounded-[4px] border px-1.5 py-0.5 text-[10.5px] font-semibold ${
                          topIdea.promotedTaskId
                            ? 'border-note-ink/35 bg-note-ink/10 text-note-ink'
                            : 'border-note-ink/25 text-note-ink-soft'
                        }`}
                      >
                        {topIdea.promotedTaskId ? 'Đã thành task' : 'Chưa thành task'}
                      </span>
                    </div>
                    <p className="mt-2.5 text-[11.5px] leading-snug text-note-ink-soft">
                      {topIdea.voters.length > 0
                        ? `${voterNames(topIdea.voters, memberNames)} đã bình chọn`
                        : 'Chưa rõ người bình chọn'}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug text-note-ink-soft">
                      Tạo ngày {formatDay(topIdea.createdAt)}
                    </p>
                  </div>
                </article>
              ) : null}

              <div className="flex min-w-0 flex-col gap-2.5">
                {otherIdeas.length > 0 ? (
                  <div className="rounded-[10px] border border-line bg-surface-2/50 px-3">
                    <ul className="divide-y divide-line">
                      {otherIdeas.map((idea, index) => (
                        <li key={idea.itemId} className="flex items-start gap-3 py-3">
                          <span
                            className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border border-line bg-surface font-display text-[12px] font-semibold tabular-nums text-ink-2"
                            title={`Vị trí ${index + 2}`}
                          >
                            {index + 2}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="note-snippet line-clamp-2 px-2.5 py-1.5 font-hand text-[15.5px] leading-[1.25]">
                              {noteText(idea.content)}
                            </p>
                            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] text-ink-2">
                              <span
                                className={`rounded-[4px] border px-1.5 py-px text-[10.5px] font-semibold ${
                                  idea.promotedTaskId
                                    ? 'border-go/30 bg-go/10 text-go'
                                    : 'border-line bg-surface text-ink-2'
                                }`}
                              >
                                {idea.promotedTaskId ? 'Đã thành task' : 'Chưa thành task'}
                              </span>
                              <span className="text-ink-3">Tạo {formatDay(idea.createdAt)}</span>
                            </div>
                          </div>
                          <div className="flex shrink-0 flex-col items-end gap-1 pt-0.5">
                            <span className="text-[13px] font-semibold tabular-nums text-ink">
                              {idea.voteCount} phiếu
                            </span>
                            <VoteDots count={idea.voteCount} />
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <EmptyNote>
                    <p>
                      Các ghi chú còn lại chưa nhận phiếu nào.
                      {hiddenOtherNotes > 0
                        ? ` Còn ${hiddenOtherNotes} ghi chú đang chờ cả nhóm bình chọn.`
                        : ''}
                    </p>
                  </EmptyNote>
                )}

                {otherIdeas.length > 0 && hiddenOtherNotes > 0 ? (
                  <p className="text-[12px] leading-relaxed text-ink-3">
                    Còn {hiddenOtherNotes} ghi chú khác chưa có phiếu trên bảng trắng.
                    {itemsTruncated
                      ? ' Trang chỉ đọc tối đa 100 ghi chú nhiều phiếu nhất từ API.'
                      : ''}
                  </p>
                ) : null}
                {hiddenVotedCount > 0 ? (
                  <p className="text-[12px] leading-relaxed text-ink-3">
                    Còn {hiddenVotedCount} ý tưởng khác có phiếu. Mở board để xem đủ danh sách.
                  </p>
                ) : null}
              </div>
            </div>

            {budgetLimit > 0 ? (
              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-line pt-3.5">
                <p className="text-[12px] font-semibold text-ink-2">
                  Phiếu đã dùng{' '}
                  <span className="tabular-nums text-ink">
                    {budgetUsed}/{budgetLimit}
                  </span>
                </p>
                <ul
                  className="flex flex-wrap items-center gap-1.5"
                  aria-label="Phiếu đã dùng của từng thành viên"
                >
                  {budgetEntries.map((entry) => {
                    const name = memberNames.get(entry.userId) ?? 'Thành viên';
                    return (
                      <li
                        key={entry.userId}
                        title={`${name}: ${entry.used}/${entry.limit} phiếu`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-2 py-0.5 pl-1 pr-2 text-[11.5px] text-ink-2"
                      >
                        <span
                          aria-hidden="true"
                          className="grid size-5 place-items-center rounded-full border border-line bg-surface text-[9.5px] font-semibold text-ink-2"
                        >
                          {initials(name)}
                        </span>
                        <span className="max-w-[9rem] truncate">{name}</span>
                        <span className="font-semibold tabular-nums text-ink">
                          {entry.used}/{entry.limit}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : null}
          </>
        )}
      </section>

      <section
        aria-labelledby="recap-tasks-title"
        className="recap-section rounded-[12px] border border-line bg-surface p-4 sm:p-5"
      >
        <SectionHeading
          id="recap-tasks-title"
          title="Task đã tạo từ promote"
          description="Ghi chú đã chuyển thành task trên Kanban, kèm cột hiện tại, người phụ trách và ghi chú gốc."
          badge={<CountBadge>{promotedTasks.length} task</CountBadge>}
        />

        {promotedTasks.length === 0 ? (
          <div className="mt-4">
            <EmptyNote>
              <p>
                Chưa có task nào được tạo từ ghi chú. Chuyển một ý tưởng trên bảng trắng thành task
                để bắt đầu.
              </p>
              <Link href={`/boards/${boardId}`} className="btn btn-secondary btn-sm mt-3">
                Về board làm việc
              </Link>
            </EmptyNote>
          </div>
        ) : (
          <>
            <ul className="mt-4 flex flex-col gap-2">
              {visibleTasks.map((task) => {
                const tone = priorityTone[task.priority];
                const columnName = columnNames.get(task.columnId) ?? task.columnId;
                const assigneeName = task.assigneeId
                  ? (memberNames.get(task.assigneeId) ?? 'Thành viên')
                  : null;
                const sourceItem =
                  task.sourceItemId !== null ? itemsById.get(task.sourceItemId) : undefined;
                const sourceSnippet = sourceItem
                  ? noteText(sourceItem.content)
                  : task.description.trim();
                const originVotes = task.origin?.voteCount ?? 0;
                return (
                  <li
                    key={task._id}
                    className="recap-item relative rounded-[8px] border border-line bg-surface-2/40 py-2.5 pl-3.5 pr-3"
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute inset-y-0 left-0 w-[3px] rounded-l-[8px] ${tone.bar}`}
                    />
                    <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1">
                      <p className="min-w-0 break-words text-[13.5px] font-semibold leading-snug text-ink">
                        {task.title}
                      </p>
                      <span
                        className={`inline-flex shrink-0 items-center rounded-[4px] border px-1.5 py-px text-[10.5px] font-semibold ${tone.chip}`}
                      >
                        {priorityLabels[task.priority]}
                      </span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11.5px] text-ink-2">
                      <span className="inline-flex items-center gap-1">
                        <IconColumns className="size-3.5 text-ink-3" />
                        {columnName}
                      </span>
                      {assigneeName ? (
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            aria-hidden="true"
                            className="grid size-4 place-items-center rounded-full border border-line bg-surface text-[8.5px] font-semibold text-ink-2"
                          >
                            {initials(assigneeName)}
                          </span>
                          {assigneeName}
                        </span>
                      ) : (
                        <span className="text-ink-3">Chưa giao</span>
                      )}
                      <span className="text-ink-3">Tạo {formatDay(task.createdAt)}</span>
                      {originVotes > 0 ? (
                        <span className="inline-flex items-center gap-1 text-ink-2">
                          <span aria-hidden="true" className="size-1.5 rounded-full bg-note" />
                          {originVotes} phiếu khi chuyển
                        </span>
                      ) : null}
                    </div>
                    {sourceSnippet ? (
                      <p className="note-snippet mt-2 line-clamp-2 px-2.5 py-1.5 font-hand text-[15px] leading-[1.25]">
                        {sourceSnippet}
                      </p>
                    ) : null}
                  </li>
                );
              })}
            </ul>
            {moreTasks > 0 ? (
              <p className="mt-3 text-[12px] leading-relaxed text-ink-3">
                Còn {moreTasks} task khác trên Kanban. Mở board để xem đầy đủ.
              </p>
            ) : null}
            {!tasksComplete ? (
              <p className="mt-2 text-[11.5px] leading-relaxed text-ink-3">
                Board có rất nhiều task; trang chỉ tổng hợp {tasks.length} task đầu tiên.
              </p>
            ) : null}
          </>
        )}
      </section>

      <section
        aria-labelledby="recap-stuck-title"
        className="recap-section rounded-[12px] border border-line bg-surface p-4 sm:p-5"
      >
        <SectionHeading
          id="recap-stuck-title"
          title="Ý tưởng và thẻ đang kẹt"
          description={`Theo quy tắc board: ghi chú đủ ${report.params.minVotes} phiếu cần được chuyển thành task, thẻ quá ${report.params.stalledDays} ngày chưa xong được xem là kẹt.`}
          badge={<CountBadge>{stuckTotal} mục</CountBadge>}
        />

        {stuckTotal === 0 ? (
          <div className="mt-4 flex items-start gap-2.5 rounded-[10px] border border-dashed border-line-strong px-4 py-5 text-[13px] leading-relaxed text-ink-2">
            <span aria-hidden="true" className="mt-1.5 size-2 shrink-0 rounded-full bg-go" />
            <p>Không có ý tưởng hay thẻ nào bị kẹt. Mọi thứ đang chạy đúng nhịp.</p>
          </div>
        ) : (
          <div className="mt-4 grid gap-5 lg:grid-cols-2 lg:gap-6">
            <div className="min-w-0">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-display text-[15px] font-semibold leading-snug text-ink">
                  Ý tưởng chờ hành động
                </h3>
                <span
                  title="Số ý tưởng trong báo cáo"
                  className="rounded-[4px] border border-line bg-surface-2 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-ink-2"
                >
                  {report.summary.unpromotedIdeas}
                </span>
              </div>
              <p className="mt-0.5 text-[11.5px] leading-snug text-ink-3">
                Ghi chú có ít nhất {report.params.minVotes} phiếu nhưng chưa được chuyển thành task.
              </p>

              {report.unpromotedIdeas.length === 0 ? (
                <p className="mt-2.5 rounded-[8px] border border-dashed border-line-strong px-3 py-3 text-[12.5px] leading-relaxed text-ink-2">
                  Chưa có ghi chú nào đạt ngưỡng phiếu mà còn nằm trên bảng trắng.
                </p>
              ) : (
                <ul className="mt-2.5 flex flex-col gap-2">
                  {report.unpromotedIdeas.slice(0, 5).map((idea) => (
                    <li
                      key={idea.itemId}
                      className="recap-item rounded-[8px] border border-line bg-surface-2/40 p-2.5"
                    >
                      <p className="note-snippet line-clamp-2 px-2.5 py-1.5 font-hand text-[15px] leading-[1.25]">
                        {noteText(idea.content)}
                      </p>
                      <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] text-ink-2">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                          <span
                            aria-hidden="true"
                            className="size-2 rounded-full border border-note-line bg-note"
                          />
                          {idea.voteCount} phiếu
                        </span>
                        <span className="text-ink-3">Tạo {formatDay(idea.createdAt)}</span>
                      </p>
                    </li>
                  ))}
                </ul>
              )}
              {report.unpromotedIdeas.length > 5 ? (
                <p className="mt-2 text-[12px] leading-relaxed text-ink-3">
                  Còn {report.unpromotedIdeas.length - 5} ý tưởng khác trong báo cáo trên board.
                </p>
              ) : null}
            </div>

            <div className="min-w-0">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-display text-[15px] font-semibold leading-snug text-ink">
                  Thẻ bị kẹt
                </h3>
                <span
                  title="Số thẻ trong báo cáo"
                  className="rounded-[4px] border border-line bg-surface-2 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-ink-2"
                >
                  {report.summary.stalledTasks}
                </span>
              </div>
              <p className="mt-0.5 text-[11.5px] leading-snug text-ink-3">
                Task tạo từ ghi chú, quá {report.params.stalledDays} ngày kể từ lúc tạo mà chưa ở
                cột Done.
              </p>

              {report.stalledTasks.length === 0 ? (
                <p className="mt-2.5 rounded-[8px] border border-dashed border-line-strong px-3 py-3 text-[12.5px] leading-relaxed text-ink-2">
                  Không có thẻ nào bị kẹt quá {report.params.stalledDays} ngày. Mọi thứ đang chạy
                  đúng nhịp.
                </p>
              ) : (
                <ul className="mt-2.5 flex flex-col gap-2">
                  {report.stalledTasks.slice(0, 5).map((task) => (
                    <li
                      key={task.taskId}
                      className="recap-item relative rounded-[8px] border border-line bg-surface-2/40 py-2.5 pl-3.5 pr-2.5"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-0 left-0 w-[3px] rounded-l-[8px] bg-high"
                      />
                      <p className="break-words text-[13.5px] font-semibold leading-snug text-ink">
                        {task.title}
                      </p>
                      <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] text-ink-2">
                        <span className="inline-flex items-center gap-1">
                          <IconColumns className="size-3.5 text-ink-3" />
                          {columnNames.get(task.columnId) ?? task.columnId}
                        </span>
                        <span className="text-ink-3">Tạo {formatDay(task.createdAt)}</span>
                      </p>
                      {task.sourceItem ? (
                        <p className="note-snippet mt-2 line-clamp-2 px-2.5 py-1.5 font-hand text-[15px] leading-[1.25]">
                          {noteText(task.sourceItem.content)}
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}
              {report.stalledTasks.length > 5 ? (
                <p className="mt-2 text-[12px] leading-relaxed text-ink-3">
                  Còn {report.stalledTasks.length - 5} thẻ khác trong báo cáo trên board.
                </p>
              ) : null}
            </div>
          </div>
        )}
      </section>

      <section
        aria-labelledby="recap-activity-title"
        className="recap-section rounded-[12px] border border-line bg-surface p-4 sm:p-5"
      >
        <SectionHeading
          id="recap-activity-title"
          title="Hoạt động nổi bật"
          description="Các lần chuyển ghi chú thành task, đưa thẻ về bảng trắng và hoàn tác — mới nhất trước."
          badge={<CountBadge>{activities.length} hoạt động</CountBadge>}
        />

        {activities.length === 0 ? (
          <div className="mt-4">
            <EmptyNote>
              <p>
                Chưa có hoạt động chuyển thành task nào. Khi có người chuyển ghi chú thành task hoặc
                hoàn tác, thao tác sẽ hiện ở đây.
              </p>
            </EmptyNote>
          </div>
        ) : (
          <>
            <ul className="mt-4 flex flex-wrap gap-2" aria-label="Số hoạt động theo loại">
              {actionOrder.map((action) => (
                <li
                  key={action}
                  className="inline-flex items-center gap-1.5 rounded-[6px] border border-line bg-surface-2 px-2.5 py-1 text-[12px] text-ink-2"
                >
                  <span
                    aria-hidden="true"
                    className={`size-2 rounded-full ${actionMeta[action].bar}`}
                  />
                  {actionMeta[action].statLabel}
                  <span className="font-semibold tabular-nums text-ink">
                    {actionCounts[action]}
                  </span>
                </li>
              ))}
            </ul>

            <ul className="mt-3.5 grid gap-2 sm:grid-cols-2">
              {visibleActivities.map((activity) => {
                const meta = actionMeta[activity.action];
                const title =
                  typeof activity.snapshot.taskTitle === 'string' &&
                  activity.snapshot.taskTitle.trim()
                    ? activity.snapshot.taskTitle
                    : 'Task chưa có tên';
                const actorName = memberNames.get(activity.actorId) ?? 'Người không rõ';
                const columnId =
                  activity.refs.columnId ??
                  (typeof activity.snapshot.columnId === 'string'
                    ? activity.snapshot.columnId
                    : null);
                const columnName = columnId ? (columnNames.get(columnId) ?? columnId) : null;
                return (
                  <li
                    key={activity._id}
                    className="recap-item relative rounded-[8px] border border-line bg-surface-2/40 py-2.5 pl-3.5 pr-3"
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
                        <span className="font-medium text-ink-2">{actorName}</span>
                      </p>
                      <time
                        dateTime={activity.createdAt}
                        className="text-[11px] tabular-nums text-ink-3"
                      >
                        <RecapTime value={activity.createdAt} />
                      </time>
                    </div>
                    <p className="mt-1 break-words text-[13.5px] font-medium leading-snug text-ink">
                      {title}
                    </p>
                    {columnName ? (
                      <p className="mt-1 inline-flex items-center gap-1 text-[11.5px] text-ink-2">
                        <IconColumns className="size-3.5 text-ink-3" />
                        {columnName}
                      </p>
                    ) : null}
                  </li>
                );
              })}
            </ul>
            {activities.length > visibleActivities.length ? (
              <p className="mt-3 text-[12px] leading-relaxed text-ink-3">
                Đang hiện {visibleActivities.length} hoạt động gần nhất trong {activities.length}{' '}
                hoạt động đã tải.
              </p>
            ) : null}
          </>
        )}
        <p className="mt-2.5 text-[11.5px] leading-relaxed text-ink-3">
          Nhật ký hoạt động giữ tối đa 90 ngày và chỉ ghi lại thao tác chuyển thành task, đưa về
          bảng trắng hoặc hoàn tác.
          {activities.length >= 100 ? ' Đang hiển thị 100 hoạt động gần nhất.' : ''}
        </p>
      </section>

      <footer className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 px-1 text-[11.5px] leading-relaxed text-ink-3">
        <p className="max-w-[72ch]">
          Tổng hợp lúc <RecapTime value={generatedAt} /> từ dữ liệu hiện có của board. Số liệu có
          thể thay đổi khi board được cập nhật.
        </p>
        <Link href={`/boards/${boardId}`} data-print-hide className="btn btn-ghost btn-sm shrink-0">
          Về board làm việc
        </Link>
      </footer>
    </article>
  );
}
