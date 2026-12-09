/**
 * "Add to Google Calendar" link for an action-card deadline.
 *
 * Uses Google Calendar's public event-template URL: it opens the person's own
 * Google Calendar with the event pre-filled, and they press Save. No sign-in,
 * API key or calendar access is needed by formly, and nothing is created
 * unless the person saves it.
 */
export function googleCalendarUrl(input: {
  title: string;
  details?: string;
  /** YYYY-MM-DD. Creates an all-day event on that date. */
  date: string;
}): string {
  const start = input.date.replaceAll("-", "");
  const next = new Date(`${input.date}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + 1);
  const end = next.toISOString().slice(0, 10).replaceAll("-", "");

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: input.title,
    dates: `${start}/${end}`, // all-day: end date is exclusive
    details: [input.details, "Reminder from formly.ai"].filter(Boolean).join("\n\n"),
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
