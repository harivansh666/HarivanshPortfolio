import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import StoreProductForm from "@/components/forms/StoreProductForm";

export default function NewStoreProductPage() {
  return (
    <div className="max-w-3xl">
      <div className="mb-8">
        <Link
          href="/admin/store"
          className="inline-flex items-center gap-2 text-sm text-text-muted hover:text-text transition-colors mb-4"
        >
          <ArrowLeft size={15} /> Back to store
        </Link>
        <h1 className="text-2xl font-semibold text-text">New product</h1>
        <p className="text-text-muted text-sm mt-1">
          Add a package listing. Mark as published when you are ready to show it on the storefront.
        </p>
      </div>

      <div className="card">
        <StoreProductForm />
      </div>
    </div>
  );
}
