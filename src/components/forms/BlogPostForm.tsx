"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Eye, EyeOff, Save, Loader2, Plus, X } from "lucide-react";

interface BlogPostFormProps {
  post?: {
    id: string; title: string; slug: string; excerpt: string;
    content: string; coverImage: string | null; tags: string; published: boolean;
  } | null;
}

export default function BlogPostForm({ post }: BlogPostFormProps) {
  const router = useRouter();
  const isEdit = !!post;

  let initialTags: string[] = [];
  try { initialTags = post ? JSON.parse(post.tags) : []; } catch { initialTags = []; }

  const [title, setTitle] = useState(post?.title || "");
  const [excerpt, setExcerpt] = useState(post?.excerpt || "");
  const [content, setContent] = useState(post?.content || "");
  const [coverImage, setCoverImage] = useState(post?.coverImage || "");
  const [tags, setTags] = useState<string[]>(initialTags);
  const [tagInput, setTagInput] = useState("");
  const [published, setPublished] = useState(post?.published || false);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState<"write" | "preview">("write");

  const addTag = () => {
    const t = tagInput.trim();
    if (t && !tags.includes(t)) { setTags([...tags, t]); setTagInput(""); }
  };

  const removeTag = (t: string) => setTags(tags.filter((x) => x !== t));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) { toast.error("Title and content are required"); return; }
    setLoading(true);

    try {
      const url = isEdit ? `/api/blog/${post.id}` : "/api/blog";
      const method = isEdit ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, excerpt, content, coverImage, tags, published }),
      });
      if (!res.ok) throw new Error("Failed to save");
      toast.success(isEdit ? "Post updated!" : "Post created!");
      router.push("/admin/blog");
      router.refresh();
    } catch {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Title */}
      <div>
        <label className="label">Title *</label>
        <input className="input text-lg font-semibold" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Post title..." required />
      </div>

      {/* Excerpt */}
      <div>
        <label className="label">Excerpt</label>
        <textarea className="input" rows={2} value={excerpt} onChange={(e) => setExcerpt(e.target.value)} placeholder="A brief description of the post..." />
      </div>

      {/* Cover image URL */}
      <div>
        <label className="label">Cover Image URL</label>
        <input className="input" value={coverImage} onChange={(e) => setCoverImage(e.target.value)} placeholder="https://..." />
      </div>

      {/* Tags */}
      <div>
        <label className="label">Tags</label>
        <div className="flex gap-2 mb-2">
          <input
            className="input flex-1" value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTag(); } }}
            placeholder="Add a tag and press Enter"
          />
          <button type="button" onClick={addTag} className="btn-secondary text-sm px-3">
            <Plus size={14} />
          </button>
        </div>
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {tags.map((t) => (
              <span key={t} className="badge-accent flex items-center gap-1">
                {t}
                <button type="button" onClick={() => removeTag(t)} className="hover:text-red-400 transition-colors">
                  <X size={10} />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Content editor */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="label mb-0">Content (Markdown) *</label>
          <div className="flex rounded-lg overflow-hidden" style={{ border: "1px solid var(--color-border)" }}>
            {(["write", "preview"] as const).map((t) => (
              <button key={t} type="button" onClick={() => setTab(t)}
                className="px-3 py-1.5 text-xs font-medium transition-colors capitalize"
                style={{
                  background: tab === t ? "var(--color-surface-3)" : "transparent",
                  color: tab === t ? "var(--color-text)" : "var(--color-text-muted)",
                }}
              >
                {t === "write" ? "Write" : <span className="flex items-center gap-1"><Eye size={11} /> Preview</span>}
              </button>
            ))}
          </div>
        </div>
        {tab === "write" ? (
          <textarea
            className="input font-mono text-sm"
            rows={20}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="# Your Post Title&#10;&#10;Write your content in **Markdown**..."
            required
          />
        ) : (
          <div
            className="rounded-xl p-6 min-h-[400px] prose-dark"
            style={{ background: "var(--color-surface-2)", border: "1px solid var(--color-border)" }}
          >
            {content ? (
              <div dangerouslySetInnerHTML={{ __html: content.replace(/\n/g, "<br/>") }} />
            ) : (
              <p style={{ color: "var(--color-text-subtle)" }}>Nothing to preview yet.</p>
            )}
          </div>
        )}
      </div>

      {/* Published toggle + submit */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <label className="flex items-center gap-3 cursor-pointer">
          <div
            onClick={() => setPublished(!published)}
            className="relative w-11 h-6 rounded-full transition-colors duration-200"
            style={{ background: published ? "#7c3aed" : "var(--color-surface-3)" }}
          >
            <div
              className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform duration-200 shadow-sm"
              style={{ transform: published ? "translateX(20px)" : "translateX(0)" }}
            />
          </div>
          <span className="text-sm" style={{ color: "var(--color-text-muted)" }}>
            {published ? (
              <span className="flex items-center gap-1.5 text-[#00ff9d]"><Eye size={13} /> Published</span>
            ) : (
              <span className="flex items-center gap-1.5"><EyeOff size={13} /> Draft</span>
            )}
          </span>
        </label>

        <button type="submit" disabled={loading} className="btn-primary disabled:opacity-50">
          {loading ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
          {isEdit ? "Save Changes" : "Create Post"}
        </button>
      </div>
    </form>
  );
}
