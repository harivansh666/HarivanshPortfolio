import { Metadata } from "next";
import { notFound } from "next/navigation";
import SafeImage from "@/components/ui/SafeImage";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { parseTechStack } from "@/lib/utils";
import {
  Github, ExternalLink, ArrowLeft,
  Lightbulb, Wrench, Network, ChevronRight,
} from "lucide-react";

interface PageProps {
  params: { id: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const project = await prisma.project.findFirst({
    where: { OR: [{ id: params.id }, { slug: params.id }] },
  });
  if (!project) return { title: "Not Found" };
  return { title: project.title, description: project.description };
}

export const dynamic = "force-dynamic";

export default async function ProjectDetailPage({ params }: PageProps) {
  const project = await prisma.project.findFirst({
    where: { OR: [{ id: params.id }, { slug: params.id }] },
  });

  if (!project) notFound();

  const techStack = parseTechStack(project.techStack);

  const relatedProjects = await prisma.project.findMany({
    where: { NOT: { id: project.id } },
    take: 2,
    orderBy: { order: "asc" },
    select: { id: true, title: true, slug: true, description: true, image: true },
  });

  return (
    <div className="min-h-screen">
      <div className="max-w-4xl mx-auto px-6 py-16">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-text-subtle mb-12">
          <Link href="/" className="hover:text-text-muted transition-colors">Home</Link>
          <ChevronRight size={12} />
          <Link href="/projects" className="hover:text-text-muted transition-colors">Projects</Link>
          <ChevronRight size={12} />
          <span className="text-text-muted">{project.title}</span>
        </nav>

        {/* Hero image */}
        {project.image && (
          <div className="relative h-72 sm:h-96 w-full rounded-2xl overflow-hidden mb-12 border border-[rgba(255,255,255,0.07)] shadow-card">
            <SafeImage
              src={project.image}
              alt={project.title}
              fill
              className="object-cover"
              priority
              sizes="(max-width:768px)100vw,896px"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/60 to-transparent" />
          </div>
        )}

        {/* Title + actions */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6 mb-8">
          <div>
            <h1 className="text-display-xl font-black text-text tracking-tight mb-3">
              {project.title}
            </h1>
            <p className="text-text-muted leading-relaxed">{project.description}</p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {project.githubLink && (
              <a href={project.githubLink} target="_blank" rel="noopener noreferrer" className="btn-secondary text-sm">
                <Github size={14} /> GitHub
              </a>
            )}
            {project.liveLink && (
              <a href={project.liveLink} target="_blank" rel="noopener noreferrer" className="btn-primary text-sm">
                <ExternalLink size={14} /> Live Demo
              </a>
            )}
          </div>
        </div>

        {/* Tech stack */}
        <div className="flex flex-wrap gap-2 mb-14">
          {techStack.map((tech) => (
            <span key={tech} className="badge-accent">{tech}</span>
          ))}
        </div>

        {/* Long description */}
        {project.longDescription && (
          <div className="mb-10 p-6 rounded-2xl bg-surface border border-[rgba(255,255,255,0.07)]">
            <h2 className="text-base font-semibold text-text mb-3">Overview</h2>
            <p className="text-text-muted text-sm leading-relaxed">{project.longDescription}</p>
          </div>
        )}

        {/* Problem + Solution */}
        {(project.problem || project.solution) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-10">
            {project.problem && (
              <div className="p-6 rounded-2xl bg-surface border border-[rgba(255,255,255,0.07)]">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2.5 rounded-xl bg-danger/10 border border-danger/20">
                    <Lightbulb size={15} className="text-danger" />
                  </div>
                  <h3 className="font-semibold text-text text-sm">The Problem</h3>
                </div>
                <p className="text-text-muted text-sm leading-relaxed">{project.problem}</p>
              </div>
            )}
            {project.solution && (
              <div className="p-6 rounded-2xl bg-surface border border-[rgba(255,255,255,0.07)]">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2.5 rounded-xl bg-success/10 border border-success/20">
                    <Wrench size={15} className="text-success" />
                  </div>
                  <h3 className="font-semibold text-text text-sm">The Solution</h3>
                </div>
                <p className="text-text-muted text-sm leading-relaxed">{project.solution}</p>
              </div>
            )}
          </div>
        )}

        {/* System design */}
        {project.systemDesign && (
          <div className="mb-14 p-6 rounded-2xl bg-surface border border-[rgba(255,255,255,0.07)]">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 rounded-xl bg-accent/10 border border-accent/20">
                <Network size={15} className="text-accent-light" />
              </div>
              <h3 className="font-semibold text-text text-sm">System Design</h3>
            </div>
            <p className="text-sm leading-loose font-mono text-text-muted bg-surface-3 rounded-xl p-4 border border-[rgba(255,255,255,0.05)]">
              {project.systemDesign}
            </p>
          </div>
        )}

        {/* Related projects */}
        {relatedProjects.length > 0 && (
          <div>
            <div className="flex items-center gap-4 mb-6">
              <p className="text-xs font-semibold text-text-subtle uppercase tracking-widest">
                More Projects
              </p>
              <div className="flex-1 h-px bg-[rgba(255,255,255,0.05)]" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {relatedProjects.map((p) => (
                <Link
                  key={p.id}
                  href={`/projects/${p.slug}`}
                  className="group p-5 rounded-2xl bg-surface border border-[rgba(255,255,255,0.07)] hover:border-[rgba(255,255,255,0.12)] transition-all duration-300"
                >
                  <p className="font-semibold text-text text-sm mb-1.5 group-hover:text-accent-light transition-colors">
                    {p.title}
                  </p>
                  <p className="text-text-subtle text-xs line-clamp-2">{p.description}</p>
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="mt-14 pt-8 border-t border-[rgba(255,255,255,0.05)]">
          <Link href="/projects" className="btn-ghost">
            <ArrowLeft size={15} /> All Projects
          </Link>
        </div>
      </div>
    </div>
  );
}
