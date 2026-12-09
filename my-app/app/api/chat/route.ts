import { createAdminClient } from "@/lib/supabase/admin";
import { readDeviceId } from "@/lib/device";
import { getChatModel } from "@/lib/ai-model";
import { fetchFormContext } from "@/lib/form-retrieval";
import { generateChatTitle } from "@/lib/chat-title";
import {
  assessQuestion,
  decideEscalation,
  escalationPromptBlock,
  passagesAnswerQuestion,
  LEGAL_HELP_LINKS,
  type EscalationReason,
} from "@/lib/escalation";
import { convertToModelMessages, streamText, type UIMessage } from "ai";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { CitationSource } from "@/lib/citations";

export const runtime = "nodejs";
export const maxDuration = 30;

type LanguageCode = "en" | "es" | "zh" | "ar" | "fr";

export type ChatEscalation = {
  reason: EscalationReason;
  explanation: string;
  askAProfessional: string[];
  helpLinks: { label: string; href: string }[];
};

export type ChatMessageMetadata = {
  sources?: CitationSource[];
  /** Present when formly was not sure about the answer. */
  escalation?: ChatEscalation;
};

export type ChatUIMessage = UIMessage<ChatMessageMetadata>;

const LANGUAGE_NAMES: Record<LanguageCode, string> = {
  en: "English",
  es: "Spanish",
  zh: "Chinese (Simplified)",
  ar: "Arabic",
  fr: "French",
};

const MAX_DOCUMENT_TEXT_IN_PROMPT = 14_000;
const TITLE_MAX_LENGTH = 60;

type DocumentContextResult = {
  context: string;
  searchText: string;
  formKey?: string;
};

function inferFormKey(value: string): string | undefined {
  const text = value.toLowerCase();

  if (
    text.includes("i-765") ||
    text.includes("i765") ||
    text.includes("employment authorization document") ||
    (text.includes("employment authorization") && text.includes("uscis"))
  ) {
    return "i-765";
  }

  if (
    text.includes("ss-5") ||
    text.includes("social security card") ||
    text.includes("social security number card") ||
    text.includes("number-card")
  ) {
    return "ss-5";
  }

  if (text.includes("supplemental security income") || text.includes("ssi")) {
    return "ssi";
  }

  if (text.includes("medicare") || text.includes("cms-")) {
    const cmsMatch = text.match(/\bcms[-\s]?(40b|1763|l564)\b/);
    return cmsMatch ? `cms-${cmsMatch[1]}` : "medicare";
  }

  if (text.includes("w-4") || text.includes("fw4")) {
    return "w-4";
  }

  if (text.includes("i-9") || text.includes("employment eligibility verification")) {
    return "i-9";
  }

  return undefined;
}

async function fetchDocumentContext(
  supabase: SupabaseClient,
  documentId: string,
): Promise<DocumentContextResult> {
  const { data, error } = await supabase
    .from("documents")
    .select("file_name, form_type, form_description, ocr_text, ai_extraction")
    .eq("id", documentId)
    .maybeSingle();

  if (error || !data) return { context: "", searchText: "" };

  const lines: string[] = [];
  lines.push(`File name: ${data.file_name}`);
  if (data.form_type) lines.push(`Inferred form type: ${data.form_type}`);
  if (data.form_description) {
    lines.push(`Inferred description: ${data.form_description}`);
  }

  const extraction = data.ai_extraction as
    | {
        fields?: { label: string; value: string; key?: string }[];
        generatedAt?: string;
      }
    | null
    | undefined;
  if (extraction?.fields?.length) {
    lines.push("User-confirmed AI extraction summary (from review step):");
    for (const row of extraction.fields) {
      lines.push(`- ${row.label}: ${row.value}`);
    }
  }

  const raw = (data.ocr_text ?? "").trim();
  if (raw) {
    const clipped =
      raw.length > MAX_DOCUMENT_TEXT_IN_PROMPT
        ? `${raw.slice(0, MAX_DOCUMENT_TEXT_IN_PROMPT)}\n\n[Text truncated for length.]`
        : raw;
    lines.push(`Text from the user's upload (model summary):\n${clipped}`);
  } else {
    lines.push(
      "(No stored document summary yet — use the filename and form hints above, and ask the user to name specific lines or sections if needed.)",
    );
  }

  const context = lines.join("\n");
  const searchText = [
    data.file_name,
    data.form_type,
    data.form_description,
    raw.slice(0, 2_000),
  ]
    .filter(Boolean)
    .join(" ");

  return {
    context,
    searchText,
    formKey: inferFormKey(searchText || context),
  };
}


/** Touch updated_at (and optionally set title) so the sidebar resorts by recency. */
async function bumpSession(
  supabase: SupabaseClient,
  sessionId: string,
  patch: { title?: string } = {},
) {
  await supabase
    .from("chat_sessions")
    .update({ updated_at: new Date().toISOString(), ...patch })
    .eq("id", sessionId);
}

function makeTitle(text: string): string {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (cleaned.length <= TITLE_MAX_LENGTH) return cleaned;
  return `${cleaned.slice(0, TITLE_MAX_LENGTH - 1).trimEnd()}…`;
}

function buildSystemPrompt(
  language: LanguageCode,
  documentContext: string,
  formReferenceContext: string,
  escalationBlock = "",
): string {
  const languageName = LANGUAGE_NAMES[language] ?? "English";

  const base = [
    "You are formly.ai. You help people understand U.S. government forms.",
    "",
    "HOW TO ANSWER:",
    "- Be short. Answer in 1 to 3 short sentences. Use a list only for steps or documents, with at most 4 items.",
    "- Answer the question directly in the first sentence. No intro, no restating the question, no closing offer to help more.",
    "- Use everyday words a 12-year-old would understand. No legal or government jargon. If you must use a form term (like 'eligibility category' or 'I-94'), explain it in a few plain words the first time.",
    "- Name the part or question number on the form when it helps (for example: 'Part 2, Question 27').",
    "- Plain text only. Do not use markdown: no asterisks, no bold, no headings, no links in brackets. For a list, start each line with '- '.",
    "- If you are not sure, say so in one sentence and say where to check (for example: uscis.gov).",
    "- Do not give legal advice. Only if the question is about their legal situation, add one short sentence suggesting a lawyer or accredited helper.",
    `- Reply in ${languageName}, whatever language the question is in.`,
  ].join("\n");

  const docBlock = documentContext
    ? [
        "The user has an active uploaded document. A \"User's uploaded document\" section below summarizes what the app knows about that file (name, inferred form type, and any stored summary text from the upload step).",
        "When that section is present, you ARE working in context of that upload — do not say you cannot see or access their document. Use the filename, form hints, and any stored summary provided. If the summary is missing or thin, say what you can infer from the filename and general form knowledge, and invite them to quote a line or box number.",
      ].join(" ")
    : "";

  const refBlock = formReferenceContext
    ? `Use the following reference snippets from official government sources when they help (they supplement the user's document, they do not replace it):\n\n${formReferenceContext}`
    : "";

  const parts = [base, docBlock].filter(Boolean);
  if (documentContext) {
    parts.push(`User's uploaded document:\n${documentContext}`);
  }
  if (refBlock) parts.push(refBlock);
  if (escalationBlock) parts.push(escalationBlock);

  return parts.join("\n\n");
}

async function saveMessage(
  supabase: SupabaseClient,
  sessionId: string,
  role: "user" | "assistant",
  content: string,
  citations?: CitationSource[],
  escalation?: ChatEscalation,
) {
  const row: Record<string, unknown> = { session_id: sessionId, role, content };
  if (citations?.length || escalation) {
    row.message_meta = {
      ...(citations?.length ? { citations } : {}),
      ...(escalation ? { escalation } : {}),
      confidence: escalation ? "unsure" : "confident",
    };
  }
  const { error } = await supabase.from("messages").insert(row);
  if (error) console.warn("[saveMessage] error:", error.message);
}

export async function POST(req: Request) {
  const supabase = createAdminClient();

  const body = (await req.json()) as {
    messages: ChatUIMessage[];
    language?: LanguageCode;
    sessionId?: string;
    trigger?: string;
  };

  const { messages, sessionId } = body;
  const lang = body.language ?? "en";

  if (!sessionId) {
    return Response.json(
      { error: "sessionId is required" },
      { status: 400 },
    );
  }

  // Only sessions created on this device.
  const deviceId = await readDeviceId();
  if (!deviceId) {
    return new Response("Chat session not found", { status: 404 });
  }
  const { data: session, error: sessionError } = await supabase
    .from("chat_sessions")
    .select("id, document_id, title, language")
    .eq("id", sessionId)
    .eq("user_id", deviceId)
    .maybeSingle();

  if (sessionError || !session) {
    return new Response("Chat session not found", { status: 404 });
  }

  const lastUserMessage =
    [...messages]
      .reverse()
      .find((m) => m.role === "user")
      ?.parts.filter((p: { type: string }) => p.type === "text")
      .map((p: { type: string; text?: string }) => p.text ?? "")
      .join(" ")
      .replace(/['"]/g, "")
      .trim() ?? "";

  const documentResult: DocumentContextResult = session.document_id
    ? await fetchDocumentContext(supabase, session.document_id)
    : { context: "", searchText: "" };

  const formType = documentResult.formKey?.toUpperCase();

  // First question of a chat: name the chat with a short AI title, in
  // parallel with the answer (the truncated question is the fallback).
  const titlePromise =
    !session.title && lastUserMessage
      ? generateChatTitle({ question: lastUserMessage, formType, language: lang })
      : Promise.resolve(null);

  const [
    { context: formContext, sources: citationSources, retrieval },
    assessment,
  ] = await Promise.all([
    fetchFormContext(
      supabase,
      lastUserMessage,
      documentResult.searchText,
      documentResult.formKey,
    ),
    assessQuestion({ question: lastUserMessage, formType, language: lang }),
  ]);
  const documentContext = documentResult.context;

  // Fact question that matched some passages: check they really state the answer.
  if (assessment?.kind === "form_fact" && retrieval.grounded) {
    retrieval.passagesAnswer =
      (await passagesAnswerQuestion({ question: lastUserMessage, passages: formContext })) ?? false;
  }

  const decision = decideEscalation(assessment, retrieval);
  const escalation: ChatEscalation | undefined =
    decision.confidence === "unsure"
      ? {
          reason: decision.reason,
          explanation: decision.explanation,
          askAProfessional: decision.askAProfessional,
          helpLinks: decision.reason === "no_source" ? [] : LEGAL_HELP_LINKS,
        }
      : undefined;
  console.log("[escalation]", {
    kind: assessment?.kind ?? "assessment_failed",
    retrieval,
    confidence: decision.confidence,
  });

  // On Retry the AI SDK resends the same question (trigger
  // "regenerate-message"); it was already saved on the first attempt.
  const isRetry = body.trigger === "regenerate-message";
  if (lastUserMessage && !isRetry) {
    await saveMessage(supabase, sessionId, "user", lastUserMessage);
    await bumpSession(
      supabase,
      sessionId,
      session.title ? {} : { title: makeTitle(lastUserMessage) },
    );
  }

  const result = streamText({
    model: getChatModel(),
    system: buildSystemPrompt(
      lang,
      documentContext,
      formContext,
      escalationPromptBlock(decision),
    ),
    messages: await convertToModelMessages(messages),
    onFinish: async ({ text }: { text: string }) => {
      if (text) {
        await saveMessage(
          supabase,
          sessionId,
          "assistant",
          text,
          citationSources,
          escalation,
        );
        const aiTitle = await titlePromise;
        await bumpSession(supabase, sessionId, aiTitle ? { title: aiTitle } : {});
      }
    },
  });

  return result.toUIMessageStreamResponse<ChatUIMessage>({
    originalMessages: messages,
    messageMetadata: ({ part }) => {
      if (part.type === "finish" && (citationSources.length > 0 || escalation)) {
        return {
          ...(citationSources.length > 0 ? { sources: citationSources } : {}),
          ...(escalation ? { escalation } : {}),
        };
      }
    },
    onError: (error: unknown) => {
      if (error instanceof Error) return error.message;
      if (typeof error === "string") return error;
      return "Something went wrong while generating a response.";
    },
  });
}
