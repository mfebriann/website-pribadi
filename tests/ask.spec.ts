import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { retrieve } from "../src/lib/portfolio-search";
import { experienceDuration } from "../src/lib/experience-duration";
import { askPortfolio } from "../src/lib/ask-server";
import { projects, projectPath } from "../src/data/projects";
import { experience } from "../src/data/portfolio";

test("Groq generation preserves portfolio sources and falls back when the free quota is exhausted", async () => {
  const env = { ...process.env };
  const fetchBefore = globalThis.fetch;
  const question = "Tell me about Youtz Media Bot";
  try {
    process.env.VERCEL = "1";
    delete process.env.ASK_CHAT_URL;
    delete process.env.ASK_MODEL;
    process.env.ASK_API_KEY = "test-key";
    let requestBody;
    let authorization;
    let endpoint;
    globalThis.fetch = async (url, options) => {
      endpoint = url;
      requestBody = JSON.parse(String(options?.body));
      authorization = new Headers(options?.headers).get("Authorization");
      return Response.json({ choices: [{ message: { content: "Youtz Media Bot is a Telegram publishing bot." } }] });
    };
    const ask = () => askPortfolio(question, [], new AbortController().signal);
    const generated = await ask();
    expect(endpoint).toBe("https://api.groq.com/openai/v1/chat/completions");
    expect(requestBody).toMatchObject({ model: "openai/gpt-oss-20b", reasoning_effort: "low", include_reasoning: false });
    expect(authorization).toBe("Bearer test-key");
    expect(generated.generated).toBe(true);
    expect(generated.sources).toEqual(retrieve(question).sources);

    globalThis.fetch = async () => new Response(null, { status: 429 });
    expect(await ask()).toEqual(retrieve(question));
  } finally {
    globalThis.fetch = fetchBefore;
    process.env = env;
  }
});

test("semantic lookup uses portfolio evidence for unfamiliar phrasing in both languages", async () => {
  const env = { ...process.env };
  const fetchBefore = globalThis.fetch;
  try {
    process.env.ASK_CHAT_URL = "https://api.groq.com/openai/v1/chat/completions";
    process.env.ASK_MODEL = "openai/gpt-oss-20b";
    process.env.ASK_API_KEY = "test-key";
    const signal = new AbortController().signal;
    globalThis.fetch = async (_url, options) => {
      const body = JSON.parse(String(options?.body));
      expect(body.reasoning_effort).toBe("medium");
      const { question, entries } = JSON.parse(body.messages[1].content) as {
        question: string; entries: { id: number; text: string }[];
      };
      const entry = entries.find(entry => entry.text.startsWith("Youtz Media Bot —"));
      const selection = question.includes("Jupiter") ? { exact: [9999], related: [] } :
        question.includes("newsroom") ? { exact: [], related: [entry?.id] } : { exact: [entry?.id], related: [] };
      return Response.json({ choices: [{ message: { content: JSON.stringify(selection) } }] });
    };
    for (const [question, language, excerpt] of [
      ["Pernah bikin alat yang nyambungin naskah ke medsos?", "id", "tautan Google Docs"],
      ["Has he helped a newsroom get copy onto its feeds?", "en", "Google Docs link"],
      ["Can he turn a writer’s manuscript into something ready to go live on socials?", "en", "Google Docs link"],
    ]) {
      expect(retrieve(question).sources).toEqual([]);
      const answer = await askPortfolio(question, [], signal);
      expect(answer.language).toBe(language);
      expect(answer.text).toContain(excerpt);
      if (question.includes("newsroom")) expect(answer.text).toContain("A related example");
      expect(answer.sources).toEqual([{ label: "Youtz Media Bot", href: "/work/youtz-media-bot" }]);
    }
    expect((await askPortfolio("What is the weather on Jupiter?", [], signal)).sources).toEqual([]);
  } finally {
    globalThis.fetch = fetchBefore;
    process.env = env;
  }
});

test("toolkit selection keeps only relevant portfolio categories and preserves their source", async () => {
  const env = { ...process.env };
  const fetchBefore = globalThis.fetch;
  try {
    process.env.ASK_CHAT_URL = "https://api.groq.com/openai/v1/chat/completions";
    process.env.ASK_MODEL = "openai/gpt-oss-20b";
    const signal = new AbortController().signal;
    globalThis.fetch = async (_url, options) => {
      const body = JSON.parse(String(options?.body));
      const { question, categories } = JSON.parse(body.messages[1].content) as {
        question: string; categories: { id: number; detail: string }[];
      };
      const ids = question.includes("whole toolkit") ? categories.map(category => category.id)
        : categories.filter(category => category.detail.includes("MySQL")).map(category => category.id);
      return Response.json({ choices: [{ message: { content: JSON.stringify(ids) } }] });
    };
    for (const [question, language, title] of [
      ["Stack apa yang dipakai untuk menangani backend dan basis data?", "id", "Backend dan basis data"],
      ["What tools does he use behind the interface for server logic and data storage?", "en", "Backend & Database"],
    ]) {
      const answer = await askPortfolio(question, [], signal);
      expect(answer.language).toBe(language);
      expect(answer.items).toEqual([{ title, detail: "Laravel, Node.js, MySQL" }]);
      expect(answer.sources.map(source => source.href)).toEqual(["/#toolkit"]);
    }
    expect((await askPortfolio("Show me his whole toolkit", [], signal)).items).toHaveLength(4);
  } finally {
    globalThis.fetch = fetchBefore;
    process.env = env;
  }
});

test("alternative follow-ups exclude previously shown and explicitly named portfolio entries", async ({ request }) => {
  const ask = async (question: string, previous: string[] = [], seen: string[] = []) => {
    const response = await request.post("/api/ask", { data: { question, previous, seen } });
    expect(response.ok()).toBe(true);
    return response.json();
  };
  const erp = await ask("kalo project erp ada gak?");
  expect(erp.sources[0].label).toBe("PT Sukses Kreasindo Sanjaya");
  const projects = await ask("selain itu project apalagi?", [erp.sources[0].label]);
  expect(projects.sources.map((source: { href: string }) => source.href)).toEqual([
    "/work/fyp-media", "/work/youtz-media", "/work/xrun-mobile",
  ]);
  const firstTitles = projects.items.map((item: { title: string }) => item.title);
  const next = await ask("Any more projects?", firstTitles, firstTitles);
  expect(next.items[0].title).toBe("David Wijaya");
  expect(next.items.every((item: { title: string }) => !firstTitles.includes(item.title))).toBe(true);
  const roles = await ask("selain di sukses kreasindo sanjaya, kerja dimana lagi?");
  expect(roles.items.map((item: { title: string }) => item.title)).toEqual(["DB Klik", "Youtz Media", "XRUN LLC"]);
  expect(roles.sources).toEqual([{ label: "Pengalaman", href: "/#experience" }]);
});

test("repeated requests for more projects cover the portfolio once and report exhaustion", () => {
  for (const { question, language, exhausted } of [
    { question: "ada proyek lain lagi?", language: "id", exhausted: "Semua proyek di portofolio sudah ditampilkan." },
    { question: "Any more projects?", language: "en", exhausted: "All portfolio projects have been shown." },
  ] as const) {
    const seen: string[] = [];
    const expected = projects.map(project => projectPath(project.slug));
    for (let offset = 0; offset < expected.length; offset += 3) {
      const answer = retrieve(question, seen.slice(-3), language, seen);
      expect(answer.language).toBe(language);
      expect(answer.sources.map(source => source.href)).toEqual(expected.slice(offset, offset + 3));
      const titles = answer.items.map(item => item.title);
      expect(titles.every(title => !seen.includes(title))).toBe(true);
      seen.push(...titles);
    }
    expect(seen).toHaveLength(projects.length);
    expect(retrieve(question, seen.slice(-3), language, seen)).toMatchObject({ text: exhausted, sources: [], items: [] });
  }
});

test("repeated where-else questions cover past employers once in both languages", () => {
  const pastEmployers = experience.filter(role => !role.current).map(role => role.company);
  for (const [question, language, exhausted] of [
    ["pernah kerja di mana lagi?", "id", "Semua pekerjaan sebelumnya di portofolio sudah ditampilkan."],
    ["Where else has he worked?", "en", "All previous roles in the portfolio have been shown."],
  ] as const) {
    const seen: string[] = [];
    for (let offset = 0; offset < pastEmployers.length; offset += 3) {
      const answer = retrieve(question, seen.slice(-3), "en", seen);
      expect(answer.language).toBe(language);
      expect(answer.sources.map(source => source.href)).toEqual(["/#experience"]);
      const titles = answer.items.map(item => item.title);
      expect(titles).toEqual(pastEmployers.slice(offset, offset + 3));
      seen.push(...titles);
    }
    expect(retrieve(question, seen.slice(-3), language, seen)).toMatchObject({ text: exhausted, sources: [], items: [] });
  }
});

test("career length counts overlapping months once and answers in the visitor’s language", () => {
  const dates = ["Jan 2022–Mar 2022", "Mar 2022–May 2022", "Jul 2022–Present", "Aug 2022–Sep 2022"];
  const now = new Date("2023-03-01T00:00:00Z");
  expect(experienceDuration(dates, "id", now)).toContain("1 tahun 1 bulan");
  expect(experienceDuration(dates, "en", now)).toContain("1 year and 1 month");
  const answer = retrieve("udah berapa tahun pengalamannya?", ["GitHub"]);
  expect(answer.text).toContain("Januari 2022");
  expect(answer.sources).toEqual([{ label: "Pengalaman", href: "/#experience" }]);
  expect(retrieve("How many years of experience does Febrian have as a software engineer?").text).toContain("January 2022");
  expect(retrieve("How long did Febrian work at DB Klik?").text).not.toContain("January 2022");
  expect(retrieve("How many years of Rust experience does he have?").sources).toEqual([]);
});

test("search grounds answers in project or role data and abstains on missing facts", () => {
  expect(retrieve("What projects has Febrian worked on?").sources.map(s => s.href)).toEqual([
    "/work/fyp-media", "/work/youtz-media", "/work/xrun-mobile",
  ]);
  expect(retrieve("What did Febrian build at DB Klik?").text).toContain("MySQL");
  expect(retrieve("Apa teknologi yang dipakai di XRUN Mobile?").text).toContain("React Native");
  expect(retrieve("What was his role there?", ["DB Klik"]).text).toContain("Fullstack Developer");
  expect(retrieve("What is his current role?").text).toContain("PT Sukses Kreasindo Sanjaya");
  expect(retrieve("What is his salary?").sources).toEqual([]);
  expect(retrieve("Which projects use Rust?").sources).toEqual([]);
});

test("project questions with conversational Indonesian get featured projects and sources", async ({ request }) => {
  for (const question of [
    "project yang dibuat ap aja?",
    "project yang udah dibuat apa aja?",
  ]) {
    const response = await request.post("/api/ask", { data: { question, language: "en" } });
    expect(response.ok()).toBe(true);
    expect(await response.json()).toMatchObject({
      language: "id",
      items: [{ title: "FYP Media" }, { title: "Youtz Media" }, { title: "XRUN Mobile" }],
      sources: [{ href: "/work/fyp-media" }, { href: "/work/youtz-media" }, { href: "/work/xrun-mobile" }],
    });
  }
  expect(retrieve("Project Rust yang udah dibuat apa aja?").sources).toEqual([]);
});

test("common bilingual paraphrases route to the relevant portfolio sections", () => {
  for (const question of ["Proyek apa aja yang lu bikin?", "Projectnya yang pernah digarap apa aja sih?", "What kinds of projects has he shipped?"]) {
    expect(retrieve(question).items[0]?.title).toBe("FYP Media");
  }
  expect(retrieve("Stacknya apa nih?").sources[0]?.href).toBe("/#toolkit");
  expect(retrieve("Gimana cara kolab bareng?").sources.some(source => source.href === "/#contact")).toBe(true);
  expect(retrieve("Can I see your curriculum vitae?").sources[0]?.label).toBe("CV");
  expect(retrieve("Project Laravel yang ngerjain apa aja?").sources[0]?.href).toBe("/work/fyp-media");
});

test("profile and contact answers switch languages and preserve the public email", async ({ request }) => {
  const ask = async (question: string, language: string) => {
    const response = await request.post("/api/ask", { data: { question, language } });
    expect(response.ok()).toBe(true);
    return response.json();
  };
  const profile = await ask("Siapa Muhammad Febrian?", "en");
  expect(profile.language).toBe("id");
  expect(profile.text).toContain("berbasis di Jakarta");
  expect(profile.sources[0].href).toBe("/#about");
  const contact = await ask("What is his email address?", "id");
  expect(contact.language).toBe("en");
  expect(contact.text).toContain("muhammadfebriyan86@gmail.com");
  expect(contact.sources[0].href).toBe("mailto:muhammadfebriyan86@gmail.com");
  expect((await ask("Apa alamat emailnya?", "en")).text).toContain("Kirim email ke");
  expect((await ask("CV?", "id")).text).toContain("mengunduh");
  expect(retrieve("Apa latar belakang pendidikannya?").text).toContain("SMK Negeri 54 Jakarta");
  expect(retrieve("Bagaimana pengalaman kerja Febrian?").items.length).toBeGreaterThan(0);
  expect(retrieve("Berapa gaji Febrian?").text).toContain("belum tersedia");
});

test("Ask Febrian handles mobile chat, sources, minimize and reset", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const launcher = page.getByRole("button", { name: "Ask Febrian" });
  await launcher.click();
  const dialog = page.getByRole("dialog");
  await dialog.getByText("Explore projects").click();
  await expect(dialog.getByRole("link", { name: "FYP Media" })).toHaveAttribute("href", "/work/fyp-media");
  await expect(dialog.getByRole("link")).toHaveCount(3);
  const report = await new AxeBuilder({ page }).include(".ask").analyze();
  expect(report.violations.map(v => v.id)).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(launcher).toBeFocused();
  await launcher.click();
  await expect(dialog.getByRole("link")).toHaveCount(3);
  await dialog.getByRole("button", { name: "New chat" }).click();
  await expect(dialog.getByRole("link")).toHaveCount(0);
  await dialog.getByRole("textbox").fill("Where can I contact Febrian?");
  await page.keyboard.press("Enter");
  await expect(dialog.getByRole("link", { name: "Contact" })).toHaveAttribute("href", "/#contact");
  await dialog.getByRole("button", { name: "Minimize chat" }).click();
  await expect(dialog).toBeHidden();
});

test("the navbar language applies to pages and the chat, and persists across tabs", async ({ page, context }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "Bahasa Indonesia" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "id");
  await expect(page.getByRole("link", { name: "Kontak", exact: true })).toBeVisible();
  const audit = await new AxeBuilder({ page }).analyze();
  expect(audit.violations.map(issue => issue.id)).toEqual([]);
  await page.getByRole("link", { name: "Proyek", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Karya pilihan" })).toBeVisible();
  await page.getByRole("link", { name: /FYP Media/ }).click();
  await expect(page.getByText("Kontribusi saya")).toBeVisible();
  const other = await context.newPage();
  await other.goto("/");
  await other.locator(".ask-launch").click();
  await expect(other.getByRole("button", { name: "Jelajahi proyek" })).toBeVisible();
  await other.keyboard.press("Escape");
  await other.getByRole("button", { name: "English" }).click();
  await expect(other.locator("html")).toHaveAttribute("lang", "en");
  await expect(other.getByText("Explore My Work")).toBeVisible();
});

test("chat navigation stays in this tab and New chat clears shared history", async ({ page, context }) => {
  await page.goto("/");
  await page.locator(".ask-launch").click();
  const dialog = page.getByRole("dialog");
  await dialog.getByText("How can I collaborate?").click();
  await expect(dialog.getByRole("link", { name: "Contact" })).toBeVisible();
  await page.reload();
  await expect(dialog).toBeVisible();
  await dialog.getByRole("link", { name: "Contact" }).click();
  await expect(page).toHaveURL(/\/#contact$/);
  await expect(page.locator("#contact")).toBeInViewport();
  expect(context.pages()).toHaveLength(1);
  await page.reload();
  await expect(dialog).toBeHidden();
  const other = await context.newPage();
  await other.goto("/projects");
  await other.locator(".ask-launch").click();
  await expect(other.getByRole("dialog").getByRole("link", { name: "Email" })).toBeVisible();
  await other.getByRole("dialog").getByRole("link", { name: "Contact" }).click();
  await expect(other).toHaveURL(/\/#contact$/);
  await expect(other.locator("#contact")).toBeInViewport();
  await other.locator(".ask-launch").click();
  await page.locator(".ask-launch").click();
  await other.getByRole("button", { name: "New chat" }).click();
  await expect(dialog.getByText("Explore projects")).toBeVisible();
  await page.reload();
  await expect(dialog.getByText("Explore projects")).toBeVisible();
});

test("chat rejects invalid requests before retrieval", async ({ request }) => {
  const invalid = await request.post("/api/ask", { data: { question: " ".repeat(401) } });
  expect(invalid.status()).toBe(422);
  const crossSite = await request.post("/api/ask", {
    headers: { "sec-fetch-site": "cross-site" }, data: { question: "Hello" },
  });
  expect(crossSite.status()).toBe(403);
});
