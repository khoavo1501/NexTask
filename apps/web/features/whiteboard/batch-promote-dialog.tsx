'use client';

import type { BoardDto, ItemDto } from '@nextask/contracts';
import { useState, type FormEvent } from 'react';
import { DialogFooter, DialogHeader, FormError, Modal } from '../../components/ui/modal';
import { ApiClientError } from '../../lib/api';

interface BatchPromoteDialogProps {
  items: ItemDto[];
  columns: BoardDto['columns'];
  onClose: () => void;
  onConfirm: (input: { columnId: string; assignToMe: boolean }) => Promise<void>;
}

export function BatchPromoteDialog({
  items,
  columns,
  onClose,
  onConfirm,
}: BatchPromoteDialogProps) {
  const sortedColumns = [...columns].sort((a, b) => a.order - b.order);
  const defaultColumn =
    sortedColumns.find((column) => column.id === 'todo')?.id ?? sortedColumns[0]?.id ?? '';
  const [columnId, setColumnId] = useState(defaultColumn);
  const [assignToMe, setAssignToMe] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!columnId) return;
    setPending(true);
    setError(null);
    try {
      await onConfirm({ columnId, assignToMe });
    } catch (caught) {
      if (caught instanceof ApiClientError) {
        setError(
          caught.code === 'VALIDATION_ERROR'
            ? 'Chưa chọn được cột đích hợp lệ. Chọn lại cột rồi thử lại.'
            : `${caught.message} Bỏ chọn bớt ghi chú rồi thử lại nếu lỗi còn lặp lại.`,
        );
      } else {
        setError('Không chuyển được các ghi chú thành task. Kiểm tra kết nối rồi thử lại.');
      }
    } finally {
      setPending(false);
    }
  }

  const preview = items.slice(0, 3);
  const remaining = items.length - preview.length;

  return (
    <Modal labelledBy="batch-promote-title" onClose={onClose} closeDisabled={pending}>
      <DialogHeader
        id="batch-promote-title"
        title={`Chuyển ${items.length} ghi chú thành task`}
        description="Mỗi ghi chú thành một thẻ riêng trong cùng một cột."
        onClose={onClose}
        closeDisabled={pending}
      />
      <form onSubmit={handleSubmit}>
        <div className="px-5 pt-4 sm:px-6">
          <ul className="flex flex-col gap-1.5" aria-label="Ghi chú sẽ chuyển">
            {preview.map((item) => (
              <li
                key={item._id}
                className="note-snippet line-clamp-1 px-2.5 py-1.5 font-hand text-[16px] leading-[1.2]"
              >
                {item.content.trim() || 'Ghi chú chưa có nội dung'}
              </li>
            ))}
          </ul>
          {remaining > 0 ? (
            <p className="mt-1.5 text-[12px] text-ink-3">và {remaining} ghi chú khác…</p>
          ) : null}

          <label htmlFor="batch-column" className="mt-4 block text-[13px] font-semibold text-ink">
            Đưa tất cả vào cột
          </label>
          <select
            id="batch-column"
            data-autofocus
            value={columnId}
            onChange={(event) => setColumnId(event.target.value)}
            disabled={pending}
            className="field mt-1.5"
          >
            {sortedColumns.map((column) => (
              <option key={column.id} value={column.id}>
                {column.name}
              </option>
            ))}
          </select>

          <label className="mt-3.5 flex cursor-pointer items-start gap-2.5 rounded-[8px] border border-line bg-surface-2 px-3 py-2.5 text-[13px] text-ink">
            <input
              type="checkbox"
              checked={assignToMe}
              onChange={(event) => setAssignToMe(event.target.checked)}
              disabled={pending}
              className="mt-0.5 size-4 accent-ink"
            />
            <span>
              <span className="block font-semibold">Giao tất cả thẻ cho tôi</span>
              <span className="mt-0.5 block text-[12px] leading-snug text-ink-2">
                Bạn sẽ là người phụ trách mọi thẻ vừa tạo.
              </span>
            </span>
          </label>

          {error ? <FormError>{error}</FormError> : null}
        </div>
        <DialogFooter>
          <button type="button" onClick={onClose} disabled={pending} className="btn btn-secondary">
            Hủy
          </button>
          <button type="submit" disabled={pending || !columnId} className="btn btn-primary">
            {pending ? 'Đang chuyển…' : `Chuyển ${items.length} ghi chú thành task`}
          </button>
        </DialogFooter>
      </form>
    </Modal>
  );
}
