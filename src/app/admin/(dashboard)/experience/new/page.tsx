import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ExperienceForm from "@/components/forms/ExperienceForm";

export default function NewExperiencePage() {
  return (
    <div className="max-w-3xl">
      <div className="mb-8">
        <Link
          href="/admin/experience"
          className="inline-flex items-center gap-2 text-sm text-text-muted hover:text-text transition-colors mb-4"
        >
          <ArrowLeft size={15} /> Back to Experience
        </Link>
        <h1 className="text-2xl font-semibold text-text">New Experience</h1>
        <p className="text-text-muted text-sm mt-1">
          Add a new work experience entry.
        </p>
      </div>

      <div className="card">
        <ExperienceForm />
      </div>
    </div>
  );
}
