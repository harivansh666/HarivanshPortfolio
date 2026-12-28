"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import SafeImage from "@/components/ui/SafeImage";
import { Trash2, CreditCard, Download, ShoppingBag, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { formatMoney } from "@/lib/utils";
import { useStoreCart } from "@/components/store/store-cart";

export default function SalesCartClient() {
  const searchParams = useSearchParams();
  const { lines, hydrated, removeLine, clear, subtotalCents, dominantCurrency } = useStoreCart();
  const [cardCheckoutEnabled, setCardCheckoutEnabled] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  useEffect(() => {
    if (searchParams.get("canceled") === "1") {
      toast.error("Checkout was canceled.");
      if (typeof window !== "undefined") {
        window.history.replaceState({}, "", "/sales/cart");
      }
    }
  }, [searchParams]);

  useEffect(() => {
    let ok = true;
    (async () => {
      try {
        const res = await fetch("/api/checkout");
        const data = await res.json();
        if (ok && data.cardCheckoutEnabled) setCardCheckoutEnabled(true);
      } catch {
        /* ignore */
      }
    })();
    return () => {
      ok = false;
    };
  }, []);

  const cfPayable = useMemo(
    () => lines.filter((l) => l.priceCents > 0 && !l.checkoutUrl),
    [lines]
  );

  const cfPayableInr = useMemo(
    () => cfPayable.filter((l) => l.currency.toUpperCase() === "INR"),
    [cfPayable]
  );

  const cfPayableNonInr = useMemo(
    () => cfPayable.filter((l) => l.currency.toUpperCase() !== "INR"),
    [cfPayable]
  );

  const externalPaid = useMemo(
    () => lines.filter((l) => l.priceCents > 0 && l.checkoutUrl),
    [lines]
  );

  const inrSubtotal =
    cfPayableInr.length > 0 ? cfPayableInr.reduce((s, l) => s + l.priceCents, 0) : null;

  const payWithCashfree = async () => {
    if (cfPayableInr.length === 0) return;
    setCheckoutLoading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productIds: cfPayableInr.map((l) => l.id) }),
      });
      const data = await res.json();
      if (res.ok && data.cashfree?.paymentSessionId) {
        const mode = data.cashfree.mode === "production" ? "production" : "sandbox";
        const { load } = await import("@cashfreepayments/cashfree-js");
        const cashfree = await load({ mode });
        cashfree.checkout({ paymentSessionId: data.cashfree.paymentSessionId as string });
        return;
      }
      toast.error(typeof data.error === "string" ? data.error : "Checkout failed");
    } catch {
      toast.error("Could not start checkout");
    } finally {
      setCheckoutLoading(false);
    }
  };

  if (!hydrated) {
    return (
      <div className="max-w-2xl mx-auto py-20 text-center text-text-subtle text-sm">Loading cart…</div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="max-w-lg mx-auto py-20 text-center">
        <ShoppingBag className="mx-auto mb-4 text-text-subtle" size={40} strokeWidth={1.25} />
        <h2 className="text-xl font-bold text-text mb-2">Your cart is empty</h2>
        <p className="text-text-muted text-sm mb-8">
          Browse the catalog and add Unity packages. Use Pay now for Cashfree (UPI, cards, etc.),
          or each item&apos;s external link when you sell on Gumroad and similar.
        </p>
        <Link href="/sales" className="btn-primary text-sm inline-flex items-center gap-2">
          Browse catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-10 md:py-14">
      <div className="flex items-center justify-between gap-4 mb-10">
        <h1 className="text-display-md font-black text-text">Cart</h1>
        <button
          type="button"
          onClick={() => {
            clear();
            toast.success("Cart cleared");
          }}
          className="text-xs text-text-subtle hover:text-danger transition-colors"
        >
          Clear all
        </button>
      </div>

      <ul className="space-y-4 mb-10">
        {lines.map((line) => (
          <li
            key={line.id}
            className="flex gap-4 p-4 rounded-xl border border-[rgba(255,255,255,0.08)]"
            style={{ background: "rgba(11,11,20,0.75)" }}
          >
            <div className="relative w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-surface-2 border border-border">
              {line.image ? (
                <SafeImage src={line.image} alt={line.title} fill className="object-cover" sizes="80px" />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-[10px] text-text-subtle font-mono p-1 text-center">
                  No image
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <Link
                href={`/sales/${line.slug}`}
                className="text-sm font-semibold text-text hover:text-accent-light transition-colors line-clamp-2"
              >
                {line.title}
              </Link>
              <p className="text-sm font-mono text-accent-light mt-1">
                {formatMoney(line.priceCents, line.currency)}
              </p>
              <div className="flex flex-wrap gap-2 mt-3">
                {line.checkoutUrl && (
                  <a
                    href={line.checkoutUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary text-xs py-1.5 px-3 inline-flex items-center gap-1.5"
                  >
                    <CreditCard size={13} /> Pay now (external)
                  </a>
                )}
                {line.downloadUrl && (!line.checkoutUrl || line.priceCents === 0) && (
                  <a
                    href={line.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary text-xs py-1.5 px-3 inline-flex items-center gap-1.5"
                  >
                    <Download size={13} /> Download
                  </a>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                removeLine(line.id);
                toast.success("Removed");
              }}
              className="p-2 h-fit rounded-lg text-text-subtle hover:text-danger hover:bg-danger/10 transition-colors flex-shrink-0"
              aria-label={`Remove ${line.title}`}
            >
              <Trash2 size={16} />
            </button>
          </li>
        ))}
      </ul>

      {cfPayable.length > 0 && (
        <div
          className="mb-8 p-5 rounded-xl border border-[rgba(6,214,255,0.2)]"
          style={{ background: "rgba(6,214,255,0.06)" }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-accent-light uppercase tracking-widest mb-1">
                Cashfree checkout
              </p>
              <p className="text-sm text-text-muted">
                {cfPayableInr.length > 0 ? (
                  <>
                    {cfPayableInr.length} INR item{cfPayableInr.length === 1 ? "" : "s"} ·{" "}
                    {inrSubtotal != null ? formatMoney(inrSubtotal, "INR") : ""}
                  </>
                ) : (
                  <>No INR items in cart for Cashfree.</>
                )}
              </p>
              {cfPayableNonInr.length > 0 && (
                <p className="text-xs text-amber-400/90 mt-2 leading-relaxed">
                  {cfPayableNonInr.length} paid item
                  {cfPayableNonInr.length === 1 ? " is" : "s are"} not INR — set price currency to
                  INR in the admin store, or use an external buy link for those.
                </p>
              )}
              {externalPaid.length > 0 && (
                <p className="text-xs text-text-subtle mt-2 leading-relaxed">
                  Items with an external &quot;Buy&quot; link are paid on that site — use their Pay
                  buttons above. Cashfree only covers items sold on this site without that link.
                </p>
              )}
            </div>
            <button
              type="button"
              disabled={
                !cardCheckoutEnabled || cfPayableInr.length === 0 || checkoutLoading
              }
              onClick={payWithCashfree}
              className="btn-primary text-sm px-6 py-3 inline-flex items-center justify-center gap-2 whitespace-nowrap disabled:opacity-50 disabled:pointer-events-none"
              title={
                !cardCheckoutEnabled
                  ? "Add Cashfree keys and NEXT_PUBLIC_SITE_URL to enable"
                  : undefined
              }
            >
              {checkoutLoading ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <CreditCard size={18} />
              )}
              Pay now
            </button>
          </div>
          {!cardCheckoutEnabled && (
            <p className="text-[11px] text-text-subtle mt-3 font-mono leading-relaxed">
              Set <span className="text-text-muted">CASHFREE_APP_ID</span>,{" "}
              <span className="text-text-muted">CASHFREE_SECRET_KEY</span>,{" "}
              <span className="text-text-muted">NEXT_PUBLIC_SITE_URL</span> (e.g. http://localhost:3024),
              and optionally <span className="text-text-muted">CASHFREE_ENV=sandbox</span>.
            </p>
          )}
        </div>
      )}

      {subtotalCents !== null && (
        <div
          className="flex items-center justify-between p-4 rounded-xl border border-[rgba(255,255,255,0.08)] mb-8"
          style={{ background: "rgba(255,255,255,0.02)" }}
        >
          <span className="text-sm text-text-muted">Cart subtotal (all lines)</span>
          <span className="text-lg font-mono font-bold text-text">
            {formatMoney(subtotalCents, dominantCurrency)}
          </span>
        </div>
      )}
      {subtotalCents === null && lines.length > 1 && (
        <p className="text-xs text-text-subtle mb-8">
          Cart mixes currencies — Cashfree checkout only includes INR items sold on this site.
        </p>
      )}

      <Link href="/sales" className="btn-ghost text-sm inline-flex items-center gap-2">
        ← Continue shopping
      </Link>
    </div>
  );
}
