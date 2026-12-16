'use client';

import { useState, type FormEvent } from 'react';
import { DialogFooter, DialogHeader, FormError, Modal } from '../../components/ui/modal';
import { ApiClientError, createInvitation } from '../../lib/api';

interface InviteDialogProps {
  boardId: string;
  onClose: () => void;
}

function inviteErrorMessage(caught: unknown): string {
  if (caught instanceof ApiClientError) {
    if (caught.code === 'VALIDATION_ERROR') {
      return 'Email chưa đúng định dạng. Sửa lại email hoặc để trống để tạo link mời chung.';
    }
    return `${caught.message} Thử lại sau ít phút.`;
  }
  return 'Không tạo được link mời. Kiểm tra kết nối rồi thử lại.';
}

export function InviteDialog({ boardId, onClose }: InviteDialogProps) {
  const [email, setEmail] = useState('');
  const [inviteLink, setInviteLink] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setCopyStatus(null);

    try {
      const invitation = await createInvitation(boardId, email.trim() ? email.trim() : undefined);
      setInviteLink(`${window.location.origin}/invite/${encodeURIComponent(invitation.token)}`);
    } catch (caught) {
      setError(inviteErrorMessage(caught));
    } finally {
      setPending(false);
    }
  }

  async function copyLink() {
    if (!inviteLink) return;
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopyStatus('Đã sao chép link. Gửi ngay cho người bạn muốn mời nhé.');
    } catch {
      setCopyStatus('Không tự sao chép được — hãy chọn link và sao chép thủ công.');
    }
  }

  function createAnother() {
    setInviteLink(null);
    setEmail('');
    setCopyStatus(null);
    setError(null);
  }

  return (
    <Modal labelledBy="invite-title" onClose={onClose} closeDisabled={pending}>
      <DialogHeader
        id="invite-title"
        title="Mời thành viên"
        description="Tạo link mời để đồng đội tham gia board này."
        onClose={onClose}
        closeDisabled={pending}
      />

      {inviteLink ? (
        <>
          <div className="px-5 pt-4 sm:px-6">
            <p className="note-paper rounded-[8px] px-3 py-2.5 text-[13px] font-medium leading-relaxed">
              Link chỉ hiện một lần. Sao chép và gửi ngay cho người cần mời.
            </p>
            <label htmlFor="invite-link" className="mt-4 block text-[13px] font-semibold text-ink">
              Link mời
            </label>
            <input
              id="invite-link"
              readOnly
              value={inviteLink}
              onFocus={(event) => event.currentTarget.select()}
              className="field mt-1.5 font-mono text-[12px]"
            />
            <button
              type="button"
              onClick={() => void copyLink()}
              className="btn btn-primary mt-2.5 w-full"
            >
              Sao chép link
            </button>
            <p aria-live="polite" className="mt-2 min-h-4 text-[12px] leading-snug text-ink-2">
              {copyStatus}
            </p>
          </div>
          <DialogFooter>
            <button type="button" onClick={createAnother} className="btn btn-secondary">
              Tạo link khác
            </button>
            <button type="button" onClick={onClose} className="btn btn-primary">
              Xong
            </button>
          </DialogFooter>
        </>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="px-5 pt-4 sm:px-6">
            <label htmlFor="invite-email" className="block text-[13px] font-semibold text-ink">
              Email người nhận (tùy chọn)
            </label>
            <input
              id="invite-email"
              type="email"
              data-autofocus
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="dongdoi@congty.com"
              aria-describedby="invite-email-hint"
              className="field mt-1.5"
            />
            <p id="invite-email-hint" className="mt-1.5 text-[12px] leading-relaxed text-ink-2">
              Nếu nhập email, chỉ tài khoản dùng đúng email đó mới nhận được lời mời. NexTask chưa
              gửi email tự động — bạn sao chép link rồi gửi trực tiếp cho họ.
            </p>

            {error ? <FormError>{error}</FormError> : null}
          </div>
          <DialogFooter>
            <button
              type="button"
              onClick={onClose}
              disabled={pending}
              className="btn btn-secondary"
            >
              Hủy
            </button>
            <button type="submit" disabled={pending} className="btn btn-primary">
              {pending ? 'Đang tạo link…' : 'Tạo link mời'}
            </button>
          </DialogFooter>
        </form>
      )}
    </Modal>
  );
}
