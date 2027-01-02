import { Bell, Check, Clock, Pencil, Repeat, Trash2 } from 'lucide-react';
import type { Activity } from '../types';
import { expandRecurrenceLabel } from '../utils/recurrence';

interface Props {
  activity: Activity;
  compact?: boolean;
  /** Ocupa todo el ancho del contenedor sin borde ni radio propios (filas dentro de una hoja de día). */
  flush?: boolean;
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

export function ActivityCard({ activity, compact = false, flush = false, onEdit, onDelete, onComplete }: Props) {
  const timeRange = `${activity.startTime} - ${activity.endTime}`;
  const description = activity.description?.trim() ?? '';
  const isCompleted = activity.status === 'completed';

  return (
    <article
      className={[
        'font-sans transition-opacity',
        flush
          ? 'border-t border-line first:border-t-0'
          : 'rounded-[var(--radius-card)] border border-line bg-surface',
        compact ? 'p-3.5' : 'p-4 sm:p-5',
        isCompleted ? 'opacity-50' : '',
      ].join(' ')}
      aria-label={`Actividad ${activity.title}`}
    >
      <div className="min-w-0">
        <h3 className="m-0 min-w-0 break-words text-base font-semibold leading-snug text-ink text-balance">
          {activity.title}
        </h3>

        {description && (
          <p
            className={[
              'm-0 whitespace-pre-line break-words font-normal text-ink-muted text-pretty',
              compact ? 'mt-1.5 line-clamp-3 text-xs leading-5' : 'mt-1.5 text-sm leading-6',
            ].join(' ')}
            title={compact ? description : undefined}
          >
            {description}
          </p>
        )}

        {!compact && (
          <div className="mt-3 flex flex-col gap-3 sm:mt-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-muted px-2.5 py-1 text-xs font-medium tabular-nums text-ink-muted">
                <Clock size={13} aria-hidden="true" />
                {timeRange}
              </span>
              <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[activity.status]}`}>
                {statusLabels[activity.status]}
              </span>
              <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${priorityStyles[activity.priority]}`}>
                {priorityLabels[activity.priority]}
              </span>
              {activity.label && (
                <span className="inline-flex max-w-full items-center truncate rounded-full border border-line bg-surface-muted px-2.5 py-1 text-xs font-medium text-ink-muted">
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

            <div className="flex shrink-0 items-center justify-end gap-2 border-t border-line pt-3 sm:border-t-0 sm:pt-0">
              <button
                type="button"
                className="focus-ring inline-grid size-11 place-items-center rounded-full border border-status-done/30 bg-surface text-status-done transition-colors hover:bg-status-done-bg active:bg-status-done-bg disabled:cursor-default"
                onClick={() => onComplete?.(activity.id)}
                disabled={isCompleted}
                aria-label={`Completar ${activity.title}`}
                title={isCompleted ? 'Ya completada' : 'Completar'}
              >
                <Check size={18} aria-hidden="true" />
              </button>

              <button
                type="button"
                className="focus-ring inline-grid size-11 place-items-center rounded-full border border-line bg-surface text-ink transition-colors hover:bg-surface-muted active:bg-surface-hover"
                onClick={() => onEdit?.(activity)}
                aria-label={`Editar ${activity.title}`}
                title="Editar"
              >
                <Pencil size={16} aria-hidden="true" />
              </button>

              <button
                type="button"
                className="focus-ring inline-grid size-11 place-items-center rounded-full border border-danger/30 bg-surface text-danger transition-colors hover:bg-danger-bg active:bg-danger-bg"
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
          <>
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full border border-line bg-surface-muted px-2 py-0.5 text-[0.7rem] font-medium tabular-nums text-ink-muted">
                <Clock size={11} aria-hidden="true" />
                {timeRange}
              </span>
              <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[0.7rem] font-semibold ${statusStyles[activity.status]}`}>
                {statusLabels[activity.status]}
              </span>
              <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[0.7rem] font-semibold ${priorityStyles[activity.priority]}`}>
                {priorityLabels[activity.priority]}
              </span>
              {activity.label && (
                <span className="inline-flex max-w-full items-center truncate rounded-full border border-line bg-surface-muted px-2 py-0.5 text-[0.7rem] font-medium text-ink-muted">
                  {activity.label}
                </span>
              )}
              {activity.recurrence !== 'none' && (
                <span className="inline-flex items-center gap-1 text-[0.7rem] text-ink-muted">
                  <Repeat size={12} aria-hidden="true" />
                  {expandRecurrenceLabel(activity.recurrence)}
                </span>
              )}
              {activity.reminderMinutesBefore != null && (
                <span className="inline-flex items-center gap-1 text-[0.7rem] text-ink-muted" title={`Recordatorio ${activity.reminderMinutesBefore} min antes`}>
                  <Bell size={12} aria-hidden="true" />
                  {activity.reminderMinutesBefore} min
                </span>
              )}
            </div>

            <div className="mt-3 flex items-center gap-2">
              {onComplete && (
                <button
                  type="button"
                  className="focus-ring inline-grid size-11 shrink-0 place-items-center rounded-full border border-status-done/30 bg-surface text-status-done transition-colors hover:bg-status-done-bg active:bg-status-done-bg disabled:cursor-default disabled:opacity-50"
                  onClick={() => onComplete(activity.id)}
                  disabled={isCompleted}
                  aria-label={`Completar ${activity.title}`}
                  title={isCompleted ? 'Ya completada' : 'Completar'}
                >
                  <Check size={16} aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                className="focus-ring inline-flex min-h-11 items-center gap-1.5 rounded text-sm font-semibold text-accent hover:underline active:text-accent-hover"
                onClick={() => onEdit?.(activity)}
              >
                <Pencil size={14} aria-hidden="true" />
                Ver / editar
              </button>
            </div>
          </>
        )}
      </div>
    </article>
  );
}
