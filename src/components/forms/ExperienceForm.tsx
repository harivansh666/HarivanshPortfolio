"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";
import type { Experience } from "@/types";

const schema = z.object({
  role: z.string().min(1, "Role is required"),
  company: z.string().min(1, "Company is required"),
  duration: z.string().min(1, "Duration is required"),
  location: z.string().optional(),
  description: z.string().min(1, "Description is required"),
  skills: z.string().min(1, "Skills are required"),
  order: z.number().int(),
});

type FormValues = z.infer<typeof schema>;

interface ExperienceFormProps {
  experience?: Experience;
}

export default function ExperienceForm({ experience }: ExperienceFormProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  const parsedSkills = (() => {
    if (!experience?.skills) return "";
    try {
      const arr = JSON.parse(experience.skills);
      return Array.isArray(arr) ? arr.join(", ") : experience.skills;
    } catch {
      return experience.skills;
    }
  })();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      role: experience?.role || "",
      company: experience?.company || "",
      duration: experience?.duration || "",
      location: experience?.location || "",
      description: experience?.description || "",
      skills: parsedSkills,
      order: experience?.order ?? 0,
    },
  });

  const onSubmit = async (values: FormValues) => {
    setSaving(true);
    try {
      const skillsArray = values.skills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const payload = {
        ...values,
        skills: JSON.stringify(skillsArray),
        location: values.location || null,
      };

      const url = experience ? `/api/experience/${experience.id}` : "/api/experience";
      const method = experience ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        toast.success(experience ? "Experience updated" : "Experience created");
        router.push("/admin/experience");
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
        <div>
          <label className="label">Role / Title *</label>
          <input
            {...register("role")}
            className="input"
            placeholder="Backend Developer"
          />
          {errors.role && <p className="text-danger text-xs mt-1">{errors.role.message}</p>}
        </div>

        <div>
          <label className="label">Company *</label>
          <input
            {...register("company")}
            className="input"
            placeholder="Company Name"
          />
          {errors.company && <p className="text-danger text-xs mt-1">{errors.company.message}</p>}
        </div>

        <div>
          <label className="label">Duration *</label>
          <input
            {...register("duration")}
            className="input"
            placeholder="Jan 2023 – Present"
          />
          {errors.duration && <p className="text-danger text-xs mt-1">{errors.duration.message}</p>}
        </div>

        <div>
          <label className="label">Location</label>
          <input
            {...register("location")}
            className="input"
            placeholder="Remote / City, Country"
          />
        </div>

        <div className="md:col-span-2">
          <label className="label">Description *</label>
          <textarea
            {...register("description")}
            className="input resize-none"
            rows={10}
            placeholder="Describe your responsibilities and achievements"
          />
          <p className="text-text-subtle text-xs mt-1">One point per line. Put **stars** around words to make them bold. The first 4 points show before &quot;Show all&quot;.</p>
          {errors.description && (
            <p className="text-danger text-xs mt-1">{errors.description.message}</p>
          )}
        </div>

        <div className="md:col-span-2">
          <label className="label">Skills *</label>
          <input
            {...register("skills")}
            className="input"
            placeholder="Node.js, NestJS, TypeScript, PostgreSQL"
          />
          <p className="text-text-subtle text-xs mt-1">Comma-separated values</p>
          {errors.skills && <p className="text-danger text-xs mt-1">{errors.skills.message}</p>}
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
      </div>

      <div className="flex items-center gap-3 pt-4 border-t border-border">
        <button type="submit" disabled={saving} className="btn-primary">
          {saving && <Loader2 size={15} className="animate-spin" />}
          {saving ? "Saving..." : experience ? "Update Experience" : "Create Experience"}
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
