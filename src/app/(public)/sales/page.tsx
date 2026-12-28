import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import GradientOrbs from "@/components/ui/GradientOrbs";
import StoreListingCard from "@/components/store/StoreListingCard";

export const metadata: Metadata = {
  title: "Unity Store",
  description: "Custom Unity packages — gameplay systems, multiplayer tooling, and editor extensions.",
};

export const dynamic = "force-dynamic";

export default async function SalesCatalogPage() {
  const products = await prisma.storeProduct.findMany({
    where: { published: true },
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
  });

  const featured = products.filter((p) => p.featured);
  const rest = products.filter((p) => !p.featured);

  return (
    <div className="relative min-h-screen bg-background dot-bg overflow-hidden">
      <GradientOrbs />

      <div className="relative z-10 max-w-6xl mx-auto px-6 py-12 md:py-16">
        <div className="mb-12 max-w-2xl">
          <p className="section-label mb-3">Digital goods</p>
          <h1 className="text-display-xl font-black mb-4 text-balance">
            <span className="text-text">Unity</span>{" "}
            <span className="gradient-text">packages</span>
          </h1>
          <p className="text-text-muted text-base leading-relaxed">
            Browse UPM-ready tools and systems. Add items to your cart, then complete checkout
            on Gumroad, Stripe, or your own links — or grab free downloads instantly.
          </p>
        </div>

        {products.length === 0 ? (
          <div
            className="rounded-2xl p-16 text-center border border-[rgba(255,255,255,0.08)]"
            style={{ background: "rgba(11,11,20,0.6)" }}
          >
            <p className="text-text-muted text-sm mb-2">The catalog is empty.</p>
            <p className="text-text-subtle text-xs max-w-md mx-auto">
              Add products in the admin under <span className="text-text-muted font-mono">Unity store</span>,
              upload covers and package files, then mark them as published.
            </p>
          </div>
        ) : (
          <>
            {featured.length > 0 && (
              <section className="mb-14">
                <p className="text-xs font-semibold text-text-subtle uppercase tracking-widest mb-6">
                  Featured
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {featured.map((p) => (
                    <StoreListingCard key={p.id} product={p} featured />
                  ))}
                </div>
              </section>
            )}

            {rest.length > 0 && (
              <section>
                {featured.length > 0 && (
                  <div className="flex items-center gap-4 mb-6">
                    <p className="text-xs font-semibold text-text-subtle uppercase tracking-widest">
                      All packages
                    </p>
                    <div className="flex-1 h-px bg-[rgba(255,255,255,0.06)]" />
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {rest.map((p) => (
                    <StoreListingCard key={p.id} product={p} />
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        <div className="mt-16 text-center">
          <Link href="/" className="btn-ghost text-sm inline-flex items-center gap-2">
            ← Back to portfolio
          </Link>
        </div>
      </div>
    </div>
  );
}
