import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cashfreeConfigured, cashfreeFetchOrder } from "@/lib/cashfree";

/**
 * Confirms a Cashfree order after redirect (`order_id` = merchant order id).
 */
export async function GET(req: NextRequest) {
  if (!cashfreeConfigured()) {
    return NextResponse.json({ error: "Payments not configured" }, { status: 503 });
  }

  const orderId = req.nextUrl.searchParams.get("order_id");
  if (!orderId) {
    return NextResponse.json({ error: "Missing order_id" }, { status: 400 });
  }

  try {
    const row = await prisma.checkoutOrder.findUnique({
      where: { merchantOrderId: orderId },
    });
    if (!row) {
      return NextResponse.json({ error: "Unknown order" }, { status: 404 });
    }

    const cf = await cashfreeFetchOrder(orderId);
    const status = (cf.order_status || "").toUpperCase();
    if (status !== "PAID") {
      return NextResponse.json(
        { error: "Payment not completed", status: cf.order_status },
        { status: 402 }
      );
    }

    const productIds = row.productIds.split(",").map((s) => s.trim()).filter(Boolean);
    const products = await prisma.storeProduct.findMany({
      where: { id: { in: productIds }, published: true },
      select: {
        id: true,
        title: true,
        slug: true,
        downloadUrl: true,
      },
    });

    return NextResponse.json({
      paid: true,
      productIds,
      products: products.map((p) => ({
        id: p.id,
        title: p.title,
        slug: p.slug,
        downloadUrl: p.downloadUrl,
      })),
    });
  } catch (e) {
    console.error("[GET /api/checkout/session]", e);
    return NextResponse.json({ error: "Could not verify order" }, { status: 500 });
  }
}
