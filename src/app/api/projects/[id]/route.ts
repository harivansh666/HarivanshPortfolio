import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const project = await prisma.project.findFirst({
      where: {
        OR: [{ id: params.id }, { slug: params.id }],
      },
    });
    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }
    return NextResponse.json(project);
  } catch (error) {
    console.error("[GET /api/projects/:id]", error);
    return NextResponse.json({ error: "Failed to fetch project" }, { status: 500 });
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
    const {
      title,
      description,
      longDescription,
      problem,
      solution,
      systemDesign,
      image,
      techStack,
      githubLink,
      liveLink,
      featured,
      order,
    } = body;

    const existing = await prisma.project.findUnique({ where: { id: params.id } });
    if (!existing) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    let slug = existing.slug;
    if (title && title !== existing.title) {
      slug = slugify(title);
      const slugConflict = await prisma.project.findFirst({
        where: { slug, NOT: { id: params.id } },
      });
      if (slugConflict) {
        slug = `${slug}-${Date.now()}`;
      }
    }

    const project = await prisma.project.update({
      where: { id: params.id },
      data: {
        title: title ?? existing.title,
        slug,
        description: description ?? existing.description,
        longDescription: longDescription !== undefined ? longDescription || null : existing.longDescription,
        problem: problem !== undefined ? problem || null : existing.problem,
        solution: solution !== undefined ? solution || null : existing.solution,
        systemDesign: systemDesign !== undefined ? systemDesign || null : existing.systemDesign,
        image: image !== undefined ? image || null : existing.image,
        techStack: techStack !== undefined
          ? (Array.isArray(techStack) ? JSON.stringify(techStack) : techStack)
          : existing.techStack,
        githubLink: githubLink !== undefined ? githubLink || null : existing.githubLink,
        liveLink: liveLink !== undefined ? liveLink || null : existing.liveLink,
        featured: featured !== undefined ? featured : existing.featured,
        order: order !== undefined ? order : existing.order,
      },
    });

    return NextResponse.json(project);
  } catch (error) {
    console.error("[PUT /api/projects/:id]", error);
    return NextResponse.json({ error: "Failed to update project" }, { status: 500 });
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
    const existing = await prisma.project.findUnique({ where: { id: params.id } });
    if (!existing) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }
    await prisma.project.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[DELETE /api/projects/:id]", error);
    return NextResponse.json({ error: "Failed to delete project" }, { status: 500 });
  }
}
