import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const { category, name, icon, order } = await req.json();
    const skill = await prisma.skill.update({
      where: { id: params.id },
      data: { category, name, icon: icon || null, order },
    });
    return NextResponse.json(skill);
  } catch (error) {
    console.error("[PUT /api/skills/:id]", error);
    return NextResponse.json({ error: "Failed to update skill" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    await prisma.skill.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[DELETE /api/skills/:id]", error);
    return NextResponse.json({ error: "Failed to delete skill" }, { status: 500 });
  }
}
