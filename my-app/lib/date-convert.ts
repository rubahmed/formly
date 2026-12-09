/**
 * Date conversion for U.S. forms — fixed rules, no AI.
 *
 * U.S. forms (including the I-765) want MM/DD/YYYY on the Gregorian calendar.
 * People often write DD/MM/YYYY, or know their birth date on another calendar.
 * Everything here is deterministic: the same input always gives the same
 * answer, and ambiguous input is reported instead of guessed.
 */

export type DateOrder = "DMY" | "MDY" | "YMD";

export type CalendarId =
  | "gregorian"
  | "islamic-umalqura" // Hijri (Umm al-Qura, used officially in Saudi Arabia)
  | "persian" // Solar Hijri (Iran, Afghanistan)
  | "ethiopic" // Ethiopian (Amete Mihret)
  | "buddhist"; // Thai Buddhist Era (year + 543)

export type ConvertResult =
  | {
      ok: true;
      /** MM/DD/YYYY, Gregorian — what to write on the form. */
      usFormat: string;
      iso: string;
      /** Plain-language note the UI shows (e.g. Hijri may differ by a day). */
      note?: string;
    }
  | { ok: false; error: "unreadable" | "invalid_date" | "ambiguous" | "out_of_range"; message: string };

const pad = (n: number) => String(n).padStart(2, "0");

/** Split "15/03/1990", "15.03.1990", "1990-03-15", "15 03 1990" into numbers. */
function splitNumbers(input: string): number[] | null {
  const parts = input
    .trim()
    // Arabic-Indic and Persian digits → ASCII
    .replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 0x06f0))
    .split(/[^0-9]+/)
    .filter(Boolean);
  if (parts.length !== 3) return null;
  return parts.map(Number);
}

function isValidGregorian(y: number, m: number, d: number): boolean {
  if (m < 1 || m > 12 || d < 1 || d > 31 || y < 1800 || y > 2200) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

function ordered(nums: number[], order: DateOrder): { y: number; m: number; d: number } {
  const [a, b, c] = nums;
  if (order === "YMD") return { y: a, m: b, d: c };
  if (order === "MDY") return { y: c, m: a, d: b };
  return { y: c, m: b, d: a };
}

function calendarParts(date: Date, calendar: CalendarId) {
  const parts = new Intl.DateTimeFormat(`en-u-ca-${calendar}`, {
    year: "numeric",
    month: "numeric",
    day: "numeric",
    timeZone: "UTC",
  }).formatToParts(date);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return { y: get("year"), m: get("month"), d: get("day") };
}

/** Rough Gregorian year for a year on another calendar (search starts here). */
function approxGregorianYear(calendar: CalendarId, y: number): number {
  switch (calendar) {
    case "islamic-umalqura":
      return Math.round(y * 0.970224 + 621.5774);
    case "persian":
      return y + 621;
    case "ethiopic":
      return y + 8;
    case "buddhist":
      return y - 543;
    default:
      return y;
  }
}

/** Exact conversion of a date on `calendar` to Gregorian, by search. */
function toGregorian(calendar: CalendarId, y: number, m: number, d: number): Date | null {
  const guessYear = approxGregorianYear(calendar, y);
  const start = Date.UTC(guessYear - 1, 0, 1);
  const end = Date.UTC(guessYear + 2, 0, 1);
  for (let t = start; t < end; t += 86_400_000) {
    const date = new Date(t);
    const p = calendarParts(date, calendar);
    if (p.y === y && p.m === m && p.d === d) return date;
  }
  return null;
}

const CALENDAR_NOTES: Partial<Record<CalendarId, string>> = {
  "islamic-umalqura":
    "Hijri dates follow the Umm al-Qura calendar. Some countries start each month by moon sighting, so your Gregorian date could be one day different. Use the Gregorian date printed in your passport if it has one.",
  ethiopic:
    "Converted from the Ethiopian calendar. Use the Gregorian date printed in your passport if it has one.",
  persian:
    "Converted from the Solar Hijri calendar. Use the Gregorian date printed in your passport if it has one.",
};

/**
 * Convert a date the person typed into MM/DD/YYYY (Gregorian).
 * For Gregorian input, `order` says how they wrote it. If they didn't say and
 * day and month could be swapped (e.g. 04/05/1990), returns "ambiguous".
 */
export function convertDate(
  input: string,
  options: { calendar?: CalendarId; order?: DateOrder | null } = {},
): ConvertResult {
  const calendar = options.calendar ?? "gregorian";
  const nums = splitNumbers(input);
  if (!nums) {
    return { ok: false, error: "unreadable", message: "Type the date as numbers, like 15/03/1990." };
  }

  // A 4-digit first number can only be a year.
  let order = options.order ?? null;
  if (!order && nums[0] > 31) order = "YMD";

  if (calendar === "gregorian") {
    if (!order) {
      const dmy = ordered(nums, "DMY");
      const mdy = ordered(nums, "MDY");
      const dmyOk = isValidGregorian(dmy.y, dmy.m, dmy.d);
      const mdyOk = isValidGregorian(mdy.y, mdy.m, mdy.d);
      if (dmyOk && mdyOk && dmy.m !== mdy.m) {
        return {
          ok: false,
          error: "ambiguous",
          message: `This could be ${pad(dmy.d)} ${monthName(dmy.m)} or ${pad(mdy.d)} ${monthName(mdy.m)}. Choose whether you wrote the day or the month first.`,
        };
      }
      order = dmyOk ? "DMY" : "MDY";
    }
    const { y, m, d } = ordered(nums, order);
    if (!isValidGregorian(y, m, d)) {
      return { ok: false, error: "invalid_date", message: "That date doesn't exist. Check the day and month." };
    }
    return {
      ok: true,
      usFormat: `${pad(m)}/${pad(d)}/${y}`,
      iso: `${y}-${pad(m)}-${pad(d)}`,
      note: order === "DMY" ? "Day and month are swapped for U.S. forms: month first, then day." : undefined,
    };
  }

  // Other calendars are written day/month/year unless the year comes first.
  const { y, m, d } = ordered(nums, order ?? "DMY");
  // Month lengths differ by calendar (Persian months 1–6 have 31 days,
  // Ethiopian has a 13th month), so the exact search decides validity.
  const invalid = { ok: false as const, error: "invalid_date" as const, message: "That date doesn't exist on this calendar. Check the day and month." };
  if (m < 1 || m > 13 || d < 1 || d > 31) return invalid;
  if (calendar === "buddhist") return convertThaiBuddhist(y, m, d, invalid);
  const date = toGregorian(calendar, y, m, d);
  if (!date) return invalid;
  const gy = date.getUTCFullYear();
  const gm = date.getUTCMonth() + 1;
  const gd = date.getUTCDate();
  return {
    ok: true,
    usFormat: `${pad(gm)}/${pad(gd)}/${gy}`,
    iso: `${gy}-${pad(gm)}-${pad(gd)}`,
    note: CALENDAR_NOTES[calendar],
  };
}

function monthName(m: number): string {
  return new Date(Date.UTC(2000, m - 1, 1)).toLocaleString("en-US", { month: "long", timeZone: "UTC" });
}

/**
 * Thai Buddhist Era. Since 1941 the year starts on 1 January and is the
 * Gregorian year + 543. Before that the Thai year started on 1 April, so
 * January–March dates belong to the next Gregorian year (BE − 542). BE 2483
 * was shortened to April–December 1940, so it has no January–March.
 */
function convertThaiBuddhist(
  by: number,
  m: number,
  d: number,
  invalid: Extract<ConvertResult, { ok: false }>,
): ConvertResult {
  if (m > 12) return invalid;
  let gy = by - 543;
  let note: string | undefined;
  if (by <= 2483 && m <= 3) {
    if (by === 2483) return invalid;
    gy = by - 542;
    note = "Before 1941 the Thai year started on 1 April, so a January–March date is in the next Gregorian year.";
  }
  if (!isValidGregorian(gy, m, d)) return invalid;
  return { ok: true, usFormat: `${pad(m)}/${pad(d)}/${gy}`, iso: `${gy}-${pad(m)}-${pad(d)}`, note };
}
