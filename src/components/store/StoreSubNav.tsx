"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag } from "lucide-react";
import { cn } from "@/lib/utils";
import { useStoreCart } from "./store-cart";

export default function StoreSubNav() {
  const pathname = usePathname();
  const { lines, hydrated } = useStoreCart();
  const count = lines.length;

  return (
    <div
      className="sticky top-[68px] z-40 border-b border-[rgba(255,255,255,0.06)] bg-[rgba(3,3,9,0.92)] backdrop-blur-xl"
      style={{ boxShadow: "0 8px 24px rgba(0,0,0,0.25)" }}
    >
      <div className="max-w-6xl mx-auto px-6 h-11 flex items-center justify-between gap-4">
        <nav className="flex items-center gap-5 text-xs font-medium">
          <Link
            href="/sales"
            className={cn(
              "transition-colors",
              pathname === "/sales" ? "text-accent-light" : "text-text-muted hover:text-text"
            )}
          >
            Catalog
          </Link>
          <Link
            href="/sales/cart"
            className={cn(
              "transition-colors inline-flex items-center gap-2",
              pathname === "/sales/cart" ? "text-accent-light" : "text-text-muted hover:text-text"
            )}
          >
            <ShoppingBag size={15} strokeWidth={2} />
            Cart
            {hydrated && count > 0 && (
              <span
                className="min-w-[1.125rem] h-[1.125rem] px-1 rounded-full text-[10px] font-bold flex items-center justify-center"
                style={{
                  background: "rgba(6,214,255,0.2)",
                  color: "#06d6ff",
                  border: "1px solid rgba(6,214,255,0.35)",
                }}
              >
                {count}
              </span>
            )}
          </Link>
        </nav>
        <p className="hidden sm:block text-[10px] text-text-subtle font-mono truncate">
          Unity Package Manager–ready drops · secure checkout via your links
        </p>
      </div>
    </div>
  );
}
