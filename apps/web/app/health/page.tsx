import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { BrandMark } from '../../components/brand-mark';
import { IconAlert, IconArrowLeft, IconCheck, IconRefresh } from '../../components/icons';
import { ThemeToggle } from '../../components/theme-toggle';
import { fetchHealth } from '../../lib/health';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Trạng thái hệ thống',
  description:
    'Trạng thái hoạt động của NexTask Web, API và MongoDB replica set, lấy trực tiếp từ API health ở mỗi lần tải trang.',
};

type Tone = 'ok' | 'warn' | 'down';

const TONE_BADGE: Record<Tone, string> = {
  ok: 'bg-go/12 text-go',
  warn: 'bg-high/15 text-high',
  down: 'bg-halt/12 text-halt',
};

function formatVietnamTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const parts = new Intl.DateTimeFormat('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? '';
  return `${get('hour')}:${get('minute')} ${get('day')}/${get('month')}/${get('year')}`;
}

function formatUptime(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  if (total < 60) return 'Dưới 1 phút';
  const days = Math.floor(total / 86_400);
  const hours = Math.floor((total % 86_400) / 3_600);
  const minutes = Math.floor((total % 3_600) / 60);
  const parts: string[] = [];
  if (days > 0) parts.push(`${days} ngày`);
  if (hours > 0) parts.push(`${hours} giờ`);
  if (days === 0 && minutes > 0) parts.push(`${minutes} phút`);
  return parts.join(' ');
}

function mongoReasonLabel(reason: 'unreachable' | 'replica_set_mismatch' | 'not_primary'): string {
  if (reason === 'unreachable') return 'Không kết nối được MongoDB';
  if (reason === 'replica_set_mismatch') return 'Replica set không khớp cấu hình';
  return 'Node hiện tại không phải primary';
}

function IconWeb({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect x="2.75" y="4" width="14.5" height="12" rx="2" />
      <path d="M2.75 7.5h14.5M5.25 5.75h.01M7.25 5.75h.01" />
    </svg>
  );
}

function IconApi({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect x="3" y="3.5" width="14" height="5" rx="1.5" />
      <rect x="3" y="11.5" width="14" height="5" rx="1.5" />
      <path d="M5.75 6h.01M5.75 14h.01M12.5 6h2M12.5 14h2" />
    </svg>
  );
}

function IconDatabase({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <ellipse cx="10" cy="5" rx="5.75" ry="2.25" />
      <path d="M4.25 5v5c0 1.24 2.57 2.25 5.75 2.25s5.75-1.01 5.75-2.25V5" />
      <path d="M4.25 10v5c0 1.24 2.57 2.25 5.75 2.25s5.75-1.01 5.75-2.25v-5" />
    </svg>
  );
}

function StatusBadge({ tone, label }: { tone: Tone; label: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-[6px] px-2.5 py-1 text-[12px] font-semibold leading-none ${TONE_BADGE[tone]}`}
    >
      {tone === 'ok' ? <IconCheck className="size-3.5" /> : <IconAlert className="size-3.5" />}
      {label}
    </span>
  );
}

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="shrink-0 text-ink-3">{label}</dt>
      <dd className="text-right font-semibold text-ink tabular-nums">{children}</dd>
    </div>
  );
}

function StatusCard({
  icon,
  name,
  kind,
  badgeTone,
  badgeLabel,
  description,
  children,
}: {
  icon: ReactNode;
  name: string;
  kind: string;
  badgeTone: Tone;
  badgeLabel: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <article className="flex flex-col rounded-[14px] border border-line bg-surface p-5 shadow-[var(--shadow-paper)]">
      <div className="flex items-start gap-2.5">
        <span
          aria-hidden="true"
          className="grid size-9 shrink-0 place-items-center rounded-[8px] border border-line bg-surface-2 text-ink-2"
        >
          {icon}
        </span>
        <div className="min-w-0 pt-0.5">
          <h2 className="font-display text-[17px] font-semibold leading-tight tracking-[-0.01em] text-ink">
            {name}
          </h2>
          <p className="mt-0.5 text-[12px] leading-tight text-ink-3">{kind}</p>
        </div>
      </div>

      <div className="mt-3.5">
        <StatusBadge tone={badgeTone} label={badgeLabel} />
      </div>

      <p className="mt-2.5 text-[13.5px] leading-relaxed text-ink-2">{description}</p>

      {children ? (
        <dl className="mt-4 space-y-2 border-t border-line pt-3.5 text-[13px]">{children}</dl>
      ) : null}
    </article>
  );
}

export default async function HealthPage() {
  const result = await fetchHealth();
  const health = result.ok ? result.response.data : null;
  const requestId = result.ok ? result.response.meta.requestId : null;
  const checkedAt = result.ok ? result.response.data.timestamp : new Date().toISOString();

  const apiTone: Tone = result.ok ? (health?.status === 'ok' ? 'ok' : 'warn') : 'down';
  const mongo = result.ok ? result.response.data.checks.mongo : null;
  const mongoTone: Tone = mongo ? (mongo.status === 'ok' ? 'ok' : 'down') : 'warn';
  const overallOk = result.ok && health?.status === 'ok' && mongo?.status === 'ok';

  const summaryTitle = overallOk
    ? 'Hệ thống đang hoạt động'
    : result.ok
      ? 'Có thành phần cần kiểm tra'
      : 'Chưa kết nối được API';
  const summaryBody = overallOk
    ? 'Web, API và MongoDB replica set đều phản hồi bình thường.'
    : result.ok
      ? 'API hoặc MongoDB chưa ở trạng thái bình thường. Xem chi tiết trong từng thẻ bên dưới.'
      : `${result.message}. Kiểm tra API đang chạy rồi bấm “Kiểm tra lại”.`;

  return (
    <main className="min-h-screen bg-board">
      <div className="mx-auto max-w-[920px] px-5 py-6 sm:px-8 sm:py-8">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="inline-flex rounded-[6px]" aria-label="NexTask — trang chủ">
            <BrandMark />
          </Link>
          <div className="flex items-center gap-1.5">
            <ThemeToggle />
            <Link
              href="/"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-[6px] px-2.5 text-[13px] font-medium text-ink-2 underline-offset-4 hover:text-ink hover:underline"
            >
              <IconArrowLeft className="size-3.5" />
              Về trang chủ
            </Link>
          </div>
        </header>

        <section className="mt-9 max-w-[62ch]">
          <h1 className="font-display text-[32px] font-semibold leading-tight tracking-[-0.015em] text-ink sm:text-[38px]">
            Trạng thái hệ thống
          </h1>
          <p className="mt-2.5 text-[15px] leading-relaxed text-ink-2">
            Kiểm tra kết nối Web, API và MongoDB replica set. Dữ liệu được lấy trực tiếp từ API ở
            mỗi lần tải trang.
          </p>
        </section>

        <section
          aria-labelledby="health-summary-title"
          className="mt-7 rounded-[14px] border border-line bg-surface p-5 shadow-[var(--shadow-paper)] sm:p-6"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className={`grid size-10 shrink-0 place-items-center rounded-[9px] ${
                  overallOk ? 'bg-go/12 text-go' : 'bg-halt/12 text-halt'
                }`}
              >
                {overallOk ? <IconCheck className="size-5" /> : <IconAlert className="size-5" />}
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                  <h2
                    id="health-summary-title"
                    className="font-display text-[19px] font-semibold leading-snug tracking-[-0.01em] text-ink"
                  >
                    {summaryTitle}
                  </h2>
                  <StatusBadge
                    tone={overallOk ? 'ok' : 'down'}
                    label={overallOk ? 'Hoạt động' : 'Cần kiểm tra'}
                  />
                </div>
                <p className="mt-1 text-[13.5px] leading-relaxed text-ink-2">{summaryBody}</p>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-3">
                  Kiểm tra gần nhất:{' '}
                  <time dateTime={checkedAt} className="font-medium tabular-nums text-ink-2">
                    {formatVietnamTime(checkedAt)}
                  </time>{' '}
                  (giờ Việt Nam)
                </p>
              </div>
            </div>

            <a href="/health" className="btn btn-secondary shrink-0 self-start sm:self-center">
              <IconRefresh className="size-3.5" />
              Kiểm tra lại
            </a>
          </div>
        </section>

        <section aria-label="Trạng thái từng thành phần" className="mt-4 grid gap-4 md:grid-cols-3">
          <StatusCard
            icon={<IconWeb className="size-[18px]" />}
            name="Web"
            kind="Next.js App Router"
            badgeTone="ok"
            badgeLabel="Đang phản hồi"
            description="Trang trạng thái được render ở máy chủ mỗi lần tải, nên thấy được trang này nghĩa là Web đang hoạt động."
          >
            <DetailRow label="Chế độ">Render theo yêu cầu</DetailRow>
            <DetailRow label="Nguồn dữ liệu">API health</DetailRow>
          </StatusCard>

          <StatusCard
            icon={<IconApi className="size-[18px]" />}
            name="API"
            kind={health?.service ?? 'nextask-api'}
            badgeTone={apiTone}
            badgeLabel={
              result.ok
                ? health?.status === 'ok'
                  ? 'Hoạt động'
                  : 'Suy giảm'
                : 'Không kết nối được'
            }
            description={
              result.ok
                ? health?.status === 'ok'
                  ? 'API đang phản hồi bình thường.'
                  : 'API báo trạng thái suy giảm; xem chi tiết từng thành phần.'
                : `${result.message}. Kiểm tra API đang chạy rồi thử lại.`
            }
          >
            {result.ok && health ? (
              <>
                <DetailRow label="Dịch vụ">{health.service}</DetailRow>
                <DetailRow label="Phiên bản">{health.version}</DetailRow>
                <DetailRow label="Đã chạy">{formatUptime(health.uptimeSeconds)}</DetailRow>
              </>
            ) : (
              <p role="alert" className="text-[13px] leading-relaxed text-halt">
                Không có dữ liệu health từ API.
              </p>
            )}
          </StatusCard>

          <StatusCard
            icon={<IconDatabase className="size-[18px]" />}
            name="MongoDB"
            kind="Replica set"
            badgeTone={mongoTone}
            badgeLabel={
              mongo ? (mongo.status === 'ok' ? 'Hoạt động' : 'Không phản hồi') : 'Chưa kiểm tra'
            }
            description={
              mongo
                ? mongo.status === 'ok'
                  ? 'MongoDB đang phản hồi bình thường.'
                  : 'MongoDB chưa phản hồi đúng. Xem lý do bên dưới để xử lý.'
                : 'Chưa lấy được thông tin MongoDB vì API chưa kết nối được.'
            }
          >
            {mongo ? (
              <>
                <DetailRow label="Replica set">{mongo.replicaSet ?? 'không có'}</DetailRow>
                <DetailRow label="Primary">{mongo.primary ? 'Sẵn sàng' : 'Chưa có'}</DetailRow>
                <DetailRow label="Độ trễ Mongo">{mongo.latencyMs} ms</DetailRow>
                {mongo.reason ? (
                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="shrink-0 text-ink-3">Lý do</dt>
                    <dd className="text-right font-semibold text-halt">
                      {mongoReasonLabel(mongo.reason)}
                    </dd>
                  </div>
                ) : null}
              </>
            ) : (
              <DetailRow label="Trạng thái">Chưa có dữ liệu</DetailRow>
            )}
          </StatusCard>
        </section>

        <footer className="mt-5 flex flex-col gap-1 px-1 text-[12px] leading-relaxed text-ink-3">
          {requestId ? <p className="break-all">Mã yêu cầu: {requestId}</p> : null}
          <p>
            Nguồn: endpoint <code>/api/v1/health</code>. Mỗi lần tải lại trang là một lần kiểm tra
            mới.
          </p>
        </footer>
      </div>
    </main>
  );
}
