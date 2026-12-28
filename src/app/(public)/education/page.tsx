import { prisma } from "@/lib/prisma";
import GradientOrbs from "@/components/ui/GradientOrbs";
import { GraduationCap, MapPin, Award, Calendar } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Education",
  description: "Academic background, degrees, and institutions that shaped Harivansh.",
};

export const dynamic = "force-dynamic";

export default async function EducationPage() {
  const education = await prisma.education.findMany({
    orderBy: [{ current: "desc" }, { order: "asc" }, { startYear: "desc" }],
  });

  return (
    <div className="relative min-h-screen overflow-hidden" style={{ background: "var(--color-bg)" }}>
      <GradientOrbs />
      <div className="dot-bg absolute inset-0 opacity-60" />

      <div className="relative z-10 max-w-3xl mx-auto px-6 py-24">
        {/* Header */}
        <div className="mb-16">
          <p className="section-label mb-4">Academic Background</p>
          <h1 className="text-display-xl font-black mb-5">
            <span style={{ color: "var(--color-text)" }}>Education &</span>
            <br />
            <span className="gradient-text">Formation</span>
          </h1>
          <p className="text-lg leading-relaxed" style={{ color: "var(--color-text-muted)" }}>
            The academic foundations and learning milestones that shaped my thinking as a developer.
          </p>
        </div>

        {education.length === 0 ? (
          <div
            className="text-center py-20 rounded-2xl"
            style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)" }}
          >
            <GraduationCap size={40} className="mx-auto mb-4 text-accent-light opacity-40" />
            <p className="font-semibold mb-2" style={{ color: "var(--color-text)" }}>No education entries yet</p>
            <p className="text-sm" style={{ color: "var(--color-text-muted)" }}>
              Add your education history via the admin dashboard.
            </p>
          </div>
        ) : (
          <div className="relative">
            {/* Timeline line */}
            <div
              className="absolute left-[22px] top-0 bottom-0 w-px"
              style={{ background: "linear-gradient(to bottom, #7c3aed, rgba(124,58,237,0.1))" }}
            />

            <div className="space-y-8">
              {education.map((edu, i) => (
                <div key={edu.id} className="relative flex gap-6 pl-12">
                  {/* Timeline dot */}
                  <div
                    className="absolute left-0 top-5 w-[46px] h-[46px] rounded-xl flex items-center justify-center flex-shrink-0 z-10"
                    style={{
                      background: i === 0 ? "rgba(124,58,237,0.15)" : "var(--color-surface-2)",
                      border: i === 0 ? "1px solid rgba(124,58,237,0.4)" : "1px solid var(--color-border)",
                      boxShadow: i === 0 ? "0 0 20px rgba(124,58,237,0.15)" : "none",
                    }}
                  >
                    <GraduationCap size={20} style={{ color: i === 0 ? "#a78bfa" : "var(--color-text-muted)" }} />
                  </div>

                  {/* Card */}
                  <div
                    className="flex-1 rounded-2xl p-6 transition-all duration-300 hover:shadow-card-hover"
                    style={{
                      background: "var(--color-surface)",
                      border: "1px solid var(--color-border)",
                    }}
                  >
                    {/* Header */}
                    <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          {edu.current && (
                            <span className="badge-accent text-[10px]">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#00ff9d] mr-1 animate-pulse inline-block" />
                              Current
                            </span>
                          )}
                        </div>
                        <h3 className="text-base font-bold" style={{ color: "var(--color-text)" }}>
                          {edu.degree}
                        </h3>
                        <p className="font-semibold text-accent-light text-sm">{edu.institution}</p>
                        <p className="text-sm" style={{ color: "var(--color-text-muted)" }}>{edu.field}</p>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-1.5 text-xs font-mono justify-end" style={{ color: "var(--color-text-subtle)" }}>
                          <Calendar size={11} />
                          {edu.startYear} — {edu.current ? "Present" : (edu.endYear || "—")}
                        </div>
                        {edu.grade && (
                          <div className="flex items-center gap-1.5 text-xs mt-1 justify-end" style={{ color: "var(--color-text-muted)" }}>
                            <Award size={11} className="text-yellow-400" /> {edu.grade}
                          </div>
                        )}
                      </div>
                    </div>

                    {edu.description && (
                      <p className="text-sm leading-relaxed mt-3" style={{ color: "var(--color-text-muted)" }}>
                        {edu.description}
                      </p>
                    )}

                    {edu.activities && (
                      <div className="mt-3 pt-3" style={{ borderTop: "1px solid var(--color-border)" }}>
                        <p className="text-xs font-semibold mb-1" style={{ color: "var(--color-text-muted)" }}>
                          Activities &amp; Societies
                        </p>
                        <p className="text-xs leading-relaxed" style={{ color: "var(--color-text-subtle)" }}>
                          {edu.activities}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
