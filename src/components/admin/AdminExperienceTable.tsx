"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Edit2, Trash2, MapPin, Calendar } from "lucide-react";
import toast from "react-hot-toast";
import { parseTechStack } from "@/lib/utils";
import type { Experience } from "@/types";

interface AdminExperienceTableProps {
  experiences: Experience[];
}

export default function AdminExperienceTable({ experiences }: AdminExperienceTableProps) {
  const router = useRouter();
  const [deleting, setDeleting] = useState<string | null>(null);

  const handleDelete = async (id: string, role: string) => {
    if (!confirm(`Delete "${role}"? This cannot be undone.`)) return;
    setDeleting(id);
    try {
      const res = await fetch(`/api/experience/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Experience deleted");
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

  if (experiences.length === 0) {
    return (
      <div className="card text-center py-16">
        <p className="text-text-subtle text-sm mb-4">No experience entries yet.</p>
        <Link href="/admin/experience/new" className="btn-primary text-sm">
          Add your first experience
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {experiences.map((exp) => {
        const skills = parseTechStack(exp.skills);
        return (
          <div
            key={exp.id}
            className="card-hover flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-medium text-text text-sm">{exp.role}</h3>
                <span className="text-text-subtle">·</span>
                <span className="text-accent text-sm">{exp.company}</span>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-text-subtle mb-3">
                <div className="flex items-center gap-1">
                  <Calendar size={11} />
                  {exp.duration}
                </div>
                {exp.location && (
                  <div className="flex items-center gap-1">
                    <MapPin size={11} />
                    {exp.location}
                  </div>
                )}
              </div>
              <div className="flex flex-wrap gap-1">
                {skills.slice(0, 5).map((s) => (
                  <span key={s} className="badge-accent text-xs">
                    {s}
                  </span>
                ))}
                {skills.length > 5 && (
                  <span className="badge bg-surface-3 text-text-subtle border border-border text-xs">
                    +{skills.length - 5}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1 flex-shrink-0">
              <Link
                href={`/admin/experience/${exp.id}`}
                className="p-2 rounded-lg text-text-subtle hover:text-accent hover:bg-accent/10 transition-colors"
                title="Edit"
              >
                <Edit2 size={14} />
              </Link>
              <button
                onClick={() => handleDelete(exp.id, exp.role)}
                disabled={deleting === exp.id}
                className="p-2 rounded-lg text-text-subtle hover:text-danger hover:bg-danger/10 transition-colors disabled:opacity-50"
                title="Delete"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
