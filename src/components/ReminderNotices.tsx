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
          className="flex items-start gap-3 rounded-[10px] border border-amber-300/70 bg-amber-50 px-4 py-3 text-amber-900 shadow-sm dark:border-amber-700/50 dark:bg-amber-950/40 dark:text-amber-100"
          role="status"
        >
          <div className="mt-0.5 text-amber-600 dark:text-amber-300" aria-hidden="true">
            <BellRing size={18} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="m-0 text-sm font-bold">{n.title}</p>
            <p className="mt-0.5 mb-0 text-[0.82rem] opacity-90">{n.body}</p>
          </div>
          <button
            type="button"
            className="inline-grid place-items-center rounded p-1 text-current/80 transition hover:bg-black/5 hover:text-current dark:hover:bg-white/10"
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
