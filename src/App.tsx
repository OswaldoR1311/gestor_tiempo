import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Activity, ActivityFilter, ActivityInput } from './types';
import { todayKey } from './utils/date';
import { useTheme } from './hooks/useTheme';
import { useDayActivities, useWeekActivities, useActivityActions, useLabels } from './hooks/useActivities';
import { useReminders } from './hooks/useReminders';
import { getDb } from './db';
import { Header } from './components/Header';
import { TodayView } from './pages/TodayView';
import { WeekView } from './pages/WeekView';
import { ActivityFormModal } from './components/ActivityFormModal';
import { ConfirmModal } from './components/ConfirmModal';
import { ReminderNotices } from './components/ReminderNotices';
import { PwaInstallBanner } from './components/PwaInstallBanner';

type View = 'today' | 'week';

const emptyFilter: ActivityFilter = { status: 'all', priority: 'all', label: '', query: '' };

export default function App() {
  const { theme, toggle } = useTheme();
  const [view, setView] = useState<View>('today');
  const [selectedDate, setSelectedDate] = useState<string>(todayKey());
  const [filter, setFilter] = useState<ActivityFilter>(emptyFilter);
  const [editing, setEditing] = useState<Activity | null>(null);
  const [creating, setCreating] = useState(false);
  const [confirmCompleteId, setConfirmCompleteId] = useState<string | null>(null);
  const [dbReady, setDbReady] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);

  useEffect(() => {
    getDb()
      .then(() => setDbReady(true))
      .catch((e) => setDbError(e instanceof Error ? e.message : 'Error inicializando la base de datos'));
  }, []);

  const day = useDayActivities(selectedDate, emptyFilter);
  const week = useWeekActivities(selectedDate, filter);
  const { labels, refresh: refreshLabels } = useLabels();

  const refreshAll = useCallback(async () => {
    await Promise.all([day.refresh(), week.refresh(), refreshLabels()]);
  }, [day.refresh, week.refresh, refreshLabels]);

  // Reminders: check against today's activities (unfiltered) so reminders fire even if filtered out.
  const todayForReminders = useDayActivities(todayKey(), emptyFilter);
  const refreshRemindersSource = useCallback(async () => {
    await todayForReminders.refresh();
  }, [todayForReminders.refresh]);

  const { permission, requestPermission, notices, dismissNotice, clearActivityNotices } = useReminders(
    todayForReminders.activities,
    refreshRemindersSource,
  );

  const actions = useActivityActions(refreshAll);

  const handleCreate = () => {
    setEditing(null);
    setCreating(true);
  };

  const handleEdit = (activity: Activity) => {
    setEditing(activity);
    setCreating(true);
  };

  const handleCloseForm = () => {
    setCreating(false);
    setEditing(null);
  };

  const handleSave = async (input: ActivityInput) => {
    if (editing) {
      await actions.update(editing.id, input);
    } else {
      await actions.create(input);
    }
    handleCloseForm();
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('¿Eliminar esta actividad?')) return;
    await actions.remove(id);
    if (editing?.id === id) handleCloseForm();
  };

  const handleCompleteRequest = useCallback((id: string) => {
    setConfirmCompleteId(id);
  }, []);

  const handleCompleteConfirm = async () => {
    if (!confirmCompleteId) return;
    const id = confirmCompleteId;
    setConfirmCompleteId(null);
    await actions.changeStatus(id, 'completed');
    clearActivityNotices(id);
  };

  const isLoading = !dbReady && !dbError;

  const content = useMemo(() => {
    if (dbError) {
      return (
        <div className="mt-4 rounded-[var(--radius-card)] border border-line bg-surface p-8" role="alert">
          <h2 className="m-0 mb-2 text-lg font-semibold text-ink">Error al iniciar</h2>
          <p className="m-0 text-sm text-ink-muted">{dbError}</p>
          <p className="mt-2 mb-0 text-sm text-ink-muted">Revisa que el navegador permita IndexedDB y recarga la página.</p>
        </div>
      );
    }
    if (isLoading) {
      return (
        <div className="mt-4 rounded-[var(--radius-card)] border border-line bg-surface p-8">
          <p className="m-0 text-sm text-ink-muted">Cargando base de datos local…</p>
        </div>
      );
    }
    if (view === 'today') {
      return (
        <TodayView
          date={selectedDate}
          onDateChange={setSelectedDate}
          activities={day.activities}
          loading={day.loading}
          error={day.error}
          filter={filter}
          onFilterChange={setFilter}
          labels={labels}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onComplete={handleCompleteRequest}
          onCreate={handleCreate}
        />
      );
    }
    return (
      <WeekView
        anchorDate={selectedDate}
        onAnchorDateChange={setSelectedDate}
        days={week.days}
        byDate={week.byDate}
        loading={week.loading}
        error={week.error}
        filter={filter}
        onFilterChange={setFilter}
        labels={labels}
        onEdit={handleEdit}
        onComplete={handleCompleteRequest}
        onSelectDay={(d) => {
          setSelectedDate(d);
          setView('today');
        }}
        onCreate={handleCreate}
      />
    );
  }, [dbError, isLoading, view, selectedDate, day, week, filter, labels, handleCompleteRequest]);

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        view={view}
        onViewChange={setView}
        theme={theme}
        onToggleTheme={toggle}
        notificationPermission={permission}
        onRequestNotifications={requestPermission}
      />
      <PwaInstallBanner />
      <ReminderNotices notices={notices} onDismiss={dismissNotice} />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-0 max-[720px]:px-3">{content}</main>
      {confirmCompleteId && (
        <ConfirmModal
          message="¿ Marcar como completada ?"
          busy={actions.busy}
          onCancel={() => setConfirmCompleteId(null)}
          onConfirm={handleCompleteConfirm}
        />
      )}
      {creating && (
        <ActivityFormModal
          initial={editing}
          defaultDate={selectedDate}
          onSave={handleSave}
          onClose={handleCloseForm}
          onDelete={editing ? () => handleDelete(editing.id) : undefined}
          busy={actions.busy}
        />
      )}
    </div>
  );
}
