'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { markOnboardingStart } from '../features/onboarding/onboarding-storage';
import { ApiClientError, login, register } from '../lib/api';
import { BrandMark } from './brand-mark';
import { IconAlert } from './icons';
import { PromoteDemo } from './promote-demo';
import { ThemeToggle } from './theme-toggle';

interface AuthFormProps {
  mode: 'login' | 'register';
}

function safeNextPath(value: string | null): string {
  if (value && value.startsWith('/') && !value.startsWith('//')) {
    return value;
  }
  return '/';
}

function authErrorMessage(caught: unknown, isRegister: boolean): string {
  if (caught instanceof ApiClientError) {
    if (caught.code === 'INVALID_CREDENTIALS') {
      return 'Email hoặc mật khẩu chưa đúng. Kiểm tra lại rồi thử lại.';
    }
    if (caught.code === 'EMAIL_IN_USE') {
      return 'Email này đã có tài khoản. Hãy đăng nhập hoặc dùng email khác.';
    }
    if (caught.code === 'RATE_LIMITED') {
      return 'Bạn thử quá nhanh. Đợi một phút rồi thử lại.';
    }
    if (caught.code === 'UNKNOWN_ERROR' || caught.code === 'INVALID_RESPONSE') {
      return 'Máy chủ trả lỗi không xác định. Đợi một chút rồi thử lại.';
    }
    return caught.message;
  }
  return isRegister
    ? 'Không tạo được tài khoản. Kiểm tra kết nối mạng rồi thử lại.'
    : 'Không đăng nhập được. Kiểm tra kết nối mạng rồi thử lại.';
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [nextParam, setNextParam] = useState('');
  const isRegister = mode === 'register';

  useEffect(() => {
    setNextParam(new URLSearchParams(window.location.search).get('next') ?? '');
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (isRegister && name.trim().length === 0) {
      setError('Nhập tên của bạn để đồng đội nhận ra bạn trên board.');
      return;
    }
    if (email.trim().length === 0 || !email.includes('@')) {
      setError('Email chưa đúng định dạng. Ví dụ: ten@congty.com.');
      return;
    }
    if (isRegister && password.length < 12) {
      setError('Mật khẩu cần ít nhất 12 ký tự. Thêm vài ký tự nữa rồi tạo tài khoản.');
      return;
    }
    if (!isRegister && password.length === 0) {
      setError('Nhập mật khẩu của bạn để đăng nhập.');
      return;
    }

    setPending(true);

    try {
      const next = safeNextPath(new URLSearchParams(window.location.search).get('next'));
      if (isRegister) {
        await register({ name: name.trim(), email: email.trim(), password });
        // Chỉ gắn hướng dẫn bắt đầu khi đăng ký xong vào thẳng danh sách board.
        if (next === '/') markOnboardingStart();
      } else {
        await login({ email: email.trim(), password });
      }
      router.push(next);
      router.refresh();
    } catch (caught) {
      setError(authErrorMessage(caught, isRegister));
    } finally {
      setPending(false);
    }
  }

  const switchHref = `${isRegister ? '/login' : '/register'}${
    nextParam ? `?next=${encodeURIComponent(nextParam)}` : ''
  }`;

  return (
    <main className="min-h-screen bg-board">
      <div className="mx-auto grid min-h-screen max-w-[1120px] lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)]">
        <section
          aria-label="Bản xem trước thao tác chuyển ghi chú thành task"
          className="flex flex-col px-5 pt-5 sm:px-8 sm:pt-7 lg:py-8 lg:pr-10"
        >
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex rounded-[6px]"
              aria-label="NexTask — về trang chủ"
            >
              <BrandMark />
            </Link>
            <div className="lg:hidden">
              <ThemeToggle />
            </div>
          </div>

          <div className="mt-8 lg:my-auto lg:py-8">
            <h2 className="max-w-[19ch] font-display text-[28px] font-semibold leading-[1.12] tracking-[-0.015em] text-ink sm:text-[36px]">
              Từ giấy note đến việc cần làm.
            </h2>
            <p className="mt-3 max-w-[48ch] text-[14.5px] leading-relaxed text-ink-2">
              Một board cho cả buổi retro: viết ý tưởng lên bảng trắng, bỏ phiếu bằng chấm, rồi
              chuyển thẳng note thành thẻ Kanban — không phải đổi công cụ.
            </p>
            <div className="mt-6 max-w-[520px]">
              <PromoteDemo />
            </div>
          </div>

          <p className="hidden pb-1 text-[12px] text-ink-3 lg:block">
            Bảng trắng · Bỏ phiếu bằng chấm · Kanban · Đồng bộ realtime
          </p>
        </section>

        <section className="flex flex-col border-t border-line bg-surface px-5 py-8 sm:px-8 lg:justify-center lg:border-l lg:border-t-0 lg:px-12">
          <div className="mx-auto w-full max-w-[380px]">
            <div className="hidden justify-end lg:flex">
              <ThemeToggle />
            </div>
            <h1 className="font-display text-[28px] font-semibold leading-tight tracking-[-0.015em] text-ink sm:text-[30px]">
              {isRegister ? 'Tạo tài khoản' : 'Đăng nhập'}
            </h1>
            <p className="mt-1.5 text-[14px] leading-relaxed text-ink-2">
              {isRegister
                ? 'Tạo tài khoản để tạo board, mời đồng đội và bắt đầu buổi retro đầu tiên.'
                : 'Đăng nhập để tiếp tục board của bạn và đồng đội.'}
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              {isRegister ? (
                <div>
                  <label htmlFor="auth-name" className="block text-[13px] font-semibold text-ink">
                    Tên của bạn
                  </label>
                  <input
                    id="auth-name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    required
                    maxLength={80}
                    autoComplete="name"
                    autoFocus
                    placeholder="Ví dụ: Minh Anh"
                    aria-invalid={error ? true : undefined}
                    className="field mt-1.5"
                  />
                </div>
              ) : null}

              <div>
                <label htmlFor="auth-email" className="block text-[13px] font-semibold text-ink">
                  Email
                </label>
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  maxLength={254}
                  autoComplete="email"
                  autoFocus={!isRegister}
                  placeholder="ten@congty.com"
                  aria-invalid={error ? true : undefined}
                  className="field mt-1.5"
                />
              </div>

              <div>
                <label htmlFor="auth-password" className="block text-[13px] font-semibold text-ink">
                  Mật khẩu
                </label>
                <input
                  id="auth-password"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  minLength={isRegister ? 12 : 1}
                  maxLength={128}
                  autoComplete={isRegister ? 'new-password' : 'current-password'}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={isRegister ? 'auth-password-hint' : undefined}
                  className="field mt-1.5"
                />
                {isRegister ? (
                  <p id="auth-password-hint" className="mt-1.5 text-[12px] text-ink-3">
                    Ít nhất 12 ký tự.
                  </p>
                ) : null}
              </div>

              {error ? (
                <p
                  role="alert"
                  className="flex items-start gap-2 rounded-[8px] border border-halt/30 bg-halt/10 px-3 py-2.5 text-[13px] font-medium leading-relaxed text-halt"
                >
                  <IconAlert className="mt-0.5 size-4 shrink-0" />
                  <span>{error}</span>
                </p>
              ) : null}

              <button type="submit" disabled={pending} className="btn btn-primary btn-lg w-full">
                {pending
                  ? isRegister
                    ? 'Đang tạo tài khoản…'
                    : 'Đang đăng nhập…'
                  : isRegister
                    ? 'Tạo tài khoản'
                    : 'Đăng nhập'}
              </button>
            </form>

            <p className="mt-5 text-[13.5px] text-ink-2">
              {isRegister ? 'Đã có tài khoản?' : 'Chưa có tài khoản?'}{' '}
              <Link
                href={switchHref}
                className="font-semibold text-keep underline underline-offset-4 hover:text-ink"
              >
                {isRegister ? 'Đăng nhập' : 'Tạo tài khoản'}
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
