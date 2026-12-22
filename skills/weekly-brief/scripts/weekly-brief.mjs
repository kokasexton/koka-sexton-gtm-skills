#!/usr/bin/env node
/**
 * weekly-brief — one page that tells you what to do this week, from your own data.
 *
 *   node weekly-brief.mjs operator.json --events events.csv [--as-of YYYY-MM-DD] [--json]
 *
 * Reads: the operator file, a canonical events CSV (see skills/connect-source), and, if the
 * operator file names them, the ledger, the pillars file and the posts folder. Paths in the
 * operator file are relative to that file. It never sends, posts, connects, comments or edits.
 * Every number comes from the files you gave it. Nothing is assumed about a missing file:
 * the brief says what it could not read.
 *
 * Zero dependencies. Node 18+.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseCsv } from "../../warm-list/scripts/warm-list.mjs";
import { scoreEvents } from "../../signal-model/scripts/signal-model.mjs";
import { validateOperator, withDefaults, levelFor, HARD_STOP } from "../../operator-setup/scripts/operator-config.mjs";
import { parseLedger, due, seen, current, CLOSED } from "../../operator-setup/scripts/ledger.mjs";
import { buildCalendar } from "../../content-calendar/scripts/content-calendar.mjs";
import { checkPosts } from "../../month-of-posts/scripts/batch-lint.mjs";

const dayNum = (s) => Date.parse(`${s}T00:00:00Z`) / 86400000;
const addDays = (s, n) => new Date((dayNum(s) + n) * 86400000).toISOString().slice(0, 10);

/** Pure. Everything the brief needs is passed in, so it can be tested without files. */
export function buildBrief({ operator, events: rawEvents = [], ledger = [], pillars = null, posts = null, asOf, missing = [] }) {
  let events = rawEvents;
  if (events.length && !["name", "type", "date"].every((k) => k in events[0])) {
    missing = [...missing, "events file does not have the columns name, type and date: run connect-source to convert your export first"];
    events = [];
  }
  const cfg = withDefaults(operator);
  const t = cfg.thresholds;
  const notes = [...missing];
  const weekEnd = addDays(asOf, 6);

  // 1. People: score, then apply the tier list, the fit hold and the repeat guard.
  const scored = events.length ? scoreEvents(events, { asOf, minFit: t.min_fit, companyPage: "company" }) : null;
  const act = [], held = [];
  const drafted = new Map(current(ledger).filter((e) => e.status === "drafted").map((e) => [e.person.toLowerCase(), e]));
  for (const p of scored?.people ?? []) {
    if (!t.outreach_tiers.includes(p.tier) && !p.held) continue;
    if (p.held && p.tier === "COLD") continue; // held and cold: nothing to explain
    if (p.held) { held.push({ name: p.name, company: p.company, why: `fit ${p.fit} is under ${t.min_fit}` }); continue; }
    const s = seen(ledger, p.name, t.repeat_guard_days, asOf);
    if (s.seen) { held.push({ name: p.name, company: p.company, why: `already touched ${s.age_days} day${s.age_days === 1 ? "" : "s"} ago (repeat guard is ${t.repeat_guard_days})` }); continue; }
    act.push({ name: p.name, company: p.company, tier: p.tier, score: p.score, strongest: p.strongest, last_signal: p.last_signal, age_days: p.age_days, play: p.play, draft_waiting: drafted.has(p.name.toLowerCase()) });
  }
  // Not ready to pitch but worth warming: capped for want of a second signal, or warming on their own.
  const capped = (scored?.people ?? []).filter((p) => !p.held && !t.outreach_tiers.includes(p.tier) && p.tier !== "COLD").map((p) => ({
    ...p,
    why: p.notes?.some((n) => /second signal/.test(n)) ? `${p.tier}, but no second signal yet. Engage with their content, do not pitch.` : `${p.tier}. Engage with their content, do not pitch.`,
  }));

  // 2. Follow-ups due
  const dueNow = due(ledger, asOf);

  // 3. Posts this week
  let week = [], calendarNote = null;
  if (pillars) {
    const cal = buildCalendar(pillars, {});
    week = cal.slots.filter((s) => s.local_date >= asOf && s.local_date <= weekEnd);
    if (!week.length) calendarNote = asOf > cal.to ? `the calendar ended on ${cal.to}: run skills/content-calendar for the next window` : asOf < cal.from ? `the calendar starts on ${cal.from}` : "no posts are scheduled this week";
  }
  const byDate = new Map();
  for (const r of posts?.rows ?? []) byDate.set(r.date, r);
  const weekPosts = week.map((s) => {
    const r = byDate.get(s.local_date);
    return { date: s.local_date, weekday: s.local_weekday, time: s.local_time, pillar: s.pillar, angle: s.angle, format: s.format, file: r?.file ?? null, status: !r ? "no draft yet" : r.ready ? "ready" : r.reasons.join("; ") };
  });

  // 4. Waiting on you
  const waiting = [];
  for (const e of drafted.values()) waiting.push({ kind: "message", what: `${e.action.replace(/_/g, " ")} to ${e.person}`, since: e.ts });
  for (const r of posts?.rows ?? []) {
    if (r.date < asOf || r.date > weekEnd) continue;
    if (!r.ready) waiting.push({ kind: "post", what: `${r.file}: ${r.reasons.join("; ")}`, since: r.date });
  }
  for (const p of weekPosts) if (!p.file) waiting.push({ kind: "post", what: `${p.date} (${p.pillar}): no draft yet`, since: p.date });

  // 5. Data check
  const dates = events.map((e) => e.date).sort();
  const newest = dates[dates.length - 1];
  const checks = [];
  if (!events.length) checks.push("no events were read: nothing was scored");
  else {
    const age = Math.round(dayNum(asOf) - dayNum(newest));
    if (age > t.stale_after_days) checks.push(`newest event is ${age} days old (stale after ${t.stale_after_days}): refresh the source before you trust this list`);
    if (!events.some((e) => e.fit !== "" && e.fit != null)) checks.push("no fit values: the fit hold cannot protect you");
  }
  if (ledger.length === 0) checks.push("the ledger is empty: the repeat guard has nothing to check against");
  checks.push(...notes);

  const levels = Object.fromEntries(["send_message", "post", "connect", "comment", "edit_profile", "log_touch", "refresh_signals"].map((a) => [a, levelFor(operator, a)]));
  return {
    owner: operator.owner, as_of: asOf, week_end: weekEnd,
    counts: scored?.counts ?? null,
    act, held, capped: capped.map((p) => ({ name: p.name, company: p.company, tier: p.tier, why: p.why })), due: dueNow,
    posts: weekPosts, calendar_note: calendarNote, waiting, checks, levels,
  };
}

const who = (p) => (p.company ? `${p.name}, ${p.company}` : p.name);

export function toMarkdown(b) {
  const o = [];
  o.push(`# Weekly brief: ${b.owner} · week of ${b.as_of}`);
  o.push(`Autonomy: send, post, connect, comment and profile edits stay at draft. **Nothing in this brief was sent, posted, connected, commented or edited.**`, "");
  if (b.counts) {
    const c = b.counts;
    const total = c.URGENT + c.HOT + c.WARMING + c.COLD + c.held;
    o.push(`Scored ${total} ${total === 1 ? "person" : "people"}: ${c.URGENT} urgent, ${c.HOT} hot, ${c.WARMING} warming, ${c.COLD} cold (cold people are not listed), ${c.held} held by fit.`, "");
  } else o.push("> **No people were scored. Do not read section 1 as a quiet week. See the data check at the end.**", "");
  o.push(`## 1. Act on these (${b.act.length})`);
  if (b.act.length) {
    o.push("| Person | Company | Tier | Score | Last signal | Move |", "|---|---|---|---|---|---|");
    for (const p of b.act) o.push(`| ${p.name} | ${p.company} | ${p.tier} | ${p.score} | ${p.last_signal} (${p.strongest}) | ${p.draft_waiting ? "Draft is waiting for you. " : ""}${p.play} |`);
  } else o.push("No one is in a target tier, clear of the fit hold and the repeat guard.");
  o.push("");
  if (b.held.length || b.capped.length) {
    o.push(`## 2. Held back (${b.held.length + b.capped.length})`);
    for (const h of b.held) o.push(`- ${who(h)}: ${h.why}`);
    for (const c of b.capped) o.push(`- ${who(c)}: ${c.why}`);
    o.push("");
  }
  o.push(`## 3. Follow-ups due (${b.due.length})`);
  if (b.due.length) { o.push("| Person | Action | Due | Days late | Note |", "|---|---|---|---|---|"); for (const d of b.due) o.push(`| ${d.person} | ${d.action.replace(/_/g, " ")} | ${d.due} | ${d.days_late} | ${d.note || ""} |`); }
  else o.push("Nothing is due.");
  o.push("");
  o.push(`## 4. Posts this week (${b.posts.length})`);
  if (b.posts.length) { o.push("| Date | Time | Pillar | Format | Angle | Draft |", "|---|---|---|---|---|---|"); for (const p of b.posts) o.push(`| ${p.weekday} ${p.date} | ${p.time} | ${p.pillar} | ${p.format} | ${p.angle} | ${p.status}${p.file ? ` (${p.file})` : ""} |`); }
  else o.push(b.calendar_note ? `No calendar slots: ${b.calendar_note}.` : "No calendar was given.");
  o.push("");
  o.push(`## 5. Waiting on you (${b.waiting.length})`);
  if (b.waiting.length) for (const w of b.waiting) o.push(`- [${w.kind}] ${w.what}`); else o.push("Nothing is waiting.");
  o.push("");
  o.push("## 6. Data check");
  if (b.checks.length) for (const c of b.checks) o.push(`- ${c}`); else o.push("- Sources look current.");
  return o.join("\n") + "\n";
}

function readText(path, label, missing) {
  if (!path) return null;
  if (!existsSync(path)) { missing.push(`${label} not found at ${path}`); return null; }
  return readFileSync(path, "utf8");
}

export function loadBrief(operatorPath, { eventsPath, asOf } = {}) {
  const base = dirname(resolve(operatorPath));
  const operator = JSON.parse(readFileSync(operatorPath, "utf8"));
  const v = validateOperator(operator, { baseDir: base });
  if (!v.ok) throw new Error(`operator file has errors: ${v.errors.join("; ")}`);
  const missing = [];
  const rel = (p) => (p ? resolve(base, p) : null);
  const evText = readText(eventsPath, "events file", missing);
  if (!eventsPath) missing.push("no events file was given (use --events events.csv)");
  const events = evText ? parseCsv(evText) : [];
  const ledText = readText(rel(operator.ledger_file), "ledger", missing);
  const { entries: ledger, bad } = parseLedger(ledText || "");
  if (bad.length) missing.push(`${bad.length} ledger line(s) were skipped as unreadable`);
  const plText = readText(rel(operator.pillars_file), "pillars file", missing);
  const pillars = plText ? JSON.parse(plText) : null;
  let posts = null;
  const dir = rel(operator.posts_dir);
  if (dir && existsSync(dir)) {
    const files = readdirSync(dir).filter((f) => f.endsWith(".md")).sort().map((f) => ({ file: f, text: readFileSync(resolve(dir, f), "utf8") }));
    posts = checkPosts(files);
  } else if (dir) missing.push(`posts folder not found at ${dir}`);
  const day = asOf || new Date().toISOString().slice(0, 10);
  return buildBrief({ operator, events, ledger, pillars, posts, asOf: day, missing });
}

function cli(argv) {
  const args = argv.slice(2);
  const val = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
  const file = args.find((a, i) => !a.startsWith("--") && !["--events", "--as-of"].includes(args[i - 1]));
  if (!file) { console.error("usage: weekly-brief.mjs operator.json --events events.csv [--as-of YYYY-MM-DD] [--json]"); process.exit(2); }
  try {
    const b = loadBrief(file, { eventsPath: val("--events") ? resolve(val("--events")) : null, asOf: val("--as-of") });
    process.stdout.write(args.includes("--json") ? JSON.stringify(b, null, 2) + "\n" : toMarkdown(b));
  } catch (e) { console.error(e.message); process.exit(2); }
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) cli(process.argv);
