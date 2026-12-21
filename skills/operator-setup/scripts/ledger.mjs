#!/usr/bin/env node
/**
 * ledger — the operator's memory of what it drafted, what you approved, what you did
 * and what is due. One JSON object per line, append-only. It never rewrites a past line.
 *
 *   node ledger.mjs ledger.jsonl add --person "Dana Okafor" --action first_dm --status drafted [--due 2026-11-05] [--note "..."] [--company X] [--ref URL]
 *   node ledger.mjs ledger.jsonl due --as-of 2026-11-05
 *   node ledger.mjs ledger.jsonl summary [--as-of 2026-11-05]
 *   node ledger.mjs ledger.jsonl seen --person "Dana Okafor" --days 14 --as-of 2026-11-05
 *
 * Status words: drafted, approved, sent, waiting, replied, booked, declined, skipped, done.
 * The last line for a person and action is the current state. A line with a due date is a
 * commitment, and it stays open until a later line for the same person and action closes it
 * (replied, booked, declined, skipped, done).
 *
 * Zero dependencies. Node 18+.
 */
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const STATUSES = ["drafted", "approved", "sent", "waiting", "replied", "booked", "declined", "skipped", "done"];
export const CLOSED = ["replied", "booked", "declined", "skipped", "done"];
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const key = (e) => `${e.person.toLowerCase()}|${e.action}`;
const dayNum = (s) => Date.parse(`${s}T00:00:00Z`) / 86400000;

export function parseLedger(text) {
  const entries = [], bad = [];
  String(text || "").split(/\r?\n/).forEach((line, i) => {
    if (!line.trim()) return;
    try {
      const e = JSON.parse(line);
      const why = checkEntry(e);
      if (why) bad.push({ line: i + 1, reason: why }); else entries.push(e);
    } catch { bad.push({ line: i + 1, reason: "not valid JSON" }); }
  });
  return { entries, bad };
}

export function checkEntry(e) {
  if (!e || typeof e !== "object") return "not an object";
  if (!String(e.person || "").trim()) return "person is required";
  if (!String(e.action || "").trim()) return "action is required";
  if (!STATUSES.includes(e.status)) return `status must be one of ${STATUSES.join(", ")}`;
  if (!DATE.test(e.ts || "")) return "ts must be YYYY-MM-DD";
  if (e.due && !DATE.test(e.due)) return "due must be YYYY-MM-DD";
  return null;
}

/** Latest entry per person and action. Later lines win; ties go to the later line. */
export function current(entries) {
  const m = new Map();
  for (const e of entries) m.set(key(e), e);
  return [...m.values()];
}

/** Open commitments whose due date has arrived. */
export function due(entries, asOf) {
  return current(entries)
    .filter((e) => e.due && e.due <= asOf && !CLOSED.includes(e.status))
    .sort((a, b) => a.due.localeCompare(b.due) || a.person.localeCompare(b.person))
    .map((e) => ({ ...e, days_late: Math.round(dayNum(asOf) - dayNum(e.due)) }));
}

/** Was this person touched (by any action that reached them) within `days`? The repeat guard. */
export function seen(entries, person, days, asOf) {
  const p = String(person).toLowerCase();
  const touched = entries.filter((e) => e.person.toLowerCase() === p && ["sent", "waiting", "replied", "booked"].includes(e.status));
  const last = touched.map((e) => e.ts).sort().pop();
  if (!last) return { seen: false };
  const age = Math.round(dayNum(asOf) - dayNum(last));
  return { seen: age >= 0 && age <= days, last, age_days: age };
}

export function summary(entries, asOf) {
  const cur = current(entries);
  const by = {};
  for (const e of cur) by[e.status] = (by[e.status] || 0) + 1;
  return { entries: entries.length, open_threads: cur.filter((e) => !CLOSED.includes(e.status)).length, by_status: by, due_now: asOf ? due(entries, asOf).length : undefined };
}

export function addEntry(path, e) {
  const entry = { ts: e.ts, person: String(e.person || "").trim(), action: String(e.action || "").trim(), status: e.status };
  for (const k of ["company", "due", "note", "ref"]) if (e[k]) entry[k] = String(e[k]);
  const why = checkEntry(entry);
  if (why) throw new Error(why);
  appendFileSync(path, JSON.stringify(entry) + "\n");
  return entry;
}

function cli(argv) {
  const [, , file, cmd, ...rest] = argv;
  if (!file || !cmd) { console.error("usage: ledger.mjs ledger.jsonl add|due|summary|seen [options]"); process.exit(2); }
  const val = (n) => { const i = rest.indexOf(n); return i >= 0 ? rest[i + 1] : undefined; };
  const asOf = val("--as-of") || new Date().toISOString().slice(0, 10);
  if (cmd === "add") {
    try {
      const e = addEntry(file, { ts: val("--ts") || asOf, person: val("--person"), action: val("--action"), status: val("--status"), company: val("--company"), due: val("--due"), note: val("--note"), ref: val("--ref") });
      console.log(JSON.stringify(e));
    } catch (err) { console.error(err.message); process.exit(2); }
    return;
  }
  const { entries, bad } = parseLedger(existsSync(file) ? readFileSync(file, "utf8") : "");
  for (const b of bad) console.error(`ledger line ${b.line} skipped: ${b.reason}`);
  if (cmd === "due") console.log(JSON.stringify(due(entries, asOf), null, 2));
  else if (cmd === "summary") console.log(JSON.stringify(summary(entries, asOf), null, 2));
  else if (cmd === "seen") console.log(JSON.stringify(seen(entries, val("--person") || "", Number(val("--days") || 14), asOf)));
  else { console.error(`unknown command ${cmd}`); process.exit(2); }
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) cli(process.argv);
