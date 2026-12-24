// first-touch worked example must follow the skill and the real cold-email linter:
// before is a template email that fails touch 1, after is trigger-led and passes.
import { readFileSync } from "node:fs";
import { lintEmail } from "../skills/cold-email/scripts/lint-email.mjs";

export function run() {
  const fails = [];
  const t = (n, c) => { if (!c) fails.push(n); };
  const base = new URL("../skills/", import.meta.url).pathname;
  const skill = readFileSync(`${base}first-touch/SKILL.md`, "utf8");
  const before = readFileSync(`${base}first-touch/examples/before.txt`, "utf8");
  const after = readFileSync(`${base}first-touch/examples/after.txt`, "utf8");
  const ids = (r, level) => r.findings.filter((f) => f.level === level).map((f) => f.id);

  const b = lintEmail(before, { touch: 1 });
  t("before fails the linter", ids(b, "fail").length >= 4);
  for (const id of ["merge-field", "opener", "calendar", "slop"]) t(`before fails on ${id}`, ids(b, "fail").includes(id));

  const a = lintEmail(after, { touch: 1 });
  t("after has no fails or warns", ids(a, "fail").length === 0 && ids(a, "warn").length === 0);
  t("after is under 120 words", a.stats.words < 120);
  t("after has no calendar link or url", !/calendly|book a|https?:\/\//i.test(after));
  t("after names a trigger", /posted three SDR openings/.test(after));

  t("skill has the quality check", /## Quality check/.test(skill) && /one ask, small enough/i.test(skill));
  t("skill points to the examples", /examples\/before\.txt/.test(skill) && /examples\/after\.txt/.test(skill));
  return fails;
}
