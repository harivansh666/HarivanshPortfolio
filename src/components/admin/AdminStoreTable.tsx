"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Edit2, Trash2, ExternalLink, Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";
import { formatMoney, parseTechStack } from "@/lib/utils";
import type { StoreProduct } from "@/types";

interface AdminStoreTableProps {
  products: StoreProduct[];
}

export default function AdminStoreTable({ products }: AdminStoreTableProps) {
  const router = useRouter();
  const [deleting, setDeleting] = useState<string | null>(null);

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    setDeleting(id);
    try {
      const res = await fetch(`/api/store-products/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Product deleted");
        router.refresh();
      } else {
        toast.error("Delete failed");
      }
    } catch {
      toast.error("Delete failed");
    } finally {
      setDeleting(null);
    }
  };

  if (products.length === 0) {
    return (
      <div className="card text-center py-16">
        <p className="text-text-subtle text-sm mb-4">No store products yet.</p>
        <Link href="/admin/store/new" className="btn-primary text-sm">
          Add your first package
        </Link>
      </div>
    );
  }

  return (
    <div className="card p-0 overflow-hidden">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border">
            <th className="text-left text-xs font-medium text-text-subtle uppercase tracking-wide px-6 py-4">
              Product
            </th>
            <th className="text-left text-xs font-medium text-text-subtle uppercase tracking-wide px-6 py-4 hidden md:table-cell">
              Price
            </th>
            <th className="text-left text-xs font-medium text-text-subtle uppercase tracking-wide px-6 py-4 hidden sm:table-cell">
              Status
            </th>
            <th className="text-right text-xs font-medium text-text-subtle uppercase tracking-wide px-6 py-4">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {products.map((p) => {
            const tags = parseTechStack(p.tags);
            return (
              <tr key={p.id} className="hover:bg-surface-2 transition-colors">
                <td className="px-6 py-4">
                  <div>
                    <p className="text-sm font-medium text-text">{p.title}</p>
                    <p className="text-xs text-text-subtle mt-0.5 line-clamp-1 max-w-md">
                      {p.description}
                    </p>
                    {tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {tags.slice(0, 4).map((t) => (
                          <span key={t} className="badge-accent text-[10px]">
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 hidden md:table-cell text-sm text-text-muted font-mono">
                  {formatMoney(p.priceCents, p.currency)}
                </td>
                <td className="px-6 py-4 hidden sm:table-cell">
                  <div className="flex flex-wrap items-center gap-2">
                    {p.published ? (
                      <span className="badge bg-success/10 text-success border border-success/20 text-xs inline-flex items-center gap-1">
                        <Eye size={11} /> Live
                      </span>
                    ) : (
                      <span className="badge bg-surface-3 text-text-subtle border border-border text-xs inline-flex items-center gap-1">
                        <EyeOff size={11} /> Draft
                      </span>
                    )}
                    {p.featured && (
                      <span className="badge bg-amber-400/10 text-amber-400 border border-amber-400/20 text-xs">
                        Featured
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-end gap-1">
                    {p.published && (
                      <a
                        href={`/sales/${p.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-lg text-text-subtle hover:text-text hover:bg-surface-3 transition-colors"
                        title="View on store"
                      >
                        <ExternalLink size={14} />
                      </a>
                    )}
                    <Link
                      href={`/admin/store/${p.id}`}
                      className="p-2 rounded-lg text-text-subtle hover:text-accent hover:bg-accent/10 transition-colors"
                      title="Edit"
                    >
                      <Edit2 size={14} />
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(p.id, p.title)}
                      disabled={deleting === p.id}
                      className="p-2 rounded-lg text-text-subtle hover:text-danger hover:bg-danger/10 transition-colors disabled:opacity-50"
                      title="Delete"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
