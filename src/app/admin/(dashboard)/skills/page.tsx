import { prisma } from "@/lib/prisma";
import AdminSkillsManager from "@/components/admin/AdminSkillsManager";

export const dynamic = "force-dynamic";

export default async function AdminSkillsPage() {
  const skills = await prisma.skill.findMany({
    orderBy: [{ category: "asc" }, { order: "asc" }],
  });

  return (
    <div className="max-w-3xl">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-text">Skills</h1>
        <p className="text-text-muted text-sm mt-1">
          Manage the skills shown in your portfolio&apos;s capabilities section.
        </p>
      </div>
      <AdminSkillsManager skills={skills} />
    </div>
  );
}
