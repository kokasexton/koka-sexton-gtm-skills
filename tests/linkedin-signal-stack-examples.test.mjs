// linkedin-signal-stack worked example must follow the skill: the before stack is unsourced and
// one-class, the after stack has 5 dated, linked signals across 4 classes plus angles.
import { readFileSync } from "node:fs";

export function run() {
  const fails = [];
  const t = (n, c) => { if (!c) fails.push(n); };
  const base = new URL("../skills/", import.meta.url).pathname;
  const skill = readFileSync(`${base}linkedin-signal-stack/SKILL.md`, "utf8");
  const before = readFileSync(`${base}linkedin-signal-stack/examples/before.md`, "utf8");
  const after = readFileSync(`${base}linkedin-signal-stack/examples/after.md`, "utf8");

  t("before has no links", !/https?:\/\//.test(before));
  t("before has no dates", !/\d{4}-\d{2}-\d{2}/.test(before));
  t("before ends in a generic angle", /help companies like Northwind grow/.test(before));

  const numbered = after.match(/^\d\. \*\*/gm) || [];
  t("after has 5 numbered signals", numbered.length === 5);
  const lines = after.split("\n").filter((l) => /^\d\. \*\*/.test(l));
  t("every signal has a link and a date", lines.length === 5 && lines.every((l) => /https:\/\/example\.com\//.test(l) && /\d{4}-\d{2}-\d{2}/.test(l)));
  const classes = ["Their own words", "Engagement", "Role and timing", "Company", "Shared thread"].filter((c) => after.includes(`**${c}.`));
  t("after spans at least 3 classes", classes.length >= 3);
  t("after lists angles", /## Angles/.test(after) && (after.match(/^- /gm) || []).length >= 2);
  t("after is labelled fictional", /invented for illustration/.test(after));

  t("skill has the quality check", /## Quality check/.test(skill) && /Are there five or more signals\?/.test(skill));
  t("skill points to the examples", /examples\/before\.md/.test(skill) && /examples\/after\.md/.test(skill));
  return fails;
}
