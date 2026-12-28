import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function POST() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not available in production" }, { status: 403 });
  }

  try {
    const adminEmail = process.env.ADMIN_EMAIL || "jazzz1815@gmail.com";
    const adminPassword = process.env.ADMIN_PASSWORD || "Admin@123456";

    const existing = await prisma.adminUser.findUnique({ where: { email: adminEmail } });
    if (existing) {
      return NextResponse.json({ message: "Admin already exists", email: adminEmail });
    }

    const hashed = await bcrypt.hash(adminPassword, 12);
    await prisma.adminUser.create({
      data: { email: adminEmail, password: hashed, name: "Harivansh" },
    });

    return NextResponse.json({ message: "Admin created successfully", email: adminEmail });
  } catch (error) {
    console.error("[POST /api/admin/seed]", error);
    return NextResponse.json({ error: "Seed failed" }, { status: 500 });
  }
}
