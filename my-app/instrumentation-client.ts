import posthog from "posthog-js";
import { scrubProperties } from "@/lib/analytics-scrub";

/**
 * PostHog, events only. Deliberately off: autocapture (could pick up text
 * from buttons/links around user content), session replay, surveys,
 * heatmaps. Person profiles are never created (we never call identify).
 * Events go through /ingest (rewritten in next.config.ts) so ad blockers
 * don't drop them. Does nothing unless NEXT_PUBLIC_POSTHOG_KEY is set.
 */
const key = process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim();

if (key) {
  posthog.init(key, {
    api_host: "/ingest",
    ui_host: "https://us.posthog.com",
    autocapture: false,
    capture_pageview: "history_change",
    capture_pageleave: true,
    capture_dead_clicks: false,
    capture_heatmaps: false,
    capture_exceptions: false,
    disable_session_recording: true,
    disable_surveys: true,
    mask_all_text: true,
    mask_all_element_attributes: true,
    person_profiles: "identified_only",
    respect_dnt: true,
    before_send: (event) => {
      if (!event) return event;
      scrubProperties(event.properties);
      scrubProperties(event.$set);
      scrubProperties(event.$set_once);
      return event;
    },
  });
}
