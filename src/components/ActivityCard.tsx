import { Bell, Pencil, Repeat, Trash2 } from 'lucide-react';
import type { Activity, ActivityStatus } from '../types';
import { expandRecurrenceLabel } from '../utils/recurrence';

interface Props {
  activity: Activity;
  compact?: boolean;
  onEdit?: (activity: Activity) => void;
  onDelete?: (id: string) => void;
  onStatusChange?: (id: string, status: ActivityStatus) => void;
}

const statusLabels: Record<ActivityStatus, string> = {
  pending: 'Pendiente',
  in_progress: 'En curso',
  completed: 'Completada',
};

const priorityLabels: Record<string, string> = {
  low: 'Baja',
  medium: 'Media',
  high: 'Alta',
};

const statusStyles: Record<ActivityStatus, string> = {
  pending: 'bg-status-pending-bg text-status-pending',
  in_progress: 'bg-status-progress-bg text-status-progress',
  completed: 'bg-status-done-bg text-status-done',
};

const priorityStyles: Record<Activity['priority'], string> = {
  low: 'bg-priority-low-bg text-priority-low',
  medium: 'bg-priority-medium-bg text-priority-medium',
  high: 'bg-priority-high-bg text-priority-high',
};

export function ActivityCard({ activity, compact = false, onEdit, onDelete, onStatusChange }: Props) {
  const timeRange = `${activity.startTime} - ${activity.endTime}`;

  return (
    <article
      className={[
        'rounded-[var(--radius-card)] border border-line bg-surface font-["Inter",system-ui,-apple-system,"Segoe_UI",Roboto,Helvetica,Arial,sans-serif]',
        compact ? 'p-3.5' : 'p-4 shadow-sm sm:p-5',
      ].join(' ')}
      aria-label={`Actividad ${activity.title}`}
    >
      <div className="min-w-0">
        <div className="flex items-start justify-between gap-4">
          <h3 className="m-0 min-w-0 flex-1 break-words text-base font-semibold leading-snug text-ink">
            {activity.title}
          </h3>
          <span className="shrink-0 whitespace-nowrap text-sm font-medium tabular-nums text-ink-muted">
            {timeRange}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2.5">
          <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${priorityStyles[activity.priority]}`}>
            {priorityLabels[activity.priority]}
          </span>
          <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[activity.status]}`}>
            {statusLabels[activity.status]}
          </span>
          {activity.label && (
            <span className="inline-flex items-center rounded-full border border-line bg-surface-muted px-2.5 py-1 text-xs font-medium text-ink-muted">
              {activity.label}
            </span>
          )}
          {activity.recurrence !== 'none' && (
            <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
              <Repeat size={13} aria-hidden="true" />
              {expandRecurrenceLabel(activity.recurrence)}
            </span>
          )}
          {activity.reminderMinutesBefore != null && (
            <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted" title={`Recordatorio ${activity.reminderMinutesBefore} min antes`}>
              <Bell size={13} aria-hidden="true" />
              {activity.reminderMinutesBefore} min
            </span>
          )}
        </div>

        {!compact && (
          <div className="mt-4 flex flex-col gap-3 border-t border-line/70 pt-3 sm:flex-row sm:items-center sm:justify-between">
            <label className="flex min-w-0 flex-col gap-1.5 sm:max-w-[220px] sm:flex-1">
              <span className="text-sm font-medium text-ink-muted">Estado</span>
              <select
                className="h-11 w-full min-w-0 rounded-[var(--radius-control)] border border-line bg-bg px-3 text-sm text-ink outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20"
                value={activity.status}
                onChange={(e) => onStatusChange?.(activity.id, e.target.value as ActivityStatus)}
              >
                <option value="pending">Pendiente</option>
                <option value="in_progress">En curso</option>
                <option value="completed">Completada</option>
              </select>
            </label>

            <div className="flex items-center gap-2 sm:pt-6">
              <button
                type="button"
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-line bg-bg px-4 text-sm font-semibold text-ink transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/20 sm:flex-none"
                onClick={() => onEdit?.(activity)}
                aria-label={`Editar ${activity.title}`}
              >
                <Pencil size={16} aria-hidden="true" />
                Editar
              </button>

              <button
                type="button"
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-danger/30 bg-bg px-4 text-sm font-semibold text-danger transition-colors hover:bg-danger-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger/20 sm:flex-none"
                onClick={() => onDelete?.(activity.id)}
                aria-label={`Eliminar ${activity.title}`}
              >
                <Trash2 size={16} aria-hidden="true" />
                Eliminar
              </button>
            </div>
          </div>
        )}

        {compact && (
          <button
            type="button"
            className="mt-3 inline-flex items-center gap-1.5 rounded text-sm font-semibold text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/20"
            onClick={() => onEdit?.(activity)}
          >
            <Pencil size={14} aria-hidden="true" />
            Ver / editar
          </button>
        )}
      </div>
    </article>
  );
}
