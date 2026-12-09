import "server-only";

import { PostHog } from "posthog-node";

const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
const host = process.env.NEXT_PUBLIC_POSTHOG_HOST;

if (!token && process.env.NODE_ENV !== "production") {
  console.warn(
    "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN is configured",
  );
}

/**
 * Server-side PostHog client used for AI Observability. Route handlers are
 * short-lived, so events are sent immediately and flushed with `flushPostHog`.
 * Null when no token is configured (the app keeps working without it).
 */
export const posthogServer: PostHog | null = token
  ? new PostHog(token, {
      host,
      flushAt: 1,
      flushInterval: 0,
      requestTimeout: 2000,
      fetchRetryCount: 0,
      privacyMode: false,
    })
  : null;

/** Flush queued events without ever failing or stalling the caller. */
export async function flushPostHog(): Promise<void> {
  await posthogServer?.flush().catch(() => {});
}
