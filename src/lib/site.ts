export function getSiteOrigin() {
  // Preview URLs should remain unindexed even if a production origin is inherited.
  const environment = process.env.VERCEL_ENV;
  if (environment && environment !== "production") return undefined;
  const configuredOrigin = process.env.SITE_URL?.trim();
  const productionOrigin = environment === "production" ? "https://mfebriann.com" : "";
  try {
    const url = new URL(configuredOrigin || productionOrigin);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.pathname !== "/" || url.search || url.hash) return undefined;
    return new URL(url.origin);
  } catch {
    return undefined;
  }
}
