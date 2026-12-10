import { expect, test } from "@playwright/test";
import { createContactHandler, createResendSender } from "../src/lib/contact-server";
import { contactMessages, type Inquiry } from "../src/lib/contact-schema";

const inquiry = {
  name: "Portfolio Test", email: "test@example.com", projectType: "Website / web app",
  timeline: "Flexible", description: "A local test inquiry.",
} satisfies Inquiry;
const request = (body: string) => new Request("http://localhost/api/contact", {
  method: "POST", headers: { "Content-Type": "application/json" }, body,
});
const valid = () => request(JSON.stringify(inquiry));

test("rejects invalid, oversized, cross-site, and automated submissions before delivery", async () => {
  let delivered = 0;
  const handler = createContactHandler({ send: async () => { delivered += 1; return true; } });
  const invalid = await handler(request(JSON.stringify({ ...inquiry, email: "bogus", description: " " })));
  expect(invalid.status).toBe(422);
  expect(await invalid.json()).toMatchObject({ fields: { email: ["Enter a valid email address."], description: ["Describe your project."] } });
  expect((await handler(request("{broken"))).status).toBe(400);
  expect((await handler(request(JSON.stringify({ name: "x".repeat(17000) })))).status).toBe(413);
  const crossSite = valid();
  crossSite.headers.set("sec-fetch-site", "cross-site");
  expect((await handler(crossSite)).status).toBe(403);
  expect((await handler(request(JSON.stringify({ ...inquiry, companyWebsite: "https://example.com" })))).status).toBe(400);
  expect(delivered).toBe(0);
});

test("returns explicit unavailable, failed, and confirmed send responses", async () => {
  const unavailable = await createContactHandler({ send: null })(valid());
  expect(unavailable.status).toBe(503);
  expect(await unavailable.json()).toEqual({ message: contactMessages.unavailable });
  const failed = await createContactHandler({ send: async () => { throw new Error("Private provider details"); } })(valid());
  expect(failed.status).toBe(502);
  expect(await failed.json()).toEqual({ message: contactMessages.error });
  const sent = await createContactHandler({
    send: async (data) => { expect(data.email).toBe(inquiry.email); return true; },
  })(valid());
  expect(sent.status).toBe(200);
  expect(await sent.json()).toEqual({ message: contactMessages.success });
});

test("expires its per-client rate limit without retaining inquiries", async () => {
  let time = 1;
  const handler = createContactHandler({ send: async () => true, now: () => time });
  for (let count = 0; count < 5; count += 1) expect((await handler(valid())).status).toBe(200);
  const limited = await handler(valid());
  expect(limited.status).toBe(429);
  expect(limited.headers.get("retry-after")).toBe("600");
  time += 600_000;
  expect((await handler(valid())).status).toBe(200);
});

test("Resend adapter waits for a provider message ID and uses the sender as reply-to", async () => {
  const realFetch = globalThis.fetch;
  const sender = createResendSender({ apiKey: "mock-key", to: "to@example.com", from: "from@example.com" });
  try {
    globalThis.fetch = async (input, options) => {
      expect(input).toBe("https://api.resend.com/emails");
      const message = JSON.parse(String(options?.body));
      expect(message).toMatchObject({ reply_to: inquiry.email, to: ["to@example.com"] });
      expect(message.text).not.toContain("Budget:");
      return Response.json({ id: "mock-message-id" });
    };
    expect(await sender(inquiry)).toBe(true);
    globalThis.fetch = async () => Response.json({});
    expect(await sender(inquiry)).toBe(false);
    globalThis.fetch = async () => Response.json({}, { status: 400 });
    expect(await sender(inquiry)).toBe(false);
  } finally {
    globalThis.fetch = realFetch;
  }
});
