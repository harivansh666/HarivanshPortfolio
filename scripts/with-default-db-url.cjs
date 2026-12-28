"use strict";

/**
 * Prisma CLI / seed wrapper. Hosted deploys (Vercel, Render) MUST set DATABASE_URL.
 * Local fallback: Postgres in docker-compose (`docker compose up -d`, port 5433).
 */
const LOCAL_DATABASE_URL =
  "postgresql://postgres:postgres@127.0.0.1:5433/portfolio";

function isHosted() {
  return (
    process.env.VERCEL === "1" ||
    process.env.RENDER === "true" ||
    Boolean(process.env.RENDER_SERVICE_ID) ||
    Boolean(process.env.RENDER_EXTERNAL_URL)
  );
}

function isLocalDatabaseUrl(url) {
  return /^(postgresql|postgres):\/\/[^@]*@(127\.0\.0\.1|localhost)(:\d+)?\//i.test(url);
}

function failHostedDatabaseConfig(reason) {
  console.error(`
[portfolio] ${reason}

Your Vercel build cannot use a local database (127.0.0.1 / localhost).

Fix:
  1. Create a free Postgres at https://neon.tech
  2. Vercel → Project → Settings → Environment Variables
  3. Set DATABASE_URL → Neon **pooled** connection string
  4. Set DIRECT_URL   → Neon **direct** connection string
  5. Remove any localhost values, then Redeploy

Do NOT import .env.local into Vercel — it contains local-only URLs.
`);
  process.exit(1);
}

function resolveDatabaseUrl() {
  const existing = process.env.DATABASE_URL?.trim();
  if (existing) {
    if (isHosted() && isLocalDatabaseUrl(existing)) {
      failHostedDatabaseConfig("DATABASE_URL points to localhost.");
    }
    return existing;
  }

  if (isHosted()) {
    failHostedDatabaseConfig("DATABASE_URL is not set.");
  }

  return LOCAL_DATABASE_URL;
}

process.env.DATABASE_URL = resolveDatabaseUrl();
if (!process.env.DIRECT_URL?.trim()) {
  process.env.DIRECT_URL = process.env.DATABASE_URL;
}

const { spawnSync } = require("child_process");
const [, , executable, ...args] = process.argv;
if (!executable) process.exit(1);

const result = spawnSync(executable, args, {
  stdio: "inherit",
  shell: process.platform === "win32",
  env: process.env,
});
process.exit(result.status ?? 1);
