import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { homepageProjects, projects } from "../src/data/projects";
import { contactMessages } from "../src/lib/contact-schema";

async function fillInquiry(page: Page) {
  await page.getByLabel("Name", { exact: true }).fill("Portfolio Test");
  await page.getByLabel("Email", { exact: true }).fill("test@example.com");
  await page.getByLabel("Project type").selectOption("Website / web app");
  await page.getByLabel("Timeline").selectOption("Flexible");
  await page.getByLabel("Project description").fill("A test inquiry from the browser.");
}

test("homepage selection, project catalog, and case studies render with safe links", async ({ page, request }) => {
  test.setTimeout(60_000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page).toHaveTitle(/Software Engineer & Fullstack Developer/);
  await expect(page.locator(".feature")).toHaveCount(3);
  await expect(page.locator(".feature__title h4")).toHaveText(["FYP Media", "Youtz Media", "XRUN Mobile"]);
  await expect(page.locator(".more-work__list li")).toHaveCount(5);
  await expect(page.locator(".timeline li")).toHaveCount(7);
  await expect(page.locator(".toolkit-detail li")).toHaveCount(12);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
  const image = await page.locator('meta[property="og:image"]').getAttribute("content");
  const ogPath = new URL(image ?? "", "http://localhost").pathname;
  expect((await request.get(ogPath)).headers()["content-type"]).toContain("image/png");
  expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /");
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain("<loc>");
  const caseLinks = await page.locator('#work a[href^="/work/"]').evaluateAll((links) => links.map((link) => link.getAttribute("href")));
  expect(caseLinks).toEqual(homepageProjects.map(({ slug }) => `/work/${slug}`));
  await page.getByRole("link", { name: "View all projects" }).click();
  await expect(page).toHaveURL(/\/projects$/);
  await expect(page).toHaveTitle("Projects | Muhammad Febrian");
  const catalogLinks = await page.locator(".catalog-row").evaluateAll((links) => links.map((link) => link.getAttribute("href")));
  expect(catalogLinks).toEqual(projects.map(({ slug }) => `/work/${slug}`));
  await page.getByRole("link", { name: "Kumpulan Pertemanan Bot" }).click();
  await expect(page).toHaveURL(/\/work\/kumpulan-pertemanan-bot$/);
  await page.getByRole("link", { name: "All projects", exact: true }).click();
  await expect(page).toHaveURL(/\/projects$/);

  for (const { slug, title, publicLink } of projects) {
    expect((await page.goto(`/work/${slug}`))?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(`${title}.`);
    await expect(page).toHaveTitle(`${title} | Muhammad Febrian`);
    const plate = page.locator(".case-study .project-plate");
    if (["pokemon-pokedek", "random-anime-quote", "linktri"].includes(slug)) {
      await expect(plate.locator("figcaption")).toHaveText("Project image placeholder");
    } else {
      const screenshot = plate.getByRole("img");
      await expect(screenshot).toHaveAttribute("alt", /.+/);
      await expect.poll(() => screenshot.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
    }
    if (slug === "xrun-mobile") {
      await expect(plate.locator("figcaption")).toHaveText("XRUN Mobile sign-in screen");
      await expect(plate.getByRole("img")).toHaveCSS("object-fit", "contain");
    }
    if (publicLink) await expect(page.getByRole("link", { name: publicLink.label })).toHaveAttribute("href", publicLink.href);
    if (slug === "mars-law-firm") await expect(page.locator('a[href*="/panel"]')).toHaveCount(0);
  }
  expect((await request.get("/work/unknown-project")).status()).toBe(404);
  expect(errors).toEqual([]);
});

test("compact navigation scrolls through intermediate positions and reveals featured artwork", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const figure = page.locator("[data-featured-slide] .project-plate").first();
  await expect(figure).toHaveCSS("clip-path", "inset(10% 5% 12% round 5px)");
  await page.evaluate(() => {
    const work = document.getElementById("work");
    if (!work) throw new Error("Missing work section");
    const stop = work.getBoundingClientRect().top + scrollY - 64;
    const midpoints = new Set<number>();
    document.addEventListener("scroll", () => {
      if (scrollY > 32 && scrollY < stop) midpoints.add(Math.round(scrollY));
      work.dataset.steps = String(midpoints.size);
    }, { passive: true });
  });
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("navigation").getByRole("link", { name: "Work" }).click();
  await expect(page).toHaveURL(/#work$/);
  await expect.poll(() => page.locator("#work").evaluate((work) => Math.round(work.getBoundingClientRect().top))).toBe(80);
  expect(Number(await page.locator("#work").getAttribute("data-steps"))).toBeGreaterThan(2);
  await expect(page.locator("#work")).toBeFocused();
  await figure.scrollIntoViewIfNeeded();
  await expect(figure).toHaveCSS("clip-path", "inset(0% round 5px)");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(figure).toHaveCSS("clip-path", "none");

  await page.goto("/work/youtz-media");
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("navigation").getByRole("link", { name: "Contact" }).click();
  await expect(page).toHaveURL(/#contact$/);
  await expect(page.locator("#contact")).toBeFocused();
  await expect(page.locator("#contact")).toBeInViewport();
});

for (const [width, height] of [[1440, 900], [768, 1024], [390, 844]]) {
  test(`no overflow and no axe violations at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.locator(".is-pinned")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    const home = await new AxeBuilder({ page }).analyze();
    expect(home.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([]);
    await page.goto("/work/youtz-media");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    const detail = await new AxeBuilder({ page }).analyze();
    expect(detail.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([]);
    await page.goto("/projects");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    const catalog = await new AxeBuilder({ page }).analyze();
    expect(catalog.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([]);
  });
}

test("sticky header hides on scroll down and reveals on scroll up", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const header = page.locator("[data-header]");
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });
    await page.mouse.move(width / 2, 450);
    await page.mouse.wheel(0, 520);
    await expect(header).not.toBeInViewport();
    await page.mouse.wheel(0, -40);
    await expect(header).toBeInViewport({ ratio: 1 });
    expect(await header.evaluate((node) => node.getBoundingClientRect().top)).toBe(0);

    if (width === 390) {
      await page.getByRole("button", { name: "Open menu" }).click();
      await page.evaluate(() => window.scrollTo(0, 600));
      await expect(page.getByRole("navigation")).toBeInViewport();
    }
  }
});

test("mobile navigation, skip link, Escape, and toolkit work by keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  const menu = page.getByRole("button", { name: "Open menu" });
  await expect(menu).toHaveText("");
  await menu.focus();
  await page.keyboard.press("Enter");
  const close = page.getByRole("button", { name: "Close menu" });
  await expect(close).toHaveAttribute("aria-expanded", "true");
  await expect(close).toHaveText("");
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await menu.press("Enter");
  await page.getByRole("navigation").getByRole("link", { name: "Experience" }).press("Enter");
  await expect(page).toHaveURL(/#experience$/);
  await expect(page.locator("#experience")).toBeFocused();
  const category = page.locator("summary").filter({ hasText: "Backend & Database" });
  await category.press("Enter");
  await expect(page.getByText("MySQL", { exact: true })).toBeVisible();
  await category.press("Enter");
  await expect(category.locator("..")).not.toHaveAttribute("open", "");
});

test("pinned sequence follows keyboard focus, resizes, and cleans up across navigation", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator(".pin-spacer")).toHaveCount(1);
  const first = page.getByRole("link", { name: "FYP Media case study" });
  const second = page.getByRole("link", { name: "Youtz Media case study" });
  const third = page.getByRole("link", { name: "XRUN Mobile case study" });
  await page.keyboard.press("Tab");
  await first.focus();
  await page.keyboard.press("Tab");
  await expect(second).toBeFocused();
  await expect(page.locator("[data-featured-count]")).toHaveText("02");
  await expect(second).toBeInViewport({ ratio: 0.9 });
  await page.keyboard.press("Tab");
  await expect(third).toBeFocused();
  await expect(page.locator("[data-featured-count]")).toHaveText("03");
  await expect(third).toBeInViewport({ ratio: 0.9 });
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/work\/xrun-mobile$/);
  await expect(page.locator(".pin-spacer")).toHaveCount(0);
  await page.getByRole("navigation").getByRole("link", { name: "Work", exact: true }).click();
  await expect(page).toHaveURL(/#work$/);
  await expect(page.locator(".pin-spacer")).toHaveCount(1);
  await page.setViewportSize({ width: 768, height: 1024 });
  await expect(page.locator(".pin-spacer")).toHaveCount(0);
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator(".pin-spacer")).toHaveCount(1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".pin-spacer")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("content and mobile navigation remain available before JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.getByRole("navigation").getByRole("link", { name: "Work" }).click();
  await expect(page).toHaveURL(/#work$/);
  await expect(page.getByRole("link", { name: "XRUN Mobile case study" })).toBeVisible();
  await context.close();
});

test("inquiry form validates, reports unavailable, and handles mocked delivery states", async ({ page }) => {
  await page.goto("/#contact");
  await expect(page.getByLabel("Estimated budget")).toHaveCount(0);
  const send = page.getByRole("button", { name: "Send Project Inquiry" });
  await send.click();
  await expect(page.getByLabel("Name", { exact: true })).toBeFocused();
  await expect(page.getByText("Enter your name.")).toBeVisible();
  await fillInquiry(page);
  await send.click();
  await expect(page.locator(".form-status")).toHaveText(contactMessages.unavailable);
  await expect(page.getByLabel("Name", { exact: true })).toHaveValue("Portfolio Test");

  let failing = true;
  await page.route("**/api/contact", async (route) => {
    expect(route.request().postDataJSON()).toMatchObject({ email: "test@example.com" });
    await new Promise((resolve) => setTimeout(resolve, 500));
    await route.fulfill({ status: failing ? 502 : 200, json: { message: failing ? contactMessages.error : contactMessages.success } });
  });
  await send.click();
  await expect(page.getByRole("button", { name: contactMessages.pending })).toHaveAttribute("aria-disabled", "true");
  await expect(page.locator(".form-status")).toHaveText(contactMessages.error);
  await expect(page.getByLabel("Email", { exact: true })).toHaveValue("test@example.com");
  failing = false;
  await send.click();
  await expect(page.locator(".form-status")).toHaveText(contactMessages.success);
  await expect(page.getByLabel("Name", { exact: true })).toHaveValue("");
});
