import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ChessPuzzle from "@/components/games/ChessPuzzle";
import GradientOrbs from "@/components/ui/GradientOrbs";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Chess Puzzles — Harivansh",
  description: "Five mate-in-one chess puzzles demonstrating pattern recognition and tactical vision.",
};

export default function ChessGamePage() {
  return (
    <div className="relative min-h-screen bg-background dot-bg overflow-hidden">
      <GradientOrbs />
      <div className="relative z-10 max-w-4xl mx-auto px-6 py-20">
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
          <p className="section-label mb-3">Chess · Mate in One</p>
          <h1 className="text-display-md font-black text-text mb-3">Chess Puzzles</h1>
          <p className="text-text-muted max-w-xl">
            Five classic checkmate positions. Select a piece, click your target square.
            Each puzzle demonstrates a distinct tactical pattern.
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
            <ChessPuzzle />
          </Suspense>
        </div>

        {/* Design notes */}
        <div
          className="mt-8 p-5 rounded-xl"
          style={{
            background: "rgba(124,58,237,0.04)",
            border: "1px solid rgba(124,58,237,0.12)",
          }}
        >
          <h3 className="text-sm font-semibold text-accent-light mb-2">What this demonstrates</h3>
          <p className="text-text-muted text-sm leading-relaxed">
            Chess puzzles create a tight <strong className="text-text">insight loop</strong>: the player scans the board,
            recognizes a pattern, executes the move, and gets immediate confirmation. The &ldquo;aha&rdquo; moment is
            the reward. Each puzzle uses a distinct tactical motif (back rank, smothered mate, knight geometry) to
            demonstrate how <strong className="text-text">pattern libraries</strong> are the foundation of strategic game mastery.
            From a product standpoint, these are micro-challenges with clear success states — the same structure that
            powers onboarding flows and tutorial designs.
          </p>
        </div>
      </div>
    </div>
  );
}
