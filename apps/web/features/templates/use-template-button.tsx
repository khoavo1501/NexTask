'use client';

import type { SyncItemInput } from '@nextask/contracts';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { IconAlert } from '../../components/icons';
import type { FrameColor } from './templates-data';

type Phase = 'idle' | 'working' | 'redirecting' | 'error';

export interface TemplateFrameSeed {
  name: string;
  color: FrameColor;
  w: number;
  h: number;
  x: number;
  y: number;
}

function apiStatus(caught: unknown): number | undefined {
  if (typeof caught === 'object' && caught !== null && 'status' in caught) {
    const status = (caught as { status?: unknown }).status;
    return typeof status === 'number' ? status : undefined;
  }
  return undefined;
}

function apiMessage(caught: unknown): string | null {
  if (caught instanceof Error && caught.message) return caught.message;
  return null;
}

interface UseTemplateButtonProps {
  slug: string;
  boardName: string;
  frames: ReadonlyArray<TemplateFrameSeed>;
  autoStart?: boolean;
  className?: string;
}

const NOTE_BUTTON =
  'btn border-note-line bg-note text-note-ink shadow-[2px_2px_0_rgba(16,28,36,0.16)] hover:bg-note-paper hover:text-note-ink';

export function UseTemplateButton({
  slug,
  boardName,
  frames,
  autoStart = false,
  className,
}: UseTemplateButtonProps) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>('idle');
  const [error, setError] = useState<string | null>(null);
  const [partialBoardId, setPartialBoardId] = useState<string | null>(null);
  const boardIdRef = useRef<string | null>(null);
  const busyRef = useRef(false);
  const autoStartedRef = useRef(false);

  const start = useCallback(async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setError(null);
    setPhase('working');

    const nextPath = `/templates/${slug}?dung=1`;
    const registerHref = `/register?next=${encodeURIComponent(nextPath)}`;

    try {
      // Tải phần gọi API theo nhu cầu để trang thư viện nhẹ JS ban đầu.
      const { createBoard, syncItems } = await import('../../lib/api');

      let boardId = boardIdRef.current;
      if (!boardId) {
        let created;
        try {
          created = await createBoard({ name: boardName });
        } catch (caught) {
          if (apiStatus(caught) === 401) {
            setPhase('redirecting');
            router.push(registerHref);
            return;
          }
          throw caught;
        }
        boardId = created._id;
        boardIdRef.current = boardId;
        setPartialBoardId(boardId);
      }

      const items: SyncItemInput[] = frames.map((frame, index) => ({
        shapeId: `shape:template-${slug}-${index}`,
        type: 'frame',
        position: { x: frame.x, y: frame.y },
        tldrawIndex: `a${index}`,
        parentShapeId: null,
        expectedVersion: 0,
        style: { color: frame.color },
        props: { w: frame.w, h: frame.h, name: frame.name, color: frame.color },
        size: { w: frame.w, h: frame.h },
        rotation: 0,
      }));
      await syncItems(boardId, items, []);
      router.push(`/boards/${boardId}`);
      router.refresh();
    } catch (caught) {
      if (apiStatus(caught) === 401) {
        setPhase('redirecting');
        router.push(registerHref);
        return;
      }
      setPhase('error');
      const message = apiMessage(caught);
      setError(
        boardIdRef.current
          ? 'Đã tạo board nhưng chưa thêm được các khung mẫu. Bấm “Thử lại” để thêm khung, hoặc mở board vừa tạo.'
          : apiStatus(caught) && message
            ? `${message} Thử lại sau ít phút.`
            : 'Chưa tạo được board từ mẫu. Kiểm tra kết nối mạng rồi thử lại.',
      );
    } finally {
      busyRef.current = false;
    }
  }, [boardName, frames, router, slug]);

  useEffect(() => {
    if (!autoStart || autoStartedRef.current) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('dung') !== '1') return;
    autoStartedRef.current = true;
    params.delete('dung');
    const query = params.toString();
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`,
    );
    void start();
  }, [autoStart, start]);

  const busy = phase === 'working' || phase === 'redirecting';
  const label =
    phase === 'working'
      ? 'Đang tạo board…'
      : phase === 'redirecting'
        ? 'Đang chuyển trang…'
        : phase === 'error'
          ? 'Thử lại'
          : 'Dùng mẫu này';

  return (
    <div>
      <button
        type="button"
        onClick={() => void start()}
        disabled={busy}
        aria-busy={phase === 'working'}
        className={`${NOTE_BUTTON} ${className ?? ''}`}
      >
        {label}
      </button>

      {error ? (
        <div
          role="alert"
          className="mt-2.5 flex items-start gap-2 rounded-[8px] border border-halt/30 bg-halt/10 px-3 py-2.5 text-left text-[13px] font-medium leading-relaxed text-halt"
        >
          <IconAlert className="mt-0.5 size-4 shrink-0" />
          <div>
            <p>{error}</p>
            {partialBoardId ? (
              <Link
                href={`/boards/${partialBoardId}`}
                className="mt-1 inline-block font-semibold underline underline-offset-4 hover:text-ink"
              >
                Mở board vừa tạo
              </Link>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
