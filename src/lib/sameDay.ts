import { useEffect, useState } from 'react';

/** Same-day orders close at 3 PM Edmonton time (Samar, Dec 22 2026). */
export const SAME_DAY_CUTOFF_HHMM = '15:00';

/**
 * Edmonton wall-clock time as "HH:MM". Alberta stays on UTC-6 all year since 2026;
 * phones with older time zone data would still show 'America/Edmonton' an hour
 * behind in winter, so the offset is fixed here (Etc/GMT+6 means UTC-6).
 */
export function edmontonHHMM(now = new Date()): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Etc/GMT+6',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(now);
}

export const isSameDayClosed = (now?: Date) => edmontonHHMM(now) >= SAME_DAY_CUTOFF_HHMM;

/** True from 3 PM until midnight; checked every minute so an open page switches by itself. */
export function useSameDayClosed(): boolean {
  const [closed, setClosed] = useState(() => isSameDayClosed());
  useEffect(() => {
    const id = window.setInterval(() => setClosed(isSameDayClosed()), 60_000);
    return () => window.clearInterval(id);
  }, []);
  return closed;
}
