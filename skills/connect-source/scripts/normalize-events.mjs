#!/usr/bin/env node
/**
 * normalize-events — turn any engagement export into the one event shape every
 * scoring skill reads, using a mapping the user confirmed once.
 *
 *   node normalize-events.mjs raw.csv --mapping sources.json --source NAME [--check] [--json]
 *   node normalize-events.mjs raw.csv --suggest            (propose a mapping from the header)
 *
 * Output (CSV on stdout): name,company,type,owner,date,title,fit,second_signal,profile_url
 * That is exactly what skills/signal-model reads. Rows it cannot trust are dropped and
 * counted, never guessed. The report goes to stderr, or into --json.
 *
 * Mapping file shape (see examples/sources.json):
 *   { "sources": { "<name>": {
 *       "columns": { "name": "Full Name", "type": "Reaction", ... },   canonical field -> your column
 *       "type_map": { "Insightful": "insight" },                       your value -> canonical type
 *       "date_format": "ISO" | "MDY" | "DMY",                          how dates are written
 *       "defaults": { "owner": "company", "type": "like", "fit": "" }  used when a column is absent or blank
 *   } } }
 *
 * Zero dependencies. Node 18+.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseCsv } from "../../warm-list/scripts/warm-list.mjs";

export const CANONICAL = ["name", "company", "type", "owner", "date", "title", "fit", "second_signal", "profile_url"];
export const REQUIRED = ["name", "type", "date"];
export const TYPES = ["like", "insight", "love", "celebrate", "support", "funny", "comment", "repost", "follow"];

// Words people use for each canonical field in a header. Lower-case, compared after trimming.
export const HEADER_ALIASES = {
  name: ["name", "full name", "person", "contact", "member", "engager", "first name + last name"],
  company: ["company", "company name", "organization", "organisation", "account", "employer"],
  type: ["type", "reaction", "reaction type", "action", "engagement", "engagement type", "event", "activity"],
  owner: ["owner", "post owner", "profile owner", "page", "on whose content", "target"],
  date: ["date", "reacted on", "engaged on", "timestamp", "time", "created", "created at", "when", "activity date"],
  title: ["title", "headline", "job title", "position", "role"],
  fit: ["fit", "fit score", "icp score", "icp fit", "score"],
  second_signal: ["second_signal", "second signal"],
  profile_url: ["profile_url", "profile url", "linkedin", "linkedin url", "profile", "url"],
};

// Common values for the event type. A user's own type_map wins over these.
export const TYPE_ALIASES = {
  like: "like", liked: "like", reaction: "like",
  insight: "insight", insightful: "insight",
  love: "love", celebrate: "celebrate", celebrated: "celebrate", support: "support", supported: "support", funny: "funny",
  comment: "comment", commented: "comment", reply: "comment", replied: "comment",
  repost: "repost", reposted: "repost", reshare: "repost", reshared: "repost", share: "repost", shared: "repost",
  follow: "follow", followed: "follow", follower: "follow", "new follower": "follow",
};

const norm = (s) => String(s ?? "").trim().toLowerCase();

/** The header row exactly as the user wrote it (quotes respected), so a mapping shows their real names. */
export function headersOf(text) {
  const out = [];
  let field = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') (field += '"'), i++;
      else if (c === '"') q = false;
      else field += c;
    } else if (c === '"') q = true;
    else if (c === ",") out.push(field.trim()), (field = "");
    else if (c === "\n" || c === "\r") break;
    else field += c;
  }
  out.push(field.trim());
  return out.filter((h, i, a) => h || i < a.length - 1);
}

/** Propose a mapping from the header. The user confirms it; nothing here is silent. */
export function suggestMapping(headers, rows = []) {
  const lower = headers.map(norm);
  const columns = {};
  for (const [field, names] of Object.entries(HEADER_ALIASES)) {
    const hit = lower.findIndex((h) => names.includes(h));
    if (hit >= 0) columns[field] = headers[hit];
  }
  const used = new Set(Object.values(columns));
  const unmapped_columns = headers.filter((h) => !used.has(h));
  const missing = REQUIRED.filter((f) => !columns[f]);
  const type_map = {};
  const unknown_types = [];
  if (columns.type) {
    const seen = [...new Set(rows.map((r) => String(r[norm(columns.type)] ?? "").trim()).filter(Boolean))];
    for (const v of seen) {
      const t = TYPE_ALIASES[norm(v)];
      if (t) type_map[v] = t; else unknown_types.push(v);
    }
  }
  const date_format = guessDateFormat(columns.date ? rows.map((r) => r[norm(columns.date)]) : []);
  return { columns, type_map, date_format: date_format.format, date_note: date_format.note, unmapped_columns, missing_required: missing, unknown_types };
}

/** ISO, MDY or DMY from the values themselves. Ambiguous means the user must say. */
export function guessDateFormat(values) {
  let iso = 0, mdy = 0, dmy = 0, ambiguous = 0;
  for (const v of values) {
    const s = String(v ?? "").trim();
    if (!s) continue;
    if (/^\d{4}[-/]\d{1,2}[-/]\d{1,2}/.test(s)) { iso++; continue; }
    const m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})/);
    if (!m) continue;
    const a = +m[1], b = +m[2];
    if (a > 12 && b <= 12) dmy++;
    else if (b > 12 && a <= 12) mdy++;
    else ambiguous++;
  }
  const lead = [["ISO", iso], ["MDY", mdy], ["DMY", dmy]].sort((x, y) => y[1] - x[1])[0];
  const mixed = [iso, mdy, dmy].filter(Boolean).length > 1;
  if (mixed) return { format: lead[0], note: `mixed date styles (${iso} year-first, ${mdy} month-first, ${dmy} day-first): ${lead[0]} chosen by count; rows in the other styles will be dropped, so fix the export` };
  if (iso && !ambiguous) return { format: "ISO", note: "all dates are year-first" };
  if (mdy) return { format: "MDY", note: ambiguous ? "some dates could be either order; month-first assumed from the rest" : "month-first" };
  if (dmy) return { format: "DMY", note: ambiguous ? "some dates could be either order; day-first assumed from the rest" : "day-first" };
  if (ambiguous) return { format: "MDY", note: "every date could be either order: CONFIRM month-first or day-first before you trust recency" };
  return { format: "ISO", note: "no readable dates: check the date column" };
}

/** Returns YYYY-MM-DD or null. Never invents a date. */
export function parseDate(value, format = "ISO") {
  const s = String(value ?? "").trim();
  if (!s) return null;
  let y, m, d;
  let mt = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (mt) { y = +mt[1]; m = +mt[2]; d = +mt[3]; }
  else if ((mt = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/))) {
    y = +mt[3];
    if (format === "DMY") { d = +mt[1]; m = +mt[2]; } else { m = +mt[1]; d = +mt[2]; }
  } else return null;
  if (m < 1 || m > 12 || d < 1 || d > 31) return null;
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  return dt.toISOString().slice(0, 10);
}

/** rows: parseCsv output (lower-cased header keys). spec: one entry of sources.json. */
export function normalizeEvents(rows, spec = {}) {
  const columns = spec.columns || {};
  const typeMap = Object.fromEntries(Object.entries(spec.type_map || {}).map(([k, v]) => [norm(k), norm(v)]));
  const defaults = spec.defaults || {};
  const fmt = spec.date_format || "ISO";
  const get = (row, field) => {
    const col = columns[field];
    const v = col ? String(row[norm(col)] ?? "").trim() : "";
    return v || String(defaults[field] ?? "").trim();
  };
  const events = [];
  const dropped = [];
  const typeCounts = {};
  let swapRisk = 0;
  rows.forEach((row, i) => {
    const line = i + 2; // header is line 1
    const name = get(row, "name");
    const rawType = get(row, "type");
    const type = typeMap[norm(rawType)] ?? (TYPES.includes(norm(rawType)) ? norm(rawType) : TYPE_ALIASES[norm(rawType)]);
    const rawDate = get(row, "date");
    const date = parseDate(rawDate, fmt);
    if (!name) return void dropped.push({ line, reason: "no name" });
    if (!rawType) return void dropped.push({ line, name, reason: "no event type" });
    if (!type) return void dropped.push({ line, name, reason: `unknown event type "${rawType}"` });
    if (!rawDate) return void dropped.push({ line, name, reason: "no date" });
    if (!date) return void dropped.push({ line, name, reason: `unreadable date "${rawDate}"` });
    if (/^\d{1,2}[-/.]\d{1,2}[-/.]\d{4}/.test(rawDate)) {
      const [a, b] = rawDate.split(/[-/.]/).map(Number);
      if (a <= 12 && b <= 12 && a !== b) swapRisk++;
    }
    const fitRaw = get(row, "fit");
    const fit = fitRaw === "" ? "" : Number.isFinite(+fitRaw) ? String(Math.max(0, Math.min(100, +fitRaw))) : "";
    typeCounts[type] = (typeCounts[type] || 0) + 1;
    events.push({
      name, company: get(row, "company"), type, owner: get(row, "owner") || "company", date,
      title: get(row, "title"), fit, second_signal: get(row, "second_signal"), profile_url: get(row, "profile_url"),
    });
  });
  const warnings = [];
  for (const f of REQUIRED) if (!columns[f] && !defaults[f]) warnings.push(`mapping has no column or default for "${f}": every row will be dropped`);
  if (swapRisk && fmt !== "ISO") warnings.push(`${swapRisk} date(s) read as ${fmt === "DMY" ? "day-first" : "month-first"} could also be the other order; confirm date_format`);
  if (events.length && !events.some((e) => e.fit !== "")) warnings.push("no fit values: the fit gate in signal-model cannot hold anyone back");
  const dates = events.map((e) => e.date).sort();
  return {
    events,
    report: {
      rows_in: rows.length, rows_out: events.length, dropped, type_counts: typeCounts,
      date_range: dates.length ? [dates[0], dates[dates.length - 1]] : null, warnings,
    },
  };
}

const q = (v) => (/[",\n]/.test(v) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
export function toCsv(events) {
  return [CANONICAL.join(","), ...events.map((e) => CANONICAL.map((c) => q(e[c] ?? "")).join(","))].join("\n") + "\n";
}

export function reportMarkdown(r) {
  const out = [`${r.rows_in} rows in, ${r.rows_out} events out, ${r.dropped.length} dropped.`];
  if (r.date_range) out.push(`Dates run ${r.date_range[0]} to ${r.date_range[1]}.`);
  out.push(`Types: ${Object.entries(r.type_counts).map(([k, v]) => `${k} ${v}`).join(", ") || "none"}.`);
  for (const d of r.dropped.slice(0, 20)) out.push(`- dropped line ${d.line}${d.name ? ` (${d.name})` : ""}: ${d.reason}`);
  if (r.dropped.length > 20) out.push(`- ...and ${r.dropped.length - 20} more`);
  for (const w of r.warnings) out.push(`- warning: ${w}`);
  return out.join("\n");
}

function cli(argv) {
  const args = argv.slice(2);
  const flag = (n) => args.includes(n);
  const val = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
  const file = args.find((a, i) => !a.startsWith("--") && !["--mapping", "--source"].includes(args[i - 1]));
  if (!file) { console.error("usage: normalize-events.mjs raw.csv (--suggest | --mapping sources.json --source NAME [--check] [--json])"); process.exit(2); }
  let text;
  try { text = readFileSync(file, "utf8"); } catch (e) { console.error(`cannot read ${file}: ${e.code === "ENOENT" ? "file not found" : e.message}`); process.exit(2); }
  const rows = parseCsv(text);
  if (!rows.length) { console.error("no rows found"); process.exit(2); }
  if (flag("--suggest")) {
    const headers = headersOf(text);
    const s = suggestMapping(headers, rows);
    console.log(JSON.stringify({ sources: { "my-source": { columns: s.columns, type_map: s.type_map, date_format: s.date_format, defaults: { owner: "company" } } }, _check: { date_note: s.date_note, missing_required: s.missing_required, unknown_types: s.unknown_types, unmapped_columns: s.unmapped_columns } }, null, 2));
    return;
  }
  const mapPath = val("--mapping"), name = val("--source");
  if (!mapPath || !name) { console.error("need --mapping sources.json and --source NAME (or --suggest)"); process.exit(2); }
  let map;
  try { map = JSON.parse(readFileSync(mapPath, "utf8")); } catch (e) { console.error(`cannot read the mapping ${mapPath}: ${e.code === "ENOENT" ? "file not found" : "not valid JSON (" + e.message + ")"}`); process.exit(2); }
  const spec = map.sources?.[name];
  if (!spec) { console.error(`source "${name}" is not in ${mapPath}. Known: ${Object.keys(map.sources || {}).join(", ") || "none"}`); process.exit(2); }
  const { events, report } = normalizeEvents(rows, spec);
  if (flag("--json")) { console.log(JSON.stringify({ events, report }, null, 2)); return; }
  if (flag("--check")) { console.log(reportMarkdown(report)); process.exit(report.rows_out ? 0 : 1); }
  process.stdout.write(toCsv(events));
  console.error(reportMarkdown(report));
  if (!events.length) process.exit(1);
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) cli(process.argv);
