#!/usr/bin/env node
/**
 * Look up a deliverable and print where its details live.
 *   node scripts/deliverable.mjs                   (list all)
 *   node scripts/deliverable.mjs calendar          (by id)
 *   node scripts/deliverable.mjs "dm scripts"      (by words)
 *   node scripts/deliverable.mjs posts --json
 */
import { fileURLToPath } from "node:url";
import { lookup } from "../lib/deliverables.mjs";

export function format(r) {
  if (r.list) return [r.note || "Deliverables:", ...r.list.map((d) => `- ${d.id} (${d.kind}): ${d.title}`)].join("\n");
  const c = r.card;
  const o = [`# ${c.title}`, `id: ${c.id} · kind: ${c.kind}`, `Say: "${c.say}"`, `Skill: ${c.skill_path}${c.orchestrator ? ` (under ${c.orchestrator})` : ""}`,
    `Needs: ${c.needs.join(", ") || "nothing"}`, `Makes: ${c.makes.join(", ")}`];
  if (c.tools.length) o.push(`Tools: ${c.tools.join(", ")}`);
  o.push(`Example: ${c.example}`, `Gate: ${c.gate}`, "", "Where the details live:");
  for (const d of c.details) o.push(`- ${d.topic}: ${d.path}:${d.line ?? "?"}  ## ${d.section}`);
  if (c.sources.length) { o.push("", "Sources:"); for (const s of c.sources) o.push(`- ${s.title}: ${s.url}`); }
  if (r.others?.length) o.push("", `Also close: ${r.others.join(", ")}`);
  return o.join("\n");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = process.argv.slice(2);
  const r = lookup(args.filter((a) => !a.startsWith("--")).join(" "));
  console.log(args.includes("--json") ? JSON.stringify(r, null, 2) : format(r));
}
