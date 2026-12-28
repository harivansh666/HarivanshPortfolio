import SafeImage from "@/components/ui/SafeImage";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { StoreProduct } from "@/types";
import { formatMoney, parseTechStack } from "@/lib/utils";
import AddToCartButton from "./AddToCartButton";

interface StoreListingCardProps {
  product: StoreProduct;
  featured?: boolean;
}

export default function StoreListingCard({ product, featured }: StoreListingCardProps) {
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

  const showDownloadPublic =
    Boolean(product.downloadUrl) &&
    (!product.checkoutUrl || product.priceCents === 0);

  return (
    <div
      className="group relative flex flex-col rounded-2xl overflow-hidden h-full transition-all duration-300 hover:-translate-y-0.5"
      style={{
        background: "rgba(11,11,20,0.9)",
        border: "1px solid rgba(255,255,255,0.08)",
        boxShadow: featured
          ? "0 0 0 1px rgba(6,214,255,0.15), 0 12px 40px rgba(0,0,0,0.45)"
          : "0 4px 24px rgba(0,0,0,0.35)",
      }}
    >
      {featured && (
        <div
          className="absolute top-3 left-3 z-10 text-[10px] font-bold font-mono px-2 py-0.5 rounded-md"
          style={{
            background: "rgba(251,191,36,0.2)",
            color: "#fbbf24",
            border: "1px solid rgba(251,191,36,0.35)",
          }}
        >
          FEATURED
        </div>
      )}

      <Link href={`/sales/${product.slug}`} className="block relative aspect-[16/10] bg-surface-2">
        {product.image ? (
          <SafeImage
            src={product.image}
            alt={product.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            sizes="(max-width:768px) 100vw, 33vw"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-text-subtle text-sm font-mono">
            No cover
          </div>
        )}
      </Link>

      <div className="p-5 flex flex-col flex-1 gap-3">
        <div>
          <Link href={`/sales/${product.slug}`}>
            <h2 className="text-base font-bold text-text group-hover:text-accent-light transition-colors line-clamp-2">
              {product.title}
            </h2>
          </Link>
          <p className="text-lg font-black text-text mt-2 font-mono tracking-tight">
            {formatMoney(product.priceCents, product.currency)}
          </p>
          {product.unityVersion && (
            <p className="text-[11px] text-text-subtle font-mono mt-1">Unity {product.unityVersion}</p>
          )}
        </div>

        <p className="text-sm text-text-muted leading-relaxed line-clamp-2 flex-1">{product.description}</p>

        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {tags.slice(0, 4).map((t) => (
              <span
                key={t}
                className="text-[10px] font-mono px-2 py-0.5 rounded-md border border-[rgba(255,255,255,0.08)] text-text-subtle"
              >
                {t}
              </span>
            ))}
          </div>
        )}

        <div className="flex flex-col gap-2 pt-1 mt-auto">
          <div className="flex flex-wrap gap-2">
            <AddToCartButton line={line} size="sm" className="flex-1 min-w-[120px]" />
            <Link
              href={`/sales/${product.slug}`}
              className="inline-flex flex-1 min-w-[120px] items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold rounded-xl border border-border bg-surface-2 text-text-muted hover:text-text hover:border-accent/30 transition-colors"
            >
              Details <ArrowRight size={13} />
            </Link>
          </div>
          {showDownloadPublic && (
            <a
              href={product.downloadUrl!}
              target="_blank"
              rel="noopener noreferrer"
              className="text-center text-xs font-medium text-accent-light hover:underline"
            >
              Direct download
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
