import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { ArrowLeft, Calendar, Clock, Tag } from "lucide-react";
import MarkdownContent from "@/components/blog/MarkdownContent";
import GradientOrbs from "@/components/ui/GradientOrbs";
import type { Metadata } from "next";

interface Props { params: { slug: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await prisma.blogPost.findUnique({ where: { slug: params.slug } });
  if (!post) return { title: "Post Not Found" };
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      images: post.coverImage ? [{ url: post.coverImage, width: 1200, height: 630 }] : [],
    },
  };
}

export const dynamic = "force-dynamic";

function readingTime(content: string) {
  return Math.max(1, Math.ceil(content.trim().split(/\s+/).length / 200));
}

function formatDate(date: Date | string | null) {
  if (!date) return "";
  return new Date(date).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

export default async function BlogPostPage({ params }: Props) {
  const post = await prisma.blogPost.findUnique({
    where: { slug: params.slug },
  });

  if (!post || !post.published) notFound();

  let tags: string[] = [];
  try { tags = JSON.parse(post.tags); } catch { tags = []; }
  const rt = readingTime(post.content);

  return (
    <div className="relative min-h-screen" style={{ background: "var(--color-bg)" }}>
      <GradientOrbs />
      <div className="dot-bg absolute inset-0 opacity-50" />

      <div className="relative z-10 max-w-3xl mx-auto px-6 py-20">
        {/* Back */}
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-sm mb-10 transition-colors group"
          style={{ color: "var(--color-text-muted)" }}
        >
          <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-1" />
          All Posts
        </Link>

        {/* Cover */}
        {post.coverImage && (
          <div className="relative w-full h-64 rounded-2xl overflow-hidden mb-8"
            style={{ border: "1px solid var(--color-border)" }}>
            <Image src={post.coverImage} alt={post.title} fill className="object-cover" />
          </div>
        )}

        {/* Header */}
        <header className="mb-10">
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {tags.map((t) => (
                <span key={t} className="badge-accent text-xs flex items-center gap-1">
                  <Tag size={10} />{t}
                </span>
              ))}
            </div>
          )}
          <h1
            className="text-display-lg font-black mb-4 text-balance"
            style={{ color: "var(--color-text)" }}
          >
            {post.title}
          </h1>
          <p className="text-lg leading-relaxed mb-5" style={{ color: "var(--color-text-muted)" }}>
            {post.excerpt}
          </p>
          <div className="flex items-center gap-5 text-sm" style={{ color: "var(--color-text-subtle)" }}>
            <span className="flex items-center gap-1.5">
              <Calendar size={13} /> {formatDate(post.publishedAt)}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock size={13} /> {rt} min read
            </span>
          </div>
        </header>

        {/* Divider */}
        <div className="glow-line-h mb-10" />

        {/* Content */}
        <MarkdownContent content={post.content} />

        {/* Footer */}
        <div className="mt-16 pt-8" style={{ borderTop: "1px solid var(--color-border)" }}>
          <Link
            href="/blog"
            className="btn-secondary inline-flex items-center gap-2 text-sm"
          >
            <ArrowLeft size={14} /> Back to Blog
          </Link>
        </div>
      </div>
    </div>
  );
}
