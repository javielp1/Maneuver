export function formatDeadline(year: number, month: number, day: number): string {
  return [String(year).padStart(4, '0'), String(month).padStart(2, '0'), String(day).padStart(2, '0')].join('-');
}

export function localDeadlineDate(date: Date): string {
  return formatDeadline(date.getFullYear(), date.getMonth() + 1, date.getDate());
}

export function getDeadlineError(deadline: string, today = new Date()): string {
  if (!deadline) return 'Choose a deadline.';

  // UTC checks the calendar date without daylight-saving or time-zone shifts.
  const date = new Date(`${deadline}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== deadline) {
    return 'Choose a valid date.';
  }
  if (deadline < localDeadlineDate(today)) return 'Choose today or a future date.';
  return '';
}

export function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}
