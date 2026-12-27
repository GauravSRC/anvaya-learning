import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("provider failure keeps draft and allows the authored route", async ({
  page: p,
}) => {
  await p.route("**/api/health", (route) =>
    route.fulfill({ json: { ai: true, speech: false } }),
  );
  await p.goto("/learn");
  await p.getByLabel("Both stay steady").check();
  await p.getByLabel("Sure", { exact: true }).check();
  await p.locator("textarea").fill("My words are still here.");
  await p.getByRole("button", { name: "Enable online interpretation" }).click();
  await expect(p.getByRole("status")).toContainText(/unavailable|failed/);
  await expect(p.locator("textarea")).toHaveValue("My words are still here.");
  await p.getByText("Continue", { exact: true }).click();
  await expect(p.getByLabel("Both reactions have stopped.")).toBeVisible();
});
async function prepare(p: Page, reason: string, text: string) {
  await p.goto("/");
  await p.getByRole("link", { name: /Try a 5-minute/ }).click();
  await p.getByLabel("Both stay steady").check();
  await p.getByLabel("Sure", { exact: true }).check();
  await p.locator("textarea").fill(text);
  await p.getByRole("button", { name: "Continue" }).click();
  await p.getByLabel(reason).check();
  await p.getByRole("button", { name: "Continue" }).click();
  await expect(p.getByText(/mol L⁻¹/)).toHaveCount(0);
}
async function finish(p: Page, prediction: string) {
  await p.getByLabel(prediction).check();
  await p.getByText("Commit prediction").click();
  await expect(p.getByText("Prediction recorded")).toBeVisible();
  await p.getByRole("button", { name: "Play", exact: true }).click();
  await p.getByRole("button", { name: "Pause", exact: true }).click();
  await p.getByText("Change the experiment").click();
  await p.getByLabel("Volume (L)").selectOption("2");
  await p.getByText("Revise my explanation").click();
  await p.locator("textarea").fill("There are conversions in both directions.");
  await p.getByText("Try a new problem").click();
  await expect(p.getByText(/Reverse conversions can carry/)).toHaveCount(0);
  await p.getByLabel("Yes", { exact: true }).check();
  await p.locator("textarea").fill("Atoms can recombine.");
  await p.getByLabel("A atoms can still combine").check();
  await p.getByText("See evidence report").click();
  await expect(p.getByText("Supported on this transfer task")).toBeVisible();
}
test("correct choice, stopped reactions, saved prediction, transfer and export", async ({
  page: p,
}) => {
  await prepare(p, "Both reactions have stopped", "I think they stopped.");
  await expect(p.getByText(/A detector counts/)).toBeVisible();
  await p.reload();
  await finish(p, "No conversions");
  await expect(p.getByText("I think they stopped.")).toBeVisible();
  await expect(
    p.getByText(/Prediction points to a misconception/),
  ).toBeVisible();
  await expect(p.locator("#stage-title")).toBeFocused();
  await p.reload();
  await expect(p.getByText("I think they stopped.")).toBeVisible();
  const file = p.waitForEvent("download");
  await p.getByText("JSON", { exact: true }).click();
  expect((await file).suggestedFilename()).toBe("anvaya-report.json");
  const path = await (await file).path();
  const body = JSON.parse(readFileSync(path, "utf8"));
  expect(body.session.events.map((e: { type: string }) => e.type)).toEqual([
    "initial",
    "prediction",
    "observe",
    "revision",
    "transfer",
  ]);
  expect(body.session.events[1].at).toBeGreaterThan(Date.now() - 600000);
  expect(body.session.events[1].at).toBeLessThanOrEqual(Date.now() + 1000);
  expect(body.observed.instant).toMatchObject({
    rf: 0.4,
    rr: 0.4,
    cm: 2,
    cd: 1,
  });
  await p.emulateMedia({ media: "print" });
  await expect(p.getByText("Print / PDF")).toBeHidden();
  const pdf = await p.pdf({ format: "A4" });
  expect(pdf.toString("ascii", 0, 5)).toBe("%PDF-");
  expect(pdf.length).toBeGreaterThan(10000);
  await p.emulateMedia({ media: "screen" });
  await p.goto("/privacy");
  p.once("dialog", (d) => d.accept());
  await p.getByText("Clear practice").click();
  await expect(p.getByText("Practice cleared")).toBeVisible();
});
test("same answer with equal-concentration reasoning gets a different probe", async ({
  page: p,
}) => {
  await prepare(p, "Balance means both", "They are equal.");
  await expect(p.getByText(/Two meters/)).toBeVisible();
  await finish(p, "They move toward equal");
  await p.goto("/instructor/demo");
  await expect(p.getByText("Both stay steady", { exact: false })).toHaveCount(
    3,
  );
  await p.getByText("Inspect evidence").first().click();
  await expect(
    p.getByText("The reactions have stopped.", { exact: true }),
  ).toBeVisible();
});
test("ambiguity stays unresolved on mobile with reduced motion and dark theme", async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 360, height: 800 });
  await p.emulateMedia({ reducedMotion: "reduce" });
  await prepare(p, "I’m still unsure", "Both sides are balanced");
  await p.getByLabel("Change theme").click();
  await finish(p, "I can’t tell");
  await expect(p.locator("html")).toHaveClass(/dark/);
  await expect(p.getByText(/Needs clarification/)).toBeVisible();
  expect(
    await p.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360);
});
test("keyboard, Hindi and network loss preserve typed work", async ({
  page: p,
  context,
}) => {
  await p.goto("/learn");
  await p.getByLabel("Both stay steady").focus();
  await p.keyboard.press("Space");
  await expect(p.getByLabel("Both stay steady")).toBeChecked();
  await context.setOffline(true);
  await p.locator("textarea").fill("संतुलन hai");
  await p.getByText("हिन्दी", { exact: true }).click();
  await expect(p.locator("textarea")).toHaveValue("संतुलन hai");
  await context.setOffline(false);
  await p.reload();
  await expect(p.locator("textarea")).toHaveValue("संतुलन hai");
});
test("public pages and accessibility scan", async ({ page: p }) => {
  for (const path of [
    "/",
    "/learn",
    "/sources",
    "/evidence",
    "/instructor",
    "/privacy",
  ]) {
    const res = await p.goto(path);
    expect(res?.status()).toBe(200);
    await expect(p.locator("main")).toBeVisible();
    if (path === "/" || path === "/learn") {
      await p.waitForSelector("main h1,main h2");
      const audit = await new AxeBuilder({ page: p })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      expect(
        audit.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
      ).toEqual([]);
    }
  }
});

test("D11 locks the prediction across reload and distinguishes moles from molarity", async ({
  page: p,
  context,
}) => {
  await p.goto("/learn");
  await p.getByText("Choose another question").click();
  await p.getByLabel("Question", { exact: true }).selectOption("D11");
  await p.getByLabel("Stays the same").check();
  await p.getByLabel("Sure", { exact: true }).check();
  await p.getByRole("button", { name: "Continue" }).click();
  await expect(p.locator("#stage-title")).toBeFocused();
  await p.getByLabel("Concentration is amount divided by volume").check();
  await p.getByRole("button", { name: "Continue" }).click();
  await p.getByLabel("Same amount, half the concentration").check();
  await expect(p.getByRole("table")).toHaveCount(0);
  await context.setOffline(true);
  await p.getByText("Commit prediction").click();
  await expect(p.getByText("Prediction recorded")).toBeVisible();
  await context.setOffline(false);
  await p.reload();
  await expect(p.getByRole("radio")).toHaveCount(0);
  const row = (name: string) =>
    p
      .getByRole("row")
      .filter({ has: p.getByRole("rowheader", { name, exact: true }) })
      .locator("td");
  await expect(row("A · mol")).toHaveText(["2", "2", "2", "2.4721"]);
  await expect(row("[A] · mol/L")).toHaveText(["2", "1", "1", "1.2361"]);
  await expect(row("Q")).toHaveText(["4", "2", "2", "4"]);
  await p.getByRole("slider").press("End");
  await expect(p.getByRole("slider")).toHaveValue("10");
  await expect(row("K")).toHaveText(["4", "4", "4", "4"]);
});
test("mobile menu focus, Hindi theme, synthetic filter and single-report print", async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 390, height: 844 });
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.goto("/");
  const menu = p.getByRole("button", { name: "Menu" });
  await menu.click();
  await expect(p.locator("nav a").first()).toBeFocused();
  await p.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await menu.click();
  await p.locator("nav").getByText("Classroom").click();
  await p.getByRole("button", { name: /Unresolved/ }).click();
  await expect(p.locator("article")).toHaveCount(1);
  await p.getByRole("button", { name: "All", exact: true }).click();
  await p.getByText("Inspect evidence").first().click();
  await p.emulateMedia({ media: "print" });
  await expect(p.getByText("Sample B", { exact: true })).toBeHidden();
  await expect(p.getByText(/Fictional example/)).toBeVisible();
  await p.emulateMedia({ media: "screen" });
  await p.getByLabel("Change theme").click();
  await p.getByText("हिन्दी", { exact: true }).click();
  await expect(p.locator("html.dark")).toHaveAttribute("lang", "hi");
  for (const width of [360, 390, 640, 768, 1024, 1440]) {
    await p.setViewportSize({ width, height: 850 });
    expect(
      await p.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
});
test("private browsing storage failures keep local answers usable", async ({
  page: p,
}) => {
  await p.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("denied", "SecurityError");
      },
    }),
  );
  await p.goto("/learn");
  await expect(p.getByText(/Storage unavailable · Memory only/)).toBeVisible();
  await expect(p.getByText(/Existing data could not be read/)).toHaveCount(0);
  await p.getByLabel("Both stay steady").check();
  await p.getByLabel("Sure", { exact: true }).check();
  await p.getByRole("button", { name: "Continue" }).click();
  await expect(p.getByLabel("Both reactions have stopped.")).toBeVisible();
});
