#!/usr/bin/env node
/**
 * fit-score: fill the empty `fit` column of an events file from the ICP in the operator file.
 *
 *   node fit-score.mjs events.csv --operator operator.json [--json]
 *
 * A rule-based estimate from the person's headline, not a judgement. The rules:
 *   no usable headline            -> left blank (unknown is not zero)
 *   a disqualifier phrase         -> 0
 *   an ICP title phrase           -> 70
 *   a word from an ICP title      -> 40 (related, not the same)
 *   a headline that matches none  -> 10
 * It never overwrites a fit value that is already there. Output: events CSV on stdout,
 * a short report on stderr (or in --json). Zero dependencies.
 */
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseCsv } from "../../warm-list/scripts/warm-list.mjs";
import { toCsv, CANONICAL } from "./normalize-events.mjs";

export const RULES = [
  "no usable headline: left blank",
  "a disqualifier phrase in the headline: 0",
  "an ICP title phrase in the headline: 70",
  "a word from an ICP title in the headline: 40",
  "a headline that matches none: 10",
];
// Words that carry no function on their own.
const GENERIC = new Set(["head", "chief", "officer", "senior", "junior", "lead", "manager", "director", "vice", "president", "of", "and", "the", "for"]);

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const phrase = (p) => new RegExp(`(^|[^a-z0-9])${esc(p.toLowerCase().trim())}([^a-z0-9]|$)`);

export function usableTitle(title) {
  return (String(title ?? "").match(/[a-zA-Z]/g) || []).length >= 3 && !/^prs_/i.test(String(title).trim());
}

/** The fit for one headline, with the rule that gave it. fit is null when unknown. */
export function fitFor(title, icp = {}) {
  if (!usableTitle(title)) return { fit: null, why: "no usable headline" };
  const t = String(title).toLowerCase();
  for (const d of icp.disqualifiers || []) if (d && phrase(d).test(t)) return { fit: 0, why: `disqualifier "${d}"` };
  for (const p of icp.titles || []) if (p && phrase(p).test(t)) return { fit: 70, why: `ICP title "${p}"` };
  for (const p of icp.titles || []) {
    for (const w of p.toLowerCase().split(/[^a-z0-9]+/).filter((x) => x.length >= 4 && !GENERIC.has(x))) {
      if (phrase(w).test(t)) return { fit: 40, why: `related word "${w}" from "${p}"` };
    }
  }
  return { fit: 10, why: "no match with the ICP" };
}

/** Fill empty fit values. Returns the new events and a report. Existing values are kept. */
export function applyFit(events, icp) {
  const report = { rows: events.length, filled: 0, kept: 0, blank: 0, by_fit: {}, rules: RULES };
  if (!(icp?.titles?.length)) report.warning = "the operator file has no icp.titles: every headline would score 10";
  const out = events.map((e) => {
    if (e.fit !== "" && e.fit != null) { report.kept++; return e; }
    const r = fitFor(e.title, icp);
    if (r.fit === null) { report.blank++; return e; }
    report.filled++;
    report.by_fit[r.fit] = (report.by_fit[r.fit] || 0) + 1;
    return { ...e, fit: String(r.fit) };
  });
  return { events: out, report };
}

function cli(argv) {
  const args = argv.slice(2);
  const val = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
  const file = args.find((a, i) => !a.startsWith("--") && !["--operator"].includes(args[i - 1]));
  const opPath = val("--operator");
  if (!file || !opPath) { console.error("usage: fit-score.mjs events.csv --operator operator.json [--json]"); process.exit(2); }
  for (const f of [file, opPath]) if (!existsSync(f)) { console.error(`cannot read ${f}: file not found`); process.exit(2); }
  let op;
  try { op = JSON.parse(readFileSync(opPath, "utf8")); } catch (e) { console.error(`cannot read ${opPath}: not valid JSON`); process.exit(2); }
  const rows = parseCsv(readFileSync(file, "utf8"));
  if (rows.length && !["name", "type", "date"].every((k) => k in rows[0])) { console.error("the events file needs the columns name, type and date: run connect-source first"); process.exit(2); }
  const events = rows.map((r) => Object.fromEntries(CANONICAL.map((k) => [k, r[k] ?? ""])));
  const { events: out, report } = applyFit(events, op.icp);
  if (args.includes("--json")) { process.stdout.write(JSON.stringify({ events: out, report }, null, 2) + "\n"); return; }
  process.stdout.write(toCsv(out));
  console.error(`fit-score: ${report.filled} filled, ${report.kept} kept, ${report.blank} left blank (no usable headline).`);
  if (report.warning) console.error(`warning: ${report.warning}`);
  console.error(`rules: ${RULES.join("; ")}`);
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) cli(process.argv);
