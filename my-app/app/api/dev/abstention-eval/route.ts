import { createAdminClient } from "@/lib/supabase/admin";
import { fetchFormContext } from "@/lib/form-retrieval";
import { assessQuestion, decideEscalation, passagesAnswerQuestion } from "@/lib/escalation";

export const runtime = "nodejs";
export const maxDuration = 60;

/**
 * Dev-only: runs one eval question through the same retrieval + assessment +
 * decision the chat uses, and returns the decision. Driven by
 * `npm run eval:abstain` (scripts/eval-abstention.mjs). Disabled in production.
 */
export async function POST(req: Request) {
  if (process.env.NODE_ENV === "production") {
    return new Response("Not found", { status: 404 });
  }

  const body = (await req.json()) as {
    question?: string;
    formKey?: string;
    documentSearchText?: string;
    language?: string;
  };
  const question = body.question?.trim();
  if (!question) {
    return Response.json({ error: "question is required" }, { status: 400 });
  }

  const formKey = body.formKey ?? "i-765";
  const supabase = createAdminClient();
  const started = Date.now();

  const [{ retrieval, sources, context }, assessment] = await Promise.all([
    fetchFormContext(supabase, question, body.documentSearchText ?? "", formKey),
    assessQuestion({
      question,
      formType: formKey.toUpperCase(),
      language: body.language ?? "en",
    }),
  ]);
  if (assessment?.kind === "form_fact" && retrieval.grounded) {
    retrieval.passagesAnswer =
      (await passagesAnswerQuestion({ question, passages: context })) ?? false;
  }
  const decision = decideEscalation(assessment, retrieval);

  return Response.json({
    confidence: decision.confidence,
    reason: decision.confidence === "unsure" ? decision.reason : null,
    kind: assessment?.kind ?? null,
    assessmentFailed: assessment === null,
    retrieval,
    sources: sources.map((s) => s.label),
    ms: Date.now() - started,
  });
}
