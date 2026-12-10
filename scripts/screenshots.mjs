import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";

const baseURL = process.env.SCREENSHOT_BASE_URL || "http://127.0.0.1:3000";
const folder = "artifacts/screenshots";
const sizes = [[1440, 900], [768, 1024], [390, 844]];
await mkdir(folder, { recursive: true });
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || undefined });
const observations = [];

try {
  for (const [width, height] of sizes) {
    const page = await browser.newPage({ baseURL, viewport: { width, height } });
    const browserErrors = [];
    page.on("pageerror", (error) => browserErrors.push(error.message));
    page.on("console", (message) => { if (message.type() === "error" || message.type() === "warning") browserErrors.push(message.text()); });
    await page.addInitScript(() => {
      window.metrics = { lcp: 0, cls: 0, longTasks: 0 };
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) window.metrics.lcp = entry.startTime;
      }).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.metrics.cls += entry.value;
      }).observe({ type: "layout-shift", buffered: true });
      new PerformanceObserver((list) => {
        window.metrics.longTasks += list.getEntries().length;
      }).observe({ type: "longtask", buffered: true });
    });
    const response = await page.goto("/", { waitUntil: "networkidle" });
    if (!response?.ok()) throw new Error(`Homepage returned ${response?.status()}`);
    await page.evaluate(() => document.fonts.ready);
    await page.locator("[data-hero-name]").first().waitFor();
    await page.waitForFunction(() => {
      const name = document.querySelector("[data-hero-name]");
      const copy = document.querySelector(".hero-rail");
      return name && copy && Math.abs(new DOMMatrix(getComputedStyle(name).transform).m42) < 0.5
        && Number(getComputedStyle(copy).opacity) > 0.999;
    });
    await page.screenshot({ path: `${folder}/home-${width}.png` });
    observations.push({ viewport: width, ...await page.evaluate(() => ({
      ...window.metrics,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      jsBytes: performance.getEntriesByType("resource").filter((entry) => new URL(entry.name).pathname.endsWith(".js"))
        .reduce((total, entry) => total + entry.encodedBodySize, 0),
    })), browserErrors });

    await page.locator("[data-featured-slide] img").evaluateAll(async (images) => {
      for (const image of images) image.loading = "eager";
      await Promise.all(images.map((image) => image.decode()));
    });

    if (width === 1440) {
      const region = page.locator("[data-featured-region]");
      const box = await region.boundingBox();
      const pinInset = await page.locator("[data-header]").evaluate((header) => header.offsetHeight + 12);
      const widths = await page.locator("[data-featured-track]").evaluate((track) => [track.scrollWidth, track.clientWidth]);
      for (const position of [0, 1, 2]) {
        await page.evaluate((y) => window.scrollTo(0, y), box.y - pinInset + (widths[0] - widths[1]) * position / 2);
        await page.waitForTimeout(550);
        await page.screenshot({ path: `${folder}/featured-${position + 1}-1440.png` });
      }
    }

    if (width === 390) {
      await page.getByRole("button", { name: "Open menu" }).click();
      await page.waitForFunction(() => {
        const menu = document.querySelector("#site-nav");
        return menu && Number(getComputedStyle(menu).opacity) > 0.99;
      });
      await page.screenshot({ path: `${folder}/menu-${width}.png` });
      await page.getByRole("button", { name: "Close menu" }).click();
    }

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.waitForFunction(() => !document.querySelector(".is-pinned"));
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: `${folder}/homepage-full-${width}.png`, fullPage: true });
    for (const [name, selector] of [["work", "#work"], ["experience", "#experience"], ["toolkit", ".toolkit"], ["contact", "#contact"]]) {
      await page.locator(selector).evaluate((section) => section.scrollIntoView({ block: "start" }));
      await page.screenshot({ path: `${folder}/${name}-${width}.png` });
    }
    if (width === 390) await page.locator(".contact-main").screenshot({ path: `${folder}/form-${width}.png` });
    const detail = await page.goto("/work/fyp-media", { waitUntil: "networkidle" });
    if (!detail?.ok()) throw new Error(`FYP Media case study returned ${detail?.status()}`);
    await page.locator(".case-study .project-plate img").evaluate((image) => image.decode());
    await page.screenshot({ path: `${folder}/case-study-${width}.png` });
    await page.close();
  }
} finally {
  await browser.close();
}

await writeFile(`${folder}/observations.json`, JSON.stringify(observations, null, 2) + "\n");
console.log(`Saved browser screenshots and observations to ${folder}`);
