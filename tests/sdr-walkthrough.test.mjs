// Content test: docs/sdr-pack.md quotes real engine output. If the example data or
// engine changes, the walkthrough must be updated, not left to drift.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { ROOT } from "./_util.mjs";
import { packSkills } from "../scripts/install.mjs";

const node = (args) => execFileSync(process.execPath, args, { cwd: ROOT, encoding: "utf8" });

export function run() {
  const fails = [];
  const doc = readFileSync(join(ROOT, "docs/sdr-pack.md"), "utf8");
  const need = (label, out, ...pieces) => { for (const p of pieces) if (!out.includes(p)) fails.push(`${label}: engine output lacks "${p}"`); };
  const quoted = (...pieces) => { for (const p of pieces) if (!doc.includes(p)) fails.push(`docs/sdr-pack.md does not quote "${p}"`); };

  const n = packSkills("sdr").length;
  quoted(`installed ${n} new`);

  const wl = node(["skills/warm-list/scripts/warm-list.mjs", "skills/warm-list/examples/engagement.csv", "--icp", "skills/warm-list/examples/icp.json"]);
  need("warm-list", wl, "**10** unique engagers", "**60%** Director+", "P0 **3** · P1 **4** · P2 **0** · P3 **3**", "Northwind Analytics", "Dana Okafor", "last 106d ago");
  quoted("10 unique engagers", "60% Director+", "P0 x3, P1 x4, P2 x0, P3 x3", "106 days");

  // Every person the walkthrough names, pinned row by row.
  const row = (name) => wl.split("\n").find((l) => l.startsWith("| P") && l.includes(`| ${name} |`)) || "";
  const rowHas = (name, ...pieces) => { const r = row(name); if (!r) fails.push(`warm-list: no ranked row for ${name}`); for (const p of pieces) if (!r.includes(p)) fails.push(`warm-list row ${name} lacks "${p}"`); };
  rowHas("Dana Okafor", "| P0 |", "2 comments (2 substantive)", "REGULAR", "ACCOUNT CLUSTER (Northwind Analytics)");
  rowHas("Raj Patel", "| P1 |", "ACCOUNT CLUSTER", "multi-thread");
  rowHas("Mia Chen", "| P1 |", "ACCOUNT CLUSTER", "multi-thread");
  rowHas("Grace Kim", "| P1 |", "c-suite", "last 106d ago", "one more genuine reply");
  rowHas("Tom Becker", "| P0 |", "FRACTIONAL");
  quoted("Dana Okafor (2 substantive comments, regular, inside the cluster)", "Raj Patel and Mia Chen are P1", "Grace Kim is a c-suite comment from 106 days ago", "flagged FRACTIONAL", "unclassified");
  const cls = (h) => JSON.parse(node(["skills/warm-list/scripts/warm-list.mjs", "--classify", h]));
  const ea = cls("Executive Assistant to the CEO at Bluepeak");
  if (ea.seniority !== "unclassified") fails.push(`classify: assistant to a CEO is "${ea.seniority}", walkthrough says unclassified`);
  const fc = cls("I help founders scale to $10M ARR | Fractional CMO | Ex-VP Sales");
  if (!fc.flags.includes("fractional")) fails.push("classify: fractional CMO lost its fractional flag");

  const rates = node(["skills/outbound-metrics/scripts/pipeline-math.mjs", "rates", "skills/outbound-metrics/examples/counts.json"]);
  need("rates", rates, "**0.4%**", "about **250** sends");
  const plan = node(["skills/outbound-metrics/scripts/pipeline-math.mjs", "plan", "skills/outbound-metrics/examples/plan.json"]);
  need("plan", plan, "| Sends | 7465 |", "**2489**", "**1224** fewer sends", "# Plan: 30 opportunities");
  quoted("7,465 sends", "2,489 people", "1,224 sends", "0.4%", "250 sends");

  for (const s of ["warm-list", "outbound-metrics", "first-touch", "follow-up", "dm-scripts", "re-engagement"]) if (!packSkills("sdr").includes(s)) fails.push(`sdr pack no longer includes ${s}, which the walkthrough names`);
  return fails;
}
