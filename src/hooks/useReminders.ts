import { useCallback, useEffect, useRef, useState } from 'react';
import type { Activity } from '../types';
import { combineDateTime, todayKey } from '../utils/date';
import { occursOnDate } from '../utils/recurrence';
import { markNotified } from '../repositories/activityRepository';

export type NotificationPermissionState = NotificationPermission | 'unsupported';

export interface ReminderNotice {
  id: string;
  activityId: string;
  title: string;
  body: string;
  at: string;
}

function getPermission(): NotificationPermissionState {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  return Notification.permission;
}

export function useReminders(activities: Activity[], onNotified: () => Promise<void> | void) {
  const [permission, setPermission] = useState<NotificationPermissionState>(getPermission);
  const [notices, setNotices] = useState<ReminderNotice[]>([]);
  const firedRef = useRef<Set<string>>(new Set());

  const requestPermission = useCallback(async () => {
    if (!('Notification' in window)) {
      setPermission('unsupported');
      return 'unsupported' as const;
    }
    const result = await Notification.requestPermission();
    setPermission(result);
    return result;
  }, []);

  const dismissNotice = useCallback((id: string) => {
    setNotices((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const clearActivityNotices = useCallback((activityId: string) => {
    setNotices((prev) => prev.filter((n) => n.activityId !== activityId));
  }, []);

  useEffect(() => {
    const check = async () => {
      const now = new Date();
      const today = todayKey();

      for (const activity of activities) {
        if (activity.status === 'completed') continue;
        if (activity.reminderMinutesBefore == null) continue;
        if (!occursOnDate(activity, today)) continue;

        const occurrenceStart = combineDateTime(today, activity.startTime);
        const reminderAt = new Date(occurrenceStart.getTime() - activity.reminderMinutesBefore * 60_000);
        const fireKey = `${activity.id}|${today}|${activity.startTime}|${activity.reminderMinutesBefore}`;

        // Fire within a 60s window around the reminder time, only once per session/day occurrence.
        const diffMs = now.getTime() - reminderAt.getTime();
        if (diffMs < 0 || diffMs > 60_000) continue;
        if (firedRef.current.has(fireKey)) continue;

        // Skip if already notified for this same occurrence (persisted).
        if (activity.notifiedAt) {
          const notified = new Date(activity.notifiedAt);
          if (
            notified.getFullYear() === now.getFullYear() &&
            notified.getMonth() === now.getMonth() &&
            notified.getDate() === now.getDate()
          ) {
            firedRef.current.add(fireKey);
            continue;
          }
        }

        firedRef.current.add(fireKey);
        const body = `Empieza a las ${activity.startTime}${activity.label ? ` · ${activity.label}` : ''}`;
        const notice: ReminderNotice = {
          id: fireKey,
          activityId: activity.id,
          title: activity.title,
          body,
          at: now.toISOString(),
        };
        setNotices((prev) => [notice, ...prev].slice(0, 8));

        // Native notification when permission granted (best-effort)
        if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
          try {
            // Use service worker registration if available for better PWA behavior
            const reg = await navigator.serviceWorker?.getRegistration();
            if (reg) {
              await reg.showNotification(activity.title, {
                body,
                tag: fireKey,
                icon: '/icons/icon-192.png',
              });
            } else {
              new Notification(activity.title, { body, tag: fireKey, icon: '/icons/icon-192.png' });
            }
          } catch {
            // Fallback visual notice already added above
          }
        }

        await markNotified(activity.id, now.toISOString());
        await onNotified();
      }
    };

    void check();
    const id = window.setInterval(() => {
      void check();
    }, 30_000);
    return () => window.clearInterval(id);
  }, [activities, onNotified]);

  return { permission, requestPermission, notices, dismissNotice, clearActivityNotices };
}
