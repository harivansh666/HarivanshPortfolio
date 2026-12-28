import { prisma } from "@/lib/prisma";
import { parseTechStack } from "@/lib/utils";
import { Download, Github, Linkedin, Mail, MapPin, Globe } from "lucide-react";
import type { Metadata } from "next";
import ExperiencePoints from "@/components/ui/ExperiencePoints";
import ResumePrintButton from "@/components/ui/ResumePrintButton";

export const metadata: Metadata = {
  title: "Resume",
  description: "Harivansh — Backend Developer. Full resume with experience, education, and skills.",
};

export const dynamic = "force-dynamic";

export default async function ResumePage() {
  const [config, experience, skills, education] = await Promise.all([
    prisma.siteConfig.findFirst(),
    prisma.experience.findMany({ orderBy: { order: "asc" } }),
    prisma.skill.findMany({ orderBy: { order: "asc" } }),
    prisma.education.findMany({ orderBy: { order: "asc" } }),
  ]);

  // Group skills by category
  const skillsByCategory = skills.reduce<Record<string, string[]>>((acc, s) => {
    if (!acc[s.category]) acc[s.category] = [];
    acc[s.category].push(s.name);
    return acc;
  }, {});

  const name = config?.heroName || "Harivansh";
  const title = config?.heroTitle || "Backend Developer";
  const email = config?.email || "";
  const location = config?.location || "";
  const github = config?.githubUrl || "";
  const linkedin = config?.linkedinUrl || "";

  return (
    <div className="min-h-screen" style={{ background: "var(--color-bg)" }}>
      {/* Action bar — hidden on print */}
      <div
        className="no-print sticky top-0 z-40 px-6 py-3 flex items-center justify-between"
        style={{ background: "var(--color-surface)", borderBottom: "1px solid var(--color-border)" }}
      >
        <span className="text-sm font-medium" style={{ color: "var(--color-text-muted)" }}>
          Resume — {name}
        </span>
        <div className="flex items-center gap-2">
          {config?.resumeUrl && (
            <a href={config.resumeUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary text-xs flex items-center gap-1.5">
              <Download size={13} /> Download PDF
            </a>
          )}
          <ResumePrintButton />
        </div>
      </div>

      {/* Resume content */}
      <div className="print-full max-w-4xl mx-auto px-8 py-12">
        {/* ── Header ── */}
        <header className="mb-8 pb-8" style={{ borderBottom: "2px solid var(--color-border)" }}>
          <h1 className="text-4xl font-black mb-1 tracking-tight" style={{ color: "var(--color-text)" }}>
            {name}
          </h1>
          <p className="text-lg font-medium mb-4 text-accent-light">{title}</p>

          <div className="flex flex-wrap gap-4 text-sm" style={{ color: "var(--color-text-muted)" }}>
            {email && (
              <a href={`mailto:${email}`} className="flex items-center gap-1.5 hover:text-accent-light transition-colors">
                <Mail size={13} /> {email}
              </a>
            )}
            {location && (
              <span className="flex items-center gap-1.5">
                <MapPin size={13} /> {location}
              </span>
            )}
            {github && (
              <a href={github} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-accent-light transition-colors">
                <Github size={13} /> {github.replace("https://", "")}
              </a>
            )}
            {linkedin && (
            <a href={linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-accent-light transition-colors">
              <Linkedin size={13} /> {linkedin.replace("https://", "")}
            </a>
          )}
            <span className="flex items-center gap-1.5">
              <Globe size={13} /> github.com/harivansh666
            </span>
          </div>
        </header>

        {/* ── Summary ── */}
        {config?.aboutBio && (
          <section className="mb-8">
            <h2 className="resume-section-title">Summary</h2>
            <p className="text-sm leading-relaxed" style={{ color: "var(--color-text-muted)" }}>
              {config.aboutBio}
              {config.aboutBio2 && ` ${config.aboutBio2}`}
            </p>
          </section>
        )}

        {/* ── Experience ── */}
        {experience.length > 0 && (
          <section className="mb-8">
            <h2 className="resume-section-title">Experience</h2>
            <div className="space-y-6">
              {experience.map((exp) => {
                const expSkills = parseTechStack(exp.skills);
                return (
                  <div key={exp.id}>
                    <div className="flex flex-wrap items-start justify-between gap-2 mb-1">
                      <div>
                        <h3 className="text-base font-bold" style={{ color: "var(--color-text)" }}>
                          {exp.role}
                        </h3>
                        <p className="font-semibold text-sm text-accent-light">{exp.company}</p>
                      </div>
                      <div className="text-right text-xs" style={{ color: "var(--color-text-subtle)" }}>
                        <div>{exp.duration}</div>
                        {exp.location && <div>{exp.location}</div>}
                      </div>
                    </div>
                    <div className="mt-2 mb-3">
                      <ExperiencePoints description={exp.description} />
                    </div>
                    {expSkills.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {expSkills.map((s) => (
                          <span key={s} className="badge-muted text-[10px]">{s}</span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ── Education ── */}
        {education.length > 0 && (
          <section className="mb-8">
            <h2 className="resume-section-title">Education</h2>
            <div className="space-y-4">
              {education.map((edu) => (
                <div key={edu.id} className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold" style={{ color: "var(--color-text)" }}>
                      {edu.degree} in {edu.field}
                    </h3>
                    <p className="text-sm font-semibold text-accent-light">{edu.institution}</p>
                    {edu.description && (
                      <p className="text-xs mt-1" style={{ color: "var(--color-text-muted)" }}>{edu.description}</p>
                    )}
                  </div>
                  <div className="text-xs text-right" style={{ color: "var(--color-text-subtle)" }}>
                    <div>{edu.startYear} — {edu.current ? "Present" : (edu.endYear || "")}</div>
                    {edu.grade && <div className="text-yellow-500">{edu.grade}</div>}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── Skills ── */}
        {Object.keys(skillsByCategory).length > 0 && (
          <section className="mb-8">
            <h2 className="resume-section-title">Skills</h2>
            <div className="space-y-2">
              {Object.entries(skillsByCategory).map(([category, names]) => (
                <div key={category} className="flex gap-3 items-start text-sm">
                  <span className="font-semibold w-40 flex-shrink-0" style={{ color: "var(--color-text)" }}>
                    {category}
                  </span>
                  <span style={{ color: "var(--color-text-muted)" }}>{names.join(", ")}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── Footer ── */}
        <footer className="mt-12 pt-6 text-center text-xs" style={{ borderTop: "1px solid var(--color-border)", color: "var(--color-text-subtle)" }}>
          Generated from github.com/harivansh666 · Last updated {new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })}
        </footer>
      </div>

    </div>
  );
}
