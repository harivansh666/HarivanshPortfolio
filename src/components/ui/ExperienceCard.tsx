"use client";

import { motion } from "framer-motion";
import { MapPin, Calendar } from "lucide-react";
import { parseTechStack } from "@/lib/utils";
import ExperiencePoints from "./ExperiencePoints";
import type { Experience } from "@/types";

interface ExperienceCardProps {
  experience: Experience;
  index?: number;
  isLast?: boolean;
}

export default function ExperienceCard({
  experience,
  index = 0,
  isLast = false,
}: ExperienceCardProps) {
  const skills = parseTechStack(experience.skills);

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="relative flex gap-8"
    >
      {/* Timeline */}
      <div className="flex flex-col items-center flex-shrink-0">
        <div className="relative mt-5">
          <div className="w-3 h-3 rounded-full bg-accent border-2 border-background ring-4 ring-accent/15 shadow-glow-sm" />
        </div>
        {!isLast && (
          <div className="w-px flex-1 mt-3" style={{
            background: "linear-gradient(to bottom, rgba(124,58,237,0.3), rgba(124,58,237,0.05) 80%, transparent)",
          }} />
        )}
      </div>

      {/* Card */}
      <div className="pb-14 flex-1 min-w-0">
        <div className="group relative p-6 rounded-2xl bg-surface border border-[rgba(255,255,255,0.07)] hover:border-[rgba(255,255,255,0.11)] hover:bg-surface-2 transition-all duration-300 shadow-card hover:shadow-card-hover overflow-hidden">
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            style={{ background: "radial-gradient(circle at top left, rgba(124,58,237,0.04), transparent 50%)" }}
          />
          <div className="relative">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">
              <div>
                <h3 className="font-semibold text-text text-base">{experience.role}</h3>
                <p className="text-accent-light text-sm font-medium mt-0.5">{experience.company}</p>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-text-subtle flex-shrink-0">
                <span className="flex items-center gap-1.5">
                  <Calendar size={11} />
                  {experience.duration}
                </span>
                {experience.location && (
                  <span className="flex items-center gap-1.5">
                    <MapPin size={11} />
                    {experience.location}
                  </span>
                )}
              </div>
            </div>

            {skills.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-5">
                {skills.map((skill) => (
                  <span key={skill} className="badge-accent text-xs">{skill}</span>
                ))}
              </div>
            )}

            <ExperiencePoints description={experience.description} limit={4} />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
