import { Buffer } from "node:buffer";
import { generateObject } from "ai";
import { getChatModel } from "@/lib/ai-model";
import type { ModelMessage } from "ai";
import { z } from "zod";
import type { ReviewField, ReviewFieldIcon } from "@/types/review-field";

const MAX_STORED_SUMMARY = 120_000;
const MAX_LLM_FILE_BYTES = 20 * 1024 * 1024;

export type UploadFileMeta = { name: string; type: string };

const reviewFieldIconSchema = z.enum([
  "file",
  "user",
  "map",
  "calendar",
  "money",
  "alert",
]);

const extractionSchema = z.object({
  documentSummary: z
    .string()
    .describe(
      "3 to 5 short, plain sentences on what the document is and what the user should know. Do not invent PII (names, addresses, SSNs, case numbers). If text is unreadable, say so.",
    ),
  fields: z
    .array(
      z.object({
        key: z
          .string()
          .describe(
            "Unique snake_case id, e.g. document_type, agency, purpose",
          ),
        label: z.string().describe("Short label for the review row, 1 to 3 plain words"),
        value: z
          .string()
          .describe("What you understood from the file, in plain words. At most 12 words."),
        icon: reviewFieldIconSchema.describe(
          "file=form/doc type, user=who it is for, map=jurisdiction/place, calendar=dates, money=fees, alert=deadlines/warnings",
        ),
      }),
    )
    .min(3)
    .max(7),
  actionItems: z
    .array(
      z.object({
        title: z.string().describe("Short plain action, 2 to 5 words, e.g. 'Pay the fee'"),
        detail: z
          .string()
          .describe(
            "One short sentence, at most 20 words, in everyday words. Include the exact thing that matters (document name, dollar amount, website or date).",
          ),
        dueDate: z
          .string()
          .nullable()
          .describe(
            "YYYY-MM-DD only if the document itself states a specific calendar date for this step (e.g. a 'respond by' date on a notice). Otherwise null. Never guess.",
          ),
        dueRule: z
          .string()
          .nullable()
          .describe(
            "If this step has timing that depends on the person (e.g. 'Up to 180 days before your current card expires'), say it in one short plain phrase. Otherwise null.",
          ),
      }),
    )
    .min(2)
    .max(4)
    .describe(
      "The few next steps that matter most for this exact form, in plain words. Write title and detail in the same language as the fields.",
    ),
});

const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  es: "Spanish",
  zh: "Chinese (Simplified)",
  ar: "Arabic",
  fr: "French",
};

function mimeFromMeta(meta: UploadFileMeta): string {
  if (meta.type) return meta.type;
  const n = meta.name.toLowerCase();
  if (n.endsWith(".pdf")) return "application/pdf";
  if (n.endsWith(".png")) return "image/png";
  if (n.endsWith(".jpg") || n.endsWith(".jpeg")) return "image/jpeg";
  if (n.endsWith(".webp")) return "image/webp";
  if (n.endsWith(".gif")) return "image/gif";
  return "application/octet-stream";
}

function canAttachFile(buffer: Buffer, mime: string): boolean {
  if (buffer.length === 0 || buffer.length > MAX_LLM_FILE_BYTES) return false;
  if (mime === "application/pdf") return true;
  if (mime.startsWith("image/") && mime !== "image/svg+xml") return true;
  return false;
}

function clipSummary(text: string): string {
  if (text.length <= MAX_STORED_SUMMARY) return text;
  return `${text.slice(0, MAX_STORED_SUMMARY)}\n\n[Summary truncated for storage limits.]`;
}

export function dedupeFieldKeys(fields: ReviewField[]): ReviewField[] {
  const seen = new Set<string>();
  return fields.map((f) => {
    let key = f.key;
    let n = 2;
    while (seen.has(key)) {
      key = `${f.key}_${n}`;
      n += 1;
    }
    seen.add(key);
    return { ...f, key };
  });
}

/**
 * One multimodal LLM call: reads the uploaded file (PDF or image) and returns
 * stored document summary text plus structured review rows for step 2.
 */
export type ActionItemInput = {
  title: string;
  detail: string;
  dueDate: string | null;
  dueRule: string | null;
};

export async function extractDocumentAndReviewFromUpload(input: {
  buffer: Buffer;
  meta: UploadFileMeta;
  language: string;
  formType: string;
  formDescription: string;
  heuristicHint: string;
}): Promise<{ documentSummary: string; fields: ReviewField[]; actionItems: ActionItemInput[] }> {
  const key =
    process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim() ||
    process.env.OPENAI_API_KEY?.trim();
  if (!key) {
    throw new Error("Missing GOOGLE_GENERATIVE_AI_API_KEY (or OPENAI_API_KEY) for document extraction");
  }

  const languageName = LANGUAGE_NAMES[input.language] ?? LANGUAGE_NAMES.en;
  const mime = mimeFromMeta(input.meta);
  const attach = canAttachFile(input.buffer, mime);

  const instruction = [
    "You help formly.ai, an app that helps people understand U.S. government and official forms.",
    "You are given the uploaded file (when attached) plus filename and heuristic hints.",
    "",
    `LANGUAGE REQUIREMENT: Write ALL output text — every field label, field value, action item title, action item detail, and document summary — in ${languageName}. This is mandatory. Do not write any output in English unless the text is a proper name, acronym, URL, or dollar amount that has no ${languageName} equivalent (e.g. keep 'USCIS', '$520', 'ssa.gov' as-is, but translate descriptions and instructions).`,
    "",
    "Heuristic hints (may be wrong — trust the file when it disagrees):",
    `- File name: ${input.meta.name}`,
    `- Suggested form type: ${input.formType}`,
    `- Suggested description: ${input.formDescription}`,
    `- Starter hint (if file is missing or unreadable): ${input.heuristicHint}`,
    "",
    "WRITING STYLE (applies to every field, action item and the summary):",
    "- Short and plain. Use everyday words a 12-year-old would understand.",
    "- No legal or government jargon. If a form term is unavoidable (like 'I-94' or 'eligibility category'), add a few plain words saying what it is.",
    "- No markdown, no asterisks, no filler.",
    "",
    "fields: return 4 to 6 rows the user should check: what the form is, who it is for, which agency, any dates or deadlines, any fee, and one 'check this' warning if useful. Each value is at most 12 words.",
    "",
    "documentSummary (shown to the user on the review step, and used as chat background):",
    "- 3 to 5 short, plain sentences: what the form is for, who fills it out, and its main parts.",
    "- Never invent real personal details; quote only what is clearly visible.",
    "",
    "actionItems: 2 to 4 next steps, specific to this exact form. Each detail is ONE short sentence, at most 20 words.",
    "- Say exactly what to do, e.g. 'Bring a copy of your I-94 arrival record' — not 'gather identification'.",
    "- Include the fee amount if known; if not sure, say to check the fee on the agency's website (name it).",
    "- Say where to send or file it (website or office) when known.",
    "- Mention a deadline only if there is one. Put a stated calendar date in dueDate, and timing that depends on the person in dueRule. Never invent dates.",
    "",
    "If the file was not attached (too large or unsupported type), infer only from the hints and say clearly that the file could not be read.",
  ].join("\n");

  const userContent = attach
    ? [
        { type: "text" as const, text: instruction },
        {
          type: "file" as const,
          data: input.buffer,
          mediaType: mime,
          filename: input.meta.name,
        },
      ]
    : [{ type: "text" as const, text: instruction }];

  const messages: ModelMessage[] = [{ role: "user", content: userContent }];

  const { object } = await generateObject({
    model: getChatModel(),
    schema: extractionSchema,
    messages,
  });

  const fields: ReviewField[] = object.fields.map((f) => ({
    key: f.key.replace(/[^a-z0-9_]/gi, "_").toLowerCase(),
    label: f.label.trim(),
    value: f.value.trim(),
    icon: f.icon as ReviewFieldIcon,
  }));

  return {
    documentSummary: clipSummary(object.documentSummary.trim()),
    fields: dedupeFieldKeys(fields),
    actionItems: object.actionItems.map((a) => ({
      title: a.title.trim(),
      detail: a.detail.trim(),
      dueDate: a.dueDate && /^\d{4}-\d{2}-\d{2}$/.test(a.dueDate.trim()) ? a.dueDate.trim() : null,
      dueRule: a.dueRule?.trim() || null,
    })),
  };
}
