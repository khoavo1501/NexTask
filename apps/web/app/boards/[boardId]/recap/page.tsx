import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { RecapView } from '../../../../features/recap/recap-view';
import { ServerApiError, fetchRecapServer, type RecapServerData } from '../../../../lib/server-api';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Tổng kết buổi retro',
  robots: { index: false, follow: false },
};

export default async function BoardRecapPage({ params }: { params: Promise<{ boardId: string }> }) {
  const { boardId } = await params;
  const cookieStore = await cookies();
  const cookieHeader = cookieStore
    .getAll()
    .map(({ name, value }) => `${name}=${value}`)
    .join('; ');
  const loginPath = `/login?next=${encodeURIComponent(`/boards/${boardId}/recap`)}`;

  if (!cookieHeader) {
    redirect(loginPath);
  }

  let initialData: RecapServerData | null = null;
  let initialError: { status: number | null; message: string } | null = null;
  try {
    initialData = await fetchRecapServer(boardId, cookieHeader);
  } catch (caught) {
    if (caught instanceof ServerApiError) {
      if (caught.status === 401) {
        redirect(loginPath);
      }
      initialError = { status: caught.status, message: caught.message };
    } else {
      initialError = {
        status: null,
        message: 'Không tải được dữ liệu tổng kết. Kiểm tra kết nối mạng rồi thử lại.',
      };
    }
  }

  return (
    <RecapView
      boardId={boardId}
      initialData={initialData}
      initialError={initialError}
      initialGeneratedAt={initialData ? new Date().toISOString() : null}
    />
  );
}
