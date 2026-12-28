import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  try {
    const product = await prisma.storeProduct.findFirst({
      where: { OR: [{ id: params.id }, { slug: params.id }] },
    });
    if (!product) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    if (!product.published && !session) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json(product);
  } catch (error) {
    console.error("[GET /api/store-products/:id]", error);
    return NextResponse.json({ error: "Failed to fetch product" }, { status: 500 });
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
    const existing = await prisma.storeProduct.findUnique({ where: { id: params.id } });
    if (!existing) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    let slug = existing.slug;
    if (body.title && body.title !== existing.title) {
      slug = slugify(body.title);
      const conflict = await prisma.storeProduct.findFirst({
        where: { slug, NOT: { id: params.id } },
      });
      if (conflict) slug = `${slug}-${Date.now()}`;
    }

    const cents =
      body.priceCents !== undefined
        ? Math.max(0, Math.round(Number(body.priceCents)) || 0)
        : existing.priceCents;

    const product = await prisma.storeProduct.update({
      where: { id: params.id },
      data: {
        title: body.title ?? existing.title,
        slug,
        description: body.description ?? existing.description,
        longDescription:
          body.longDescription !== undefined
            ? body.longDescription || null
            : existing.longDescription,
        priceCents: cents,
        currency:
          typeof body.currency === "string" && body.currency.length === 3
            ? body.currency
            : existing.currency,
        image: body.image !== undefined ? body.image || null : existing.image,
        downloadUrl:
          body.downloadUrl !== undefined ? body.downloadUrl || null : existing.downloadUrl,
        checkoutUrl:
          body.checkoutUrl !== undefined ? body.checkoutUrl || null : existing.checkoutUrl,
        unityVersion:
          body.unityVersion !== undefined ? body.unityVersion || null : existing.unityVersion,
        tags:
          body.tags !== undefined
            ? Array.isArray(body.tags)
              ? JSON.stringify(body.tags)
              : body.tags
            : existing.tags,
        published: body.published !== undefined ? !!body.published : existing.published,
        featured: body.featured !== undefined ? !!body.featured : existing.featured,
        order: body.order !== undefined ? body.order : existing.order,
      },
    });

    return NextResponse.json(product);
  } catch (error) {
    console.error("[PUT /api/store-products/:id]", error);
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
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
    const existing = await prisma.storeProduct.findUnique({ where: { id: params.id } });
    if (!existing) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    await prisma.storeProduct.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[DELETE /api/store-products/:id]", error);
    return NextResponse.json({ error: "Failed to delete product" }, { status: 500 });
  }
}
