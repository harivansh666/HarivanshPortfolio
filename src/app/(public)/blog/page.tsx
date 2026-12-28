import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import GradientOrbs from "@/components/ui/GradientOrbs";
import { Calendar, Clock, Tag, ArrowRight } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Blog",
  description: "Notes on backend development and engineering.",
};

export const dynamic = "force-dynamic";

function readingTime(content: string) {
  return Math.max(1, Math.ceil(content.trim().split(/\s+/).length / 200));
}

function formatDate(date: Date | string | null) {
  if (!date) return "";
  return new Date(date).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
  });

  return (
    <div className="relative min-h-screen overflow-hidden" style={{ background: "var(--color-bg)" }}>
      <GradientOrbs />
      <div className="dot-bg absolute inset-0 opacity-60" />

      <div className="relative z-10 max-w-4xl mx-auto px-6 py-24">
        {/* Header */}
        <div className="mb-16 max-w-2xl">
          <p className="section-label mb-4">Writing</p>
          <h1 className="text-display-xl font-black mb-5">
            <span style={{ color: "var(--color-text)" }}>Thoughts &</span>
            <br />
            <span className="gradient-text">Ideas</span>
          </h1>
          <p className="text-lg leading-relaxed" style={{ color: "var(--color-text-muted)" }}>
            Notes on backend development, APIs, databases, and deployment.
          </p>
        </div>

        {posts.length === 0 ? (
          <div
            className="text-center py-24 rounded-2xl"
            style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)" }}
          >
            <p className="text-4xl mb-4">✍️</p>
            <p className="font-semibold mb-2" style={{ color: "var(--color-text)" }}>No posts yet</p>
            <p className="text-sm" style={{ color: "var(--color-text-muted)" }}>
              Check back soon — posts are being written.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {posts.map((post, i) => {
              let tags: string[] = [];
              try { tags = JSON.parse(post.tags); } catch { tags = []; }
              const rt = readingTime(post.content);

              return (
                <Link
                  key={post.id}
                  href={`/blog/${post.slug}`}
                  className="group block"
                >
                  <article
                    className="rounded-2xl overflow-hidden transition-all duration-300"
                    style={{
                      background: "var(--color-surface)",
                      border: "1px solid var(--color-border)",
                    }}
                  >
                    <div className="flex flex-col sm:flex-row">
                      {/* Cover image */}
                      {post.coverImage && (
                        <div className="relative sm:w-56 h-48 sm:h-auto flex-shrink-0">
                          <Image
                            src={post.coverImage}
                            alt={post.title}
                            fill
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[var(--color-surface)]" />
                        </div>
                      )}

                      {/* Content */}
                      <div className="p-6 flex flex-col justify-between flex-1">
                        <div>
                          {/* Tags */}
                          {tags.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mb-3">
                              {tags.slice(0, 3).map((t) => (
                                <span key={t} className="badge-accent text-[10px]">
                                  <Tag size={9} className="mr-1" />{t}
                                </span>
                              ))}
                            </div>
                          )}

                          <h2
                            className="text-lg font-bold mb-2 transition-colors"
                            style={{ color: "var(--color-text)" }}
                          >
                            {post.title}
                          </h2>
                          <p className="text-sm leading-relaxed line-clamp-2 mb-4" style={{ color: "var(--color-text-muted)" }}>
                            {post.excerpt}
                          </p>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4 text-xs" style={{ color: "var(--color-text-subtle)" }}>
                            <span className="flex items-center gap-1.5">
                              <Calendar size={11} /> {formatDate(post.publishedAt)}
                            </span>
                            <span className="flex items-center gap-1.5">
                              <Clock size={11} /> {rt} min read
                            </span>
                          </div>
                          <span className="flex items-center gap-1 text-xs font-medium text-accent-light transition-all group-hover:gap-2">
                            Read <ArrowRight size={11} />
                          </span>
                        </div>
                      </div>
                    </div>
                  </article>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
