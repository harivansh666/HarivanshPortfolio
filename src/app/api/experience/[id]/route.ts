import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const exp = await prisma.experience.findUnique({ where: { id: params.id } });
    if (!exp) {
      return NextResponse.json({ error: "Experience not found" }, { status: 404 });
    }
    return NextResponse.json(exp);
  } catch (error) {
    console.error("[GET /api/experience/:id]", error);
    return NextResponse.json({ error: "Failed to fetch experience" }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { role, company, duration, location, description, skills, order } = body;

    const existing = await prisma.experience.findUnique({ where: { id: params.id } });
    if (!existing) {
      return NextResponse.json({ error: "Experience not found" }, { status: 404 });
    }

    const exp = await prisma.experience.update({
      where: { id: params.id },
      data: {
        role: role ?? existing.role,
        company: company ?? existing.company,
        duration: duration ?? existing.duration,
        location: location !== undefined ? location || null : existing.location,
        description: description ?? existing.description,
        skills: skills !== undefined
          ? (Array.isArray(skills) ? JSON.stringify(skills) : skills)
          : existing.skills,
        order: order !== undefined ? order : existing.order,
      },
    });

    return NextResponse.json(exp);
  } catch (error) {
    console.error("[PUT /api/experience/:id]", error);
    return NextResponse.json({ error: "Failed to update experience" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const existing = await prisma.experience.findUnique({ where: { id: params.id } });
    if (!existing) {
      return NextResponse.json({ error: "Experience not found" }, { status: 404 });
    }
    await prisma.experience.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[DELETE /api/experience/:id]", error);
    return NextResponse.json({ error: "Failed to delete experience" }, { status: 500 });
  }
}
