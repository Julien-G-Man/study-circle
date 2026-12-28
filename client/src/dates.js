const format = new Intl.DateTimeFormat(undefined, {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  hour: 'numeric',
  minute: '2-digit',
});

export const formatDateTime = (utc) => format.format(new Date(utc));

/** Converts UTC to the local value a `datetime-local` input expects. */
export function toInputValue(utc) {
  const date = new Date(utc);
  const pad = (number) => String(number).padStart(2, '0');
  const day = [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join('-');
  return `${day}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export const fromInputValue = (local) => new Date(local).toISOString();
