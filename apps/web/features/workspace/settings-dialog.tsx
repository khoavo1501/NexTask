'use client';

import type { BoardDto } from '@nextask/contracts';
import { useState, type FormEvent } from 'react';
import { DialogFooter, DialogHeader, FormError, Modal } from '../../components/ui/modal';
import { ApiClientError, updateBoardSettings } from '../../lib/api';

interface SettingsDialogProps {
  board: BoardDto;
  onClose: () => void;
  onSaved: (board: BoardDto) => void;
  onConflict: () => void;
}

function settingsErrorMessage(caught: unknown): string {
  if (caught instanceof ApiClientError) {
    if (caught.code === 'VALIDATION_ERROR') {
      return 'Giá trị nằm ngoài giới hạn: phiếu từ 0 đến 100, số ngày kẹt từ 1 đến 365. Sửa lại rồi lưu.';
    }
    return `${caught.message} Kiểm tra lại ba con số rồi thử lại.`;
  }
  return 'Không lưu được cài đặt. Kiểm tra kết nối rồi thử lại.';
}

export function SettingsDialog({ board, onClose, onSaved, onConflict }: SettingsDialogProps) {
  const [votingLimit, setVotingLimit] = useState(board.settings.votingLimit);
  const [minVotes, setMinVotes] = useState(board.settings.minVotes);
  const [stalledAfterDays, setStalledAfterDays] = useState(board.settings.stalledAfterDays);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      const updated = await updateBoardSettings(board._id, {
        votingLimit,
        minVotes,
        stalledAfterDays,
        expectedVersion: board.version,
      });
      onSaved(updated);
    } catch (caught) {
      if (caught instanceof ApiClientError && caught.code === 'VERSION_CONFLICT') {
        onConflict();
        return;
      }
      setError(settingsErrorMessage(caught));
    } finally {
      setPending(false);
    }
  }

  return (
    <Modal labelledBy="settings-title" onClose={onClose} closeDisabled={pending}>
      <DialogHeader
        id="settings-title"
        title="Quy tắc board"
        description="Ba con số quyết định cách bỏ phiếu, cách báo cáo chọn ý tưởng và khi nào một thẻ bị coi là kẹt."
        onClose={onClose}
        closeDisabled={pending}
      />
      <form onSubmit={handleSubmit}>
        <div className="space-y-4 px-5 pt-4 sm:px-6">
          <div>
            <label
              htmlFor="settings-voting-limit"
              className="block text-[13px] font-semibold text-ink"
            >
              Giới hạn phiếu cho mỗi người
            </label>
            <input
              id="settings-voting-limit"
              data-autofocus
              type="number"
              min={0}
              max={100}
              inputMode="numeric"
              value={votingLimit}
              onChange={(event) => setVotingLimit(Number(event.target.value))}
              disabled={pending}
              aria-describedby="settings-voting-limit-hint"
              className="field mt-1.5 w-full sm:w-40"
            />
            <p
              id="settings-voting-limit-hint"
              className="mt-1.5 text-[12px] leading-relaxed text-ink-2"
            >
              Mỗi người được bỏ tối đa bấy nhiêu phiếu trên board (0–100).
            </p>
          </div>

          <div>
            <label
              htmlFor="settings-min-votes"
              className="block text-[13px] font-semibold text-ink"
            >
              Số phiếu tối thiểu để vào báo cáo
            </label>
            <input
              id="settings-min-votes"
              type="number"
              min={0}
              max={100}
              inputMode="numeric"
              value={minVotes}
              onChange={(event) => setMinVotes(Number(event.target.value))}
              disabled={pending}
              aria-describedby="settings-min-votes-hint"
              className="field mt-1.5 w-full sm:w-40"
            />
            <p
              id="settings-min-votes-hint"
              className="mt-1.5 text-[12px] leading-relaxed text-ink-2"
            >
              Ghi chú có ít nhất bấy nhiêu phiếu mà chưa thành task sẽ nằm trong mục ý tưởng chờ
              hành động của báo cáo (0–100).
            </p>
          </div>

          <div>
            <label
              htmlFor="settings-stalled-days"
              className="block text-[13px] font-semibold text-ink"
            >
              Số ngày coi là thẻ bị kẹt
            </label>
            <input
              id="settings-stalled-days"
              type="number"
              min={1}
              max={365}
              inputMode="numeric"
              value={stalledAfterDays}
              onChange={(event) => setStalledAfterDays(Number(event.target.value))}
              disabled={pending}
              aria-describedby="settings-stalled-days-hint"
              className="field mt-1.5 w-full sm:w-40"
            />
            <p
              id="settings-stalled-days-hint"
              className="mt-1.5 text-[12px] leading-relaxed text-ink-2"
            >
              Thẻ không được cập nhật quá bấy nhiêu ngày sẽ vào mục thẻ bị kẹt của báo cáo (1–365).
            </p>
          </div>

          {error ? <FormError>{error}</FormError> : null}
        </div>
        <DialogFooter>
          <button type="button" onClick={onClose} disabled={pending} className="btn btn-secondary">
            Hủy
          </button>
          <button type="submit" disabled={pending} className="btn btn-primary">
            {pending ? 'Đang lưu…' : 'Lưu cài đặt'}
          </button>
        </DialogFooter>
      </form>
    </Modal>
  );
}
