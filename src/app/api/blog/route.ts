import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const all = searchParams.get("all") === "true";

  const posts = await prisma.blogPost.findMany({
    where: all ? undefined : { published: true },
    orderBy: { publishedAt: "desc" },
    select: {
      id: true, title: true, slug: true, excerpt: true,
      coverImage: true, tags: true, published: true,
      publishedAt: true, createdAt: true, updatedAt: true,
    },
  });
  return NextResponse.json(posts);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { title, excerpt, content, coverImage, tags, published } = body;
  if (!title || !content) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

  const slug = slugify(title);
  const post = await prisma.blogPost.create({
    data: {
      title, slug, excerpt: excerpt || "", content,
      coverImage: coverImage || null,
      tags: Array.isArray(tags) ? JSON.stringify(tags) : tags || "[]",
      published: !!published,
      publishedAt: published ? new Date() : null,
    },
  });
  return NextResponse.json(post, { status: 201 });
}
