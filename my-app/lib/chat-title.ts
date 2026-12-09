import "server-only";

import { generateText } from "ai";
import { getFastModel } from "@/lib/ai-model";

const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  es: "Spanish",
  zh: "Chinese (Simplified)",
  ar: "Arabic",
  fr: "French",
};

const MAX_LENGTH = 48;

/**
 * A short sidebar title for a chat, from its first question
 * (e.g. "I-765 filing fee"). Returns null on any failure so the caller can
 * keep the truncated-question fallback.
 */
export async function generateChatTitle(input: {
  question: string;
  formType?: string;
  language: string;
}): Promise<string | null> {
  const question = input.question.trim();
  if (!question) return null;
  const languageName = LANGUAGE_NAMES[input.language] ?? "English";

  try {
    const { text } = await generateText({
      model: getFastModel(),
      prompt: [
        `Write a title of 2 to 5 words for a chat that starts with this question${input.formType ? ` about ${input.formType}` : ""}.`,
        `Write it in ${languageName}. Use plain words. No quotes, no ending punctuation, no emoji.`,
        "Reply with the title only.",
        "",
        `Question: ${question}`,
      ].join("\n"),
    });
    const title = text
      .split("\n")[0]
      .replace(/^["'“”«»\s]+|["'“”«».!?\s]+$/g, "")
      .trim();
    if (!title) return null;
    return title.length > MAX_LENGTH ? `${title.slice(0, MAX_LENGTH - 1).trimEnd()}…` : title;
  } catch (e) {
    console.warn("[chat-title] failed:", e instanceof Error ? e.message : e);
    return null;
  }
}
