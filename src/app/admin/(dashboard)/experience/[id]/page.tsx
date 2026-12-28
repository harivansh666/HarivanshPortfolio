import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import ExperienceForm from "@/components/forms/ExperienceForm";

interface PageProps {
  params: { id: string };
}

export const dynamic = "force-dynamic";

export default async function EditExperiencePage({ params }: PageProps) {
  const experience = await prisma.experience.findUnique({ where: { id: params.id } });
  if (!experience) notFound();

  return (
    <div className="max-w-3xl">
      <div className="mb-8">
        <Link
          href="/admin/experience"
          className="inline-flex items-center gap-2 text-sm text-text-muted hover:text-text transition-colors mb-4"
        >
          <ArrowLeft size={15} /> Back to Experience
        </Link>
        <h1 className="text-2xl font-semibold text-text">Edit Experience</h1>
        <p className="text-text-muted text-sm mt-1">
          {experience.role} at {experience.company}
        </p>
      </div>

      <div className="card">
        <ExperienceForm experience={experience} />
      </div>
    </div>
  );
}
