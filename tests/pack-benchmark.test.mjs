// Per-role pack benchmark: every first prompt must route, via the shared search, to its skill (or orchestrator) in the top 5.
import { benchmarkPacks } from "../scripts/pack-benchmark.mjs";

export function run() {
  const fails = [];
  const res = benchmarkPacks(5);
  if (res.total < 9) fails.push(`pack-benchmark: only ${res.total} prompts scored`);
  for (const r of res.rows) if (!r.pass) fails.push(`pack-benchmark: [${r.pack}] "${r.say}" does not reach ${r.skill} in the top ${res.top} (got ${r.top.join(", ")})`);
  return fails;
}
