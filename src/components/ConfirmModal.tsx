import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

interface Props {
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  busy?: boolean;
  onConfirm: () => Promise<void> | void;
  onCancel: () => void;
}

export function ConfirmModal({
  message,
  confirmLabel = 'Completar',
  cancelLabel = 'Cancelar',
  busy = false,
  onConfirm,
  onCancel,
}: Props) {
  const confirmRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    confirmRef.current?.focus();
    return () => previous?.focus();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [busy, onCancel]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={message}
    >
      <div
        className="absolute inset-0 bg-backdrop"
        onClick={() => !busy && onCancel()}
        aria-hidden="true"
      />
      <div className="modal-panel relative w-full max-w-[400px] rounded-[var(--radius-card)] border border-line bg-surface p-5 shadow-2xl sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <p className="m-0 font-sans text-base font-semibold text-ink text-balance">{message}</p>
          <button
            type="button"
            className="focus-ring inline-grid size-9 shrink-0 place-items-center rounded-[var(--radius-control)] border border-line bg-surface text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink disabled:cursor-not-allowed disabled:opacity-65"
            onClick={onCancel}
            disabled={busy}
            aria-label="Cerrar"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            className="focus-ring inline-flex h-11 items-center justify-center rounded-[var(--radius-control)] border border-line bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-65"
            onClick={onCancel}
            disabled={busy}
          >
            {cancelLabel}
          </button>
          <button
            ref={confirmRef}
            type="button"
            className="focus-ring inline-flex h-11 items-center justify-center rounded-[var(--radius-control)] bg-accent px-5 text-sm font-semibold text-ink-inverse transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-65"
            onClick={() => void onConfirm()}
            disabled={busy}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
