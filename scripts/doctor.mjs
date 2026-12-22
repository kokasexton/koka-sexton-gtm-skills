#!/usr/bin/env node
/**
 * doctor — check that the install works, and say how to fix what doesn't.
 *
 *   node scripts/doctor.mjs                  # look in the usual places
 *   node scripts/doctor.mjs --target <dir>   # check one skills folder
 *   node scripts/doctor.mjs --json           # machine-readable
 *
 * Checks: Node version, this checkout, an installed skills folder (user-level
 * ~/.claude/skills, project-level ./.claude/skills, or --target), the MCP server
 * answering tools/list, and whether a client config points at a server that exists.
 * Exits 1 on any FAIL. WARN means "works, but you may have meant something else".
 * Zero dependencies. Node 18+.
 */
import { existsSync, readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { ROOT, skillNames } from "../lib/system.mjs";
import { inspectInstall, install, updatePlan } from "./install.mjs";
import { CLIENTS, SERVER_KEY, SERVER_PATH, clientConfigPath, isMain } from "../lib/onboarding.mjs";
import { validateOperator } from "../skills/operator-setup/scripts/operator-config.mjs";
import { parseLedger } from "../skills/operator-setup/scripts/ledger.mjs";
import { parseCsv } from "../skills/warm-list/scripts/warm-list.mjs";

/** Start the MCP server, ask for its tools, return their names (or an error). */
export function probeMcp(serverPath = SERVER_PATH, timeout = 8000) {
  const input = [
    { jsonrpc: "2.0", id: 1, method: "initialize", params: {} },
    { jsonrpc: "2.0", id: 2, method: "tools/list" },
    { jsonrpc: "2.0", id: 3, method: "prompts/list" },
  ].map((m) => JSON.stringify(m)).join("\n") + "\n";
  const r = spawnSync(process.execPath, [serverPath], { input, encoding: "utf8", timeout });
  if (r.error) return { ok: false, error: r.error.code === "ETIMEDOUT" ? "timed out" : r.error.message };
  const replies = new Map();
  for (const line of (r.stdout || "").split("\n")) {
    if (!line.trim()) continue;
    try {
      const d = JSON.parse(line);
      replies.set(d.id, d);
    } catch {
      return { ok: false, error: "server wrote non-JSON to stdout (this breaks MCP clients)" };
    }
  }
  const tools = replies.get(2)?.result?.tools;
  if (!Array.isArray(tools)) return { ok: false, error: (r.stderr || "no tools/list reply").trim().split("\n")[0] };
  return { ok: true, tools: tools.map((t) => t.name), server: replies.get(1)?.result?.serverInfo, prompts: (replies.get(3)?.result?.prompts || []).map((p) => p.name), instructions: Boolean(replies.get(1)?.result?.instructions) };
}

const read = (f) => {
  try {
    return JSON.parse(readFileSync(f, "utf8"));
  } catch {
    return null;
  }
};

export function doctor({ target = null, home = homedir(), cwd = process.cwd(), platform = process.platform, env = process.env, probe = true } = {}) {
  const checks = [];
  const add = (id, status, message, fix = null, extra = {}) => checks.push({ id, status, message, ...(fix ? { fix } : {}), ...extra });

  const major = Number(process.versions.node.split(".")[0]);
  if (major >= 18) add("node", "pass", `Node ${process.versions.node}`);
  else add("node", "fail", `Node ${process.versions.node} is too old (need 18 or newer)`, "Install Node 18+ from nodejs.org, then re-run.");

  const have = ["skills", "system.json", "KOKA.md", "KOKA-FIRST.md", "packs.json", "mcp/server.mjs"].filter((p) => !existsSync(join(ROOT, p)));
  if (have.length) add("checkout", "fail", `this checkout is missing: ${have.join(", ")}`, "Re-clone the repo; the folder looks incomplete.");
  else add("checkout", "pass", `${skillNames().length} skills in ${ROOT}`);

  // Installed skills: an explicit target, else both usual locations.
  const places = target
    ? [resolve(target)]
    : [join(cwd, ".claude", "skills"), join(home, ".claude", "skills")];
  const found = places.filter((d) => existsSync(join(d, "koka", "SKILL.md")));
  if (!found.length) {
    add(
      "skills",
      target ? "fail" : "warn",
      target ? `no koka skill in ${places[0]}` : `no installed skills found in ${places.join(" or ")}`,
      "Run: node scripts/setup.mjs   (or: node scripts/install.mjs). Skip this if you use the Claude Code plugin or only the MCP server.",
    );
  } else {
    for (const d of found) {
      const missing = ["KOKA.md", "KOKA-FIRST.md"].filter((f) => !existsSync(join(d, "koka", f)));
      const man = read(join(d, ".koka-manifest.json"));
      const n = man?.skills ? Object.keys(man.skills).length : skillNames().filter((s) => existsSync(join(d, s, "SKILL.md"))).length;
      if (missing.length) add("skills", "fail", `${d}: koka is missing ${missing.join(", ")}`, `Re-run: node scripts/install.mjs --target ${d} --force`);
      else add("skills", "pass", `${n} skill(s) installed in ${d}`);
      const ins = inspectInstall(d);
      if (ins.managed) {
        const label = ins.pack === "full" ? "the full library" : ins.pack === "custom" ? "a custom set" : `the ${ins.pack} pack`;
        const packFlag = ins.pack && !["full", "custom"].includes(ins.pack) ? ` --pack ${ins.pack}` : "";
        const upd = `Run: node scripts/install.mjs --target ${d}${packFlag}   (updates untouched skills)`;
        if (ins.missing.length) add("install-pack", "fail", `${d} holds ${label}, but ${ins.missing.join(", ")} ${ins.missing.length > 1 ? "are" : "is"} gone`, upd, { target: d });
        else if (ins.stale.length) add("install-pack", "warn", `${d} holds ${label}; ${ins.stale.length} skill(s) are behind this checkout: ${ins.stale.join(", ")}`, upd, { target: d });
        else add("install-pack", "pass", `${d} holds ${label}, up to date${ins.edited.length ? ` (${ins.edited.length} edited locally, left alone: ${ins.edited.join(", ")})` : ""}`);
      }
    }
  }

  // The MCP server itself.
  let tools = null;
  if (probe && existsSync(SERVER_PATH)) {
    const p = probeMcp();
    if (p.ok) {
      tools = p.tools;
      add("mcp-server", "pass", `MCP server answers, ${p.tools.length} tools (${p.server?.name || "koka-gtm"})`);
      if (p.prompts.length && p.instructions) add("mcp-prompts", "pass", `MCP server offers ${p.prompts.length} ready-made prompts and tells the agent when to use its tools`);
      else add("mcp-prompts", "warn", "MCP server sends no prompts or no usage instructions, so an agent will not start work on its own", "Update this checkout: git pull");
    } else add("mcp-server", "fail", `MCP server did not answer: ${p.error}`, "Run `node mcp/server.mjs` by hand to see the error. Node 18+ is required.");
  }

  // Client configs that mention the server.
  const configs = [];
  for (const c of CLIENTS) {
    const f = clientConfigPath(c, { home, cwd, platform, env });
    if (!existsSync(f)) continue;
    const entry = read(f)?.mcpServers?.[SERVER_KEY];
    if (entry) configs.push({ client: c, file: f, entry });
  }
  if (!configs.length) {
    add("mcp-config", "warn", "no MCP client config mentions koka-gtm", "Run: node scripts/setup.mjs --client claude-code   (also: claude-desktop, cursor). Skip if you only use skill files or the plugin.");
  }
  for (const { client, file, entry } of configs) {
    const path = entry.args?.find((a) => typeof a === "string" && a.endsWith("server.mjs"));
    if (!path) add("mcp-config", "fail", `${client} (${file}): entry has no server.mjs path`, "Re-run: node scripts/setup.mjs --client " + client);
    else if (!existsSync(path)) add("mcp-config", "fail", `${client} (${file}) points at ${path}, which does not exist`, "The repo moved. Re-run: node scripts/setup.mjs --client " + client);
    else if (resolve(path) !== SERVER_PATH) add("mcp-config", "warn", `${client} (${file}) uses a different checkout: ${path}`, "Fine if intended. To use this one: node scripts/setup.mjs --client " + client);
    else add("mcp-config", "pass", `${client} config points at this checkout`);
  }
  return { ok: !checks.some((c) => c.status === "fail"), checks, tools };
}


/**
 * Check an operator setup: the operator file, the files it names, the events file and the ledger.
 * Each problem says the fix. `asOf` is a YYYY-MM-DD day (default today).
 */
export function operatorChecks({ operatorPath, eventsPath = null, asOf = new Date().toISOString().slice(0, 10) }) {
  const checks = [];
  const add = (id, status, message, fix = null) => checks.push({ id, status, message, ...(fix ? { fix } : {}) });
  if (!operatorPath || !existsSync(operatorPath)) {
    add("operator-file", "fail", `no operator file at ${operatorPath || "(none given)"}`, "Run: node skills/operator-setup/scripts/init-operator.mjs --out ~/my-operator");
    return checks;
  }
  let op;
  try { op = JSON.parse(readFileSync(operatorPath, "utf8")); } catch { add("operator-file", "fail", `${operatorPath} is not valid JSON`, "Fix the file by hand, or write a new one with init-operator.mjs."); return checks; }
  const base = resolve(operatorPath, "..");
  const v = validateOperator(op, { baseDir: base });
  if (!v.ok) for (const e of v.errors) add("operator-file", "fail", `operator file: ${e}`, "Edit operator.json. Sending, posting, connecting, commenting and profile edits can stay at draft only.");
  else add("operator-file", "pass", `operator file is valid (${op.owner})`);
  for (const [key, label] of [["pillars_file", "pillars file"], ["ledger_file", "ledger"], ["posts_dir", "posts folder"]]) {
    if (op[key] && !existsSync(resolve(base, op[key]))) add(`operator-${key}`, "warn", `${label} not found at ${resolve(base, op[key])}`, key === "ledger_file" ? "Create an empty file with that name." : "Run the launch kit step that makes it, or fix the path in operator.json.");
  }
  if (op.ledger_file && existsSync(resolve(base, op.ledger_file))) {
    const { bad } = parseLedger(readFileSync(resolve(base, op.ledger_file), "utf8"));
    if (bad.length) add("operator-ledger", "warn", `${bad.length} ledger line(s) cannot be read and are skipped (line ${bad.map((b) => b.line).join(", ")})`, "Open ledger.jsonl and fix or remove those lines. Do not edit the other lines.");
  }
  if (!eventsPath) { add("events", "warn", "no events file given, so nothing can be scored", "Run again with --events events.csv. To make one: node skills/connect-source/scripts/normalize-events.mjs export.csv --suggest"); return checks; }
  if (!existsSync(eventsPath)) { add("events", "fail", `events file not found at ${eventsPath}`, "Check the path."); return checks; }
  const rows = parseCsv(readFileSync(eventsPath, "utf8"));
  if (!rows.length) { add("events", "fail", "the events file has no rows", "Export again, or run connect-source with --check to see why rows were dropped."); return checks; }
  const miss = ["name", "type", "date"].filter((k) => !(k in rows[0]));
  if (miss.length) { add("events", "fail", `the events file has no ${miss.join(", ")} column. It was not converted.`, "Run: node skills/connect-source/scripts/normalize-events.mjs export.csv --suggest"); return checks; }
  add("events", "pass", `${rows.length} event(s) read`);
  const newest = rows.map((r) => r.date).filter(Boolean).sort().pop();
  const days = newest ? Math.round((Date.parse(asOf) - Date.parse(newest)) / 86400000) : null;
  const limit = op.thresholds?.stale_after_days ?? 14;
  if (days === null) add("events-fresh", "warn", "no event has a date", "Check the date column in your mapping.");
  else if (days > limit) add("events-fresh", "warn", `the newest event is ${days} days old (stale after ${limit})`, "Export again before you trust the list.");
  else add("events-fresh", "pass", `newest event is ${days} day(s) old`);
  if (!rows.some((r) => r.fit !== "" && r.fit != null)) add("events-fit", "warn", "no event has a fit value, so the fit hold cannot protect you", "Run: node skills/connect-source/scripts/fit-score.mjs events.csv --operator operator.json > scored.csv");
  return checks;
}

const ICON = { pass: "PASS", warn: "WARN", fail: "FAIL" };

export function format(result) {
  const lines = result.checks.map((c) => `${ICON[c.status]}  ${c.message}${c.fix ? `\n      fix: ${c.fix}` : ""}`);
  const fails = result.checks.filter((c) => c.status === "fail").length;
  const warns = result.checks.filter((c) => c.status === "warn").length;
  lines.push("", fails ? `${fails} problem(s) to fix.` : warns ? `Working. ${warns} thing(s) to check if they apply to you.` : "All good.");
  return lines.join("\n");
}

/**
 * Apply the update doctor prints, for each found install that is behind.
 * `confirm(plan)` must return true, or nothing is written (no --yes = ask).
 * Edited skills are left alone, same as install.mjs. Returns what happened.
 */
export function fixInstalls(result, { confirm, log = console.log } = {}) {
  const done = [];
  for (const c of result.checks.filter((x) => x.id === "install-pack" && x.status !== "pass" && x.target)) {
    const ins = inspectInstall(c.target);
    const plan = updatePlan(ins);
    if (!plan.fixable) { done.push({ target: c.target, applied: false, reason: "nothing to apply" }); continue; }
    if (!confirm || !confirm({ target: c.target, ...plan })) { done.push({ target: c.target, applied: false, reason: "not confirmed" }); continue; }
    install({ target: c.target, pack: plan.pack, log });
    done.push({ target: c.target, applied: true, after: inspectInstall(c.target) });
  }
  return done;
}

async function main(argv) {
  const args = argv.slice(2);
  const target = args.includes("--target") ? args[args.indexOf("--target") + 1] : null;
  if (args.includes("--help")) {
    console.log("usage: node scripts/doctor.mjs [--target <skills dir>] [--json] [--fix [--yes]]\n       node scripts/doctor.mjs --operator operator.json [--events events.csv] [--as-of YYYY-MM-DD] [--json]\n  --fix       apply the printed update to any install that is behind (asks first; --yes skips the question)\n  --operator  check an operator setup: the file, the files it names, the events and the ledger");
    return;
  }
  const val = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);
  if (val("--operator")) {
    const checks = operatorChecks({ operatorPath: resolve(val("--operator")), eventsPath: val("--events") ? resolve(val("--events")) : null, asOf: val("--as-of") });
    const r = { ok: !checks.some((c) => c.status === "fail"), checks };
    console.log(args.includes("--json") ? JSON.stringify(r, null, 2) : format(r));
    process.exit(r.ok ? 0 : 1);
  }
  let result = doctor({ target });
  if (args.includes("--fix") && !args.includes("--json")) {
    console.log(format(result));
    const behind = result.checks.filter((x) => x.id === "install-pack" && x.status !== "pass");
    if (behind.length) {
      let confirm = () => args.includes("--yes");
      if (!args.includes("--yes")) {
        if (!process.stdin.isTTY) console.log("\n--fix needs a terminal to ask, or --yes. Nothing changed.");
        else {
          const { createInterface } = await import("node:readline/promises");
          const rl = createInterface({ input: process.stdin, output: process.stdout });
          const answers = new Map();
          for (const b of behind) answers.set(b.target, /^y/i.test(await rl.question(`\nApply: ${b.fix.replace(/^Run: /, "").replace(/\s+\(.*$/, "")} ? [y/N] `)));
          rl.close();
          confirm = (p) => answers.get(p.target) === true;
        }
      }
      for (const r of fixInstalls(result, { confirm })) console.log(r.applied ? `updated ${r.target}` : `${r.target}: ${r.reason}`);
      result = doctor({ target });
      console.log("\nAfter:\n" + format(result));
    }
    process.exit(result.ok ? 0 : 1);
  }
  console.log(args.includes("--json") ? JSON.stringify(result, null, 2) : format(result));
  process.exit(result.ok ? 0 : 1);
}

if (isMain(import.meta.url)) main(process.argv);
