'use client';

import type { BoardDto } from '@nextask/contracts';
import { useState, type FormEvent } from 'react';
import { IconArrowDown, IconArrowUp, IconPlus, IconX } from '../../components/icons';
import { DialogFooter, DialogHeader, FormError, Modal } from '../../components/ui/modal';
import { ApiClientError, isColumnNotEmpty, isVersionConflict, updateColumns } from '../../lib/api';

interface ColumnManagerDialogProps {
  board: BoardDto;
  onClose: () => void;
  onSaved: (board: BoardDto) => void;
  onConflict: () => void;
}

interface ColumnRow {
  key: string;
  id?: string;
  name: string;
  isDone: boolean;
}

function rowKey(): string {
  return crypto.randomUUID();
}

function rowsFromBoard(board: BoardDto): ColumnRow[] {
  return [...board.columns]
    .sort((a, b) => a.order - b.order)
    .map((column) => ({
      key: rowKey(),
      id: column.id,
      name: column.name,
      isDone: column.isDone,
    }));
}

export function ColumnManagerDialog({
  board,
  onClose,
  onSaved,
  onConflict,
}: ColumnManagerDialogProps) {
  const [rows, setRows] = useState<ColumnRow[]>(() => rowsFromBoard(board));
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function updateRow(key: string, patch: Partial<ColumnRow>) {
    setRows((current) => current.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  }

  function moveRow(index: number, direction: -1 | 1) {
    setRows((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      const currentRow = next[index];
      const targetRow = next[target];
      if (!currentRow || !targetRow) return current;
      next[index] = targetRow;
      next[target] = currentRow;
      return next;
    });
  }

  function removeRow(key: string) {
    setRows((current) => current.filter((row) => row.key !== key));
  }

  function setDone(key: string) {
    setRows((current) =>
      current.map((row) => ({
        ...row,
        isDone: row.key === key,
      })),
    );
  }

  function addRow() {
    setRows((current) => [...current, { key: rowKey(), name: '', isDone: current.length === 0 }]);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const columns = rows.map((row) => ({
      ...(row.id ? { id: row.id } : {}),
      name: row.name.trim(),
      isDone: row.isDone,
    }));

    if (columns.length === 0) {
      setError('Board cần ít nhất một cột. Bấm “Thêm cột” rồi lưu lại.');
      return;
    }
    const emptyIndex = columns.findIndex((column) => column.name.length === 0);
    if (emptyIndex !== -1) {
      setError(`Cột thứ ${emptyIndex + 1} chưa có tên. Điền tên cột đó rồi lưu lại.`);
      return;
    }
    if (columns.filter((column) => column.isDone).length !== 1) {
      setError(
        'Cần chọn đúng một cột “Cột hoàn thành”. Bấm nút chọn cạnh cột bạn muốn đánh dấu là hoàn thành.',
      );
      return;
    }

    setPending(true);
    setError(null);
    try {
      const updated = await updateColumns(board._id, {
        columns,
        expectedVersion: board.version,
      });
      onSaved(updated);
      onClose();
    } catch (caught) {
      if (isVersionConflict(caught)) {
        onConflict();
        return;
      }
      if (isColumnNotEmpty(caught)) {
        setError(
          `${caught.message} Chuyển hết thẻ trong cột đó sang cột khác rồi lưu lại, hoặc giữ cột lại.`,
        );
        return;
      }
      setError(
        caught instanceof ApiClientError
          ? `${caught.message} Kiểm tra lại tên cột rồi thử lại.`
          : 'Không lưu được danh sách cột. Kiểm tra kết nối rồi thử lại.',
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <Modal labelledBy="column-manager-title" onClose={onClose} closeDisabled={pending} size="lg">
      <DialogHeader
        id="column-manager-title"
        title="Quản lý cột"
        description="Sắp thứ tự bằng nút lên/xuống. Chọn đúng một cột làm “Cột hoàn thành”."
        onClose={onClose}
        closeDisabled={pending}
      />
      <form onSubmit={handleSubmit}>
        <div className="px-5 pt-4 sm:px-6">
          <div className="flex flex-col gap-2">
            {rows.map((row, index) => (
              <div
                key={row.key}
                className="flex flex-wrap items-center gap-2 rounded-[8px] border border-line bg-surface-2 p-2"
              >
                <span
                  aria-hidden="true"
                  className="grid size-6 shrink-0 place-items-center rounded-[5px] border border-line bg-surface text-[11px] font-semibold tabular-nums text-ink-3"
                >
                  {index + 1}
                </span>
                <input
                  value={row.name}
                  onChange={(event) => updateRow(row.key, { name: event.target.value })}
                  maxLength={60}
                  disabled={pending}
                  aria-label={`Tên cột ${index + 1}`}
                  placeholder="Tên cột"
                  className="field field-sm min-w-[120px] flex-1"
                />
                <label
                  className={`flex shrink-0 cursor-pointer items-center gap-1.5 text-[12px] font-medium ${
                    row.isDone ? 'text-go' : 'text-ink-2'
                  }`}
                >
                  <input
                    type="radio"
                    name="done-column"
                    checked={row.isDone}
                    onChange={() => setDone(row.key)}
                    disabled={pending}
                    className="size-3.5 accent-ink"
                  />
                  Cột hoàn thành
                </label>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveRow(index, -1)}
                    disabled={pending || index === 0}
                    aria-label="Đưa cột lên"
                    title="Đưa cột lên"
                    className="btn-icon border border-line bg-surface disabled:opacity-30"
                  >
                    <IconArrowUp className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveRow(index, 1)}
                    disabled={pending || index === rows.length - 1}
                    aria-label="Đưa cột xuống"
                    title="Đưa cột xuống"
                    className="btn-icon border border-line bg-surface disabled:opacity-30"
                  >
                    <IconArrowDown className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeRow(row.key)}
                    disabled={pending}
                    aria-label={`Xóa cột ${index + 1}`}
                    title="Xóa cột"
                    className="btn-icon border border-halt/25 text-halt hover:bg-halt/10 disabled:opacity-30"
                  >
                    <IconX className="size-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <button
              type="button"
              onClick={addRow}
              disabled={pending || rows.length >= 12}
              className="btn btn-secondary btn-sm"
            >
              <IconPlus className="size-3.5" />
              Thêm cột
            </button>
            <p className="text-[11.5px] text-ink-3">
              {rows.length >= 12
                ? 'Đã đủ tối đa 12 cột. Xóa bớt cột nếu muốn thêm cột mới.'
                : 'Thẻ ở “Cột hoàn thành” được tính là đã xong. Tối đa 12 cột.'}
            </p>
          </div>

          {error ? <FormError>{error}</FormError> : null}
        </div>
        <DialogFooter>
          <button type="button" onClick={onClose} disabled={pending} className="btn btn-secondary">
            Hủy
          </button>
          <button type="submit" disabled={pending} className="btn btn-primary">
            {pending ? 'Đang lưu…' : 'Lưu cột'}
          </button>
        </DialogFooter>
      </form>
    </Modal>
  );
}
