import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import BlogPostForm from "@/components/forms/BlogPostForm";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function EditBlogPostPage({ params }: { params: { id: string } }) {
  const post = await prisma.blogPost.findUnique({ where: { id: params.id } });
  if (!post) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/blog" className="btn-ghost text-sm inline-flex items-center gap-1.5 mb-4">
          <ArrowLeft size={14} /> Back to Posts
        </Link>
        <h1 className="text-2xl font-bold text-text">Edit Post</h1>
        <p className="text-text-muted text-sm mt-1">{post.title}</p>
      </div>
      <div className="card">
        <BlogPostForm post={post} />
      </div>
    </div>
  );
}
