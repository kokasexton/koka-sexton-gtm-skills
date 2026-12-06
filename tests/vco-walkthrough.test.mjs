// Content test: docs/vco-pack.md quotes real signal-model output for both paths.
// If the example data or engine changes, the walkthrough must be updated, not left to drift.
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { ROOT } from "./_util.mjs";

const node = (args) => {
  try { return execFileSync(process.execPath, args, { cwd: ROOT, encoding: "utf8" }); }
  catch (e) { return String(e.stdout || ""); }
};

export function run() {
  const fails = [];
  const doc = readFileSync(join(ROOT, "docs/vco-pack.md"), "utf8");
  // Every table row quoted in the doc's code blocks must appear in the engine output.
  const rowsIn = (out, label) => {
    const quotedRows = doc.split("\n").filter((l) => /^\| \d \| .*\| (URGENT|HOT|WARMING|COLD|HOLD)\s*\|/.test(l));
    return quotedRows.filter((l) => {
      const name = l.split("|")[2].trim();
      return out.includes(`| ${name} |`);
    }).map((l) => {
      const cells = l.split("|").slice(2, 9).map((c) => c.trim());
      const eng = out.split("\n").find((e) => e.includes(`| ${cells[0]} |`));
      return { cells, eng, label };
    });
  };

  const founder = node(["skills/signal-model/scripts/signal-model.mjs", "skills/founder-shortlist/examples/events.csv", "--as-of", "2026-10-31"]);
  const seller = node(["skills/signal-model/scripts/signal-model.mjs", "skills/signal-model/examples/events.csv", "--as-of", "2026-10-31"]);

  for (const [label, out] of [["investor path", founder], ["seller path", seller]]) {
    const summary = out.split("\n").find((l) => /^\d+ people\./.test(l));
    if (!summary) { fails.push(`${label}: engine printed no summary line`); continue; }
    if (!doc.includes(summary)) fails.push(`docs/vco-pack.md does not quote "${summary}" (${label})`);
  }

  // Each quoted row: the engine row must carry the same name, company, tier, score and fit.
  let checked = 0;
  for (const [label, out] of [["investor path", founder], ["seller path", seller]]) {
    for (const { cells, eng } of rowsIn(out, label)) {
      checked++;
      const [name, company, tier, score, fit] = cells;
      const want = `| ${name} | ${company} | ${tier} | ${score} | ${fit} |`;
      if (!eng || !eng.includes(want)) fails.push(`${label}: doc row for ${name} no longer matches engine ("${want}")`);
    }
  }
  if (checked < 10) fails.push(`vco-pack.md: expected at least 10 quoted rows to check, found ${checked}`);

  for (const f of ["thesis-fit/examples/thesis-fit.md", "founder-shortlist/examples/shortlist.md", "committee-map/examples/northwind-map.md"]) {
    if (!existsSync(join(ROOT, "skills", f))) fails.push(`vco-pack.md links skills/${f}, which is missing`);
    if (!doc.includes(f)) fails.push(`vco-pack.md no longer links ${f}`);
  }
  return fails;
}
