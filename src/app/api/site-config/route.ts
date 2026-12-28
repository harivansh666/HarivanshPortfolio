import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/** Without this, Next can treat this handler as build-time static (`GET`-only → `PUT` → 405). */
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const config = await prisma.siteConfig.findFirst();
    return NextResponse.json(config);
  } catch (error) {
    console.error("[GET /api/site-config]", error);
    return NextResponse.json({ error: "Failed to fetch config" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const existing = await prisma.siteConfig.findFirst();

    const data = {
      heroName: body.heroName,
      heroTitle: body.heroTitle,
      heroRoles: Array.isArray(body.heroRoles) ? JSON.stringify(body.heroRoles) : body.heroRoles,
      heroTagline: body.heroTagline,
      heroAvailable: body.heroAvailable,
      profileImage: body.profileImage || null,
      aboutBio: body.aboutBio,
      aboutBio2: body.aboutBio2 || null,
      aboutBio3: body.aboutBio3 || null,
      email: body.email,
      location: body.location,
      githubUrl: body.githubUrl,
      linkedinUrl: body.linkedinUrl,
      twitterUrl: body.twitterUrl,
      resumeUrl: body.resumeUrl || null,
      statsJson: Array.isArray(body.statsJson) ? JSON.stringify(body.statsJson) : body.statsJson,
    };

    const config = existing
      ? await prisma.siteConfig.update({ where: { id: existing.id }, data })
      : await prisma.siteConfig.create({ data });

    return NextResponse.json(config);
  } catch (error) {
    console.error("[PUT /api/site-config]", error);
    return NextResponse.json({ error: "Failed to update config" }, { status: 500 });
  }
}
