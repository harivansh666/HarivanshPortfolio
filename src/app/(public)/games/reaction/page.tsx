import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ReactionTest from "@/components/games/ReactionTest";
import GradientOrbs from "@/components/ui/GradientOrbs";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Reaction Speed Test — Harivansh",
  description: "A 5-round reaction speed test demonstrating skill calibration and transparent feedback loops.",
};

export default function ReactionGamePage() {
  return (
    <div className="relative min-h-screen bg-background dot-bg overflow-hidden">
      <GradientOrbs />
      <div className="relative z-10 max-w-xl mx-auto px-6 py-20">
        {/* Nav */}
        <Link
          href="/games"
          className="inline-flex items-center gap-2 text-sm text-text-muted hover:text-text transition-colors mb-8 group"
        >
          <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-1" />
          Back to Games
        </Link>

        {/* Header */}
        <div className="mb-10">
          <p className="section-label mb-3">Reflex · 5 Rounds</p>
          <h1 className="text-display-md font-black text-text mb-3">Reaction Speed</h1>
          <p className="text-text-muted">
            Wait for green, click immediately. Five rounds. Honest feedback.
            Can you beat your personal best?
          </p>
        </div>

        {/* Game */}
        <div
          className="rounded-2xl p-6 md:p-8"
          style={{
            background: "rgba(11,11,20,0.9)",
            border: "1px solid rgba(255,255,255,0.08)",
            boxShadow: "0 8px 40px rgba(0,0,0,0.5)",
          }}
        >
          <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-surface-2" />}>
            <ReactionTest />
          </Suspense>
        </div>

        {/* Tier reference */}
        <div
          className="mt-6 p-4 rounded-xl"
          style={{
            background: "rgba(255,255,255,0.02)",
            border: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          <p className="text-xs text-text-subtle font-mono mb-3">Skill Tiers</p>
          <div className="grid grid-cols-3 gap-2">
            {[
              { tier: "LEGENDARY", range: "< 180ms", color: "#fbbf24" },
              { tier: "ELITE", range: "< 220ms", color: "#a78bfa" },
              { tier: "PRO", range: "< 260ms", color: "#06d6ff" },
              { tier: "SKILLED", range: "< 310ms", color: "#00ff9d" },
              { tier: "AVERAGE", range: "< 380ms", color: "#f97316" },
              { tier: "SLOW", range: "380ms+", color: "#6b7280" },
            ].map((t) => (
              <div key={t.tier} className="text-center">
                <div className="text-[10px] font-mono font-bold" style={{ color: t.color }}>
                  {t.tier}
                </div>
                <div className="text-[9px] text-text-subtle">{t.range}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Design notes */}
        <div
          className="mt-4 p-5 rounded-xl"
          style={{
            background: "rgba(0,255,157,0.04)",
            border: "1px solid rgba(0,255,157,0.12)",
          }}
        >
          <h3 className="text-sm font-semibold mb-2" style={{ color: "#00ff9d" }}>What this demonstrates</h3>
          <p className="text-text-muted text-sm leading-relaxed">
            Reaction speed games seem trivially simple, but their replayability comes entirely from
            <strong className="text-text"> transparent skill progression</strong>. Seeing your exact millisecond time,
            a tier label, and a personal best turns a single interaction into a self-improvement challenge.
            The random wait interval prevents muscle-memory gaming and maintains genuine challenge.
            This mirrors the design of onboarding tutorials and daily challenges that keep players returning
            by giving them a clear, honest number to beat.
          </p>
        </div>
      </div>
    </div>
  );
}
