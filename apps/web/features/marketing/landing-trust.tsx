import type { ReactNode } from 'react';
import { IconAlert, IconArrowRight, IconCheck, IconRefresh } from '../../components/icons';

function VersionArt() {
  return (
    <div className="flex flex-col items-start gap-1.5">
      <div className="flex items-center gap-2">
        <span className="rounded-[7px] border border-line bg-surface-2 px-2.5 py-1.5 text-[11.5px] font-semibold leading-none text-ink-2">
          Bản 2
        </span>
        <span className="grid size-7 place-items-center rounded-full border border-line bg-surface text-high">
          <IconAlert className="size-3.5" />
        </span>
        <span className="rounded-[7px] border border-line bg-surface-2 px-2.5 py-1.5 text-[11.5px] font-semibold leading-none text-ink-2">
          Bản 3
        </span>
      </div>
      <p className="flex items-center gap-1 text-[11.5px] leading-tight text-ink-3">
        <IconRefresh className="size-3 shrink-0" />
        Báo xung đột, không âm thầm ghi đè
      </p>
    </div>
  );
}

function TransactionArt() {
  return (
    <div className="flex flex-col items-start gap-1.5">
      <div className="flex items-center gap-1.5">
        <span className="note-paper -rotate-1 rounded-[5px] px-2 py-1 font-hand text-[14px] leading-none text-note-ink">
          Chốt scope
        </span>
        <IconArrowRight className="size-3.5 shrink-0 text-ink-3" />
        <span className="rounded-[5px] border border-line bg-surface-2 px-2 py-1 text-[11.5px] font-semibold leading-none text-ink">
          Task
        </span>
        <span className="grid size-5 shrink-0 place-items-center rounded-full bg-go text-on-go">
          <IconCheck className="size-3" />
        </span>
      </div>
      <p className="text-[11.5px] leading-tight text-ink-3">Cùng thành công hoặc cùng giữ nguyên</p>
    </div>
  );
}

function HttpsArt() {
  return (
    <div className="flex flex-col items-start gap-1.5">
      <div className="flex items-center gap-1.5 rounded-full border border-line bg-surface-2 px-3 py-1.5 text-[11.5px] font-semibold leading-none text-ink-2">
        <svg
          viewBox="0 0 16 16"
          aria-hidden="true"
          className="size-3.5 shrink-0 text-go"
          fill="none"
        >
          <rect
            x="3.2"
            y="7"
            width="9.6"
            height="6.6"
            rx="1.5"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path d="M5.4 7V5.2a2.6 2.6 0 015.2 0V7" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        https://…
        <span className="grid size-4 shrink-0 place-items-center rounded-full bg-go text-on-go">
          <IconCheck className="size-2.5" />
        </span>
      </div>
      <p className="text-[11.5px] leading-tight text-ink-3">
        Kết nối được mã hoá, tự chuyển sang HTTPS
      </p>
    </div>
  );
}

interface TrustItem {
  title: string;
  body: string;
  term: string;
  art: ReactNode;
}

const TRUST_ITEMS: TrustItem[] = [
  {
    title: 'Hai người sửa cùng lúc, không ai bị ghi đè',
    body: 'Mỗi thay đổi mang theo bản bạn đang thấy. Nếu người khác vừa sửa xong trước bạn, NexTask báo để bạn xem lại thay vì âm thầm ghi đè lên việc của họ.',
    term: 'Optimistic concurrency',
    art: <VersionArt />,
  },
  {
    title: 'Note và task luôn đi cùng nhau',
    body: 'Promote hay demote cập nhật cả bảng trắng lẫn Kanban trong cùng một giao dịch. Nếu một bước lỗi, cả hai giữ nguyên như trước — không có note biến mất mà task không xuất hiện.',
    term: 'MongoDB transaction',
    art: <TransactionArt />,
  },
  {
    title: 'Dữ liệu đi qua kết nối được mã hoá',
    body: 'Khi triển khai bản production, Caddy tự lo chứng chỉ TLS và chuyển hướng người dùng sang HTTPS. Cookie phiên cũng chỉ được gửi qua kết nối bảo mật.',
    term: 'HTTPS qua Caddy',
    art: <HttpsArt />,
  },
];

export function TrustSection() {
  return (
    <section id="do-tin-cay" aria-labelledby="trust-title" className="scroll-mt-20 bg-board">
      <div className="mx-auto max-w-[1160px] px-5 py-16 sm:px-8 sm:py-20">
        <div className="rounded-[24px] border border-line bg-surface p-6 sm:p-8 lg:p-10">
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.75fr)] lg:items-end lg:gap-12">
            <h2
              id="trust-title"
              className="max-w-[18ch] font-display text-[30px] font-semibold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[38px]"
            >
              Cả nhóm cùng sửa, không sợ ghi đè nhau.
            </h2>
            <p className="max-w-[46ch] text-[15px] leading-relaxed text-ink-2 lg:justify-self-end">
              Vài lớp bảo vệ âm thầm lo phần khó, để bạn tập trung vào buổi retro.
            </p>
          </div>

          <ul className="mt-9 grid gap-8 lg:grid-cols-3 lg:gap-0">
            {TRUST_ITEMS.map((item, index) => (
              <li
                key={item.title}
                className={
                  index > 0
                    ? 'border-t border-line pt-8 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0'
                    : 'lg:pr-8'
                }
              >
                <div aria-hidden="true" className="flex min-h-[68px] items-center">
                  {item.art}
                </div>
                <h3 className="mt-4 font-display text-[19px] font-semibold leading-snug tracking-[-0.01em] text-ink">
                  {item.title}
                </h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-ink-2">{item.body}</p>
                <p className="mt-4 inline-flex rounded-[6px] border border-line bg-surface-2 px-2 py-1 text-[12px] font-semibold leading-none text-ink-3">
                  {item.term}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
