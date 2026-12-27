import { chromium } from "@playwright/test";
import { mkdirSync, copyFileSync } from "node:fs";

const root = "submission/media/gallery",
  baseURL = process.env.BASE_URL || "http://127.0.0.1:3187";
mkdirSync(root, { recursive: true });
async function capture() {
  const browser = await chromium.launch();
  try {
    const video = process.argv.includes("--video");
    const viewport = { width: 1440, height: 940 };
    const ctx = await browser.newContext({
      baseURL,
      viewport,
      deviceScaleFactor: video ? 1 : 1.5,
      reducedMotion: video ? "no-preference" : "reduce",
      recordVideo: video
        ? { dir: "test-results/recording", size: viewport }
        : undefined,
    });
    const p = await ctx.newPage();
    p.setDefaultTimeout(30000);
    const wait = async (seconds: number) => {
      if (video) await p.waitForTimeout(seconds * 1000);
    };
    async function shot(id: string) {
      await p.evaluate(() => document.fonts.ready);
      if (!video)
        await p.screenshot({
          path: root + "/" + id + ".png",
          animations: "disabled",
        });
    }
    const button = async (name: string) =>
      p.getByRole("button", { name, exact: true }).click();
    const type = async (text: string) => {
      const box = p.locator("textarea");
      await box.scrollIntoViewIfNeeded();
      if (video) await box.pressSequentially(text, { delay: 66 });
      else await box.fill(text);
    };
    const top = async () => p.evaluate(() => window.scrollTo(0, 0));
    await p.goto("/");
    await p.waitForSelector("h1");
    await shot("01-overview");
    await wait(14);
    await p.getByText("Try a 5-minute diagnostic").click();
    await p.getByLabel("Both stay steady").check();
    await p.getByLabel("Sure", { exact: true }).check();
    await type("The amounts stay steady because both reactions have stopped.");
    await p.evaluate(() => window.scrollTo(0, 110));
    await shot("02-answer");
    await wait(7);
    await button("Continue");
    await p.getByLabel("Both reactions have stopped").check();
    await shot("03-reason");
    await wait(10);
    await button("Continue");
    await p.getByLabel("No conversions").check();
    await top();
    await shot("04-predict");
    await wait(17);
    await button("Commit prediction");
    await p.getByText("Prediction recorded").waitFor();
    await wait(4);
    await p.evaluate(() => window.scrollTo(0, 318));
    await button("Extent rates");
    await shot("05-rates");
    await button("Play");
    await wait(9);
    await button("Concentrations");
    await shot("06-meters");
    await wait(6);
    await p.getByText("Revise my explanation").scrollIntoViewIfNeeded();
    await wait(9);
    await button("Revise my explanation");
    await type(
      "The two reactions continue at equal rates, so their effects cancel.",
    );
    await wait(11);
    await button("Try a new problem");
    await shot("07-transfer");
    await wait(6);
    await p.getByLabel("Yes", { exact: true }).check();
    await type("A labelled atom could recombine with another atom.");
    await p.getByLabel("A atoms can still combine").check();
    await wait(9);
    await button("See evidence report");
    await p.getByText("Evidence report", { exact: true }).waitFor();
    await top();
    await shot("08-report");
    await wait(6);
    await p
      .getByText("Why this question?", { exact: true })
      .scrollIntoViewIfNeeded();
    await wait(5);
    await p
      .getByText("Supported on this transfer task")
      .scrollIntoViewIfNeeded();
    await shot("09-next");
    await wait(5);
    await p.goto("/instructor/demo");
    await p.getByText("Inspect evidence").first().waitFor();
    await wait(4);
    await shot("10-classroom");
    await wait(9);
    await p.goto("/evidence");
    await p.getByText("First offline replay").waitFor();
    await shot("11-evaluation");
    await wait(10);
    const recording = p.video();
    await ctx.close();
    if (recording) {
      await recording.saveAs("submission/WALKTHROUGH.webm");
      return;
    }
    const mobile = await browser.newPage({
      baseURL,
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      reducedMotion: "reduce",
    });
    await mobile.goto("/learn");
    await mobile.waitForSelector("#stage-title");
    await mobile.getByLabel("Change theme").click();
    await mobile.getByText("हिन्दी", { exact: true }).click();
    await mobile.locator("html[lang=hi]").waitFor({ state: "attached" });
    await mobile.evaluate(() => document.fonts.ready);
    await mobile.screenshot({ path: root + "/12-mobile-hi.png" });
    const links = {
      "01-overview": "01-overview",
      "02-answer": "02-answer",
      "03-predict": "04-predict",
      "04-lab": "05-rates",
      "05-report": "08-report",
      "06-classroom": "10-classroom",
      "07-mobile-hi": "12-mobile-hi",
    };
    for (const [key, file] of Object.entries(links))
      copyFileSync(
        root + "/" + file + ".png",
        "submission/SCREENSHOTS/" + key + ".png",
      );
  } finally {
    await browser.close();
  }
}
capture().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
