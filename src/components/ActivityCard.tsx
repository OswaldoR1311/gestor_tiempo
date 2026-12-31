import { Bell, Check, Pencil, Repeat, Trash2 } from 'lucide-react';
import type { Activity } from '../types';
import { expandRecurrenceLabel } from '../utils/recurrence';

interface Props {
  activity: Activity;
  compact?: boolean;
  onEdit?: (activity: Activity) => void;
  onDelete?: (id: string) => void;
  onComplete?: (id: string) => void;
}

const statusLabels: Record<Activity['status'], string> = {
  pending: 'Pendiente',
  in_progress: 'En curso',
  completed: 'Completada',
};

const priorityLabels: Record<Activity['priority'], string> = {
  low: 'Baja',
  medium: 'Media',
  high: 'Alta',
};

const statusStyles: Record<Activity['status'], string> = {
  pending: 'bg-status-pending-bg text-status-pending',
  in_progress: 'bg-status-progress-bg text-status-progress',
  completed: 'bg-status-done-bg text-status-done',
};

const priorityStyles: Record<Activity['priority'], string> = {
  low: 'bg-priority-low-bg text-priority-low',
  medium: 'bg-priority-medium-bg text-priority-medium',
  high: 'bg-priority-high-bg text-priority-high',
};

export function ActivityCard({ activity, compact = false, onEdit, onDelete, onComplete }: Props) {
  const timeRange = `${activity.startTime} - ${activity.endTime}`;
  const description = activity.description?.trim() ?? '';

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

        {description && (
          <p
            className={[
              'm-0 whitespace-pre-line break-words font-normal text-ink-muted',
              compact ? 'mt-1.5 line-clamp-3 text-xs leading-5' : 'mt-2 text-sm leading-6',
            ].join(' ')}
            title={compact ? description : undefined}
          >
            {description}
          </p>
        )}

        {!compact && (
          <div className="mt-3 flex items-center justify-between gap-3">
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2.5">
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

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                className="inline-grid size-11 place-items-center rounded-full border border-status-done/30 bg-bg text-status-done transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-status-done/30 disabled:cursor-default disabled:opacity-50"
                onClick={() => onComplete?.(activity.id)}
                disabled={activity.status === 'completed'}
                aria-label={`Completar ${activity.title}`}
                title={activity.status === 'completed' ? 'Ya completada' : 'Completar'}
              >
                <Check size={18} aria-hidden="true" />
              </button>

              <button
                type="button"
                className="inline-grid size-11 place-items-center rounded-full border border-line bg-bg text-ink transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/20"
                onClick={() => onEdit?.(activity)}
                aria-label={`Editar ${activity.title}`}
                title="Editar"
              >
                <Pencil size={16} aria-hidden="true" />
              </button>

              <button
                type="button"
                className="inline-grid size-11 place-items-center rounded-full border border-danger/30 bg-bg text-danger transition-colors hover:bg-danger-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger/20"
                onClick={() => onDelete?.(activity.id)}
                aria-label={`Eliminar ${activity.title}`}
                title="Eliminar"
              >
                <Trash2 size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {compact && (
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
