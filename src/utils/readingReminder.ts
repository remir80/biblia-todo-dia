export const READING_REMINDER_OPTIONS = [
  {value: 0, label: 'Na hora'},
  {value: 5, label: '5 min antes'},
  {value: 10, label: '10 min antes'},
  {value: 15, label: '15 min antes'},
  {value: 30, label: '30 min antes'},
  {value: 60, label: '1 hora antes'},
] as const;

export function parseTimeToMinutes(timeStr: string): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec(timeStr);
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h < 0 || h > 23 || m < 0 || m > 59) return null;
  return h * 60 + m;
}

export function playGentleChime(): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5 gentle chord
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.14 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 0.7);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.75);
    });

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 1400);
  } catch {
    // AudioContext may be blocked until user interaction
  }
}

export async function showReadingNotification(
  title: string,
  body: string,
): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }
  if (Notification.permission !== 'granted') {
    return false;
  }

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(title, {
          body,
          icon: `${import.meta.env.BASE_URL}app-logo-192.png`,
          badge: `${import.meta.env.BASE_URL}app-logo-192.png`,
          tag: 'a-biblia-todo-dia-reminder',
          renotify: true,
        } as NotificationOptions);
        return true;
      }
    }
    new Notification(title, {
      body,
      icon: `${import.meta.env.BASE_URL}app-logo-192.png`,
      tag: 'a-biblia-todo-dia-reminder',
    });
    return true;
  } catch {
    return false;
  }
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function formatIcsLocalDateTime(date: Date): string {
  return (
    `${date.getFullYear()}${pad2(date.getMonth() + 1)}${pad2(date.getDate())}` +
    `T${pad2(date.getHours())}${pad2(date.getMinutes())}00`
  );
}

/**
 * Generates and downloads a daily recurring .ics calendar event with a native VALARM
 * alert triggered `minutesBefore` minutes before `readingTime` (works offline on iPhone/Android).
 */
export function downloadDailyAlarmIcs(
  readingTime: string,
  minutesBefore: number,
  planName: string,
): void {
  const mins = parseTimeToMinutes(readingTime) ?? 7 * 60;
  const hour = Math.floor(mins / 60);
  const minute = mins % 60;

  const start = new Date();
  start.setHours(hour, minute, 0, 0);
  if (start.getTime() <= Date.now()) {
    start.setDate(start.getDate() + 1);
  }
  const end = new Date(start.getTime() + 15 * 60 * 1000);
  const stamp = new Date();
  const trigger = minutesBefore > 0 ? `-PT${Math.floor(minutesBefore)}M` : 'PT0M';
  const safePlan = planName.replace(/[\r\n,;\\]/g, ' ').trim();
  const alarmDesc =
    minutesBefore > 0
      ? `Faltam ${minutesBefore} min para sua leitura bíblica (${safePlan})`
      : `Hora da sua leitura bíblica (${safePlan})`;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//A Biblia Todo Dia//Lembrete Diario//PT-BR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:leitura-diaria-${hour}${pad2(minute)}@biblia-todo-dia`,
    `DTSTAMP:${formatIcsLocalDateTime(stamp)}`,
    `DTSTART:${formatIcsLocalDateTime(start)}`,
    `DTEND:${formatIcsLocalDateTime(end)}`,
    'RRULE:FREQ=DAILY',
    'SUMMARY:A Bíblia Todo Dia — Leitura diária',
    `DESCRIPTION:Momento reservado para a leitura do plano ${safePlan}.`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${alarmDesc}`,
    `TRIGGER:${trigger}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const blob = new Blob([lines.join('\r\n')], {
    type: 'text/calendar;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'alarme-leitura-biblia.ics';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
