import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { FolderKanban, Briefcase, Layers, Settings, ArrowRight, Plus, ExternalLink } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await getServerSession(authOptions);
  const [projectCount, expCount, skillCount] = await Promise.all([
    prisma.project.count(),
    prisma.experience.count(),
    prisma.skill.count(),
  ]);

  const recentProjects = await prisma.project.findMany({
    take: 4,
    orderBy: { updatedAt: "desc" },
    select: { id: true, title: true, slug: true, featured: true, updatedAt: true },
  });

  const stats = [
    { label: "Projects", value: projectCount, icon: FolderKanban, href: "/admin/projects", color: "text-violet-400", bg: "bg-violet-400/10", border: "border-violet-400/20" },
    { label: "Experience", value: expCount, icon: Briefcase, href: "/admin/experience", color: "text-emerald-400", bg: "bg-emerald-400/10", border: "border-emerald-400/20" },
    { label: "Skills", value: skillCount, icon: Layers, href: "/admin/skills", color: "text-amber-400", bg: "bg-amber-400/10", border: "border-amber-400/20" },
  ];

  return (
    <div className="max-w-4xl">
      <div className="mb-10">
        <h1 className="text-2xl font-bold text-text">
          Good {getTimeOfDay()}, {session?.user?.name?.split(" ")[0] || "Admin"}.
        </h1>
        <p className="text-text-muted text-sm mt-1">
          Here&apos;s an overview of your portfolio content.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="group p-5 rounded-2xl bg-surface border border-[rgba(255,255,255,0.07)] hover:border-[rgba(255,255,255,0.12)] hover:bg-surface-2 transition-all duration-300"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-2.5 rounded-xl border ${s.bg} ${s.border}`}>
                <s.icon size={16} className={s.color} />
              </div>
              <ArrowRight size={14} className="text-text-subtle opacity-0 group-hover:opacity-100 transition-all group-hover:translate-x-0.5" />
            </div>
            <p className="text-3xl font-bold text-text">{s.value}</p>
            <p className="text-text-muted text-sm mt-0.5">{s.label}</p>
          </Link>
        ))}
      </div>

      {/* Quick actions */}
      <div className="mb-10">
        <h2 className="text-xs font-semibold text-text-subtle uppercase tracking-widest mb-4">
          Quick Actions
        </h2>
        <div className="flex flex-wrap gap-3">
          <Link href="/admin/projects/new" className="btn-secondary text-xs">
            <Plus size={13} /> New Project
          </Link>
          <Link href="/admin/experience/new" className="btn-secondary text-xs">
            <Plus size={13} /> New Experience
          </Link>
          <Link href="/admin/settings" className="btn-secondary text-xs">
            <Settings size={13} /> Edit Hero Text
          </Link>
          <a href="/" target="_blank" rel="noopener noreferrer" className="btn-secondary text-xs">
            <ExternalLink size={13} /> View Portfolio
          </a>
        </div>
      </div>

      {/* Recent projects */}
      {recentProjects.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-semibold text-text-subtle uppercase tracking-widest">
              Recently Updated
            </h2>
            <Link href="/admin/projects" className="text-xs text-text-subtle hover:text-text-muted transition-colors">
              All projects →
            </Link>
          </div>
          <div className="space-y-2">
            {recentProjects.map((p) => (
              <Link
                key={p.id}
                href={`/admin/projects/${p.id}`}
                className="flex items-center justify-between p-4 rounded-xl bg-surface border border-[rgba(255,255,255,0.07)] hover:border-[rgba(255,255,255,0.11)] hover:bg-surface-2 transition-all duration-200 group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-1.5 h-1.5 rounded-full bg-accent flex-shrink-0" />
                  <span className="text-sm text-text truncate">{p.title}</span>
                  {p.featured && (
                    <span className="badge-accent text-[10px] flex-shrink-0">Featured</span>
                  )}
                </div>
                <span className="text-xs text-text-subtle flex-shrink-0 ml-4">
                  {new Date(p.updatedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function getTimeOfDay() {
  const hour = new Date().getHours();
  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  return "evening";
}
