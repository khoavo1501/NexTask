import Link from 'next/link';
import { IconArrowRight, IconNote, IconRefresh, IconUsers } from '../../components/icons';

const AUDIENCES = [
  {
    id: 'mau-retro',
    title: 'Sprint retro',
    body: 'Viết Start / Stop / Continue lên bảng trắng, bỏ phiếu chọn điều đáng làm nhất rồi promote thành task cải tiến cho sprint sau.',
    Icon: IconRefresh,
  },
  {
    id: 'do-an',
    title: 'Đồ án nhóm & lớp học',
    body: 'Chia việc bằng Kanban với người phụ trách, deadline và nhãn. Cả nhóm thấy tiến độ và biết việc nào đang kẹt.',
    Icon: IconUsers,
  },
  {
    id: 'workshop',
    title: 'Workshop',
    body: 'Gom ý tưởng từ cả phòng thành giấy note, giới hạn phiếu để chọn hướng đi, rồi giao việc tiếp theo ngay khi buổi workshop kết thúc.',
    Icon: IconNote,
  },
] as const;

export function Audience() {
  return (
    <section
      id="danh-cho-ai"
      aria-labelledby="audience-title"
      className="scroll-mt-20 border-y border-line bg-surface/40"
    >
      <div className="mx-auto max-w-[1160px] px-5 py-16 sm:px-8 sm:py-20">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.75fr)] lg:items-end lg:gap-12">
          <h2
            id="audience-title"
            className="max-w-[18ch] font-display text-[30px] font-semibold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[38px]"
          >
            Dành cho ai?
          </h2>
          <div className="lg:justify-self-end">
            <p className="max-w-[46ch] text-[15px] leading-relaxed text-ink-2">
              Bất cứ khi nào một nhóm cần biến ý tưởng thành việc cụ thể, không chỉ riêng team
              Agile.
            </p>
            <Link
              href="/templates"
              className="mt-3 inline-flex items-center gap-1.5 rounded-[4px] text-[13.5px] font-semibold text-keep underline underline-offset-4 hover:text-ink"
            >
              Xem 5 mẫu retro dựng sẵn
              <IconArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>

        <ul className="mt-10 grid gap-8 md:grid-cols-3 md:gap-0">
          {AUDIENCES.map((item, index) => (
            <li
              key={item.title}
              id={item.id}
              className={`scroll-mt-28 ${
                index > 0
                  ? 'border-t border-line pt-8 md:border-l md:border-t-0 md:pl-8 md:pt-0'
                  : 'md:pr-8'
              }`}
            >
              <span
                aria-hidden="true"
                className="grid size-10 place-items-center rounded-[10px] border border-line bg-surface text-ink-2"
              >
                <item.Icon className="size-4.5" />
              </span>
              <h3 className="mt-4 font-display text-[21px] font-semibold leading-snug tracking-[-0.01em] text-ink">
                {item.title}
              </h3>
              <p className="mt-2 max-w-[38ch] text-[14.5px] leading-relaxed text-ink-2">
                {item.body}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
