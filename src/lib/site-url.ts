/** Public site origin for payment return URLs (no trailing slash). */
export function getSiteOrigin(): string | null {
  const vercelProd =
    typeof process.env.VERCEL_PROJECT_PRODUCTION_URL === "string"
      ? process.env.VERCEL_PROJECT_PRODUCTION_URL.replace(/\/$/, "")
      : "";
  const vercel =
    typeof process.env.VERCEL_URL === "string"
      ? `https://${process.env.VERCEL_URL.replace(/^https?:\/\//, "").replace(/\/$/, "")}`
      : "";
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    process.env.NEXTAUTH_URL?.trim() ||
    process.env.RENDER_EXTERNAL_URL?.trim() ||
    vercelProd ||
    vercel ||
    "";
  if (!raw) return null;
  return raw.replace(/\/$/, "");
}
