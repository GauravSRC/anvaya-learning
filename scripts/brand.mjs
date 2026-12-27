// Original vector layout rendered at exact social card dimensions. Run from the repo root.
import { chromium } from "@playwright/test";
import { mkdirSync, readFileSync, copyFileSync } from "node:fs";
const font = readFileSync(
  "node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2",
).toString("base64");
mkdirSync("public", { recursive: true });
mkdirSync("submission/media", { recursive: true });
const browser = await chromium.launch();
try {
  for (const [width, height, path] of [
    [1280, 640, "public/preview.png"],
    [1200, 800, "submission/media/devpost-thumbnail-1200x800.png"],
  ]) {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.setContent(`<!doctype html><style>
 @font-face{font-family:Display;src:url(data:font/woff2;base64,${font});font-weight:300 700}
 *{box-sizing:border-box}
 body{margin:0;height:100vh;display:flex;justify-content:center;flex-direction:column;background:radial-gradient(circle at 79% 36%,#155358,#0b303b 48%,#092732);font:600 32px Display;color:white;padding:0 6%}
 header,main,footer,article{display:flex;align-items:center}
 header{font-size:54px;letter-spacing:-3px;gap:14px}
 small{margin-left:auto;font-size:22px;letter-spacing:3px;color:#99edde}
 main{margin:3vh 0 5vh}
 main svg{width:46%;margin-left:auto}
 h1{font-size:7.5vw;letter-spacing:-.071em;line-height:1.03;margin:0}
 em{font-style:normal;color:#7cebd2}
 footer{gap:2vw}
 article{display:grid;grid-template-columns:1fr auto 1fr;text-align:center;width:50%;padding:22px 20px;border-radius:20px;background:#143e49;gap:13px;font-size:2.05vw;border:1px solid #33636a;justify-content:center}
 article b{color:#ffbf68;font-size:1.23em}
 @media(min-height:700px){main{margin:8vh 0}article{font-size:2.2vw;padding:28px 8px}}
 </style><header><svg width="61" height="61" viewBox="0 0 48 48"><path d="M7 39 23 9 40 39M15 26h17" fill="none" stroke="#75ebd3" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="38" cy="10" r="5" fill="#ffbf68"/><circle cx="8" cy="38" r="6" fill="#75ebd3"/></svg>Anvaya<small>ENGLISH + HINDI &nbsp; / &nbsp; CHEMISTRY LAB</small></header>
 <main><h1>One answer.<br><em>Two reasons.</em></h1>
 <svg viewBox="0 0 500 290"><defs>
 ${[
   ["teal", "#6cf2de", "#008781", "#005052"],
   ["gold", "#ffd071", "#fc991c", "#b25508"],
 ]
   .map(
     ([id, a, b, c]) =>
       `<radialGradient id="${id}" cx=".34" cy=".24" r=".78"><stop stop-color="#fff"/><stop offset=".15" stop-color="${a}"/><stop offset=".72" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`,
   )
   .join("")}
 </defs>
 <ellipse cx="248" cy="145" rx="245" ry="122" fill="none" stroke="#4c8d8c" stroke-dasharray="6 9" transform="rotate(-11 248 145)"/>
 <circle cx="78" cy="168" r="66" fill="url(#teal)"/><circle cx="143" cy="103" r="66" fill="url(#teal)"/>
 <g fill="none" stroke="#d7fff7" stroke-width="5"><path d="M220 131H314l-17 -17M314 155H220l17 17"/></g>
 <circle cx="373" cy="78" r="55" fill="url(#gold)"/><circle cx="432" cy="198" r="55" fill="url(#gold)"/></svg></main>
 <footer><article>Reactions<br>stopped?<b>→</b> Count<br>conversions</article><article>Equal<br>concentrations?<b>→</b> Compare<br>meters</article></footer>`);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path });
    await page.close();
  }
  copyFileSync(
    "public/preview.png",
    "submission/media/github-social-preview-1280x640.png",
  );
} finally {
  await browser.close();
}
