import { useCallback, useEffect, useRef, useState } from 'react';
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
  onComplete: (id: string) => void;
  onSelectDay: (date: string) => void;
  onCreate: () => void;
}

function pendingCountOf(items: Activity[]): number {
  return items.filter((a) => a.status === 'pending' || a.status === 'in_progress').length;
}

function initialDayIndex(days: string[]): number {
  const todayIndex = days.indexOf(todayKey());
  return todayIndex >= 0 ? todayIndex : 0;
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
  onComplete,
  onSelectDay,
  onCreate,
}: Props) {
  const [activeIndex, setActiveIndex] = useState(() => initialDayIndex(days));
  const trackRef = useRef<HTMLDivElement>(null);
  const weekStart = days[0] ?? anchorDate;
  const weekEnd = days[6] ?? anchorDate;
  const today = todayKey();

  const setFilter = <K extends keyof ActivityFilter>(key: K, value: ActivityFilter[K]) => {
    onFilterChange({ ...filter, [key]: value });
  };

  const total = Array.from(byDate.values()).reduce((acc, arr) => acc + pendingCountOf(arr), 0);

  const goTo = useCallback((index: number) => {
    const clamped = Math.max(0, Math.min(days.length - 1, index));
    setActiveIndex(clamped);
    const track = trackRef.current;
    if (!track) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollTo({ left: clamped * track.clientWidth, behavior: reduced ? 'auto' : 'smooth' });
  }, [days.length]);

  useEffect(() => {
    const index = initialDayIndex(days);
    setActiveIndex(index);
    const track = trackRef.current;
    if (track) track.scrollLeft = index * track.clientWidth;
  }, [weekStart]);

  const onScroll = () => {
    const track = trackRef.current;
    if (!track || !track.clientWidth) return;
    const index = Math.round(track.scrollLeft / track.clientWidth);
    setActiveIndex((prev) => (prev === index ? prev : index));
  };

  const onTrackKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goTo(activeIndex + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goTo(activeIndex - 1);
    }
  };

  return (
    <section className="flex flex-col gap-4 pt-4 font-sans sm:pt-6" aria-label="Vista semanal">
      <div className="flex flex-wrap items-start justify-between gap-4 max-[720px]:flex-col max-[720px]:items-stretch">
        <div>
          <h1 className="m-0 text-[clamp(1.35rem,5.6vw,1.7rem)] leading-tight font-semibold tracking-[-0.025em] text-ink text-balance">
            {formatMonthYear(anchorDate)}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="text-sm text-ink-muted">
              {formatShortDate(weekStart)} - {formatShortDate(weekEnd)}
            </span>
            <span
              className={[
                'inline-flex min-w-8 items-center justify-center rounded-full border px-2.5 py-0.5 text-xs font-semibold tabular-nums',
                total > 0
                  ? 'border-accent/20 bg-accent-soft text-accent'
                  : 'border-line bg-surface-muted text-ink-muted',
              ].join(' ')}
              title="Actividades pendientes o en curso"
              aria-label={`${total} ${total === 1 ? 'actividad pendiente o en curso' : 'actividades pendientes o en curso'} en la semana`}
            >
              {total}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 max-[720px]:w-full">
          <button
            type="button"
            className="focus-ring inline-flex h-11 items-center justify-center gap-2 rounded-[var(--radius-control)] bg-accent px-4 text-sm font-semibold text-ink-inverse transition hover:bg-accent-hover active:bg-accent-hover max-[720px]:w-full"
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
            className="focus-ring inline-grid size-11 shrink-0 place-items-center rounded-full border border-line bg-surface text-ink transition-colors hover:bg-surface-muted active:bg-surface-hover"
            onClick={() => onAnchorDateChange(addDays(anchorDate, -7))}
            aria-label="Semana anterior"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            type="button"
            className="focus-ring inline-flex h-11 items-center rounded-[var(--radius-control)] border border-line bg-surface px-4 text-sm font-semibold text-accent transition-colors hover:bg-accent-soft active:bg-accent-soft"
            onClick={() => onAnchorDateChange(todayKey())}
          >
            Esta semana
          </button>
          <button
            type="button"
            className="focus-ring inline-grid size-11 shrink-0 place-items-center rounded-full border border-line bg-surface text-ink transition-colors hover:bg-surface-muted active:bg-surface-hover"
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

      {error && <div className="rounded-[var(--radius-card)] border border-danger/25 bg-danger-bg px-4 py-3 text-sm text-danger" role="alert">{error}</div>}

      {loading ? (
        <div className="flex flex-col items-center gap-2 rounded-[var(--radius-card)] border border-dashed border-line bg-surface px-6 py-10 text-center">
          <p className="m-0 text-sm text-ink-muted">Cargando semana…</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="focus-ring inline-grid size-11 shrink-0 place-items-center rounded-full border border-line bg-surface text-ink transition-colors hover:bg-surface-muted active:bg-surface-hover disabled:cursor-default disabled:opacity-45"
                onClick={() => goTo(activeIndex - 1)}
                disabled={activeIndex === 0}
                aria-label="Día anterior de la semana"
              >
                <ChevronLeft size={20} />
              </button>
              <span className="text-sm font-semibold text-ink" aria-live="polite">
                {formatShortDate(days[activeIndex] ?? anchorDate)}
              </span>
              <button
                type="button"
                className="focus-ring inline-grid size-11 shrink-0 place-items-center rounded-full border border-line bg-surface text-ink transition-colors hover:bg-surface-muted active:bg-surface-hover disabled:cursor-default disabled:opacity-45"
                onClick={() => goTo(activeIndex + 1)}
                disabled={activeIndex >= days.length - 1}
                aria-label="Día siguiente de la semana"
              >
                <ChevronRight size={20} />
              </button>
            </div>
            <span className="inline-flex items-center rounded-full border border-line bg-surface-muted px-2.5 py-1 text-xs font-semibold tabular-nums text-ink-muted">
              {activeIndex + 1} / {days.length}
            </span>
          </div>

          <div
            ref={trackRef}
            onScroll={onScroll}
            onKeyDown={onTrackKeyDown}
            className="focus-ring flex w-full snap-x snap-mandatory overflow-x-auto pb-2"
            role="region"
            aria-label="Carrusel de días de la semana"
            aria-roledescription="carrusel"
            tabIndex={0}
          >
            {days.map((day) => {
              const items = byDate.get(day) ?? [];
              const pending = pendingCountOf(items);
              const isToday = day === today;
              return (
                <div
                  key={day}
                  role="group"
                  aria-roledescription="día"
                  aria-label={formatShortDate(day)}
                  className={[
                    'flex w-full min-w-0 shrink-0 snap-start flex-col overflow-hidden rounded-[var(--radius-card)] border bg-surface',
                    isToday ? 'border-accent/40' : 'border-line',
                  ].join(' ')}
                >
                  <button
                    type="button"
                    className={[
                      'focus-ring flex w-full items-center justify-between gap-2 border-b border-line px-4 py-3 text-left transition-colors',
                      isToday ? 'bg-accent-soft hover:bg-accent-soft/80' : 'bg-surface-muted hover:bg-surface-hover active:bg-surface-hover',
                    ].join(' ')}
                    onClick={() => onSelectDay(day)}
                  >
                    <span className="min-w-0 text-sm font-semibold text-ink">{formatShortDate(day)}</span>
                    <span
                      className={[
                        'inline-flex min-w-6 shrink-0 items-center justify-center rounded-full border px-1.5 py-0.5 text-[0.72rem] font-semibold tabular-nums',
                        isToday
                          ? 'border-accent/20 bg-surface text-accent'
                          : 'border-line bg-surface text-ink-muted',
                      ].join(' ')}
                      title="Actividades pendientes o en curso"
                      aria-label={`${pending} pendientes`}
                    >
                      {pending}
                    </span>
                  </button>
                  <div className="flex min-h-[240px] flex-col">
                    {items.length === 0 ? (
                      <p className="m-0 px-4 py-10 text-center text-sm text-ink-muted">Sin actividades</p>
                    ) : (
                      items.map((activity) => (
                        <ActivityCard
                          key={`${day}-${activity.id}`}
                          activity={activity}
                          compact
                          flush
                          onEdit={onEdit}
                          onComplete={onComplete}
                        />
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}

const controlBase =
  'focus-ring h-11 w-full min-w-0 rounded-[var(--radius-control)] border border-line bg-surface px-3 text-base text-ink outline-none transition placeholder:text-ink-muted/70 focus:border-accent sm:text-sm';

const dateInputClass = `${controlBase} w-auto min-w-0 flex-1 sm:max-w-[220px]`;

function FilterField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5">
      <span className="text-sm font-medium text-ink-muted">{label}</span>
      {children}
    </label>
  );
}
