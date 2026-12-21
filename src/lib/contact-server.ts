import { z } from "zod";
import { createLimiter, readJson } from "./request-limits";
import { contactMessages, contactSchema, type Inquiry } from "./contact-schema";

type SendInquiry = (inquiry: Inquiry) => Promise<boolean>;

const maxBodyBytes = 16 * 1024;

export function createContactHandler({
  send,
  clientKey = () => "local",
  now = Date.now,
}: {
  send: SendInquiry | null;
  clientKey?: (request: Request) => string;
  now?: () => number;
}) {
  const limit = createLimiter(now, 10 * 60_000, 5, 80);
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
          `Timeline: ${inquiry.timeline}`, "", inquiry.description,
        ].join("\n"),
      }),
    });
    if (!response.ok) return false;
    const result: { id?: unknown } = await response.json();
    return typeof result.id === "string" && result.id.length > 0;
  };
}
