import {useEffect} from 'react';
import {
  parseTimeToMinutes,
  playGentleChime,
  showReadingNotification,
} from '../utils/readingReminder';
import {getTodayLocalDate} from '../utils/storage';

const LAST_FIRED_STORAGE_KEY = 'a_biblia_todo_dia_last_reminder';

interface UseReadingReminderOptions {
  enabled: boolean;
  readingTime: string;
  minutesBefore: number;
  planName: string;
  onInAppReminder: (message: string) => void;
}

export function useReadingReminder({
  enabled,
  readingTime,
  minutesBefore,
  planName,
  onInAppReminder,
}: UseReadingReminderOptions) {
  useEffect(() => {
    if (!enabled) return;

    const targetMinutes = parseTimeToMinutes(readingTime);
    if (targetMinutes === null) return;

    const checkAndNotify = () => {
      const now = new Date();
      const nowMinutes = now.getHours() * 60 + now.getMinutes();
      const alertMinutes = (targetMinutes - minutesBefore + 1440) % 1440;

      // Fire when current minute matches (or within 1 minute window after focus)
      const diff = (nowMinutes - alertMinutes + 1440) % 1440;
      if (diff > 1) return;

      const todayKey = `${getTodayLocalDate()}-${readingTime}-${minutesBefore}`;
      try {
        if (window.localStorage.getItem(LAST_FIRED_STORAGE_KEY) === todayKey) {
          return;
        }
        window.localStorage.setItem(LAST_FIRED_STORAGE_KEY, todayKey);
      } catch {
        // ignore storage errors
      }

      const body =
        minutesBefore > 0
          ? `Faltam ${minutesBefore} min para sua leitura (${planName}).`
          : `Hora da sua leitura diária (${planName}).`;

      playGentleChime();
      void showReadingNotification('A Bíblia Todo Dia', body);
      onInAppReminder(body);
    };

    checkAndNotify();
    const timer = window.setInterval(checkAndNotify, 15000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        checkAndNotify();
      }
    };
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [enabled, readingTime, minutesBefore, planName, onInAppReminder]);
}
