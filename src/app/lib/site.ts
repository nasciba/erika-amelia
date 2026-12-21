const configuredSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : undefined);

if (!configuredSiteUrl && process.env.NODE_ENV === "production") {
  throw new Error(
    "Set NEXT_PUBLIC_SITE_URL or VERCEL_PROJECT_PRODUCTION_URL to the production site URL.",
  );
}

export const siteUrl = new URL(configuredSiteUrl ?? "http://localhost:3000");
