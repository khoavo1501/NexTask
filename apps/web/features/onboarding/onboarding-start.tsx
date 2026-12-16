'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { IconUserPlus } from '../../components/icons';
import { FormError, Modal } from '../../components/ui/modal';
import { ApiClientError, createBoard } from '../../lib/api';
import { clearOnboarding, getOnboardingState, setOnboardingBoard } from './onboarding-storage';

const STEPS = [
  { number: 1, title: 'Đặt tên board', hint: 'Đặt tên buổi retro để cả nhóm biết đang ở đâu.' },
  { number: 2, title: 'Thêm note đầu tiên', hint: 'Viết ý tưởng đầu tiên lên bảng trắng.' },
  { number: 3, title: 'Mời đồng đội', hint: 'Tạo link mời để cả nhóm cùng vào bảng.' },
] as const;

export function OnboardingStart() {
  const router = useRouter();
  const [visible, setVisible] = useState(false);
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (getOnboardingState() === 'start') setVisible(true);
  }, []);

  if (!visible) return null;

  function skip() {
    clearOnboarding();
    setVisible(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (name.trim().length === 0) {
      setError('Đặt tên cho board trước khi tạo — ví dụ “Retro Sprint 12”.');
      return;
    }
    setError(null);
    setPending(true);

    try {
      const board = await createBoard({ name: name.trim() });
      setOnboardingBoard(board._id);
      router.push(`/boards/${board._id}`);
      router.refresh();
    } catch (caught) {
      if (caught instanceof ApiClientError && caught.code === 'VALIDATION_ERROR') {
        setError('Tên board cần từ 1 đến 80 ký tự. Rút gọn tên rồi thử lại.');
      } else {
        setError(
          caught instanceof ApiClientError
            ? caught.message
            : 'Không tạo được board. Kiểm tra kết nối mạng rồi thử lại.',
        );
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <Modal labelledBy="onboarding-start-title" onClose={skip} closeDisabled={pending} size="lg">
      <form onSubmit={handleSubmit} noValidate>
        <div className="px-5 pt-5 sm:px-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h2
                id="onboarding-start-title"
                className="font-display text-[22px] font-semibold leading-[1.15] tracking-[-0.015em] text-ink"
              >
                Bắt đầu buổi retro đầu tiên
              </h2>
              <p className="mt-1.5 max-w-[46ch] text-[13px] leading-relaxed text-ink-2">
                Ba bước ngắn để cả nhóm cùng vào bảng. Bạn có thể bỏ qua bất cứ lúc nào.
              </p>
            </div>
            <button
              type="button"
              onClick={skip}
              disabled={pending}
              className="btn btn-ghost btn-sm -mr-2 shrink-0"
            >
              Bỏ qua
            </button>
          </div>

          <ol aria-label="Các bước bắt đầu" className="mt-4 space-y-1.5">
            {STEPS.map((step) => {
              const active = step.number === 1;
              return (
                <li
                  key={step.number}
                  aria-current={active ? 'step' : undefined}
                  className={`flex items-start gap-2.5 rounded-[8px] border px-2.5 py-2 ${
                    active
                      ? 'border-line-strong bg-surface-2'
                      : 'border-line border-dashed bg-surface/60'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`grid size-6 shrink-0 place-items-center rounded-full text-[11px] font-semibold tabular-nums ${
                      active ? 'bg-ink text-board' : 'border border-line text-ink-3'
                    }`}
                  >
                    {step.number}
                  </span>
                  <span className="min-w-0">
                    <span
                      className={`block text-[13px] font-semibold ${
                        active ? 'text-ink' : 'text-ink-2'
                      }`}
                    >
                      {step.title}
                      {active ? (
                        <span className="ml-1.5 rounded-[4px] border border-line bg-surface px-1.5 py-0.5 text-[10.5px] font-semibold text-ink-2">
                          Bước hiện tại
                        </span>
                      ) : null}
                    </span>
                    <span className="mt-0.5 block text-[12px] leading-snug text-ink-3">
                      {step.hint}
                    </span>
                  </span>
                </li>
              );
            })}
          </ol>

          <div className="note-paper mt-4 rounded-[10px] p-4 shadow-[2px_3px_0_rgba(16,28,36,0.12)]">
            <label
              htmlFor="onboarding-board-name"
              className="block font-display text-[16px] font-semibold leading-tight tracking-[-0.01em] text-note-ink"
            >
              Đặt tên board
            </label>
            <input
              id="onboarding-board-name"
              data-autofocus
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={80}
              autoComplete="off"
              placeholder="Ví dụ: Retro Sprint 12"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? 'onboarding-board-name-error' : undefined}
              className="mt-2.5 w-full rounded-none border-0 border-b-2 border-note-ink/25 bg-transparent px-0.5 py-1 font-hand text-[21px] leading-snug text-note-ink outline-none transition-colors placeholder:text-note-ink-soft/75 focus:border-note-ink focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#16242d]"
            />
            <button
              type="submit"
              disabled={pending || name.trim().length === 0}
              className="mt-3.5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-[8px] bg-[#16242d] px-4 text-[13.5px] font-semibold text-[#f7f8f5] transition-colors hover:bg-[#24353f] disabled:opacity-45"
            >
              {pending ? 'Đang tạo board…' : 'Tạo board và tiếp tục'}
            </button>
            {error ? (
              <div id="onboarding-board-name-error">
                <FormError>{error}</FormError>
              </div>
            ) : (
              <p className="mt-2 text-[12px] leading-snug text-note-ink-soft">
                Bước 2 và 3 sẽ hiện ngay trên board vừa tạo.
              </p>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line px-5 py-3.5 sm:px-6">
          <span className="inline-flex items-center gap-1.5 text-[12px] text-ink-3">
            <IconUserPlus className="size-3.5" />
            Bước cuối: mời đồng đội bằng link
          </span>
          <span className="text-[12px] tabular-nums text-ink-3">1 / 3</span>
        </div>
      </form>
    </Modal>
  );
}
