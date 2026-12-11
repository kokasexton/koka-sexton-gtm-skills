// linkedin-engager-analytics worked example must match the warm-list engine's output,
// and the skill must carry its quality check.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

export function run() {
  const fails = [];
  const t = (n, c) => { if (!c) fails.push(n); };
  const base = new URL("../skills/", import.meta.url).pathname;
  const skill = readFileSync(`${base}linkedin-engager-analytics/SKILL.md`, "utf8");
  const ex = readFileSync(`${base}linkedin-engager-analytics/examples/report.md`, "utf8");
  const out = execFileSync("node", [`${base}warm-list/scripts/warm-list.mjs`, `${base}warm-list/examples/engagement.csv`, "--icp", `${base}warm-list/examples/icp.json`], { encoding: "utf8" });

  for (const [label, re] of [
    ["unique engagers", /\*\*(\d+)\*\* unique engagers/],
    ["Director+ share", /\*\*(\d+)%\*\* Director\+/],
    ["ICP fit share", /\*\*(\d+)%\*\* fit your ICP/],
    ["regulars", /\*\*(\d+)\*\* regulars/],
  ]) {
    const m = out.match(re);
    t(`engine reports ${label}`, !!m);
    if (m) t(`example matches engine ${label} (${m[1]})`, ex.includes(m[1]));
  }
  t("example quotes commenter vs non-commenter split", /commenters\s+\*\*100%\*\* vs non-commenters\s+\*\*33%\*\*/.test(out) && /100% vs 33%/.test(ex));
  t("example cluster matches engine", /\*\*Northwind Analytics\*\* — 3/.test(out) && /Northwind Analytics \(Dana Okafor, Raj Patel, Mia Chen\)/.test(ex));
  for (const n of ["Dana Okafor", "Omar Haddad", "Tom Becker"]) t(`${n} ranked P0 in engine`, new RegExp(`\\| P0 \\| ${n} `).test(out));
  t("example flags Tom as fractional", /FRACTIONAL/.test(out) && /Fractional flag/.test(ex));
  t("skill has quality check", /## Quality check/.test(skill) && /Own headline\?/.test(skill) && /True\?/.test(skill));
  t("skill points to the example", /examples\/report\.md/.test(skill));
  return fails;
}
