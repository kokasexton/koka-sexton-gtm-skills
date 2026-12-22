/**
 * MCP tool bridge — exposes the zero-dependency skill tools (lint, clean,
 * score, plan) to MCP clients. Inputs are plain strings/objects (no file
 * paths), so a client can pass a draft or CSV straight in.
 */
import { lintPost } from "../skills/content-evaluation/scripts/lint-post.mjs";
import { lintEmail } from "../skills/cold-email/scripts/lint-email.mjs";
import { citationCheck } from "../skills/citation-check/scripts/citation-check.mjs";
import { ratesFromCounts, plan } from "../skills/outbound-metrics/scripts/pipeline-math.mjs";
import { cleanList, parseCsv as parseListCsv, toMarkdown as listMd } from "../skills/list-building/scripts/list-clean.mjs";
import { scoreSignals, parseCsv as parseSigCsv } from "../skills/multi-signal/scripts/signal-score.mjs";
import { buildWarmList, parseCsv as parseWarmCsv } from "../skills/warm-list/scripts/warm-list.mjs";
import { scorePanel, parseCsv as parsePanelCsv } from "../skills/prompt-panel/scripts/panel-score.mjs";
import { scoreEvents as scoreSignalModel } from "../skills/signal-model/scripts/signal-model.mjs";
import { buildCalendar, toMarkdown as calendarMd } from "../skills/content-calendar/scripts/content-calendar.mjs";
import { checkPosts, toMarkdown as batchMd } from "../skills/month-of-posts/scripts/batch-lint.mjs";
import { normalizeEvents, suggestMapping, headersOf, toCsv as eventsCsv, reportMarkdown as eventsReportMd } from "../skills/connect-source/scripts/normalize-events.mjs";
import { buildBrief, toMarkdown as briefMd } from "../skills/weekly-brief/scripts/weekly-brief.mjs";
import { validateOperator } from "../skills/operator-setup/scripts/operator-config.mjs";
import { parseLedger } from "../skills/operator-setup/scripts/ledger.mjs";
import { applyFit, RULES as FIT_RULES } from "../skills/connect-source/scripts/fit-score.mjs";
import { QUESTIONS, files as operatorFiles } from "../skills/operator-setup/scripts/init-operator.mjs";
import { lookup as lookupDeliverable } from "./deliverables.mjs";
import { buildRoutine, toMarkdown as routineMd } from "../skills/social-selling-routine/scripts/social-selling-routine.mjs";

const str = (d) => ({ type: "string", description: d });
const need = (args, k) => {
  if (typeof args[k] !== "string" || !args[k].trim()) throw new Error(`'${k}' is required (non-empty string)`);
  return args[k];
};
const obj = (args, k) => {
  const v = args[k];
  if (v && typeof v === "object") return v;
  if (typeof v === "string") { try { return JSON.parse(v); } catch { /* fall through */ } }
  throw new Error(`'${k}' must be a JSON object`);
};

export const TOOL_DEFS = [
  { name: "lint_post", description: "Lint a LinkedIn draft against the Algorithm Report + KOKA.md voice rules. Verdict: SHIP / SHIP WITH EDITS / BLOCK, with a cited source per finding.",
    inputSchema: { type: "object", properties: { text: str("the draft"), format: str("image | document | text | video | link") }, required: ["text"] },
    run: (a) => lintPost(need(a, "text"), { format: a.format }) },
  { name: "lint_email", description: "Lint a cold email for template tells (first line may be 'Subject: ...'). touch=2|3 applies follow-up rules.",
    inputSchema: { type: "object", properties: { text: str("the email"), touch: { type: "integer" } }, required: ["text"] },
    run: (a) => lintEmail(need(a, "text"), { touch: a.touch || 1 }) },
  { name: "citation_check", description: "Structural readiness check for a page (markdown or HTML) you want answer engines to cite. Advisory heuristic, not a citation predictor.",
    inputSchema: { type: "object", properties: { page: str("page markdown or HTML") }, required: ["page"] },
    run: (a) => citationCheck(need(a, "page"), "") },
  { name: "pipeline_rates", description: "Outbound counts -> your own conversion rates. No default benchmarks.",
    inputSchema: { type: "object", properties: { counts: { type: "object", description: "{sent,bounced,replied,positive,meetings_booked,meetings_held,opportunities,won?}" } }, required: ["counts"] },
    run: (a) => ratesFromCounts(obj(a, "counts")) },
  { name: "pipeline_plan", description: "Target + your rates -> activity, reps, and the most sensitive rates.",
    inputSchema: { type: "object", properties: { plan: { type: "object", description: "{target,rates,touches_per_person?,capacity?}" } }, required: ["plan"] },
    run: (a) => plan(obj(a, "plan")) },
  { name: "clean_list", description: "Normalise, flag, and de-duplicate a contact CSV (does not verify mailboxes).",
    inputSchema: { type: "object", properties: { csv: str("CSV text with header row") }, required: ["csv"] },
    run: (a) => cleanList(parseListCsv(need(a, "csv"))) },
  { name: "score_signals", description: "Stack account-level buying signals (CSV: account,signal,date,detail,fit,domain) into ACT NOW / WARM UP / WATCH / IGNORE.",
    inputSchema: { type: "object", properties: { csv: str("signals CSV"), as_of: str("YYYY-MM-DD"), weights: { type: "object" } }, required: ["csv"] },
    run: (a) => scoreSignals(parseSigCsv(need(a, "csv")), { asOf: a.as_of, weights: a.weights }) },
  { name: "warm_list", description: "Turn a post-engagement CSV into a ranked P0-P3 warm list with clusters and a read of the room.",
    inputSchema: { type: "object", properties: { csv: str("engagement CSV"), icp: { type: "object" }, as_of: str("YYYY-MM-DD") }, required: ["csv"] },
    run: (a) => buildWarmList(parseWarmCsv(need(a, "csv")), a.icp || {}, { asOf: a.as_of }) },
  { name: "panel_score", description: "Score a prompt-panel log: mention/citation rate by engine and buying stage, share of voice, gaps.",
    inputSchema: { type: "object", properties: { csv: str("panel CSV"), brand: str("your brand name") }, required: ["csv", "brand"] },
    run: (a) => scorePanel(parsePanelCsv(need(a, "csv")), need(a, "brand")) },
  { name: "social_selling_routine", description: "Run the daily social-selling routine: pool profile views, your posts' engagers (24h), company-page engagers, and new followers (CSV: name,headline,source,type,date,...; source=profile_view|own_post|company_page|follower), ICP-filter it, and return one ranked digest of who to connect with, comment on, and DM, with drafts. Draft-only; never sends.",
    inputSchema: { type: "object", properties: { csv: str("routine pool CSV"), icp: { type: "object" }, as_of: str("YYYY-MM-DD") }, required: ["csv"] },
    run: (a) => { const d = buildRoutine(parseWarmCsv(need(a, "csv")), a.icp || {}, { asOf: a.as_of }); return { ...d, markdown: routineMd(d) }; } },
  { name: "signal_model", description: "Score people by compound social signal (CSV: name,company,type,owner,date + optional title,fit,second_signal,profile_url; type=like|insight|love|celebrate|support|funny|comment|repost|follow). Returns COLD/WARMING/HOT/URGENT tiers with a score breakdown, gated on a second signal and on fit (0-100). Draft-only; never sends.",
    inputSchema: { type: "object", properties: { csv: str("events CSV"), as_of: str("YYYY-MM-DD"), min_fit: { type: "number", description: "fit gate, default 40" }, company_page: str("owner value that means the company page, default 'company'") }, required: ["csv"] },
    run: (a) => scoreSignalModel(parseWarmCsv(need(a, "csv")), { asOf: a.as_of, minFit: a.min_fit, companyPage: a.company_page }) },
  { name: "content_calendar", description: "Pillars JSON -> a 30-day posting calendar on real dates at local times: pillars rotated by weight (never the same pillar twice in a row), formats rotated, no link posts, no Fridays. 1 to 5 posts a week; more is an error. Draft-only; schedules nothing.",
    inputSchema: { type: "object", properties: { pillars: { type: "object", description: "{ pillars:[{name,weight,formats,angles}], start, per_week, tz }" }, start: str("YYYY-MM-DD"), per_week: { type: "number" }, tz: str("IANA time zone") }, required: ["pillars"] },
    run: (a) => { const cal = buildCalendar(obj(a, "pillars"), { start: a.start, perWeek: a.per_week, tz: a.tz }); return { ...cal, markdown: calendarMd(cal) }; } },
  { name: "batch_lint", description: "Lint a month of post drafts at once. posts = [{file, text}] where text has frontmatter (date, pillar, format, status: draft|approved). A post is READY only if approved, not BLOCK, and has no [[FILL: ...]] placeholder. Never edits anything.",
    inputSchema: { type: "object", properties: { posts: { type: "array", items: { type: "object", properties: { file: str("file name"), text: str("post with frontmatter") }, required: ["file", "text"] } } }, required: ["posts"] },
    run: (a) => { if (!Array.isArray(a.posts) || !a.posts.length) throw new Error("'posts' must be a non-empty array of {file, text}"); const r = checkPosts(a.posts.map((p) => ({ file: String(p.file), text: String(p.text) }))); return { ...r, markdown: batchMd(r) }; } },
  { name: "normalize_events", description: "Convert any engagement export (CSV) into the one event shape the scoring skills read. Pass mapping (one source's mapping: {columns, type_map, date_format, defaults}) to convert, or suggest=true to propose a mapping from the header. Reports every dropped row and why. Never guesses a date or an event type.",
    inputSchema: { type: "object", properties: { csv: str("raw export"), mapping: { type: "object" }, suggest: { type: "boolean" } }, required: ["csv"] },
    run: (a) => {
      const rows = parseWarmCsv(need(a, "csv"));
      if (a.suggest) return suggestMapping(headersOf(a.csv), rows);
      const { events, report } = normalizeEvents(rows, obj(a, "mapping"));
      return { events, report, csv: eventsCsv(events), markdown: eventsReportMd(report) };
    } },
  { name: "weekly_brief", description: "The weekly operator brief from your own data: who to act on (scored, gated on fit and a second signal, checked against a repeat guard), who is held back and why, follow-ups due, this week's posts and their status, what is waiting on you, and a data check. Inputs: operator (object), events_csv (the one event shape), optional ledger (JSONL text), pillars (object), posts ([{file,text}]), as_of. Draft-only; never sends, posts, connects, comments or edits.",
    inputSchema: { type: "object", properties: { operator: { type: "object" }, events_csv: str("events in the one event shape"), ledger: str("JSONL ledger text"), pillars: { type: "object" }, posts: { type: "array", items: { type: "object" } }, as_of: str("YYYY-MM-DD") }, required: ["operator", "events_csv"] },
    run: (a) => {
      const operator = obj(a, "operator");
      const v = validateOperator(operator);
      if (!v.ok) throw new Error(`operator file has errors: ${v.errors.join("; ")}`);
      const missing = [];
      const { entries, bad } = parseLedger(typeof a.ledger === "string" ? a.ledger : "");
      if (bad.length) missing.push(`${bad.length} ledger line(s) were skipped as unreadable`);
      const posts = Array.isArray(a.posts) && a.posts.length ? checkPosts(a.posts.map((p) => ({ file: String(p.file), text: String(p.text) }))) : null;
      const b = buildBrief({ operator, events: parseWarmCsv(need(a, "events_csv")), ledger: entries, pillars: a.pillars ? obj(a, "pillars") : null, posts, asOf: a.as_of || new Date().toISOString().slice(0, 10), missing });
      return { ...b, markdown: briefMd(b) };
    } },
  { name: "fit_score", description: "Fill the empty fit column of an events file from the ICP titles and disqualifiers in your operator file. A rule-based estimate from the headline: ICP title 70, related word 40, no match 10, disqualifier 0, no usable headline left blank. Never overwrites a fit value that is there. Returns the events, a report and the rules.",
    inputSchema: { type: "object", properties: { events_csv: str("events in the one event shape"), icp: { type: "object", description: "{titles: [...], disqualifiers: [...]}" } }, required: ["events_csv", "icp"] },
    run: (a) => {
      const rows = parseWarmCsv(need(a, "events_csv"));
      if (rows.length && !["name", "type", "date"].every((k) => k in rows[0])) throw new Error("the events need the columns name, type and date: run normalize_events first");
      const events = rows.map((r) => Object.fromEntries(["name", "company", "type", "owner", "date", "title", "fit", "second_signal", "profile_url"].map((k) => [k, r[k] ?? ""])));
      const { events: out, report } = applyFit(events, obj(a, "icp"));
      return { events: out, report, csv: eventsCsv(out), rules: FIT_RULES };
    } },
  { name: "validate_operator", description: "Check an operator file. Returns ok, the errors in plain words and any notes. Sending, posting, connecting, commenting and profile edits cannot be set above draft.",
    inputSchema: { type: "object", properties: { operator: { type: "object" } }, required: ["operator"] },
    run: (a) => validateOperator(obj(a, "operator")) },
  { name: "init_operator", description: "Set up an operator. Call it with no answers to get the questions (ask them with a question tool so the user can click, or as a numbered list). Call it again with answers to get operator.json, an empty ledger.jsonl and a pillars.json stub as text. It writes no files; the agent or user saves them.",
    inputSchema: { type: "object", properties: { answers: { type: "object", description: "answers keyed by question id" }, timezone: str("IANA zone, default the server's") } },
    run: (a) => {
      if (!a.answers || !Object.keys(a.answers).length) return { questions: QUESTIONS.questions, intro: QUESTIONS.intro, fixed_rule: QUESTIONS.fixed_rule, after: QUESTIONS.after };
      return { files: operatorFiles(a.answers, { tz: a.timezone }), fixed_rule: QUESTIONS.fixed_rule, after: QUESTIONS.after };
    } },
  { name: "deliverable", description: "Look up a launch-kit or operator deliverable by id or plain words (profile-read, profile-rebuild, positioning, pillars, calendar, posts, dms, weekly-brief). Returns the skill, the files it needs and makes, the exact skill sections that hold the details (with their text and line numbers), and the published sources. Call with no query to list them.",
    inputSchema: { type: "object", properties: { query: str("id or words, e.g. 'calendar' or 'write my DM scripts'"), max_chars: { type: "number", description: "cap per section, default 1200" } } },
    run: (a) => lookupDeliverable(a.query || "", { maxChars: a.max_chars }) },
];

export const SKILL_TOOLS = TOOL_DEFS.map(({ name, description, inputSchema }) => ({ name, description, inputSchema }));

/** Returns the tool result, or { error } — never throws. */
export function runSkillTool(name, args = {}) {
  const t = TOOL_DEFS.find((x) => x.name === name);
  if (!t) return null;
  try { return t.run(args || {}); } catch (e) { return { error: `${name}: ${e.message}` }; }
}
