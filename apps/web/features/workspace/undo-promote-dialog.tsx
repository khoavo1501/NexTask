'use client';

import type { ActivityDto } from '@nextask/contracts';
import { useState, type FormEvent } from 'react';
import { DialogFooter, DialogHeader, FormError, Modal } from '../../components/ui/modal';
import { ApiClientError } from '../../lib/api';

interface UndoPromoteDialogProps {
  activity: ActivityDto;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}

export function UndoPromoteDialog({ activity, onClose, onConfirm }: UndoPromoteDialogProps) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      await onConfirm();
    } catch (caught) {
      if (caught instanceof ApiClientError) {
        setError(
          `${caught.message} Có thể đã quá thời gian hoàn tác — tải lại board để xem trạng thái mới nhất.`,
        );
      } else {
        setError('Không hoàn tác được thao tác này. Kiểm tra kết nối rồi thử lại.');
      }
    } finally {
      setPending(false);
    }
  }

  const title =
    typeof activity.snapshot.taskTitle === 'string' ? activity.snapshot.taskTitle : 'Task';

  return (
    <Modal labelledBy="undo-promote-title" onClose={onClose} closeDisabled={pending}>
      <DialogHeader
        id="undo-promote-title"
        title="Hoàn tác chuyển thành task"
        description="Thẻ sẽ rời Kanban và ghi chú trở lại trạng thái chưa chuyển."
        onClose={onClose}
        closeDisabled={pending}
      />
      <form onSubmit={handleSubmit}>
        <div className="px-5 pt-4 sm:px-6">
          <blockquote className="note-snippet line-clamp-3 px-3 py-2.5 font-hand text-[18px] leading-[1.25]">
            {title}
          </blockquote>
          <p className="mt-3 text-[13.5px] leading-relaxed text-ink-2">
            Chỉ hoàn tác được ngay sau khi chuyển, trước khi thẻ bị sửa hoặc di chuyển sang cột
            khác. Ghi chú gốc vẫn ở trên bảng trắng.
          </p>
          {error ? <FormError>{error}</FormError> : null}
        </div>
        <DialogFooter>
          <button type="button" onClick={onClose} disabled={pending} className="btn btn-secondary">
            Hủy
          </button>
          <button type="submit" disabled={pending} className="btn btn-danger">
            {pending ? 'Đang hoàn tác…' : 'Hoàn tác'}
          </button>
        </DialogFooter>
      </form>
    </Modal>
  );
}
