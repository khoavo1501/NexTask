import { IconCheck, IconExternal } from '../../components/icons';
import {
  ARCH_DOC_LINKS,
  DESIGN_DECISIONS,
  STACK_NOTE,
  STACK_ROWS,
  V1_BOUNDARIES,
} from './architecture-data';
import { InlineCode } from '../../components/inline-code';

export function DesignDecisionsSection() {
  return (
    <section
      id="quyet-dinh"
      aria-labelledby="quyet-dinh-title"
      className="scroll-mt-20 border-t border-line bg-board"
    >
      <div className="mx-auto max-w-[1160px] px-5 py-16 sm:px-8 sm:py-20">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.75fr)] lg:items-end lg:gap-12">
          <h2
            id="quyet-dinh-title"
            className="max-w-[18ch] font-display text-[30px] font-semibold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[38px]"
          >
            Bốn quyết định giữ dữ liệu đúng.
          </h2>
          <p className="max-w-[48ch] text-[15px] leading-relaxed text-ink-2 lg:justify-self-end">
            Promote không phải một câu lệnh ghi đơn lẻ. Mỗi thẻ dưới đây là một chỗ dễ sai nếu làm
            tắt, và cách NexTask chặn nó.
          </p>
        </div>

        <ul className="mt-9 border-t border-line">
          {DESIGN_DECISIONS.map((decision) => (
            <li
              key={decision.id}
              className="grid gap-4 border-b border-line py-8 lg:grid-cols-[minmax(0,0.42fr)_minmax(0,1fr)] lg:gap-10 lg:py-10"
            >
              <div>
                <p className="inline-flex items-center rounded-[5px] border border-note-line/70 bg-note-paper/70 px-2 py-1 text-[11.5px] font-semibold leading-none text-note-ink">
                  {decision.tag}
                </p>
                <h3 className="mt-3 max-w-[20ch] font-display text-[22px] font-semibold leading-snug tracking-[-0.01em] text-ink sm:text-[25px]">
                  {decision.title}
                </h3>
              </div>

              <div>
                <p className="max-w-[58ch] text-[15px] font-medium leading-relaxed text-ink">
                  {decision.why}
                </p>
                <ul className="mt-4 space-y-2.5">
                  {decision.facts.map((fact) => (
                    <li key={fact} className="flex gap-2.5 text-[14px] leading-relaxed text-ink-2">
                      <IconCheck className="mt-0.5 size-3.5 shrink-0 text-keep" />
                      <span>
                        <InlineCode text={fact} />
                      </span>
                    </li>
                  ))}
                </ul>
                <a
                  href={decision.docHref}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="mt-5 inline-flex items-center gap-1.5 rounded-[4px] text-[13px] font-semibold text-keep underline underline-offset-4 hover:text-ink"
                >
                  {decision.docLabel}
                  <IconExternal className="size-3" />
                </a>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function StackSection() {
  return (
    <section
      id="stack"
      aria-labelledby="stack-title"
      className="scroll-mt-20 border-t border-line bg-surface/40"
    >
      <div className="mx-auto max-w-[1160px] px-5 py-16 sm:px-8 sm:py-20">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.75fr)] lg:items-end lg:gap-12">
          <h2
            id="stack-title"
            className="max-w-[18ch] font-display text-[30px] font-semibold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[38px]"
          >
            Stack gọn, mỗi lớp một lý do.
          </h2>
          <p className="max-w-[50ch] text-[15px] leading-relaxed text-ink-2 lg:justify-self-end">
            Bảng phiên bản mục tiêu theo tài liệu kiến trúc. Lý do chọn nằm ngay cạnh từng công cụ
            để không phải đoán lại sau này.
          </p>
        </div>

        <div className="mt-8 overflow-hidden rounded-[16px] border border-line bg-surface p-3 sm:p-6">
          <table className="w-full table-fixed border-collapse text-left">
            <colgroup>
              <col className="w-[28%]" />
              <col className="w-[24%]" />
              <col className="w-[48%]" />
            </colgroup>
            <thead>
              <tr>
                <th
                  scope="col"
                  className="border-b border-line-strong pb-2 pr-3 text-[12px] font-semibold text-ink-3"
                >
                  Thành phần
                </th>
                <th
                  scope="col"
                  className="border-b border-line-strong pb-2 pr-3 text-[12px] font-semibold text-ink-3"
                >
                  Phiên bản
                </th>
                <th
                  scope="col"
                  className="border-b border-line-strong pb-2 text-[12px] font-semibold text-ink-3"
                >
                  Lý do
                </th>
              </tr>
            </thead>
            <tbody>
              {STACK_ROWS.map((row) => (
                <tr key={row.component} className="border-b border-line last:border-b-0">
                  <td className="break-words py-3 pr-2 align-top font-display text-[13px] font-semibold leading-snug text-ink sm:pr-3 sm:text-[15px]">
                    {row.component}
                  </td>
                  <td className="break-words py-3 pr-2 align-top font-mono text-[11px] leading-relaxed text-ink-2 sm:pr-3 sm:text-[12px]">
                    {row.version}
                  </td>
                  <td className="break-words py-3 align-top text-[12.5px] leading-relaxed text-ink-2 sm:text-[14px]">
                    <InlineCode text={row.reason} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-3 max-w-[84ch] text-[12.5px] leading-relaxed text-ink-3">
          <InlineCode text={STACK_NOTE} />
        </p>

        <div className="mt-10 rounded-[16px] border border-line bg-surface p-5 sm:p-6">
          <h3 className="font-display text-[20px] font-semibold leading-snug tracking-[-0.01em] text-ink sm:text-[22px]">
            Ranh giới của v1
          </h3>
          <p className="mt-1.5 max-w-[62ch] text-[14px] leading-relaxed text-ink-2">
            Những đánh đổi dưới đây được ghi rõ trong tài liệu, không giấu sau giao diện.
          </p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {V1_BOUNDARIES.map((boundary) => (
              <li key={boundary} className="flex gap-2.5 text-[13.5px] leading-relaxed text-ink-2">
                <span
                  aria-hidden="true"
                  className="mt-[7px] size-1.5 shrink-0 rounded-full bg-high"
                />
                <span>
                  <InlineCode text={boundary} />
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function DocsSection() {
  return (
    <section
      id="tai-lieu-ky-thuat"
      aria-labelledby="tai-lieu-title"
      className="scroll-mt-20 border-t border-line bg-board"
    >
      <div className="mx-auto max-w-[1160px] px-5 py-16 sm:px-8 sm:py-20">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.75fr)] lg:items-end lg:gap-12">
          <h2
            id="tai-lieu-title"
            className="max-w-[18ch] font-display text-[30px] font-semibold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[38px]"
          >
            Đọc thẳng từ tài liệu gốc.
          </h2>
          <p className="max-w-[50ch] text-[15px] leading-relaxed text-ink-2 lg:justify-self-end">
            Trang này tóm tắt <code className="font-mono text-[0.9em]">docs/architecture.md</code>.
            Muốn xem schema, index, luồng lỗi hay lộ trình từng giai đoạn, mở file trong repo.
          </p>
        </div>

        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {ARCH_DOC_LINKS.map((link) => (
            <li key={link.href} className="min-w-0">
              <a
                href={link.href}
                target="_blank"
                rel="noreferrer noopener"
                className="group flex h-full flex-col rounded-[14px] border border-line bg-surface p-5 transition-colors hover:border-line-strong sm:p-6"
              >
                <span className="flex items-center justify-between gap-3">
                  <span className="break-all font-mono text-[12px] text-ink-3">{link.file}</span>
                  <IconExternal className="size-3.5 shrink-0 text-ink-3 transition-colors group-hover:text-ink" />
                </span>
                <span className="mt-3 font-display text-[20px] font-semibold leading-snug tracking-[-0.01em] text-ink sm:text-[22px]">
                  {link.title}
                </span>
                <span className="mt-2 text-[14px] leading-relaxed text-ink-2">{link.body}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
