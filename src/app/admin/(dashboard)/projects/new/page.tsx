import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ProjectForm from "@/components/forms/ProjectForm";

export default function NewProjectPage() {
  return (
    <div className="max-w-3xl">
      <div className="mb-8">
        <Link
          href="/admin/projects"
          className="inline-flex items-center gap-2 text-sm text-text-muted hover:text-text transition-colors mb-4"
        >
          <ArrowLeft size={15} /> Back to Projects
        </Link>
        <h1 className="text-2xl font-semibold text-text">New Project</h1>
        <p className="text-text-muted text-sm mt-1">
          Add a new project to your portfolio.
        </p>
      </div>

      <div className="card">
        <ProjectForm />
      </div>
    </div>
  );
}
