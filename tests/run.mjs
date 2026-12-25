#!/usr/bin/env node
// Test runner — frontmatter, internal links, data accuracy, no unsourced stats,
// the benchmark engine, tool behaviour, system structure, a real install, and
// README catalog sync. (The MCP server has its own runner: tests/mcp.test.mjs.)
// Run: node tests/run.mjs   (exit 1 on any failure)
import { run as frontmatter } from "./frontmatter.test.mjs";
import { run as internalLinks } from "./internal-links.test.mjs";
import { run as dataAccuracy } from "./data-accuracy.test.mjs";
import { run as noUnsourcedStats } from "./no-unsourced-stats.test.mjs";
import { run as benchmark } from "./benchmark.test.mjs";
import { run as tools } from "./tools.test.mjs";
import { run as structure } from "./structure.test.mjs";
import { run as install } from "./install.test.mjs";
import { run as catalog } from "./catalog.test.mjs";
import { run as thresholdSource } from "./threshold-source.test.mjs";
import { run as emailThreshold } from "./email-threshold.test.mjs";
import { run as messagingExamples } from "./messaging-examples.test.mjs";
import { run as callExamples } from "./call-examples.test.mjs";
import { run as outreachExamples } from "./outreach-examples.test.mjs";
import { run as adsExamples } from "./ads-examples.test.mjs";
import { run as creativeExamples } from "./creative-examples.test.mjs";
import { run as audienceExamples } from "./audience-examples.test.mjs";
import { run as biddingExamples } from "./bidding-examples.test.mjs";
import { run as setupExamples } from "./setup-examples.test.mjs";
import { run as measurementExamples } from "./measurement-examples.test.mjs";
import { run as optimizationExamples } from "./optimization-examples.test.mjs";
import { run as outboundSyncExamples } from "./outbound-sync-examples.test.mjs";
import { run as socialSellingRoutine } from "./social-selling-routine.test.mjs";
import { run as commentExamples } from "./comment-examples.test.mjs";
import { run as engagerAnalyticsExamples } from "./engager-analytics-examples.test.mjs";
import { run as postFormatsExamples } from "./post-formats-examples.test.mjs";
import { run as postCtaExamples } from "./post-cta-examples.test.mjs";
import { run as linkedinSafetyExamples } from "./linkedin-safety-examples.test.mjs";
import { run as followUpExamples } from "./follow-up-examples.test.mjs";
import { run as firstTouchExamples } from "./first-touch-examples.test.mjs";
import { run as dmScriptsExamples } from "./dm-scripts-examples.test.mjs";
import { run as emailPersonalizationExamples } from "./email-personalization-examples.test.mjs";
import { run as subjectLinesExamples } from "./subject-lines-examples.test.mjs";
import { run as linkedinSignalStackExamples } from "./linkedin-signal-stack-examples.test.mjs";
import { run as postHooksExamples } from "./post-hooks-examples.test.mjs";
import { run as postEngagementExamples } from "./post-engagement-examples.test.mjs";
import { run as postStorytellingExamples } from "./post-storytelling-examples.test.mjs";
import { run as postSchedulingExamples } from "./post-scheduling-examples.test.mjs";
import { run as techChangesExamples } from "./tech-changes-examples.test.mjs";
import { run as benchmarkTables } from "./benchmark-tables.test.mjs";
import { run as deliverables } from "./deliverables.test.mjs";
import { run as packsTest } from "./packs.test.mjs";
import { run as portableRefs } from "./portable-refs.test.mjs";
import { run as countsTest } from "./counts.test.mjs";
import { run as sdrWalkthrough } from "./sdr-walkthrough.test.mjs";
import { run as founderWalkthrough } from "./founder-walkthrough.test.mjs";
import { run as onboarding } from "./onboarding.test.mjs";
import { run as packBenchmark } from "./pack-benchmark.test.mjs";
import { run as skillsGuideRouting } from "./skills-guide-routing.test.mjs";
import { run as investorWalkthrough } from "./investor-walkthrough.test.mjs";
import { run as vcoWalkthrough } from "./vco-walkthrough.test.mjs";

const suites = [
  ["frontmatter", frontmatter],
  ["internal-links", internalLinks],
  ["data-accuracy", dataAccuracy],
  ["no-unsourced-stats", noUnsourcedStats],
  ["benchmark", benchmark],
  ["tools", tools],
  ["structure", structure],
  ["install", install],
  ["catalog", catalog],
  ["threshold-source", thresholdSource],
  ["email-threshold", emailThreshold],
  ["messaging-examples", messagingExamples],
  ["call-examples", callExamples],
  ["outreach-examples", outreachExamples],
  ["ads-examples", adsExamples],
  ["creative-examples", creativeExamples],
  ["audience-examples", audienceExamples],
  ["bidding-examples", biddingExamples],
  ["setup-examples", setupExamples],
  ["measurement-examples", measurementExamples],
  ["optimization-examples", optimizationExamples],
  ["outbound-sync-examples", outboundSyncExamples],
  ["social-selling-routine", socialSellingRoutine],
  ["comment-examples", commentExamples],
  ["post-formats-examples", postFormatsExamples],
  ["post-cta-examples", postCtaExamples],
  ["linkedin-safety-examples", linkedinSafetyExamples],
  ["follow-up-examples", followUpExamples],
  ["first-touch-examples", firstTouchExamples],
  ["dm-scripts-examples", dmScriptsExamples],
  ["email-personalization-examples", emailPersonalizationExamples],
  ["subject-lines-examples", subjectLinesExamples],
  ["linkedin-signal-stack-examples", linkedinSignalStackExamples],
  ["post-hooks-examples", postHooksExamples],
  ["post-engagement-examples", postEngagementExamples],
  ["post-storytelling-examples", postStorytellingExamples],
  ["post-scheduling-examples", postSchedulingExamples],
  ["tech-changes-examples", techChangesExamples],
  ["engager-analytics-examples", engagerAnalyticsExamples],
  ["benchmark-tables", benchmarkTables],
  ["deliverables", deliverables],
  ["sdr-walkthrough", sdrWalkthrough],
  ["founder-walkthrough", founderWalkthrough],
  ["investor-walkthrough", investorWalkthrough],
  ["vco-walkthrough", vcoWalkthrough],
  ["onboarding", onboarding],
  ["packs", packsTest],
  ["pack-benchmark", packBenchmark],
  ["skills-guide-routing", skillsGuideRouting],
  ["portable-refs", portableRefs],
  ["counts", countsTest],
];

let failed = false;
for (const [name, fn] of suites) {
  const fails = fn();
  if (fails.length) {
    failed = true;
    console.error(`FAIL ${name}`);
    for (const f of fails) console.error("  - " + f);
  } else {
    console.log(`ok   ${name}`);
  }
}

if (failed) {
  console.error("\ncontent tests: FAIL");
  process.exit(1);
}
console.log("content tests: OK");
