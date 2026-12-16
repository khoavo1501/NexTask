'use client';

import { useEffect, useState } from 'react';
import { IconCheck, IconNote, IconUserPlus } from '../../components/icons';
import { clearOnboarding, getOnboardingState } from './onboarding-storage';

interface OnboardingBoardGuideProps {
  boardId: string;
  noteCount: number;
  onOpenInvite: () => void;
}

type Phase = 'hidden' | 'note' | 'invite';

/**
 * Hai bước còn lại sau khi tạo board từ hướng dẫn đăng ký:
 * thêm note đầu tiên (tự nhận biết khi board có ghi chú) rồi mời đồng đội.
 * Chỉ là một dải hướng dẫn phía trên workspace, không chặn thao tác.
 */
export function OnboardingBoardGuide({
  boardId,
  noteCount,
  onOpenInvite,
}: OnboardingBoardGuideProps) {
  const [phase, setPhase] = useState<Phase>('hidden');

  useEffect(() => {
    if (getOnboardingState() === `board:${boardId}`) {
      setPhase('note');
    }
  }, [boardId]);

  useEffect(() => {
    if (phase === 'note' && noteCount > 0) setPhase('invite');
  }, [noteCount, phase]);

  if (phase === 'hidden') return null;

  function finish() {
    clearOnboarding();
    setPhase('hidden');
  }

  function openInvite() {
    clearOnboarding();
    setPhase('hidden');
    onOpenInvite();
  }

  const steps = [
    { number: 1, label: 'Đặt tên board', done: true, current: false },
    {
      number: 2,
      label: 'Thêm note đầu tiên',
      done: phase === 'invite',
      current: phase === 'note',
    },
    { number: 3, label: 'Mời đồng đội', done: false, current: phase === 'invite' },
  ];

  return (
    <section
      aria-labelledby="onboarding-guide-title"
      className="shrink-0 border-b border-note-line bg-note-paper px-3 py-2.5 text-note-ink sm:px-4"
    >
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <span
            aria-hidden="true"
            className="grid size-8 shrink-0 place-items-center rounded-[7px] bg-[#16242d] text-[#f7f8f5]"
          >
            {phase === 'note' ? (
              <IconNote className="size-4" />
            ) : (
              <IconUserPlus className="size-4" />
            )}
          </span>
          <div className="min-w-0">
            <p
              id="onboarding-guide-title"
              className="font-display text-[13.5px] font-semibold leading-snug"
            >
              {phase === 'note'
                ? 'Bước 2/3 · Thêm note đầu tiên'
                : 'Bước 3/3 · Mời đồng đội vào board'}
            </p>
            <p className="mt-0.5 max-w-[72ch] text-[12.5px] leading-snug text-note-ink-soft">
              {phase === 'note'
                ? 'Chọn công cụ Ghi chú trên thanh công cụ của bảng trắng rồi bấm vào bảng để viết ý tưởng đầu tiên.'
                : 'Đã có ghi chú đầu tiên. Tạo link mời để cả nhóm cùng viết và bỏ phiếu trên board này.'}
            </p>
            <ol
              aria-label="Tiến độ bắt đầu"
              className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] font-medium"
            >
              {steps.map((step) => (
                <li
                  key={step.number}
                  aria-current={step.current ? 'step' : undefined}
                  className={`inline-flex items-center gap-1 ${
                    step.current
                      ? 'font-semibold text-note-ink'
                      : step.done
                        ? 'text-note-ink'
                        : 'text-note-ink-soft'
                  }`}
                >
                  {step.done ? (
                    <IconCheck className="size-3.5 shrink-0" />
                  ) : (
                    <span
                      aria-hidden="true"
                      className={`grid size-4 shrink-0 place-items-center rounded-full border text-[9.5px] font-semibold tabular-nums ${
                        step.current
                          ? 'border-note-ink bg-note-ink text-note-paper'
                          : 'border-note-ink/45'
                      }`}
                    >
                      {step.number}
                    </span>
                  )}
                  <span>
                    {step.label}
                    {step.done ? <span className="sr-only"> (đã xong)</span> : null}
                    {step.current ? <span className="sr-only"> (bước hiện tại)</span> : null}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2 pl-11 lg:pl-0">
          {phase === 'invite' ? (
            <button
              type="button"
              onClick={openInvite}
              className="inline-flex h-8 items-center gap-1.5 rounded-[7px] bg-[#16242d] px-3 text-[12.5px] font-semibold text-[#f7f8f5] transition-colors hover:bg-[#24353f]"
            >
              <IconUserPlus className="size-3.5" />
              Mời đồng đội
            </button>
          ) : null}
          <button
            type="button"
            onClick={finish}
            className="inline-flex h-8 items-center rounded-[7px] border border-note-ink/25 bg-note-soft px-2.5 text-[12.5px] font-semibold text-note-ink transition-colors hover:bg-note"
          >
            {phase === 'invite' ? 'Đã xong' : 'Bỏ qua hướng dẫn'}
          </button>
        </div>
      </div>
    </section>
  );
}
