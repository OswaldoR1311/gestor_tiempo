import { useMemo, useState } from 'react';
import { CalendarX2, ChevronLeft, ChevronRight, Plus, SlidersHorizontal, X } from 'lucide-react';
import type { Activity, ActivityFilter } from '../types';
import { addDays, formatHumanDate, todayKey } from '../utils/date';
import { ActivityCard } from '../components/ActivityCard';

interface Props {
  date: string;
  onDateChange: (date: string) => void;
  activities: Activity[];
  loading: boolean;
  error: string | null;
  filter: ActivityFilter;
  onFilterChange: (filter: ActivityFilter) => void;
  labels: string[];
  onEdit: (activity: Activity) => void;
  onDelete: (id: string) => void;
  onComplete: (id: string) => void;
  onCreate: () => void;
}

const priorityRank: Record<Activity['priority'], number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export function TodayView({
  date,
  onDateChange,
  activities,
  loading,
  error,
  filter,
  onFilterChange,
  labels,
  onEdit,
  onDelete,
  onComplete,
  onCreate,
}: Props) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const isToday = date === todayKey();

  const sortedActivities = useMemo(() => {
    return [...activities].sort((a, b) => {
      const byPriority = priorityRank[a.priority] - priorityRank[b.priority];
      if (byPriority !== 0) return byPriority;
      const byStart = a.startTime.localeCompare(b.startTime);
      if (byStart !== 0) return byStart;
      return a.title.localeCompare(b.title, 'es');
    });
  }, [activities]);

  const pendingCount = useMemo(
    () => sortedActivities.filter((a) => a.status === 'pending' || a.status === 'in_progress').length,
    [sortedActivities],
  );

  const activeFilterCount = [
    filter.priority && filter.priority !== 'all',
    !!filter.label,
    !!filter.query?.trim(),
  ].filter(Boolean).length;

  const hasActiveFilters = activeFilterCount > 0;

  const setFilter = <K extends keyof ActivityFilter>(key: K, value: ActivityFilter[K]) => {
    onFilterChange({ ...filter, [key]: value });
  };

  return (
    <section
      className="relative flex flex-col gap-5 pt-5 font-sans sm:pt-7"
      aria-label="Vista de hoy"
    >
      <header className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="m-0 text-[clamp(1.5rem,6.4vw,2.5rem)] font-semibold leading-[1.12] tracking-[-0.025em] text-ink text-balance">
            {formatHumanDate(date)}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span
              className={[
                'inline-flex min-w-8 items-center justify-center rounded-full border px-2.5 py-1 text-sm font-semibold tabular-nums',
                pendingCount > 0
                  ? 'border-accent/20 bg-accent-soft text-accent'
                  : 'border-line bg-surface-muted text-ink-muted',
              ].join(' ')}
              title="Actividades pendientes o en curso"
              aria-label={`${pendingCount} ${pendingCount === 1 ? 'actividad pendiente o en curso' : 'actividades pendientes o en curso'}`}
            >
              {pendingCount}
            </span>
            <span
              className={[
                'inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium',
                isToday
                  ? 'border-status-done/25 bg-status-done-bg text-status-done'
                  : 'border-line bg-surface-muted text-ink-muted',
              ].join(' ')}
            >
              {isToday ? 'Hoy' : 'Otra fecha'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setFiltersOpen((v) => !v)}
          aria-expanded={filtersOpen}
          aria-controls="today-filters"
          className={[
            'focus-ring inline-flex h-11 shrink-0 items-center gap-2 rounded-[var(--radius-control)] border px-3.5 text-sm font-medium transition-colors',
            filtersOpen || hasActiveFilters
              ? 'border-accent/40 bg-accent-soft text-accent'
              : 'border-line bg-surface text-ink-muted hover:bg-surface-muted hover:text-ink',
          ].join(' ')}
          title={filtersOpen ? 'Ocultar filtros' : 'Mostrar filtros'}
        >
          <SlidersHorizontal size={17} aria-hidden="true" />
          <span className="hidden sm:inline">Filtros</span>
          {activeFilterCount > 0 && (
            <span className="inline-flex min-w-5 items-center justify-center rounded-full border border-accent/20 bg-surface px-1.5 py-0.5 text-[11px] font-semibold text-accent">
              {activeFilterCount}
            </span>
          )}
        </button>
      </header>

      {filtersOpen && (
        <div
          id="today-filters"
          className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-4 sm:p-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="m-0 text-sm font-medium text-ink">Filtros</p>
              <p className="mt-1 mb-0 text-sm text-ink-muted">Ajusta la fecha o acota la lista.</p>
            </div>
            <button
              type="button"
              onClick={() => setFiltersOpen(false)}
              className="focus-ring inline-grid size-9 place-items-center rounded-[var(--radius-control)] border border-transparent text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
              aria-label="Cerrar filtros"
            >
              <X size={18} />
            </button>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-2">
            <input
              type="date"
              className={`${dateInputClass} w-full sm:flex-1`}
              value={date}
              onChange={(e) => e.target.value && onDateChange(e.target.value)}
              aria-label="Seleccionar fecha"
            />
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                className="focus-ring inline-grid size-11 shrink-0 place-items-center rounded-full border border-line bg-surface text-ink transition-colors hover:bg-surface-muted active:bg-surface-hover"
                onClick={() => onDateChange(addDays(date, -1))}
                aria-label="Día anterior"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                type="button"
                className="focus-ring inline-grid size-11 shrink-0 place-items-center rounded-full border border-line bg-surface text-ink transition-colors hover:bg-surface-muted active:bg-surface-hover"
                onClick={() => onDateChange(addDays(date, 1))}
                aria-label="Día siguiente"
              >
                <ChevronRight size={20} />
              </button>
              {!isToday && (
                <button
                  type="button"
                  className="focus-ring inline-flex h-11 flex-1 items-center justify-center rounded-[var(--radius-control)] border border-line bg-surface px-4 text-sm font-medium text-accent transition-colors hover:bg-accent-soft active:bg-accent-soft sm:flex-none"
                  onClick={() => onDateChange(todayKey())}
                >
                  Ir a hoy
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <FilterField label="Prioridad">
              <select
                className={filterInputClass}
                value={filter.priority ?? 'all'}
                onChange={(e) => setFilter('priority', e.target.value as ActivityFilter['priority'])}
              >
                <option value="all">Todas</option>
                <option value="high">Alta</option>
                <option value="medium">Media</option>
                <option value="low">Baja</option>
              </select>
            </FilterField>

            <FilterField label="Etiqueta">
              <select
                className={filterInputClass}
                value={filter.label ?? ''}
                onChange={(e) => setFilter('label', e.target.value)}
              >
                <option value="">Todas</option>
                {labels.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </FilterField>

            <FilterField label="Buscar">
              <input
                className={filterInputClass}
                type="search"
                placeholder="Título o etiqueta..."
                value={filter.query ?? ''}
                onChange={(e) => setFilter('query', e.target.value)}
              />
            </FilterField>
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-[var(--radius-card)] border border-danger/25 bg-danger-bg px-4 py-3 text-sm text-danger" role="alert">
          {error}
        </div>
      )}

      <div className="pb-28 sm:pb-24">
        {loading ? (
          <div className="flex flex-col items-center gap-2 rounded-[var(--radius-card)] border border-dashed border-line bg-surface px-6 py-10 text-center">
            <p className="m-0 text-sm text-ink-muted">Cargando actividades…</p>
          </div>
        ) : sortedActivities.length === 0 ? (
          <div className="flex flex-col items-center gap-2.5 rounded-[var(--radius-card)] border border-dashed border-line bg-surface px-6 py-12 text-center">
            <div className="grid size-12 place-items-center rounded-full bg-surface-muted text-ink-muted" aria-hidden="true">
              <CalendarX2 size={24} />
            </div>
            <h2 className="m-0 text-lg font-semibold text-ink">No hay actividades</h2>
            <p className="m-0 max-w-md text-sm text-ink-muted">
              {hasActiveFilters
                ? 'Prueba ajustando los filtros o crea una nueva actividad.'
                : 'Crea tu primera actividad para organizar este día.'}
            </p>
            <button
              type="button"
              className="focus-ring mt-2 inline-flex h-11 items-center justify-center gap-2 rounded-[var(--radius-control)] bg-accent px-5 text-sm font-semibold text-ink-inverse transition hover:bg-accent-hover"
              onClick={onCreate}
            >
              <Plus size={18} aria-hidden="true" />
              Nueva actividad
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {sortedActivities.map((activity) => (
              <ActivityCard
                key={activity.id}
                activity={activity}
                onEdit={onEdit}
                onDelete={onDelete}
                onComplete={onComplete}
              />
            ))}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onCreate}
        aria-label="Nueva actividad"
        title="Nueva actividad"
        className="focus-ring fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom))] right-[calc(1rem+env(safe-area-inset-right))] z-40 inline-flex size-14 items-center justify-center rounded-full bg-accent text-ink-inverse shadow-lg transition hover:bg-accent-hover sm:bottom-[calc(1.75rem+env(safe-area-inset-bottom))] sm:right-[calc(1.75rem+env(safe-area-inset-right))]"
      >
        <Plus size={26} aria-hidden="true" />
      </button>
    </section>
  );
}

const controlBase =
  'focus-ring h-11 w-full min-w-0 rounded-[var(--radius-control)] border border-line bg-surface px-3 text-base text-ink outline-none transition placeholder:text-ink-muted/70 focus:border-accent sm:text-sm';

const filterInputClass = controlBase;

const dateInputClass = `${controlBase} min-w-0 sm:max-w-[220px]`;

function FilterField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5">
      <span className="text-sm font-medium text-ink-muted">{label}</span>
      {children}
    </label>
  );
}
