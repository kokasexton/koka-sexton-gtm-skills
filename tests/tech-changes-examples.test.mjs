// tech-changes worked example must match the real multi-signal scorer.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

export function run() {
  const fails = [];
  const t = (n, c) => { if (!c) fails.push(n); };
  const base = new URL("../skills/", import.meta.url).pathname;
  const skill = readFileSync(`${base}tech-changes/SKILL.md`, "utf8");
  const out = execFileSync("node", [`${base}multi-signal/scripts/signal-score.mjs`, `${base}tech-changes/examples/tech-signals.csv`, "--as-of", "2026-10-31"], { encoding: "utf8" });
  const row = (a) => out.split("\n").find((l) => l.includes(`| ${a} |`)) || "";
  const cell = (a, i) => (row(a).split("|")[i] || "").trim();
  t("Harbor is WARM UP timing 33", cell("Harbor Freight Co", 1) === "WARM UP" && cell("Harbor Freight Co", 4) === "33");
  t("Alder is WATCH timing 19", cell("Alder Logistics", 1) === "WATCH" && cell("Alder Logistics", 4) === "19");
  t("Pine is WATCH timing 3", cell("Pine Analytics", 1) === "WATCH" && cell("Pine Analytics", 4) === "3");
  t("Mossgrove is IGNORE", cell("Mossgrove Labs", 1) === "IGNORE");
  t("skill has quality check", /## Quality check/.test(skill));
  t("skill quotes the timings", /timing 33/.test(skill) && /timing 19/.test(skill) && /timing 3\./.test(skill));
  t("skill points to the example", /examples\/tech-signals\.csv/.test(skill));
  return fails;
}
