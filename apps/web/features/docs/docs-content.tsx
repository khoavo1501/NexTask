import Link from 'next/link';
import { Fragment, type ReactNode } from 'react';
import { IconArrowRight, IconExternal, IconNote, IconPlay } from '../../components/icons';
import { githubRepoUrl } from '../../lib/site';

const NOTE_BUTTON =
  'btn border-note-line bg-note text-note-ink shadow-[2px_2px_0_rgba(16,28,36,0.16)] hover:bg-note-paper hover:text-note-ink';

interface GuideStep {
  title: string;
  body: string;
  links?: { href: string; label: string }[];
}

const GUIDE_STEPS: GuideStep[] = [
  {
    title: 'Đăng nhập hoặc tạo tài khoản',
    body: 'Vào bằng tài khoản bạn đang có để mở danh sách board, hoặc đăng ký mới nếu đây là lần đầu bạn dùng NexTask.',
    links: [
      { href: '/login', label: 'Đăng nhập' },
      { href: '/register', label: 'Tạo tài khoản' },
    ],
  },
  {
    title: 'Tạo board hoặc mở board demo',
    body: 'Mỗi board là một buổi retro: có bảng trắng, Kanban và các tab theo dõi. Chưa có khung sẵn? Chọn một mẫu retro để tạo board kèm frame. Chỉ muốn xem trước? Mở bản demo, không cần tài khoản.',
    links: [
      { href: '/templates', label: 'Chọn mẫu retro' },
      { href: '/demo', label: 'Mở bản demo' },
    ],
  },
  {
    title: 'Viết note hoặc tạo frame trên bảng trắng',
    body: 'Ghi ý tưởng lên giấy note và xếp vào các khung như Start / Stop / Continue để cả nhóm cùng thấy. Người khác thấy note mới ngay khi bạn đặt xuống bảng.',
  },
  {
    title: 'Bỏ phiếu bằng chấm',
    body: 'Chọn ghi chú trên bảng trắng rồi bấm “Bỏ phiếu” cho những ý tưởng bạn muốn làm tiếp. Mỗi thành viên có ngân sách phiếu riêng theo cấu hình của board; thanh công cụ hiển thị bạn đã dùng bao nhiêu trên tổng số phiếu được cấp.',
  },
  {
    title: 'Chọn note và promote thành task',
    body: 'Chọn note đã đủ phiếu rồi bấm “Chuyển thành task” để tạo thẻ Kanban trong cột bạn muốn. Lỡ tay? Hoàn tác trong 10 phút. Muốn bỏ task thì bấm “Về bảng trắng”: thẻ rời Kanban và trở lại thành ghi chú trên bảng trắng.',
  },
  {
    title: 'Chỉnh task và sắp xếp trên Kanban',
    body: 'Mở thẻ để gán người phụ trách, đặt mức ưu tiên, deadline và nhãn. Đổi cột hoặc đổi vị trí bằng cách kéo thả thẻ; tìm kiếm và lọc theo người phụ trách, ưu tiên khi board đã nhiều việc.',
  },
  {
    title: 'Mở thêm một tab để xem realtime',
    body: 'Cả nhóm thấy thay đổi cùng lúc: note, thẻ Kanban, con trỏ ai đang ở trên board và nhật ký hoạt động đều đồng bộ qua Socket.IO và MongoDB Change Streams.',
  },
  {
    title: 'Mời thành viên và chốt việc cuối buổi',
    body: 'Owner gửi link mời ngay trong board để thêm thành viên. Cuối buổi, mở tab Báo cáo để xem ý tưởng chờ xử lý và thẻ đang kẹt, hoặc mở trang Tổng kết để lưu lại biên bản buổi retro.',
  },
];

interface Shortcut {
  combos: string[][];
  action: string;
}

const DEMO_SHORTCUTS: Shortcut[] = [
  {
    combos: [['Tab'], ['Shift', 'Tab']],
    action:
      'Chuyển focus giữa các nút, giấy note và thẻ Kanban. Các phím bên dưới áp dụng cho phần tử đang focus.',
  },
  { combos: [['Enter']], action: 'Chọn giấy note đang focus.' },
  {
    combos: [['←'], ['→']],
    action: 'Với note: chuyển sang nhóm bên cạnh. Với thẻ Kanban: chuyển sang cột bên cạnh.',
  },
  { combos: [['↑'], ['↓']], action: 'Đổi thứ tự note trong nhóm hoặc thẻ trong cột.' },
  { combos: [['P']], action: 'Promote giấy note đang focus thành thẻ Kanban.' },
  { combos: [['V']], action: 'Bỏ phiếu cho giấy note đang focus nếu bạn còn phiếu.' },
];

const BOARD_SHORTCUTS: Shortcut[] = [
  {
    combos: [['Tab'], ['Shift', 'Tab']],
    action:
      'Di chuyển focus theo thứ tự. Trong hộp thoại, focus quay vòng bên trong và trở về nút đã mở khi đóng.',
  },
  {
    combos: [['Esc']],
    action: 'Đóng hộp thoại đang mở. Khi đang gõ trong ô tìm kiếm Kanban, phím này xoá từ khoá.',
  },
  {
    combos: [['←'], ['→']],
    action:
      'Trên thanh chia giữa bảng trắng và panel công việc: đổi độ rộng panel, mỗi bước 24px; giữ Shift để nhảy 80px.',
  },
  {
    combos: [['Home'], ['End']],
    action: 'Trên thanh chia: đưa panel công việc về hẹp nhất hoặc rộng nhất trong giới hạn cho phép.',
  },
  {
    combos: [['Enter']],
    action:
      'Trên thanh chia: trả panel về độ rộng mặc định. Trong ô tìm kiếm Kanban: áp dụng bộ lọc ngay. Ở nút hoặc link: kích hoạt như bình thường.',
  },
];

const DOCKER_COMMANDS = [
  { label: 'Lần đầu: build image rồi khởi động', command: 'docker compose up --build' },
  { label: 'Những lần sau: dùng image đã build', command: 'docker compose up' },
  { label: 'Seed lại dữ liệu board demo', command: 'npm run db:seed' },
];

const DOCKER_ADDRESSES = [
  { label: 'Web', value: 'http://localhost:3000', href: 'http://localhost:3000' },
  { label: 'API health', value: 'http://localhost:4000/api/v1/health', href: 'http://localhost:4000/api/v1/health' },
  { label: 'MongoDB', value: '127.0.0.1:27017' },
];

function Key({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-block rounded-[5px] border border-line bg-surface-2 px-1.5 py-0.5 font-sans text-[11.5px] font-semibold leading-[1.35] text-ink shadow-[0_1px_0_var(--c-line-strong)]">
      {children}
    </kbd>
  );
}

function KeyCombos({ combos }: { combos: string[][] }) {
  return (
    <div className="flex flex-wrap items-center gap-1">
      {combos.map((combo, comboIndex) => (
        <Fragment key={combo.join('+')}>
          {comboIndex > 0 ? (
            <span aria-hidden="true" className="px-0.5 text-[11px] text-ink-3">
              /
            </span>
          ) : null}
          <span className="inline-flex items-center gap-0.5">
            {combo.map((key, keyIndex) => (
              <Fragment key={key}>
                {keyIndex > 0 ? (
                  <span aria-hidden="true" className="text-[11px] text-ink-3">
                    +
                  </span>
                ) : null}
                <Key>{key}</Key>
              </Fragment>
            ))}
          </span>
        </Fragment>
      ))}
    </div>
  );
}

function ShortcutTable({ shortcuts, caption }: { shortcuts: Shortcut[]; caption: string }) {
  return (
    <table className="mt-4 w-full border-collapse text-left">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr className="border-b border-line">
          <th
            scope="col"
            className="w-[108px] pb-2 pr-3 text-[12px] font-semibold text-ink-3 sm:w-[148px]"
          >
            Phím
          </th>
          <th scope="col" className="pb-2 text-[12px] font-semibold text-ink-3">
            Thao tác
          </th>
        </tr>
      </thead>
      <tbody>
        {shortcuts.map((shortcut) => (
          <tr key={shortcut.combos.map((combo) => combo.join('+')).join('/')} className="border-b border-line last:border-b-0">
            <th scope="row" className="py-2.5 pr-3 align-top font-normal">
              <KeyCombos combos={shortcut.combos} />
            </th>
            <td className="py-2.5 align-top text-[13.5px] leading-relaxed text-ink-2">
              {shortcut.action}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function InlineLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-7 items-center rounded-[4px] text-[13.5px] font-semibold text-keep underline underline-offset-4 hover:text-ink"
    >
      {children}
    </Link>
  );
}

export function DocsContent() {
  return (
    <div className="bg-board">
      <section className="border-b border-line">
        <div className="mx-auto max-w-[1160px] px-5 pb-10 pt-12 sm:px-8 sm:pb-12 sm:pt-16">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-end lg:gap-12">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-2">
                <IconNote className="size-4 text-ink-3" />
                Hướng dẫn nhanh
              </p>
              <h1 className="mt-2.5 max-w-[19ch] font-display text-[34px] font-semibold leading-[1.08] tracking-[-0.02em] text-ink sm:text-[46px]">
                Từ giấy note đến task trong 5 phút.
              </h1>
              <p className="mt-4 max-w-[56ch] text-[15.5px] leading-relaxed text-ink-2">
                Làm theo luồng demo của NexTask: đăng nhập, viết ý tưởng lên bảng trắng, chấm
                phiếu, chuyển note thành thẻ Kanban rồi xem cả nhóm đồng bộ với nhau. Chỉ muốn
                xem trước? Bản demo chạy ngay trên trình duyệt, không cần tài khoản.
              </p>
              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
                <Link href="/demo" className={`${NOTE_BUTTON} w-full sm:w-auto`}>
                  <IconPlay className="size-3.5" />
                  Thử bản demo
                </Link>
                <Link href="/register" className="btn btn-secondary w-full sm:w-auto">
                  Tạo board miễn phí
                </Link>
              </div>
            </div>

            <aside className="note-paper max-w-[380px] rounded-[12px] p-5 shadow-[3px_4px_0_rgba(16,28,36,0.14)] lg:justify-self-end">
              <p className="font-hand text-[23px] leading-tight text-note-ink">
                Một vòng retro trọn vẹn
              </p>
              <ol className="mt-3 space-y-2 text-[13px] font-medium leading-relaxed text-note-ink">
                <li>Viết ý tưởng lên giấy note.</li>
                <li>Chấm phiếu để cả nhóm chọn việc.</li>
                <li>Promote note thành thẻ Kanban.</li>
                <li>Chốt việc ở tab Báo cáo và trang Tổng kết.</li>
              </ol>
            </aside>
          </div>
        </div>
      </section>

      <section
        id="luong-demo"
        aria-labelledby="luong-demo-title"
        className="scroll-mt-20 border-b border-line"
      >
        <div className="mx-auto max-w-[1160px] px-5 py-12 sm:px-8 sm:py-16">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_292px] lg:gap-12">
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-line pb-4">
                <h2
                  id="luong-demo-title"
                  className="font-display text-[28px] font-semibold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[34px]"
                >
                  Luồng demo trong 5 phút
                </h2>
                <p className="text-[13px] text-ink-3">Làm lần lượt từ trên xuống là xong.</p>
              </div>

              <ol className="mt-1">
                {GUIDE_STEPS.map((step, index) => (
                  <li
                    key={step.title}
                    className="grid grid-cols-[32px_minmax(0,1fr)] gap-3 border-b border-line py-4 last:border-b-0 sm:grid-cols-[40px_minmax(0,1fr)] sm:gap-4 sm:py-5"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-0.5 grid size-8 place-items-center rounded-[7px] border border-line bg-surface font-display text-[14px] font-semibold tabular-nums text-ink-2 shadow-[0_1px_0_var(--c-line)]"
                    >
                      {index + 1}
                    </span>
                    <div>
                      <h3 className="font-display text-[17px] font-semibold leading-snug tracking-[-0.01em] text-ink sm:text-[18px]">
                        {step.title}
                      </h3>
                      <p className="mt-1 max-w-[66ch] text-[14px] leading-relaxed text-ink-2 sm:text-[14.5px]">
                        {step.body}
                      </p>
                      {step.links ? (
                        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
                          {step.links.map((link) => (
                            <InlineLink key={link.href} href={link.href}>
                              {link.label}
                              <IconArrowRight className="ml-1 size-3.5" />
                            </InlineLink>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <aside className="lg:sticky lg:top-24 lg:self-start">
              <div className="rounded-[12px] border border-line bg-surface p-5 shadow-[var(--shadow-paper)]">
                <h2 className="font-display text-[17px] font-semibold tracking-[-0.01em] text-ink">
                  Ba thứ đáng nhớ
                </h2>
                <ul className="mt-3 space-y-3 text-[13.5px] leading-relaxed text-ink-2">
                  <li className="border-l-2 border-line-strong pl-3">
                    Hoàn tác promote trong 10 phút nếu lỡ tay.
                  </li>
                  <li className="border-l-2 border-line-strong pl-3">
                    Mỗi thành viên có ngân sách phiếu riêng, chỉnh trong Cài đặt board.
                  </li>
                  <li className="border-l-2 border-line-strong pl-3">
                    Nhật ký hoạt động của board được lưu tối đa 90 ngày.
                  </li>
                </ul>
                <p className="mt-4 border-t border-line pt-4 text-[13px] leading-relaxed text-ink-3">
                  Chưa có board?{' '}
                  <Link
                    href="/templates"
                    className="rounded-[4px] font-semibold text-keep underline underline-offset-4 hover:text-ink"
                  >
                    Chọn mẫu retro có sẵn
                  </Link>{' '}
                  để bắt đầu với khung Start / Stop / Continue hoặc 4Ls.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section
        id="phim-tat"
        aria-labelledby="phim-tat-title"
        className="scroll-mt-20 border-b border-line"
      >
        <div className="mx-auto max-w-[1160px] px-5 py-12 sm:px-8 sm:py-16">
          <div className="max-w-[58ch]">
            <h2
              id="phim-tat-title"
              className="font-display text-[28px] font-semibold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[34px]"
            >
              Phím tắt
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
              Làm nhanh bằng bàn phím trên bảng demo và khi làm việc trong board. Các phím này
              chỉ có tác dụng khi focus đang ở phần tử tương ứng.
            </p>
          </div>

          <div className="mt-7 grid gap-5 lg:grid-cols-2">
            <article className="rounded-[14px] border border-line bg-surface p-5 shadow-[var(--shadow-paper)] sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3 className="font-display text-[18px] font-semibold tracking-[-0.01em] text-ink">
                  Bảng demo
                  <span className="ml-1.5 font-sans text-[13px] font-medium text-ink-3">
                    /demo
                  </span>
                </h3>
                <Link
                  href="/demo"
                  className="inline-flex min-h-7 items-center rounded-[4px] text-[13px] font-semibold text-keep underline underline-offset-4 hover:text-ink"
                >
                  Mở demo
                </Link>
              </div>
              <ShortcutTable shortcuts={DEMO_SHORTCUTS} caption="Phím tắt trên bảng demo" />
            </article>

            <article className="rounded-[14px] border border-line bg-surface p-5 shadow-[var(--shadow-paper)] sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3 className="font-display text-[18px] font-semibold tracking-[-0.01em] text-ink">
                  Board làm việc
                  <span className="ml-1.5 font-sans text-[13px] font-medium text-ink-3">
                    /boards/…
                  </span>
                </h3>
                <Link
                  href="/boards"
                  className="inline-flex min-h-7 items-center rounded-[4px] text-[13px] font-semibold text-keep underline underline-offset-4 hover:text-ink"
                >
                  Mở board của bạn
                </Link>
              </div>
              <ShortcutTable shortcuts={BOARD_SHORTCUTS} caption="Phím tắt trong board làm việc" />
            </article>
          </div>

          <p className="mt-4 max-w-[74ch] text-[13px] leading-relaxed text-ink-3">
            Bảng trắng dùng tldraw nên vẫn có phím tắt công cụ mặc định của tldraw. Kéo thả trên
            Kanban dùng chuột hoặc cảm ứng; các nút trong thẻ luôn hiện để bàn phím và màn hình
            cảm ứng dùng được.
          </p>
        </div>
      </section>

      <section
        id="docker"
        aria-labelledby="docker-title"
        className="scroll-mt-20 border-b border-line"
      >
        <div className="mx-auto max-w-[1160px] px-5 py-12 sm:px-8 sm:py-16">
          <div className="max-w-[60ch]">
            <h2
              id="docker-title"
              className="font-display text-[28px] font-semibold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[34px]"
            >
              Chạy bằng Docker
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
              Web, API và MongoDB replica set chạy chung trong Docker Compose. Bạn chỉ cần cài
              Docker Desktop hoặc Docker Engine kèm Docker Compose; Node.js chỉ cần khi chạy
              ngoài container.
            </p>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-10">
            <div className="space-y-3">
              {DOCKER_COMMANDS.map((item) => (
                <figure
                  key={item.command}
                  className="overflow-hidden rounded-[10px] border border-line bg-surface"
                >
                  <figcaption className="border-b border-line bg-surface-2 px-4 py-2 text-[12.5px] font-semibold text-ink-2">
                    {item.label}
                  </figcaption>
                  <pre className="scroll-slim overflow-x-auto px-4 py-3.5 text-[13px] leading-relaxed text-ink">
                    <code>{item.command}</code>
                  </pre>
                </figure>
              ))}
            </div>

            <div className="rounded-[14px] border border-line bg-surface p-5 shadow-[var(--shadow-paper)] sm:p-6">
              <h3 className="font-display text-[17px] font-semibold tracking-[-0.01em] text-ink">
                Địa chỉ mặc định
              </h3>
              <dl className="mt-3 divide-y divide-line border-y border-line">
                {DOCKER_ADDRESSES.map((address) => (
                  <div
                    key={address.label}
                    className="flex flex-col gap-0.5 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                  >
                    <dt className="text-[13px] text-ink-3">{address.label}</dt>
                    <dd className="break-all text-[13.5px] font-semibold text-ink">
                      {address.href ? (
                        <a
                          href={address.href}
                          className="rounded-[4px] underline decoration-line-strong underline-offset-4 hover:decoration-ink"
                        >
                          {address.value}
                        </a>
                      ) : (
                        <span className="tabular-nums">{address.value}</span>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-[13px] leading-relaxed text-ink-3">
                Compose chạy migration trước khi khởi động API. Không dùng seed hoặc tài khoản
                demo khi triển khai production.
              </p>
              <a
                href={`${githubRepoUrl}#readme`}
                target="_blank"
                rel="noreferrer noopener"
                className="mt-4 inline-flex min-h-8 items-center gap-1 rounded-[4px] text-[13px] font-semibold text-ink-2 underline underline-offset-4 hover:text-ink"
              >
                Đọc README đầy đủ trên GitHub
                <IconExternal className="size-3" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1160px] px-5 py-12 sm:px-8 sm:py-16">
        <div className="flex flex-col gap-5 rounded-[20px] border border-line bg-surface p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <h2 className="font-display text-[23px] font-semibold leading-tight tracking-[-0.015em] text-ink sm:text-[27px]">
              Bắt đầu từ một tờ note.
            </h2>
            <p className="mt-2 max-w-[54ch] text-[14px] leading-relaxed text-ink-2">
              Thử bản demo không cần tài khoản, hoặc tạo board thật để cả nhóm cùng viết, chấm
              phiếu và chốt việc.
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row sm:items-center">
            <Link href="/demo" className="btn btn-secondary">
              Thử bản demo
            </Link>
            <Link href="/register" className={NOTE_BUTTON}>
              Tạo board miễn phí
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
