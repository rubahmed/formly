import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import {
  buildCitationSource,
  uniqueCitationSources,
  type CitationSource,
  type FormReferenceRow,
} from "@/lib/citations";
import type { RetrievalSignal } from "@/lib/escalation";

/**
 * Finds official form_reference passages for a question and reports how well
 * they match it (the `retrieval` signal used for confidence/escalation).
 * Shared by the chat route and the abstention eval.
 */

const STOP_WORDS = new Set([
  "about",
  "after",
  "also",
  "and",
  "any",
  "are",
  "can",
  "could",
  "docs",
  "document",
  "documents",
  "does",
  "for",
  "form",
  "from",
  "have",
  "how",
  "into",
  "need",
  "needed",
  "needs",
  "please",
  "should",
  "that",
  "the",
  "this",
  "what",
  "when",
  "where",
  "which",
  "with",
  "you",
  "your",
]);

function getSearchTerms(value: string, maxTerms: number): string[] {
  const seen = new Set<string>();
  const terms: string[] = [];

  for (const term of value
    .split(/\s+/)
    .map((word) => word.replace(/[^\w-]/g, ""))
    .filter((word) => word.length > 2)) {
    const normalized = term.toLowerCase();
    if (STOP_WORDS.has(normalized) || seen.has(normalized)) continue;
    seen.add(normalized);
    terms.push(term);
    if (terms.length >= maxTerms) break;
  }

  return terms;
}

function scoreReferenceRow(
  row: FormReferenceRow,
  weightedTerms: { term: string; weight: number }[],
  formKey?: string,
): number {
  const haystack = [row.section_title, row.content]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  let score = 0;
  let termsMatched = 0;

  for (const { term, weight } of weightedTerms) {
    // Count occurrences — a chunk that says "documents" 5 times is more relevant
    // than one that mentions it once in passing. Cap at 3× to avoid flooding.
    const occurrences = (haystack.match(new RegExp(term.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g")) ?? []).length;
    if (occurrences > 0) {
      score += weight * Math.min(occurrences, 3);
      termsMatched++;
    }
  }

  // Penalise rows that only hit 1 of several terms — likely a coincidental match
  const uniqueTerms = new Set(weightedTerms.map((t) => t.term)).size;
  if (uniqueTerms >= 3 && termsMatched === 1) score *= 0.4;

  // Strong bonus for rows from the user's own form type — cross-form rows that
  // coincidentally mention the same words (e.g. "race" in a Medicare form) must
  // score dramatically higher to beat the user's actual form.
  if (formKey && row.form_key?.toLowerCase() === formKey.toLowerCase()) score += 20;

  if (row.source_url) score += 1;
  if (row.section_title) score += 0.5;

  return score;
}

async function fetchReferenceRows(
  supabase: SupabaseClient,
  terms: string[],
  formKey?: string,
): Promise<FormReferenceRow[]> {
  const cols =
    "id, source, source_url, source_title, section_title, page_number, form_key, content";
  const contentFilter =
    terms.length > 0
      ? terms.map((w) => `content.ilike.%${w}%`).join(",")
      : null;

  // Phase 1: when we know the form type, filter strictly by it so only pages
  // from that specific form are returned, then rank by question relevance.
  if (formKey) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let q: any = supabase.from("form_reference").select(cols).eq("form_key", formKey);
    if (contentFilter) q = q.or(contentFilter);
    const { data, error } = await q.limit(20);
    if (!error && data && data.length > 0) return data as FormReferenceRow[];
    // form_key column may not exist in this environment — fall through
  }

  // Phase 2: broad content search across all forms
  if (!contentFilter) return [];

  const { data, error } = await supabase
    .from("form_reference")
    .select(cols)
    .or(contentFilter)
    .limit(20);

  if (!error && data) return data as FormReferenceRow[];

  // Final fallback for legacy schema without metadata columns
  const { data: fallback } = await supabase
    .from("form_reference")
    .select("id, source, content")
    .or(contentFilter)
    .limit(20);

  return (fallback ?? []) as FormReferenceRow[];
}

// Pull the top relevant sections from form_reference using document-aware search.
export async function fetchFormContext(
  supabase: SupabaseClient,
  userQuery: string,
  documentSearchText: string,
  formKey?: string,
): Promise<{ context: string; sources: CitationSource[]; retrieval: RetrievalSignal }> {
  const questionTerms = getSearchTerms(userQuery, 8);
  const documentTerms = getSearchTerms(documentSearchText, 6);
  // Use all terms for fetching but weight the query heavily for ranking
  const terms = [...new Set([...questionTerms, ...documentTerms])];

  // Question terms get 4× weight; document terms are secondary context (1×)
  const weightedTerms = [
    ...questionTerms.map((term) => ({ term, weight: 4 })),
    ...documentTerms.map((term) => ({ term, weight: 1 })),
  ];

  function rankRows(candidates: FormReferenceRow[]) {
    return candidates
      .map((row) => ({ row, score: scoreReferenceRow(row, weightedTerms, formKey) }))
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map(({ row }) => row);
  }

  // Always fetch both form-specific rows AND question-only cross-form rows in
  // parallel. The question might be about a related topic (e.g. immigration
  // rules) that's better covered by a different document than the uploaded form.
  const [formRows, crossRows] = await Promise.all([
    formKey ? fetchReferenceRows(supabase, terms, formKey) : Promise.resolve<FormReferenceRow[]>([]),
    questionTerms.length > 0
      ? fetchReferenceRows(supabase, questionTerms)
      : Promise.resolve<FormReferenceRow[]>([]),
  ]);

  const merged = [
    ...formRows,
    ...crossRows.filter((r) => !formRows.some((f) => f.id === r.id)),
  ];

  const rankedRows = rankRows(merged);

  // Confidence signal (fixed rule): how many of the question's own words the
  // best passage contains. The form-type bonus in rankRows does not count, so
  // a page of the right form that doesn't mention the topic is not "grounded".
  const lowerTerms = [...new Set(questionTerms.map((t) => t.toLowerCase()))];
  const bestTermsMatched = rankedRows.reduce((best, row) => {
    const haystack = `${row.section_title ?? ""} ${row.content ?? ""}`.toLowerCase();
    const hits = lowerTerms.filter((t) => haystack.includes(t)).length;
    return Math.max(best, hits);
  }, 0);
  const retrieval: RetrievalSignal = {
    grounded:
      lowerTerms.length > 0 &&
      bestTermsMatched >= Math.min(2, lowerTerms.length),
    questionTerms: lowerTerms.length,
    bestTermsMatched,
  };

  if (rankedRows.length === 0) {
    return { context: "", sources: [], retrieval };
  }

  console.log(
    "[citations] top ranked rows:",
    rankedRows.map((row, i) => ({
      rank: i + 1,
      source: row.source,
      source_title: row.source_title,
      section_title: row.section_title,
      form_key: row.form_key,
      page_number: row.page_number,
      snippet: (row.content ?? "").slice(0, 200),
    })),
    ". original query:", userQuery,
  );

  const context = rankedRows
    .map((row) => {
      const title = row.section_title || row.source_title || row.source;
      return `[${title}]\n${row.content}`;
    })
    .join("\n\n---\n\n");
  const sources = uniqueCitationSources(rankedRows.map(buildCitationSource)).slice(
    0,
    3,
  );

  return { context, sources, retrieval };
}
