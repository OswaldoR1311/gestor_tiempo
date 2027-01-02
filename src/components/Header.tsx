import { Bell, BellOff, CalendarDays, CalendarCheck2, Moon, Sun } from 'lucide-react';
import type { NotificationPermissionState } from '../hooks/useReminders';
import type { Theme } from '../hooks/useTheme';

type View = 'today' | 'week';

interface Props {
  view: View;
  onViewChange: (view: View) => void;
  theme: Theme;
  onToggleTheme: () => void;
  notificationPermission: NotificationPermissionState;
  onRequestNotifications: () => Promise<NotificationPermissionState | NotificationPermission>;
}

export function Header({
  view,
  onViewChange,
  theme,
  onToggleTheme,
  notificationPermission,
  onRequestNotifications,
}: Props) {
  const notifLabel =
    notificationPermission === 'granted'
      ? 'Notificaciones activas'
      : notificationPermission === 'denied'
        ? 'Notificaciones bloqueadas'
        : notificationPermission === 'unsupported'
          ? 'Notificaciones no disponibles'
          : 'Activar recordatorios';

  const notifDisabled = notificationPermission === 'granted' || notificationPermission === 'unsupported';

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-surface/95 pt-[env(safe-area-inset-top)] backdrop-blur-md">
      <div className="mx-auto grid max-w-7xl grid-cols-[1fr_auto_auto] items-center gap-4 px-4 py-3 max-[900px]:grid-cols-[minmax(0,1fr)_auto] max-[900px]:gap-x-2 max-[900px]:gap-y-2.5 max-[900px]:px-3 max-[900px]:py-2.5">
        <div className="flex min-w-0 items-center gap-2.5 max-[900px]:col-start-1 max-[900px]:row-start-1 max-[900px]:gap-2">
          <div className="grid size-9 shrink-0 place-items-center rounded-[var(--radius-control)] bg-accent-soft text-accent max-[900px]:size-10" aria-hidden="true">
            <CalendarCheck2 size={21} strokeWidth={1.8} />
          </div>
          <div className="min-w-0">
            <p className="m-0 truncate text-[1rem] font-semibold leading-tight text-ink max-[420px]:text-[0.92rem]">
              <span className="min-[420px]:hidden">Organizador</span>
              <span className="hidden min-[420px]:inline">Organizador de Tiempo</span>
            </p>
            <p className="mt-0.5 mb-0 hidden text-xs text-ink-muted min-[560px]:block">Tu día, claro y bajo control</p>
          </div>
        </div>

        <nav
          className="inline-flex gap-1 rounded-[var(--radius-control)] border border-line bg-surface-muted p-1 max-[900px]:col-span-2 max-[900px]:row-start-2 max-[900px]:grid max-[900px]:grid-cols-2"
          aria-label="Vista principal"
        >
          <NavButton active={view === 'today'} onClick={() => onViewChange('today')} icon={<CalendarCheck2 size={16} />} label="Hoy" />
          <NavButton active={view === 'week'} onClick={() => onViewChange('week')} icon={<CalendarDays size={16} />} label="Semana" />
        </nav>

        <div className="flex items-center gap-2 justify-self-end max-[900px]:col-start-2 max-[900px]:row-start-1 max-[900px]:gap-1.5">
          <button
            type="button"
            className="focus-ring inline-flex size-11 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-line bg-surface text-[0.85rem] font-semibold text-ink transition-colors hover:bg-surface-muted active:bg-surface-hover disabled:cursor-default disabled:opacity-75 min-[560px]:size-auto min-[560px]:px-3 min-[560px]:py-2"
            onClick={() => void onRequestNotifications()}
            title={notifLabel}
            aria-label={notifLabel}
            disabled={notifDisabled}
          >
            {notificationPermission === 'granted' ? (
              <Bell size={18} className="text-status-done" />
            ) : notificationPermission === 'denied' ? (
              <BellOff size={18} className="text-danger" />
            ) : (
              <Bell size={18} />
            )}
            <span className="whitespace-nowrap hidden min-[560px]:inline">
              {notificationPermission === 'granted' ? 'Avisos activos' : 'Avisos'}
            </span>
          </button>

          <button
            type="button"
            className="focus-ring inline-flex size-11 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-line bg-surface text-[0.85rem] font-semibold text-ink transition-colors hover:bg-surface-muted active:bg-surface-hover min-[560px]:size-auto min-[560px]:px-3 min-[560px]:py-2"
            onClick={onToggleTheme}
            title={theme === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'}
            aria-label={theme === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'}
          >
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            <span className="whitespace-nowrap hidden min-[560px]:inline">{theme === 'light' ? 'Oscuro' : 'Claro'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}

function NavButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      className={[
        'focus-ring inline-flex h-11 items-center justify-center gap-2 rounded-[var(--radius-control)] px-3.5 text-sm font-semibold transition-colors',
        active
          ? 'bg-accent text-ink-inverse active:bg-accent-hover'
          : 'bg-transparent text-ink-muted hover:bg-surface/70 hover:text-ink active:bg-surface-hover',
      ].join(' ')}
      onClick={onClick}
      aria-pressed={active}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}
