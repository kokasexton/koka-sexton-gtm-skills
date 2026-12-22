#!/usr/bin/env node
/**
 * init-operator: write a starter operator file, an empty ledger and a pillars stub into the
 * user's own folder, from the answers to skills/operator-setup/questions.json.
 *
 *   node init-operator.mjs --out ~/my-operator                 # asks the questions in the terminal
 *   node init-operator.mjs --out ~/my-operator --answers a.json # no questions
 *   node init-operator.mjs --questions                         # print the questions as JSON
 *
 * It never writes inside this repository and never overwrites a file. Zero dependencies.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { validateOperator } from "./operator-config.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
export const REPO = resolve(HERE, "../../..");
export const QUESTIONS = JSON.parse(readFileSync(join(HERE, "..", "questions.json"), "utf8"));

const list = (s) => String(s ?? "").split(",").map((x) => x.trim()).filter(Boolean);

/** Answers (strings) to the operator object. Throws a plain message when a required answer is missing. */
export function buildOperator(answers = {}, { tz } = {}) {
  const a = { ...Object.fromEntries(QUESTIONS.questions.filter((q) => q.default).map((q) => [q.id, q.default])), ...answers };
  for (const q of QUESTIONS.questions) if (q.required && !String(a[q.id] ?? "").trim()) throw new Error(`missing answer: ${q.id} (${q.question})`);
  for (const q of QUESTIONS.questions.filter((x) => x.kind === "choice")) {
    if (!q.options.some((o) => o.value === String(a[q.id]))) throw new Error(`"${a[q.id]}" is not a choice for ${q.id}. Choose one of: ${q.options.map((o) => o.value).join(", ")}`);
  }
  const zone = tz || Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  const op = {
    version: 1,
    owner: String(a.owner).trim(),
    position: String(a.position).trim(),
    icp: { titles: list(a.icp_titles), disqualifiers: list(a.disqualifiers) },
    pillars_file: "pillars.json",
    ledger_file: "ledger.jsonl",
    posts_dir: "posts",
    cadence: { per_week: Number(a.per_week), tz: zone, brief_day: a.brief_day },
    thresholds: { min_fit: 40, outreach_tiers: ["HOT", "URGENT"], repeat_guard_days: 14, stale_after_days: 14 },
    autonomy: { default: a.autonomy },
  };
  const v = validateOperator(op, { baseDir: "." });
  if (!v.ok) throw new Error(`the answers make an invalid operator file: ${v.errors.join("; ")}`);
  return op;
}

export const PILLARS_STUB = { pillars: [{ name: "Replace with your first pillar", weight: 1, formats: ["text"], angles: ["Replace with a first angle"] }] };

/** The three files as text, so an agent without file access can show or write them. */
export function files(answers, opts) {
  return {
    "operator.json": JSON.stringify(buildOperator(answers, opts), null, 2) + "\n",
    "ledger.jsonl": "",
    "pillars.json": JSON.stringify(PILLARS_STUB, null, 2) + "\n",
  };
}

async function ask(rl, q) {
  if (q.kind === "choice") {
    console.log(`\n${q.question}`);
    q.options.forEach((o, i) => console.log(`  ${i + 1}. ${o.label}${o.description ? ` (${o.description})` : ""}${o.value === q.default ? "  [default]" : ""}`));
    for (;;) {
      const r = (await rl.question("Number: ")).trim();
      if (!r && q.default) return q.default;
      const o = q.options[Number(r) - 1];
      if (o) return o.value;
      console.log(`Type a number from 1 to ${q.options.length}.`);
    }
  }
  for (;;) {
    const r = (await rl.question(`\n${q.question}${q.example ? ` (for example: ${q.example})` : ""}\n> `)).trim();
    if (r || !q.required) return r;
    console.log("This answer is needed.");
  }
}

async function cli(argv) {
  const args = argv.slice(2);
  const val = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
  if (args.includes("--questions")) { process.stdout.write(JSON.stringify(QUESTIONS, null, 2) + "\n"); return; }
  const out = val("--out");
  if (!out) { console.error("usage: init-operator.mjs --out <your folder> [--answers answers.json]   (or --questions)"); process.exit(2); }
  const dir = resolve(out);
  const rel = relative(REPO, dir);
  if (rel === "" || (!rel.startsWith("..") && !rel.startsWith("/"))) { console.error(`${dir} is inside this repository. Choose a folder of your own, for example ~/my-operator.`); process.exit(2); }
  let answers = {};
  if (val("--answers")) {
    try { answers = JSON.parse(readFileSync(resolve(val("--answers")), "utf8")); } catch (e) { console.error(`cannot read the answers file: ${e.code === "ENOENT" ? "file not found" : "not valid JSON"}`); process.exit(2); }
  } else if (process.stdin.isTTY) {
    console.log(QUESTIONS.intro);
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    for (const q of QUESTIONS.questions) answers[q.id] = await ask(rl, q);
    rl.close();
  } else { console.error("no answers given and no terminal to ask in: pass --answers answers.json"); process.exit(2); }
  let f;
  try { f = files(answers); } catch (e) { console.error(e.message); process.exit(2); }
  const clash = Object.keys(f).filter((n) => existsSync(join(dir, n)));
  if (clash.length) { console.error(`these files already exist and are not overwritten: ${clash.join(", ")}`); process.exit(2); }
  mkdirSync(join(dir, "posts"), { recursive: true });
  for (const [n, text] of Object.entries(f)) writeFileSync(join(dir, n), text);
  console.log(`\nWrote ${Object.keys(f).join(", ")} in ${dir}`);
  console.log(`Next: ${QUESTIONS.after.data_source}`);
  console.log(QUESTIONS.fixed_rule);
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) cli(process.argv);
