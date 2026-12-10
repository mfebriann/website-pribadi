import { isIP } from "node:net";
import { createContactHandler, createResendSender, getContactConfig } from "@/lib/contact-server";

export const runtime = "nodejs";

const config = getContactConfig();
export const POST = createContactHandler({
  send: config ? createResendSender(config) : null,
  clientKey(request) {
    const ip = process.env.VERCEL === "1" ? request.headers.get("x-vercel-forwarded-for")?.trim() : undefined;
    return ip && isIP(ip) ? ip : "local";
  },
});
