import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const email = (process.env.ADMIN_EMAIL || "jazzz1815@gmail.com").trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD || "Admin@123456";

if (!process.env.DATABASE_URL?.trim()) {
  console.error("DATABASE_URL is required. Example:");
  console.error("  npx dotenv -e .env.local -- npm run admin:reset");
  process.exit(1);
}

const hashed = await bcrypt.hash(password, 12);

await prisma.adminUser.upsert({
  where: { email },
  create: { email, password: hashed, name: "Harivansh" },
  update: { password: hashed },
});

console.log(`Admin ready: ${email}`);
console.log("Password set from ADMIN_PASSWORD env var.");

await prisma.$disconnect();
