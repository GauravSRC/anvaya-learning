// Run from repository root. The first and last cards replace the video image.
import { chromium } from "@playwright/test";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const cues = [
  [
    0,
    "The blind spot",
    "Two learners get the same answer right. What would you ask them next?",
    "One answer. Two reasons.",
  ],
  [
    6,
    "The blind spot",
    "One thinks reactions stop. The other expects equal concentrations.",
    "Two different tests",
  ],
  [
    12,
    "The first choice",
    "At equilibrium, both amounts stay steady. That much is correct.",
    "A₂ ⇌ 2 A",
  ],
  [
    21,
    "An explanation",
    "This learner thinks the reactions have stopped. A score would hide that idea.",
    "Correct answer · flawed reason",
  ],
  [
    32,
    "Choose a reason",
    "The learner picks the closest reason. Local practice keeps the writing for review.",
    "No automatic text diagnosis",
  ],
  [
    43,
    "Choose the test",
    "A detector can separate two ideas. Would it count any conversions?",
    "A  /  Conversion detector",
  ],
  [
    51,
    "Another branch",
    "Someone expecting equal concentrations would get a different question about meters.",
    "B  /  Concentration meters",
  ],
  [
    57,
    "Make a prediction",
    "The learner chooses no conversions. The experiment stays hidden until commitment.",
    "Prediction · No conversions",
  ],
  [
    62,
    "Lock the answer",
    "The prediction is now recorded. Compare it with the simulation.",
    "Original prediction preserved",
  ],
  [
    67,
    "Look at rates",
    "Both rates are positive and equal. The two curves overlap.",
    "Each rate · 0.4 mol L⁻¹ s⁻¹",
  ],
  [
    76,
    "Compare meters",
    "The concentrations stay unequal, even though the rates match.",
    "A₂ · 1 mol/L       A · 2 mol/L",
  ],
  [
    83,
    "Read the table",
    "An idealized model produces the readings. They tell us what happens in this vessel.",
    "Model evidence",
  ],
  [
    93,
    "Revise the idea",
    "The first explanation stays visible. What would you change now?",
    "Before · Both reactions stopped",
  ],
  [
    101,
    "Revise the idea",
    "In this revision, conversions continue in both directions. Their net effects cancel.",
    "After · Equal opposing rates",
  ],
  [
    112,
    "Try a new task",
    "Could a label on an A atom later appear in a dimer?",
    "An unfamiliar situation",
  ],
  [
    118,
    "Explain again",
    "The learner predicts that the labelled atom can recombine with another atom.",
    "Learner response",
  ],
  [
    125,
    "Check transfer",
    "The answer and chosen justification both count. The written explanation needs human review.",
    "One item · no mastery claim",
  ],
  [
    134,
    "Inspect the trail",
    "The report keeps the answer, confidence and reason together.",
    "Initial answer · Correct",
  ],
  [
    140,
    "Inspect the trail",
    "See why this question was chosen and compare the prediction with the readings.",
    "Prediction and observation",
  ],
  [
    146,
    "Plan a follow-up",
    "The learner solved this transfer task. Next, sketch one conversion in each direction.",
    "A specific next question",
  ],
  [
    151,
    "Teacher view",
    "Compare three fictional reports. All three start with the same correct choice.",
    "Fictional examples A, B and C",
  ],
  [
    156,
    "Teach differently",
    "A can sketch events. B can compare meters. Ask C what balanced means.",
    "Keep uncertainty visible",
  ],
  [
    164,
    "Test the rules",
    "36 of 36 held-out replays match authored labels. The rules receive extra inputs.",
    "13 of 36 labels are non-specific",
  ],
  [
    169,
    "Evidence limits",
    "These are synthetic cases. No live Gemini evaluation or human pilot has been conducted.",
    "Learning effects are unknown",
  ],
  [
    174,
    "Try Anvaya",
    "Run the English or Hindi diagnostic without a login or an API key.",
    "anvaya-learning.vercel.app",
  ],
];
const dir = ".tools/demo",
  end = 180;
mkdirSync(dir, { recursive: true });
const stamp = (t) =>
  String(Math.floor(t / 60)).padStart(2, "0") +
  ":" +
  String(t % 60).padStart(2, "0");
const file = (p) =>
  "data:image/png;base64," + readFileSync(p).toString("base64");
const font = readFileSync(
  "node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2",
).toString("base64");
const b = await chromium.launch();
let srt = "",
  notes = "";
try {
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  for (const [i, [start, title, caption, callout]] of cues.entries()) {
    const stop = cues[i + 1]?.[0] ?? end;
    const card = start < 12 || start >= 174;
    await p.setContent(`<style>
 @font-face{font-family:Display;src:url(data:font/woff2;base64,${font});font-weight:300 700}
 *{box-sizing:border-box}
 body{margin:0;color:white;font:500 40px/1.22 Display;}
 article{border-top-left-radius:3px;width:886px;height:1080px;background:radial-gradient(ellipse at top left,#15545a,#0a2c37 75%);padding:72px 74px;position:relative;}
 header{font-weight:700;letter-spacing:-3px;font-size:62px;display:flex;justify-content:space-between;align-items:center}
 small{font-weight:600;color:#b6dbde;font-size:26px;letter-spacing:2px}
 h1{font-weight:700;letter-spacing:-2.4px;font-size:62px;color:#82edd9;margin:118px 0 35px}
 p{font-size:49px;line-height:1.26;margin:0;letter-spacing:-.9px;text-wrap:pretty}
 b{position:absolute;bottom:251px;left:74px;font-size:35px;color:#ffcc7b;border-left:6px solid;padding-left:22px}
 footer{position:absolute;bottom:66px;font-size:27px;color:#c5e0e3;line-height:1.35}
 .bar{width:732px;height:6px;margin-bottom:36px;background:#51747d}
 .bar div{height:100%;background:#82edd9}
 aside{position:absolute;top:0;left:886px;width:1034px;height:1080px;background:#f9fbf9;display:grid;place-content:center;text-align:center;gap:50px;color:#0b303b;font-weight:700;font-size:36px}
 img{width:1000px}
 </style><article><header>Anvaya<small>CHEMISTRY &nbsp; / &nbsp; ${String(i + 1).padStart(2, "0")}</small></header>
 <h1>${title}</h1><p>${caption}</p><b>${callout}</b>
 <footer><div class="bar"><div style="width:${(100 * (i + 1)) / cues.length}%"></div></div>Synthetic demonstration · No real learner data</footer></article>
 ${card ? `<aside><img src="${file(start >= 174 ? "public/preview.png" : "submission/media/gallery/01-overview.png")}"/>${start >= 174 ? "github.com/GauravSRC/anvaya-learning" : "Make reasoning visible."}</aside>` : ""}`);
    await p.evaluate(() => document.fonts.ready);
    if (
      !(await p.evaluate(
        () =>
          document.querySelector("p").getBoundingClientRect().bottom + 25 <
            document.querySelector("b").getBoundingClientRect().top &&
          ["header", "b", "footer", "h1"].every(
            (k) =>
              document.querySelector(k).getBoundingClientRect().right <= 838,
          ),
      ))
    )
      throw Error("Caption geometry " + i);
    await p.screenshot({ path: dir + "/" + i + ".png", omitBackground: true });
    for (let sec = start; sec < stop; sec++)
      writeFileSync(
        dir + "/sec" + String(sec).padStart(3, "0") + ".png",
        readFileSync(dir + "/" + i + ".png"),
      );
    srt += `${i + 1}\n00:${stamp(start)},000 --> 00:${stamp(stop)},000\n${caption.replace(/(.{24,43}) +/g, "$1\n").trim()}\n\n`;
    notes +=
      "| " +
      stamp(start) +
      "–" +
      stamp(stop) +
      " | " +
      title +
      " · " +
      callout +
      " | " +
      caption +
      " |\n";
  }
} finally {
  await b.close();
}
writeFileSync("submission/DEMO_FINAL.srt", srt.trimEnd()+"\n");
writeFileSync(
  "submission/DEMO_SCRIPT.md",
  `# Anvaya · Three-minute demonstration

[Final MP4](DEMO_FINAL.mp4) · [English captions](DEMO_FINAL.srt) · [Upload guide](VIDEO_UPLOAD_GUIDE.md) · [Original silent walkthrough](WALKTHROUGH.mp4)

Silent with burned-in captions. The last column doubles as a proposed narration if recording a separate voice track. The left panel carries the explanatory text. The right panel starts with the current overview, then follows the real earlier preview recording from 00:24 to 03:06, with a centred crop of the lab. The current version opens the detector directly on rates and has revised report cards. The recording switches to rates manually. The closing graphic uses the public app and source links. All responses are fictional.

| Time | Screen and callout | Caption or optional narrator line |
|---|---|---|
${notes}
Regenerate with Node 26, installed Chromium and FFmpeg with libx264. Set FFMPEG to the executable path if needed. Run \`node submission/source/demo.mjs\` from the repository root. Check the output again before following the upload guide.
`,
);
if (!process.argv.includes("--cards-only"))
  execFileSync(
    process.env.FFMPEG || "ffmpeg",
    [
      "-v",
      "error",
      "-y",
      "-ss",
      "12",
      "-i",
      "submission/WALKTHROUGH.mp4",
      "-framerate",
      "1",
      "-start_number",
      "0",
      "-i",
      dir + "/sec%03d.png",
      "-filter_complex",
      "[0:v]crop=900:940:270:0,scale=1034:1080:flags=lanczos,setsar=1,pad=1920:1080:886:0,tpad=stop_mode=clone:stop_duration=6[main];[main][1:v]overlay=0:0:format=auto,format=yuv420p",
      "-an",
      "-t",
      "180",
      "-r",
      "25",
      "-c:v",
      "libx264",
      "-preset",
      "veryfast",
      "-threads",
      "4",
      "-crf",
      "17",
      "-movflags",
      "+faststart",
      "submission/DEMO_FINAL.mp4",
    ],
    { stdio: "inherit" },
  );
