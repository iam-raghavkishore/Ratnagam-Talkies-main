export function getPlatformOrigins(): string[] {
  const hostOrUrls = [
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.VERCEL_BRANCH_URL,
    process.env.VERCEL_URL,
    process.env.URL,
    process.env.DEPLOY_PRIME_URL,
    process.env.DEPLOY_URL,
  ];
  const origins: string[] = [];
  for (const raw of hostOrUrls) {
    const trimmed = raw?.trim();
    if (!trimmed) continue;
    const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    try {
      const origin = new URL(candidate).origin;
      if (!origins.includes(origin)) origins.push(origin);
    } catch {}
  }
  return origins;
}

export function getPublicSiteOrigin() {
  const raw = process.env.SITE_ORIGIN?.split(",")[0]?.trim();
  if (raw) {
    try { return new URL(raw).origin; }
    catch {}
  }
  return getPlatformOrigins()[0] ?? "https://ratnagamtalkies.com";
}
