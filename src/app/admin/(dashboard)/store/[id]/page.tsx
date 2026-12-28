import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import StoreProductForm from "@/components/forms/StoreProductForm";

interface PageProps {
  params: { id: string };
}

export const dynamic = "force-dynamic";

export default async function EditStoreProductPage({ params }: PageProps) {
  const product = await prisma.storeProduct.findUnique({ where: { id: params.id } });
  if (!product) notFound();

  return (
    <div className="max-w-3xl">
      <div className="mb-8">
        <Link
          href="/admin/store"
          className="inline-flex items-center gap-2 text-sm text-text-muted hover:text-text transition-colors mb-4"
        >
          <ArrowLeft size={15} /> Back to store
        </Link>
        <h1 className="text-2xl font-semibold text-text">Edit product</h1>
        <p className="text-text-muted text-sm mt-1">{product.title}</p>
      </div>

      <div className="card">
        <StoreProductForm product={product} />
      </div>
    </div>
  );
}
