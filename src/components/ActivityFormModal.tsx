import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { Activity, ActivityInput, ActivityPriority, ActivityRecurrence, ActivityStatus } from '../types';

interface Props {
  initial: Activity | null;
  defaultDate: string;
  busy?: boolean;
  onSave: (input: ActivityInput) => Promise<void>;
  onClose: () => void;
  onDelete?: () => Promise<void>;
}

interface FormState {
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  priority: ActivityPriority;
  label: string;
  recurrence: ActivityRecurrence;
  reminderMinutesBefore: string; // '' = none
  status: ActivityStatus;
}

function toFormState(initial: Activity | null, defaultDate: string): FormState {
  if (initial) {
    return {
      title: initial.title,
      date: initial.date,
      startTime: initial.startTime,
      endTime: initial.endTime,
      priority: initial.priority,
      label: initial.label,
      recurrence: initial.recurrence,
      reminderMinutesBefore: initial.reminderMinutesBefore?.toString() ?? '',
      status: initial.status,
    };
  }
  return {
    title: '',
    date: defaultDate,
    startTime: '09:00',
    endTime: '10:00',
    priority: 'medium',
    label: '',
    recurrence: 'none',
    reminderMinutesBefore: '',
    status: 'pending',
  };
}

export function ActivityFormModal({ initial, defaultDate, busy = false, onSave, onClose, onDelete }: Props) {
  const [form, setForm] = useState<FormState>(() => toFormState(initial, defaultDate));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setForm(toFormState(initial, defaultDate));
  }, [initial, defaultDate]);

  // Close on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const title = form.title.trim();
    if (!title) {
      setError('El título es obligatorio.');
      return;
    }
    if (!form.date) {
      setError('La fecha es obligatoria.');
      return;
    }
    if (!form.startTime || !form.endTime) {
      setError('La hora de inicio y fin son obligatorias.');
      return;
    }
    if (form.endTime <= form.startTime) {
      setError('La hora de fin debe ser posterior a la hora de inicio.');
      return;
    }
    const reminder = form.reminderMinutesBefore === '' ? null : Number(form.reminderMinutesBefore);
    if (reminder !== null && (!Number.isFinite(reminder) || reminder < 0)) {
      setError('El recordatorio debe ser un número de minutos válido (0 o más).');
      return;
    }

    const input: ActivityInput = {
      title,
      date: form.date,
      startTime: form.startTime,
      endTime: form.endTime,
      priority: form.priority,
      label: form.label.trim(),
      recurrence: form.recurrence,
      reminderMinutesBefore: reminder,
      status: form.status,
    };

    try {
      await onSave(input);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar la actividad.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 max-[640px]:items-end max-[640px]:p-2"
      role="dialog"
      aria-modal="true"
      aria-label={initial ? 'Editar actividad' : 'Nueva actividad'}
    >
      <div className="absolute inset-0 bg-slate-900/45" onClick={onClose} aria-hidden="true" />
      <div className="relative flex max-h-[calc(100vh-2rem)] w-full max-w-[720px] flex-col overflow-auto rounded-2xl border border-line bg-surface shadow-2xl max-[640px]:max-h-[calc(100vh-1rem)] max-[640px]:rounded-b-lg">
        <div className="flex items-start justify-between gap-4 px-5 pt-5 sm:px-6 sm:pt-6">
          <div>
            <h2 className="m-0 text-xl font-semibold text-ink">
              {initial ? 'Editar actividad' : 'Nueva actividad'}
            </h2>
            <p className="mt-1 mb-0 text-sm text-ink-muted">Organiza tu tiempo con claridad.</p>
          </div>
          <button
            type="button"
            className="inline-grid size-10 shrink-0 place-items-center rounded-[var(--radius-control)] border border-line bg-bg text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/20"
            onClick={onClose}
            aria-label="Cerrar"
          >
            <X size={20} />
          </button>
        </div>

        <form className="flex flex-col gap-4 p-5 sm:p-6" onSubmit={handleSubmit}>
          {error && (
            <div className="rounded-lg border border-danger/20 bg-danger-bg px-4 py-3 text-sm text-danger" role="alert">
              {error}
            </div>
          )}

          <Field label="Título *">
            <input
              className={inputClass}
              type="text"
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
              placeholder="Ej. Reunión de equipo"
              maxLength={120}
              required
              autoFocus
            />
          </Field>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Fecha *">
              <input
                className={inputClass}
                type="date"
                value={form.date}
                onChange={(e) => set('date', e.target.value)}
                required
              />
            </Field>
            <Field label="Etiqueta">
              <input
                className={inputClass}
                type="text"
                value={form.label}
                onChange={(e) => set('label', e.target.value)}
                placeholder="Ej. Trabajo, Personal"
                maxLength={40}
              />
            </Field>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Hora inicio *">
              <input
                className={inputClass}
                type="time"
                value={form.startTime}
                onChange={(e) => set('startTime', e.target.value)}
                required
              />
            </Field>
            <Field label="Hora fin *">
              <input
                className={inputClass}
                type="time"
                value={form.endTime}
                onChange={(e) => set('endTime', e.target.value)}
                required
              />
            </Field>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Prioridad">
              <select className={inputClass} value={form.priority} onChange={(e) => set('priority', e.target.value as ActivityPriority)}>
                <option value="low">Baja</option>
                <option value="medium">Media</option>
                <option value="high">Alta</option>
              </select>
            </Field>
            <Field label="Estado">
              <select className={inputClass} value={form.status} onChange={(e) => set('status', e.target.value as ActivityStatus)}>
                <option value="pending">Pendiente</option>
                <option value="in_progress">En curso</option>
                <option value="completed">Completada</option>
              </select>
            </Field>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field
              label="Recurrencia"
              hint={
                form.recurrence === 'daily'
                  ? 'Se repite cada día desde la fecha.'
                  : form.recurrence === 'weekly'
                    ? 'Se repite el mismo día de la semana.'
                    : 'Solo ocurre en la fecha seleccionada.'
              }
            >
              <select className={inputClass} value={form.recurrence} onChange={(e) => set('recurrence', e.target.value as ActivityRecurrence)}>
                <option value="none">No se repite</option>
                <option value="daily">Diaria</option>
                <option value="weekly">Semanal</option>
              </select>
            </Field>
            <Field label="Recordatorio" hint="Requiere permiso de notificaciones (o verás aviso en la app).">
              <select
                className={inputClass}
                value={form.reminderMinutesBefore}
                onChange={(e) => set('reminderMinutesBefore', e.target.value)}
              >
                <option value="">Sin recordatorio</option>
                <option value="0">A la hora</option>
                <option value="5">5 min antes</option>
                <option value="10">10 min antes</option>
                <option value="15">15 min antes</option>
                <option value="30">30 min antes</option>
                <option value="60">1 hora antes</option>
              </select>
            </Field>
          </div>

          <div className="mt-2 flex flex-col-reverse gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex gap-2">
              {onDelete && (
                <button
                  type="button"
                  className="inline-flex h-11 w-full items-center justify-center rounded-[var(--radius-control)] border border-danger/30 bg-transparent px-4 text-sm font-semibold text-danger transition-colors hover:bg-danger-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger/20 disabled:cursor-not-allowed disabled:opacity-65 sm:w-auto"
                  onClick={() => void onDelete()}
                  disabled={busy}
                >
                  Eliminar
                </button>
              )}
            </div>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
              <button
                type="button"
                className="inline-flex h-11 items-center justify-center rounded-[var(--radius-control)] border border-line bg-bg px-4 text-sm font-semibold text-ink transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/20 disabled:cursor-not-allowed disabled:opacity-65"
                onClick={onClose}
                disabled={busy}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="inline-flex h-11 items-center justify-center rounded-[var(--radius-control)] bg-accent px-5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30 disabled:cursor-not-allowed disabled:opacity-65"
                disabled={busy}
              >
                {busy ? 'Guardando…' : 'Guardar'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

const inputClass =
  'h-11 w-full min-w-0 rounded-[var(--radius-control)] border border-line bg-bg px-3 text-sm text-ink outline-none transition placeholder:text-ink-muted/70 focus:border-accent focus:ring-2 focus:ring-accent/20';

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5">
      <span className="text-sm font-medium text-ink">{label}</span>
      {children}
      {hint ? <span className="min-h-[1.1em] text-xs text-ink-muted">{hint}</span> : null}
    </label>
  );
}
