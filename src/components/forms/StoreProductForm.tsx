"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { Upload, Loader2, X, FileArchive } from "lucide-react";
import SafeImage from "@/components/ui/SafeImage";
import type { StoreProduct } from "@/types";

const CURRENCIES = ["USD", "EUR", "GBP", "INR"] as const;

const schema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Short description is required"),
  longDescription: z.string().optional(),
  price: z.string().min(1, "Enter a price (use 0 for free)"),
  currency: z.enum(CURRENCIES),
  checkoutUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  unityVersion: z.string().optional(),
  tags: z.string(),
  published: z.boolean(),
  featured: z.boolean(),
  order: z.number().int(),
});

type FormValues = z.infer<typeof schema>;

interface StoreProductFormProps {
  product?: StoreProduct;
}

function tagsToComma(tagsJson: string): string {
  try {
    const arr = JSON.parse(tagsJson);
    return Array.isArray(arr) ? arr.join(", ") : "";
  } catch {
    return "";
  }
}

function parsePriceInput(price: string): number {
  const n = parseFloat(price.replace(/[^0-9.]/g, ""));
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.round(n * 100);
}

export default function StoreProductForm({ product }: StoreProductFormProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [imageUrl, setImageUrl] = useState(product?.image || "");
  const [fileUrl, setFileUrl] = useState(product?.downloadUrl || "");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);

  const defaultPrice =
    product != null ? (product.priceCents / 100).toFixed(2) : "0.00";

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: product?.title || "",
      description: product?.description || "",
      longDescription: product?.longDescription || "",
      price: defaultPrice,
      currency: (product?.currency && CURRENCIES.includes(product.currency as (typeof CURRENCIES)[number])
        ? product.currency
        : "USD") as FormValues["currency"],
      checkoutUrl: product?.checkoutUrl || "",
      unityVersion: product?.unityVersion || "",
      tags: product ? tagsToComma(product.tags) : "",
      published: product?.published ?? false,
      featured: product?.featured ?? false,
      order: product?.order ?? 0,
    },
  });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be under 5MB");
      return;
    }
    setUploadingImage(true);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        const res = await fetch("/api/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ data: base64, folder: "portfolio/store/covers" }),
        });
        const data = await res.json();
        if (res.ok) {
          setImageUrl(data.url);
          toast.success("Cover uploaded");
        } else {
          toast.error(data.error || "Upload failed");
        }
        setUploadingImage(false);
      };
    } catch {
      toast.error("Upload failed");
      setUploadingImage(false);
    }
  };

  const handlePackageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (!ext || !["unitypackage", "zip"].includes(ext)) {
      toast.error("Use .unitypackage or .zip (max ~40MB for upload)");
      return;
    }
    if (file.size > 40 * 1024 * 1024) {
      toast.error("File too large for upload — paste a hosted URL instead");
      return;
    }
    setUploadingFile(true);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        const res = await fetch("/api/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            data: base64,
            kind: "raw",
            folder: "portfolio/store/packages",
          }),
        });
        const data = await res.json();
        if (res.ok) {
          setFileUrl(data.url);
          toast.success("Package uploaded");
        } else {
          toast.error(data.error || "Upload failed");
        }
        setUploadingFile(false);
      };
    } catch {
      toast.error("Upload failed");
      setUploadingFile(false);
    }
  };

  const onSubmit = async (values: FormValues) => {
    setSaving(true);
    try {
      const tagArray = values.tags
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const priceCents = parsePriceInput(values.price);
      const dl = fileUrl.trim() || null;
      const checkout = values.checkoutUrl || null;

      if (dl) {
        try {
          // eslint-disable-next-line no-new
          new URL(dl);
        } catch {
          toast.error("Package URL must be a valid https link");
          setSaving(false);
          return;
        }
      }

      const payload = {
        title: values.title,
        description: values.description,
        longDescription: values.longDescription || null,
        priceCents,
        currency: values.currency,
        image: imageUrl || null,
        downloadUrl: dl,
        checkoutUrl: checkout,
        unityVersion: values.unityVersion || null,
        tags: JSON.stringify(tagArray),
        published: values.published,
        featured: values.featured,
        order: values.order,
      };

      const url = product ? `/api/store-products/${product.id}` : "/api/store-products";
      const method = product ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        toast.success(product ? "Product updated" : "Product created");
        router.push("/admin/store");
        router.refresh();
      } else {
        const data = await res.json();
        toast.error(data.error || "Save failed");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="md:col-span-2">
          <label className="label">Title *</label>
          <input {...register("title")} className="input" placeholder="Netcode Lobby Starter" />
          {errors.title && <p className="text-danger text-xs mt-1">{errors.title.message}</p>}
        </div>

        <div className="md:col-span-2">
          <label className="label">Card description *</label>
          <textarea
            {...register("description")}
            className="input resize-none"
            rows={2}
            placeholder="One–two lines shown on the store grid"
          />
          {errors.description && (
            <p className="text-danger text-xs mt-1">{errors.description.message}</p>
          )}
        </div>

        <div className="md:col-span-2">
          <label className="label">Product page details</label>
          <textarea
            {...register("longDescription")}
            className="input resize-none"
            rows={5}
            placeholder="Longer copy for the product page (features, requirements, changelog…)"
          />
        </div>

        <div>
          <label className="label">Price *</label>
          <input {...register("price")} className="input" placeholder="9.99" />
          <p className="text-text-subtle text-xs mt-1">Use 0.00 for free packages</p>
          {errors.price && <p className="text-danger text-xs mt-1">{errors.price.message}</p>}
        </div>

        <div>
          <label className="label">Currency</label>
          <select {...register("currency")} className="input">
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label">Checkout URL (paid)</label>
          <input
            {...register("checkoutUrl")}
            className="input"
            placeholder="https://gumroad.com/l/… or Stripe Payment Link"
          />
          <p className="text-text-subtle text-xs mt-1">
            &quot;Buy now&quot; opens this link. Leave empty for free download-only products.
          </p>
          {errors.checkoutUrl && (
            <p className="text-danger text-xs mt-1">{errors.checkoutUrl.message}</p>
          )}
        </div>

        <div>
          <label className="label">Unity version (optional)</label>
          <input {...register("unityVersion")} className="input" placeholder="2022.3 LTS" />
        </div>

        <div className="md:col-span-2">
          <label className="label">Tags</label>
          <input
            {...register("tags")}
            className="input"
            placeholder="Multiplayer, UPM, Netcode"
          />
          <p className="text-text-subtle text-xs mt-1">Comma-separated</p>
        </div>

        <div>
          <label className="label">Sort order</label>
          <input
            {...register("order", { valueAsNumber: true })}
            type="number"
            className="input"
          />
        </div>

        <div className="flex flex-wrap items-center gap-6 pt-2">
          <label className="flex items-center gap-2 text-sm text-text-muted cursor-pointer">
            <input
              {...register("published")}
              type="checkbox"
              className="w-4 h-4 rounded border-border bg-surface-2 text-accent accent-accent"
            />
            Published on /sales
          </label>
          <label className="flex items-center gap-2 text-sm text-text-muted cursor-pointer">
            <input
              {...register("featured")}
              type="checkbox"
              className="w-4 h-4 rounded border-border bg-surface-2 text-accent accent-accent"
            />
            Featured in catalog
          </label>
        </div>

        <div className="md:col-span-2">
          <label className="label">Cover image</label>
          <div className="space-y-3">
            {imageUrl && (
              <div className="relative w-full max-w-md h-48 rounded-lg overflow-hidden border border-border">
                <SafeImage src={imageUrl} alt="Cover" fill className="object-cover" sizes="448px" />
                <button
                  type="button"
                  onClick={() => setImageUrl("")}
                  className="absolute top-2 right-2 p-1 bg-background/80 rounded-md text-text-muted hover:text-danger transition-colors"
                >
                  <X size={14} />
                </button>
              </div>
            )}
            <label className="flex items-center gap-3 cursor-pointer px-4 py-3 bg-surface-2 border border-border border-dashed rounded-lg hover:border-accent/50 transition-colors">
              {uploadingImage ? (
                <Loader2 size={16} className="animate-spin text-accent" />
              ) : (
                <Upload size={16} className="text-text-subtle" />
              )}
              <span className="text-sm text-text-subtle">
                {uploadingImage ? "Uploading…" : "Upload cover (max 5MB)"}
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageUpload}
                disabled={uploadingImage}
              />
            </label>
            <input
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="input"
              placeholder="Or paste image URL"
            />
          </div>
        </div>

        <div className="md:col-span-2">
          <label className="label">Package file (.unitypackage / .zip)</label>
          <p className="text-text-subtle text-xs mb-2">
            Upload stores the file on Cloudinary as raw, or paste any HTTPS URL (Drive, Dropbox
            direct link, etc.) for large builds.
          </p>
          {fileUrl && (
            <div className="mb-3 p-3 rounded-lg bg-surface-2 border border-border flex items-start justify-between gap-3">
              <p className="text-xs text-text-muted break-all font-mono">{fileUrl}</p>
              <button
                type="button"
                onClick={() => setFileUrl("")}
                className="p-1 text-text-subtle hover:text-danger flex-shrink-0"
                aria-label="Remove file URL"
              >
                <X size={14} />
              </button>
            </div>
          )}
          <label className="flex items-center gap-3 cursor-pointer px-4 py-3 bg-surface-2 border border-border border-dashed rounded-lg hover:border-accent/50 transition-colors mb-3">
            {uploadingFile ? (
              <Loader2 size={16} className="animate-spin text-accent" />
            ) : (
              <FileArchive size={16} className="text-text-subtle" />
            )}
            <span className="text-sm text-text-subtle">
              {uploadingFile ? "Uploading…" : "Upload package (max 40MB)"}
            </span>
            <input
              type="file"
              accept=".unitypackage,.zip"
              className="hidden"
              onChange={handlePackageUpload}
              disabled={uploadingFile}
            />
          </label>
          <input
            value={fileUrl}
            onChange={(e) => setFileUrl(e.target.value)}
            className="input"
            placeholder="https://… (or use upload above)"
          />
        </div>
      </div>

      <div className="flex items-center gap-3 pt-4 border-t border-border">
        <button type="submit" disabled={saving} className="btn-primary">
          {saving && <Loader2 size={15} className="animate-spin" />}
          {saving ? "Saving…" : product ? "Update product" : "Create product"}
        </button>
        <button type="button" onClick={() => router.back()} className="btn-secondary">
          Cancel
        </button>
      </div>
    </form>
  );
}
