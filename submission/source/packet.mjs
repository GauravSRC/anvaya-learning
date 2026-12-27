// Use the deck from build-deck.py, then package with scripts/check-assets.py --package.
import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";
const svg = readFileSync("submission/diagrams/probes.svg", "utf8");
const b = await chromium.launch();
try {
  const p = await b.newPage({ viewport: { width: 816, height: 1154 } });
  await p.setContent(`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Anvaya · Judge brief</title>
<style>
@page{size:816px 1154px;margin:0}*{box-sizing:border-box}
body{background:#fafaf6;color:#102f3f;margin:0;padding:37px 54px 32px;font:18px/1.4 "Segoe UI",Arial,sans-serif}
header,footer,main,nav{display:flex;justify-content:space-between;align-items:center}
header{font-weight:700;letter-spacing:1.6px;color:#006c63;font-size:14px}
h1{font-size:59px;line-height:1.03;letter-spacing:-3.6px;margin:32px 0 14px}
h1 span,a{color:#006c63}
p{margin:0;color:#375467}
.intro{font-size:21px;max-width:690px}
svg{width:100%;height:auto;display:block;margin:20px 0 20px}
h2{font-size:22px;margin:0 0 7px;letter-spacing:-.6px}
main{align-items:flex-start;gap:24px}
article{flex:1}
section{padding:20px 24px;margin:24px 0 22px;background:#dff3ed;border-left:4px solid #006c63}
section p{font-size:17px;color:#163f45}
nav{border-top:1px solid #ccd9d9;padding-top:18px;margin-top:24px;font-size:16px;font-weight:700}
footer{font-size:14px;color:#405e65;margin-top:22px;}
a{text-underline-offset:4px}
</style></head><body>
<header><span>ANVAYA &nbsp; / &nbsp; CONSTRUCTED 2026</span><span>UNDERSTAND AND DIAGNOSE</span></header>
<h1>Make reasoning <span>visible.</span></h1>
<p class="intro">A correct answer can hide two different misconceptions. In this English and Hindi chemistry lab, the learner’s reason changes the next question.</p>
${svg}
<main><article><h2>Try it in five minutes</h2><p>Choose “Both stay steady” in D01 and select a reason. Commit a prediction, inspect the simulation, then revise your explanation. Could a labelled atom appear in a dimer?</p></article>
<article><h2>Look for the difference</h2><p>At equilibrium, both extent rates read 0.4 mol L⁻¹ s⁻¹. The concentrations stay at 1 and 2 mol/L. The illustrative A₂ ⇌ 2 A model has an independent equilibrium check.</p></article></main>
<section><h2>What has been tested?</h2><p>23 unit tests and 9 Chromium journeys passed. The rules matched 24/24 development and 36/36 held-out synthetic labels. Of the latter, 13 were non-specific. The structured workflow gets a reason and a prediction that the answer-only baseline lacks. Zero live Gemini calls. No human pilot or learning-gain evidence.</p></section>
<h2>What a teacher can inspect</h2><p>The report separates prediction from observation and shows the later transfer choice. The writing needs human review. Next, ask bilingual reviewers to test the content, then observe 3–5 consenting adults using it.</p>
<nav><a href="https://anvaya-learning.vercel.app/learn">Open the lab</a><a href="https://anvaya-learning.vercel.app/instructor/demo">Fictional classroom</a><a href="https://anvaya-learning.vercel.app/evidence">Replay results</a><a href="https://github.com/GauravSRC/anvaya-learning">Source code</a></nav>
<footer><b>Gaurav Singh · Industrial Chemistry · IIT (BHU)</b><span>anvaya-learning.vercel.app</span></footer></body></html>`);
  await p.evaluate(() => document.fonts.ready);
  const bottom = await p
    .locator("footer")
    .evaluate((f) => f.getBoundingClientRect().bottom);
  if (bottom > 1135) throw Error("Overflow " + bottom);
  console.log("Footer ends at", bottom);
  await p.pdf({
    path: "submission/ONE_PAGE_SUMMARY.pdf",
    printBackground: true,
    preferCSSPageSize: true,
  });
} finally {
  await b.close();
}
