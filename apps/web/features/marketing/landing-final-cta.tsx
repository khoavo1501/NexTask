import Link from 'next/link';
import { IconArrowRight } from '../../components/icons';

export function FinalCta() {
  return (
    <section id="final-cta" aria-labelledby="final-cta-title" className="scroll-mt-20 bg-board">
      <div className="mx-auto max-w-[1160px] px-5 pb-16 pt-4 sm:px-8 sm:pb-20 sm:pt-6">
        <div className="rounded-[24px] border border-line bg-surface px-6 py-10 sm:px-10 sm:py-12 lg:px-14">
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] lg:gap-12">
            <div className="max-w-[560px]">
              <h2
                id="final-cta-title"
                className="font-display text-[30px] font-semibold leading-[1.08] tracking-[-0.02em] text-ink sm:text-[40px]"
              >
                Buổi retro tiếp theo bắt đầu từ một tờ note.
              </h2>
              <p className="mt-4 max-w-[44ch] text-[15.5px] leading-relaxed text-ink-2">
                Tạo board, viết ý tưởng đầu tiên và mời cả nhóm vào cùng lúc.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <Link
                  href="/register"
                  className="btn btn-lg w-full border-note-line bg-note text-note-ink shadow-[3px_3px_0_rgba(16,28,36,0.16)] hover:bg-note-paper hover:text-note-ink sm:w-auto"
                >
                  Tạo board miễn phí
                  <IconArrowRight className="size-4" />
                </Link>
                <Link href="/demo" className="btn btn-secondary btn-lg w-full sm:w-auto">
                  Xem demo
                </Link>
              </div>
            </div>

            <div
              aria-hidden="true"
              className="relative mx-auto h-[180px] w-full max-w-[320px] select-none sm:h-[200px] sm:max-w-[360px]"
            >
              <div className="absolute right-3 top-3 w-[150px] rotate-[3deg] rounded-[10px] border border-line bg-surface-2 p-3 shadow-[var(--shadow-paper)]">
                <span className="block font-display text-[12px] font-semibold text-ink-2">
                  Cần làm
                </span>
                <span className="mt-2 block rounded-[6px] border border-line bg-surface px-2.5 py-2">
                  <span className="block text-[9.5px] font-bold text-high">Cao</span>
                  <span className="mt-0.5 block text-[12px] font-semibold leading-tight text-ink">
                    Chuẩn bị agenda
                  </span>
                </span>
                <span className="mt-1.5 block h-7 rounded-[6px] border border-dashed border-line-strong" />
              </div>

              <div className="note-paper absolute bottom-2 left-1 w-[168px] -rotate-2 rounded-[8px] px-4 py-3.5 shadow-[3px_5px_0_rgba(16,28,36,0.16),0_16px_28px_-16px_rgba(16,28,36,0.45)]">
                <span className="block font-hand text-[21px] leading-[1.05] text-note-ink">
                  Bắt đầu thôi!
                </span>
                <span className="mt-2.5 flex items-center gap-1.5">
                  {[0, 1, 2].map((dot) => (
                    <span key={dot} className="size-2 rounded-full bg-[#b93131]" />
                  ))}
                  <span className="ml-1 text-[11px] font-semibold leading-none text-note-ink-soft">
                    3 phiếu
                  </span>
                </span>
              </div>

              <span className="absolute bottom-8 right-8 inline-flex items-start">
                <svg viewBox="0 0 14 20" className="h-5 w-auto text-[#1f5fbf]">
                  <path
                    d="M1.5 1.5 L1.5 15.6 L5.2 12.4 L7.9 18.6 L10.2 17.5 L7.5 11.4 L12.4 10.9 Z"
                    fill="currentColor"
                    stroke="#ffffff"
                    strokeWidth="1.3"
                    strokeLinejoin="round"
                    paintOrder="stroke"
                  />
                </svg>
                <span className="ml-0.5 mt-3 rounded-[5px] rounded-tl-none bg-[#1f5fbf] px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                  An
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
