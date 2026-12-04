// Per-role pack benchmark: every first prompt must route, via the shared search, to its skill (or orchestrator) in the top 5.
import { benchmarkPacks, benchmarkParaphrases } from "../scripts/pack-benchmark.mjs";

export function run() {
  const fails = [];
  const res = benchmarkPacks(5);
  if (res.total < 9) fails.push(`pack-benchmark: only ${res.total} prompts scored`);
  for (const r of res.rows) if (!r.pass) fails.push(`pack-benchmark: [${r.pack}] "${r.say}" does not reach ${r.skill} in the top ${res.top} (got ${r.top.join(", ")})`);
  // Paraphrase robustness: a floor, not perfection. Raise it as search improves; never lower it to ship.
  const para = benchmarkParaphrases(5);
  if (para.total < 75) fails.push(`pack-benchmark: only ${para.total} paraphrases scored`);
  const floor = Math.ceil(para.total * 0.95);
  if (para.hit < floor) fails.push(`pack-benchmark: paraphrases ${para.hit}/${para.total} routed, floor ${floor}`);
  return fails;
}
