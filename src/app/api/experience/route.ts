import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const experience = await prisma.experience.findMany({
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    });
    return NextResponse.json(experience);
  } catch (error) {
    console.error("[GET /api/experience]", error);
    return NextResponse.json({ error: "Failed to fetch experience" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { role, company, duration, location, description, skills, order } = body;

    if (!role || !company || !duration || !description) {
      return NextResponse.json(
        { error: "Role, company, duration, and description are required" },
        { status: 400 }
      );
    }

    const exp = await prisma.experience.create({
      data: {
        role,
        company,
        duration,
        location: location || null,
        description,
        skills: Array.isArray(skills) ? JSON.stringify(skills) : skills || "[]",
        order: order ?? 0,
      },
    });

    return NextResponse.json(exp, { status: 201 });
  } catch (error) {
    console.error("[POST /api/experience]", error);
    return NextResponse.json({ error: "Failed to create experience" }, { status: 500 });
  }
}
