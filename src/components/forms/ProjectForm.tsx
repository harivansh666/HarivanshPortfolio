"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { Upload, Loader2, X } from "lucide-react";
import SafeImage from "@/components/ui/SafeImage";
import type { Project } from "@/types";

const schema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  longDescription: z.string().optional(),
  problem: z.string().optional(),
  solution: z.string().optional(),
  systemDesign: z.string().optional(),
  techStack: z.string().min(1, "Tech stack is required"),
  githubLink: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  liveLink: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  featured: z.boolean(),
  order: z.number().int(),
});

type FormValues = z.infer<typeof schema>;

interface ProjectFormProps {
  project?: Project;
}

export default function ProjectForm({ project }: ProjectFormProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [imageUrl, setImageUrl] = useState(project?.image || "");
  const [uploading, setUploading] = useState(false);

  const parsedTechStack = (() => {
    if (!project?.techStack) return "";
    try {
      const arr = JSON.parse(project.techStack);
      return Array.isArray(arr) ? arr.join(", ") : project.techStack;
    } catch {
      return project.techStack;
    }
  })();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: project?.title || "",
      description: project?.description || "",
      longDescription: project?.longDescription || "",
      problem: project?.problem || "",
      solution: project?.solution || "",
      systemDesign: project?.systemDesign || "",
      techStack: parsedTechStack,
      githubLink: project?.githubLink || "",
      liveLink: project?.liveLink || "",
      featured: project?.featured ?? false,
      order: project?.order ?? 0,
    },
  });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be under 5MB");
      return;
    }

    setUploading(true);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        const res = await fetch("/api/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ data: base64, folder: "portfolio/projects" }),
        });
        const data = await res.json();
        if (res.ok) {
          setImageUrl(data.url);
          toast.success("Image uploaded");
        } else {
          toast.error(data.error || "Upload failed");
        }
        setUploading(false);
      };
    } catch {
      toast.error("Upload failed");
      setUploading(false);
    }
  };

  const onSubmit = async (values: FormValues) => {
    setSaving(true);
    try {
      const techArray = values.techStack
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const payload = {
        ...values,
        techStack: JSON.stringify(techArray),
        image: imageUrl || null,
        githubLink: values.githubLink || null,
        liveLink: values.liveLink || null,
      };

      const url = project ? `/api/projects/${project.id}` : "/api/projects";
      const method = project ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        toast.success(project ? "Project updated" : "Project created");
        router.push("/admin/projects");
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
          <input {...register("title")} className="input" placeholder="Quick Commerce Platform" />
          {errors.title && <p className="text-danger text-xs mt-1">{errors.title.message}</p>}
        </div>

        <div className="md:col-span-2">
          <label className="label">Short Description *</label>
          <textarea
            {...register("description")}
            className="input resize-none"
            rows={2}
            placeholder="Brief project summary shown on cards"
          />
          {errors.description && <p className="text-danger text-xs mt-1">{errors.description.message}</p>}
        </div>

        <div className="md:col-span-2">
          <label className="label">Long Description</label>
          <textarea
            {...register("longDescription")}
            className="input resize-none"
            rows={4}
            placeholder="Detailed project description for the project page"
          />
        </div>

        <div>
          <label className="label">Problem Statement</label>
          <textarea
            {...register("problem")}
            className="input resize-none"
            rows={3}
            placeholder="What problem does this solve?"
          />
        </div>

        <div>
          <label className="label">Solution</label>
          <textarea
            {...register("solution")}
            className="input resize-none"
            rows={3}
            placeholder="How did you solve it?"
          />
        </div>

        <div className="md:col-span-2">
          <label className="label">System Design</label>
          <textarea
            {...register("systemDesign")}
            className="input resize-none"
            rows={3}
            placeholder="Architecture overview, data flow, key decisions"
          />
        </div>

        <div className="md:col-span-2">
          <label className="label">Tech Stack *</label>
          <input
            {...register("techStack")}
            className="input"
            placeholder="Node.js, NestJS, TypeScript, PostgreSQL"
          />
          <p className="text-text-subtle text-xs mt-1">Comma-separated values</p>
          {errors.techStack && <p className="text-danger text-xs mt-1">{errors.techStack.message}</p>}
        </div>

        <div>
          <label className="label">GitHub Link</label>
          <input {...register("githubLink")} className="input" placeholder="https://github.com/..." />
          {errors.githubLink && <p className="text-danger text-xs mt-1">{errors.githubLink.message}</p>}
        </div>

        <div>
          <label className="label">Live Link</label>
          <input {...register("liveLink")} className="input" placeholder="https://..." />
          {errors.liveLink && <p className="text-danger text-xs mt-1">{errors.liveLink.message}</p>}
        </div>

        <div>
          <label className="label">Display Order</label>
          <input
            {...register("order", { valueAsNumber: true })}
            type="number"
            className="input"
            placeholder="1"
          />
        </div>

        <div className="flex items-center gap-3 pt-6">
          <input
            {...register("featured")}
            type="checkbox"
            id="featured"
            className="w-4 h-4 rounded border-border bg-surface-2 text-accent accent-accent"
          />
          <label htmlFor="featured" className="text-sm text-text-muted cursor-pointer">
            Featured on homepage
          </label>
        </div>

        <div className="md:col-span-2">
          <label className="label">Project Image</label>
          <div className="space-y-3">
            {imageUrl && (
              <div className="relative w-full h-48 rounded-lg overflow-hidden border border-border">
                <SafeImage src={imageUrl} alt="Project" fill className="object-cover" sizes="(max-width:768px)100vw,448px" />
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
              {uploading ? (
                <Loader2 size={16} className="animate-spin text-accent" />
              ) : (
                <Upload size={16} className="text-text-subtle" />
              )}
              <span className="text-sm text-text-subtle">
                {uploading ? "Uploading..." : "Upload image (max 5MB)"}
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageUpload}
                disabled={uploading}
              />
            </label>
            <div>
              <input
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="input"
                placeholder="Or paste an image URL directly"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 pt-4 border-t border-border">
        <button type="submit" disabled={saving} className="btn-primary">
          {saving && <Loader2 size={15} className="animate-spin" />}
          {saving ? "Saving..." : project ? "Update Project" : "Create Project"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="btn-secondary"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
