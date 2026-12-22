import { isIP } from "node:net";
import { z } from "zod";
import { askPortfolio } from "@/lib/ask-server";
import { createLimiter, readJson } from "@/lib/request-limits";

const schema = z.object({
  question: z.string().trim().min(1).max(400),
  language: z.enum(["en", "id"]).optional(),
  previous: z.array(z.string().max(80)).max(3).default([]),
  seen: z.array(z.string().max(80)).max(60).optional(),
});
const limit = createLimiter(Date.now, 60_000, 15, 100);

export async function POST(request: Request) {
  if (request.headers.get("sec-fetch-site") === "cross-site") return new Response(null, { status: 403 });
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
    return new Response(null, { status: 415 });
  }
  let body: unknown;
  try {
    body = await readJson(request);
  } catch (error) {
    return new Response(null, { status: error instanceof RangeError ? 413 : 400 });
  }
  const input = schema.safeParse(body);
  if (!input.success) return new Response(null, { status: 422 });
  const ip = process.env.VERCEL === "1" && request.headers.get("x-vercel-forwarded-for")?.trim();
  const retry = limit(ip && isIP(ip) ? ip : "local");
  if (retry) return new Response(null, { status: 429, headers: { "Retry-After": String(retry) } });
  const answer = await askPortfolio(input.data.question, input.data.previous, request.signal, input.data.language, input.data.seen);
  return Response.json(answer, { headers: { "Cache-Control": "no-store" } });
}
