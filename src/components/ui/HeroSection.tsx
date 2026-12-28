"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Mail, Github, Linkedin, Zap } from "lucide-react";
import TypewriterText from "./TypewriterText";
import GradientOrbs from "./GradientOrbs";
import StrategicFlow from "@/components/animations/StrategicFlow";
import CyberGrid from "./CyberGrid";
import GlitchText from "./GlitchText";
import HologramTerminal from "./HologramTerminal";
import type { SiteConfig } from "@/types";

interface HeroSectionProps {
  config: SiteConfig;
}

export default function HeroSection({ config }: HeroSectionProps) {
  let roles: string[] = [];
  let stats: { value: string; label: string }[] = [];

  try { roles = JSON.parse(config.heroRoles); } catch { roles = ["Backend Developer"]; }
  try { stats = JSON.parse(config.statsJson); } catch { stats = []; }

  const nameParts = config.heroName.split(" ");
  const firstName = nameParts[0];
  const lastName = nameParts.slice(1).join(" ");

  const fadeUp = (delay = 0) => ({
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] },
  });

  return (
    <section className="relative min-h-[100svh] flex items-center overflow-hidden scanlines">
      {/* Layer 0: Absolute dark base */}
      <div className="absolute inset-0 bg-background" />

      {/* Layer 1: Dot grid */}
      <div className="absolute inset-0 dot-bg opacity-60" />

      {/* Layer 2: Gradient orbs */}
      <GradientOrbs />

      {/* Layer 3: Strategic Flow — nodes + connections + flow pulses */}
      <div className="absolute inset-0">
        <StrategicFlow density="medium" interactive={true} />
      </div>

      {/* Layer 4: Radial vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse 80% 80% at 50% 50%, transparent 40%, rgba(2,2,9,0.7) 100%)",
        }}
      />

      {/* Layer 5: Top and bottom fades */}
      <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-b from-background to-transparent pointer-events-none" />
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent pointer-events-none z-10" />

      {/* 3D Cyber grid at bottom */}
      <CyberGrid />

      {/* Main content */}
      <div className="relative z-20 max-w-7xl mx-auto px-6 w-full py-28">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-12 lg:gap-20 items-center">

          {/* ── Left: Content ── */}
          <div className="max-w-2xl">
            {/* Available badge */}
            <motion.div {...fadeUp(0.1)} className="mb-8">
              <div
                className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full text-sm"
                style={{
                  background: config.heroAvailable
                    ? "rgba(0,255,157,0.06)"
                    : "rgba(245,158,11,0.06)",
                  border: config.heroAvailable
                    ? "1px solid rgba(0,255,157,0.2)"
                    : "1px solid rgba(245,158,11,0.2)",
                  boxShadow: config.heroAvailable
                    ? "0 0 20px rgba(0,255,157,0.06)"
                    : "none",
                }}
              >
                <span className="relative flex h-2 w-2">
                  <span
                    className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                    style={{ background: config.heroAvailable ? "#00ff9d" : "#f59e0b" }}
                  />
                  <span
                    className="relative inline-flex rounded-full h-2 w-2"
                    style={{ background: config.heroAvailable ? "#00ff9d" : "#f59e0b" }}
                  />
                </span>
                <span style={{ color: config.heroAvailable ? "#00ff9d" : "#f59e0b", fontFamily: "monospace", fontSize: "12px", fontWeight: 500, letterSpacing: "0.05em" }}>
                  {config.heroAvailable ? "AVAILABLE_FOR_HIRE" : "NOT_AVAILABLE"}
                </span>
              </div>
            </motion.div>

            {/* Name — massive with glitch */}
            <motion.div {...fadeUp(0.2)} className="mb-6">
              <h1
                className="font-black leading-none tracking-[-0.04em]"
                style={{ fontSize: "clamp(4.5rem, 10vw, 9rem)" }}
              >
                <GlitchText
                  text={firstName}
                  className="block text-text"
                />
                <GlitchText
                  text={lastName + "."}
                  className="block gradient-text"
                />
              </h1>
            </motion.div>

            {/* Typewriter roles */}
            <motion.div {...fadeUp(0.35)} className="flex items-center gap-3 mb-8">
              <span
                className="font-mono text-xs tracking-widest"
                style={{ color: "rgba(6,214,255,0.5)" }}
              >
                &gt;_
              </span>
              <TypewriterText
                words={roles}
                className="text-display-md font-bold gradient-text-accent"
              />
            </motion.div>

            {/* Tagline */}
            <motion.p
              {...fadeUp(0.45)}
              className="text-text-muted text-lg leading-relaxed max-w-xl mb-10 text-balance"
            >
              {config.heroTagline}
            </motion.p>

            {/* CTAs */}
            <motion.div {...fadeUp(0.55)} className="flex flex-wrap items-center gap-4 mb-14">
              <Link href="/projects" className="group btn-primary px-7 py-3 text-sm">
                <Zap size={15} className="text-yellow-300" />
                View Projects
                <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <Link href="/contact" className="btn-cyber text-sm">
                <Mail size={14} />
                Get in Touch
              </Link>
              <div className="flex items-center gap-2">
                {[
                  { icon: Github, href: config.githubUrl, label: "GitHub" },
                  { icon: Linkedin, href: config.linkedinUrl, label: "LinkedIn" },
                ].map(({ icon: Icon, href, label }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="p-2.5 rounded-xl text-text-muted hover:text-text transition-all duration-200"
                    style={{
                      background: "rgba(255,255,255,0.04)",
                      border: "1px solid rgba(255,255,255,0.07)",
                    }}
                  >
                    <Icon size={16} />
                  </a>
                ))}
              </div>
            </motion.div>

            {/* Stats */}
            {stats.length > 0 && (
              <motion.div
                {...fadeUp(0.65)}
                className="flex flex-wrap gap-8"
              >
                {stats.map((stat, i) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.65 + i * 0.08 }}
                    className="flex flex-col"
                  >
                    <span
                      className="text-2xl font-bold tracking-tight"
                      style={{
                        background: "linear-gradient(135deg, #f1f5f9, #a78bfa)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                      }}
                    >
                      {stat.value}
                    </span>
                    <span className="text-xs text-text-subtle mt-0.5 font-mono">{stat.label}</span>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>

          {/* ── Right: Hologram Terminal ── */}
          <div className="hidden lg:flex justify-center items-center">
            <HologramTerminal />
          </div>
        </div>
      </div>

      {/* Corner decorations */}
      <div className="absolute top-20 left-6 pointer-events-none hidden lg:block" aria-hidden>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="flex flex-col gap-1"
        >
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="h-px"
              style={{
                width: `${(4 - i) * 16}px`,
                background: "rgba(6,214,255,0.3)",
                opacity: 1 - i * 0.2,
              }}
            />
          ))}
        </motion.div>
      </div>
      <div className="absolute top-20 right-6 pointer-events-none hidden lg:block" aria-hidden>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="flex flex-col gap-1 items-end"
        >
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="h-px"
              style={{
                width: `${(4 - i) * 16}px`,
                background: "rgba(124,58,237,0.4)",
                opacity: 1 - i * 0.2,
              }}
            />
          ))}
        </motion.div>
      </div>

      {/* Floating tech badges – scattered in hero */}
      {[
        { text: "Node.js", x: "8%", y: "30%", delay: 1.2, hue: 191 },
        { text: "NestJS", x: "85%", y: "20%", delay: 1.4, hue: 262 },
        { text: "PostgreSQL", x: "75%", y: "72%", delay: 1.6, hue: 191 },
        { text: "TypeScript", x: "12%", y: "68%", delay: 1.8, hue: 262 },
      ].map((badge) => (
        <motion.div
          key={badge.text}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: badge.delay, duration: 0.5, ease: "easeOut" }}
          className="absolute hidden xl:block pointer-events-none"
          style={{ left: badge.x, top: badge.y }}
        >
          <div
            className="px-3 py-1.5 rounded-lg text-xs font-mono font-medium animate-float"
            style={{
              background: `hsla(${badge.hue}, 70%, 50%, 0.06)`,
              border: `1px solid hsla(${badge.hue}, 70%, 70%, 0.15)`,
              color: `hsla(${badge.hue}, 80%, 80%, 0.7)`,
              textShadow: `0 0 10px hsla(${badge.hue}, 80%, 70%, 0.4)`,
              animationDelay: `${badge.delay * 0.5}s`,
              backdropFilter: "blur(4px)",
            }}
          >
            {badge.text}
          </div>
        </motion.div>
      ))}
    </section>
  );
}
