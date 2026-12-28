"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { Loader2, Plus, Trash2, Upload, X } from "lucide-react";
import SafeImage from "@/components/ui/SafeImage";
import type { SiteConfig } from "@/types";

const statSchema = z.object({
  value: z.string().min(1, "Value required"),
  label: z.string().min(1, "Label required"),
});

const schema = z.object({
  heroName: z.string().min(1, "Name required"),
  heroTitle: z.string().min(1, "Title required"),
  heroRolesRaw: z.string().min(1, "Roles required"),
  heroTagline: z.string().min(1, "Tagline required"),
  heroAvailable: z.boolean(),
  profileImage: z.string().optional(),
  aboutBio: z.string().min(1, "Bio required"),
  aboutBio2: z.string().optional(),
  aboutBio3: z.string().optional(),
  email: z.string().email("Valid email required"),
  location: z.string().min(1, "Location required"),
  githubUrl: z.string().url("Valid URL required"),
  linkedinUrl: z.string().url("Valid URL required"),
  twitterUrl: z.string().url("Valid URL required"),
  resumeUrl: z.string().url("Valid URL").optional().or(z.literal("")),
  stats: z.array(statSchema),
});

type FormValues = z.infer<typeof schema>;

interface SiteConfigFormProps {
  config: SiteConfig | null;
}

export default function SiteConfigForm({ config }: SiteConfigFormProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [profileImage, setProfileImage] = useState(config?.profileImage || "");
  const [uploading, setUploading] = useState(false);

  let parsedRoles = "";
  let parsedStats: { value: string; label: string }[] = [];
  try {
    parsedRoles = config?.heroRoles ? JSON.parse(config.heroRoles).join(", ") : "";
  } catch { parsedRoles = ""; }
  try {
    parsedStats = config?.statsJson ? JSON.parse(config.statsJson) : [];
  } catch { parsedStats = []; }

  const { register, handleSubmit, control, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      heroName: config?.heroName || "Harivansh",
      heroTitle: config?.heroTitle || "Backend Developer",
      heroRolesRaw: parsedRoles,
      heroTagline: config?.heroTagline || "",
      heroAvailable: config?.heroAvailable ?? true,
      profileImage: config?.profileImage || "",
      aboutBio: config?.aboutBio || "",
      aboutBio2: config?.aboutBio2 || "",
      aboutBio3: config?.aboutBio3 || "",
      email: config?.email || "",
      location: config?.location || "India",
      githubUrl: config?.githubUrl || "",
      linkedinUrl: config?.linkedinUrl || "",
      twitterUrl: config?.twitterUrl || "",
      resumeUrl: config?.resumeUrl || "",
      stats: parsedStats,
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "stats" });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error("Image must be under 5MB"); return; }
    setUploading(true);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = async () => {
        const res = await fetch("/api/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ data: reader.result, folder: "portfolio/profile" }),
        });
        const data = await res.json();
        if (res.ok) { setProfileImage(data.url); toast.success("Image uploaded"); }
        else toast.error(data.error || "Upload failed");
        setUploading(false);
      };
    } catch { toast.error("Upload failed"); setUploading(false); }
  };

  const onSubmit = async (values: FormValues) => {
    setSaving(true);
    try {
      const roles = values.heroRolesRaw.split(",").map((r) => r.trim()).filter(Boolean);
      const payload = {
        ...values,
        heroRoles: JSON.stringify(roles),
        statsJson: JSON.stringify(values.stats),
        profileImage: profileImage || null,
        resumeUrl: values.resumeUrl || null,
      };
      const res = await fetch("/api/site-config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        toast.success("Settings saved");
        router.refresh();
      } else {
        const data = await res.json();
        toast.error(data.error || "Save failed");
      }
    } catch { toast.error("Something went wrong"); }
    finally { setSaving(false); }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-10">
      {/* Hero */}
      <section>
        <h2 className="text-sm font-semibold text-text mb-1">Hero Section</h2>
        <p className="text-xs text-text-subtle mb-5">Controls the main landing section of your portfolio.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="label">Your Name *</label>
            <input {...register("heroName")} className="input" placeholder="Harivansh" />
            {errors.heroName && <p className="text-danger text-xs mt-1">{errors.heroName.message}</p>}
          </div>
          <div>
            <label className="label">Title / Headline *</label>
            <input {...register("heroTitle")} className="input" placeholder="Backend Developer" />
            {errors.heroTitle && <p className="text-danger text-xs mt-1">{errors.heroTitle.message}</p>}
          </div>
          <div className="md:col-span-2">
            <label className="label">Animated Roles *</label>
            <input {...register("heroRolesRaw")} className="input" placeholder="Backend Developer, Node.js Developer" />
            <p className="text-text-subtle text-xs mt-1">Comma-separated. Typewriter cycles through these.</p>
          </div>
          <div className="md:col-span-2">
            <label className="label">Tagline *</label>
            <textarea {...register("heroTagline")} className="input resize-none" rows={3} />
            {errors.heroTagline && <p className="text-danger text-xs mt-1">{errors.heroTagline.message}</p>}
          </div>
          <div className="flex items-center gap-3">
            <input {...register("heroAvailable")} type="checkbox" id="available" className="w-4 h-4 accent-accent" />
            <label htmlFor="available" className="text-sm text-text-muted cursor-pointer">Show &quot;Available&quot; badge</label>
          </div>
        </div>
      </section>

      <div className="divider" />

      {/* Stats */}
      <section>
        <h2 className="text-sm font-semibold text-text mb-1">Stats</h2>
        <p className="text-xs text-text-subtle mb-5">Numbers shown in the hero section.</p>
        <div className="space-y-3">
          {fields.map((field, i) => (
            <div key={field.id} className="flex gap-3 items-start">
              <div className="flex-1">
                <input {...register(`stats.${i}.value`)} className="input" placeholder="10+" />
              </div>
              <div className="flex-[2]">
                <input {...register(`stats.${i}.label`)} className="input" placeholder="Projects Shipped" />
              </div>
              <button type="button" onClick={() => remove(i)}
                className="p-3 text-text-subtle hover:text-danger hover:bg-danger/10 rounded-xl transition-colors mt-px">
                <Trash2 size={14} />
              </button>
            </div>
          ))}
          <button type="button" onClick={() => append({ value: "", label: "" })}
            className="btn-secondary text-xs">
            <Plus size={13} /> Add Stat
          </button>
        </div>
      </section>

      <div className="divider" />

      {/* About */}
      <section>
        <h2 className="text-sm font-semibold text-text mb-1">About Section</h2>
        <div className="grid grid-cols-1 gap-5">
          <div>
            <label className="label">Bio Paragraph 1 *</label>
            <textarea {...register("aboutBio")} className="input resize-none" rows={3} />
            {errors.aboutBio && <p className="text-danger text-xs mt-1">{errors.aboutBio.message}</p>}
          </div>
          <div>
            <label className="label">Bio Paragraph 2</label>
            <textarea {...register("aboutBio2")} className="input resize-none" rows={3} />
          </div>
          <div>
            <label className="label">Bio Paragraph 3</label>
            <textarea {...register("aboutBio3")} className="input resize-none" rows={3} />
          </div>
        </div>
      </section>

      <div className="divider" />

      {/* Profile Image */}
      <section>
        <h2 className="text-sm font-semibold text-text mb-1">Profile Photo</h2>
        <div className="space-y-3">
          {profileImage && (
            <div className="relative w-32 h-32 rounded-2xl overflow-hidden border border-[rgba(255,255,255,0.07)]">
              <SafeImage src={profileImage} alt="Profile" fill className="object-cover" sizes="128px" />
              <button type="button" onClick={() => setProfileImage("")}
                className="absolute top-1 right-1 p-1 bg-background/80 rounded-lg text-text-muted hover:text-danger">
                <X size={12} />
              </button>
            </div>
          )}
          <label className="flex items-center gap-3 cursor-pointer px-4 py-3 bg-surface-2 border border-[rgba(255,255,255,0.07)] border-dashed rounded-xl hover:border-accent/40 transition-colors">
            {uploading ? <Loader2 size={15} className="animate-spin text-accent" /> : <Upload size={15} className="text-text-subtle" />}
            <span className="text-sm text-text-subtle">{uploading ? "Uploading..." : "Upload photo"}</span>
            <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploading} />
          </label>
          <input value={profileImage} onChange={(e) => setProfileImage(e.target.value)} className="input" placeholder="Or paste an image URL" />
        </div>
      </section>

      <div className="divider" />

      {/* Contact & Links */}
      <section>
        <h2 className="text-sm font-semibold text-text mb-5">Contact & Social Links</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="label">Email *</label>
            <input {...register("email")} type="email" className="input" />
            {errors.email && <p className="text-danger text-xs mt-1">{errors.email.message}</p>}
          </div>
          <div>
            <label className="label">Location</label>
            <input {...register("location")} className="input" placeholder="India · Open to Remote" />
          </div>
          <div>
            <label className="label">GitHub URL *</label>
            <input {...register("githubUrl")} className="input" placeholder="https://github.com/..." />
            {errors.githubUrl && <p className="text-danger text-xs mt-1">{errors.githubUrl.message}</p>}
          </div>
          <div>
            <label className="label">LinkedIn URL *</label>
            <input {...register("linkedinUrl")} className="input" placeholder="https://linkedin.com/in/..." />
            {errors.linkedinUrl && <p className="text-danger text-xs mt-1">{errors.linkedinUrl.message}</p>}
          </div>
          <div>
            <label className="label">Twitter URL *</label>
            <input {...register("twitterUrl")} className="input" placeholder="https://twitter.com/..." />
            {errors.twitterUrl && <p className="text-danger text-xs mt-1">{errors.twitterUrl.message}</p>}
          </div>
          <div>
            <label className="label">Resume URL</label>
            <input {...register("resumeUrl")} className="input" placeholder="https://..." />
            {errors.resumeUrl && <p className="text-danger text-xs mt-1">{errors.resumeUrl.message}</p>}
          </div>
        </div>
      </section>

      {/* Contact / Availability section */}
      <section>
        <h3 className="text-sm font-semibold text-text mb-4 pb-2 border-b border-[rgba(255,255,255,0.06)]">
          Availability &amp; Booking
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="label">Calendar / Booking URL</label>
            <input name="calendarUrl" className="input" placeholder="https://calendly.com/..." defaultValue="" />
            <p className="text-text-subtle text-xs mt-1">Calendly, Cal.com, etc.</p>
          </div>
          <div>
            <label className="label">Available From</label>
            <input name="availableFrom" className="input" placeholder="March 2026, Immediately, etc." defaultValue="" />
          </div>
          <div>
            <label className="label">Response Time</label>
            <input name="responseTime" className="input" placeholder="within 24 hours" defaultValue="within 24 hours" />
          </div>
        </div>
      </section>

      <div className="flex items-center gap-3 pt-4 border-t border-[rgba(255,255,255,0.06)]">
        <button type="submit" disabled={saving} className="btn-primary">
          {saving && <Loader2 size={15} className="animate-spin" />}
          {saving ? "Saving..." : "Save All Settings"}
        </button>
      </div>
    </form>
  );
}
