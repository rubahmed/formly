/**
 * Strips query strings and fragments from every URL PostHog would record
 * ($current_url, $referrer, $initial_current_url, …). Our URLs carry
 * documentId / sessionId, which link back to a person's uploaded form, so
 * only the path and the UI language are kept.
 */

const KEEP_PARAMS = new Set(["language"]);

export function scrubUrl(value: string): string {
  try {
    const url = new URL(value);
    const kept = new URLSearchParams();
    url.searchParams.forEach((v, k) => {
      if (KEEP_PARAMS.has(k)) kept.set(k, v);
    });
    const qs = kept.toString();
    return `${url.origin}${url.pathname}${qs ? `?${qs}` : ""}`;
  } catch {
    return value;
  }
}

function looksLikeUrl(v: unknown): v is string {
  return typeof v === "string" && /^https?:\/\//.test(v);
}

export function scrubProperties<T extends Record<string, unknown> | undefined>(props: T): T {
  if (!props) return props;
  for (const [k, v] of Object.entries(props)) {
    if (looksLikeUrl(v)) {
      (props as Record<string, unknown>)[k] = scrubUrl(v);
    } else if (k === "$search" || k === "$search_engine_keyword") {
      delete (props as Record<string, unknown>)[k];
    }
  }
  return props;
}
