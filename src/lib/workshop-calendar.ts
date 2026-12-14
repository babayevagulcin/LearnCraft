export const workshopTimeZone = "Asia/Baku";
export const quickDates = ["today", "weekend", "week", "month"] as const;
export type QuickDate = (typeof quickDates)[number];

const dateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: workshopTimeZone, year: "numeric", month: "2-digit", day: "2-digit",
});
const offsetFormatter = new Intl.DateTimeFormat("en", { timeZone: workshopTimeZone, timeZoneName: "longOffset" });

export function workshopLocalDate(instant: Date) {
  const parts = dateFormatter.formatToParts(instant);
  return ["year", "month", "day"].map((type) => parts.find((part) => part.type === type)?.value).join("-");
}

export function workshopStart(date: string, time: string) {
  const wallTime = `${date}T${time}:00`;
  const zone = offsetFormatter.formatToParts(new Date(`${wallTime}Z`)).find((part) => part.type === "timeZoneName")?.value;
  const offset = zone?.replace("GMT", "") || "Z";
  return new Date(`${wallTime}${offset}`);
}

export function validCalendarDate(value: string | undefined) {
  if (!value || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)) return undefined;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value ? value : undefined;
}

function shiftedDate(date: string, days: number) {
  const result = new Date(`${date}T00:00:00Z`);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
}

export function quickDateRange(period: QuickDate, now: Date) {
  const today = workshopLocalDate(now);
  if (period === "today") return { from: today, to: today };
  const calendar = new Date(`${today}T00:00:00Z`);
  if (period === "month") {
    calendar.setUTCMonth(calendar.getUTCMonth() + 1, 0);
    return { from: `${today.slice(0, 7)}-01`, to: calendar.toISOString().slice(0, 10) };
  }

  const monday = shiftedDate(today, -((calendar.getUTCDay() + 6) % 7));
  return { from: period === "weekend" ? shiftedDate(monday, 5) : monday, to: shiftedDate(monday, 6) };
}
