import { format, formatDistanceToNow, isToday, isYesterday } from 'date-fns';

export function formatReminderDate(date: Date): string {
  if (isToday(date)) return `Today at ${format(date, 'h:mm a')}`;
  if (isYesterday(date)) return `Yesterday at ${format(date, 'h:mm a')}`;
  return format(date, 'MMM d, yyyy h:mm a');
}

export function formatTimeAgo(date: Date): string {
  return formatDistanceToNow(date, { addSuffix: true });
}

export function getReminderTimestamp(): number {
  return Date.now();
}
