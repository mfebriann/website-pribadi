export function getSiteOrigin() {
  // Preview URLs should remain unindexed even if a production origin is inherited.
  if (process.env.VERCEL_ENV === "preview") return undefined;
  try {
    const url = new URL(process.env.SITE_URL ?? "");
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.pathname !== "/" || url.search || url.hash) return undefined;
    return new URL(url.origin);
  } catch {
    return undefined;
  }
}
