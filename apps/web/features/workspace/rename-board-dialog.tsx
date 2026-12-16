'use client';

import type { BoardDto } from '@nextask/contracts';
import { useState, type FormEvent } from 'react';
import { DialogFooter, DialogHeader, FormError, Modal } from '../../components/ui/modal';
import { ApiClientError, isVersionConflict, renameBoard } from '../../lib/api';

interface RenameBoardDialogProps {
  board: Pick<BoardDto, '_id' | 'name' | 'version'>;
  onClose: () => void;
  onRenamed: (board: BoardDto) => void;
  onConflict: () => void;
}

export function RenameBoardDialog({
  board,
  onClose,
  onRenamed,
  onConflict,
}: RenameBoardDialogProps) {
  const [name, setName] = useState(board.name);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      const updated = await renameBoard(board._id, name, board.version);
      onRenamed(updated);
      onClose();
    } catch (caught) {
      if (isVersionConflict(caught)) {
        onConflict();
        return;
      }
      if (caught instanceof ApiClientError) {
        setError(
          caught.code === 'VALIDATION_ERROR'
            ? 'Tên board cần từ 1 đến 80 ký tự. Rút gọn hoặc điền thêm rồi lưu lại.'
            : `${caught.message} Thử lại sau khi kiểm tra tên mới.`,
        );
      } else {
        setError('Không đổi tên được board. Kiểm tra kết nối rồi thử lại.');
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <Modal labelledBy="rename-board-title" onClose={onClose} closeDisabled={pending}>
      <DialogHeader
        id="rename-board-title"
        title="Đổi tên board"
        description="Tên mới hiện ở đầu board và trong danh sách board của bạn."
        onClose={onClose}
        closeDisabled={pending}
      />
      <form onSubmit={handleSubmit}>
        <div className="px-5 pt-4 sm:px-6">
          <label htmlFor="rename-board" className="block text-[13px] font-semibold text-ink">
            Tên mới
          </label>
          <input
            id="rename-board"
            data-autofocus
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={80}
            required
            disabled={pending}
            className="field mt-1.5"
          />
          <p className="mt-1.5 text-[11.5px] text-ink-3">Tối đa 80 ký tự.</p>
          {error ? <FormError>{error}</FormError> : null}
        </div>
        <DialogFooter>
          <button type="button" onClick={onClose} disabled={pending} className="btn btn-secondary">
            Hủy
          </button>
          <button
            type="submit"
            disabled={pending || name.trim().length === 0}
            className="btn btn-primary"
          >
            {pending ? 'Đang lưu…' : 'Lưu tên mới'}
          </button>
        </DialogFooter>
      </form>
    </Modal>
  );
}
