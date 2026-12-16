'use client';

import type { ItemDto, SyncDeletedItemInput, SyncItemInput } from '@nextask/contracts';
import { toRichText } from '@tldraw/tlschema';
import {
  DefaultColorStyle,
  Tldraw,
  type Editor,
  type TLEventInfo,
  type TLDefaultColorStyle,
  type TLFrameShape,
  type TLFrameShapeProps,
  type TLNoteShape,
  type TLNoteShapeProps,
  type TLShapeId,
} from 'tldraw';
import 'tldraw/tldraw.css';
import {
  useCallback,
  useEffect,
  useReducer,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  IconCheck,
  IconCursor,
  IconFit,
  IconFrame,
  IconMinus,
  IconMove,
  IconNote,
  IconPlus,
} from '../../components/icons';
import { EmptyWhiteboardIllustration } from '../../components/illustrations';
import { ApiClientError, getItems, isVersionConflict, syncItems } from '../../lib/api';
import type { PromoteOrigin } from '../workspace/promote-flight';
import type { WhiteboardProps } from './whiteboard';

type SaveState = 'idle' | 'saving' | 'saved' | 'error';
type NoteColor = Extract<TLDefaultColorStyle, 'yellow' | 'blue' | 'green' | 'red'>;

const noteColors: Array<{ value: NoteColor; className: string; label: string }> = [
  { value: 'yellow', className: 'bg-[#f5ce4b]', label: 'Vàng' },
  { value: 'blue', className: 'bg-[#9fd0f5]', label: 'Xanh dương' },
  { value: 'green', className: 'bg-[#a9dcb4]', label: 'Xanh lá' },
  { value: 'red', className: 'bg-[#f3a6a1]', label: 'Đỏ' },
];

const tools = [
  { id: 'select', label: 'Chọn', hint: 'Chọn và di chuyển ghi chú', Icon: IconCursor },
  { id: 'hand', label: 'Kéo bàn', hint: 'Kéo để di chuyển bảng trắng', Icon: IconMove },
  { id: 'note', label: 'Ghi chú', hint: 'Bấm lên bảng để thêm ghi chú', Icon: IconNote },
  { id: 'frame', label: 'Khung', hint: 'Kéo để tạo khung nhóm ghi chú', Icon: IconFrame },
] as const;

function errorMessage(error: unknown): string {
  return error instanceof ApiClientError
    ? error.message
    : 'Không đồng bộ được bảng trắng. Kiểm tra kết nối rồi bấm Lưu để thử lại.';
}

export function WhiteboardCanvas({
  board,
  initialItems,
  items,
  tasks,
  presence,
  onCursorMove,
  onItemsChange,
  onPromoteRequest,
  onPromoteBatchRequest,
  currentUserId,
  voteUsage,
  onVote,
  onUnvote,
}: WhiteboardProps) {
  const initialItemsRef = useRef(initialItems);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const lastCursorAtRef = useRef(0);
  const knownItemsRef = useRef(
    new Map(
      initialItems.map((item) => [
        item.shapeId,
        { version: item.version, promotedTaskId: item.promotedTaskId },
      ]),
    ),
  );
  const editorRef = useRef<Editor | null>(null);
  const initializedRef = useRef(false);
  const pendingInitialFitRef = useRef(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveChainRef = useRef<Promise<ItemDto[]>>(Promise.resolve([]));
  const [editor, setEditor] = useState<Editor | null>(null);
  const [selectedShapeId, setSelectedShapeId] = useState<string | null>(null);
  const [selectedShapeIds, setSelectedShapeIds] = useState<string[]>([]);
  const [currentTool, setCurrentTool] = useState('select');
  const [activeColor, setActiveColor] = useState<NoteColor>('yellow');
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [error, setError] = useState<string | null>(null);
  const [versionNotice, setVersionNotice] = useState<string | null>(null);
  const [hasShapes, setHasShapes] = useState(initialItems.length > 0);
  const [, forceViewport] = useReducer((value: number) => value + 1, 0);

  useEffect(() => {
    const known = knownItemsRef.current;
    for (const item of items) {
      const entry = known.get(item.shapeId);
      if (entry && item.version >= entry.version) {
        known.set(item.shapeId, {
          version: item.version,
          promotedTaskId: item.promotedTaskId,
        });
      }
    }
  }, [items]);

  const sendSync = useCallback(
    async (payload: SyncItemInput[], deleted: SyncDeletedItemInput[]): Promise<ItemDto[]> => {
      try {
        return await syncItems(board._id, payload, deleted);
      } catch (caught) {
        if (!isVersionConflict(caught)) throw caught;

        const serverItems = await getItems(board._id);
        const serverByShapeId = new Map(serverItems.map((item) => [item.shapeId, item]));
        const missing: string[] = [];

        for (const entry of payload) {
          const item = serverByShapeId.get(entry.shapeId);
          if (item) {
            knownItemsRef.current.set(entry.shapeId, {
              version: item.version,
              promotedTaskId: item.promotedTaskId,
            });
          } else if (entry.expectedVersion > 0) {
            missing.push(entry.shapeId);
          }
        }

        for (const entry of deleted) {
          const item = serverByShapeId.get(entry.shapeId);
          if (item) {
            knownItemsRef.current.set(entry.shapeId, {
              version: item.version,
              promotedTaskId: item.promotedTaskId,
            });
          } else {
            knownItemsRef.current.delete(entry.shapeId);
          }
        }

        if (missing.length > 0) throw caught;

        const retryPayload = payload.map((entry) => ({
          ...entry,
          expectedVersion: knownItemsRef.current.get(entry.shapeId)?.version ?? 0,
        }));
        const retryDeleted = deleted
          .filter((entry) => knownItemsRef.current.has(entry.shapeId))
          .map((entry) => ({
            ...entry,
            expectedVersion:
              knownItemsRef.current.get(entry.shapeId)?.version ?? entry.expectedVersion,
          }));

        setVersionNotice('Bảng trắng vừa thay đổi từ tab khác; đã đồng bộ lại.');
        return syncItems(board._id, retryPayload, retryDeleted);
      }
    },
    [board._id],
  );

  const syncNow = useCallback(async (): Promise<ItemDto[]> => {
    const currentEditor = editorRef.current;
    if (!currentEditor || !initializedRef.current) return [];

    const run = saveChainRef.current
      .catch(() => [])
      .then(async () => {
        const shapes = currentEditor
          .getCurrentPageShapes()
          .filter(
            (shape): shape is TLNoteShape | TLFrameShape =>
              shape.type === 'note' || shape.type === 'frame',
          );

        const known = knownItemsRef.current;
        const localShapeIds = new Set<string>(shapes.map((shape) => shape.id));
        const payload: SyncItemInput[] = shapes.map((shape) => {
          const expectedVersion = known.get(shape.id)?.version ?? 0;

          if (shape.type === 'frame') {
            const props = shape.props as TLFrameShapeProps;
            return {
              shapeId: shape.id,
              type: 'frame' as const,
              style: { color: props.color },
              props: {
                w: props.w,
                h: props.h,
                name: props.name.trim() || 'Frame',
                color: props.color,
              },
              position: { x: shape.x, y: shape.y },
              size: { w: props.w, h: props.h },
              rotation: 0,
              tldrawIndex: String(shape.index),
              parentShapeId: null,
              expectedVersion,
            };
          }

          const bounds = currentEditor.getShapePageBounds(shape);
          const props = shape.props as TLNoteShapeProps;
          const parent = shape.parentId ? currentEditor.getShape(shape.parentId) : null;
          const parentShapeId = parent?.type === 'frame' ? parent.id : null;
          return {
            shapeId: shape.id,
            type: 'note' as const,
            content: currentEditor.getShapeUtil(shape).getText(shape) ?? '',
            style: {
              color: props.color,
              size: props.size,
              font: props.font,
              align: props.align,
            } as Record<string, unknown>,
            props: props as unknown as Record<string, unknown>,
            position: { x: shape.x, y: shape.y },
            size: { w: bounds?.w ?? 200, h: bounds?.h ?? 200 },
            rotation: shape.rotation,
            tldrawIndex: String(shape.index),
            parentShapeId,
            expectedVersion,
          };
        });
        const deleted: SyncDeletedItemInput[] = [...known.entries()]
          .filter(
            ([shapeId, entry]) => !localShapeIds.has(shapeId) && entry.promotedTaskId === null,
          )
          .map(([shapeId, entry]) => ({
            shapeId,
            expectedVersion: entry.version,
          }));

        setSaveState('saving');
        setError(null);
        try {
          const saved = await sendSync(payload, deleted);
          const savedByShapeId = new Map(saved.map((item) => [item.shapeId, item]));

          for (const shapeId of localShapeIds) {
            const savedItem = savedByShapeId.get(shapeId);
            if (savedItem) {
              known.set(shapeId, {
                version: savedItem.version,
                promotedTaskId: savedItem.promotedTaskId,
              });
            }
          }
          for (const shapeId of [...known.keys()]) {
            const entry = known.get(shapeId);
            if (!entry) continue;
            if (!localShapeIds.has(shapeId) && entry.promotedTaskId === null) {
              known.delete(shapeId);
            }
          }

          onItemsChange(saved);
          setSaveState('saved');
          return saved;
        } catch (caught) {
          setSaveState('error');
          setError(errorMessage(caught));
          return [];
        }
      });

    saveChainRef.current = run;
    return run;
  }, [onItemsChange, sendSync]);

  const scheduleSave = useCallback(
    (delay: number) => {
      if (!initializedRef.current) return;
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => {
        saveTimerRef.current = null;
        void syncNow();
      }, delay);
    },
    [syncNow],
  );

  const handleMount = useCallback((mountedEditor: Editor) => {
    editorRef.current = mountedEditor;
    setEditor(mountedEditor);

    try {
      if (initialItemsRef.current.length > 0) {
        const frameItems = initialItemsRef.current.filter((item) => item.type === 'frame');
        const noteItems = initialItemsRef.current.filter((item) => item.type === 'note');
        const frameShapeIds = new Map(frameItems.map((item) => [item._id, item.shapeId]));

        if (frameItems.length > 0) {
          mountedEditor.createShapes(
            frameItems.map((item) => ({
              id: item.shapeId as TLShapeId,
              type: 'frame',
              x: item.position.x,
              y: item.position.y,
              rotation: 0,
              index: item.tldrawIndex as TLFrameShape['index'],
              props: item.props as unknown as TLFrameShapeProps,
            })),
          );
        }

        if (noteItems.length > 0) {
          mountedEditor.createShapes(
            noteItems.map((item) => {
              const props = item.props as Partial<TLNoteShapeProps>;
              const parentShapeId = item.parentFrameId
                ? frameShapeIds.get(item.parentFrameId)
                : undefined;
              return {
                id: item.shapeId as TLShapeId,
                type: 'note',
                x: item.position.x,
                y: item.position.y,
                rotation: item.rotation,
                index: item.tldrawIndex as TLNoteShape['index'],
                ...(parentShapeId ? { parentId: parentShapeId as TLShapeId } : {}),
                props: {
                  ...props,
                  richText: props.richText ?? toRichText(item.content),
                } as TLNoteShapeProps,
              };
            }),
          );
        }

        const container = containerRef.current;
        if (container && container.clientWidth > 0 && container.clientHeight > 0) {
          mountedEditor.zoomToFit({ animation: { duration: 0 } });
        } else {
          // Bảng trắng đang bị ẩn (ví dụ tải lại trang khi đã tắt bảng trắng):
          // chờ hiện lại rồi mới căn vừa khung để camera không bị lệch.
          pendingInitialFitRef.current = true;
        }
      }
      mountedEditor.selectNone();
      mountedEditor.setCurrentTool('select');
      setCurrentTool('select');
      setSaveState('saved');
    } catch {
      setSaveState('error');
      setError('Không dựng lại được bảng trắng. Tải lại trang để thử lại.');
    }

    initializedRef.current = true;

    return () => {
      initializedRef.current = false;
      pendingInitialFitRef.current = false;
      editorRef.current = null;
      setEditor(null);
    };
  }, []);

  useEffect(() => {
    if (!editor) return;
    const container = containerRef.current;
    if (!container) return;
    const fitIfReady = () => {
      if (!pendingInitialFitRef.current) return;
      if (container.clientWidth === 0 || container.clientHeight === 0) return;
      pendingInitialFitRef.current = false;
      editor.zoomToFit({ animation: { duration: 0 } });
    };
    fitIfReady();
    const observer = new ResizeObserver(fitIfReady);
    observer.observe(container);
    return () => observer.disconnect();
  }, [editor]);

  useEffect(() => {
    if (!editor) return;

    let lastViewportUpdate = 0;
    const updateSelection = () => {
      const noteIds = editor
        .getSelectedShapeIds()
        .filter((shapeId) => editor.getShape(shapeId)?.type === 'note');
      setSelectedShapeIds(noteIds);
      setSelectedShapeId(noteIds.length === 1 ? (noteIds[0] ?? null) : null);
      setCurrentTool(editor.getCurrentToolId());
      setHasShapes(
        editor
          .getCurrentPageShapes()
          .some((shape) => shape.type === 'note' || shape.type === 'frame'),
      );
    };

    updateSelection();

    const unlistenStore = editor.store.listen(
      () => {
        if (!initializedRef.current) return;
        updateSelection();
        scheduleSave(900);
      },
      { scope: 'document', source: 'all' },
    );

    const handleEvent = (info: TLEventInfo) => {
      updateSelection();
      if (info.type === 'pointer' && info.name === 'pointer_up') {
        scheduleSave(80);
      }
    };

    const handleFrame = () => {
      const now = performance.now();
      if (now - lastViewportUpdate < 80) return;
      lastViewportUpdate = now;
      updateSelection();
      forceViewport();
    };

    editor.on('event', handleEvent);
    editor.on('frame', handleFrame);

    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      unlistenStore();
      editor.off('event', handleEvent);
      editor.off('frame', handleFrame);
    };
  }, [editor, scheduleSave]);

  function selectTool(tool: 'select' | 'hand' | 'note' | 'frame') {
    editor?.setCurrentTool(tool);
    setCurrentTool(tool);
  }

  function setColor(color: NoteColor) {
    setActiveColor(color);
    editor?.setStyleForNextShapes(DefaultColorStyle, color);
    if (editor && editor.getSelectedShapeIds().length > 0) {
      editor.setStyleForSelectedShapes(DefaultColorStyle, color);
    }
  }

  function shapeScreenRect(shapeId: string): PromoteOrigin | undefined {
    const currentEditor = editorRef.current;
    const container = containerRef.current;
    if (!currentEditor || !container) return undefined;
    const shape = currentEditor.getShape(shapeId as TLShapeId);
    if (!shape) return undefined;
    const bounds = currentEditor.getShapePageBounds(shape);
    if (!bounds) return undefined;
    const containerRect = container.getBoundingClientRect();
    const topLeft = currentEditor.pageToViewport({ x: bounds.x, y: bounds.y });
    const bottomRight = currentEditor.pageToViewport({
      x: bounds.x + bounds.w,
      y: bounds.y + bounds.h,
    });
    return {
      left: containerRect.left + topLeft.x,
      top: containerRect.top + topLeft.y,
      width: Math.max(72, bottomRight.x - topLeft.x),
      height: Math.max(56, bottomRight.y - topLeft.y),
    };
  }

  const selectedItem = selectedShapeId
    ? items.find((item) => item.shapeId === selectedShapeId)
    : null;
  const selectedTask = selectedItem?.promotedTaskId
    ? tasks.find((task) => task._id === selectedItem.promotedTaskId)
    : null;
  const selectedHasVoted = selectedItem
    ? selectedItem.votes.some((vote) => vote.userId === currentUserId)
    : false;

  async function handlePromoteClick() {
    if (!selectedShapeId) return;
    setError(null);
    const saved = await syncNow();
    const item = saved.find((entry) => entry.shapeId === selectedShapeId);
    if (!item) {
      setError('Chưa đồng bộ được ghi chú để chuyển thành task. Bấm Lưu rồi thử lại.');
      return;
    }
    if (item.promotedTaskId) return;
    onPromoteRequest(item, shapeScreenRect(selectedShapeId));
  }

  async function handleBatchPromoteClick() {
    setError(null);
    if (selectedShapeIds.length < 2) return;
    if (selectedShapeIds.length > 100) {
      setError('Chỉ chuyển được tối đa 100 ghi chú mỗi lần. Bỏ chọn bớt rồi thử lại.');
      return;
    }
    const saved = await syncNow();
    const selected = selectedShapeIds
      .map((shapeId) => saved.find((item) => item.shapeId === shapeId))
      .filter((item): item is ItemDto => Boolean(item));
    if (selected.length !== selectedShapeIds.length) {
      setError('Chưa đồng bộ được đủ ghi chú để chuyển. Bấm Lưu rồi thử lại.');
      return;
    }
    if (selected.some((item) => item.promotedTaskId)) {
      setError('Có ghi chú đã thành task trong vùng chọn. Bỏ chọn ghi chú đó rồi thử lại.');
      return;
    }
    onPromoteBatchRequest(selected);
  }

  const promotedBadges = items.flatMap((item) => {
    if (!editor || !item.promotedTaskId) return [];
    const task = tasks.find((entry) => entry._id === item.promotedTaskId);
    if (!task) return [];

    const shape = editor.getShape(item.shapeId as TLShapeId);
    const bounds = shape ? editor.getShapePageBounds(shape) : undefined;
    if (!shape || shape.type !== 'note' || !bounds) return [];

    const topLeft = editor.pageToViewport({ x: bounds.x, y: bounds.y });
    const bottomRight = editor.pageToViewport({ x: bounds.x + bounds.w, y: bounds.y + bounds.h });
    const columnName =
      board.columns.find((column) => column.id === task.columnId)?.name ?? task.columnId;

    const width = Math.max(20, bottomRight.x - topLeft.x - 12);
    return [
      {
        id: item._id,
        left: topLeft.x + 6,
        top: bottomRight.y - 24,
        maxWidth: width,
        showLabel: width >= 46,
        title: `Đã thành task · ${columnName}`,
      },
    ];
  });

  const saveLabel =
    saveState === 'saving'
      ? 'Đang lưu…'
      : saveState === 'error'
        ? 'Lưu thất bại'
        : saveState === 'saved'
          ? 'Đã lưu'
          : 'Sẵn sàng';

  const saveTone =
    saveState === 'error'
      ? 'text-[#a3282a]'
      : saveState === 'saved'
        ? 'text-[#17694a]'
        : 'text-[#5f6e77]';

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (!onCursorMove) return;
    const now = performance.now();
    if (now - lastCursorAtRef.current < 50) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    lastCursorAtRef.current = now;
    onCursorMove({
      x: Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height)),
    });
  }

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      className="nex-whiteboard relative h-full w-full overflow-hidden bg-[#f5f7f3]"
    >
      <Tldraw
        hideUi
        licenseKey={process.env.NEXT_PUBLIC_TLDRAW_LICENSE_KEY}
        onMount={handleMount}
      />

      {!hasShapes ? (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center p-4 pb-20 pt-16">
          <div className="max-w-[280px] rounded-[12px] border border-dashed border-[#c9d3cc] bg-white/85 px-4 py-4 text-center shadow-[0_10px_24px_-18px_rgba(16,28,36,0.45)] backdrop-blur-[2px]">
            <EmptyWhiteboardIllustration className="mx-auto h-auto w-[180px] max-w-full" />
            <p className="mt-2 font-display text-[15px] font-semibold leading-snug text-[#16242d]">
              Bảng trắng đang trống
            </p>
            <p className="mt-1 text-[12px] leading-snug text-[#5f6e77]">
              Chọn công cụ Ghi chú trên thanh công cụ rồi bấm vào bảng để viết ý tưởng đầu tiên.
            </p>
          </div>
        </div>
      ) : null}

      <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        {promotedBadges.map((badge) => (
          <span
            key={badge.id}
            title={badge.title}
            className="canvas-chip-ok absolute inline-flex items-center gap-0.5 overflow-hidden rounded-[3px] px-1 py-0.5 text-[10px] font-semibold leading-none shadow-[0_1px_2px_rgba(16,28,36,0.2)]"
            style={{ left: badge.left, top: badge.top, maxWidth: badge.maxWidth }}
          >
            <IconCheck className="size-2.5 shrink-0" />
            {badge.showLabel ? <span className="truncate">Task</span> : null}
            <span className="sr-only">{badge.title}</span>
          </span>
        ))}
      </div>

      <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
        {presence
          ?.filter((entry) => entry.cursor)
          .map((entry) => (
            <div
              key={entry.socketId}
              className="absolute flex -translate-y-1/2 items-center gap-1"
              style={{
                left: `${entry.cursor!.x * 100}%`,
                top: `${entry.cursor!.y * 100}%`,
              }}
            >
              <span
                aria-hidden="true"
                className="size-2.5 rounded-full border border-white shadow-[0_0_0_1px_rgba(16,28,36,0.3)]"
                style={{ backgroundColor: entry.color }}
              />
              <span className="rounded-[4px] bg-[#16242d] px-1.5 py-0.5 text-[10.5px] font-medium leading-tight text-white shadow-sm">
                {entry.name}
              </span>
            </div>
          ))}
      </div>

      <div className="pointer-events-none absolute inset-x-3 top-3 z-30 flex flex-col items-start gap-1.5">
        <div className="pointer-events-auto flex max-w-full flex-wrap items-center gap-0.5 rounded-[10px] border border-[#d6ded8] bg-white/95 p-1 shadow-[0_1px_2px_rgba(16,28,36,0.08),0_10px_20px_-14px_rgba(16,28,36,0.35)] backdrop-blur">
          {tools.map((tool) => {
            const active = currentTool === tool.id;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => selectTool(tool.id)}
                aria-label={tool.label}
                aria-pressed={active}
                title={tool.hint}
                className={`inline-flex h-8 items-center gap-1.5 rounded-[6px] px-2 text-[12px] font-semibold transition-colors ${
                  active
                    ? 'bg-[#16242d] text-white'
                    : 'text-[#3c4b54] hover:bg-[#eef1ec] hover:text-[#16242d]'
                }`}
              >
                <tool.Icon className="size-4" />
                <span className="hidden xl:inline">{tool.label}</span>
              </button>
            );
          })}

          <span className="mx-1 h-5 w-px bg-[#d6ded8]" aria-hidden="true" />

          {noteColors.map((color) => (
            <button
              key={color.value}
              type="button"
              title={`Màu ${color.label}`}
              aria-label={`Màu ${color.label}`}
              aria-pressed={activeColor === color.value}
              onClick={() => setColor(color.value)}
              className={`size-6 rounded-full border border-black/15 ${color.className} ${
                activeColor === color.value
                  ? 'ring-2 ring-[#16242d] ring-offset-1 ring-offset-white'
                  : ''
              }`}
            />
          ))}

          <span className="mx-1 h-5 w-px bg-[#d6ded8]" aria-hidden="true" />

          <button
            type="button"
            onClick={() => editor?.zoomOut()}
            className="grid size-8 place-items-center rounded-[6px] text-[#3c4b54] hover:bg-[#eef1ec] hover:text-[#16242d]"
            aria-label="Thu nhỏ"
            title="Thu nhỏ"
          >
            <IconMinus className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => editor?.zoomIn()}
            className="grid size-8 place-items-center rounded-[6px] text-[#3c4b54] hover:bg-[#eef1ec] hover:text-[#16242d]"
            aria-label="Phóng to"
            title="Phóng to"
          >
            <IconPlus className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => editor?.zoomToFit()}
            className="inline-flex h-8 items-center gap-1.5 rounded-[6px] px-2 text-[12px] font-medium text-[#3c4b54] hover:bg-[#eef1ec] hover:text-[#16242d]"
            aria-label="Vừa khung"
            title="Đưa toàn bộ bảng vào tầm nhìn"
          >
            <IconFit className="size-3.5" />
            <span className="hidden xl:inline">Vừa khung</span>
          </button>

          <span className="mx-1 h-5 w-px bg-[#d6ded8]" aria-hidden="true" />

          <button
            type="button"
            onClick={() => void syncNow()}
            title="Lưu bảng trắng ngay"
            className="inline-flex h-8 items-center rounded-[6px] border border-[#c7a02c] bg-[#f7da72] px-2.5 text-[12px] font-semibold text-[#35290a] hover:brightness-95"
          >
            Lưu
          </button>
          <span aria-live="polite" className={`px-1.5 text-[11.5px] font-medium ${saveTone}`}>
            {saveLabel}
          </span>
        </div>

        {versionNotice ? (
          <span className="pointer-events-auto rounded-[6px] border border-[#c7a02c] bg-[#f7da72] px-2 py-1 text-[11.5px] font-medium text-[#35290a]">
            {versionNotice}
          </span>
        ) : null}

        {error ? (
          <p
            role="alert"
            className="pointer-events-auto max-w-[min(360px,100%)] rounded-[8px] border border-[#e3b3ae] bg-[#fdeceb] px-2.5 py-1.5 text-[12px] font-medium leading-relaxed text-[#8f1d17]"
          >
            {error}
          </p>
        ) : null}
      </div>

      <div className="absolute bottom-3 left-3 z-30 w-[min(312px,calc(100%_-_24px))]">
        {selectedShapeIds.length > 1 ? (
          <div className="rounded-[10px] border border-line bg-surface/95 p-3 shadow-[var(--shadow-paper)] backdrop-blur">
            <p className="text-[12.5px] font-semibold text-ink">
              Đã chọn {selectedShapeIds.length} ghi chú
            </p>
            <p className="mt-0.5 text-[12px] leading-snug text-ink-2">
              Chuyển tất cả thành thẻ Kanban trong cùng một lần.
            </p>
            <button
              type="button"
              onClick={() => void handleBatchPromoteClick()}
              className="mt-2.5 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-[7px] border border-note-line bg-note-paper px-3 text-[13px] font-semibold text-note-ink hover:brightness-95"
            >
              Chuyển {selectedShapeIds.length} ghi chú thành task
            </button>
          </div>
        ) : selectedShapeId ? (
          <div className="rounded-[10px] border border-line bg-surface/95 p-3 shadow-[var(--shadow-paper)] backdrop-blur">
            <p className="text-[11.5px] font-semibold text-ink-3">Ghi chú đang chọn</p>
            <p className="note-snippet mt-1.5 line-clamp-2 rotate-[-0.4deg] px-2.5 py-1.5 font-hand text-[17px] leading-[1.25]">
              {selectedItem?.content.trim() || 'Ghi chú mới chưa có nội dung'}
            </p>

            {selectedTask ? (
              <p className="mt-2 flex items-center gap-1.5 rounded-[6px] border border-go/25 bg-go/10 px-2 py-1 text-[12px] font-semibold text-go">
                <IconCheck className="size-3.5 shrink-0" />
                Đã thành task ·{' '}
                {board.columns.find((column) => column.id === selectedTask.columnId)?.name ??
                  selectedTask.columnId}
              </p>
            ) : (
              <button
                type="button"
                onClick={() => void handlePromoteClick()}
                className="mt-2.5 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-[7px] border border-note-line bg-note-paper px-3 text-[13px] font-semibold text-note-ink hover:brightness-95"
              >
                Chuyển thành task
              </button>
            )}

            <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-line pt-2">
              <span className="text-[11.5px] text-ink-2">
                <strong className="font-semibold text-ink">
                  {selectedItem?.votes.length ?? 0} phiếu
                </strong>
                <span className="mx-1" aria-hidden="true">
                  ·
                </span>
                Bạn đã dùng {voteUsage.used}/{voteUsage.limit}
              </span>
              {selectedItem ? (
                selectedHasVoted ? (
                  <button
                    type="button"
                    onClick={() => void onUnvote(selectedItem)}
                    className="btn btn-secondary btn-sm h-7 px-2 text-[11.5px]"
                  >
                    Rút phiếu
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={voteUsage.used >= voteUsage.limit}
                    onClick={() => void onVote(selectedItem)}
                    title={
                      voteUsage.used >= voteUsage.limit
                        ? 'Bạn đã dùng hết lượt bỏ phiếu'
                        : 'Bỏ một phiếu cho ghi chú này'
                    }
                    className="btn btn-primary btn-sm h-7 px-2 text-[11.5px]"
                  >
                    Bỏ phiếu
                  </button>
                )
              ) : null}
            </div>
            {selectedItem && !selectedHasVoted && voteUsage.used >= voteUsage.limit ? (
              <p className="mt-1.5 text-[11px] leading-snug text-ink-3">
                Bạn đã dùng hết {voteUsage.limit} phiếu. Rút phiếu ở ghi chú khác để bỏ phiếu tiếp.
              </p>
            ) : null}
          </div>
        ) : (
          <p className="rounded-[8px] border border-line bg-surface/90 px-3 py-2 text-[12px] text-ink-2 shadow-[var(--shadow-paper)] backdrop-blur">
            Chọn một ghi chú trên bảng để bỏ phiếu hoặc chuyển thành task.
          </p>
        )}
      </div>
    </div>
  );
}
