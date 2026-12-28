"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Download, Loader2, PartyPopper } from "lucide-react";
import { useStoreCart } from "@/components/store/store-cart";

type SessionProduct = {
  id: string;
  title: string;
  slug: string;
  downloadUrl: string | null;
};

export default function SalesSuccessClient() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order_id");
  const { removeLines } = useStoreCart();

  const [state, setState] = useState<
    | { status: "loading" }
    | { status: "error"; message: string }
    | { status: "ok"; products: SessionProduct[] }
  >({ status: "loading" });

  useEffect(() => {
    if (!orderId) {
      setState({ status: "error", message: "Missing order reference from payment return." });
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        const res = await fetch(`/api/checkout/session?order_id=${encodeURIComponent(orderId)}`);
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setState({
            status: "error",
            message: typeof data.error === "string" ? data.error : "Could not verify payment.",
          });
          return;
        }
        const products = (data.products ?? []) as SessionProduct[];
        setState({ status: "ok", products });
        const ids = (data.productIds ?? []) as string[];
        if (Array.isArray(ids) && ids.length > 0) {
          removeLines(ids);
        }
      } catch {
        if (!cancelled) {
          setState({ status: "error", message: "Network error while confirming payment." });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [orderId, removeLines]);

  if (state.status === "loading") {
    return (
      <div className="max-w-lg mx-auto py-24 flex flex-col items-center gap-4 text-text-muted">
        <Loader2 className="animate-spin" size={28} />
        <p className="text-sm">Confirming your payment…</p>
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className="max-w-lg mx-auto py-20 text-center">
        <h1 className="text-xl font-bold text-text mb-3">Something went wrong</h1>
        <p className="text-text-muted text-sm mb-8">{state.message}</p>
        <Link href="/sales/cart" className="btn-primary text-sm">
          Back to cart
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto py-14 md:py-20">
      <div className="text-center mb-10">
        <PartyPopper className="mx-auto text-accent-light mb-4" size={40} strokeWidth={1.25} />
        <h1 className="text-display-md font-black text-text mb-2">Thank you</h1>
        <p className="text-text-muted text-sm">
          Payment received. Your downloads are below — we also removed these items from your cart.
        </p>
      </div>

      <ul className="space-y-4 mb-10">
        {state.products.map((p) => (
          <li
            key={p.id}
            className="p-4 rounded-xl border border-[rgba(255,255,255,0.08)]"
            style={{ background: "rgba(11,11,20,0.75)" }}
          >
            <p className="font-semibold text-text text-sm mb-2">{p.title}</p>
            {p.downloadUrl ? (
              <a
                href={p.downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary text-xs py-2 px-4 inline-flex items-center gap-2"
              >
                <Download size={14} /> Download package
              </a>
            ) : (
              <p className="text-xs text-text-subtle">
                No file URL on this product yet — check your email or{" "}
                <Link href="/contact" className="text-accent-light hover:underline">
                  contact support
                </Link>
                .
              </p>
            )}
            <Link
              href={`/sales/${p.slug}`}
              className="block mt-2 text-xs text-text-subtle hover:text-text-muted"
            >
              Product page →
            </Link>
          </li>
        ))}
      </ul>

      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Link href="/sales" className="btn-secondary text-sm text-center">
          Continue shopping
        </Link>
        <Link href="/sales/cart" className="btn-ghost text-sm text-center">
          View cart
        </Link>
      </div>
    </div>
  );
}
