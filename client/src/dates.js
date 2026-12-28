const format = new Intl.DateTimeFormat(undefined, {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  hour: 'numeric',
  minute: '2-digit',
});

const time = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });
const month = new Intl.DateTimeFormat(undefined, { month: 'short' });
const relative = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });

export const formatDateTime = (utc) => format.format(new Date(utc));
export const formatTime = (utc) => time.format(new Date(utc));
export const formatDay = (utc) => new Date(utc).getDate();
export const formatMonth = (utc) => month.format(new Date(utc));

/** Whole calendar days in local time, so a session early tomorrow is 1 even when it is hours away. */
export function daysUntil(utc, now = new Date()) {
  const date = new Date(utc);
  const midnight = (value) => Date.UTC(value.getFullYear(), value.getMonth(), value.getDate());
  return (midnight(date) - midnight(now)) / 86_400_000;
}

/** For example "tomorrow" or "in 3 days". */
export const formatRelativeDay = (utc) => relative.format(daysUntil(utc), 'day');

/** Converts UTC to the local value a `datetime-local` input expects. */
export function toInputValue(utc) {
  const date = new Date(utc);
  const pad = (number) => String(number).padStart(2, '0');
  const day = [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join('-');
  return `${day}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export const fromInputValue = (local) => new Date(local).toISOString();
