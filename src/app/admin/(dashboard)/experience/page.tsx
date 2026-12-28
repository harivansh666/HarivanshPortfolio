import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Plus } from "lucide-react";
import AdminExperienceTable from "@/components/admin/AdminExperienceTable";

export const dynamic = "force-dynamic";

export default async function AdminExperiencePage() {
  const experiences = await prisma.experience.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
  });

  return (
    <div className="max-w-5xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-text">Experience</h1>
          <p className="text-text-muted text-sm mt-1">{experiences.length} entries</p>
        </div>
        <Link href="/admin/experience/new" className="btn-primary">
          <Plus size={15} /> Add Experience
        </Link>
      </div>

      <AdminExperienceTable experiences={experiences} />
    </div>
  );
}
