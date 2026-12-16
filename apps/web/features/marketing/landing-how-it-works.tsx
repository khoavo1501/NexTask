import type { ReactNode } from 'react';
import { IconArrowLeft, IconArrowRight, IconNote } from '../../components/icons';

function NoteDots({ count = 3 }: { count?: number }) {
  return (
    <span className="flex items-center gap-1">
      {Array.from({ length: count }, (_, index) => (
        <span key={index} className="size-1.5 rounded-full bg-[#b93131]" />
      ))}
    </span>
  );
}

function BrainstormArt() {
  return (
    <div
      className="relative h-[128px] w-full max-w-[252px] rounded-[10px] border border-[#dbe2dc] bg-[#f5f7f3] p-2.5 text-[#2a3942] shadow-[0_8px_18px_-12px_rgba(16,28,36,0.35)]"
      style={{
        backgroundImage: 'radial-gradient(#c9d3cc 0.9px, transparent 1px)',
        backgroundSize: '12px 12px',
      }}
    >
      <div className="flex flex-wrap items-center gap-1">
        {[
          { name: 'Start', dot: '#17694a' },
          { name: 'Stop', dot: '#b93131' },
          { name: 'Continue', dot: '#1f5fbf' },
        ].map((frame) => (
          <span
            key={frame.name}
            className="inline-flex items-center gap-1 rounded-[4px] border border-[#d5ddd6] bg-white/80 px-1.5 py-0.5 text-[9.5px] font-semibold leading-none"
          >
            <span className="size-1.5 rounded-full" style={{ backgroundColor: frame.dot }} />
            {frame.name}
          </span>
        ))}
      </div>

      <div className="relative mt-2 h-[80px]">
        <span className="absolute right-11 top-0 h-9 w-12 rotate-[3deg] rounded-[4px] border border-[#16242d]/10 bg-[#b8d9f4]" />
        <span className="absolute bottom-0 right-0 h-8 w-11 -rotate-[4deg] rounded-[4px] border border-[#16242d]/10 bg-[#b7dfbf]" />
        <span className="note-paper absolute left-1 top-1.5 w-[92px] -rotate-2 rounded-[5px] px-2 py-1.5 shadow-[2px_3px_0_rgba(16,28,36,0.14)]">
          <span className="block font-hand text-[14px] leading-[1.05] text-note-ink">
            Chốt scope trong ngày
          </span>
          <span className="mt-1 block h-1 w-9 rounded-full bg-note-ink/20" />
        </span>
      </div>
    </div>
  );
}

function VotingArt() {
  return (
    <div className="relative h-[132px] w-full max-w-[240px]">
      <span className="absolute left-2 top-4 h-[72px] w-[70px] -rotate-[6deg] rounded-[5px] border border-note-line/70 bg-note-paper/70 p-2">
        <span className="block h-1.5 w-10 rounded-full bg-note-ink/20" />
        <span className="mt-1.5 block h-1.5 w-7 rounded-full bg-note-ink/20" />
      </span>

      <div className="note-paper absolute left-1/2 top-1/2 w-[150px] -translate-x-1/2 -translate-y-[56%] -rotate-1 rounded-[6px] px-3 py-2.5 shadow-[2px_4px_0_rgba(16,28,36,0.16),0_12px_22px_-14px_rgba(16,28,36,0.45)]">
        <span className="block font-hand text-[16px] leading-[1.08] text-note-ink">
          Chốt scope trong ngày
        </span>
        <span className="mt-2 flex items-center gap-1.5">
          <NoteDots />
          <span className="ml-0.5 text-[11px] font-semibold leading-none text-note-ink-soft">
            3 phiếu
          </span>
        </span>
      </div>

      <span className="absolute bottom-0 right-0 rounded-full border border-line bg-surface px-2.5 py-1 text-[10.5px] font-semibold leading-none text-ink-2 shadow-[var(--shadow-paper)]">
        3 / 5 phiếu
      </span>
    </div>
  );
}

function PromoteArt() {
  return (
    <div className="flex h-[132px] w-full max-w-[278px] items-center justify-center gap-1">
      <div className="note-paper w-[90px] shrink-0 -rotate-2 rounded-[5px] px-2 py-2 shadow-[2px_3px_0_rgba(16,28,36,0.14)]">
        <span className="block font-hand text-[15px] leading-[1.05] text-note-ink">
          Chốt scope trong ngày
        </span>
        <span className="mt-1.5 block">
          <NoteDots />
        </span>
      </div>

      <div className="flex shrink-0 flex-col items-center gap-1.5 px-0.5">
        <span className="inline-flex items-center gap-0.5 rounded-full border border-note-line bg-note-paper px-1.5 py-0.5 text-[9.5px] font-bold leading-none text-note-ink">
          Promote
          <IconArrowRight className="size-2.5" />
        </span>
        <span className="inline-flex items-center gap-0.5 rounded-full border border-line bg-surface px-1.5 py-0.5 text-[9.5px] font-semibold leading-none text-ink-3">
          <IconArrowLeft className="size-2.5" />
          Demote
        </span>
      </div>

      <div className="relative w-[110px] shrink-0 overflow-hidden rounded-[7px] border border-line bg-surface py-2 pl-2.5 pr-2 shadow-[var(--shadow-paper)]">
        <span className="absolute inset-y-0 left-0 w-[3px] bg-keep" />
        <span className="block text-[9.5px] font-bold leading-none text-keep">Trung bình</span>
        <span className="mt-1 block text-[12px] font-semibold leading-[1.2] text-ink">
          Chốt scope trong ngày
        </span>
        <span className="mt-1.5 flex items-center gap-1 text-[9.5px] leading-none text-ink-3">
          <IconNote className="size-2.5" />
          Từ note
        </span>
      </div>
    </div>
  );
}

interface Step {
  title: string;
  description: string;
  art: ReactNode;
}

const STEPS: Step[] = [
  {
    title: 'Brainstorm trên bảng trắng',
    description:
      'Viết ý tưởng lên giấy note và xếp vào Start / Stop / Continue. Note mới của bạn hiện ngay trên bảng của cả nhóm.',
    art: <BrainstormArt />,
  },
  {
    title: 'Bỏ phiếu bằng chấm',
    description:
      'Mỗi người có một lượng phiếu nhất định để chấm vào ý tưởng mình muốn làm. Tab Báo cáo tổng hợp số phiếu và chỉ ra ý tưởng, task đang bị kẹt.',
    art: <VotingArt />,
  },
  {
    title: 'Promote thành task',
    description:
      'Chọn note và chuyển thành thẻ Kanban trong cột bạn muốn. Lỡ tay? Hoàn tác trong 10 phút, hoặc demote task về lại bảng trắng.',
    art: <PromoteArt />,
  },
];

export function HowItWorks() {
  return (
    <section id="cach-hoat-dong" aria-labelledby="how-title" className="scroll-mt-20 bg-board">
      <div className="mx-auto max-w-[1160px] px-5 py-16 sm:px-8 sm:py-20">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.75fr)] lg:items-end lg:gap-12">
          <h2
            id="how-title"
            className="max-w-[18ch] font-display text-[30px] font-semibold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[38px]"
          >
            Ba bước, một mạch làm việc.
          </h2>
          <p className="max-w-[46ch] text-[15px] leading-relaxed text-ink-2 lg:justify-self-end">
            Viết ý tưởng, chọn điều đáng làm rồi chuyển thành việc cụ thể — không cần copy sang công
            cụ khác.
          </p>
        </div>

        <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-5 lg:gap-6">
          {STEPS.map((step, index) => (
            <li key={step.title} className="flex min-w-0 flex-col">
              <div
                aria-hidden="true"
                className="flex h-[190px] items-center justify-center rounded-[16px] border border-line bg-surface p-4 shadow-[var(--shadow-paper)] sm:h-[205px]"
              >
                {step.art}
              </div>
              <div className="mt-5 flex items-baseline gap-2.5">
                <span className="font-display text-[13px] font-bold tabular-nums text-ink-3">
                  0{index + 1}
                </span>
                <h3 className="font-display text-[19px] font-semibold leading-snug tracking-[-0.01em] text-ink sm:text-[20px]">
                  {step.title}
                </h3>
              </div>
              <p className="mt-2 text-[14.5px] leading-relaxed text-ink-2">{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
