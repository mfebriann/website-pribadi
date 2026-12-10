import { z } from "zod";
import { contactMessages, contactSchema, type Inquiry } from "./contact-schema";

type SendInquiry = (inquiry: Inquiry) => Promise<boolean>;

const windowMs = 10 * 60_000;
const maxPerClient = 5;
const maxPerWindow = 80;
const maxBodyBytes = 16 * 1024;

function createLimiter(now: () => number) {
  const clients = new Map<string, number>();
  let windowEnd = 0;
  let total = 0;

  return (client: string) => {
    const time = now();
    if (time >= windowEnd) {
      windowEnd = time + windowMs;
      total = 0;
      clients.clear();
    }
    const count = clients.get(client) ?? 0;
    const retryAfter = total >= maxPerWindow || count >= maxPerClient ? Math.ceil((windowEnd - time) / 1000) : 0;
    if (retryAfter > 0) return retryAfter;
    clients.set(client, count + 1);
    total += 1;
    return 0;
  };
}

async function readJson(request: Request) {
  if (!request.body) throw new Error("Missing request body");
  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let text = "";
  try {
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) break;
      size += chunk.value.byteLength;
      if (size > maxBodyBytes) {
        await reader.cancel();
        throw new RangeError("Request body too large");
      }
      text += decoder.decode(chunk.value, { stream: true });
    }
    return JSON.parse(text + decoder.decode()) as unknown;
  } finally {
    reader.releaseLock();
  }
}

export function createContactHandler({
  send,
  clientKey = () => "local",
  now = Date.now,
}: {
  send: SendInquiry | null;
  clientKey?: (request: Request) => string;
  now?: () => number;
}) {
  const limit = createLimiter(now);
  return async (request: Request) => {
    const respond = (message: string, status: number) => Response.json({ message }, { status });
    if (request.headers.get("sec-fetch-site") === "cross-site") return respond(contactMessages.error, 403);
    if (request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() !== "application/json") {
      return respond(contactMessages.error, 415);
    }
    if (Number(request.headers.get("content-length")) > maxBodyBytes) return respond(contactMessages.error, 413);

    let body: unknown;
    try {
      body = await readJson(request);
    } catch (error) {
      return respond(contactMessages.error, error instanceof RangeError ? 413 : 400);
    }
    const result = contactSchema.safeParse(body);
    if (!result.success) {
      return Response.json({ message: contactMessages.invalid, fields: z.flattenError(result.error).fieldErrors }, { status: 422 });
    }
    if (result.data.companyWebsite) return respond(contactMessages.error, 400);
    if (!send) return respond(contactMessages.unavailable, 503);

    const retryAfter = limit(clientKey(request));
    if (retryAfter > 0) {
      return Response.json({ message: contactMessages.limited }, { status: 429, headers: { "Retry-After": String(retryAfter) } });
    }
    try {
      if (await send(result.data)) return respond(contactMessages.success, 200);
    } catch {
      // Keep provider details and inquiry content out of the public response and logs.
    }
    return respond(contactMessages.error, 502);
  };
}

export function getContactConfig() {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const to = process.env.CONTACT_TO_EMAIL?.trim();
  const from = process.env.CONTACT_FROM_EMAIL?.trim();
  const email = z.email();
  if (!apiKey || !to || !from || !email.safeParse(to).success || !email.safeParse(from).success) return null;
  return { apiKey, to, from };
}

export function createResendSender(config: NonNullable<ReturnType<typeof getContactConfig>>): SendInquiry {
  return async (inquiry) => {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${config.apiKey}`, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(10_000),
      body: JSON.stringify({
        from: config.from,
        to: [config.to],
        reply_to: inquiry.email,
        subject: "New portfolio inquiry",
        text: [
          `Name: ${inquiry.name}`, `Email: ${inquiry.email}`, `Project: ${inquiry.projectType}`,
          `Budget: ${inquiry.budget || "Unspecified"}`, `Timeline: ${inquiry.timeline}`, "", inquiry.description,
        ].join("\n"),
      }),
    });
    if (!response.ok) return false;
    const result: { id?: unknown } = await response.json();
    return typeof result.id === "string" && result.id.length > 0;
  };
}
