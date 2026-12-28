"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import type { Skill } from "@/types";

interface AdminSkillsManagerProps {
  skills: Skill[];
}

export default function AdminSkillsManager({ skills }: AdminSkillsManagerProps) {
  const router = useRouter();
  const [deleting, setDeleting] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ category: "", name: "", order: "0" });

  const grouped = skills.reduce<Record<string, Skill[]>>((acc, s) => {
    if (!acc[s.category]) acc[s.category] = [];
    acc[s.category].push(s);
    return acc;
  }, {});

  const handleAdd = async () => {
    if (!form.category.trim() || !form.name.trim()) {
      toast.error("Category and name are required");
      return;
    }
    setAdding(true);
    try {
      const res = await fetch("/api/skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, order: parseInt(form.order) || 0 }),
      });
      if (res.ok) {
        toast.success("Skill added");
        setForm({ category: "", name: "", order: "0" });
        router.refresh();
      } else {
        const data = await res.json();
        toast.error(data.error || "Failed");
      }
    } catch { toast.error("Failed"); }
    finally { setAdding(false); }
  };

  const handleDelete = async (id: string) => {
    setDeleting(id);
    try {
      const res = await fetch(`/api/skills/${id}`, { method: "DELETE" });
      if (res.ok) { toast.success("Skill removed"); router.refresh(); }
      else toast.error("Delete failed");
    } catch { toast.error("Delete failed"); }
    finally { setDeleting(null); }
  };

  const categories = ["Languages", "Backend", "Databases & ORM", "DevOps & Cloud", "Tools", "AI Engineering"];

  return (
    <div className="space-y-8">
      {/* Add skill */}
      <div className="card">
        <h3 className="text-sm font-semibold text-text mb-4">Add New Skill</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="label">Category *</label>
            <input
              list="categories"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="input"
              placeholder="Backend"
            />
            <datalist id="categories">
              {categories.map((c) => <option key={c} value={c} />)}
            </datalist>
          </div>
          <div>
            <label className="label">Skill Name *</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input"
              placeholder="Node.js"
            />
          </div>
          <div>
            <label className="label">Order</label>
            <input
              type="number"
              value={form.order}
              onChange={(e) => setForm({ ...form, order: e.target.value })}
              className="input"
              placeholder="0"
            />
          </div>
        </div>
        <div className="mt-4">
          <button onClick={handleAdd} disabled={adding} className="btn-primary text-sm">
            {adding ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
            Add Skill
          </button>
        </div>
      </div>

      {/* Grouped skills */}
      {Object.entries(grouped).map(([category, catSkills]) => (
        <div key={category}>
          <div className="flex items-center gap-3 mb-3">
            <h3 className="text-sm font-semibold text-text">{category}</h3>
            <span className="badge-muted text-xs">{catSkills.length}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {catSkills
              .sort((a, b) => a.order - b.order)
              .map((skill) => (
                <div
                  key={skill.id}
                  className="group flex items-center gap-2 px-3 py-2 rounded-xl bg-surface border border-[rgba(255,255,255,0.07)] hover:border-[rgba(255,255,255,0.11)] transition-all"
                >
                  <span className="text-sm text-text-muted">{skill.name}</span>
                  <button
                    onClick={() => handleDelete(skill.id)}
                    disabled={deleting === skill.id}
                    className="opacity-0 group-hover:opacity-100 text-text-subtle hover:text-danger transition-all"
                  >
                    {deleting === skill.id
                      ? <Loader2 size={12} className="animate-spin" />
                      : <Trash2 size={12} />}
                  </button>
                </div>
              ))}
          </div>
        </div>
      ))}

      {skills.length === 0 && (
        <p className="text-text-subtle text-sm text-center py-8">
          No skills yet. Add some above.
        </p>
      )}
    </div>
  );
}
