import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import type { Activity, ActivityFilter } from '../types';
import { addDays, formatMonthYear, formatShortDate, todayKey } from '../utils/date';
import { ActivityCard } from '../components/ActivityCard';

interface Props {
  anchorDate: string;
  onAnchorDateChange: (date: string) => void;
  days: string[];
  byDate: Map<string, Activity[]>;
  loading: boolean;
  error: string | null;
  filter: ActivityFilter;
  onFilterChange: (filter: ActivityFilter) => void;
  labels: string[];
  onEdit: (activity: Activity) => void;
  onSelectDay: (date: string) => void;
  onCreate: () => void;
}

export function WeekView({
  anchorDate,
  onAnchorDateChange,
  days,
  byDate,
  loading,
  error,
  filter,
  onFilterChange,
  labels,
  onEdit,
  onSelectDay,
  onCreate,
}: Props) {
  const weekStart = days[0] ?? anchorDate;
  const weekEnd = days[6] ?? anchorDate;
  const today = todayKey();

  const setFilter = <K extends keyof ActivityFilter>(key: K, value: ActivityFilter[K]) => {
    onFilterChange({ ...filter, [key]: value });
  };

  const total = Array.from(byDate.values()).reduce((acc, arr) => acc + arr.length, 0);

  return (
    <section className="flex flex-col gap-4 pt-4 font-['Inter',system-ui,-apple-system,'Segoe_UI',Roboto,Helvetica,Arial,sans-serif]" aria-label="Vista semanal">
      <div className="flex flex-wrap items-start justify-between gap-4 max-[720px]:flex-col max-[720px]:items-stretch">
        <div>
          <p className="m-0 mb-1 text-sm font-medium text-ink-muted">Calendario / Semana</p>
          <h1 className="m-0 text-[1.7rem] leading-tight font-semibold text-ink capitalize max-[720px]:text-[1.35rem]">
            {formatMonthYear(anchorDate)}
          </h1>
          <p className="mt-2 mb-0 text-sm text-ink-muted">
            {formatShortDate(weekStart)} - {formatShortDate(weekEnd)} · {total} actividades en la semana
          </p>
        </div>
        <div className="flex items-center gap-2 max-[720px]:w-full">
          <button
            type="button"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-[var(--radius-control)] bg-accent px-4 text-sm font-semibold text-white transition hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30 max-[720px]:w-full"
            onClick={onCreate}
          >
            <Plus size={18} aria-hidden="true" />
            Nueva actividad
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="inline-grid size-11 shrink-0 place-items-center rounded-full border border-line bg-bg text-ink transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
            onClick={() => onAnchorDateChange(addDays(anchorDate, -7))}
            aria-label="Semana anterior"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            type="button"
            className="inline-flex h-11 items-center rounded-[var(--radius-control)] border border-line bg-bg px-4 text-sm font-semibold text-accent transition-colors hover:bg-accent-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
            onClick={() => onAnchorDateChange(todayKey())}
          >
            Esta semana
          </button>
          <button
            type="button"
            className="inline-grid size-11 shrink-0 place-items-center rounded-full border border-line bg-bg text-ink transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
            onClick={() => onAnchorDateChange(addDays(anchorDate, 7))}
            aria-label="Semana siguiente"
          >
            <ChevronRight size={20} />
          </button>
          <input
            type="date"
            className={dateInputClass}
            value={anchorDate}
            onChange={(e) => e.target.value && onAnchorDateChange(e.target.value)}
            aria-label="Ir a fecha"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <FilterField label="Estado">
            <select
              className={controlBase}
              value={filter.status ?? 'all'}
              onChange={(e) => setFilter('status', e.target.value as ActivityFilter['status'])}
            >
              <option value="all">Todos</option>
              <option value="pending">Pendiente</option>
              <option value="in_progress">En curso</option>
              <option value="completed">Completada</option>
            </select>
          </FilterField>
          <FilterField label="Prioridad">
            <select
              className={controlBase}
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
            <select className={controlBase} value={filter.label ?? ''} onChange={(e) => setFilter('label', e.target.value)}>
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
              className={controlBase}
              type="search"
              placeholder="Título o etiqueta..."
              value={filter.query ?? ''}
              onChange={(e) => setFilter('query', e.target.value)}
            />
          </FilterField>
        </div>
      </div>

      {error && <div className="rounded-lg border border-danger/20 bg-danger-bg px-4 py-3 text-sm text-danger" role="alert">{error}</div>}

      {loading ? (
        <div className="flex flex-col items-center gap-2 rounded-[var(--radius-card)] border border-dashed border-line bg-surface px-6 py-10 text-center">
          <p className="m-0 text-sm text-ink-muted">Cargando semana…</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-7">
          {days.map((day) => {
            const items = byDate.get(day) ?? [];
            const isToday = day === today;
            return (
              <div
                key={day}
                className={[
                  'flex min-w-0 flex-col overflow-hidden rounded-[var(--radius-card)] border bg-surface',
                  isToday ? 'border-accent/40 ring-1 ring-accent/15' : 'border-line',
                ].join(' ')}
              >
                <button
                  type="button"
                  className={[
                    'flex w-full items-center justify-between gap-2 border-b border-line px-3 py-3 text-left transition-colors',
                    isToday ? 'bg-accent-soft hover:bg-accent-soft/80' : 'bg-surface-muted hover:bg-surface-hover',
                  ].join(' ')}
                  onClick={() => onSelectDay(day)}
                >
                  <span className="min-w-0 text-sm font-semibold capitalize text-ink">{formatShortDate(day)}</span>
                  <span className="inline-flex min-w-6 shrink-0 items-center justify-center rounded-full border border-line bg-surface px-1.5 py-0.5 text-[0.72rem] font-semibold text-ink-muted">
                    {items.length}
                  </span>
                </button>
                <div className="flex min-h-[120px] flex-col gap-2.5 p-2.5">
                  {items.length === 0 ? (
                    <p className="m-0 px-1 py-4 text-center text-xs text-ink-muted">Sin actividades</p>
                  ) : (
                    items.map((activity) => (
                      <ActivityCard key={`${day}-${activity.id}`} activity={activity} compact onEdit={onEdit} />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

const controlBase =
  'h-11 w-full min-w-0 rounded-[var(--radius-control)] border border-line bg-bg px-3 text-sm text-ink outline-none transition placeholder:text-ink-muted/70 focus:border-accent focus:ring-2 focus:ring-accent/20';

const dateInputClass = `${controlBase} w-auto min-w-0 flex-1 sm:max-w-[220px]`;

function FilterField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5">
      <span className="text-sm font-medium text-ink-muted">{label}</span>
      {children}
    </label>
  );
}
