import BlogPostForm from "@/components/forms/BlogPostForm";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NewBlogPostPage() {
  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/blog" className="btn-ghost text-sm inline-flex items-center gap-1.5 mb-4">
          <ArrowLeft size={14} /> Back to Posts
        </Link>
        <h1 className="text-2xl font-bold text-text">New Blog Post</h1>
      </div>
      <div className="card">
        <BlogPostForm />
      </div>
    </div>
  );
}
