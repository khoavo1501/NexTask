'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { ApiClientError, createBoard } from '../lib/api';

export function CreateBoardForm() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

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

  return (
    <form
      id="new-board"
      onSubmit={handleSubmit}
      noValidate
      className="note-paper relative rounded-[10px] p-5 shadow-[3px_4px_0_rgba(16,28,36,0.14)] lg:sticky lg:top-8"
    >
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
        id="board-name"
        value={name}
        onChange={(event) => setName(event.target.value)}
        maxLength={80}
        autoComplete="off"
        placeholder="Ví dụ: Retro Sprint 12"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? 'board-name-error' : undefined}
        className="mt-4 w-full rounded-none border-0 border-b-2 border-note-ink/25 bg-transparent px-0.5 py-1.5 font-hand text-[22px] leading-snug text-note-ink outline-none transition-colors placeholder:text-note-ink-soft/75 focus:border-note-ink focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#16242d]"
      />

      <button
        type="submit"
        disabled={pending || name.trim().length === 0}
        className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-[8px] bg-[#16242d] px-4 text-[13.5px] font-semibold text-[#f7f8f5] transition-colors hover:bg-[#24353f] disabled:opacity-45"
      >
        {pending ? 'Đang tạo board…' : 'Tạo board'}
      </button>
      {name.trim().length === 0 && !error ? (
        <p className="mt-2 text-[12px] text-note-ink-soft">
          Nhập tên buổi retro để bật nút tạo board.
        </p>
      ) : null}

      {error ? (
        <p
          id="board-name-error"
          role="alert"
          className="mt-3 rounded-[6px] border border-[#8f1d17]/25 bg-[#fff4ef] px-3 py-2 text-[12.5px] font-medium leading-relaxed text-[#8f1d17]"
        >
          {error}
        </p>
      ) : null}
    </form>
  );
}
