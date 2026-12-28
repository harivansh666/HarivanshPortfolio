import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSiteOrigin } from "@/lib/site-url";
import {
  cashfreeConfigured,
  cashfreeCreateOrder,
  getCashfreeEnv,
} from "@/lib/cashfree";

/** Whether hosted checkout can run (Cashfree + return URL). */
export async function GET() {
  const enabled = Boolean(cashfreeConfigured() && getSiteOrigin());
  return NextResponse.json({ cardCheckoutEnabled: enabled });
}

const bodySchema = z.object({
  productIds: z.array(z.string().min(1)).min(1).max(40),
});

function merchantOrderId(): string {
  const suffix = randomBytes(12).toString("hex");
  return `pd_${suffix}`.slice(0, 45);
}

function minorUnitsToCashfreeAmount(totalMinor: number): number {
  return Number((totalMinor / 100).toFixed(2));
}

export async function POST(req: NextRequest) {
  const origin = getSiteOrigin();
  if (!cashfreeConfigured()) {
    return NextResponse.json(
      { error: "Cashfree is not configured (set CASHFREE_APP_ID and CASHFREE_SECRET_KEY)." },
      { status: 503 }
    );
  }
  if (!origin) {
    return NextResponse.json(
      { error: "Set NEXT_PUBLIC_SITE_URL (or NEXTAUTH_URL) for payment return redirects." },
      { status: 500 }
    );
  }

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid cart payload" }, { status: 400 });
  }

  const uniqueIds = Array.from(new Set(parsed.data.productIds));

  const products = await prisma.storeProduct.findMany({
    where: { id: { in: uniqueIds }, published: true },
  });

  if (products.length !== uniqueIds.length) {
    return NextResponse.json(
      { error: "One or more products are missing or not for sale." },
      { status: 400 }
    );
  }

  const payable = products.filter((p) => p.priceCents > 0 && !p.checkoutUrl);
  if (payable.length === 0) {
    return NextResponse.json(
      {
        error:
          "No items eligible for checkout. Use per-item external links for Gumroad-style products, or add paid products without a checkout URL.",
      },
      { status: 400 }
    );
  }

  const currency = payable[0]!.currency.toUpperCase();
  if (!payable.every((p) => p.currency.toUpperCase() === currency)) {
    return NextResponse.json(
      { error: "All items in one checkout must use the same currency." },
      { status: 400 }
    );
  }

  if (currency !== "INR") {
    return NextResponse.json(
      {
        error:
          "Cashfree checkout is set up for INR. Switch product currency to INR in the admin store, or use an external buy link for other currencies.",
      },
      { status: 400 }
    );
  }

  const totalMinor = payable.reduce((s, p) => s + p.priceCents, 0);
  const orderAmount = minorUnitsToCashfreeAmount(totalMinor);
  if (orderAmount < 1) {
    return NextResponse.json({ error: "Order total is below the minimum charge amount." }, { status: 400 });
  }

  const orderId = merchantOrderId();
  const productIdCsv = payable.map((p) => p.id).join(",");

  await prisma.checkoutOrder.create({
    data: {
      merchantOrderId: orderId,
      productIds: productIdCsv,
    },
  });

  const guestPhone =
    process.env.CASHFREE_DEFAULT_CUSTOMER_PHONE?.trim().replace(/\D/g, "").slice(-10) ||
    "9999999999";
  const guestEmail =
    process.env.CASHFREE_DEFAULT_CUSTOMER_EMAIL?.trim() || "customer@example.com";
  const guestName = process.env.CASHFREE_DEFAULT_CUSTOMER_NAME?.trim() || "Customer";

  const returnUrl = `${origin}/sales/success?provider=cashfree&order_id={order_id}`;

  try {
    const cf = await cashfreeCreateOrder({
      order_id: orderId,
      order_amount: orderAmount,
      order_currency: "INR",
      customer_details: {
        customer_id: `guest${randomBytes(10).toString("hex")}`.slice(0, 50),
        customer_phone: guestPhone.length === 10 ? guestPhone : "9999999999",
        customer_email: guestEmail,
        customer_name: guestName,
      },
      order_meta: {
        return_url: returnUrl,
      },
      order_note: `Unity store (${payable.length} item${payable.length === 1 ? "" : "s"})`,
    });

    const paymentSessionId = cf.payment_session_id;
    if (!paymentSessionId) {
      await prisma.checkoutOrder.delete({ where: { merchantOrderId: orderId } }).catch(() => {});
      return NextResponse.json(
        { error: "Cashfree did not return a payment session. Check API keys and dashboard." },
        { status: 500 }
      );
    }

    const mode = getCashfreeEnv() === "production" ? "production" : "sandbox";
    return NextResponse.json({
      cashfree: {
        paymentSessionId,
        mode,
      },
    });
  } catch (e) {
    await prisma.checkoutOrder.delete({ where: { merchantOrderId: orderId } }).catch(() => {});
    console.error("[POST /api/checkout]", e);
    const message = e instanceof Error ? e.message : "Checkout failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
