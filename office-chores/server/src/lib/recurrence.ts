import { Chore } from '../types';

function toDateStr(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setUTCDate(d.getUTCDate() + days);
  return d;
}

function parseDate(str: string): Date {
  // Parse YYYY-MM-DD as UTC to avoid timezone shifts
  return new Date(str + 'T00:00:00Z');
}

function lastDayOfMonth(year: number, month: number): Date {
  // month is 1-indexed
  return new Date(Date.UTC(year, month, 0)); // day 0 of next month = last day of this month
}

export function getOccurrencesInMonth(chore: Chore, year: number, month: number): string[] {
  const windowStart = new Date(Date.UTC(year, month - 1, 1));
  const windowEnd = lastDayOfMonth(year, month);

  const choreStart = parseDate(chore.start_date);
  const choreEnd = chore.end_date ? parseDate(chore.end_date) : null;

  const effectiveStart = choreStart > windowStart ? choreStart : windowStart;
  const effectiveEnd = choreEnd && choreEnd < windowEnd ? choreEnd : windowEnd;

  if (effectiveStart > effectiveEnd) return [];

  if (chore.recurrence_type === 'none') {
    const d = parseDate(chore.start_date);
    if (d >= windowStart && d <= windowEnd) return [chore.start_date];
    return [];
  }

  if (chore.recurrence_type === 'daily') {
    const results: string[] = [];
    let current = new Date(effectiveStart);
    while (current <= effectiveEnd) {
      results.push(toDateStr(current));
      current = addDays(current, 1);
    }
    return results;
  }

  if (chore.recurrence_type === 'weekly') {
    const recurrenceDays: number[] = chore.recurrence_days
      ? JSON.parse(chore.recurrence_days)
      : [];
    if (recurrenceDays.length === 0) return [];

    const results: string[] = [];
    let current = new Date(effectiveStart);
    while (current <= effectiveEnd) {
      const dow = current.getUTCDay(); // 0=Sun
      if (recurrenceDays.includes(dow)) {
        results.push(toDateStr(current));
      }
      current = addDays(current, 1);
    }
    return results;
  }

  return [];
}
