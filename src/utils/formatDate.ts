export function formatDate(input: string | number[] | number | Date) {
  try {
    let date: Date;
    if (Array.isArray(input)) {
      // assume [year, month, day, hour, minute, second]
      const [y, m = 1, d = 1, hh = 0, mm = 0, ss = 0] = input as number[];
      date = new Date(y as number, (m as number) - 1, d as number, hh as number, mm as number, ss as number);
    } else if (typeof input === 'string') {
      date = new Date(input);
    } else if (typeof input === 'number') {
      date = new Date(input);
    } else {
      date = input as Date;
    }
    if (Number.isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(date);
  } catch {
    return '';
  }
}