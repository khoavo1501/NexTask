import type { ReactNode } from 'react';
import {
  IconArrowLeft,
  IconArrowRight,
  IconCheck,
  IconNote,
  IconSearch,
  IconUndo,
  IconUserPlus,
} from '../../components/icons';

function MiniFrames() {
  return (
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
  );
}

function WhiteboardArt() {
  return (
    <div
      className="relative h-[140px] w-full max-w-[320px] rounded-[10px] border border-[#dbe2dc] bg-[#f5f7f3] p-3 text-[#2a3942] shadow-[0_8px_18px_-12px_rgba(16,28,36,0.35)]"
      style={{
        backgroundImage: 'radial-gradient(#c9d3cc 0.9px, transparent 1px)',
        backgroundSize: '13px 13px',
      }}
    >
      <MiniFrames />
      <div className="relative mt-3 h-[82px]">
        <span className="absolute right-16 top-0 h-10 w-14 rotate-[3deg] rounded-[4px] border border-[#16242d]/10 bg-[#b8d9f4]" />
        <span className="absolute bottom-0 right-1 h-9 w-12 -rotate-[4deg] rounded-[4px] border border-[#16242d]/10 bg-[#b7dfbf]" />
        <span className="note-paper absolute left-1 top-1 w-[104px] -rotate-2 rounded-[5px] px-2 py-1.5 shadow-[2px_3px_0_rgba(16,28,36,0.14)]">
          <span className="block font-hand text-[15px] leading-[1.05] text-note-ink">
            Chốt scope trong ngày
          </span>
          <span className="mt-1 block h-1 w-10 rounded-full bg-note-ink/20" />
        </span>
        <span className="absolute bottom-1 left-[118px] inline-flex items-center gap-1">
          <svg viewBox="0 0 14 20" className="h-4 w-auto text-[#b93131]" aria-hidden="true">
            <path
              d="M1.5 1.5 L1.5 15.6 L5.2 12.4 L7.9 18.6 L10.2 17.5 L7.5 11.4 L12.4 10.9 Z"
              fill="currentColor"
              stroke="#ffffff"
              strokeWidth="1.3"
              strokeLinejoin="round"
              paintOrder="stroke"
            />
          </svg>
          <span className="rounded-[4px] rounded-tl-none bg-[#b93131] px-1.5 py-0.5 text-[9px] font-bold leading-none text-white">
            Minh
          </span>
        </span>
      </div>
    </div>
  );
}

function PromoteDemoteArt() {
  return (
    <div className="flex h-[140px] w-full max-w-[350px] items-center justify-center gap-1.5 sm:gap-2.5">
      <div className="note-paper w-[104px] shrink-0 -rotate-2 rounded-[5px] px-2.5 py-2 shadow-[2px_3px_0_rgba(16,28,36,0.14)]">
        <span className="block font-hand text-[16px] leading-[1.05] text-note-ink">
          Chốt scope trong ngày
        </span>
        <span className="mt-1.5 flex items-center gap-1">
          {[0, 1, 2].map((dot) => (
            <span key={dot} className="size-1.5 rounded-full bg-[#b93131]" />
          ))}
        </span>
      </div>

      <div className="flex shrink-0 flex-col items-center gap-1.5">
        <span className="inline-flex items-center gap-0.5 rounded-full border border-note-line bg-note-paper px-2 py-0.5 text-[10px] font-bold leading-none text-note-ink">
          Promote
          <IconArrowRight className="size-2.5" />
        </span>
        <span className="inline-flex items-center gap-0.5 rounded-full border border-line bg-surface px-2 py-0.5 text-[10px] font-semibold leading-none text-ink-3">
          <IconArrowLeft className="size-2.5" />
          Demote
        </span>
      </div>

      <div className="relative w-[124px] shrink-0 overflow-hidden rounded-[7px] border border-line bg-surface py-2 pl-2.5 pr-2 shadow-[var(--shadow-paper)]">
        <span className="absolute inset-y-0 left-0 w-[3px] bg-keep" />
        <span className="block text-[10px] font-bold leading-none text-keep">Trung bình</span>
        <span className="mt-1 block text-[12.5px] font-semibold leading-[1.2] text-ink">
          Chốt scope trong ngày
        </span>
        <span className="mt-1.5 flex items-center gap-1 text-[10px] leading-none text-ink-3">
          <IconNote className="size-2.5" />
          Từ note
        </span>
      </div>
    </div>
  );
}

function KanbanArt() {
  return (
    <div className="flex h-[104px] w-full max-w-[236px] items-stretch gap-1.5 px-1">
      <div className="flex min-w-0 flex-1 flex-col rounded-[6px] border border-line bg-surface-2 p-1.5">
        <span className="text-[9px] font-semibold leading-none text-ink-3">Cần làm</span>
        <span className="mt-1.5 rounded-[4px] border border-line bg-surface p-1.5 shadow-[0_2px_4px_rgba(0,0,0,0.06)]">
          <span className="block h-1.5 w-5 rounded-full bg-high/70" />
          <span className="mt-1 block h-1.5 w-full rounded-full bg-ink-3/30" />
          <span className="mt-1 block h-1.5 w-2/3 rounded-full bg-ink-3/20" />
        </span>
        <span className="mt-1.5 rounded-[4px] border border-line bg-surface p-1.5">
          <span className="block h-1.5 w-6 rounded-full bg-go/60" />
          <span className="mt-1 block h-1.5 w-4/5 rounded-full bg-ink-3/25" />
        </span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col rounded-[6px] border border-line bg-surface-2 p-1.5">
        <span className="text-[9px] font-semibold leading-none text-ink-3">Đang làm</span>
        <span className="mt-2 rotate-2 rounded-[4px] border border-note-line bg-note-paper p-1.5 shadow-[1px_2px_0_rgba(16,28,36,0.16)]">
          <span className="block font-hand text-[11px] leading-none text-note-ink">Chốt scope</span>
          <span className="mt-1 block h-1 w-3/4 rounded-full bg-note-ink/20" />
        </span>
        <span className="mt-1.5 flex-1 rounded-[4px] border border-dashed border-line-strong" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col rounded-[6px] border border-line bg-surface-2 p-1.5">
        <span className="text-[9px] font-semibold leading-none text-ink-3">Xong</span>
        <span className="mt-1.5 rounded-[4px] border border-line bg-surface p-1.5">
          <span className="block h-1.5 w-4 rounded-full bg-go/60" />
          <span className="mt-1 block h-1.5 w-3/4 rounded-full bg-ink-3/25" />
        </span>
      </div>
    </div>
  );
}

function VotingArt() {
  return (
    <div className="relative flex h-[104px] w-full max-w-[224px] items-center justify-center">
      <span className="absolute left-2 top-2 h-12 w-12 -rotate-[7deg] rounded-[4px] border border-note-line/70 bg-note-paper/70" />
      <div className="note-paper relative z-10 w-[132px] -rotate-1 rounded-[6px] px-2.5 py-2 shadow-[2px_3px_0_rgba(16,28,36,0.15)]">
        <span className="block font-hand text-[15px] leading-[1.05] text-note-ink">Chốt scope</span>
        <span className="mt-1.5 flex items-center gap-1">
          {[0, 1, 2, 3].map((dot) => (
            <span key={dot} className="size-2 rounded-full bg-[#b93131]" />
          ))}
        </span>
      </div>
      <span className="absolute bottom-1 right-1 z-20 rounded-full border border-line bg-surface px-2 py-0.5 text-[9.5px] font-semibold leading-none text-ink-2 shadow-[var(--shadow-paper)]">
        4 / 5 phiếu
      </span>
    </div>
  );
}

function RealtimeArt() {
  return (
    <div className="flex h-[104px] w-full max-w-[224px] flex-col items-center justify-center gap-3">
      <div className="flex -space-x-2">
        {[
          { initial: 'M', color: '#e11d48' },
          { initial: 'A', color: '#0284c7' },
          { initial: 'L', color: '#059669' },
        ].map((person) => (
          <span
            key={person.initial}
            className="grid size-9 place-items-center rounded-full border-2 bg-surface text-[12px] font-bold text-ink"
            style={{ borderColor: person.color }}
          >
            {person.initial}
          </span>
        ))}
      </div>
      <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-[10.5px] font-semibold leading-none text-ink-2 shadow-[var(--shadow-paper)]">
        <span className="relative flex size-2">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-go opacity-60 motion-reduce:hidden" />
          <span className="relative inline-flex size-2 rounded-full bg-go" />
        </span>
        Đang đồng bộ
      </span>
    </div>
  );
}

function ActivityArt() {
  return (
    <div className="flex h-[104px] w-full max-w-[230px] flex-col justify-center gap-2 px-1">
      <div className="flex items-center gap-2">
        <span className="size-2 shrink-0 rounded-full bg-note" />
        <div className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded-[6px] border border-line bg-surface px-2 py-1.5">
          <span className="truncate text-[10.5px] font-semibold text-ink-2">
            Đã promote thành task
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-[4px] border border-note-line bg-note-paper px-1.5 py-0.5 text-[9.5px] font-bold leading-none text-note-ink">
            <IconUndo className="size-2.5" />
            Hoàn tác
          </span>
        </div>
      </div>
      <div className="ml-3.5 flex items-center border-l border-line pl-3">
        <span className="rounded-[5px] border border-line bg-surface px-2 py-1 text-[10px] leading-none text-ink-3">
          Đã cập nhật task
        </span>
      </div>
      <div className="ml-3.5 flex items-center border-l border-line pl-3">
        <span className="rounded-[5px] border border-line bg-surface px-2 py-1 text-[10px] leading-none text-ink-3">
          Đã thêm note
        </span>
      </div>
    </div>
  );
}

function BoardAccessArt() {
  return (
    <div className="flex h-[104px] w-full max-w-[230px] flex-col justify-center gap-2 px-1">
      <div className="flex items-center gap-2 rounded-[7px] border border-line bg-surface px-2.5 py-2 shadow-[var(--shadow-paper)]">
        <IconUserPlus className="size-3.5 shrink-0 text-ink-3" />
        <span className="min-w-0 flex-1 truncate text-[11px] font-medium text-ink-2">
          Mời đồng đội bằng link
        </span>
      </div>
      <div className="flex items-center justify-between gap-2 rounded-[7px] border border-line bg-surface-2 px-2.5 py-1.5">
        <span className="flex -space-x-1.5">
          {['M', 'A', 'L'].map((initial) => (
            <span
              key={initial}
              className="grid size-5 place-items-center rounded-full border border-line bg-surface text-[8.5px] font-bold text-ink-2"
            >
              {initial}
            </span>
          ))}
        </span>
        <span className="rounded-[4px] border border-note-line bg-note-paper px-1.5 py-0.5 text-[9px] font-bold leading-none text-note-ink">
          Owner
        </span>
      </div>
    </div>
  );
}

function SearchArt() {
  return (
    <div className="flex h-[104px] w-full max-w-[230px] flex-col justify-center gap-2 px-1">
      <div className="flex items-center gap-1.5 rounded-[7px] border border-line bg-surface px-2.5 py-2 shadow-[var(--shadow-paper)]">
        <IconSearch className="size-3.5 shrink-0 text-ink-3" />
        <span className="text-[11px] text-ink-3">Tìm task…</span>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="rounded-full border border-line bg-surface-2 px-2 py-0.5 text-[9.5px] font-semibold leading-tight text-ink-2">
          Ưu tiên: Cao
        </span>
        <span className="rounded-full border border-line bg-surface-2 px-2 py-0.5 text-[9.5px] font-semibold leading-tight text-ink-2">
          Deadline
        </span>
      </div>
      <div className="rounded-[5px] border border-line bg-surface px-2 py-1.5 opacity-80">
        <span className="block h-1.5 w-1/2 rounded-full bg-ink-3/30" />
        <span className="mt-1 block h-1.5 w-3/4 rounded-full bg-ink-3/20" />
      </div>
    </div>
  );
}

function SafeWriteArt() {
  return (
    <div className="flex h-[132px] w-full max-w-[360px] flex-col items-center justify-center gap-2.5">
      <div className="flex items-center gap-2">
        <span className="note-paper -rotate-2 rounded-[5px] px-2.5 py-1.5 font-hand text-[14px] leading-none text-note-ink shadow-[1px_2px_0_rgba(16,28,36,0.14)]">
          Chốt scope
        </span>
        <span className="h-px w-3 bg-line-strong sm:w-4" />
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-go text-on-go">
          <IconCheck className="size-3.5" />
        </span>
        <span className="h-px w-3 bg-line-strong sm:w-4" />
        <span className="relative overflow-hidden rounded-[6px] border border-line bg-surface py-1.5 pl-2.5 pr-2 shadow-[var(--shadow-paper)]">
          <span className="absolute inset-y-0 left-0 w-[3px] bg-keep" />
          <span className="block text-[9px] font-bold leading-none text-keep">Trung bình</span>
          <span className="mt-0.5 block text-[11px] font-semibold leading-tight text-ink">
            Chốt scope
          </span>
        </span>
      </div>
      <span className="rounded-full border border-line bg-surface-2 px-2.5 py-1 text-[10px] font-semibold leading-none text-ink-3">
        Cùng lưu hoặc cùng giữ nguyên
      </span>
    </div>
  );
}

interface Feature {
  title: string;
  description: string;
  art: ReactNode;
  span: string;
  large?: boolean;
  wide?: boolean;
}

const FEATURES: Feature[] = [
  {
    title: 'Bảng trắng tldraw',
    description:
      'Giấy note, frame Start / Stop / Continue và ghi chú tự do trên một bảng vô hạn. Cả nhóm viết cùng lúc và thấy nhau ngay.',
    art: <WhiteboardArt />,
    span: 'md:col-span-2 lg:col-span-3',
    large: true,
  },
  {
    title: 'Promote & Demote',
    description:
      'Chuyển note thành task Kanban, hoặc đưa task trở lại bảng trắng. Hai chiều, một thao tác.',
    art: <PromoteDemoteArt />,
    span: 'md:col-span-2 lg:col-span-3',
    large: true,
  },
  {
    title: 'Kanban linh hoạt',
    description:
      'Tự thêm cột, kéo thả sắp xếp, giao người phụ trách, gắn nhãn, ưu tiên và deadline.',
    art: <KanbanArt />,
    span: 'lg:col-span-2',
  },
  {
    title: 'Dot voting có giới hạn',
    description:
      'Mỗi người có số phiếu như nhau. Kết quả bỏ phiếu và quota còn lại hiện ngay trên board.',
    art: <VotingArt />,
    span: 'lg:col-span-2',
  },
  {
    title: 'Đồng bộ realtime',
    description:
      'Board, task và trạng thái promote cập nhật liền tay; ai đang ở trên board cũng nhìn thấy.',
    art: <RealtimeArt />,
    span: 'lg:col-span-2',
  },
  {
    title: 'Hoạt động & hoàn tác',
    description: 'Nhật ký board được lưu 90 ngày. Promote nhầm thì hoàn tác trong 10 phút.',
    art: <ActivityArt />,
    span: 'lg:col-span-2',
  },
  {
    title: 'Owner & thành viên',
    description:
      'Chủ board cấu hình board và mời đồng đội bằng link; thành viên vào viết, bỏ phiếu và làm task ngay.',
    art: <BoardAccessArt />,
    span: 'lg:col-span-2',
  },
  {
    title: 'Tìm kiếm & lọc',
    description:
      'Lọc Kanban theo từ khoá, người phụ trách hay ưu tiên; danh sách dài được tải thêm từng trang.',
    art: <SearchArt />,
    span: 'lg:col-span-2',
  },
  {
    title: 'Dữ liệu không đi lệch nhau',
    description:
      'Mỗi thay đổi được kiểm tra phiên bản trước khi ghi; promote và demote nằm trọn trong một giao dịch. Dữ liệu còn được ràng buộc ở cả API lẫn cơ sở dữ liệu.',
    art: <SafeWriteArt />,
    span: 'md:col-span-2 lg:col-span-6',
    wide: true,
  },
];

export function FeaturesBento() {
  return (
    <section
      id="tinh-nang"
      aria-labelledby="features-title"
      className="scroll-mt-20 border-y border-line bg-surface/40"
    >
      <div className="mx-auto max-w-[1160px] px-5 py-16 sm:px-8 sm:py-20">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.75fr)] lg:items-end lg:gap-12">
          <h2
            id="features-title"
            className="max-w-[18ch] font-display text-[30px] font-semibold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[38px]"
          >
            Mọi thứ buổi retro cần, trên cùng một board.
          </h2>
          <p className="max-w-[46ch] text-[15px] leading-relaxed text-ink-2 lg:justify-self-end">
            Chín việc thường nằm rải rác ở nhiều công cụ — giờ ở cạnh nhau và cập nhật cùng lúc.
          </p>
        </div>

        <ul className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-6">
          {FEATURES.map((feature) => (
            <li
              key={feature.title}
              className={`${feature.span} flex min-w-0 flex-col rounded-[16px] border border-line bg-surface p-5 transition-colors hover:border-line-strong sm:p-6`}
            >
              <div
                className={
                  feature.wide
                    ? 'flex flex-col gap-6 lg:flex-row lg:items-center lg:gap-10'
                    : 'flex flex-1 flex-col'
                }
              >
                <div className={feature.wide ? 'min-w-0 flex-1' : 'order-2 mt-5'}>
                  <h3 className="font-display text-[19px] font-semibold leading-snug tracking-[-0.01em] text-ink">
                    {feature.title}
                  </h3>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-ink-2">
                    {feature.description}
                  </p>
                </div>
                <div
                  aria-hidden="true"
                  className={`flex items-center justify-center overflow-hidden rounded-[12px] border border-line bg-surface-2/60 ${
                    feature.wide
                      ? 'h-[150px] w-full lg:h-[160px] lg:w-[46%] lg:shrink-0'
                      : feature.large
                        ? 'order-1 h-[172px]'
                        : 'order-1 h-[124px]'
                  }`}
                >
                  {feature.art}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
