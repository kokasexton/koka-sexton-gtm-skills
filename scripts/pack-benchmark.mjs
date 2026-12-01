#!/usr/bin/env node
// Per-role pack benchmark: for every pack's first prompt, does the shared
// search rank the intended skill (or its orchestrator) near the top?
// Run: node scripts/pack-benchmark.mjs [--json] [--top N] [--paraphrases]   Exit 1 if any prompt misses the top N.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { ROOT, parentOf } from "../lib/system.mjs";
import { searchSkills } from "../lib/search.mjs";

export function loadSkills() {
  return readdirSync(join(ROOT, "skills")).filter((n) => existsSync(join(ROOT, "skills", n, "SKILL.md"))).sort().map((n) => {
    const body = readFileSync(join(ROOT, "skills", n, "SKILL.md"), "utf8");
    const d = body.match(/^description:\s*(.*)$/m);
    return { name: n, description: (d ? d[1] : "").replace(/^["']|["']$/g, ""), path: `skills/${n}/SKILL.md`, body };
  });
}

/** Rank of the intended skill or its orchestrator for each first prompt (1 = best, null = not found). */
export function benchmarkPacks(top = 5) {
  const packs = JSON.parse(readFileSync(join(ROOT, "packs.json"), "utf8"));
  const skills = loadSkills();
  const parents = parentOf();
  const rows = [];
  for (const [pack, def] of Object.entries(packs)) {
    if (pack.startsWith("_")) continue;
    for (const fp of def.first_prompts || []) {
      const ranked = searchSkills(skills, fp.say).map((r) => r.name);
      const ok = new Set([fp.skill, parents.get(fp.skill)].filter(Boolean));
      const i = ranked.findIndex((n) => ok.has(n));
      rows.push({ pack, say: fp.say, skill: fp.skill, rank: i < 0 ? null : i + 1, top: ranked.slice(0, 3), pass: i >= 0 && i < top });
    }
  }
  const hit = rows.filter((r) => r.pass).length;
  return { top, rows, hit, total: rows.length };
}

/** Same check on hand-written rewordings (tests/fixtures/pack-paraphrases.json): routing robustness, not memorised wording. */
export function benchmarkParaphrases(top = 5) {
  const para = JSON.parse(readFileSync(join(ROOT, "tests", "fixtures", "pack-paraphrases.json"), "utf8"));
  const skills = loadSkills();
  const parents = parentOf();
  const rows = [];
  for (const [pack, bySkill] of Object.entries(para)) {
    if (pack.startsWith("_")) continue;
    for (const [skill, prompts] of Object.entries(bySkill)) {
      for (const say of prompts) {
        const ranked = searchSkills(skills, say).map((r) => r.name);
        const ok = new Set([skill, parents.get(skill)].filter(Boolean));
        const i = ranked.findIndex((n) => ok.has(n));
        rows.push({ pack, say, skill, rank: i < 0 ? null : i + 1, top: ranked.slice(0, 3), pass: i >= 0 && i < top });
      }
    }
  }
  const hit = rows.filter((r) => r.pass).length;
  return { top, rows, hit, total: rows.length };
}

if (process.argv[1] && process.argv[1].endsWith("pack-benchmark.mjs")) {
  const ti = process.argv.indexOf("--top");
  const topN = ti > 0 ? Number(process.argv[ti + 1]) : 5;
  const res = process.argv.includes("--paraphrases") ? benchmarkParaphrases(topN) : benchmarkPacks(topN);
  if (process.argv.includes("--json")) console.log(JSON.stringify(res, null, 2));
  else {
    for (const r of res.rows) console.log(`${r.pass ? "ok  " : "MISS"} [${r.pack}] rank ${r.rank ?? "-"} want ${r.skill}  "${r.say}"${r.pass ? "" : "  got: " + r.top.join(", ")}`);
    console.log(`\n${res.hit}/${res.total} prompts route to the intended skill within the top ${res.top}.`);
  }
  process.exit(res.hit === res.total ? 0 : 1);
}
