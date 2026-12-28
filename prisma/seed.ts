import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { profile, siteDefaults, skillGroups, experiences, projects, education } from "../src/lib/profile";

const onHosted =
  process.env.VERCEL === "1" ||
  process.env.RENDER === "true" ||
  Boolean(process.env.RENDER_SERVICE_ID) ||
  Boolean(process.env.RENDER_EXTERNAL_URL);

let databaseUrl = process.env.DATABASE_URL?.trim();
if (!databaseUrl) {
  if (onHosted) throw new Error("DATABASE_URL required for seed on Vercel/Render");
  databaseUrl = "postgresql://postgres:postgres@127.0.0.1:5433/portfolio";
}
if (!process.env.DATABASE_URL) process.env.DATABASE_URL = databaseUrl;

const prisma = new PrismaClient({
  datasources: { db: { url: databaseUrl } },
});

async function main() {
  // Admin user — create on first seed; on hosted deploys sync password from ADMIN_PASSWORD
  const adminEmail = (process.env.ADMIN_EMAIL || profile.email).trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "Admin@123456";
  const existingAdmin = await prisma.adminUser.findUnique({ where: { email: adminEmail } });
  const hashed = await bcrypt.hash(adminPassword, 12);

  if (!existingAdmin) {
    await prisma.adminUser.create({
      data: { email: adminEmail, password: hashed, name: profile.name },
    });
    console.log(`Admin created: ${adminEmail}`);
  } else if (onHosted || process.env.SYNC_ADMIN_PASSWORD === "true") {
    await prisma.adminUser.update({
      where: { email: adminEmail },
      data: { password: hashed },
    });
    console.log(`Admin password synced for: ${adminEmail}`);
  }

  // Site config
  if ((await prisma.siteConfig.count()) === 0) {
    const { id: _id, ...data } = siteDefaults;
    await prisma.siteConfig.create({ data });
    console.log("Site config seeded.");
  }

  // Skills
  if ((await prisma.skill.count()) === 0) {
    await prisma.skill.createMany({
      data: Object.entries(skillGroups).flatMap(([category, names]) =>
        names.map((name, i) => ({ category, name, order: i + 1 }))
      ),
    });
    console.log("Skills seeded.");
  }

  // Projects
  if ((await prisma.project.count()) === 0) {
    await prisma.project.createMany({
      data: projects.map((p, i) => ({ ...p, techStack: JSON.stringify(p.techStack), featured: true, order: i + 1 })),
    });
    console.log("Projects seeded.");
  }

  // Experience
  if ((await prisma.experience.count()) === 0) {
    await prisma.experience.createMany({
      data: experiences.map((e, i) => ({ ...e, skills: JSON.stringify(e.skills), order: i + 1 })),
    });
    console.log("Experience seeded.");
  }

  // Education (the resume lists completion years only)
  if ((await prisma.education.count()) === 0) {
    await prisma.education.createMany({
      data: education.map((e, i) => ({ ...e, startYear: "", order: i + 1 })),
    });
    console.log("Education seeded.");
  }

  console.log("✓ Seed complete.");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
