// Content test: every "Try saying" phrase in docs/skills-guide.md must route, via the shared
// search, to a skill named in the same row (or that skill's orchestrator) in the top 5.
// Also: every skill linked from the guide must exist. A guide phrase that routes nowhere is a broken promise.
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { ROOT, parentOf } from "../lib/system.mjs";
import { searchSkills } from "../lib/search.mjs";
import { loadSkills } from "../scripts/pack-benchmark.mjs";

export function run() {
  const fails = [];
  const doc = readFileSync(join(ROOT, "docs/skills-guide.md"), "utf8");
  const skills = loadSkills();
  const parents = parentOf();
  let scored = 0;
  for (const line of doc.split("\n")) {
    if (!line.startsWith("|")) continue;
    const names = [...line.matchAll(/\]\(\.\.\/skills\/([a-z0-9-]+)\/SKILL\.md\)/g)].map((m) => m[1]);
    for (const n of names) if (!existsSync(join(ROOT, "skills", n, "SKILL.md"))) fails.push(`skills-guide: links missing skill ${n}`);
    const say = line.match(/"([^"]+)"\s*\|?\s*$/);
    if (!names.length || !say) continue;
    scored++;
    const phrase = say[1];
    const ranked = searchSkills(skills, phrase.replace(/\[|\]/g, "")).map((r) => r.name).slice(0, 5);
    const ok = new Set(names.flatMap((n) => [n, parents.get(n)]).filter(Boolean));
    if (!ranked.some((n) => ok.has(n))) fails.push(`skills-guide: "${phrase}" does not reach ${names.join("/")} in the top 5 (got ${ranked.join(", ")})`);
  }
  if (scored < 20) fails.push(`skills-guide: only ${scored} phrases scored`);
  return fails;
}
