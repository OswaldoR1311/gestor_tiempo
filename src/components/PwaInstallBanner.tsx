import { useEffect, useState } from 'react';
import { Download, RefreshCw, WifiOff } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

type UpdateSW = (reloadPage?: boolean) => Promise<void>;

export function PwaInstallBanner() {
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [offlineReady, setOfflineReady] = useState(false);
  const [needRefresh, setNeedRefresh] = useState<UpdateSW | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    setInstalled(isStandalone);

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as BeforeInstallPromptEvent);
      setDismissed(false);
    };
    const onInstalled = () => {
      setInstalled(true);
      setInstallEvent(null);
    };
    const onOfflineReady = () => setOfflineReady(true);
    const onNeedRefresh = (e: Event) => {
      const detail = (e as CustomEvent<{ updateSW: UpdateSW }>).detail;
      setNeedRefresh(() => detail.updateSW);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    window.addEventListener('pwa:offline-ready', onOfflineReady);
    window.addEventListener('pwa:need-refresh', onNeedRefresh);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
      window.removeEventListener('pwa:offline-ready', onOfflineReady);
      window.removeEventListener('pwa:need-refresh', onNeedRefresh);
    };
  }, []);

  const handleInstall = async () => {
    if (!installEvent) return;
    await installEvent.prompt();
    const choice = await installEvent.userChoice;
    if (choice.outcome === 'accepted') {
      setInstallEvent(null);
    }
  };

  const showInstall = !!installEvent && !installed && !dismissed;
  const showUpdate = !!needRefresh;
  const showOffline = offlineReady && !showUpdate && !dismissed;

  if (!showInstall && !showUpdate && !showOffline) return null;

  return (
    <div className="mx-auto mt-3 w-full max-w-7xl px-4 max-[720px]:px-3" aria-label="Estado de la aplicación">
      {showInstall && (
        <Banner
          icon={<Download size={18} className="text-accent" />}
          title="Instala la app"
          message="Úsala desde tu escritorio o móvil, incluso sin conexión."
          tone="accent"
          actions={
            <>
              <SecondaryButton onClick={() => setDismissed(true)}>Ahora no</SecondaryButton>
              <PrimaryButton onClick={() => void handleInstall()}>Instalar</PrimaryButton>
            </>
          }
        />
      )}
      {showUpdate && needRefresh && (
        <Banner
          icon={<RefreshCw size={18} className="text-accent" />}
          title="Hay una actualización"
          message="Recarga para usar la última versión."
          tone="accent"
          actions={<PrimaryButton onClick={() => void needRefresh(true)}>Actualizar</PrimaryButton>}
        />
      )}
      {showOffline && (
        <Banner
          icon={<WifiOff size={18} className="text-status-done" />}
          title="Lista para usar sin conexión"
          message="La app ya está disponible offline."
          tone="neutral"
          actions={<SecondaryButton onClick={() => setDismissed(true)}>Entendido</SecondaryButton>}
        />
      )}
    </div>
  );
}

function Banner({
  icon,
  title,
  message,
  actions,
  tone,
}: {
  icon: React.ReactNode;
  title: string;
  message: string;
  actions: React.ReactNode;
  tone: 'accent' | 'neutral';
}) {
  return (
    <div
      className={[
        'flex items-center justify-between gap-4 rounded-[var(--radius-control)] border px-4 py-3 max-[720px]:flex-col max-[720px]:items-start',
        tone === 'accent' ? 'border-accent/25 bg-accent-soft' : 'border-line bg-surface',
      ].join(' ')}
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 shrink-0" aria-hidden="true">{icon}</div>
        <div className="flex flex-col gap-0.5 text-sm text-ink">
          <strong className="font-semibold">{title}</strong>
          <span className="text-sm text-ink-muted sm:text-[0.82rem]">{message}</span>
        </div>
      </div>
      <div className="flex shrink-0 gap-2 max-[720px]:w-full">{actions}</div>
    </div>
  );
}

function PrimaryButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      className="focus-ring inline-flex h-11 items-center justify-center rounded-[var(--radius-control)] bg-accent px-3.5 text-[0.875rem] font-semibold text-ink-inverse transition hover:bg-accent-hover active:bg-accent-hover sm:h-10 max-[720px]:flex-1"
      onClick={onClick}
    >
      {children}
    </button>
  );
}

function SecondaryButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      className="focus-ring inline-flex h-11 items-center justify-center rounded-[var(--radius-control)] border border-line bg-surface px-3.5 text-[0.875rem] font-semibold text-ink transition hover:bg-surface-muted active:bg-surface-hover sm:h-10 max-[720px]:flex-1"
      onClick={onClick}
    >
      {children}
    </button>
  );
}
