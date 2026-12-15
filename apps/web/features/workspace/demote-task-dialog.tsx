'use client';

import type { TaskDto } from '@nextask/contracts';
import { useState, type FormEvent } from 'react';
import { DialogFooter, DialogHeader, FormError, Modal } from '../../components/ui/modal';
import { ApiClientError } from '../../lib/api';

interface DemoteTaskDialogProps {
  task: TaskDto;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}

export function DemoteTaskDialog({ task, onClose, onConfirm }: DemoteTaskDialogProps) {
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
        setError(`${caught.message} Tải lại board để xem trạng thái mới nhất của thẻ.`);
      } else {
        setError('Không đưa được thẻ về bảng trắng. Kiểm tra kết nối rồi thử lại.');
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <Modal labelledBy="demote-task-title" onClose={onClose} closeDisabled={pending}>
      <DialogHeader
        id="demote-task-title"
        title="Đưa thẻ về bảng trắng"
        description="Thẻ sẽ rời Kanban; ghi chú gốc vẫn còn trên bảng trắng."
        onClose={onClose}
        closeDisabled={pending}
      />
      <form onSubmit={handleSubmit}>
        <div className="px-5 pt-4 sm:px-6">
          <blockquote className="note-snippet line-clamp-3 px-3 py-2.5 font-hand text-[18px] leading-[1.25]">
            {task.title}
          </blockquote>
          <p className="mt-3 text-[13.5px] leading-relaxed text-ink-2">
            Ghi chú gốc vẫn nằm trên bảng trắng và có thể chuyển lại thành task sau. Lịch sử thao
            tác của thẻ vẫn được giữ để xem trong tab Hoạt động.
          </p>
          {error ? <FormError>{error}</FormError> : null}
        </div>
        <DialogFooter>
          <button type="button" onClick={onClose} disabled={pending} className="btn btn-secondary">
            Hủy
          </button>
          <button type="submit" disabled={pending} className="btn btn-danger">
            {pending ? 'Đang đưa về…' : 'Đưa về bảng trắng'}
          </button>
        </DialogFooter>
      </form>
    </Modal>
  );
}
