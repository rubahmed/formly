import "server-only";

import { google } from "@ai-sdk/google";
import { openai } from "@ai-sdk/openai";
import type { LanguageModel } from "ai";
import { withTracing } from "@posthog/ai";
import { posthogServer } from "@/lib/posthog-server";

/** Groups LLM calls in PostHog AI Observability. */
export type AiTracing = {
  /** One per turn / job: shared by every LLM call in it. */
  traceId: string;
  /** One per conversation (chat session) or document. */
  sessionId: string;
  /** Trace name shown in PostHog. */
  name: string;
};

/**
 * The language model used for chat and upload extraction.
 *
 * Prefers Google Gemini (free tier via an AI Studio key in
 * GOOGLE_GENERATIVE_AI_API_KEY). Falls back to OpenAI gpt-4o-mini when only
 * OPENAI_API_KEY is set. Override the Gemini model with GEMINI_MODEL.
 */
export function getChatModel(tracing?: AiTracing): LanguageModel {
  const options = tracing
    ? {
        posthogTraceId: tracing.traceId,
        posthogProperties: {
          $ai_session_id: tracing.sessionId,
          $ai_span_name: tracing.name,
        },
      }
    : {};

  if (process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim()) {
    const model = google(process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash");
    return posthogServer ? withTracing(model, posthogServer, options) : model;
  }
  const model = openai("gpt-4o-mini");
  return posthogServer ? withTracing(model, posthogServer, options) : model;
}
