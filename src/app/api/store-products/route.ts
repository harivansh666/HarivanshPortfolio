import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";

export async function GET() {
  const session = await getServerSession(authOptions);
  try {
    const products = await prisma.storeProduct.findMany({
      where: session ? undefined : { published: true },
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    });
    return NextResponse.json(products);
  } catch (error) {
    console.error("[GET /api/store-products]", error);
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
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
      priceCents,
      currency,
      image,
      downloadUrl,
      checkoutUrl,
      unityVersion,
      tags,
      published,
      featured,
      order,
    } = body;

    if (!title || !description) {
      return NextResponse.json(
        { error: "Title and description are required" },
        { status: 400 }
      );
    }

    const cents =
      typeof priceCents === "number" && Number.isFinite(priceCents)
        ? Math.max(0, Math.round(priceCents))
        : 0;

    let slug = slugify(title);
    const existing = await prisma.storeProduct.findUnique({ where: { slug } });
    if (existing) {
      slug = `${slug}-${Date.now()}`;
    }

    const product = await prisma.storeProduct.create({
      data: {
        title,
        slug,
        description,
        longDescription: longDescription || null,
        priceCents: cents,
        currency: typeof currency === "string" && currency.length === 3 ? currency : "USD",
        image: image || null,
        downloadUrl: downloadUrl || null,
        checkoutUrl: checkoutUrl || null,
        unityVersion: unityVersion || null,
        tags: Array.isArray(tags) ? JSON.stringify(tags) : tags || "[]",
        published: !!published,
        featured: !!featured,
        order: typeof order === "number" ? order : 0,
      },
    });

    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    console.error("[POST /api/store-products]", error);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}
