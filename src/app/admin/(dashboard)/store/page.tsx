import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Plus } from "lucide-react";
import AdminStoreTable from "@/components/admin/AdminStoreTable";

export const dynamic = "force-dynamic";

export default async function AdminStorePage() {
  const products = await prisma.storeProduct.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
  });

  return (
    <div className="max-w-5xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-text">Store</h1>
          <p className="text-text-muted text-sm mt-1">
            Published products appear on <Link href="/sales" className="text-accent-light hover:underline">/sales</Link>
            . Upload covers and .unitypackage / .zip files from here.
          </p>
        </div>
        <Link href="/admin/store/new" className="btn-primary">
          <Plus size={15} /> Add product
        </Link>
      </div>

      <AdminStoreTable products={products} />
    </div>
  );
}
