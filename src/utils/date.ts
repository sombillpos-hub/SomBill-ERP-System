// Date formatting utilities powered by date-fns.
import { format, parseISO } from 'date-fns';

export function formatDate(value: string | Date, pattern = 'yyyy-MM-dd'): string {
  const date = typeof value === 'string' ? parseISO(value) : value;
  return format(date, pattern);
}

export function formatDateTime(value: string | Date, pattern = 'yyyy-MM-dd HH:mm'): string {
  const date = typeof value === 'string' ? parseISO(value) : value;
  return format(date, pattern);
}
