import "server-only";

import { google } from "@ai-sdk/google";
import { openai } from "@ai-sdk/openai";
import type { LanguageModel } from "ai";

/**
 * The language model used for chat and upload extraction.
 *
 * Prefers Google Gemini (free tier via an AI Studio key in
 * GOOGLE_GENERATIVE_AI_API_KEY). Falls back to OpenAI gpt-4o-mini when only
 * OPENAI_API_KEY is set. Override the Gemini model with GEMINI_MODEL.
 */
export function getChatModel(): LanguageModel {
  if (process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim()) {
    return google(process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite");
  }
  return openai("gpt-4o-mini");
}

/**
 * A cheaper model for small, frequent calls (question assessment, chat
 * titles). On Gemini's free tier each model has its own quota, so this keeps
 * the main model's quota for answers and upload extraction.
 * Override with GEMINI_FAST_MODEL.
 */
export function getFastModel(): LanguageModel {
  if (process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim()) {
    return google(process.env.GEMINI_FAST_MODEL?.trim() || "gemini-3.5-flash-lite");
  }
  return openai("gpt-4o-mini");
}
