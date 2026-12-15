'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { IconX } from '../icons';

interface ModalProps {
  labelledBy: string;
  onClose: () => void;
  closeDisabled?: boolean;
  size?: 'md' | 'lg';
  children: ReactNode;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function Modal({
  labelledBy,
  onClose,
  closeDisabled = false,
  size = 'md',
  children,
}: ModalProps) {
  const panelRef = useRef<HTMLElement | null>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const closeDisabledRef = useRef(closeDisabled);
  closeDisabledRef.current = closeDisabled;

  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const panel = panelRef.current;
    if (!panel) return;

    const first =
      panel.querySelector<HTMLElement>('[data-autofocus]') ??
      panel.querySelector<HTMLElement>(FOCUSABLE) ??
      panel;
    first.focus({ preventScroll: true });

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        if (!closeDisabledRef.current) {
          event.stopPropagation();
          closeRef.current();
        }
        return;
      }
      if (event.key !== 'Tab') return;
      const currentPanel = panelRef.current;
      if (!currentPanel) return;
      const nodes = [...currentPanel.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
        (node) => node.offsetParent !== null || node === document.activeElement,
      );
      if (nodes.length === 0) {
        event.preventDefault();
        currentPanel.focus();
        return;
      }
      const firstNode = nodes[0]!;
      const lastNode = nodes[nodes.length - 1]!;
      const active = document.activeElement;
      if (event.shiftKey) {
        if (active === firstNode || !currentPanel.contains(active)) {
          event.preventDefault();
          lastNode.focus();
        }
      } else if (active === lastNode || !currentPanel.contains(active)) {
        event.preventDefault();
        firstNode.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (previous && document.contains(previous)) {
        previous.focus({ preventScroll: true });
      }
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#0b141a]/55 p-0 sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !closeDisabled) closeRef.current();
      }}
    >
      <section
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
        className={`max-h-[92dvh] w-full overflow-y-auto rounded-t-[16px] border border-line bg-surface shadow-[var(--shadow-float)] outline-none sm:rounded-[14px] ${
          size === 'lg' ? 'sm:max-w-[580px]' : 'sm:max-w-[460px]'
        }`}
      >
        {children}
      </section>
    </div>
  );
}

interface DialogHeaderProps {
  id: string;
  title: string;
  description?: string;
  onClose: () => void;
  closeDisabled?: boolean;
}

export function DialogHeader({
  id,
  title,
  description,
  onClose,
  closeDisabled = false,
}: DialogHeaderProps) {
  return (
    <div className="flex items-start justify-between gap-4 px-5 pt-5 sm:px-6">
      <div className="min-w-0">
        <h2
          id={id}
          className="font-display text-[21px] font-semibold leading-[1.2] tracking-[-0.01em] text-ink"
        >
          {title}
        </h2>
        {description ? (
          <p className="mt-1.5 text-[13px] leading-relaxed text-ink-2">{description}</p>
        ) : null}
      </div>
      <button
        type="button"
        onClick={onClose}
        disabled={closeDisabled}
        className="btn btn-ghost btn-sm -mr-2 shrink-0"
      >
        <IconX className="size-4" />
        Đóng
      </button>
    </div>
  );
}

export function DialogFooter({ children }: { children: ReactNode }) {
  return (
    <div className="mt-5 flex flex-col-reverse gap-2 border-t border-line px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
      {children}
    </div>
  );
}

export function FormError({ children }: { children: ReactNode }) {
  return (
    <p
      role="alert"
      className="mt-4 rounded-[8px] border border-halt/30 bg-halt/10 px-3 py-2.5 text-[13px] font-medium leading-relaxed text-halt"
    >
      {children}
    </p>
  );
}
