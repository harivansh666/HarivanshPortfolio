"use client";

import { motion } from "framer-motion";
import { Code2, Server, BarChart3 } from "lucide-react";
import type { Skill } from "@/types";

interface SkillsSectionProps {
  skills: Skill[];
}

const categoryConfig: Record<string, { icon: typeof Code2; color: string; bg: string; border: string }> = {
  Backend: {
    icon: Code2,
    color: "text-violet-400",
    bg: "bg-violet-400/10",
    border: "border-violet-400/20",
  },
  Languages: {
    icon: Server,
    color: "text-emerald-400",
    bg: "bg-emerald-400/10",
    border: "border-emerald-400/20",
  },
  "AI Engineering": {
    icon: BarChart3,
    color: "text-amber-400",
    bg: "bg-amber-400/10",
    border: "border-amber-400/20",
  },
};

const defaultConfig = {
  icon: Code2,
  color: "text-accent-light",
  bg: "bg-accent/10",
  border: "border-accent/20",
};

export default function SkillsSection({ skills }: SkillsSectionProps) {
  const grouped = skills.reduce<Record<string, Skill[]>>((acc, skill) => {
    if (!acc[skill.category]) acc[skill.category] = [];
    acc[skill.category].push(skill);
    return acc;
  }, {});

  const categories = Object.entries(grouped);

  return (
    <section className="py-28 relative border-t border-[rgba(255,255,255,0.04)]">
      <div className="max-w-6xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-14"
        >
          <p className="section-label mb-3">{`// What I Bring`}</p>
          <h2 className="text-display-lg font-bold text-text">Core Capabilities</h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {categories.map(([category, catSkills], i) => {
            const cfg = categoryConfig[category] ?? defaultConfig;
            const Icon = cfg.icon;
            return (
              <motion.div
                key={category}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="group relative rounded-2xl bg-surface border border-[rgba(255,255,255,0.07)] hover:border-[rgba(255,255,255,0.11)] p-6 transition-all duration-300 overflow-hidden"
              >
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{
                    background: "radial-gradient(circle at top left, rgba(124,58,237,0.05), transparent 60%)",
                  }}
                />
                <div className="relative">
                  <div className={`inline-flex p-3 rounded-xl border ${cfg.bg} ${cfg.border} mb-5`}>
                    <Icon size={18} className={cfg.color} />
                  </div>
                  <h3 className="font-semibold text-text mb-5 text-base">{category}</h3>
                  <div className="space-y-3">
                    {catSkills
                      .sort((a, b) => a.order - b.order)
                      .map((skill, si) => (
                        <motion.div
                          key={skill.id}
                          initial={{ opacity: 0, x: -10 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.3, delay: i * 0.1 + si * 0.04 }}
                          className="flex items-center gap-3"
                        >
                          <span className={`w-1 h-1 rounded-full ${cfg.color} flex-shrink-0`} style={{ background: "currentColor" }} />
                          <span className="text-sm text-text-muted">{skill.name}</span>
                        </motion.div>
                      ))}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
