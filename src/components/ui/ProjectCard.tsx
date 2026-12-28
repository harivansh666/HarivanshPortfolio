"use client";

import Link from "next/link";
import SafeImage from "@/components/ui/SafeImage";
import { motion } from "framer-motion";
import { Github, ExternalLink, ArrowUpRight } from "lucide-react";
import { parseTechStack } from "@/lib/utils";
import TiltCard from "./TiltCard";
import type { Project } from "@/types";

interface ProjectCardProps {
  project: Project;
  index?: number;
  featured?: boolean;
}

export default function ProjectCard({ project, index = 0, featured = false }: ProjectCardProps) {
  const techStack = parseTechStack(project.techStack);

  if (featured) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.55, delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}
      >
        <TiltCard
          className="group relative overflow-hidden rounded-2xl flex flex-col h-full"
          glowColor="rgba(124,58,237,0.12)"
          intensity={10}
        >
          <div
            className="relative overflow-hidden rounded-2xl flex flex-col h-full"
            style={{
              background: "linear-gradient(135deg, rgba(11,11,20,0.95), rgba(18,18,30,0.9))",
              border: "1px solid rgba(255,255,255,0.07)",
              boxShadow: "0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05)",
              transition: "border-color 0.3s",
            }}
          >
            {/* Image */}
            <Link href={`/projects/${project.slug}`} className="block relative h-48 overflow-hidden bg-surface-3 flex-shrink-0">
              {project.image ? (
                <SafeImage
                  src={project.image}
                  alt={project.title}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                  sizes="(max-width:768px)100vw,33vw"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center"
                  style={{ background: "linear-gradient(135deg, rgba(124,58,237,0.1), rgba(6,214,255,0.05))" }}>
                  <span className="text-5xl font-black text-accent/10">{project.title.charAt(0)}</span>
                </div>
              )}
              {/* Image overlay gradient */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b0b14] via-[#0b0b14]/30 to-transparent" />
              {/* Hover reveal */}
              <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-1 group-hover:translate-y-0">
                <div className="p-2 rounded-xl"
                  style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.1)" }}>
                  <ArrowUpRight size={13} className="text-text-muted" />
                </div>
              </div>
            </Link>

            {/* Content */}
            <div className="p-5 flex flex-col flex-1">
              <Link href={`/projects/${project.slug}`}>
                <h3 className="font-semibold text-text text-sm mb-2 group-hover:text-accent-light transition-colors leading-snug">
                  {project.title}
                </h3>
              </Link>
              <p className="text-text-muted text-xs leading-relaxed mb-4 flex-1 line-clamp-3">
                {project.description}
              </p>
              <div className="flex flex-wrap gap-1.5 mb-4">
                {techStack.slice(0, 4).map((tech) => (
                  <span key={tech} className="badge-accent text-[10px]">{tech}</span>
                ))}
                {techStack.length > 4 && (
                  <span className="badge-muted text-[10px]">+{techStack.length - 4}</span>
                )}
              </div>
              <div
                className="flex items-center justify-between pt-3"
                style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}
              >
                <Link href={`/projects/${project.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs text-accent-light hover:text-cyan transition-colors font-medium font-mono">
                  case_study <ArrowUpRight size={11} />
                </Link>
                <div className="flex items-center gap-1">
                  {project.githubLink && (
                    <a href={project.githubLink} target="_blank" rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="p-1.5 rounded-lg text-text-subtle hover:text-text-muted transition-colors hover:bg-surface-3">
                      <Github size={12} />
                    </a>
                  )}
                  {project.liveLink && (
                    <a href={project.liveLink} target="_blank" rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="p-1.5 rounded-lg text-text-subtle hover:text-text-muted transition-colors hover:bg-surface-3">
                      <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom glow line */}
            <div className="absolute bottom-0 left-0 right-0 h-[1px] opacity-0 group-hover:opacity-100 transition-opacity duration-500"
              style={{ background: "linear-gradient(90deg, transparent, rgba(124,58,237,0.5), rgba(6,214,255,0.3), transparent)" }} />
          </div>
        </TiltCard>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-30px" }}
      transition={{ duration: 0.4, delay: index * 0.06 }}
    >
      <TiltCard
        className="group rounded-2xl p-5 flex flex-col h-full"
        glowColor="rgba(6,214,255,0.08)"
        intensity={8}
      >
        <div
          className="rounded-2xl p-5 flex flex-col h-full"
          style={{
            background: "rgba(11,11,20,0.8)",
            border: "1px solid rgba(255,255,255,0.06)",
            boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
          }}
        >
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: "rgba(124,58,237,0.1)", border: "1px solid rgba(124,58,237,0.2)" }}>
              <span className="text-accent-light font-mono text-xs font-bold">
                {project.title.charAt(0)}
              </span>
            </div>
            <div className="flex items-center gap-1">
              {project.githubLink && (
                <a href={project.githubLink} target="_blank" rel="noopener noreferrer"
                  className="p-1.5 text-text-subtle hover:text-text-muted transition-colors rounded-lg hover:bg-surface-3">
                  <Github size={12} />
                </a>
              )}
              {project.liveLink && (
                <a href={project.liveLink} target="_blank" rel="noopener noreferrer"
                  className="p-1.5 text-text-subtle hover:text-text-muted transition-colors rounded-lg hover:bg-surface-3">
                  <ExternalLink size={12} />
                </a>
              )}
            </div>
          </div>
          <Link href={`/projects/${project.slug}`} className="flex-1 flex flex-col">
            <h3 className="font-semibold text-text text-sm mb-2 group-hover:text-accent-light transition-colors">
              {project.title}
            </h3>
            <p className="text-text-muted text-xs leading-relaxed mb-3 flex-1 line-clamp-3">
              {project.description}
            </p>
            <div className="flex flex-wrap gap-1">
              {techStack.slice(0, 3).map((tech) => (
                <span key={tech} className="badge-accent text-[10px]">{tech}</span>
              ))}
              {techStack.length > 3 && (
                <span className="badge-muted text-[10px]">+{techStack.length - 3}</span>
              )}
            </div>
          </Link>
        </div>
      </TiltCard>
    </motion.div>
  );
}
