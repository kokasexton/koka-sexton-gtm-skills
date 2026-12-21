#!/usr/bin/env node
/**
 * operator-config — validate the one file that tells the operator who you are,
 * where your data lives, how often to run, and what it may do on its own.
 *
 *   node operator-config.mjs operator.json            (prints problems, exit 1 on any error)
 *   node operator-config.mjs operator.json --json
 *
 * The hard stop: sending, posting, connecting, commenting and editing your profile
 * can never be set above "draft". The validator rejects a config that tries.
 *
 * Zero dependencies. Node 18+.
 */
import { readFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const LEVELS = ["observe", "draft", "queue", "act"];
export const HARD_STOP = ["send_message", "post", "connect", "comment", "edit_profile"];
export const ACTIONS = [...HARD_STOP, "log_touch", "update_tracker", "refresh_signals", "draft_brief"];
export const TIERS = ["URGENT", "HOT", "WARMING", "COLD"];
const IANA = (tz) => { try { new Intl.DateTimeFormat("en", { timeZone: tz }); return true; } catch { return false; } };

export const DEFAULTS = {
  cadence: { per_week: 4, tz: "UTC", brief_day: "Monday" },
  thresholds: { min_fit: 40, outreach_tiers: ["HOT", "URGENT"], repeat_guard_days: 14, stale_after_days: 14 },
  autonomy: { default: "draft", overrides: {} },
};

/** Merge defaults under the user's values. Pure. */
export function withDefaults(cfg = {}) {
  return {
    ...cfg,
    cadence: { ...DEFAULTS.cadence, ...(cfg.cadence || {}) },
    thresholds: { ...DEFAULTS.thresholds, ...(cfg.thresholds || {}) },
    autonomy: { default: cfg.autonomy?.default ?? DEFAULTS.autonomy.default, overrides: { ...(cfg.autonomy?.overrides || {}) } },
  };
}

/** The level an action runs at. Hard-stop actions are capped at "draft" no matter what. */
export function levelFor(cfg, action) {
  const c = withDefaults(cfg);
  const lvl = c.autonomy.overrides[action] ?? c.autonomy.default;
  if (HARD_STOP.includes(action) && LEVELS.indexOf(lvl) > LEVELS.indexOf("draft")) return "draft";
  return lvl;
}

export function validateOperator(cfg, { baseDir } = {}) {
  const errors = [], warnings = [];
  if (!cfg || typeof cfg !== "object" || Array.isArray(cfg)) return { ok: false, errors: ["operator file must be a JSON object"], warnings };
  if (cfg.version !== 1) errors.push('"version" must be 1');
  if (!String(cfg.owner || "").trim()) errors.push('"owner" is required (whose operator this is)');
  if (!String(cfg.position || "").trim()) warnings.push('"position" is empty: run skills/positioning-statement and paste the chosen sentence');
  if (!cfg.icp?.titles?.length) warnings.push('"icp.titles" is empty: signals cannot be judged for fit without it');
  const c = withDefaults(cfg);
  if (!IANA(c.cadence.tz)) errors.push(`"cadence.tz" is not a valid time zone: ${c.cadence.tz}`);
  if (!Number.isInteger(c.cadence.per_week) || c.cadence.per_week < 1 || c.cadence.per_week > 5) errors.push('"cadence.per_week" must be a whole number from 1 to 5');
  if (!["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].includes(c.cadence.brief_day)) errors.push('"cadence.brief_day" must be a weekday name');
  const t = c.thresholds;
  if (!(t.min_fit >= 0 && t.min_fit <= 100)) errors.push('"thresholds.min_fit" must be 0 to 100');
  for (const k of ["repeat_guard_days", "stale_after_days"]) if (!(Number.isInteger(t[k]) && t[k] >= 0)) errors.push(`"thresholds.${k}" must be a whole number of days, 0 or more`);
  if (!Array.isArray(t.outreach_tiers) || !t.outreach_tiers.length || t.outreach_tiers.some((x) => !TIERS.includes(x))) errors.push(`"thresholds.outreach_tiers" must list some of ${TIERS.join(", ")}`);
  else if (t.outreach_tiers.includes("COLD")) warnings.push('"COLD" in outreach_tiers means everyone is a target; signal-model treats COLD as track-only');
  if (!LEVELS.includes(c.autonomy.default)) errors.push(`"autonomy.default" must be one of ${LEVELS.join(", ")}`);
  for (const [a, lvl] of Object.entries(c.autonomy.overrides)) {
    if (!ACTIONS.includes(a)) errors.push(`autonomy override for unknown action "${a}" (known: ${ACTIONS.join(", ")})`);
    else if (!LEVELS.includes(lvl)) errors.push(`autonomy override for "${a}" must be one of ${LEVELS.join(", ")}`);
    else if (HARD_STOP.includes(a) && LEVELS.indexOf(lvl) > LEVELS.indexOf("draft")) errors.push(`"${a}" cannot be set above "draft": the operator never does this for you`);
  }
  if (LEVELS.indexOf(c.autonomy.default) > LEVELS.indexOf("draft")) warnings.push(`default level "${c.autonomy.default}" applies only to low-risk actions: ${HARD_STOP.join(", ")} stay at "draft"`);
  if (baseDir) {
    for (const k of ["pillars_file", "sources_file", "ledger_file", "posts_dir"]) {
      if (cfg[k] && !existsSync(resolve(baseDir, cfg[k]))) warnings.push(`"${k}" points at ${cfg[k]}, which does not exist yet`);
    }
  }
  return { ok: errors.length === 0, errors, warnings };
}

function cli(argv) {
  const file = argv[2];
  if (!file) { console.error("usage: operator-config.mjs operator.json [--json]"); process.exit(2); }
  let cfg;
  try { cfg = JSON.parse(readFileSync(file, "utf8")); } catch (e) { console.error(`cannot read ${file}: ${e.message}`); process.exit(2); }
  const r = validateOperator(cfg, { baseDir: dirname(resolve(file)) });
  if (argv.includes("--json")) console.log(JSON.stringify(r, null, 2));
  else {
    console.log(r.ok ? "operator file is valid." : "operator file has errors.");
    for (const e of r.errors) console.log(`- error: ${e}`);
    for (const w of r.warnings) console.log(`- note: ${w}`);
  }
  process.exit(r.ok ? 0 : 1);
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) cli(process.argv);
