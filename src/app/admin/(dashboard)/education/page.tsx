"use client";

import { useState, useEffect } from "react";
import { GraduationCap, Plus, Trash2, Edit2, Save, X, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

interface EducationEntry {
  id: string;
  institution: string;
  degree: string;
  field: string;
  startYear: string;
  endYear: string | null;
  current: boolean;
  description: string | null;
  grade: string | null;
  activities: string | null;
  order: number;
}

const EMPTY: Omit<EducationEntry, "id" | "order"> = {
  institution: "", degree: "", field: "", startYear: "",
  endYear: null, current: false, description: null, grade: null, activities: null,
};

export default function AdminEducationPage() {
  const [items, setItems] = useState<EducationEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState<typeof EMPTY>({ ...EMPTY });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const res = await fetch("/api/education");
    const data = await res.json();
    setItems(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const startEdit = (item: EducationEntry) => {
    setEditing(item.id);
    setAdding(false);
    setForm({
      institution: item.institution, degree: item.degree, field: item.field,
      startYear: item.startYear, endYear: item.endYear,
      current: item.current, description: item.description,
      grade: item.grade, activities: item.activities,
    });
  };

  const save = async () => {
    if (!form.institution || !form.degree || !form.field || !form.startYear) {
      toast.error("Institution, degree, field and start year are required");
      return;
    }
    setSaving(true);
    try {
      if (adding) {
        await fetch("/api/education", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...form, order: items.length }),
        });
        toast.success("Education entry added!");
      } else if (editing) {
        await fetch(`/api/education/${editing}`, {
          method: "PUT", headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        toast.success("Updated!");
      }
      setEditing(null);
      setAdding(false);
      setForm({ ...EMPTY });
      load();
    } catch {
      toast.error("Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this entry?")) return;
    await fetch(`/api/education/${id}`, { method: "DELETE" });
    toast.success("Deleted");
    load();
  };

  const cancel = () => { setEditing(null); setAdding(false); setForm({ ...EMPTY }); };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-accent-light" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text">Education</h1>
          <p className="text-text-muted text-sm mt-1">{items.length} entr{items.length !== 1 ? "ies" : "y"}</p>
        </div>
        {!adding && !editing && (
          <button onClick={() => { setAdding(true); setEditing(null); setForm({ ...EMPTY }); }} className="btn-primary text-sm">
            <Plus size={15} /> Add Education
          </button>
        )}
      </div>

      {/* Form */}
      {(adding || editing) && (
        <div className="card space-y-4">
          <h3 className="font-semibold text-text">{adding ? "Add Education" : "Edit Education"}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Institution *</label>
              <input className="input" value={form.institution} onChange={(e) => setForm({ ...form, institution: e.target.value })} placeholder="MIT, Stanford, etc." />
            </div>
            <div>
              <label className="label">Degree *</label>
              <input className="input" value={form.degree} onChange={(e) => setForm({ ...form, degree: e.target.value })} placeholder="B.Tech, M.S., etc." />
            </div>
            <div>
              <label className="label">Field of Study *</label>
              <input className="input" value={form.field} onChange={(e) => setForm({ ...form, field: e.target.value })} placeholder="Computer Science, etc." />
            </div>
            <div>
              <label className="label">Grade / GPA</label>
              <input className="input" value={form.grade || ""} onChange={(e) => setForm({ ...form, grade: e.target.value || null })} placeholder="9.2 CGPA, 3.8 GPA, etc." />
            </div>
            <div>
              <label className="label">Start Year *</label>
              <input className="input" value={form.startYear} onChange={(e) => setForm({ ...form, startYear: e.target.value })} placeholder="2020" />
            </div>
            <div>
              <label className="label">End Year</label>
              <input className="input" value={form.endYear || ""} onChange={(e) => setForm({ ...form, endYear: e.target.value || null })} placeholder="2024 or leave blank if current" disabled={form.current} />
            </div>
          </div>
          <label className="flex items-center gap-2 cursor-pointer text-sm text-text-muted">
            <input type="checkbox" checked={form.current} onChange={(e) => setForm({ ...form, current: e.target.checked, endYear: e.target.checked ? null : form.endYear })} className="rounded" />
            Currently studying here
          </label>
          <div>
            <label className="label">Description</label>
            <textarea className="input" rows={3} value={form.description || ""} onChange={(e) => setForm({ ...form, description: e.target.value || null })} placeholder="Key courses, thesis, notable achievements..." />
          </div>
          <div>
            <label className="label">Activities &amp; Societies</label>
            <input className="input" value={form.activities || ""} onChange={(e) => setForm({ ...form, activities: e.target.value || null })} placeholder="Game Dev Club, Hackathons, etc." />
          </div>
          <div className="flex gap-2">
            <button onClick={save} disabled={saving} className="btn-primary text-sm">
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
              {adding ? "Add Entry" : "Save Changes"}
            </button>
            <button onClick={cancel} className="btn-ghost text-sm"><X size={14} /> Cancel</button>
          </div>
        </div>
      )}

      {/* List */}
      {items.length === 0 && !adding ? (
        <div className="card text-center py-14">
          <GraduationCap size={36} className="mx-auto mb-3 text-accent-light opacity-30" />
          <p className="text-text font-semibold mb-1">No education entries yet</p>
          <p className="text-text-muted text-sm">Add your educational background.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className="card flex flex-wrap items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <h3 className="font-semibold text-text">{item.degree} in {item.field}</h3>
                  {item.current && <span className="badge-success text-[10px]">Current</span>}
                </div>
                <p className="text-accent-light text-sm">{item.institution}</p>
                <p className="text-text-subtle text-xs">{item.startYear} — {item.current ? "Present" : (item.endYear || "—")}  {item.grade && `· ${item.grade}`}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => startEdit(item)} className="btn-secondary text-xs"><Edit2 size={12} /> Edit</button>
                <button onClick={() => remove(item.id)} className="btn-danger text-xs"><Trash2 size={12} /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
