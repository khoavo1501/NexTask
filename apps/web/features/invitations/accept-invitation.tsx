'use client';

import type { BoardDto, BoardMemberDetailDto } from '@nextask/contracts';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { BrandMark } from '../../components/brand-mark';
import {
  IconAlert,
  IconArrowLeft,
  IconCheck,
  IconRefresh,
  IconUserPlus,
  IconUsers,
} from '../../components/icons';
import { ThemeToggle } from '../../components/theme-toggle';
import { ApiClientError, acceptInvitation, getBoardMembers, getMe } from '../../lib/api';

interface AcceptInvitationProps {
  token: string;
}

type SessionState = 'checking' | 'ready' | 'redirecting' | 'error';

const INVALID_INVITATION_CODES = new Set([
  'INVITATION_INVALID',
  'INVITATION_EXPIRED',
  'INVITATION_NOT_FOUND',
  'INVITATION_ALREADY_USED',
]);

const INVITATION_BENEFITS = [
  'Viết ý tưởng lên bảng trắng',
  'Bỏ phiếu bằng chấm',
  'Chuyển note thành task Kanban',
];

function memberInitial(name: string): string {
  const trimmed = name.trim();
  return trimmed ? trimmed.charAt(0).toUpperCase() : '?';
}

export function AcceptInvitation({ token }: AcceptInvitationProps) {
  const router = useRouter();
  const [sessionState, setSessionState] = useState<SessionState>('checking');
  const [sessionError, setSessionError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [board, setBoard] = useState<BoardDto | null>(null);
  const [members, setMembers] = useState<BoardMemberDetailDto[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [invalidLink, setInvalidLink] = useState(false);
  const [pending, setPending] = useState(false);

  const nextPath = `/invite/${encodeURIComponent(token)}`;
  const loginHref = `/login?next=${encodeURIComponent(nextPath)}`;
  const registerHref = `/register?next=${encodeURIComponent(nextPath)}`;

  const redirectToLogin = useCallback(() => {
    setSessionState('redirecting');
    router.replace(loginHref);
  }, [loginHref, router]);

  useEffect(() => {
    let active = true;
    getMe()
      .then(() => {
        if (active) setSessionState('ready');
      })
      .catch((caught: unknown) => {
        if (!active) return;
        if (caught instanceof ApiClientError && caught.status === 401) {
          redirectToLogin();
          return;
        }
        setSessionError('Không kiểm tra được phiên đăng nhập. Kiểm tra kết nối rồi thử lại.');
        setSessionState('error');
      });
    return () => {
      active = false;
    };
  }, [redirectToLogin, retryCount]);

  function retrySession() {
    setSessionError(null);
    setSessionState('checking');
    setRetryCount((count) => count + 1);
  }

  async function accept() {
    setPending(true);
    setError(null);
    try {
      const joined = await acceptInvitation(token);
      setBoard(joined);
      try {
        setMembers(await getBoardMembers(joined._id));
      } catch {
        setMembers(null);
      }
    } catch (caught) {
      if (caught instanceof ApiClientError) {
        if (caught.status === 401) {
          redirectToLogin();
          return;
        }
        if (caught.code === 'INVITATION_EMAIL_MISMATCH') {
          setError(
            'Lời mời này dành cho một tài khoản khác. Đăng nhập bằng email được mời hoặc xin chủ board tạo link mời mới.',
          );
          return;
        }
        if (INVALID_INVITATION_CODES.has(caught.code)) {
          setInvalidLink(true);
          return;
        }
        setError(`${caught.message} Thử lại sau ít phút.`);
        return;
      }
      setError('Không nhận được lời mời. Kiểm tra kết nối mạng rồi thử lại.');
    } finally {
      setPending(false);
    }
  }

  const owner = members?.find((member) => member.role === 'owner') ?? null;
  const visibleMembers = members?.slice(0, 6) ?? [];
  const extraMembers = members ? Math.max(0, members.length - visibleMembers.length) : 0;

  const noteTitle = board
    ? 'Chào mừng bạn vào board!'
    : invalidLink
      ? 'Link mời này không còn dùng được.'
      : 'Một đồng đội mời bạn vào board.';
  const noteSubtitle = board
    ? 'Từ giờ bạn có thể cùng cả nhóm viết note, bỏ phiếu và chuyển ý tưởng thành task.'
    : invalidLink
      ? 'Mỗi link mời chỉ dùng được một lần. Hãy xin chủ board tạo link mời mới để tiếp tục.'
      : 'Một chỗ cho cả nhóm retro, chốt việc và theo dõi tiến độ — không cần đổi công cụ.';

  const showHomeLink = !board && !invalidLink;

  return (
    <main className="min-h-screen bg-board">
      <div className="mx-auto flex min-h-screen max-w-[920px] flex-col px-5 py-6 sm:px-8 sm:py-8">
        <header className="flex items-center justify-between gap-3">
          <Link href="/" className="inline-flex rounded-[6px]" aria-label="NexTask">
            <BrandMark />
          </Link>
          <ThemeToggle />
        </header>

        <div className="flex flex-1 items-center justify-center py-8 sm:py-10">
          <section className="w-full max-w-[760px] overflow-hidden rounded-[16px] border border-line bg-surface shadow-[var(--shadow-float)]">
            <div className="grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
              <aside className="note-paper relative flex flex-col justify-between gap-6 border-0 border-b border-note-line p-6 sm:p-7 lg:border-b-0 lg:border-r">
                <div>
                  <span
                    aria-hidden="true"
                    className="block size-5 rounded-[4px] border border-note-ink/25 bg-white/35"
                  />
                  <p className="mt-5 font-hand text-[26px] leading-[1.15] text-note-ink sm:text-[30px]">
                    {noteTitle}
                  </p>
                  <p className="mt-3 max-w-[34ch] text-[13.5px] leading-relaxed text-note-ink-soft">
                    {noteSubtitle}
                  </p>
                </div>

                <ul className="space-y-2.5 text-[13px] font-semibold text-note-ink">
                  {INVITATION_BENEFITS.map((benefit) => (
                    <li key={benefit} className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="size-1.5 shrink-0 rounded-full bg-note-ink/60"
                      />
                      {benefit}
                    </li>
                  ))}
                </ul>
              </aside>

              <div className="flex flex-col justify-center p-6 sm:p-8">
                {sessionState === 'checking' ? (
                  <div>
                    <h1 className="font-display text-[26px] font-semibold leading-tight tracking-[-0.015em] text-ink sm:text-[28px]">
                      Lời mời tham gia board
                    </h1>
                    <p
                      role="status"
                      aria-live="polite"
                      className="mt-3 text-[14px] leading-relaxed text-ink-2"
                    >
                      Đang kiểm tra tài khoản…
                    </p>
                  </div>
                ) : sessionState === 'redirecting' ? (
                  <div>
                    <h1 className="font-display text-[26px] font-semibold leading-tight tracking-[-0.015em] text-ink sm:text-[28px]">
                      Cần đăng nhập để nhận lời mời
                    </h1>
                    <p className="mt-2 text-[14px] leading-relaxed text-ink-2">
                      Đang chuyển bạn đến trang đăng nhập. Sau khi đăng nhập hoặc tạo tài khoản, bạn
                      sẽ quay lại đúng link mời này.
                    </p>
                    <div className="mt-5 flex flex-col gap-2">
                      <Link href={loginHref} className="btn btn-primary btn-lg w-full">
                        Đăng nhập để tiếp tục
                      </Link>
                      <Link href={registerHref} className="btn btn-secondary btn-lg w-full">
                        <IconUserPlus className="size-4" />
                        Tạo tài khoản mới
                      </Link>
                    </div>
                  </div>
                ) : sessionState === 'error' ? (
                  <div>
                    <span className="inline-grid size-10 place-items-center rounded-full border border-halt/30 bg-halt/10 text-halt">
                      <IconAlert className="size-5" />
                    </span>
                    <h1 className="mt-4 font-display text-[26px] font-semibold leading-tight tracking-[-0.015em] text-ink sm:text-[28px]">
                      Chưa kiểm tra được tài khoản
                    </h1>
                    <p role="alert" className="mt-2 text-[14px] leading-relaxed text-ink-2">
                      {sessionError}
                    </p>
                    <button
                      type="button"
                      onClick={retrySession}
                      className="btn btn-primary btn-lg mt-5 w-full"
                    >
                      <IconRefresh className="size-4" />
                      Thử lại
                    </button>
                  </div>
                ) : invalidLink ? (
                  <div>
                    <span className="inline-grid size-10 place-items-center rounded-full border border-halt/30 bg-halt/10 text-halt">
                      <IconAlert className="size-5" />
                    </span>
                    <h1 className="mt-4 font-display text-[26px] font-semibold leading-tight tracking-[-0.015em] text-ink sm:text-[28px]">
                      Link mời không hợp lệ hoặc đã hết hạn
                    </h1>
                    <p className="mt-2 text-[14px] leading-relaxed text-ink-2">
                      Link này không còn dùng được — có thể lời mời đã hết hạn, đã được sử dụng,
                      hoặc đường dẫn bị cắt khi gửi. Hãy xin chủ board tạo link mời mới.
                    </p>
                    <Link href="/" className="btn btn-primary btn-lg mt-5 w-full">
                      <IconArrowLeft className="size-4" />
                      Về trang chủ
                    </Link>
                  </div>
                ) : board ? (
                  <div>
                    <span className="inline-flex items-center gap-2 text-go">
                      <span className="grid size-8 place-items-center rounded-full border border-go/30 bg-go/10">
                        <IconCheck className="size-4" />
                      </span>
                      <span className="text-[13px] font-semibold">Đã tham gia</span>
                    </span>
                    <h1 className="mt-3 font-display text-[26px] font-semibold leading-tight tracking-[-0.015em] text-ink sm:text-[28px]">
                      Bạn đã tham gia board
                    </h1>
                    <p className="mt-4 text-[12.5px] font-semibold text-ink-3">Board của bạn</p>
                    <p className="mt-0.5 break-words font-display text-[22px] font-semibold leading-snug text-ink">
                      {board.name}
                    </p>

                    {members && members.length > 0 ? (
                      <div className="mt-5">
                        <div className="flex items-center gap-3">
                          <ul
                            aria-label="Thành viên trong board"
                            className="flex flex-wrap -space-x-1.5"
                          >
                            {visibleMembers.map((member, index) => (
                              <li
                                key={member.userId}
                                className="relative"
                                title={`${member.name}${member.role === 'owner' ? ' (chủ board)' : ''}`}
                              >
                                <span
                                  aria-hidden="true"
                                  className={`grid size-8 place-items-center rounded-[6px] border border-note-line bg-note-paper font-hand text-[15px] leading-none text-note-ink shadow-[1px_2px_0_rgba(16,28,36,0.12)] ${
                                    index % 2 === 0 ? '-rotate-2' : 'rotate-1'
                                  }`}
                                >
                                  {memberInitial(member.name)}
                                </span>
                                <span className="sr-only">
                                  {member.name}
                                  {member.role === 'owner' ? ', chủ board' : ''}
                                </span>
                              </li>
                            ))}
                            {extraMembers > 0 ? (
                              <li className="relative">
                                <span className="grid size-8 place-items-center rounded-full border border-line bg-surface-2 text-[11px] font-semibold tabular-nums text-ink-2">
                                  +{extraMembers}
                                </span>
                                <span className="sr-only">{extraMembers} thành viên khác</span>
                              </li>
                            ) : null}
                          </ul>
                          <p className="text-[13px] text-ink-2">{members.length} thành viên</p>
                        </div>
                        {owner ? (
                          <p className="mt-2 text-[13px] text-ink-2">
                            Chủ board: <span className="font-semibold text-ink">{owner.name}</span>
                          </p>
                        ) : null}
                      </div>
                    ) : (
                      <p className="mt-4 text-[13px] text-ink-2">
                        Board hiện có {board.members.length} thành viên.
                      </p>
                    )}

                    <Link
                      href={`/boards/${board._id}`}
                      className="btn btn-primary btn-lg mt-6 w-full"
                    >
                      <IconCheck className="size-4" />
                      Vào board
                    </Link>
                    <p className="mt-4 border-t border-line pt-4">
                      <Link
                        href="/"
                        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-2 underline-offset-4 hover:text-ink hover:underline"
                      >
                        <IconArrowLeft className="size-3.5" />
                        Về danh sách board
                      </Link>
                    </p>
                  </div>
                ) : (
                  <div>
                    <h1 className="font-display text-[26px] font-semibold leading-tight tracking-[-0.015em] text-ink sm:text-[28px]">
                      Lời mời tham gia board
                    </h1>
                    <p className="mt-1.5 text-[14px] leading-relaxed text-ink-2">
                      Bạn đang đăng nhập. Bấm “Tham gia board” để trở thành thành viên và bắt đầu
                      làm việc cùng nhóm.
                    </p>

                    <div className="mt-5 rounded-[10px] border border-line bg-surface-2 p-4">
                      <div className="flex items-start gap-3">
                        <span className="grid size-9 shrink-0 place-items-center rounded-[8px] border border-line bg-surface text-ink-2">
                          <IconUsers className="size-4" />
                        </span>
                        <div>
                          <p className="text-[12.5px] font-semibold text-ink-3">Vai trò của bạn</p>
                          <p className="mt-0.5 font-display text-[19px] font-semibold leading-snug text-ink">
                            Thành viên{' '}
                            <span className="font-sans text-[13px] font-medium text-ink-2">
                              (Member)
                            </span>
                          </p>
                          <p className="mt-1 text-[13px] leading-relaxed text-ink-2">
                            Viết note, bỏ phiếu bằng chấm, kéo thả task và theo dõi tiến độ cùng cả
                            nhóm.
                          </p>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => void accept()}
                      disabled={pending}
                      aria-busy={pending}
                      className="btn btn-primary btn-lg mt-5 w-full"
                    >
                      <IconUserPlus className="size-4" />
                      {pending ? 'Đang tham gia…' : 'Tham gia board'}
                    </button>
                    <p className="mt-2 text-center text-[12px] text-ink-3">
                      Link mời chỉ dùng được một lần.
                    </p>

                    {error ? (
                      <p
                        role="alert"
                        className="mt-4 flex items-start gap-2 rounded-[8px] border border-halt/30 bg-halt/10 px-3 py-2.5 text-[13px] font-medium leading-relaxed text-halt"
                      >
                        <IconAlert className="mt-0.5 size-4 shrink-0" />
                        <span>{error}</span>
                      </p>
                    ) : null}
                  </div>
                )}

                {showHomeLink ? (
                  <p className="mt-6 border-t border-line pt-4">
                    <Link
                      href="/"
                      className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-2 underline-offset-4 hover:text-ink hover:underline"
                    >
                      <IconArrowLeft className="size-3.5" />
                      Về trang chủ
                    </Link>
                  </p>
                ) : null}
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
