import type { BoardDto, UserDto } from '@nextask/contracts';
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { OnboardingStart } from '../../features/onboarding/onboarding-start';
import { BoardsExplorer } from '../../features/dashboard/boards-explorer';
import { DashboardHeader } from '../../features/dashboard/dashboard-header';
import { DashboardIntro } from '../../features/dashboard/dashboard-intro';
import { DashboardSide } from '../../features/dashboard/dashboard-side';
import {
  buildFallbackDashboard,
  loadDashboardData,
  previewMyTasks,
} from '../../features/dashboard/dashboard-data';
import { RefreshButton } from '../../features/dashboard/refresh-button';
import type { DashboardData } from '../../features/dashboard/types';
import { ServerApiError, fetchBoardsServer, fetchMeServer } from '../../lib/server-api';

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

  const initialView = cookieStore.get('nextask-boards-view')?.value === 'list' ? 'list' : 'grid';

  let boards: BoardDto[] | null = null;
  let error: string | null = null;

  try {
    boards = await fetchBoardsServer(cookieHeader);
  } catch (caught) {
    if (caught instanceof ServerApiError && caught.status === 401) {
      redirect('/login');
    }
    error = 'Không tải được danh sách board từ máy chủ. Kiểm tra API đang chạy rồi thử lại.';
  }

  let user: UserDto | null = null;
  try {
    user = await fetchMeServer(cookieHeader);
  } catch (caught) {
    if (caught instanceof ServerApiError && caught.status === 401) {
      redirect('/login');
    }
    // Không lấy được hồ sơ: vẫn hiện board với thông tin cơ bản.
  }

  let data: DashboardData | null = null;
  if (boards) {
    if (user) {
      try {
        data = await loadDashboardData(cookieHeader, user, boards);
      } catch {
        // Lỗi bất ngờ khi gom dữ liệu: vẫn hiện board với phần thông tin cơ bản.
        data = buildFallbackDashboard(boards);
      }
    } else {
      data = buildFallbackDashboard(boards);
    }
  }

  const hasBoards = Boolean(data && data.boards.length > 0);

  return (
    <main className="min-h-screen bg-board">
      <DashboardHeader user={user} boards={data?.boards ?? []} tasks={data?.myTasks ?? []} />

      <div className="mx-auto w-full max-w-[1280px] px-4 pb-12 pt-6 sm:px-6 sm:pt-8 lg:px-8">
        <DashboardIntro
          userName={user?.name ?? null}
          stats={data?.stats ?? null}
          tasksReady={data?.tasksReady ?? false}
        />

        <div className="mt-6 grid gap-5 sm:mt-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,320px)] lg:items-start lg:gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,340px)]">
          {error ? (
            <section aria-labelledby="board-list-title" className="order-1 min-w-0">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <h2
                  id="board-list-title"
                  className="font-display text-[20px] font-semibold tracking-[-0.01em] text-ink sm:text-[22px]"
                >
                  Tiếp tục làm việc
                </h2>
              </div>
              <div
                role="alert"
                className="mt-3 rounded-[10px] border border-halt/30 bg-halt/10 p-4 text-[13.5px] leading-relaxed text-halt"
              >
                <p className="font-medium">{error}</p>
                <div className="mt-3">
                  <RefreshButton />
                </div>
              </div>
            </section>
          ) : data ? (
            <BoardsExplorer boards={data.boards} initialView={initialView} />
          ) : null}

          <aside
            aria-label="Tạo board và hoạt động của bạn"
            className="scroll-slim order-2 min-w-0 lg:sticky lg:top-[72px] lg:-mr-2 lg:max-h-[calc(100dvh-80px)] lg:self-start lg:overflow-y-auto lg:pb-2 lg:pl-0 lg:pr-2 lg:pt-3"
          >
            <DashboardSide
              myTasks={data ? previewMyTasks(data.myTasks) : []}
              myTasksReady={data?.tasksReady ?? false}
              activities={data?.activities ?? []}
              activitiesReady={data?.activitiesReady ?? false}
              hasBoards={hasBoards}
            />
          </aside>
        </div>
      </div>

      <OnboardingStart />
    </main>
  );
}
