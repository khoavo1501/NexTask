import Link from 'next/link';
import { BrandMark } from '../../components/brand-mark';
import { IconAlert, IconArrowLeft, IconCheck } from '../../components/icons';
import { fetchHealth } from '../../lib/health';

export const dynamic = 'force-dynamic';

export default async function HealthPage() {
  const result = await fetchHealth();
  const health = result.ok ? result.response.data : null;
  const requestId = result.ok ? result.response.meta.requestId : null;
  const isOk = health?.status === 'ok';

  return (
    <main className="min-h-screen bg-board">
      <div className="mx-auto max-w-[880px] px-5 py-6 sm:px-8 sm:py-8">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="inline-flex rounded-[6px]" aria-label="NexTask">
            <BrandMark />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-2 underline-offset-4 hover:text-ink hover:underline"
          >
            <IconArrowLeft className="size-3.5" />
            Về danh sách board
          </Link>
        </header>

        <section className="mt-10 max-w-[60ch]">
          <h1 className="font-display text-[32px] font-semibold leading-tight tracking-[-0.015em] text-ink">
            Trạng thái hệ thống
          </h1>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-2">
            Kiểm tra kết nối API, MongoDB replica set và primary. Dữ liệu được lấy trực tiếp từ API
            ở mỗi lần tải trang.
          </p>
        </section>

        <section className="mt-8 rounded-[14px] border border-line bg-surface p-5 shadow-[var(--shadow-paper)] sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-[20px] font-semibold tracking-[-0.01em] text-ink">
                Kết quả kiểm tra
              </h2>
              <p className="mt-1 text-[13px] text-ink-2">
                {isOk
                  ? 'API và cơ sở dữ liệu đang phản hồi bình thường.'
                  : 'Có thành phần chưa phản hồi đúng. Xem chi tiết bên dưới để xử lý.'}
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-[6px] px-2.5 py-1 text-[12.5px] font-semibold ${
                isOk ? 'bg-go/12 text-go' : 'bg-halt/12 text-halt'
              }`}
            >
              {isOk ? <IconCheck className="size-4" /> : <IconAlert className="size-4" />}
              {isOk ? 'Hoạt động' : 'Cần kiểm tra'}
            </span>
          </div>

          {result.ok ? (
            <dl className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="rounded-[8px] border border-line bg-surface-2 p-4">
                <dt className="text-[12px] font-semibold text-ink-3">Replica set</dt>
                <dd className="mt-1 font-display text-[20px] font-semibold text-ink">
                  {health?.checks.mongo.replicaSet ?? 'không có'}
                </dd>
              </div>
              <div className="rounded-[8px] border border-line bg-surface-2 p-4">
                <dt className="text-[12px] font-semibold text-ink-3">Primary</dt>
                <dd className="mt-1 font-display text-[20px] font-semibold text-ink">
                  {health?.checks.mongo.primary ? 'Sẵn sàng' : 'Chưa có'}
                </dd>
              </div>
              <div className="rounded-[8px] border border-line bg-surface-2 p-4">
                <dt className="text-[12px] font-semibold text-ink-3">Độ trễ Mongo</dt>
                <dd className="mt-1 font-display text-[20px] font-semibold tabular-nums text-ink">
                  {health?.checks.mongo.latencyMs ?? '-'} ms
                </dd>
              </div>
            </dl>
          ) : (
            <p
              role="alert"
              className="mt-5 rounded-[8px] border border-halt/30 bg-halt/10 px-4 py-3 text-[13.5px] font-medium leading-relaxed text-halt"
            >
              {result.message} Kiểm tra API đang chạy rồi tải lại trang này.
            </p>
          )}

          {requestId ? (
            <p className="mt-5 break-all text-[12px] text-ink-3">Mã yêu cầu: {requestId}</p>
          ) : null}
        </section>
      </div>
    </main>
  );
}
