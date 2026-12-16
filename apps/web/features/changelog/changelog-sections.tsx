import Link from 'next/link';
import { IconArrowRight, IconExternal } from '../../components/icons';
import { InlineCode } from '../../components/inline-code';
import { githubRepoUrl } from '../../lib/site';
import { CHANGELOG_KIND_LABELS, CHANGELOG_RELEASES, type ChangelogKind } from './changelog-data';

const KIND_TONE: Record<ChangelogKind, string> = {
  added: 'border-go/30 bg-go/10 text-go',
  fixed: 'border-keep/30 bg-keep/10 text-keep',
  changed: 'border-high/30 bg-high/10 text-high',
  removed: 'border-halt/30 bg-halt/10 text-halt',
};

const DOC_LINKS = [
  {
    file: 'docs/session-log.md',
    title: 'Lịch sử phiên và giai đoạn',
    body: 'Nhật ký từng phase, kết quả test và quyết định phát hành.',
    href: `${githubRepoUrl}/blob/main/docs/session-log.md`,
  },
  {
    file: 'git tags',
    title: 'Các thẻ phiên bản',
    body: 'Tag annotated từ v0.2.0 đến v1.0 trên GitHub.',
    href: `${githubRepoUrl}/tags`,
  },
  {
    file: 'git log main',
    title: 'Lịch sử commit',
    body: 'Toàn bộ commit trên nhánh main, gồm các bản chưa gắn tag như 1.0.1.',
    href: `${githubRepoUrl}/commits/main`,
  },
  {
    file: 'docs/architecture.md',
    title: 'Kiến trúc và quyết định',
    body: 'Mô hình dữ liệu, transaction, index và các đánh đổi của v1.',
    href: `${githubRepoUrl}/blob/main/docs/architecture.md`,
  },
] as const;

export function ChangelogTimeline() {
  return (
    <section id="phien-ban" aria-labelledby="phien-ban-title" className="scroll-mt-20 bg-board">
      <div className="mx-auto max-w-[1160px] px-5 py-10 sm:px-8 sm:py-14">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <div>
            <h2
              id="phien-ban-title"
              className="font-display text-[26px] font-semibold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[32px]"
            >
              Từng bản đã phát hành.
            </h2>
            <p className="mt-2 max-w-[54ch] text-[14px] leading-relaxed text-ink-2">
              {CHANGELOG_RELEASES.length} bản từ 0.2.0 đến 1.0.1, xếp từ mới nhất xuống cũ nhất.
              Ngày tính theo commit phát hành.
            </p>
          </div>

          <nav aria-label="Chọn nhanh phiên bản">
            <ul className="flex flex-wrap gap-2">
              {CHANGELOG_RELEASES.map((release) => (
                <li key={release.anchor}>
                  <a
                    href={`#${release.anchor}`}
                    aria-label={`Chuyển tới bản ${release.version}`}
                    className={`inline-flex h-9 items-center rounded-full border px-3 text-[12.5px] font-semibold tabular-nums transition-colors ${
                      release.current
                        ? 'border-note-line bg-note-paper text-note-ink hover:bg-note'
                        : 'border-line bg-surface text-ink-2 hover:border-line-strong hover:text-ink'
                    }`}
                  >
                    {release.version}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <ol aria-label="Lịch sử phát hành" className="mt-8 border-t border-line">
          {CHANGELOG_RELEASES.map((release) => (
            <li
              key={release.version}
              id={release.anchor}
              className="scroll-mt-24 grid gap-5 border-b border-line py-9 lg:grid-cols-[minmax(0,210px)_minmax(0,1fr)] lg:gap-10 lg:py-11"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-[28px] font-semibold leading-none tracking-[-0.02em] text-ink sm:text-[32px]">
                    {release.version}
                  </h2>
                  {release.current ? (
                    <span className="inline-flex items-center rounded-[5px] border border-note-line bg-note-paper px-2 py-1 text-[11px] font-semibold leading-none text-note-ink">
                      Bản hiện tại
                    </span>
                  ) : null}
                </div>

                <p className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px] text-ink-3">
                  <time dateTime={release.date} className="tabular-nums">
                    {release.dateLabel}
                  </time>
                  <span aria-hidden="true">·</span>
                  {release.tag ? (
                    <span className="font-mono text-[11.5px]">tag {release.tag}</span>
                  ) : (
                    <span>chưa gắn tag</span>
                  )}
                </p>

                <a
                  href={`${githubRepoUrl}/commit/${release.commit}`}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={`Xem commit ${release.commit} của bản ${release.version} trên GitHub`}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-[4px] font-mono text-[12px] text-keep underline underline-offset-4 hover:text-ink"
                >
                  commit {release.commit}
                  <IconExternal className="size-3" />
                </a>
              </div>

              <div className="relative min-w-0 border-l border-line pl-5 sm:pl-6">
                <span
                  aria-hidden="true"
                  className={`absolute -left-[5.5px] top-[9px] size-2.5 rounded-full border-2 border-board ${
                    release.current ? 'bg-note-line' : 'bg-line-strong'
                  }`}
                />

                <p className="max-w-[62ch] text-[15px] font-medium leading-relaxed text-ink">
                  {release.summary}
                </p>

                <div className="mt-5 space-y-5">
                  {release.groups.map((group) => (
                    <div key={group.kind}>
                      <h3
                        className={`inline-flex items-center rounded-[4px] border px-1.5 py-0.5 text-[11px] font-semibold leading-tight ${KIND_TONE[group.kind]}`}
                      >
                        {CHANGELOG_KIND_LABELS[group.kind]}
                      </h3>
                      <ul className="mt-2.5 space-y-2">
                        {group.items.map((item, index) => (
                          <li
                            key={index}
                            className="flex gap-2.5 text-[14px] leading-relaxed text-ink-2"
                          >
                            <span
                              aria-hidden="true"
                              className="mt-[8px] size-1.5 shrink-0 rounded-full bg-line-strong"
                            />
                            <span className="min-w-0 break-words">
                              <InlineCode text={item} />
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </li>
          ))}
        </ol>

        <p className="mt-5 max-w-[72ch] text-[12.5px] leading-relaxed text-ink-3">
          Trước 0.2.0 là bản dựng nền <span className="font-mono">0.1.0</span> ngày 28/10/2026
          (Phase 0–1: workspace, Docker Compose, replica set, Promote đầu tiên), chưa gắn tag.
        </p>
      </div>
    </section>
  );
}

export function ChangelogSources() {
  return (
    <section aria-labelledby="nguon-changelog-title" className="border-t border-line bg-surface/40">
      <div className="mx-auto max-w-[1160px] px-5 py-14 sm:px-8 sm:py-16">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.75fr)] lg:items-end lg:gap-12">
          <h2
            id="nguon-changelog-title"
            className="max-w-[20ch] font-display text-[26px] font-semibold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[32px]"
          >
            Sổ này lấy từ đâu.
          </h2>
          <p className="max-w-[50ch] text-[14.5px] leading-relaxed text-ink-2 lg:justify-self-end">
            Không có số liệu tự đặt ra: mỗi dòng trên đây đối chiếu được với commit, tag hoặc ghi
            chép trong repo.
          </p>
        </div>

        <ul className="mt-7 grid gap-3 sm:grid-cols-2">
          {DOC_LINKS.map((link) => (
            <li key={link.href} className="min-w-0">
              <a
                href={link.href}
                target="_blank"
                rel="noreferrer noopener"
                className="group flex h-full flex-col rounded-[12px] border border-line bg-surface p-4 transition-colors hover:border-line-strong sm:p-5"
              >
                <span className="flex items-center justify-between gap-3">
                  <span className="break-all font-mono text-[11.5px] text-ink-3">{link.file}</span>
                  <IconExternal className="size-3.5 shrink-0 text-ink-3 transition-colors group-hover:text-ink" />
                </span>
                <span className="mt-2 font-display text-[18px] font-semibold leading-snug tracking-[-0.01em] text-ink">
                  {link.title}
                </span>
                <span className="mt-1.5 text-[13.5px] leading-relaxed text-ink-2">{link.body}</span>
              </a>
            </li>
          ))}
        </ul>

        <p className="mt-7 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-[14px] text-ink-2">
          <span>Muốn biết việc gì đang làm và ý tưởng còn để ngỏ?</span>
          <Link
            href="/roadmap"
            className="inline-flex items-center gap-1 rounded-[4px] font-semibold text-keep underline underline-offset-4 hover:text-ink"
          >
            Xem lộ trình
            <IconArrowRight className="size-3.5" />
          </Link>
        </p>
      </div>
    </section>
  );
}
