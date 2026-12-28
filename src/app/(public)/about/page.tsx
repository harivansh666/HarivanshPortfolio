import { Metadata } from "next";
import SafeImage from "@/components/ui/SafeImage";
import Link from "next/link";
import { ArrowRight, MapPin, Mail } from "lucide-react";
import { prisma } from "@/lib/prisma";
import GradientOrbs from "@/components/ui/GradientOrbs";

export const metadata: Metadata = {
  title: "About",
  description: "About Harivansh — Backend Developer.",
};

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const [config, skills] = await Promise.all([
    prisma.siteConfig.findFirst(),
    prisma.skill.findMany({ orderBy: [{ category: "asc" }, { order: "asc" }] }),
  ]);

  const name = config?.heroName ?? "Harivansh";
  const title = config?.heroTitle ?? "Backend Developer";
  const bio = config?.aboutBio ?? "";
  const bio2 = config?.aboutBio2 ?? null;
  const bio3 = config?.aboutBio3 ?? null;
  const location = config?.location ?? "India";
  const email = config?.email ?? "";
  const profileImage = config?.profileImage ?? null;
  const githubUrl = config?.githubUrl ?? "";
  const linkedinUrl = config?.linkedinUrl ?? "";

  // Backend-first reading order; categories added later in /admin appear at the end.
  const categoryOrder = ["Backend", "Databases & ORM", "DevOps & Cloud", "Languages", "AI Engineering", "Tools"];
  const rank = (category: string) => {
    const i = categoryOrder.indexOf(category);
    return i === -1 ? categoryOrder.length : i;
  };
  const skillGroups = Array.from(new Set(skills.map((s) => s.category)))
    .sort((a, b) => rank(a) - rank(b))
    .map((category) => ({ category, items: skills.filter((s) => s.category === category) }));

  const values = [
    {
      title: "End-to-End Ownership",
      description:
        "I own a service from schema design and auth through caching, background jobs, and deployment.",
    },
    {
      title: "Modular Architecture",
      description:
        "I organise backends into dedicated domain modules so they stay easy to reason about and extend.",
    },
    {
      title: "Performance Minded",
      description:
        "Redis caching, cursor-based pagination, and full-text search are tools I use to keep APIs fast.",
    },
    {
      title: "Ship and Maintain",
      description:
        "Docker, CI/CD, and Nginx on a VPS, plus diagnosing and fixing issues once they reach production.",
    },
  ];

  return (
    <div className="min-h-screen relative">
      <GradientOrbs />
      <div className="relative max-w-5xl mx-auto px-6 py-20">
        {/* Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-16 mb-20">
          <div>
            <p className="section-label mb-4">{`// About Me`}</p>
            <h1 className="text-display-lg font-bold text-text mb-2">{name}</h1>
            <p className="text-accent-light font-medium mb-8">{title}</p>

            <div className="space-y-4">
              {[bio, bio2, bio3].filter(Boolean).map((paragraph, i) => (
                <p key={i} className="text-text-muted leading-relaxed">
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4 mt-8">
              <div className="flex items-center gap-2 text-sm text-text-subtle">
                <MapPin size={14} className="text-accent-light" />
                {location}
              </div>
              <div className="flex items-center gap-2 text-sm text-text-subtle">
                <Mail size={14} className="text-accent-light" />
                {email}
              </div>
            </div>

            <div className="flex flex-wrap gap-3 mt-8">
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary text-sm"
              >
                GitHub
              </a>
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary text-sm"
              >
                LinkedIn
              </a>
              <Link href="/contact" className="btn-primary text-sm">
                Get in Touch <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          {/* Profile photo */}
          {profileImage && (
            <div className="flex justify-center lg:justify-end">
              <div className="relative w-56 aspect-[7/9] self-start lg:w-64 rounded-3xl overflow-hidden border border-[rgba(255,255,255,0.08)] shadow-card">
                <SafeImage
                  src={profileImage}
                  alt={name}
                  fill
                  className="object-cover"
                  priority
                  sizes="(max-width:1024px)224px,256px"
                />
                <div className="absolute inset-0 ring-1 ring-inset ring-white/5 rounded-3xl" />
              </div>
            </div>
          )}
        </div>

        {/* Values */}
        <div className="mb-20">
          <p className="section-label mb-4">{`// How I Work`}</p>
          <h2 className="text-display-md font-bold text-text mb-10">
            Working Principles
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {values.map((v, i) => (
              <div
                key={v.title}
                className="p-6 rounded-2xl bg-surface border border-[rgba(255,255,255,0.07)] hover:border-[rgba(255,255,255,0.11)] transition-all duration-300"
              >
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-accent-light font-mono text-xs">
                    0{i + 1}
                  </span>
                  <h3 className="font-semibold text-text text-sm">{v.title}</h3>
                </div>
                <p className="text-text-muted text-sm leading-relaxed">
                  {v.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Skills, grouped by category */}
        {skillGroups.length > 0 && (
          <div className="mb-20">
            <p className="section-label mb-4">{`// Tech Stack`}</p>
            <h2 className="text-display-md font-bold text-text mb-10">What I Work With</h2>
            <dl className="space-y-9">
              {skillGroups.map(({ category, items }) => (
                <div key={category} className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-3 sm:gap-8">
                  <dt className="font-semibold text-text text-base sm:pt-1.5">{category}</dt>
                  <dd>
                    <ul className="flex flex-wrap gap-2">
                      {items.map((skill) => (
                        <li key={skill.id} className="px-3 py-1.5 text-sm text-text-muted rounded-lg bg-surface-2">
                          {skill.name}
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>
    </div>
  );
}
