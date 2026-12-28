const crypto = require("crypto");

function trimStr(value) {
  return typeof value === "string" ? value.trim() : "";
}

function isHostedDeploy() {
  const onRender =
    process.env.RENDER === "true" ||
    trimStr(process.env.RENDER_EXTERNAL_URL) !== "" ||
    trimStr(process.env.RENDER_SERVICE_NAME) !== "" ||
    trimStr(process.env.RENDER_EXTERNAL_HOSTNAME) !== "";
  const onVercel =
    process.env.VERCEL === "1" || trimStr(process.env.VERCEL_URL) !== "";
  return onRender || onVercel;
}

/**
 * NextAuth rejects production without NEXTAUTH_SECRET. Derive a stable secret on Vercel/Render
 * when unset — rotate anytime by setting NEXTAUTH_SECRET explicitly.
 */
function ensureNextAuthSecret() {
  const fromEnv =
    trimStr(process.env.NEXTAUTH_SECRET) || trimStr(process.env.AUTH_SECRET);
  if (fromEnv) {
    process.env.NEXTAUTH_SECRET = fromEnv;
    process.env.AUTH_SECRET = fromEnv;
    return fromEnv;
  }

  if (isHostedDeploy()) {
    const materialParts = [
      process.env.RENDER_SERVICE_NAME,
      process.env.RENDER_EXTERNAL_URL,
      process.env.RENDER_EXTERNAL_HOSTNAME,
      process.env.RENDER_SERVICE_ID,
      process.env.VERCEL_URL,
      process.env.VERCEL_PROJECT_ID,
      process.env.VERCEL_ENV,
      process.env.DATABASE_URL,
    ];
    let material = materialParts.filter(Boolean).join("|");
    if (!material) {
      material = ["hosted", process.env.PORT, process.env.HOSTNAME].filter(Boolean).join("|");
    }
    if (material) {
      const derived = crypto.createHash("sha256").update(material).digest("base64url");
      process.env.NEXTAUTH_SECRET = derived;
      process.env.AUTH_SECRET = derived;
      return derived;
    }
  }

  if (process.env.NODE_ENV !== "production") {
    const devSecret = "dev-nextauth-secret-not-for-production";
    process.env.NEXTAUTH_SECRET = devSecret;
    process.env.AUTH_SECRET = devSecret;
    return devSecret;
  }

  return "";
}

const resolvedAuthSecret = ensureNextAuthSecret();

/** Resolve public URLs from env or platform defaults (Vercel / Render). */
function resolvePublicUrls() {
  const fromRender = trimStr(process.env.RENDER_EXTERNAL_URL).replace(/\/$/, "");
  const fromVercelProd = trimStr(process.env.VERCEL_PROJECT_PRODUCTION_URL).replace(/\/$/, "");
  const fromVercel = trimStr(process.env.VERCEL_URL).replace(/\/$/, "");
  const inferred =
    fromRender ||
    fromVercelProd ||
    (fromVercel ? `https://${fromVercel.replace(/^https?:\/\//, "")}` : "");

  const existingSite =
    trimStr(process.env.NEXT_PUBLIC_SITE_URL).replace(/\/$/, "") ||
    trimStr(process.env.NEXTAUTH_URL).replace(/\/$/, "");

  const site = (existingSite || inferred).replace(/\/$/, "");
  const nextAuthUrl = (trimStr(process.env.NEXTAUTH_URL).replace(/\/$/, "") || site).replace(
    /\/$/,
    "",
  );

  /** @type {Record<string, string>} */
  const out = {};
  if (site) {
    process.env.NEXT_PUBLIC_SITE_URL = site;
    out.NEXT_PUBLIC_SITE_URL = site;
  }
  if (nextAuthUrl) {
    process.env.NEXTAUTH_URL = nextAuthUrl;
    out.NEXTAUTH_URL = nextAuthUrl;
  }
  return out;
}

const resolvedPublicUrls = resolvePublicUrls();

/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    ...(resolvedAuthSecret && {
      NEXTAUTH_SECRET: resolvedAuthSecret,
      AUTH_SECRET: resolvedAuthSecret,
    }),
    ...resolvedPublicUrls,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
};

module.exports = nextConfig;
