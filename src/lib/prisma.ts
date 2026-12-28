import { PrismaClient } from "@prisma/client";

const LOCAL_DATABASE_URL =
  "postgresql://postgres:postgres@127.0.0.1:5433/portfolio";

function isHosted(): boolean {
  return (
    process.env.VERCEL === "1" ||
    process.env.RENDER === "true" ||
    Boolean(process.env.RENDER_SERVICE_ID) ||
    Boolean(process.env.RENDER_EXTERNAL_URL)
  );
}

/** Postgres only. On Vercel/Render, DATABASE_URL must be a hosted pooled connection string. */
function resolveDatabaseUrl(): string {
  const fromEnv = process.env.DATABASE_URL?.trim();
  if (fromEnv) return fromEnv;
  if (isHosted()) {
    throw new Error(
      "DATABASE_URL is required on the server. Add a Postgres connection string in Vercel → Environment Variables (e.g. Neon pooled URL).",
    );
  }
  return LOCAL_DATABASE_URL;
}

const databaseUrl = resolveDatabaseUrl();
if (!process.env.DATABASE_URL) process.env.DATABASE_URL = databaseUrl;

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasources: { db: { url: databaseUrl } },
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (!globalForPrisma.prisma) globalForPrisma.prisma = prisma;
