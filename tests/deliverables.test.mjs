// Content test: every deliverable in deliverables.json is actually possible.
// The skill exists, its orchestrator owns it, the phrase a user would say reaches it, the files it
// needs come from an earlier step, the files it makes are named in its SKILL.md, every reference
// point resolves to a real heading, every published source is already cited in the repo, and the
// worked example exists. The kit's role packs carry every skill a user needs to run it.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "./_util.mjs";
import { parentOf } from "../lib/system.mjs";
import { searchSkills } from "../lib/search.mjs";
import { loadSkills } from "../scripts/pack-benchmark.mjs";
import { packSkills } from "../scripts/install.mjs";
import { registry, card, lookup } from "../lib/deliverables.mjs";

const REQUIRED = ["profile-rebuild", "positioning", "pillars", "calendar", "posts", "dms"];
const EXTERNAL = new Set(["operator.json", "events.csv"]); // the user supplies these, no earlier step makes them

export function run() {
  const fails = [];
  const all = registry();
  const ids = all.map((d) => d.id);
  for (const id of REQUIRED) if (!ids.includes(id)) fails.push(`deliverables: missing the "${id}" deliverable`);
  if (new Set(ids).size !== ids.length) fails.push("deliverables: duplicate id");

  const skills = loadSkills();
  const parents = parentOf();
  const read = (p) => readFileSync(join(ROOT, p), "utf8");
  const repoText = [
    ...readdirSync(join(ROOT, "skills")).map((n) => join("skills", n, "SKILL.md")).filter((p) => existsSync(join(ROOT, p))),
    "KOKA.md",
  ].map(read).join("\n");

  const made = new Set();
  const launchSkills = new Set();
  for (const d of all) {
    const where = `deliverables: ${d.id}`;
    for (const k of ["title", "say", "skill", "example", "gate"]) if (!d[k]) fails.push(`${where} needs "${k}"`);
    const skillPath = `skills/${d.skill}/SKILL.md`;
    if (!existsSync(join(ROOT, skillPath))) { fails.push(`${where}: ${skillPath} is missing`); continue; }
    const body = read(skillPath);
    if (!parents.get(d.skill)) fails.push(`${where}: ${d.skill} has no orchestrator in system.json`);

    // The phrase a user would say must reach the skill (or its orchestrator) in the top 5.
    const ranked = searchSkills(skills, d.say).map((r) => r.name).slice(0, 5);
    const okNames = new Set([d.skill, parents.get(d.skill)].filter(Boolean));
    if (!ranked.some((n) => okNames.has(n))) fails.push(`${where}: "${d.say}" does not reach ${[...okNames].join(" or ")} in the top 5 (got ${ranked.join(", ")})`);

    // Inputs come from earlier outputs; outputs are named by the skill that makes them.
    for (const n of d.needs) if (!made.has(n) && !EXTERNAL.has(n)) fails.push(`${where}: needs ${n}, which no earlier deliverable makes`);
    for (const m of d.makes) { made.add(m); if (!body.includes(m)) fails.push(`${where}: ${skillPath} never names its output ${m}`); }
    for (const n of d.needs) if (!body.includes(n) && !EXTERNAL.has(n)) fails.push(`${where}: ${skillPath} never names its input ${n}`);
    if (d.kind !== "operate") launchSkills.add(d.skill);

    // Tools exist and the skill documents them.
    for (const t of d.tools || []) {
      if (!existsSync(join(ROOT, t))) fails.push(`${where}: tool ${t} is missing`);
      else if (!readFileSync(join(ROOT, t.replace(/\/scripts\/.*/, "/SKILL.md")), "utf8").includes(t.split("/").pop())) fails.push(`${where}: ${t} is not documented in its SKILL.md`);
    }

    // The worked example exists and has content.
    if (!existsSync(join(ROOT, d.example)) || read(d.example).trim().length < 80) fails.push(`${where}: example ${d.example} is missing or empty`);

    // Every reference point resolves to a real heading with text under it.
    if (!d.details?.length) fails.push(`${where}: needs at least one reference point`);
    const c = card(d, { maxChars: 4000 });
    for (const x of c.details) {
      if (!x.line) fails.push(`${where}: reference "${x.topic}" points at ## ${x.section} in skills/${x.skill}/SKILL.md, which does not exist`);
      else if (!x.text || x.text.length < 40) fails.push(`${where}: reference "${x.topic}" resolves to an almost empty section`);
    }

    // A published source must already be cited somewhere in the repo's skills. No new URLs here.
    for (const s of d.sources) if (!repoText.includes(s.url)) fails.push(`${where}: source ${s.url} is not cited in any skill or KOKA.md`);
  }

  // Both the whole path and every deliverable are in each role pack, so the activity is possible from any install.
  const packs = JSON.parse(read("packs.json"));
  for (const role of Object.keys(packs).filter((k) => !k.startsWith("_"))) {
    const have = new Set(packSkills(role));
    for (const s of [...launchSkills, "linkedin-launch", "operator", "connect-source", "operator-setup", "weekly-brief"]) {
      if (!have.has(s)) fails.push(`deliverables: the ${role} pack does not install ${s}`);
    }
  }

  // The Alex Rivera kit shows every numbered file.
  const kit = join(ROOT, "skills/linkedin-launch/examples/alex-rivera");
  for (const f of ["01-profile-snapshot", "02-positioning", "03-pillars", "04-profile-rebuild", "05-calendar", "06-posts-review", "07-dm-scripts"]) {
    if (!readdirSync(kit).some((n) => n.startsWith(f))) fails.push(`deliverables: the example kit lacks ${f}`);
  }

  // Lookup by id and by words.
  const byId = lookup("calendar");
  if (byId.card?.skill !== "content-calendar") fails.push("deliverables: lookup('calendar') did not return the calendar card");
  const byWords = lookup("write my DM scripts");
  if (byWords.card?.id !== "dms") fails.push(`deliverables: lookup by words returned ${byWords.card?.id}, expected dms`);
  if (lookup("").list?.length !== all.length) fails.push("deliverables: lookup() with no query must list every deliverable");
  return fails;
}
