import posthog from "posthog-js";

/**
 * Product analytics (PostHog). Initialised in instrumentation-client.ts only
 * when NEXT_PUBLIC_POSTHOG_KEY is set; otherwise every call here is a no-op.
 *
 * PRIVACY RULE — formly handles immigration details. Event properties must
 * be counts, durations, enums or booleans ONLY. Never pass anything the user
 * typed or uploaded: no question text, chat answers, names, dates, file
 * names, document contents, or ids that link to them.
 */

export type AnalyticsEvent =
  | "upload_started"
  | "upload_succeeded"
  | "upload_failed"
  | "extraction_finished"
  | "review_confirmed"
  | "question_asked"
  | "answer_received"
  | "answer_failed"
  | "answer_retried"
  | "chat_started"
  | "chat_deleted"
  | "identity_helper_opened"
  | "name_suggested"
  | "name_confirmed"
  | "date_converted"
  | "calendar_added"
  | "form_downloaded";

type Value = string | number | boolean | null | undefined;

export function track(event: AnalyticsEvent, props?: Record<string, Value>) {
  try {
    if (!posthog.__loaded) return;
    posthog.capture(event, props);
  } catch {
    /* analytics must never break the app */
  }
}

/** Coarse size bucket so exact file sizes aren't recorded. */
export function sizeBucket(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  if (mb < 0.5) return "<0.5MB";
  if (mb < 2) return "0.5-2MB";
  if (mb < 10) return "2-10MB";
  return ">10MB";
}
