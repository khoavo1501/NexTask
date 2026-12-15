'use client';

import type { BoardDto } from '@nextask/contracts';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { BrandMark } from '../../components/brand-mark';
import { IconAlert, IconArrowLeft, IconCheck, IconUserPlus } from '../../components/icons';
import { ThemeToggle } from '../../components/theme-toggle';
import { ApiClientError, acceptInvitation, getMe } from '../../lib/api';

interface AcceptInvitationProps {
  token: string;
}

type AuthState = 'loading' | 'signed-out' | 'signed-in';

export function AcceptInvitation({ token }: AcceptInvitationProps) {
  const [authState, setAuthState] = useState<AuthState>('loading');
  const [board, setBoard] = useState<BoardDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let active = true;
    getMe()
      .then(() => {
        if (active) setAuthState('signed-in');
      })
      .catch((caught: unknown) => {
        if (!active) return;
        if (caught instanceof ApiClientError && caught.status === 401) {
          setAuthState('signed-out');
          return;
        }
        setError(
          'Không kiểm tra được phiên đăng nhập. Tải lại trang để thử lại, hoặc đăng nhập nếu phiên đã hết hạn.',
        );
        setAuthState('signed-out');
      });
    return () => {
      active = false;
    };
  }, []);

  async function accept() {
    setPending(true);
    setError(null);
    try {
      setBoard(await acceptInvitation(token));
    } catch (caught) {
      if (caught instanceof ApiClientError && caught.status === 401) {
        setAuthState('signed-out');
        setError('Phiên đăng nhập đã hết hạn. Đăng nhập lại để nhận lời mời.');
        return;
      }
      setError(
        caught instanceof ApiClientError &&
          (caught.code === 'INVITATION_EXPIRED' ||
            caught.code === 'INVITATION_NOT_FOUND' ||
            caught.code === 'INVITATION_ALREADY_USED')
          ? `${caught.message}. Hãy xin chủ board tạo link mời mới.`
          : caught instanceof ApiClientError
            ? caught.message
            : 'Không nhận được lời mời. Kiểm tra kết nối mạng rồi thử lại.',
      );
    } finally {
      setPending(false);
    }
  }

  const nextQuery = `?next=${encodeURIComponent(`/invitations/${token}`)}`;
  const loginHref = `/login${nextQuery}`;
  const registerHref = `/register${nextQuery}`;

  return (
    <main className="min-h-screen bg-board">
      <div className="mx-auto flex min-h-screen max-w-[880px] flex-col px-5 py-6 sm:px-8 sm:py-8">
        <header className="flex items-center justify-between gap-3">
          <Link href="/" className="inline-flex rounded-[6px]" aria-label="NexTask">
            <BrandMark />
          </Link>
          <ThemeToggle />
        </header>

        <div className="flex flex-1 items-center justify-center py-10">
          <section className="w-full max-w-[520px] overflow-hidden rounded-[14px] border border-line bg-surface shadow-[var(--shadow-paper)]">
            <div className="note-paper flex items-start gap-3 border-0 border-b border-note-line px-6 py-4">
              <span
                aria-hidden="true"
                className="mt-1 block size-5 shrink-0 rounded-[4px] border border-note-ink/25 bg-white/35"
              />
              <div>
                <h1 className="font-display text-[24px] font-semibold leading-tight tracking-[-0.01em] text-note-ink">
                  {board ? 'Bạn đã tham gia board' : 'Lời mời tham gia board'}
                </h1>
                <p className="mt-1 text-[13px] leading-relaxed text-note-ink-soft">
                  {board
                    ? 'Từ giờ bạn có thể viết note, bỏ phiếu và kéo thả task cùng cả nhóm.'
                    : 'Một đồng đội mời bạn vào board làm việc chung trên NexTask.'}
                </p>
              </div>
            </div>

            <div className="px-6 py-6">
              {authState === 'loading' ? (
                <p className="text-[14px] text-ink-2">Đang kiểm tra tài khoản…</p>
              ) : board ? (
                <div>
                  <p className="text-[13px] font-semibold text-ink-3">Board của bạn</p>
                  <p className="mt-1 font-display text-[22px] font-semibold leading-snug text-ink">
                    {board.name}
                  </p>
                  <Link href={`/boards/${board._id}`} className="btn btn-primary btn-lg mt-5">
                    <IconCheck className="size-4" />
                    Vào board
                  </Link>
                </div>
              ) : authState === 'signed-out' ? (
                <div>
                  <p className="text-[14px] leading-relaxed text-ink-2">
                    Đăng nhập bằng tài khoản NexTask để nhận lời mời. Nếu chưa có tài khoản, hãy tạo
                    mới — bạn sẽ được đưa quay lại trang này ngay sau đó.
                  </p>
                  <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                    <Link href={loginHref} className="btn btn-primary btn-lg">
                      Đăng nhập để tiếp tục
                    </Link>
                    <Link href={registerHref} className="btn btn-secondary btn-lg">
                      <IconUserPlus className="size-4" />
                      Tạo tài khoản mới
                    </Link>
                  </div>
                </div>
              ) : (
                <div>
                  <p className="text-[14px] leading-relaxed text-ink-2">
                    Bạn đang đăng nhập. Tham gia để trở thành thành viên của board này — sau đó cả
                    nhóm có thể brainstorm, bỏ phiếu và theo dõi task cùng lúc.
                  </p>
                  <button
                    type="button"
                    onClick={() => void accept()}
                    disabled={pending}
                    className="btn btn-primary btn-lg mt-5"
                  >
                    {pending ? 'Đang tham gia…' : 'Tham gia board'}
                  </button>
                </div>
              )}

              {error ? (
                <p
                  role="alert"
                  className="mt-4 flex items-start gap-2 rounded-[8px] border border-halt/30 bg-halt/10 px-3 py-2.5 text-[13px] font-medium leading-relaxed text-halt"
                >
                  <IconAlert className="mt-0.5 size-4 shrink-0" />
                  <span>{error}</span>
                </p>
              ) : null}

              <p className="mt-6 border-t border-line pt-4">
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-2 underline-offset-4 hover:text-ink hover:underline"
                >
                  <IconArrowLeft className="size-3.5" />
                  Về danh sách board
                </Link>
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
