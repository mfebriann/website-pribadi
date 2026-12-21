const maxBodyBytes = 16 * 1024;

export function createLimiter(now: () => number, windowMs: number, maxPerClient: number, maxPerWindow: number) {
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

export async function readJson(request: Request) {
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
