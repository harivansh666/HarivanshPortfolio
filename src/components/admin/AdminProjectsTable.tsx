"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Edit2, Trash2, ExternalLink, Star } from "lucide-react";
import toast from "react-hot-toast";
import { parseTechStack } from "@/lib/utils";
import type { Project } from "@/types";

interface AdminProjectsTableProps {
  projects: Project[];
}

export default function AdminProjectsTable({ projects }: AdminProjectsTableProps) {
  const router = useRouter();
  const [deleting, setDeleting] = useState<string | null>(null);

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    setDeleting(id);
    try {
      const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Project deleted");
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

  if (projects.length === 0) {
    return (
      <div className="card text-center py-16">
        <p className="text-text-subtle text-sm mb-4">No projects yet.</p>
        <Link href="/admin/projects/new" className="btn-primary text-sm">
          Add your first project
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
              Project
            </th>
            <th className="text-left text-xs font-medium text-text-subtle uppercase tracking-wide px-6 py-4 hidden md:table-cell">
              Tech Stack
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
          {projects.map((project) => {
            const tech = parseTechStack(project.techStack);
            return (
              <tr
                key={project.id}
                className="hover:bg-surface-2 transition-colors"
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    {project.featured && (
                      <Star size={13} className="text-amber-400 fill-amber-400 flex-shrink-0" />
                    )}
                    <div>
                      <p className="text-sm font-medium text-text">{project.title}</p>
                      <p className="text-xs text-text-subtle mt-0.5 line-clamp-1 max-w-xs">
                        {project.description}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 hidden md:table-cell">
                  <div className="flex flex-wrap gap-1">
                    {tech.slice(0, 3).map((t) => (
                      <span key={t} className="badge-accent text-xs">
                        {t}
                      </span>
                    ))}
                    {tech.length > 3 && (
                      <span className="badge bg-surface-3 text-text-subtle border border-border text-xs">
                        +{tech.length - 3}
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 hidden sm:table-cell">
                  <div className="flex items-center gap-2">
                    {project.featured && (
                      <span className="badge bg-amber-400/10 text-amber-400 border border-amber-400/20 text-xs">
                        Featured
                      </span>
                    )}
                    {project.liveLink && (
                      <span className="badge bg-success/10 text-success border border-success/20 text-xs">
                        Live
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-end gap-1">
                    {project.liveLink && (
                      <a
                        href={project.liveLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-lg text-text-subtle hover:text-text hover:bg-surface-3 transition-colors"
                        title="View live"
                      >
                        <ExternalLink size={14} />
                      </a>
                    )}
                    <Link
                      href={`/admin/projects/${project.id}`}
                      className="p-2 rounded-lg text-text-subtle hover:text-accent hover:bg-accent/10 transition-colors"
                      title="Edit"
                    >
                      <Edit2 size={14} />
                    </Link>
                    <button
                      onClick={() => handleDelete(project.id, project.title)}
                      disabled={deleting === project.id}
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
