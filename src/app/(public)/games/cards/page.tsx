import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import RiskCards from "@/components/games/RiskCards";
import GradientOrbs from "@/components/ui/GradientOrbs";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Push Your Luck — Harivansh",
  description: "A push-your-luck card game demonstrating risk-reward mechanics and loss aversion.",
};

export default function CardsGamePage() {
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
          <p className="section-label mb-3">Cards · Push Your Luck</p>
          <h1 className="text-display-md font-black text-text mb-3">Risk Card Game</h1>
          <p className="text-text-muted">
            Flip cards to accumulate points. Cash out before you bust.
            The deck gets riskier the longer you wait.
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
            <RiskCards />
          </Suspense>
        </div>

        {/* Design notes */}
        <div
          className="mt-8 p-5 rounded-xl"
          style={{
            background: "rgba(6,214,255,0.04)",
            border: "1px solid rgba(6,214,255,0.12)",
          }}
        >
          <h3 className="text-sm font-semibold text-cyan mb-2">What this demonstrates</h3>
          <p className="text-text-muted text-sm leading-relaxed">
            Push-your-luck is one of the most powerful engagement mechanics in game design because it exploits
            <strong className="text-text"> loss aversion</strong>: the fear of losing what you&apos;ve already earned
            fights against the desire for more. As the deck thins, the bust percentage displayed in real-time
            creates <strong className="text-text">transparent risk</strong> — players feel smart when they cash out
            and feel responsible (not cheated) when they bust. The banked vs. streak separation means players
            always have something to protect, ensuring continued investment in each round.
          </p>
        </div>
      </div>
    </div>
  );
}
