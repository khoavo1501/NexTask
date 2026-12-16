'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { IconNote, IconRefresh } from './icons';

type Stage = 'idle' | 'flying' | 'done';

interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

const NOTE_TITLE = 'Chốt scope trong ngày';

export function PromoteDemo() {
  const [stage, setStage] = useState<Stage>('idle');
  const [ghost, setGhost] = useState<{ from: Box; to: Box } | null>(null);
  const stageRef = useRef<Stage>('idle');
  stageRef.current = stage;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sourceRef = useRef<HTMLDivElement | null>(null);
  const slotRef = useRef<HTMLDivElement | null>(null);
  const ghostRef = useRef<HTMLDivElement | null>(null);
  const autoPlayedRef = useRef(false);

  const play = useCallback(() => {
    if (stageRef.current === 'flying') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setGhost(null);
      setStage('done');
      return;
    }
    const source = sourceRef.current;
    const slot = slotRef.current;
    const container = containerRef.current;
    if (!source || !slot || !container) {
      setStage('done');
      return;
    }
    setStage('flying');
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const c = container.getBoundingClientRect();
        const s = source.getBoundingClientRect();
        const t = slot.getBoundingClientRect();
        setGhost({
          from: { left: s.left - c.left, top: s.top - c.top, width: s.width, height: s.height },
          to: { left: t.left - c.left, top: t.top - c.top, width: t.width, height: t.height },
        });
      });
    });
  }, []);

  const replay = useCallback(() => {
    if (stageRef.current === 'flying') return;
    setStage('idle');
    requestAnimationFrame(() => requestAnimationFrame(() => play()));
  }, [play]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || autoPlayedRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting) && !autoPlayedRef.current) {
          autoPlayedRef.current = true;
          observer.disconnect();
          window.setTimeout(() => play(), 750);
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(container);
    return () => observer.disconnect();
  }, [play]);

  useEffect(() => {
    if (!ghost) return;
    const node = ghostRef.current;
    if (!node) return;
    const { from, to } = ghost;
    const startX = from.left;
    const startY = from.top;
    const endX = to.left + to.width / 2 - from.width * 0.32;
    const endY = to.top + to.height / 2 - from.height * 0.32;
    const dx = endX - startX;
    const dy = endY - startY;
    let finished = false;
    const done = () => {
      if (finished) return;
      finished = true;
      setGhost(null);
      setStage('done');
    };
    const animation = node.animate(
      [
        { transform: `translate(${startX}px, ${startY}px) rotate(-2deg) scale(1)`, opacity: 1 },
        {
          transform: `translate(${startX + dx * 0.5}px, ${startY + dy * 0.5 - 30}px) rotate(3deg) scale(0.82)`,
          opacity: 1,
          offset: 0.55,
        },
        { transform: `translate(${endX}px, ${endY}px) rotate(0deg) scale(0.4)`, opacity: 0.95 },
      ],
      { duration: 700, easing: 'cubic-bezier(0.3, 0.7, 0.3, 1)', fill: 'forwards' },
    );
    animation.addEventListener('finish', done);
    animation.addEventListener('cancel', done);
    const timer = window.setTimeout(done, 1000);
    return () => {
      finished = true;
      window.clearTimeout(timer);
      animation.removeEventListener('finish', done);
      animation.removeEventListener('cancel', done);
      animation.cancel();
    };
  }, [ghost]);

  return (
    <div ref={containerRef} className="relative select-none">
      <div className="grid grid-cols-[minmax(0,1.12fr)_minmax(112px,0.88fr)] gap-2 rounded-[12px] border border-line bg-surface p-2.5 shadow-[var(--shadow-paper)] sm:gap-3 sm:p-3.5">
        {/* Bảng trắng thu nhỏ */}
        <div className="relative overflow-hidden rounded-[8px] border border-[#dbe2dc] bg-[#f5f7f3] p-2.5 text-[#16242d]">
          <p className="text-[10.5px] font-semibold text-[#5f6e77]">Bảng trắng</p>
          <div className="mt-2 flex flex-wrap gap-1.5" aria-hidden="true">
            {[
              { name: 'Start', color: 'var(--c-start)' },
              { name: 'Stop', color: 'var(--c-stop)' },
              { name: 'Continue', color: 'var(--c-continue)' },
            ].map((frame) => (
              <span
                key={frame.name}
                className="inline-flex items-center gap-1 rounded-[4px] border border-[#d5ddd6] bg-white/75 px-1.5 py-0.5 text-[10px] font-semibold text-[#2a3942]"
              >
                <span className="size-1.5 rounded-full" style={{ backgroundColor: frame.color }} />
                {frame.name}
              </span>
            ))}
          </div>

          <div className="mt-3 flex items-start gap-2">
            <div
              ref={sourceRef}
              className={`note-snippet relative min-w-[104px] max-w-[164px] shrink-0 -rotate-1 p-2 ${
                stage === 'flying' ? 'opacity-0' : 'opacity-100'
              }`}
            >
              <span className="block font-hand text-[16px] leading-[1.15] sm:text-[18px]">
                {NOTE_TITLE}
              </span>
              <span className="mt-1.5 flex items-center gap-1">
                {[0, 1, 2].map((dot) => (
                  <span
                    key={dot}
                    className="size-1.5 rounded-full bg-[#b93131] opacity-80"
                    aria-hidden="true"
                  />
                ))}
                <span className="ml-1 text-[10px] font-medium text-note-ink-soft">3 phiếu</span>
              </span>
              <span
                aria-hidden="true"
                className={`canvas-chip-ok absolute -bottom-2 left-1 right-1 rounded-[3px] px-1 py-0.5 text-center text-[9.5px] font-semibold ${
                  stage === 'done' ? 'visible' : 'invisible'
                }`}
              >
                Đã thành task
              </span>
            </div>
            <div className="flex flex-1 flex-col gap-1.5 pt-1" aria-hidden="true">
              <span className="h-3.5 w-4/5 rounded-[3px] bg-[#a9d4f5]" />
              <span className="h-3.5 w-3/5 rounded-[3px] bg-[#b7dfbf]" />
              <span className="h-3.5 w-2/3 rounded-[3px] bg-[#f1d27a]" />
              <span className="h-3.5 w-1/2 rounded-[3px] bg-[#b7dfbf]" />
            </div>
          </div>
        </div>

        {/* Cột Kanban thu nhỏ */}
        <div className="flex flex-col rounded-[8px] border border-line bg-surface-2 p-2">
          <p className="flex items-center justify-between text-[10.5px] font-semibold text-ink-2">
            <span>Cần làm</span>
            <span className="rounded-[3px] border border-line bg-surface px-1 text-[10px] tabular-nums">
              {stage === 'done' ? 2 : 1}
            </span>
          </p>
          <div className="mt-1.5 rounded-[5px] border border-line bg-surface px-1.5 py-1">
            <p className="text-[10px] font-semibold text-high">Cao</p>
            <p className="text-[11px] font-medium leading-tight text-ink">Chuẩn bị agenda</p>
          </div>
          <div
            ref={slotRef}
            className={`mt-1.5 flex min-h-[64px] flex-1 flex-col rounded-[5px] border border-dashed p-1 ${
              stage === 'done' ? 'border-transparent' : 'border-line-strong'
            }`}
          >
            {stage === 'done' ? (
              <div className="promote-landed relative rounded-[5px] border border-line bg-surface py-1 pl-2 pr-1.5">
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 w-[3px] rounded-l-[5px] bg-keep"
                />
                <p className="text-[10px] font-semibold text-keep">Trung bình</p>
                <p className="text-[11px] font-medium leading-tight text-ink">{NOTE_TITLE}</p>
                <p className="mt-0.5 flex items-center gap-1 text-[9.5px] text-ink-2">
                  <IconNote className="size-2.5" />
                  Từ note
                </p>
              </div>
            ) : (
              <p className="m-auto text-center text-[10px] leading-tight text-ink-3">
                {stage === 'flying' ? 'Đang nhận note…' : 'Chưa có task'}
              </p>
            )}
          </div>
          <p aria-hidden="true" className="mt-1.5 flex items-center gap-1 text-[10px] text-ink-3">
            <span className="size-1.5 rounded-full bg-ink-3/50" />
            Đang làm
            <span className="ml-auto tabular-nums">0</span>
          </p>
        </div>
      </div>

      {ghost ? (
        <div
          ref={ghostRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 z-20 flex flex-col justify-between overflow-hidden rounded-[4px] border border-note-line bg-note-paper p-2 text-note-ink shadow-[3px_5px_0_rgba(16,28,36,0.16),0_14px_26px_-12px_rgba(16,28,36,0.45)] will-change-transform"
          style={{ width: ghost.from.width, height: ghost.from.height }}
        >
          <span className="font-hand text-[16px] leading-[1.15] sm:text-[18px]">{NOTE_TITLE}</span>
          <span className="flex items-center gap-1">
            {[0, 1, 2].map((dot) => (
              <span key={dot} className="size-1.5 rounded-full bg-[#b93131] opacity-80" />
            ))}
          </span>
        </div>
      ) : null}

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
        {stage === 'done' ? (
          <button type="button" onClick={replay} className="btn btn-secondary btn-sm">
            <IconRefresh className="size-3.5" />
            Xem lại
          </button>
        ) : (
          <button
            type="button"
            onClick={play}
            disabled={stage === 'flying'}
            className="btn btn-primary btn-sm"
          >
            {stage === 'flying' ? 'Đang chuyển…' : 'Chuyển thành task'}
          </button>
        )}
        <span className="text-[12px] text-ink-3">
          {stage === 'done'
            ? 'Ghi chú đã nằm trong Kanban.'
            : stage === 'flying'
              ? 'Note đang bay sang Kanban…'
              : 'Thử thao tác đặc trưng của NexTask.'}
        </span>
      </div>
      <p className="sr-only" aria-live="polite">
        {stage === 'done'
          ? 'Ghi chú “Chốt scope trong ngày” đã được chuyển thành task trong cột Cần làm.'
          : ''}
      </p>
    </div>
  );
}
