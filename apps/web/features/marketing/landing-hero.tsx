import Link from 'next/link';
import { IconArrowDown, IconArrowRight, IconNote } from '../../components/icons';
import styles from './landing-hero.module.css';

const PROOF_POINTS = [
  'Realtime',
  'Dot voting',
  'Hoàn tác 10 phút',
  'Activity 90 ngày',
  'Docker một lệnh',
] as const;

const CURSOR_PATH = 'M1.5 1.5 L1.5 15.6 L5.2 12.4 L7.9 18.6 L10.2 17.5 L7.5 11.4 L12.4 10.9 Z';

function CollabCursor({ name, toneClass }: { name: string; toneClass?: string }) {
  return (
    <span className={`${styles.cursor} ${toneClass ?? ''}`}>
      <svg viewBox="0 0 14 20" className={styles.cursorArrow}>
        <path
          d={CURSOR_PATH}
          fill="currentColor"
          stroke="#ffffff"
          strokeWidth="1.3"
          strokeLinejoin="round"
          paintOrder="stroke"
        />
      </svg>
      <span className={styles.cursorName}>{name}</span>
    </span>
  );
}

function HeroVisual() {
  return (
    <div className={styles.stage} aria-hidden="true">
      <div className={styles.board}>
        <div className={styles.boardHead}>
          <span className={styles.boardTitle}>Bảng trắng</span>
          <span className={styles.frames}>
            <span className={styles.frame}>
              <span className={`${styles.frameDot} ${styles.frameDotGo}`} />
              Start
            </span>
            <span className={styles.frame}>
              <span className={`${styles.frameDot} ${styles.frameDotHalt}`} />
              Stop
            </span>
            <span className={styles.frame}>
              <span className={`${styles.frameDot} ${styles.frameDotKeep}`} />
              Continue
            </span>
          </span>
        </div>
        <span className={`${styles.miniNote} ${styles.miniBlue}`} />
        <span className={`${styles.miniNote} ${styles.miniGreen}`} />
        <span className={`${styles.miniNote} ${styles.miniSun}`} />
      </div>

      <div className={styles.note}>
        <span className={styles.noteText}>Chốt scope trong ngày</span>
        <span className={styles.votes}>
          <span className={styles.voteDot} />
          <span className={styles.voteDot} />
          <span className={styles.voteDot} />
          <span className={styles.voteCount}>3 phiếu</span>
        </span>
      </div>

      <div className={styles.column}>
        <div className={styles.columnHead}>
          <p className={styles.columnTitle}>Cần làm</p>
          <span className={styles.count}>
            <span className={styles.countOne}>1</span>
            <span className={styles.countTwo}>2</span>
          </span>
        </div>

        <div className={styles.taskCard}>
          <span className={styles.priorityHigh}>Cao</span>
          <span className={styles.taskTitle}>Chuẩn bị agenda</span>
        </div>

        <div className={styles.slot}>
          <p className={styles.slotHint}>Chưa có task</p>
          <div className={styles.landed}>
            <span className={styles.priorityMid}>Trung bình</span>
            <span className={styles.landedTitle}>Chốt scope trong ngày</span>
            <span className={styles.landedMeta}>
              <IconNote className={styles.metaIcon} />
              Từ note
            </span>
          </div>
        </div>

        <p className={styles.columnFoot}>
          <span className={styles.columnFootDot} />
          Đang làm
          <span className={styles.columnFootCount}>0</span>
        </p>
      </div>

      <CollabCursor name="Minh" toneClass={styles.cursorMinh} />
      <CollabCursor name="An" toneClass={styles.cursorAn} />
      <CollabCursor name="Lan" toneClass={styles.cursorLan} />
    </div>
  );
}

export function LandingHero() {
  return (
    <>
      <section aria-labelledby="hero-title" className="relative overflow-hidden">
        <div className="mx-auto grid max-w-[1160px] items-center gap-10 px-5 pb-12 pt-10 sm:px-8 sm:pb-14 sm:pt-14 lg:grid-cols-[minmax(0,0.98fr)_minmax(0,1.02fr)] lg:gap-12 lg:pb-16 lg:pt-16">
          <div className="max-w-[620px]">
            <h1
              id="hero-title"
              className="font-display text-[38px] font-semibold leading-[1.04] tracking-[-0.03em] text-ink sm:text-[56px] lg:text-[60px] xl:text-[68px]"
            >
              Từ giấy note đến việc cần làm.
            </h1>
            <p className="mt-5 max-w-[46ch] text-[16px] leading-[1.65] text-ink-2 sm:text-[17px]">
              Brainstorm bằng giấy note, bỏ phiếu bằng chấm, rồi chuyển thẳng thành task Kanban —
              tất cả trên cùng một board, đồng bộ ngay với cả nhóm.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                href="/register"
                className="btn btn-lg w-full border-note-line bg-note text-note-ink shadow-[3px_3px_0_rgba(16,28,36,0.16)] hover:bg-note-paper hover:text-note-ink sm:w-auto"
              >
                Tạo board đầu tiên
                <IconArrowRight className="size-4" />
              </Link>
              <Link href="#demo" className="btn btn-secondary btn-lg w-full sm:w-auto">
                Xem demo
                <IconArrowDown className="size-4 text-ink-3" />
              </Link>
            </div>
          </div>

          <div className="scroll-mt-24">
            <figure className="mx-auto w-full max-w-[520px] scroll-mt-24 sm:max-w-[580px] lg:max-w-none">
              <HeroVisual />
              <figcaption className="sr-only">
                Minh họa: giấy note “Chốt scope trong ngày” trên bảng trắng nhận ba chấm vote, rồi
                bay sang cột “Cần làm” thành thẻ task; ba con trỏ Minh, An và Lan đang cộng tác.
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section aria-label="Điều làm nên NexTask" className="border-y border-line bg-surface/60">
        <div className="mx-auto max-w-[1160px] px-5 py-5 sm:px-8">
          <ul className="flex flex-wrap items-center gap-x-7 gap-y-2.5 sm:justify-between sm:gap-x-4">
            {PROOF_POINTS.map((point) => (
              <li
                key={point}
                className="flex items-center gap-2.5 text-[13.5px] font-medium leading-snug text-ink-2"
              >
                <span
                  aria-hidden="true"
                  className="size-2 shrink-0 rounded-full border border-note-line bg-note"
                />
                {point}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
