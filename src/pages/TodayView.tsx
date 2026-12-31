import { useMemo, useState } from 'react';
import { CalendarX2, ChevronLeft, ChevronRight, Plus, SlidersHorizontal, X } from 'lucide-react';
import type { Activity, ActivityFilter, ActivityStatus } from '../types';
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
  onStatusChange: (id: string, status: ActivityStatus) => void;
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
  onStatusChange,
  onCreate,
}: Props) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const isToday = date === todayKey();

  const pendingActivities = useMemo(() => {
    return [...activities]
      .filter((a) => a.status === 'pending')
      .sort((a, b) => {
        const byPriority = priorityRank[a.priority] - priorityRank[b.priority];
        if (byPriority !== 0) return byPriority;
        const byStart = a.startTime.localeCompare(b.startTime);
        if (byStart !== 0) return byStart;
        return a.title.localeCompare(b.title, 'es');
      });
  }, [activities]);

  const setFilter = <K extends keyof ActivityFilter>(key: K, value: ActivityFilter[K]) => {
    onFilterChange({ ...filter, [key]: value });
  };

  const activeFilterCount = [
    filter.priority && filter.priority !== 'all',
    !!filter.label,
    !!filter.query?.trim(),
  ].filter(Boolean).length;

  const hasActiveFilters = activeFilterCount > 0;

  return (
    <section
      className="relative flex flex-col gap-5 pt-5 font-['Inter',system-ui,-apple-system,'Segoe_UI',Roboto,Helvetica,Arial,sans-serif] sm:pt-6"
      aria-label="Vista de hoy"
    >
      <header className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="m-0 text-[0.8rem] font-medium tracking-[0.01em] text-ink-muted">
            {isToday ? 'Hoy' : 'Fecha seleccionada'}
          </p>
          <h1 className="mt-2 mb-0 max-w-[18ch] text-[2.2rem] font-semibold leading-[1.06] tracking-[-0.02em] text-ink capitalize sm:text-[2.6rem]">
            {formatHumanDate(date)}
          </h1>
          <p className="mt-3 mb-0 text-sm leading-6 text-ink-muted">
            {pendingActivities.length === 0
              ? hasActiveFilters
                ? 'No hay actividades pendientes que coincidan con los filtros.'
                : 'No hay actividades pendientes para este día.'
              : `${pendingActivities.length} ${pendingActivities.length === 1 ? 'actividad pendiente' : 'actividades pendientes'}, ordenadas por prioridad.`}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setFiltersOpen((v) => !v)}
          aria-expanded={filtersOpen}
          aria-controls="today-filters"
          className={[
            'inline-flex h-11 shrink-0 items-center gap-2 rounded-[var(--radius-control)] border px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30',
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
              className="inline-grid size-9 place-items-center rounded-[10px] border border-transparent text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/25"
              aria-label="Cerrar filtros"
            >
              <X size={18} />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="inline-grid size-11 shrink-0 place-items-center rounded-full border border-line bg-bg text-ink transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
              onClick={() => onDateChange(addDays(date, -1))}
              aria-label="Día anterior"
            >
              <ChevronLeft size={20} />
            </button>
            <input
              type="date"
              className={dateInputClass}
              value={date}
              onChange={(e) => e.target.value && onDateChange(e.target.value)}
              aria-label="Seleccionar fecha"
            />
            <button
              type="button"
              className="inline-grid size-11 shrink-0 place-items-center rounded-full border border-line bg-bg text-ink transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
              onClick={() => onDateChange(addDays(date, 1))}
              aria-label="Día siguiente"
            >
              <ChevronRight size={20} />
            </button>
            {!isToday && (
              <button
                type="button"
                className="inline-flex h-11 items-center rounded-[var(--radius-control)] border border-line bg-bg px-4 text-sm font-medium text-accent transition-colors hover:bg-accent-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
                onClick={() => onDateChange(todayKey())}
              >
                Ir a hoy
              </button>
            )}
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
        <div className="rounded-lg border border-danger/20 bg-danger-bg px-4 py-3 text-sm text-danger" role="alert">
          {error}
        </div>
      )}

      <div className="pb-28 sm:pb-24">
        {loading ? (
          <div className="flex flex-col items-center gap-2 rounded-[var(--radius-card)] border border-dashed border-line bg-surface px-6 py-10 text-center">
            <p className="m-0 text-sm text-ink-muted">Cargando actividades…</p>
          </div>
        ) : pendingActivities.length === 0 ? (
          <div className="flex flex-col items-center gap-2.5 rounded-[var(--radius-card)] border border-dashed border-line bg-surface px-6 py-10 text-center">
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
              className="mt-2 inline-flex h-11 items-center justify-center gap-2 rounded-[var(--radius-control)] bg-accent px-5 text-sm font-semibold text-white transition hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
              onClick={onCreate}
            >
              <Plus size={18} aria-hidden="true" />
              Nueva actividad
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {pendingActivities.map((activity) => (
              <ActivityCard
                key={activity.id}
                activity={activity}
                onEdit={onEdit}
                onDelete={onDelete}
                onStatusChange={onStatusChange}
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
        className="fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom))] right-[calc(1rem+env(safe-area-inset-right))] z-40 inline-flex size-14 items-center justify-center rounded-full bg-accent text-white shadow-lg shadow-accent/25 transition hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-2 focus-visible:ring-offset-bg sm:bottom-[calc(1.75rem+env(safe-area-inset-bottom))] sm:right-[calc(1.75rem+env(safe-area-inset-right))]"
      >
        <Plus size={26} aria-hidden="true" />
      </button>
    </section>
  );
}

const controlBase =
  'h-11 w-full min-w-0 rounded-[var(--radius-control)] border border-line bg-bg px-3 text-sm text-ink outline-none transition placeholder:text-ink-muted/70 focus:border-accent focus:ring-2 focus:ring-accent/20';

const filterInputClass = controlBase;

const dateInputClass = `${controlBase} w-auto min-w-0 flex-1 sm:max-w-[220px]`;

function FilterField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5">
      <span className="text-sm font-medium text-ink-muted">{label}</span>
      {children}
    </label>
  );
}
