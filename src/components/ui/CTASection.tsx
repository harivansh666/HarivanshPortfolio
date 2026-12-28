"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import type { SiteConfig } from "@/types";

interface CTASectionProps {
  config: SiteConfig;
}

export default function CTASection({ config }: CTASectionProps) {
  return (
    <section className="py-28 border-t border-[rgba(255,255,255,0.04)]">
      <div className="max-w-6xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative rounded-3xl overflow-hidden border border-[rgba(255,255,255,0.07)] bg-surface p-12 md:p-16 text-center"
        >
          {/* Gradient bg */}
          <div className="absolute inset-0"
            style={{
              background: "radial-gradient(ellipse 80% 60% at 50% 50%, rgba(124,58,237,0.08) 0%, transparent 70%)",
            }}
          />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-72 h-px"
            style={{
              background: "linear-gradient(90deg, transparent, rgba(124,58,237,0.5), rgba(99,102,241,0.5), transparent)",
            }}
          />
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-48 h-px"
            style={{
              background: "linear-gradient(90deg, transparent, rgba(124,58,237,0.2), transparent)",
            }}
          />

          <div className="relative">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/20 text-accent-light text-xs font-medium mb-8"
            >
              <Sparkles size={12} />
              {config.heroAvailable ? "Open to new projects" : "Let's connect"}
            </motion.div>

            <h2 className="text-display-lg font-bold text-text mb-5">
              Let&apos;s build something
              <br />
              <span className="gradient-text">remarkable.</span>
            </h2>

            <p className="text-text-muted max-w-lg mx-auto mb-10 leading-relaxed">
              Whether it&apos;s an API, a caching layer, or a deployment pipeline
              — I&apos;m interested in backend problems worth solving.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/contact"
                className="group btn-primary px-7 py-3 text-sm"
              >
                Start a Conversation
                <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <Link href="/projects" className="btn-secondary px-7 py-3 text-sm">
                See My Work
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
