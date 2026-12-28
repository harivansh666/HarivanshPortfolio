import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import ProjectForm from "@/components/forms/ProjectForm";

interface PageProps {
  params: { id: string };
}

export const dynamic = "force-dynamic";

export default async function EditProjectPage({ params }: PageProps) {
  const project = await prisma.project.findUnique({ where: { id: params.id } });
  if (!project) notFound();

  return (
    <div className="max-w-3xl">
      <div className="mb-8">
        <Link
          href="/admin/projects"
          className="inline-flex items-center gap-2 text-sm text-text-muted hover:text-text transition-colors mb-4"
        >
          <ArrowLeft size={15} /> Back to Projects
        </Link>
        <h1 className="text-2xl font-semibold text-text">Edit Project</h1>
        <p className="text-text-muted text-sm mt-1">{project.title}</p>
      </div>

      <div className="card">
        <ProjectForm project={project} />
      </div>
    </div>
  );
}
