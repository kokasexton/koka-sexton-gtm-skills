#!/usr/bin/env node
/**
 * session-brief: two or three lines for the start of an agent session, so the agent can offer help
 * without being asked. Built for a Claude Code SessionStart hook (what it prints is added to the
 * session as context). It never fails a session: any problem prints one short line, the exit code is 0,
 * and it prints nothing when no operator file is set.
 *
 *   node session-brief.mjs [--operator operator.json] [--events events.csv]
 *   env: KOKA_OPERATOR, KOKA_EVENTS
 */
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadBrief } from "./weekly-brief.mjs";

/** The lines to print for a brief. Pure, so it can be tested. */
export function sessionLines(b) {
  const lines = [];
  const bits = [];
  if (b.counts === null) bits.push("no people were scored (the events file is missing, empty or not converted)");
  else bits.push(`${b.act.length} to act on`);
  bits.push(`${b.due.length} follow-up${b.due.length === 1 ? "" : "s"} due`);
  const unready = b.posts.filter((p) => p.status !== "ready").length;
  bits.push(`${b.posts.length} post${b.posts.length === 1 ? "" : "s"} this week${unready ? `, ${unready} not ready` : ""}`);
  lines.push(`Koka operator for ${b.owner}, ${b.as_of}: ${bits.join("; ")}.`);
  if (b.act.length) lines.push(`Act on: ${b.act.slice(0, 3).map((p) => `${p.name} (${p.tier})`).join(", ")}${b.act.length > 3 ? ` and ${b.act.length - 3} more` : ""}.`);
  if (b.due.length) lines.push(`Due: ${b.due.slice(0, 3).map((d) => `${d.person} (${d.days_late} day${d.days_late === 1 ? "" : "s"} late)`).join(", ")}.`);
  const stale = b.checks.find((c) => /stale|no events|columns/.test(c));
  if (stale) lines.push(`Data check: ${stale}.`);
  lines.push("Offer to run the full weekly brief. Draft only: do not send, post, connect, comment or edit for the user.");
  return lines;
}

function main(argv) {
  const args = argv.slice(2);
  const val = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
  const op = val("--operator") || process.env.KOKA_OPERATOR;
  if (!op) return; // not set up: say nothing
  try {
    if (!existsSync(resolve(op))) { console.log(`Koka operator: no operator file at ${op}. Offer to set one up (the set_up_my_operator prompt).`); return; }
    const ev = val("--events") || process.env.KOKA_EVENTS;
    const b = loadBrief(resolve(op), { eventsPath: ev ? resolve(ev) : null });
    console.log(sessionLines(b).join("\n"));
  } catch (e) {
    console.log(`Koka operator: could not build the brief (${String(e.message).split("\n")[0]}). Run: node scripts/doctor.mjs --operator ${op}`);
  }
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main(process.argv);
