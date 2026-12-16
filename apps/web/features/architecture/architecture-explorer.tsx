'use client';

import { useEffect, useState } from 'react';
import {
  IconArrowLeft,
  IconArrowRight,
  IconExternal,
  IconPlay,
  IconX,
} from '../../components/icons';
import {
  ARCH_NODES,
  FLOW_STEPS,
  FLOW_STEP_MS,
  type ArchitectureNodeId,
  type PacketEdge,
  type VisualEdge,
} from './architecture-data';
import styles from './architecture-explorer.module.css';
import { InlineCode } from '../../components/inline-code';

interface EdgeDef {
  d: string;
  label: string;
  left: string;
  top: string;
  dashed?: boolean;
  markerStart?: boolean;
}

const EDGES: Record<VisualEdge, EdgeDef> = {
  ssr: {
    d: 'M 340 105 L 660 105',
    label: 'SSR và REST',
    left: '50%',
    top: '17.5%',
  },
  internal: {
    d: 'M 810 170 L 810 430',
    label: 'fetch nội bộ',
    left: '81%',
    top: '50%',
  },
  rest: {
    d: 'M 340 110 L 660 440',
    label: 'REST',
    left: '50%',
    top: '45.8%',
  },
  socket: {
    d: 'M 660 525 L 340 150',
    label: 'Socket.IO',
    left: '50%',
    top: '56.25%',
    dashed: true,
    markerStart: true,
  },
  mongoWrite: {
    d: 'M 660 475 L 340 475',
    label: 'Mongoose',
    left: '50%',
    top: '79.17%',
  },
  changeStream: {
    d: 'M 340 520 L 660 520',
    label: 'Change Streams',
    left: '50%',
    top: '86.67%',
    dashed: true,
  },
};

const EDGE_ORDER: VisualEdge[] = [
  'ssr',
  'internal',
  'rest',
  'socket',
  'mongoWrite',
  'changeStream',
];

const PACKET_PATHS: Record<PacketEdge, string> = {
  restRequest: 'M 340 110 L 660 440',
  restResponse: 'M 660 440 L 340 110',
  mongoWrite: 'M 660 475 L 340 475',
  changeStream: 'M 340 520 L 660 520',
  socket: 'M 660 525 L 340 150',
};

const NODE_ORDER: ArchitectureNodeId[] = ['browser', 'web', 'mongo', 'api'];

const NODE_POS: Record<ArchitectureNodeId, { left: string; top: string }> = {
  browser: { left: '4%', top: '6.67%' },
  web: { left: '66%', top: '6.67%' },
  mongo: { left: '4%', top: '71.67%' },
  api: { left: '66%', top: '71.67%' },
};

export function ArchitectureExplorer() {
  const [pinned, setPinned] = useState<ArchitectureNodeId>('browser');
  const [hovered, setHovered] = useState<ArchitectureNodeId | null>(null);
  const [focused, setFocused] = useState<ArchitectureNodeId | null>(null);
  const [flowIndex, setFlowIndex] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!isPlaying || flowIndex === null) return;

    const timer = window.setTimeout(() => {
      if (flowIndex >= FLOW_STEPS.length - 1) {
        setIsPlaying(false);
        return;
      }
      setFlowIndex(flowIndex + 1);
    }, FLOW_STEP_MS);

    return () => window.clearTimeout(timer);
  }, [isPlaying, flowIndex]);

  const activeNodeId = hovered ?? focused ?? pinned;
  const activeNode = ARCH_NODES[activeNodeId];
  const activeStep = flowIndex === null ? null : FLOW_STEPS[flowIndex];
  const flowNodes = activeStep?.nodes ?? [];
  const activeEdge = activeStep?.visualEdge ?? null;
  const packetPath =
    activeStep?.packetEdge && !reducedMotion ? PACKET_PATHS[activeStep.packetEdge] : null;

  function handlePlayToggle() {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    setFlowIndex(0);
    setIsPlaying(true);
  }

  function handleStep(delta: number) {
    setIsPlaying(false);
    setFlowIndex((current) => {
      const base = current ?? 0;
      return Math.max(0, Math.min(FLOW_STEPS.length - 1, base + delta));
    });
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.32fr)_minmax(0,0.78fr)] lg:items-start">
      <p className="sr-only">
        Sơ đồ gồm bốn khối: Trình duyệt, Next.js web, Express API và MongoDB replica set. Trình
        duyệt nhận SSR và gọi REST tới Next.js web; Next.js web fetch nội bộ tới Express API; Trình
        duyệt gọi REST và Socket.IO tới Express API; Express API dùng Mongoose ghi vào MongoDB;
        MongoDB phát Change Streams trở lại Express API.
      </p>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] font-medium text-ink-3">
            <span className="inline-flex items-center gap-2">
              <span aria-hidden="true" className="h-0 w-6 border-t-2 border-line-strong" />
              Nét liền: request &amp; ghi DB
            </span>
            <span className="inline-flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-0 w-6 border-t-2 border-dashed border-line-strong"
              />
              Nét đứt: realtime
            </span>
          </div>

          <button
            type="button"
            onClick={handlePlayToggle}
            className="btn shrink-0 border-note-line bg-note text-note-ink shadow-[2px_2px_0_rgba(16,28,36,0.16)] hover:bg-note-paper hover:text-note-ink"
          >
            {isPlaying ? <IconX className="size-4" /> : <IconPlay className="size-4" />}
            {isPlaying ? 'Dừng phát lại' : 'Phát lại luồng'}
          </button>
        </div>

        <div role="group" aria-label="Sơ đồ kiến trúc tương tác" className={`${styles.stage} mt-3`}>
          <svg
            aria-hidden="true"
            className={styles.svg}
            viewBox="0 0 1000 600"
            preserveAspectRatio="none"
            focusable="false"
          >
            <defs>
              <marker
                id="arch-arrow"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="8"
                markerHeight="8"
                markerUnits="userSpaceOnUse"
                orient="auto-start-reverse"
              >
                <path d="M 1.2 1.8 L 8 5 L 1.2 8.2" className={styles.markerPath} />
              </marker>
              <marker
                id="arch-arrow-active"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="8"
                markerHeight="8"
                markerUnits="userSpaceOnUse"
                orient="auto-start-reverse"
              >
                <path
                  d="M 1.2 1.8 L 8 5 L 1.2 8.2"
                  className={`${styles.markerPath} ${styles.markerActive}`}
                />
              </marker>
            </defs>

            {EDGE_ORDER.map((key) => {
              const edge = EDGES[key];
              const isActive = activeEdge === key;
              const isDim = flowIndex !== null && !isActive;
              const marker = isActive ? 'url(#arch-arrow-active)' : 'url(#arch-arrow)';

              return (
                <path
                  key={key}
                  d={edge.d}
                  vectorEffect="non-scaling-stroke"
                  className={[
                    styles.edge,
                    edge.dashed ? styles.edgeDashed : '',
                    isActive ? styles.edgeActive : '',
                    isDim ? styles.edgeDim : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  markerEnd={marker}
                  markerStart={edge.markerStart ? marker : undefined}
                />
              );
            })}

            {packetPath ? (
              <g key={activeStep?.id}>
                <circle r="12" className={styles.packetHalo} />
                <circle r="5" className={styles.packetDot} />
                <animateMotion
                  path={packetPath}
                  dur="1.5s"
                  fill="freeze"
                  calcMode="spline"
                  keyTimes="0;1"
                  keySplines="0.3 0 0.7 1"
                />
              </g>
            ) : null}
          </svg>

          {EDGE_ORDER.map((key) => (
            <span
              key={key}
              aria-hidden="true"
              className={styles.edgeLabel}
              style={{ left: EDGES[key].left, top: EDGES[key].top }}
            >
              {EDGES[key].label}
            </span>
          ))}

          {NODE_ORDER.map((id) => {
            const node = ARCH_NODES[id];
            const isCurrent = activeNodeId === id;
            const isFlow = flowIndex !== null && flowNodes.includes(id);

            return (
              <button
                key={id}
                type="button"
                aria-pressed={pinned === id}
                aria-controls="node-panel"
                style={NODE_POS[id]}
                onMouseEnter={() => setHovered(id)}
                onMouseLeave={() => setHovered((current) => (current === id ? null : current))}
                onFocus={() => {
                  setHovered(null);
                  setFocused(id);
                }}
                onBlur={() => setFocused((current) => (current === id ? null : current))}
                onClick={() => setPinned(id)}
                className={[
                  styles.node,
                  isCurrent ? styles.nodeCurrent : '',
                  isFlow ? styles.nodeFlow : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                <span className={styles.nodeTitle}>{node.diagramTitle}</span>
                <span className={styles.nodeSub}>{node.diagramSub}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-3 rounded-[12px] border border-line bg-surface p-4 sm:p-5">
          <ol aria-hidden="true" className="flex gap-1.5">
            {FLOW_STEPS.map((flowStep, index) => (
              <li
                key={flowStep.id}
                className={`h-1 flex-1 rounded-full transition-colors ${
                  flowIndex !== null && index <= flowIndex ? 'bg-keep' : 'bg-line'
                }`}
              />
            ))}
          </ol>

          <div aria-live="polite" aria-atomic="true" className="mt-3">
            {activeStep && flowIndex !== null ? (
              <>
                <p className="text-[12px] font-semibold text-keep">
                  Bước {flowIndex + 1}/{FLOW_STEPS.length}
                  {isPlaying ? ' · Đang phát' : ' · Đã dừng'}
                </p>
                <p className="mt-1 font-display text-[17px] font-semibold leading-snug tracking-[-0.01em] text-ink sm:text-[18px]">
                  {activeStep.title}
                </p>
                <p className="mt-1.5 max-w-[66ch] text-[13.5px] leading-relaxed text-ink-2">
                  {activeStep.body}
                </p>
              </>
            ) : (
              <p className="max-w-[66ch] text-[13.5px] leading-relaxed text-ink-2">
                Bấm “Phát lại luồng” để theo một sự kiện promote đi qua hệ thống: từ trình duyệt tới
                API, ghi MongoDB, rồi quay lại cả nhóm qua Change Streams và Socket.IO.
              </p>
            )}
          </div>

          {flowIndex !== null ? (
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleStep(-1)}
                disabled={flowIndex === 0}
                className="btn btn-secondary btn-sm"
              >
                <IconArrowLeft className="size-3.5" />
                Bước trước
              </button>
              <button
                type="button"
                onClick={() => handleStep(1)}
                disabled={flowIndex === FLOW_STEPS.length - 1}
                className="btn btn-secondary btn-sm"
              >
                Bước sau
                <IconArrowRight className="size-3.5" />
              </button>
            </div>
          ) : null}
        </div>
      </div>

      <aside
        id="node-panel"
        aria-labelledby="node-panel-title"
        className="rounded-[16px] border border-line bg-surface p-5 shadow-[var(--shadow-paper)] sm:p-6"
      >
        <h3
          id="node-panel-title"
          className="font-display text-[22px] font-semibold leading-tight tracking-[-0.01em] text-ink sm:text-[24px]"
        >
          {activeNode.name}
        </h3>
        <p className="mt-1 text-[12.5px] font-medium text-ink-3">{activeNode.tech}</p>

        <p className="mt-4 text-[14.5px] leading-relaxed text-ink-2">{activeNode.summary}</p>

        <ul className="mt-4 space-y-2.5 border-t border-line pt-4">
          {activeNode.points.map((point) => (
            <li key={point} className="flex gap-2.5 text-[13.5px] leading-relaxed text-ink-2">
              <span
                aria-hidden="true"
                className="mt-[7px] size-1.5 shrink-0 rounded-[2px] bg-note-line"
              />
              <span>
                <InlineCode text={point} />
              </span>
            </li>
          ))}
        </ul>

        <a
          href={activeNode.docHref}
          target="_blank"
          rel="noreferrer noopener"
          className="mt-5 inline-flex items-center gap-1.5 rounded-[4px] text-[13px] font-semibold text-keep underline underline-offset-4 hover:text-ink"
        >
          {activeNode.docLabel}
          <IconExternal className="size-3" />
        </a>
      </aside>
    </div>
  );
}
