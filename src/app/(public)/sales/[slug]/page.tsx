import { notFound } from "next/navigation";
import Link from "next/link";
import SafeImage from "@/components/ui/SafeImage";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import GradientOrbs from "@/components/ui/GradientOrbs";
import { formatMoney, parseTechStack } from "@/lib/utils";
import AddToCartButton from "@/components/store/AddToCartButton";
import { ExternalLink, Download, CreditCard } from "lucide-react";

interface Props {
  params: { slug: string };
}

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await prisma.storeProduct.findUnique({ where: { slug: params.slug } });
  if (!product || !product.published) {
    return { title: "Product" };
  }
  return {
    title: product.title,
    description: product.description,
    openGraph: {
      title: product.title,
      description: product.description,
      images: product.image ? [{ url: product.image, width: 1200, height: 630 }] : [],
    },
  };
}

export default async function StoreProductPage({ params }: Props) {
  const product = await prisma.storeProduct.findUnique({
    where: { slug: params.slug },
  });

  if (!product || !product.published) notFound();

  const tags = parseTechStack(product.tags);
  const line = {
    id: product.id,
    slug: product.slug,
    title: product.title,
    priceCents: product.priceCents,
    currency: product.currency,
    image: product.image ?? null,
    checkoutUrl: product.checkoutUrl ?? null,
    downloadUrl: product.downloadUrl ?? null,
  };

  const showDownload =
    Boolean(product.downloadUrl) &&
    (!product.checkoutUrl || product.priceCents === 0);

  return (
    <div className="relative min-h-screen bg-background dot-bg overflow-hidden">
      <GradientOrbs />

      <article className="relative z-10 max-w-4xl mx-auto px-6 py-12 md:py-16">
        <Link
          href="/sales"
          className="text-xs text-text-muted hover:text-text font-mono mb-8 inline-block"
        >
          ← Catalog
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-start mb-12">
          <div
            className="relative aspect-square rounded-2xl overflow-hidden border border-[rgba(255,255,255,0.08)] bg-surface-2"
            style={{ maxHeight: "420px" }}
          >
            {product.image ? (
              <SafeImage
                src={product.image}
                alt={product.title}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 50vw"
                priority
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-text-subtle text-sm font-mono">
                No cover image
              </div>
            )}
          </div>

          <div>
            <h1 className="text-display-md font-black text-text mb-3 text-balance">{product.title}</h1>
            <p className="text-3xl font-black font-mono text-accent-light mb-4">
              {formatMoney(product.priceCents, product.currency)}
            </p>
            {product.unityVersion && (
              <p className="text-sm text-text-subtle font-mono mb-6">Unity {product.unityVersion}</p>
            )}

            <div className="flex flex-col sm:flex-row flex-wrap gap-3 mb-6">
              {product.checkoutUrl && (
                <a
                  href={product.checkoutUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold"
                >
                  <CreditCard size={17} />
                  Buy now
                </a>
              )}
              <AddToCartButton line={line} />
              {showDownload && product.downloadUrl && (
                <a
                  href={product.downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold"
                >
                  <Download size={17} />
                  Download
                </a>
              )}
            </div>

            {!product.checkoutUrl && product.priceCents > 0 && (
              <p className="text-xs text-text-subtle mb-4 leading-relaxed">
                Add a checkout URL in the CMS (Gumroad, Stripe Payment Link, etc.) for one-click
                purchases, or{" "}
                <Link href="/contact" className="text-accent-light hover:underline">
                  contact
                </Link>{" "}
                for invoicing.
              </p>
            )}

            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {tags.map((t) => (
                  <span
                    key={t}
                    className="text-xs font-mono px-2.5 py-1 rounded-lg border border-[rgba(255,255,255,0.1)] text-text-muted"
                  >
                    {t}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div
          className="rounded-2xl p-8 border border-[rgba(255,255,255,0.08)]"
          style={{ background: "rgba(11,11,20,0.75)" }}
        >
          <h2 className="text-sm font-semibold text-text mb-4 uppercase tracking-widest text-text-subtle">
            About this package
          </h2>
          <p className="text-text-muted leading-relaxed mb-6">{product.description}</p>
          {product.longDescription && (
            <div className="text-text-muted text-sm leading-relaxed whitespace-pre-wrap">
              {product.longDescription}
            </div>
          )}
        </div>

        <div className="mt-10 flex flex-wrap gap-4 justify-center">
          <Link href="/sales" className="btn-ghost text-sm">
            ← All packages
          </Link>
          <Link href="/sales/cart" className="btn-secondary text-sm inline-flex items-center gap-2">
            View cart <ExternalLink size={14} />
          </Link>
        </div>
      </article>
    </div>
  );
}
