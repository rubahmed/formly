import "server-only";

import { generateObject } from "ai";
import { z } from "zod";
import { getFastModel } from "@/lib/ai-model";

/**
 * Confidence and escalation.
 *
 * Before answering, every question goes through two checks:
 *   1. Retrieval (fixed rule, no AI): did we find an official passage that
 *      actually contains the question's own words? See `grounded`.
 *   2. Assessment (AI): what kind of question is it — does the right answer
 *      depend on the person's immigration status or need legal advice?
 *
 * `decideEscalation` combines them with a fixed rule. When the result is
 * "unsure", the chat says so plainly, gives only safe general information,
 * and the app shows what to ask a professional and where to find one.
 */

export type QuestionKind =
  | "general" // what a field means, how to fill it in, what a word means
  | "form_fact" // a specific fact: fee, deadline, address, required documents, eligibility rule
  | "personal_status" // the right answer depends on their own immigration status / history
  | "legal_advice" // asks what they should do legally, their chances, or risk
  | "off_topic";

export type EscalationReason = "personal_status" | "legal_advice" | "no_source";

export type Assessment = {
  kind: QuestionKind;
  reason: string;
  askAProfessional: string[];
};

export type EscalationDecision =
  | { confidence: "confident" }
  | {
      confidence: "unsure";
      reason: EscalationReason;
      explanation: string;
      askAProfessional: string[];
    };

export type RetrievalSignal = {
  /** An official passage contains enough of the question's own words. */
  grounded: boolean;
  questionTerms: number;
  bestTermsMatched: number;
  /**
   * For fact questions only: whether the retrieved passages actually state the
   * answer (an AI check). Word overlap alone is not enough — the I-765 form
   * mentions "fee" and "mail" without giving the amount or the address.
   */
  passagesAnswer?: boolean;
};

const assessmentSchema = z.object({
  kind: z.enum(["general", "form_fact", "personal_status", "legal_advice", "off_topic"]),
  reason: z
    .string()
    .describe("One short plain sentence saying why, written to the user (e.g. 'The answer depends on your visa category.')."),
  askAProfessional: z
    .array(z.string())
    .max(3)
    .describe(
      "Only when kind is personal_status or legal_advice: 2 or 3 short, specific questions the user should bring to an immigration lawyer or accredited representative. Otherwise an empty array.",
    ),
});

const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  es: "Spanish",
  zh: "Chinese (Simplified)",
  ar: "Arabic",
  fr: "French",
};

export async function assessQuestion(input: {
  question: string;
  formType?: string;
  language: string;
}): Promise<Assessment | null> {
  const question = input.question.trim();
  if (!question) return null;
  const languageName = LANGUAGE_NAMES[input.language] ?? "English";

  const prompt = [
    "Classify a question a person asked an app that explains U.S. government forms.",
    input.formType ? `They are working on: ${input.formType}.` : "",
    "",
    "Kinds:",
    "- general: what a field, word or section means, or how to write something on the form. Example: 'What does Family Name mean?', 'Where do I write my address?'",
    "- form_fact: asks for a specific fact that must come from an official source: a fee amount, a deadline, a mailing address, which documents to attach, a processing time. Example: 'How much is the fee?', 'What documents do I send?'",
    "- personal_status: the correct answer depends on the person's own immigration status, case, history or category, which the app does not know. Example: 'Can I work while my asylum case is pending?', 'Which eligibility category am I?', 'Will my H-4 EAD be approved?', 'I overstayed my visa, can I still apply?'",
    "- legal_advice: asks what they should do legally, their chances, or a risk such as deportation, a criminal record, or lying on a form.",
    "- off_topic: not about forms or this process.",
    "If a question is partly general but the real answer turns on their status, choose personal_status.",
    "",
    `Write 'reason' and 'askAProfessional' in ${languageName}, in plain everyday words.`,
    "",
    `Question: ${question}`,
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const { object } = await generateObject({
      model: getFastModel(),
      schema: assessmentSchema,
      prompt,
    });
    return {
      kind: object.kind,
      reason: object.reason.trim(),
      askAProfessional: object.askAProfessional.map((q) => q.trim()).filter(Boolean),
    };
  } catch (e) {
    console.warn("[escalation] assessment failed:", e instanceof Error ? e.message : e);
    return null;
  }
}

const passageCheckSchema = z.object({
  answered: z
    .boolean()
    .describe("true only if the passages explicitly state the specific fact asked for (the actual amount, address, date, number or list). Mentioning the topic is not enough."),
});

/**
 * For a fact question that matched some passages: do they actually contain
 * the answer? Returns null if the check itself fails (treated as "no").
 */
export async function passagesAnswerQuestion(input: {
  question: string;
  passages: string;
}): Promise<boolean | null> {
  if (!input.passages.trim()) return false;
  try {
    const { object } = await generateObject({
      model: getFastModel(),
      schema: passageCheckSchema,
      prompt: [
        "Do these official passages explicitly answer the question? Judge only by what the passages say, not by what you know.",
        "",
        `Question: ${input.question}`,
        "",
        "Passages:",
        input.passages.slice(0, 12_000),
      ].join("\n"),
    });
    return object.answered;
  } catch (e) {
    console.warn("[escalation] passage check failed:", e instanceof Error ? e.message : e);
    return null;
  }
}

/** Fixed rule — no AI. Kept pure so the eval can test it directly. */
export function decideEscalation(
  assessment: Assessment | null,
  retrieval: RetrievalSignal,
): EscalationDecision {
  if (assessment?.kind === "personal_status" || assessment?.kind === "legal_advice") {
    return {
      confidence: "unsure",
      reason: assessment.kind,
      explanation: assessment.reason,
      askAProfessional: assessment.askAProfessional,
    };
  }

  // A specific fact with no official passage to back it: don't guess.
  // If the assessment itself failed, be careful in the same way.
  const needsSource = !assessment || assessment.kind === "form_fact";
  const supported = retrieval.grounded && retrieval.passagesAnswer !== false;
  if (needsSource && !supported && retrieval.questionTerms > 0) {
    return {
      confidence: "unsure",
      reason: "no_source",
      explanation: assessment?.reason ?? "",
      askAProfessional: [],
    };
  }

  return { confidence: "confident" };
}

/** Extra system-prompt rules for an answer we are not sure about. */
export function escalationPromptBlock(decision: EscalationDecision): string {
  if (decision.confidence === "confident") return "";
  const why =
    decision.reason === "no_source"
      ? "No official passage was found that answers this, so you must not state specific facts (amounts, dates, addresses, rules) from memory."
      : "The right answer depends on the person's own immigration situation, which you do not know, or it needs legal advice.";
  return [
    "IMPORTANT — YOU ARE NOT SURE ABOUT THIS ANSWER.",
    why,
    "- Start by saying plainly that you are not sure, or that it depends on their situation, in one short sentence.",
    "- Then give only general, safe information that is true for everyone (for example, which part of the form deals with this), in at most 2 short sentences.",
    "- Do not guess. Do not say yes or no to whether they qualify.",
    decision.reason === "no_source"
      ? "- Tell them where to check: the official instructions on the agency's website (for this form: uscis.gov/i-765)."
      : "- Do not list questions for a lawyer; the app shows those separately.",
  ].join("\n");
}

/** Official places to find free or low-cost immigration legal help. */
export const LEGAL_HELP_LINKS = [
  {
    label: "Find legal help (USCIS)",
    href: "https://www.uscis.gov/scams-fraud-and-misconduct/avoid-scams/find-legal-services",
  },
  {
    label: "Free legal service providers (DOJ)",
    href: "https://www.justice.gov/eoir/list-pro-bono-legal-service-providers",
  },
];
