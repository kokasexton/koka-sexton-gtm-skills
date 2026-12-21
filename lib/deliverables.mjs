/**
 * Deliverable lookup: from "what the user asked for" to the skill, the files it needs and
 * makes, and the exact skill sections that hold the details, with their text.
 * The registry is deliverables.json at the repo root. tests/deliverables.test.mjs checks it.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, parentOf } from "./system.mjs";
import { tokenize } from "./search.mjs";

export const registry = () => JSON.parse(readFileSync(join(ROOT, "deliverables.json"), "utf8")).deliverables;

/** The text under `## <section>` in a skill file, up to the next `## `. */
export function sectionOf(skill, section, { maxChars = 1200 } = {}) {
  const path = `skills/${skill}/SKILL.md`;
  const abs = join(ROOT, path);
  if (!existsSync(abs)) return { path, line: null, text: null };
  const lines = readFileSync(abs, "utf8").split("\n");
  const start = lines.findIndex((l) => l.trim() === `## ${section}`);
  if (start < 0) return { path, line: null, text: null };
  let end = lines.findIndex((l, i) => i > start && /^## /.test(l));
  if (end < 0) end = lines.length;
  let text = lines.slice(start + 1, end).join("\n").trim();
  if (text.length > maxChars) text = text.slice(0, maxChars).replace(/\s+\S*$/, "") + " …";
  return { path, line: start + 1, text };
}

export function card(d, opts = {}) {
  return {
    id: d.id, title: d.title, kind: d.kind, say: d.say,
    skill: d.skill, skill_path: `skills/${d.skill}/SKILL.md`, orchestrator: parentOf().get(d.skill) || null,
    needs: d.needs, makes: d.makes, tools: d.tools || [], example: d.example, gate: d.gate,
    details: d.details.map((x) => ({ ...x, ...sectionOf(x.skill, x.section, opts) })),
    sources: d.sources,
  };
}

/** `query` is an id, or plain words. Returns the best card plus the other candidates' ids. */
export function lookup(query, opts = {}) {
  const all = registry();
  const q = String(query || "").trim();
  if (!q) return { list: all.map(({ id, title, kind }) => ({ id, title, kind })) };
  const byId = all.find((d) => d.id === q.toLowerCase());
  if (byId) return { card: card(byId, opts), others: [] };
  const qt = new Set(tokenize(q));
  const ranked = all
    .map((d) => ({ d, score: tokenize(`${d.id} ${d.title} ${d.say} ${d.skill}`).filter((t) => qt.has(t)).length }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);
  if (!ranked.length) return { list: all.map(({ id, title, kind }) => ({ id, title, kind })), note: `nothing matched "${q}"` };
  return { card: card(ranked[0].d, opts), others: ranked.slice(1, 4).map((x) => x.d.id) };
}
