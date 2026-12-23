// Absolute base URL of the site, for social preview images and links people copy and send.
// Set NEXT_PUBLIC_SITE_URL to your domain when you deploy; on Vercel the production URL is picked up automatically.
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
