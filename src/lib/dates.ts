// Jay is in Central time; the server's own zone (UTC on Vercel) would shift dates, even by a day
const TIME_ZONE = "America/Chicago";

/** "Nov 4, 2026", in Central time. */
export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: TIME_ZONE });

/** The same calendar day in Central time. */
export const sameDay = (a: string, b: string) => formatDate(a) === formatDate(b);
