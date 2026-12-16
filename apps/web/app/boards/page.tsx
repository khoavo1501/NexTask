import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { AuthHeader } from '../../components/auth-header';
import { BrandMark } from '../../components/brand-mark';
import { EmptyState } from '../../components/empty-state';
import { IconArrowRight, IconCheck, IconPlus } from '../../components/icons';
import { EmptyBoardsIllustration } from '../../components/illustrations';
import { ThemeToggle } from '../../components/theme-toggle';
import { OnboardingStart } from '../../features/onboarding/onboarding-start';
import { formatMediumDateTime } from '../../lib/display';
import { ServerApiError, fetchBoardsServer } from '../../lib/server-api';
import { CreateBoardForm } from '../create-board-form';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Board của bạn',
};

export default async function HomePage() {
  const cookieStore = await cookies();
  const cookieHeader = cookieStore
    .getAll()
    .map(({ name, value }) => `${name}=${value}`)
    .join('; ');
  if (!cookieHeader) {
    redirect('/login');
  }

  let boards = null;
  let error: string | null = null;

  try {
    boards = await fetchBoardsServer(cookieHeader);
  } catch (caught) {
    if (caught instanceof ServerApiError && caught.status === 401) {
      redirect('/login');
    }
    error = 'Không tải được danh sách board từ máy chủ. Kiểm tra API đang chạy rồi tải lại trang.';
  }

  return (
    <main className="min-h-screen bg-board">
      <div className="mx-auto flex min-h-screen max-w-[1080px] flex-col px-5 py-6 sm:px-8 sm:py-8">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="inline-flex rounded-[6px]" aria-label="NexTask — board của bạn">
            <BrandMark />
          </Link>
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Link href="/my-tasks" className="btn btn-secondary btn-sm">
              <IconCheck className="size-3.5" />
              Nhiệm vụ của tôi
            </Link>
            <ThemeToggle />
            <AuthHeader />
          </div>
        </header>

        <section className="mt-10 sm:mt-14">
          <h1 className="font-display text-[32px] font-semibold leading-tight tracking-[-0.015em] text-ink sm:text-[40px]">
            Board của bạn
          </h1>
          <p className="mt-2 max-w-[56ch] text-[15px] leading-relaxed text-ink-2">
            Mỗi board là một buổi retro: viết ý tưởng lên bảng trắng, bỏ phiếu chọn việc, rồi chuyển
            thẳng thành task trên Kanban.
          </p>
        </section>

        <div className="mt-8 grid flex-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,300px)] lg:gap-10">
          <aside className="order-2">
            <CreateBoardForm />
          </aside>

          <section aria-labelledby="board-list-title" className="order-1 min-w-0">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <h2
                id="board-list-title"
                className="font-display text-[19px] font-semibold tracking-[-0.01em] text-ink"
              >
                Các board gần đây
              </h2>
              {boards ? (
                <span className="text-[12.5px] tabular-nums text-ink-3">{boards.length} board</span>
              ) : null}
            </div>

            {error ? (
              <div
                role="alert"
                className="mt-4 rounded-[10px] border border-halt/30 bg-halt/10 p-4 text-[13.5px] leading-relaxed text-halt"
              >
                <p className="font-medium">{error}</p>
                <a href="/" className="btn btn-secondary btn-sm mt-3">
                  Tải lại trang
                </a>
              </div>
            ) : boards && boards.length > 0 ? (
              <ul className="mt-3 flex flex-col gap-2.5">
                {boards.map((board) => {
                  const columns = [...board.columns].sort((a, b) => a.order - b.order);
                  const strips = columns.slice(0, 6);
                  const doneColumn = columns.find((column) => column.isDone);
                  return (
                    <li key={board._id}>
                      <Link
                        href={`/boards/${board._id}`}
                        className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-[10px] border border-line bg-surface px-3.5 py-3.5 transition-colors hover:border-line-strong sm:gap-4 sm:px-4"
                      >
                        <span
                          aria-hidden="true"
                          className="flex h-11 w-11 items-center justify-center gap-[3px] rounded-[7px] border border-line bg-surface-2"
                        >
                          {strips.map((column) => (
                            <span
                              key={column.id}
                              className={`h-5 w-[3.5px] rounded-full ${
                                column.isDone ? 'bg-go' : 'bg-ink-3/45'
                              }`}
                            />
                          ))}
                          {columns.length > strips.length ? (
                            <span className="text-[9px] font-semibold tabular-nums text-ink-3">
                              +{columns.length - strips.length}
                            </span>
                          ) : null}
                        </span>

                        <span className="min-w-0">
                          <span className="block truncate font-display text-[18px] font-semibold leading-snug tracking-[-0.01em] text-ink">
                            {board.name}
                          </span>
                          <span className="mt-0.5 block text-[12.5px] leading-relaxed text-ink-3">
                            {columns.length} cột
                            {doneColumn ? ` · Hoàn thành ở “${doneColumn.name}”` : ''} · Cập nhật{' '}
                            {formatMediumDateTime(board.updatedAt)}
                          </span>
                        </span>

                        <span className="flex items-center gap-2 sm:gap-3">
                          <span
                            className={`hidden rounded-[5px] border px-2 py-0.5 text-[11.5px] font-semibold sm:inline-block ${
                              board.viewerRole === 'owner'
                                ? 'border-line bg-surface-2 text-ink-2'
                                : 'border-keep/25 bg-keep/10 text-keep'
                            }`}
                          >
                            {board.viewerRole === 'owner' ? 'Chủ board' : 'Thành viên'}
                          </span>
                          <IconArrowRight className="size-4 text-ink-3 transition-colors group-hover:text-ink" />
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : boards ? (
              <EmptyState
                className="mt-3"
                illustration={<EmptyBoardsIllustration />}
                illustrationClassName="mx-auto w-full max-w-[220px]"
                title="Chưa có board nào — buổi retro đầu tiên đang chờ bạn."
                description="Đặt tên buổi retro ở khung giấy vàng bên cạnh. NexTask tạo sẵn bảng trắng, 5 cột Kanban và chế độ bỏ phiếu để cả nhóm bắt đầu ngay."
                action={
                  <a href="#board-name" className="btn btn-primary">
                    <IconPlus className="size-4" />
                    Đặt tên board đầu tiên
                  </a>
                }
              />
            ) : null}
          </section>
        </div>
      </div>
      <OnboardingStart />
    </main>
  );
}
