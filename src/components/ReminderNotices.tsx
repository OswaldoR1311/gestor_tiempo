import { BellRing, X } from 'lucide-react';
import type { ReminderNotice } from '../hooks/useReminders';

interface Props {
  notices: ReminderNotice[];
  onDismiss: (id: string) => void;
}

export function ReminderNotices({ notices, onDismiss }: Props) {
  if (notices.length === 0) return null;
  return (
    <div className="mx-auto mt-3 flex w-full max-w-7xl flex-col gap-2 px-4 max-[720px]:px-3" aria-live="polite" aria-label="Recordatorios">
      {notices.map((n) => (
        <div
          key={n.id}
          className="flex items-start gap-3 rounded-[var(--radius-control)] border border-notice-border bg-notice px-4 py-3 text-notice"
          role="status"
        >
          <div className="mt-0.5 shrink-0 text-notice-icon" aria-hidden="true">
            <BellRing size={18} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="m-0 text-sm font-bold">{n.title}</p>
            <p className="mt-0.5 mb-0 text-sm opacity-90 sm:text-[0.82rem]">{n.body}</p>
          </div>
          <button
            type="button"
            className="focus-ring inline-grid size-11 shrink-0 place-items-center rounded-[var(--radius-control)] transition hover:bg-ink/5 active:bg-ink/10 sm:size-8"
            onClick={() => onDismiss(n.id)}
            aria-label="Cerrar aviso"
          >
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
