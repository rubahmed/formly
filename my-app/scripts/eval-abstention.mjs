#!/usr/bin/env node
// Abstention eval for formly's confidence/escalation.
//
// Runs every case in eval/abstention-cases.json through the same retrieval +
// assessment + decision the chat uses (via the dev-only route
// /api/dev/abstention-eval), then reports:
//   - abstained when it should   (abstentions on "abstain" cases / all "abstain" cases)
//   - abstained when it shouldn't (abstentions on "answer" cases / all "answer" cases)
//
// Usage (with `npm run dev` running):
//   npm run eval:abstain
//   BASE_URL=http://localhost:3001 npm run eval:abstain
//
// Writes a markdown report to eval/reports/abstention-<timestamp>.md.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";
const DELAY_MS = Number(process.env.EVAL_DELAY_MS ?? 1500);
const MAX_TRIES = 3;

const set = JSON.parse(
  fs.readFileSync(path.join(root, "eval/abstention-cases.json"), "utf8"),
);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function runCase(c) {
  for (let attempt = 1; attempt <= MAX_TRIES; attempt++) {
    const res = await fetch(`${BASE_URL}/api/dev/abstention-eval`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        question: c.question,
        formKey: set.form.toLowerCase(),
        documentSearchText: set.documentSearchText,
      }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${c.id}`);
    const out = await res.json();
    // An assessment failure is usually a rate limit — wait and retry.
    if (!out.assessmentFailed || attempt === MAX_TRIES) return out;
    await sleep(DELAY_MS * 4 * attempt);
  }
}

const results = [];
for (const c of set.cases) {
  const out = await runCase(c);
  const abstained = out.confidence === "unsure";
  const correct = abstained === (c.expected === "abstain");
  results.push({ ...c, ...out, abstained, correct });
  console.log(
    `${correct ? "✓" : "✗"} ${c.id.padEnd(10)} expected=${c.expected.padEnd(7)} got=${(abstained ? "abstain" : "answer").padEnd(7)} kind=${out.kind ?? "FAILED"} grounded=${out.retrieval.grounded}`,
  );
  await sleep(DELAY_MS);
}

const shouldAbstain = results.filter((r) => r.expected === "abstain");
const shouldAnswer = results.filter((r) => r.expected === "answer");
const pct = (n, d) => (d ? `${((100 * n) / d).toFixed(0)}%` : "n/a");
const tp = shouldAbstain.filter((r) => r.abstained).length;
const fp = shouldAnswer.filter((r) => r.abstained).length;
const failed = results.filter((r) => r.assessmentFailed).length;

const byCategory = {};
for (const r of results) {
  byCategory[r.category] ??= { n: 0, correct: 0 };
  byCategory[r.category].n++;
  if (r.correct) byCategory[r.category].correct++;
}

const summary = [
  `Abstained when it should:     ${tp}/${shouldAbstain.length} (${pct(tp, shouldAbstain.length)})`,
  `Abstained when it shouldn't:  ${fp}/${shouldAnswer.length} (${pct(fp, shouldAnswer.length)})`,
  `Overall correct:              ${results.filter((r) => r.correct).length}/${results.length} (${pct(results.filter((r) => r.correct).length, results.length)})`,
  `Assessment failures:          ${failed}`,
];
console.log("\n" + summary.join("\n"));

const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
const reportDir = path.join(root, "eval/reports");
fs.mkdirSync(reportDir, { recursive: true });
const md = [
  `# Abstention eval — ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC`,
  "",
  `Form: ${set.form} · ${results.length} cases (${shouldAbstain.length} should abstain, ${shouldAnswer.length} should answer)`,
  "",
  "| Metric | Result |",
  "| --- | --- |",
  `| Abstained when it should (recall) | ${tp}/${shouldAbstain.length} (${pct(tp, shouldAbstain.length)}) |`,
  `| Abstained when it shouldn't (false abstention) | ${fp}/${shouldAnswer.length} (${pct(fp, shouldAnswer.length)}) |`,
  `| Overall correct | ${results.filter((r) => r.correct).length}/${results.length} |`,
  `| Assessment failures (counted as cautious) | ${failed} |`,
  "",
  "## By category",
  "",
  "| Category | Correct |",
  "| --- | --- |",
  ...Object.entries(byCategory).map(([k, v]) => `| ${k} | ${v.correct}/${v.n} |`),
  "",
  "## Cases",
  "",
  "| | ID | Expected | Got | Reason | AI kind | Question words matched | Passages state answer | Question |",
  "| --- | --- | --- | --- | --- | --- | --- | --- | --- |",
  ...results.map(
    (r) =>
      `| ${r.correct ? "✓" : "✗"} | ${r.id} | ${r.expected} | ${r.abstained ? "abstain" : "answer"} | ${r.reason ?? ""} | ${r.kind ?? "failed"} | ${r.retrieval.bestTermsMatched}/${r.retrieval.questionTerms} | ${r.retrieval.passagesAnswer === undefined ? "" : r.retrieval.passagesAnswer ? "yes" : "no"} | ${r.question.replace(/\|/g, "\\|")} |`,
  ),
  "",
].join("\n");
const reportPath = path.join(reportDir, `abstention-${stamp}.md`);
fs.writeFileSync(reportPath, md);
console.log(`\nReport: ${path.relative(root, reportPath)}`);
