import { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import ProjectCard from "@/components/ui/ProjectCard";
import GradientOrbs from "@/components/ui/GradientOrbs";

export const metadata: Metadata = {
  title: "Projects",
  description: "Backend and full-stack projects by Harivansh.",
};

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const projects = await prisma.project.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
  });

  const featured = projects.filter((p) => p.featured);
  const rest = projects.filter((p) => !p.featured);

  return (
    <div className="min-h-screen relative">
      <GradientOrbs />
      <div className="relative max-w-6xl mx-auto px-6 py-20">
        {/* Header */}
        <div className="mb-16">
          <p className="section-label mb-4">{`// My Work`}</p>
          <h1 className="text-display-lg font-bold text-text mb-5">
            Projects
          </h1>
          <p className="text-text-muted max-w-xl leading-relaxed">
            Backend and full-stack projects: commerce, AI code review, and
            location-aware matching.
          </p>
        </div>

        {projects.length === 0 ? (
          <div className="text-center py-32">
            <p className="text-text-subtle text-sm">No projects yet. Check back soon.</p>
          </div>
        ) : (
          <>
            {featured.length > 0 && (
              <div className="mb-16">
                <p className="text-xs font-semibold text-text-subtle uppercase tracking-widest mb-6">
                  Featured
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {featured.map((project, i) => (
                    <ProjectCard key={project.id} project={project} index={i} featured />
                  ))}
                </div>
              </div>
            )}

            {rest.length > 0 && (
              <div>
                {featured.length > 0 && (
                  <div className="flex items-center gap-4 mb-6">
                    <p className="text-xs font-semibold text-text-subtle uppercase tracking-widest">
                      More Projects
                    </p>
                    <div className="flex-1 h-px bg-[rgba(255,255,255,0.05)]" />
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {rest.map((project, i) => (
                    <ProjectCard key={project.id} project={project} index={i} />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
