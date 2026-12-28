import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Plus, Edit2, Trash2, Eye, EyeOff, Calendar } from "lucide-react";

export const dynamic = "force-dynamic";

function formatDate(d: Date | string | null) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default async function AdminBlogPage() {
  const posts = await prisma.blogPost.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text">Blog Posts</h1>
          <p className="text-text-muted text-sm mt-1">{posts.length} post{posts.length !== 1 ? "s" : ""}</p>
        </div>
        <Link href="/admin/blog/new" className="btn-primary text-sm">
          <Plus size={15} /> New Post
        </Link>
      </div>

      {posts.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-4xl mb-3">✍️</p>
          <p className="text-text font-semibold mb-1">No posts yet</p>
          <p className="text-text-muted text-sm mb-4">Create your first blog post</p>
          <Link href="/admin/blog/new" className="btn-primary text-sm inline-flex">
            <Plus size={14} /> Write First Post
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {posts.map((post) => (
            <div key={post.id} className="card flex flex-wrap items-center justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  {post.published ? (
                    <span className="badge-success text-[10px]"><Eye size={9} /> Published</span>
                  ) : (
                    <span className="badge-muted text-[10px]"><EyeOff size={9} /> Draft</span>
                  )}
                </div>
                <h3 className="font-semibold text-text truncate">{post.title}</h3>
                <p className="text-text-muted text-xs truncate mt-0.5">{post.excerpt}</p>
                <div className="flex items-center gap-1.5 text-xs text-text-subtle mt-1">
                  <Calendar size={10} />
                  {post.published ? `Published ${formatDate(post.publishedAt)}` : `Created ${formatDate(post.createdAt)}`}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {post.published && (
                  <Link href={`/blog/${post.slug}`} target="_blank"
                    className="btn-ghost text-xs flex items-center gap-1.5">
                    <Eye size={13} /> View
                  </Link>
                )}
                <Link href={`/admin/blog/${post.id}`} className="btn-secondary text-xs flex items-center gap-1.5">
                  <Edit2 size={13} /> Edit
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
