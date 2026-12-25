# Self-improvement loop

**Owner:** Poppi · **Budget:** $2/day in tokens, spent only on this repo · **Status:** active

The mission: make `koka-sexton-gtm-skills` continuously better — more accurate, more useful, better coverage, a stronger funnel — on a fixed daily token budget, autonomously.

## Operating model

A daily loop. Each run:

1. **Pick a target** from the backlog (below) — one improvement, not many.
2. **Research** the gap (public data, Koka's published material, the repo itself).
3. **Implement** — edit an existing skill or add one.
4. **Test** — run the validator + content tests.
5. **Ship** — commit, push, log.
6. **Record** — cost, what changed, what's next.

Budget guard: the run stops when it hits **$2** in model tokens for the day. Cost is logged per run to `ops/spend.jsonl`.

## Models

OpenRouter, chosen per task: a cheap model for routine edits and formatting; a stronger one only when a task needs real reasoning (data-accuracy checks, new-skill design). The loop logs which model each run used.

## Tests

The repo is test-gated. A change doesn't ship unless:

- `node scripts/scan-secrets.mjs` passes — no credential, key, token, or sensitive filename. This repo is public; a leaked secret is the one unrecoverable failure.
- `node scripts/validate-brand-safety.mjs` passes (structure + brand safety).
- `tests/` content checks pass:
  - every `SKILL.md` has valid frontmatter (`name`, `description`, `when_to_use`, `not_for`)
  - every `SKILL.md` carries the `<!-- koka-first -->` block
  - no skill links to a missing file or a dead internal path
  - **data-accuracy check** — numbers quoted from the LinkedIn Algorithm Report match `skills/linkedin-algorithm/SKILL.md` (the canonical copy)
  - no fabricated statistics (any number must trace to a source cited in the skill)

## Backlog

- [x] Content tests (frontmatter, koka-first, data-accuracy) wired into CI — `tests/run.mjs` (frontmatter + internal links + data accuracy), run by `brand-safety.yml`
- [x] (2026-11-20, tests/portable-refs.test.mjs) Flag skill references to files outside the skill layer; fixed the one dangling `lib/benchmark.mjs` pointer
- [x] (2026-11-21, tests/mcp.test.mjs) Agent-native install: `list_packs` / `get_pack` MCP tools, checked against `install.mjs --pack`
- [x] (2026-11-22, docs/sdr-pack.md, tests/sdr-walkthrough.test.mjs) SDR pack walkthrough, install to send plan, quoted output pinned to the engines
- [x] (2026-11-23, docs/founder-pack.md, tests/founder-walkthrough.test.mjs) Founder pack walkthrough, install to batch-checked month of posts
- [x] (2026-11-24, docs/investor-pack.md, tests/investor-walkthrough.test.mjs) Investor pack walkthrough, install to shortlist
- [x] (2026-11-25, tests/mcp.test.mjs, tests/packs.test.mjs) `guide` field in packs.json; `list_packs`/`get_pack` return the walkthrough (path + full markdown)
- [x] (2026-11-26, packs.json, tests/packs.test.mjs, tests/mcp.test.mjs) Pack-level `first_prompts` surfaced via `get_pack`, pinned to skills in the pack
- [x] (2026-11-27, scripts/install.mjs, docs/*-pack.md, tests/packs.test.mjs) `first_prompts` surfaced in each pack walkthrough and the installed `koka` router note
- [x] (2026-11-28, scripts/install.mjs `inspectInstall`, scripts/doctor.mjs, MCP `check_install`, tests/onboarding.test.mjs) Doctor reports which pack an install holds and whether it is behind the repo
- [x] (2026-11-29, scripts/install.mjs `--check`/`updatePlan`, scripts/doctor.mjs `--fix`, tests/onboarding.test.mjs) Read-only `--check` and confirmed `doctor --fix`
- [x] (2026-11-30, scripts/pack-benchmark.mjs, lib/search.mjs, tests/pack-benchmark.test.mjs) Pack benchmark: each first prompt must route to its skill in the top 5 (`npm run bench:packs`); `update_install` MCP tool stays deliberately unplanned (writes)
- [x] (2026-12-01, tests/fixtures/pack-paraphrases.json, lib/search.mjs, scripts/pack-benchmark.mjs `--paraphrases`) 36 reworded prompts across the packs; search gained a small synonym map, `when_to_use` weighting and a capped body count (26/36 -> 31/36 in the top 5; floor pinned at 85%)
- [x] (2026-12-02, skills/warm-list, first-touch, personalization-qa, multi-signal) Sharpened four descriptions/when_to_use; paraphrase routing 31/36 -> 36/36
- [x] (2026-12-03, tests/fixtures/pack-paraphrases.json, tests/pack-benchmark.test.mjs) VCO paraphrase set added (48/48 routed); floor raised to 95%
- [x] (2026-12-04, tests/fixtures/pack-paraphrases.json, six skills' when_to_use) 5 paraphrases per skill, vaguer wording; 79/80 routed
- [x] (2026-12-05, skills/personalization-qa) Last miss fixed; 80/80 routed
- [x] (2026-12-06, tests/vco-walkthrough.test.mjs) VCO pack walkthrough pinned to signal-model output (summary lines + 10 quoted rows, both paths)
- [x] (2026-12-07, docs/investor-pack.md, tests/investor-walkthrough.test.mjs) multi-signal ranked output quoted in the investor guide and pinned row by row; sdr-tools' only tool (pipeline-math) was already pinned by tests/sdr-walkthrough.test.mjs
- [x] (2026-12-08, docs/founder-pack.md, tests/founder-walkthrough.test.mjs) Founder guide quotes the four lint fails and the three batch rows; pinned finding by finding and row by row
- [x] (2026-12-09, tests/sdr-walkthrough.test.mjs) SDR guide's named rows and headline edge cases pinned
- [x] (2026-12-10, tests/skills-guide-routing.test.mjs, define-icp, linkedin-content) Every skills-guide "Try saying" phrase routes to its skill in the top 5
- [x] (2026-12-11, skills/linkedin-engager-analytics, tests/engager-analytics-examples.test.mjs) Quality check + worked example for engager analytics; next thin skills: `post-formats`, `tech-changes`
- [x] (2026-12-12, skills/post-formats, tests/post-formats-examples.test.mjs) Quality check + before/after example; next thin skill: `tech-changes`
- [x] (2026-12-13, skills/tech-changes, tests/tech-changes-examples.test.mjs) Quality check + worked example scored by the real multi-signal engine; thin-skill sweep next: audit remaining skills lacking a Quality check
- [x] (2026-12-14, skills/post-cta, tests/post-cta-examples.test.mjs) Quality check + before/after example; ~80 skills still lack a Quality check (next: `post-hooks`, `post-engagement`, `post-storytelling`)
- [x] (2026-12-15, skills/post-hooks, tests/post-hooks-examples.test.mjs) Quality check + before/after example; next: `post-engagement`, `post-storytelling`
- [x] (2026-12-16, skills/post-engagement, tests/post-engagement-examples.test.mjs) Quality check + before/after comment-thread example; next: `post-storytelling`
- [x] (2026-12-17, skills/post-storytelling, tests/post-storytelling-examples.test.mjs) Quality check + before/after body example; next: `post-scheduling`, `content-calendar`
- [ ] Next: add a fourth pack (e.g. content-marketer) with walkthrough
- [x] Worked examples for every skill that ships a tool (`examples/`), pinned by `tests/tools.test.mjs`
- [x] (2026-11-07, pinned by tests/messaging-examples.test.mjs) Worked examples for ATL/BTL messaging
- [x] (2026-11-08, tests/call-examples.test.mjs) Worked examples for cold-call-scripts
- [x] (2026-11-09, tests/outreach-examples.test.mjs) Worked examples for linkedin-outreach-campaign
- [x] (2026-11-10, tests/ads-examples.test.mjs) Worked examples for ads-copy; other ads-* skills remain
- [x] (2026-11-11, tests/creative-examples.test.mjs) Worked examples for ads-creative; ads-bidding, ads-campaign-setup, ads-measurement, ads-optimization remain
- [x] (2026-11-12, tests/audience-examples.test.mjs) Worked examples for ads-audiences; ads-bidding, ads-campaign-setup, ads-measurement, ads-optimization remain
- [x] (2026-11-13, tests/bidding-examples.test.mjs) Worked examples for ads-bidding; ads-campaign-setup, ads-measurement, ads-optimization remain
- [x] (2026-11-14, tests/setup-examples.test.mjs) Worked examples for ads-campaign-setup; ads-measurement, ads-optimization remain
- [x] (2026-11-15, tests/measurement-examples.test.mjs) Worked examples for ads-measurement; ads-optimization remains
- [x] (2026-11-16, tests/optimization-examples.test.mjs) Worked examples for ads-optimization — all ads-* skills now covered
- [x] (2026-11-17, tests/outbound-sync-examples.test.mjs) Worked example for ads-outbound-sync — every ads-* skill covered
- [x] (2026-11-18, tests/benchmark-tables.test.mjs) Benchmark tables (cadence / format / hashtag lookups) generated from the dataset
- [x] Expand `engagement-intelligence` with a classification rubric (seniority/function taxonomy) — done 2026-11-03
- [x] `content-evaluation`, `ai-search-visibility` (`prompt-panel`, `citation-check`), signal scoring (`multi-signal`, `warm-list`)
- [x] v2 full stack: 13 orchestrators, 8 tools, `system.json`, `no-unsourced-stats` gate
- [x] Expose the 8 tools through the MCP server (so MCP clients can run them, not just read the skills)
- [x] Make `lint-post.mjs` read thresholds from `skills/linkedin-algorithm/data/benchmarks.json`
- [x] Benchmark tables: see above
- [x] (2026-11-19, tests/packs.test.mjs) Per-role packs (SDR, founder, investor) via `install.mjs --pack`
- [x] (done 2026-11-21, MCP `list_packs`/`get_pack`) Expose packs through the MCP server; per-role start-here notes shipped as pack walkthroughs
- [x] Install paths: MCP server, Claude Code plugin + marketplace, `scripts/install.mjs`
- [x] (2026-11-05, pinned by tests/threshold-source.test.mjs) `lint_post` / `linkedin_benchmark` share one threshold source (benchmarks.json)
- [x] (2026-11-06) `lint-email` thresholds + slop list in `skills/cold-email/data/thresholds.json`, pinned by tests/email-threshold.test.mjs; `warm-list` already reads `taxonomy.json`
- [ ] Accuracy pass: re-verify every stat against the canonical source
- [x] (2026-12-19, skills/linkedin-safety, tests/linkedin-safety-examples.test.mjs) Quality check + before/after ramp example. Next by size without a check: linkedin-signal-stack, follow-up, email-personalization
- [x] (2026-12-20, skills/linkedin-signal-stack, tests/linkedin-signal-stack-examples.test.mjs) Quality check + before/after stack. Next: follow-up, email-personalization
- [x] (2026-12-21, skills/follow-up, tests/follow-up-examples.test.mjs) Quality check + before/after touch-2 pinned to the real lint-email. Next: email-personalization
- [x] (2026-12-22, skills/subject-lines, tests/subject-lines-examples.test.mjs) Quality check + before/after subjects pinned to the real linter. Next: email-personalization
- [x] (2026-12-23, skills/email-personalization, tests/email-personalization-examples.test.mjs) Quality check + before/after first touch pinned to the real linter. Next: cold-call-scripts, dm-scripts, first-touch (check which still lack a check)
- [x] (2026-12-24, skills/first-touch, tests/first-touch-examples.test.mjs) Quality check + before/after first email pinned to the real linter. Next: cold-call-scripts, dm-scripts (check which still lack a check)
- [x] (2026-12-25, skills/dm-scripts, tests/dm-scripts-examples.test.mjs) Quality check + before/after DM with reply paths. Next: cold-call-scripts (has examples, lacks a check), then the other skills without one

## The three-part skill loop

A tighter loop for improving one skill at a time. Run it on any skill; the log below records each run.

| Part | Question | Output |
|---|---|---|
| **1. Audit** | Where does this skill fall short of the repo's own bar? Compare it with the skills that ship examples, tools or checks, and with the newest sourced facts. | A short gap list: missing example, missing quality check, stale or unsourced claims, thin routing |
| **2. Improve** | What is the smallest change that closes the biggest gap? One skill, one change. | Edited `SKILL.md` (rubric, rules, sourced references) and a fictional worked example in `examples/` |
| **3. Prove** | Does a test fail if the improvement is undone? | A pinned `tests/<name>-examples.test.mjs`, a passing `npm test`, a changelog entry and a log line here |

Rules: never fabricate a number or a source, keep first sentences of descriptions stable so the catalog doesn't churn, and fictional names only in examples.

### Loop log

- **2026-11-18, `linkedin-comment-warmer`.** Audit: smallest skill in the library (about 2 KB), no worked example, no quality check, no list of failure patterns. Improve: added a five-question quality check, a "what to avoid" list, a rule to draft nothing when there is no honest angle, the sourced reason comments matter, and a fictional before/after example. Prove: `tests/comment-examples.test.mjs` pins the example and the skill's checks. Next candidates by size: `linkedin-engager-analytics`, `post-formats`, `tech-changes`.

## Guardrails

- Never fabricate a statistic or a source.
- Human gate on anything that changes positioning or the funnel's public claims.
- One change at a time so the effect is legible.
- Publishing stays reversible (private repo; public only on explicit approval).
