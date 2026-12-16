import Link from 'next/link';
import { IconArrowRight, IconCursor, IconNote, IconUndo } from '../../components/icons';
import { LazyCompactDemo } from '../demo/demo-shell';

const STEPS = [
  { icon: IconNote, label: 'Kéo note vào nhóm Start · Stop · Continue' },
  { icon: IconCursor, label: 'Chấm phiếu và chọn note để Promote' },
  { icon: IconUndo, label: 'Kéo thẻ trên Kanban, hoàn tác trong 10 phút' },
];

export function LandingDemo() {
  return (
    <section id="demo" aria-labelledby="demo-title" className="scroll-mt-20 bg-board">
      <div className="mx-auto max-w-[1160px] px-5 py-16 sm:px-8 sm:py-20">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-[620px]">
            <p className="inline-flex items-center gap-2 rounded-full border border-note-line/70 bg-note-paper/70 px-3 py-1 text-[12px] font-semibold text-note-ink">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-note-ink" />
              Bản demo — không cần đăng nhập
            </p>
            <h2
              id="demo-title"
              className="mt-3 font-display text-[30px] font-semibold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[38px]"
            >
              Xem NexTask chạy thật.
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
              Bảng trắng giả và Kanban thu nhỏ ngay bên dưới. Kéo thả bằng chuột hoặc ngón tay, hoặc
              dùng bàn phím: chọn note rồi nhấn P để promote, V để bỏ phiếu.
            </p>
          </div>
          <Link
            href="/demo"
            className="btn border-note-line bg-note text-note-ink shadow-[2px_2px_0_rgba(16,28,36,0.16)] hover:bg-note-paper hover:text-note-ink sm:shrink-0"
          >
            Mở bản demo đầy đủ
            <IconArrowRight className="size-4" />
          </Link>
        </div>

        <ul className="mt-6 grid gap-2.5 sm:grid-cols-3">
          {STEPS.map((step) => (
            <li
              key={step.label}
              className="flex items-center gap-2.5 rounded-[10px] border border-line bg-surface px-3 py-2.5 text-[13px] leading-snug text-ink-2"
            >
              <span className="grid size-7 shrink-0 place-items-center rounded-[6px] border border-note-line/70 bg-note-paper text-note-ink">
                <step.icon className="size-3.5" />
              </span>
              {step.label}
            </li>
          ))}
        </ul>

        <div className="mt-6">
          <LazyCompactDemo />
        </div>
      </div>
    </section>
  );
}
