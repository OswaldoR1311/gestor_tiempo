/** Format a Date as YYYY-MM-DD in local time. */
export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Format a Date as HH:mm in local time. */
export function toTimeKey(date: Date): string {
  const h = String(date.getHours()).padStart(2, '0');
  const m = String(date.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

export function todayKey(): string {
  return toDateKey(new Date());
}

export function nowTimeKey(): string {
  return toTimeKey(new Date());
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

export function addDays(key: string, days: number): string {
  const d = parseDateKey(key);
  d.setDate(d.getDate() + days);
  return toDateKey(d);
}

export function startOfWeekMonday(key: string): string {
  const d = parseDateKey(key);
  const day = d.getDay(); // 0 Sun .. 6 Sat
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return toDateKey(d);
}

export function getWeekDays(weekStart: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
}

/** Capitaliza únicamente la primera letra (las preposiciones no llevan mayúscula en español). */
function capitalizeFirst(text: string): string {
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : text;
}

export function formatHumanDate(key: string): string {
  const d = parseDateKey(key);
  return capitalizeFirst(d.toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }));
}

export function formatShortDate(key: string): string {
  const d = parseDateKey(key);
  return capitalizeFirst(d.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' }));
}

export function formatMonthYear(key: string): string {
  const d = parseDateKey(key);
  return capitalizeFirst(d.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }));
}

export function isSameDay(a: string, b: string): boolean {
  return a === b;
}

export function compareTime(a: string, b: string): number {
  return a.localeCompare(b);
}

export function minutesBetween(start: string, end: string): number {
  const [sh, sm] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  return (eh ?? 0) * 60 + (em ?? 0) - ((sh ?? 0) * 60 + (sm ?? 0));
}

/** Combine YYYY-MM-DD and HH:mm into a local Date. */
export function combineDateTime(dateKey: string, timeKey: string): Date {
  const [y, mo, d] = dateKey.split('-').map(Number);
  const [h, mi] = timeKey.split(':').map(Number);
  return new Date(y ?? 1970, (mo ?? 1) - 1, d ?? 1, h ?? 0, mi ?? 0, 0, 0);
}
