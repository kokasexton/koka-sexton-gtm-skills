// linkedin-safety worked example must follow the skill: the before plan breaks the ramp and the
// no-automation rule, the after plan stays inside the ramp by hand, and the skill carries the check.
import { readFileSync } from "node:fs";

export function run() {
  const fails = [];
  const t = (n, c) => { if (!c) fails.push(n); };
  const base = new URL("../skills/", import.meta.url).pathname;
  const skill = readFileSync(`${base}linkedin-safety/SKILL.md`, "utf8");
  const before = readFileSync(`${base}linkedin-safety/examples/before.md`, "utf8");
  const after = readFileSync(`${base}linkedin-safety/examples/after.md`, "utf8");

  t("before sends 40 a day in week 1", /Week 1: send 40 connection requests a day/.test(before));
  t("before uses automation", /browser extension that auto-sends/.test(before));
  t("before sends one identical note", /one identical note/.test(before));
  t("before leaves a pending backlog", /300 unanswered invites pending/.test(before));
  t("before raises volume when acceptance drops", /raise the volume/.test(before));

  t("after week 1 is 5-10 a day, from people who engaged", /Week 1: about 5-10 requests a day, only to people who already engaged/.test(after));
  t("after ramp matches the skill (10-15, 15-20)", /10-15 a day/.test(after) && /15-20 a day/.test(after) && /~10–15/.test(skill) && /~15–20/.test(skill));
  t("after is hand-sent, no extension", /sent by hand/.test(after) && /No browser extension/.test(after));
  t("after withdraws stale invites", /withdrawn/.test(after));
  t("after slows down when acceptance drops", /slow down and fix the targeting/.test(after));
  t("after labels numbers as defaults", /not official LinkedIn limits/.test(after));

  t("skill has the quality check", /## Quality check/.test(skill) && /Is the daily number inside this week's ramp\?/.test(skill));
  t("skill points to the examples", /examples\/before\.md/.test(skill) && /examples\/after\.md/.test(skill));
  return fails;
}
