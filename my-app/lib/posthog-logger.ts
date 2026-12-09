import "server-only";

import { SeverityNumber, type Logger } from "@opentelemetry/api-logs";
import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-http";
import { resourceFromAttributes } from "@opentelemetry/resources";
import {
  LoggerProvider,
  SimpleLogRecordProcessor,
} from "@opentelemetry/sdk-logs";

export { SeverityNumber };

const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
const host = process.env.NEXT_PUBLIC_POSTHOG_HOST;

if ((!token || !host) && process.env.NODE_ENV !== "production") {
  console.warn(
    `${
      !token ? "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN" : "NEXT_PUBLIC_POSTHOG_HOST"
    } variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${
      !token ? "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN" : "NEXT_PUBLIC_POSTHOG_HOST"
    } is configured`,
  );
}

/**
 * Dedicated PostHog logs provider. It is NOT registered as the global OTel
 * provider and is not attached to console or any existing logger, so only
 * lines emitted through `postHogLogger` are exported.
 * Null when PostHog is not configured (the app keeps working).
 */
export const postHogLoggerProvider: LoggerProvider | null =
  token && host
    ? new LoggerProvider({
        resource: resourceFromAttributes({ "service.name": "formly" }),
        processors: [
          new SimpleLogRecordProcessor({
            exporter: new OTLPLogExporter({
              url: `${host.replace(/\/$/, "")}/i/v1/logs`,
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
              timeoutMillis: 2000,
            }),
          }),
        ],
      })
    : null;

const postHogLogger: Logger | null =
  postHogLoggerProvider?.getLogger("formly-app") ?? null;

type LogAttributes = Record<string, string | number | boolean>;

/** Emit a log line to PostHog Logs. Never throws. Pair with `flushPostHogLogs`. */
export function logToPostHog(
  severity: "info" | "warn" | "error",
  body: string,
  attributes: LogAttributes = {},
): void {
  try {
    postHogLogger?.emit({
      body,
      severityNumber:
        severity === "error"
          ? SeverityNumber.ERROR
          : severity === "warn"
            ? SeverityNumber.WARN
            : SeverityNumber.INFO,
      severityText: severity.toUpperCase(),
      attributes,
    });
  } catch {
    // Logging must never break the app
  }
}

/** Deliver pending log lines without ever failing or stalling the caller. */
export async function flushPostHogLogs(): Promise<void> {
  await postHogLoggerProvider?.forceFlush().catch(() => {});
}
