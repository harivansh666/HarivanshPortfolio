import { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import ExperienceCard from "@/components/ui/ExperienceCard";
import GradientOrbs from "@/components/ui/GradientOrbs";

export const metadata: Metadata = {
  title: "Experience",
  description: "Professional experience in backend development.",
};

export const dynamic = "force-dynamic";

export default async function ExperiencePage() {
  const experiences = await prisma.experience.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
  });

  return (
    <div className="min-h-screen relative">
      <GradientOrbs />
      <div className="relative max-w-3xl mx-auto px-6 py-20">
        <div className="mb-20">
          <p className="section-label mb-4">{`// Work History`}</p>
          <h1 className="text-display-lg font-bold text-text mb-5">Experience</h1>
          <p className="text-text-muted leading-relaxed max-w-lg">
            My professional journey as a backend developer, building and
            deploying production services.
          </p>
        </div>

        {experiences.length === 0 ? (
          <div className="text-center py-32">
            <p className="text-text-subtle text-sm">No experience entries yet.</p>
          </div>
        ) : (
          <div>
            {experiences.map((exp, i) => (
              <ExperienceCard
                key={exp.id}
                experience={exp}
                index={i}
                isLast={i === experiences.length - 1}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
