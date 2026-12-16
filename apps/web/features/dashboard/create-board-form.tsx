'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState, type FormEvent } from 'react';
import { ApiClientError, createBoard } from '../../lib/api';

// Tên board gợi ý trùng với boardName của 3 mẫu retro trong thư viện mẫu.
// Chip chỉ điền sẵn tên board (API tạo board hiện chỉ nhận tên), không tạo frame.
const QUICK_TEMPLATES: ReadonlyArray<{ id: string; label: string; boardName: string }> = [
  {
    id: 'start-stop-continue',
    label: 'Start / Stop / Continue',
    boardName: 'Retro Sprint — Start / Stop / Continue',
  },
  { id: '4ls', label: '4Ls', boardName: 'Retro Sprint — 4Ls' },
  {
    id: 'mad-sad-glad',
    label: 'Mad / Sad / Glad',
    boardName: 'Retro Sprint — Mad / Sad / Glad',
  },
];

export function CreateBoardForm() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (name.trim().length === 0) {
      setError('Đặt tên cho board trước khi tạo — ví dụ “Retro Sprint 12”.');
      return;
    }
    setError(null);
    setPending(true);

    try {
      const board = await createBoard({ name: name.trim() });
      router.push(`/boards/${board._id}`);
    } catch (caught) {
      if (caught instanceof ApiClientError && caught.code === 'VALIDATION_ERROR') {
        setError('Tên board cần từ 1 đến 80 ký tự. Rút gọn tên rồi thử lại.');
        return;
      }
      setError(
        caught instanceof ApiClientError
          ? caught.message
          : 'Không tạo được board. Kiểm tra kết nối mạng rồi thử lại.',
      );
    } finally {
      setPending(false);
    }
  }

  const canSubmit = !pending && name.trim().length > 0;

  return (
    <form
      id="new-board"
      onSubmit={handleSubmit}
      noValidate
      aria-busy={pending}
      className="note-paper note-tilt relative rounded-[12px] p-5 pt-6 shadow-[3px_4px_0_rgba(16,28,36,0.14),0_16px_28px_-20px_rgba(16,28,36,0.45)]"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-2.5 left-1/2 h-5 w-24 -translate-x-1/2 -rotate-2 rounded-[2px] border border-note-line/50 bg-note-soft/70 shadow-[0_1px_2px_rgba(16,28,36,0.12)]"
      />

      <label
        htmlFor="board-name"
        className="block font-display text-[21px] font-semibold leading-tight tracking-[-0.01em] text-note-ink"
      >
        Tạo board mới
      </label>
      <p className="mt-1.5 text-[13px] leading-relaxed text-note-ink-soft">
        Board có sẵn bảng trắng, 5 cột Kanban và cách bỏ phiếu bằng chấm cho cả nhóm.
      </p>

      <input
        ref={inputRef}
        id="board-name"
        value={name}
        onChange={(event) => {
          setName(event.target.value);
          if (error) setError(null);
        }}
        maxLength={80}
        autoComplete="off"
        disabled={pending}
        placeholder="Ví dụ: Retro Sprint 12"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? 'board-name-error' : 'board-name-hint'}
        className="mt-4 w-full scroll-mt-[96px] rounded-none border-0 border-b-2 border-note-ink/30 bg-transparent px-0.5 py-1.5 font-hand text-[22px] leading-snug text-note-ink outline-none transition-colors placeholder:text-note-ink-soft/80 focus:border-note-ink focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#16242d] disabled:opacity-70"
      />

      <div className="mt-3.5">
        <p className="text-[11.5px] font-semibold text-note-ink-soft">Gợi ý mẫu nhanh</p>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {QUICK_TEMPLATES.map((template) => {
            const active = name === template.boardName;
            return (
              <button
                key={template.id}
                type="button"
                disabled={pending}
                aria-pressed={active}
                onClick={() => {
                  setName(template.boardName);
                  setError(null);
                  inputRef.current?.focus();
                }}
                className={`inline-flex min-h-7 items-center rounded-full border px-2.5 py-1 text-[11.5px] font-semibold leading-tight transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16242d] disabled:opacity-60 ${
                  active
                    ? 'border-note-ink bg-note-ink text-note-paper'
                    : 'border-note-ink/30 bg-note-paper/60 text-note-ink hover:border-note-ink/60 hover:bg-note-soft'
                }`}
              >
                {template.label}
              </button>
            );
          })}
        </div>
      </div>

      <button
        type="submit"
        disabled={!canSubmit}
        className="btn note-submit mt-4 h-10 w-full text-[13.5px] font-semibold"
      >
        {pending ? 'Đang tạo board…' : 'Tạo board'}
      </button>

      <div className="mt-2 min-h-[36px]">
        {error ? (
          <p
            id="board-name-error"
            role="alert"
            className="rounded-[6px] border border-[#8f1d17]/25 bg-[#fff4ef] px-3 py-2 text-[12.5px] font-medium leading-relaxed text-[#8f1d17]"
          >
            {error}
          </p>
        ) : (
          <p id="board-name-hint" className="text-[12px] leading-relaxed text-note-ink-soft">
            {canSubmit
              ? 'Tên ổn rồi — bấm “Tạo board” để mở bảng trắng và Kanban.'
              : 'Nhập tên buổi retro để bật nút tạo board.'}
          </p>
        )}
      </div>
    </form>
  );
}
