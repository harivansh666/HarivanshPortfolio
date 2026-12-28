import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Plus } from "lucide-react";
import AdminProjectsTable from "@/components/admin/AdminProjectsTable";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  const projects = await prisma.project.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
  });

  return (
    <div className="max-w-5xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-text">Projects</h1>
          <p className="text-text-muted text-sm mt-1">{projects.length} total projects</p>
        </div>
        <Link href="/admin/projects/new" className="btn-primary">
          <Plus size={15} /> Add Project
        </Link>
      </div>

      <AdminProjectsTable projects={projects} />
    </div>
  );
}
