import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const skills = await prisma.skill.findMany({
      orderBy: [{ category: "asc" }, { order: "asc" }],
    });
    return NextResponse.json(skills);
  } catch (error) {
    console.error("[GET /api/skills]", error);
    return NextResponse.json({ error: "Failed to fetch skills" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { category, name, icon, order } = await req.json();
    if (!category || !name) {
      return NextResponse.json({ error: "Category and name are required" }, { status: 400 });
    }
    const skill = await prisma.skill.create({
      data: { category, name, icon: icon || null, order: order ?? 0 },
    });
    return NextResponse.json(skill, { status: 201 });
  } catch (error) {
    console.error("[POST /api/skills]", error);
    return NextResponse.json({ error: "Failed to create skill" }, { status: 500 });
  }
}
