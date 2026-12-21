// follow-up worked example must follow the skill and the real cold-email linter:
// before is a guilt bump that fails on touch 2, after adds something new and passes.
import { readFileSync } from "node:fs";
import { lintEmail } from "../skills/cold-email/scripts/lint-email.mjs";

export function run() {
  const fails = [];
  const t = (n, c) => { if (!c) fails.push(n); };
  const base = new URL("../skills/", import.meta.url).pathname;
  const skill = readFileSync(`${base}follow-up/SKILL.md`, "utf8");
  const before = readFileSync(`${base}follow-up/examples/before.txt`, "utf8");
  const after = readFileSync(`${base}follow-up/examples/after.txt`, "utf8");
  const ids = (r, level) => r.findings.filter((f) => f.level === level).map((f) => f.id);

  const b = lintEmail(before, { touch: 2 });
  t("before fails the linter", ids(b, "fail").length >= 3);
  t("before fails on guilt", ids(b, "fail").includes("guilt"));
  t("before fails on the template opener", ids(b, "fail").includes("opener"));
  t("before fails on the fake-thread subject", ids(b, "fail").includes("subject"));
  t("before fails on slop", ids(b, "fail").includes("slop"));

  const a = lintEmail(after, { touch: 2 });
  t("after has no fails or warns", ids(a, "fail").length === 0 && ids(a, "warn").length === 0);
  t("after is shorter than before's first touch limit", a.stats.words < 90);
  t("after ties to what the prospect said", /You mentioned/.test(after));
  t("after has no calendar link", !/calendly|book a/i.test(after));

  t("skill has the quality check", /## Quality check/.test(skill) && /Does it add something new\?/.test(skill));
  t("skill points to the examples", /examples\/before\.txt/.test(skill) && /examples\/after\.txt/.test(skill));
  return fails;
}
