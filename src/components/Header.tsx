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
    <header className="sticky top-0 z-20 border-b border-line bg-surface/90 backdrop-blur-md">
      <div className="mx-auto grid max-w-7xl grid-cols-[1fr_auto_auto] items-center gap-4 px-4 py-3 max-[900px]:grid-cols-[1fr_auto] max-[900px]:gap-3 max-[900px]:px-3">
        <div className="flex min-w-0 items-center gap-3 max-[900px]:col-start-1 max-[900px]:row-start-1">
          <div className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-accent-soft text-accent" aria-hidden="true">
            <CalendarCheck2 size={22} strokeWidth={1.8} />
          </div>
          <div className="min-w-0">
            <p className="m-0 text-[1.05rem] font-bold leading-tight text-ink">Organizador de Tiempo</p>
            <p className="mt-0.5 m-0 text-xs text-ink-muted max-[560px]:hidden">Tu día, claro y bajo control</p>
          </div>
        </div>

        <nav
          className="inline-flex gap-1 rounded-[10px] border border-line bg-surface-muted p-1 max-[900px]:col-span-2 max-[900px]:row-start-2 max-[900px]:grid max-[900px]:grid-cols-2"
          aria-label="Vista principal"
        >
          <NavButton active={view === 'today'} onClick={() => onViewChange('today')} icon={<CalendarCheck2 size={16} />} label="Hoy" />
          <NavButton active={view === 'week'} onClick={() => onViewChange('week')} icon={<CalendarDays size={16} />} label="Semana" />
        </nav>

        <div className="flex items-center gap-2 justify-self-end max-[900px]:col-start-2 max-[900px]:row-start-1">
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-[9px] border border-line bg-surface px-3 py-2 text-[0.85rem] font-semibold text-ink transition-colors hover:bg-surface-muted disabled:cursor-default disabled:opacity-75 max-[560px]:p-2.5"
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
            <span className="whitespace-nowrap max-[560px]:hidden">
              {notificationPermission === 'granted' ? 'Avisos activos' : 'Avisos'}
            </span>
          </button>

          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-[9px] border border-line bg-surface px-3 py-2 text-[0.85rem] font-semibold text-ink transition-colors hover:bg-surface-muted max-[560px]:p-2.5"
            onClick={onToggleTheme}
            title={theme === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'}
            aria-label={theme === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'}
          >
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            <span className="whitespace-nowrap max-[560px]:hidden">{theme === 'light' ? 'Oscuro' : 'Claro'}</span>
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
        'inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors',
        active
          ? 'bg-surface text-ink shadow-sm'
          : 'bg-transparent text-ink-muted hover:text-ink',
      ].join(' ')}
      onClick={onClick}
      aria-pressed={active}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}
