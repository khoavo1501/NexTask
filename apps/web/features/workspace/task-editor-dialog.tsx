'use client';

import type { BoardDto, BoardMemberDetailDto, TaskDto, TaskPriority } from '@nextask/contracts';
import { useState, type FormEvent } from 'react';
import { DialogFooter, DialogHeader, FormError, Modal } from '../../components/ui/modal';
import { ApiClientError, createTask, isVersionConflict, updateTask } from '../../lib/api';

interface TaskEditorDialogProps {
  board: BoardDto;
  members: BoardMemberDetailDto[];
  task: TaskDto | null;
  initialColumnId?: string;
  onClose: () => void;
  onSaved: () => Promise<void>;
  onConflict: () => void;
}

const priorityOptions: Array<{ value: TaskPriority; label: string }> = [
  { value: 'low', label: 'Thấp' },
  { value: 'medium', label: 'Trung bình' },
  { value: 'high', label: 'Cao' },
  { value: 'urgent', label: 'Khẩn cấp' },
];

function parseLabels(value: string): string[] {
  return [
    ...new Set(
      value
        .split(',')
        .map((label) => label.trim())
        .filter(Boolean),
    ),
  ].slice(0, 10);
}

function dueDateToIso(value: string): string | null {
  return value ? new Date(`${value}T00:00:00.000Z`).toISOString() : null;
}

function taskErrorMessage(caught: unknown): string {
  if (caught instanceof ApiClientError) {
    if (caught.code === 'VALIDATION_ERROR') {
      return 'Có trường chưa hợp lệ: tiêu đề tối đa 200 ký tự, mô tả tối đa 5000 ký tự, tối đa 10 nhãn. Sửa lại rồi lưu.';
    }
    return `${caught.message} Kiểm tra lại thông tin rồi thử lại.`;
  }
  return 'Không lưu được thẻ. Kiểm tra kết nối rồi thử lại.';
}

export function TaskEditorDialog({
  board,
  members,
  task,
  initialColumnId,
  onClose,
  onSaved,
  onConflict,
}: TaskEditorDialogProps) {
  const sortedColumns = [...board.columns].sort((a, b) => a.order - b.order);
  const [columnId, setColumnId] = useState(
    task?.columnId ?? initialColumnId ?? sortedColumns[0]?.id ?? '',
  );
  const [title, setTitle] = useState(task?.title ?? '');
  const [description, setDescription] = useState(task?.description ?? '');
  const [assigneeId, setAssigneeId] = useState(task?.assigneeId ?? '');
  const [labelsText, setLabelsText] = useState(task?.labels.join(', ') ?? '');
  const [priority, setPriority] = useState<TaskPriority>(task?.priority ?? 'medium');
  const [dueDate, setDueDate] = useState(task?.dueDate ? task.dueDate.slice(0, 10) : '');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!columnId || title.trim().length === 0) return;

    setPending(true);
    setError(null);
    const common = {
      title: title.trim(),
      description,
      assigneeId: assigneeId || null,
      labels: parseLabels(labelsText),
      priority,
      dueDate: dueDateToIso(dueDate),
    };

    try {
      if (task) {
        await updateTask(board._id, task._id, {
          ...common,
          expectedVersion: task.version,
        });
      } else {
        await createTask(board._id, { ...common, columnId });
      }
      await onSaved();
      onClose();
    } catch (caught) {
      if (isVersionConflict(caught)) {
        onConflict();
        return;
      }
      setError(taskErrorMessage(caught));
    } finally {
      setPending(false);
    }
  }

  const currentColumnName = task
    ? (sortedColumns.find((column) => column.id === task.columnId)?.name ?? task.columnId)
    : null;

  return (
    <Modal labelledBy="task-editor-title" onClose={onClose} closeDisabled={pending} size="lg">
      <DialogHeader
        id="task-editor-title"
        title={task ? 'Sửa thẻ task' : 'Thêm thẻ vào Kanban'}
        description={
          task
            ? 'Cập nhật thông tin thẻ rồi lưu lại.'
            : 'Điền thông tin cơ bản; bạn có thể bổ sung sau khi thẻ đã nằm trên Kanban.'
        }
        onClose={onClose}
        closeDisabled={pending}
      />
      <form onSubmit={handleSubmit}>
        <div className="px-5 pt-4 sm:px-6">
          {task ? (
            <p className="flex flex-wrap items-center gap-1.5 text-[12.5px] text-ink-2">
              Đang ở cột
              <span className="rounded-[4px] border border-line bg-surface-2 px-1.5 py-0.5 text-[12px] font-semibold text-ink">
                {currentColumnName}
              </span>
              <span className="text-ink-3">· đổi cột bằng cách kéo thả thẻ trên Kanban.</span>
            </p>
          ) : (
            <>
              <label htmlFor="task-column" className="block text-[13px] font-semibold text-ink">
                Cột
              </label>
              <select
                id="task-column"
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
            </>
          )}

          <div className={task ? 'mt-3' : 'mt-4'}>
            <label htmlFor="task-title" className="block text-[13px] font-semibold text-ink">
              Tiêu đề
            </label>
            <input
              id="task-title"
              data-autofocus
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={200}
              required
              disabled={pending}
              placeholder="Ví dụ: Chốt scope bản phát hành"
              aria-describedby="task-title-hint"
              aria-invalid={title.trim().length === 0 ? true : undefined}
              className="field mt-1.5"
            />
            <p id="task-title-hint" className="mt-1.5 text-[11.5px] text-ink-3">
              {title.trim().length === 0
                ? 'Nhập tiêu đề ngắn gọn để bật nút lưu.'
                : 'Đặt tên bắt đầu bằng động từ để cả nhóm hiểu ngay việc cần làm.'}
            </p>
          </div>

          <div className="mt-4">
            <label htmlFor="task-description" className="block text-[13px] font-semibold text-ink">
              Mô tả
            </label>
            <textarea
              id="task-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={5000}
              rows={3}
              disabled={pending}
              placeholder="Bối cảnh, bước tiếp theo hoặc tiêu chí hoàn thành (không bắt buộc)."
              className="field mt-1.5 resize-y"
            />
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="task-assignee" className="block text-[13px] font-semibold text-ink">
                Người phụ trách
              </label>
              <select
                id="task-assignee"
                value={assigneeId}
                onChange={(event) => setAssigneeId(event.target.value)}
                disabled={pending}
                className="field mt-1.5"
              >
                <option value="">Chưa giao</option>
                {members.map((member) => (
                  <option key={member.userId} value={member.userId}>
                    {member.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="task-priority" className="block text-[13px] font-semibold text-ink">
                Ưu tiên
              </label>
              <select
                id="task-priority"
                value={priority}
                onChange={(event) => setPriority(event.target.value as TaskPriority)}
                disabled={pending}
                className="field mt-1.5"
              >
                {priorityOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="task-labels" className="block text-[13px] font-semibold text-ink">
                Nhãn
              </label>
              <input
                id="task-labels"
                value={labelsText}
                onChange={(event) => setLabelsText(event.target.value)}
                placeholder="bug, ux"
                disabled={pending}
                aria-describedby="task-labels-hint"
                className="field mt-1.5"
              />
              <p id="task-labels-hint" className="mt-1.5 text-[11.5px] text-ink-3">
                Cách nhau bằng dấu phẩy, tối đa 10 nhãn.
              </p>
            </div>

            <div>
              <label htmlFor="task-due" className="block text-[13px] font-semibold text-ink">
                Hạn hoàn thành
              </label>
              <input
                id="task-due"
                type="date"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
                disabled={pending}
                className="field mt-1.5"
              />
              <p className="mt-1.5 text-[11.5px] text-ink-3">Để trống nếu chưa cần hạn.</p>
            </div>
          </div>

          {error ? <FormError>{error}</FormError> : null}
        </div>
        <DialogFooter>
          <button type="button" onClick={onClose} disabled={pending} className="btn btn-secondary">
            Hủy
          </button>
          <button
            type="submit"
            disabled={pending || title.trim().length === 0}
            className="btn btn-primary"
          >
            {pending ? 'Đang lưu…' : task ? 'Lưu thay đổi' : 'Tạo thẻ'}
          </button>
        </DialogFooter>
      </form>
    </Modal>
  );
}
