import { BrandMark } from '../../components/brand-mark';

function Pulse({ className }: { className: string }) {
  return (
    <div aria-hidden="true" className={`bg-surface-2 motion-safe:animate-pulse ${className}`} />
  );
}

function CardSkeleton() {
  return (
    <div className="overflow-hidden rounded-[12px] border border-line bg-surface shadow-[var(--shadow-paper)]">
      <div className="h-[68px] border-b border-line bg-surface-2 motion-safe:animate-pulse" />
      <div className="p-4 pt-3.5">
        <Pulse className="h-5 w-3/5 rounded-[5px]" />
        <div className="mt-2.5 flex gap-2">
          <Pulse className="h-4 w-16 rounded-[5px]" />
          <Pulse className="h-4 w-20 rounded-[5px]" />
        </div>
        <div className="mt-3.5 grid grid-cols-4 gap-1.5">
          {Array.from({ length: 4 }).map((_, index) => (
            <Pulse key={index} className="h-10 rounded-[5px]" />
          ))}
        </div>
        <Pulse className="mt-3 h-3 w-full rounded-[4px]" />
        <Pulse className="mt-1.5 h-1.5 w-full rounded-full" />
        <div className="mt-4 flex items-center justify-between border-t border-line/70 pt-3">
          <div className="flex -space-x-1.5">
            {Array.from({ length: 3 }).map((_, index) => (
              <span
                key={index}
                aria-hidden="true"
                className="size-6 rounded-full border border-line bg-surface-2 ring-2 ring-surface motion-safe:animate-pulse"
              />
            ))}
          </div>
          <Pulse className="h-7 w-24 rounded-[6px]" />
        </div>
      </div>
    </div>
  );
}

function SidePanelSkeleton({ lines }: { lines: number }) {
  return (
    <div className="rounded-[10px] border border-line bg-surface p-4">
      <Pulse className="h-5 w-36 rounded-[5px]" />
      <div className="mt-3.5 flex flex-col gap-3">
        {Array.from({ length: lines }).map((_, index) => (
          <div key={index}>
            <Pulse className="h-3.5 w-4/5 rounded-[4px]" />
            <Pulse className="mt-1.5 h-3 w-1/2 rounded-[4px]" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Skeleton đúng bố cục dashboard: header, lời chào, 4 thẻ số liệu, lưới board và cột phải. */
export default function BoardsLoading() {
  return (
    <main className="min-h-screen bg-board" aria-busy="true" aria-live="polite">
      <span className="sr-only">Đang tải bảng điều khiển…</span>

      <header className="border-b border-line bg-board/95">
        <div className="mx-auto flex h-14 w-full max-w-[1280px] items-center gap-3 px-4 sm:px-6 lg:px-8">
          <span aria-hidden="true" className="inline-flex text-ink">
            <BrandMark />
          </span>
          <Pulse className="mx-auto hidden h-9 w-full max-w-[420px] rounded-[8px] border border-line md:block" />
          <div aria-hidden="true" className="ml-auto flex items-center gap-2">
            <Pulse className="h-8 w-[96px] rounded-[7px]" />
            <Pulse className="h-8 w-8 rounded-[7px]" />
            <Pulse className="h-8 w-8 rounded-full" />
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-[1280px] px-4 pb-12 pt-6 sm:px-6 sm:pt-8 lg:px-8">
        <Pulse className="h-8 w-[280px] max-w-full rounded-[6px]" />
        <Pulse className="mt-3 h-4 w-[400px] max-w-full rounded-[5px]" />

        <div
          aria-hidden="true"
          className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-6 sm:grid-cols-4 sm:gap-3"
        >
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="rounded-[10px] border border-line bg-surface px-3.5 py-3">
              <Pulse className="h-3 w-20 rounded-[4px]" />
              <Pulse className="mt-2 h-6 w-12 rounded-[5px]" />
              <Pulse className="mt-2 h-3 w-24 rounded-[4px]" />
            </div>
          ))}
        </div>

        <div
          aria-hidden="true"
          className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,320px)] lg:gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,340px)]"
        >
          <section className="min-w-0">
            <div className="flex items-baseline justify-between gap-3">
              <Pulse className="h-6 w-44 rounded-[5px]" />
              <Pulse className="h-3 w-14 rounded-[4px]" />
            </div>
            <Pulse className="mt-3 h-[46px] w-full rounded-[10px] border border-line" />
            <div className="mt-3 grid items-stretch gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {Array.from({ length: 4 }).map((_, index) => (
                <CardSkeleton key={index} />
              ))}
            </div>
          </section>

          <aside className="flex flex-col gap-4 lg:pt-4">
            <div className="h-[380px] rounded-[12px] border border-note-line bg-note-paper/70 motion-safe:animate-pulse" />
            <SidePanelSkeleton lines={5} />
            <SidePanelSkeleton lines={5} />
          </aside>
        </div>
      </div>
    </main>
  );
}
