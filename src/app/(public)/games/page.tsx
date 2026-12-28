import Link from "next/link";
import { ArrowRight, Zap } from "lucide-react";
import GradientOrbs from "@/components/ui/GradientOrbs";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Playable Experiments — Harivansh",
  description: "Mini-games demonstrating game design principles: engagement loops, risk-reward mechanics, and reaction-based interaction.",
};

const GAMES = [
  {
    href: "/games/chess",
    emoji: "♟️",
    title: "Chess Puzzles",
    subtitle: "Mate in One",
    description:
      "Five hand-picked checkmate puzzles across classic patterns. Select a piece, find the decisive move. Tests spatial reasoning and tactical vision.",
    tags: ["Pattern Recognition", "Spatial Reasoning", "Puzzle Design"],
    concept: "Reveals the player's strategic depth and highlights the satisfaction loop of a single decisive insight.",
    accentColor: "#a78bfa",
    glowColor: "rgba(124,58,237,0.15)",
  },
  {
    href: "/games/cards",
    emoji: "🃏",
    title: "Push Your Luck",
    subtitle: "Risk Card Game",
    description:
      "Flip cards to accumulate points. Cash out before you bust. As the deck thins, the bust probability rises — creating mounting tension with every flip.",
    tags: ["Risk / Reward", "Loss Aversion", "Retention Loop"],
    concept:
      "Demonstrates push-your-luck mechanics, dynamic risk curves, and the \"just one more\" engagement hook central to idle and card games.",
    accentColor: "#06d6ff",
    glowColor: "rgba(6,214,255,0.1)",
  },
  {
    href: "/games/reaction",
    emoji: "⚡",
    title: "Reaction Speed",
    subtitle: "5-Round Test",
    description:
      "Wait for green, then click as fast as possible. Five rounds, personal records, skill tier ratings. Deceptively simple — surprisingly hard to master.",
    tags: ["Skill Calibration", "Feedback Loop", "Replayability"],
    concept:
      "Shows how a minimalist feedback loop — time, tier, personal best — creates compulsive replayability through transparent skill progression.",
    accentColor: "#00ff9d",
    glowColor: "rgba(0,255,157,0.08)",
  },
];

const DESIGN_PRINCIPLES = [
  {
    title: "Core Loop First",
    desc: "Every game has a single-sentence loop: flip or bail, click on green, find the mate. Complexity is layered on top — never substituted for the core.",
  },
  {
    title: "Transparent Risk",
    desc: "Players always know the current bust percentage, their tier, or how many moves they've tried. Clarity builds trust and keeps frustration low.",
  },
  {
    title: "Variable Reward",
    desc: "Card values vary (+10, +15, +25, +50), reaction tier labels change, puzzle difficulty scales. Variable rewards are the engine of engagement.",
  },
  {
    title: "Personal Records",
    desc: "LocalStorage best scores turn a single session into a self-improvement game. The number to beat is your own, which means infinite replay value.",
  },
];

export default function GamesPage() {
  return (
    <div className="relative min-h-screen bg-background dot-bg overflow-hidden">
      <GradientOrbs />

      <div className="relative z-10 max-w-6xl mx-auto px-6 py-24">
        {/* Header */}
        <div className="mb-16 max-w-2xl">
          <p className="section-label mb-4">Interactive Demos</p>
          <h1 className="text-display-xl font-black mb-6">
            <span className="text-text">Playable</span>
            <br />
            <span className="gradient-text">Experiments</span>
          </h1>
          <p className="text-text-muted text-lg leading-relaxed text-balance">
            Three lightweight games, each designed to demonstrate a specific game design principle.
            No downloads, no logins — runs entirely in your browser.
          </p>
        </div>

        {/* Game cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-20">
          {GAMES.map((g) => (
            <Link key={g.href} href={g.href} className="group block">
              <div
                className="relative rounded-2xl p-6 h-full flex flex-col gap-4 transition-all duration-300"
                style={{
                  background: "rgba(11,11,20,0.8)",
                  border: "1px solid rgba(255,255,255,0.07)",
                  boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
                }}
              >
                {/* Hover glow */}
                <div
                  className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                  style={{
                    background: `radial-gradient(ellipse at 50% 0%, ${g.glowColor} 0%, transparent 70%)`,
                  }}
                />
                {/* Bottom border accent */}
                <div
                  className="absolute bottom-0 left-0 right-0 h-[1px] opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-b-2xl"
                  style={{ background: `linear-gradient(90deg, transparent, ${g.accentColor}50, transparent)` }}
                />

                <div className="relative z-10">
                  {/* Icon + title */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <div className="text-3xl mb-2">{g.emoji}</div>
                      <h2
                        className="text-base font-bold"
                        style={{ color: g.accentColor }}
                      >
                        {g.title}
                      </h2>
                      <p className="text-text-muted text-xs font-mono">{g.subtitle}</p>
                    </div>
                    <ArrowRight
                      size={16}
                      className="text-text-subtle mt-1 flex-shrink-0 transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </div>

                  {/* Description */}
                  <p className="text-text-muted text-sm leading-relaxed mb-4">
                    {g.description}
                  </p>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {g.tags.map((t) => (
                      <span
                        key={t}
                        className="text-[10px] font-mono px-2 py-0.5 rounded-md"
                        style={{
                          background: `${g.glowColor}`,
                          border: `1px solid ${g.accentColor}25`,
                          color: g.accentColor,
                        }}
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  {/* Play button */}
                  <div
                    className="inline-flex items-center gap-1.5 text-xs font-semibold transition-all duration-200 group-hover:gap-2.5"
                    style={{ color: g.accentColor }}
                  >
                    <Zap size={11} /> Play Now
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Design thinking section */}
        <div className="mb-16">
          <div className="glow-line-h mb-8" />
          <p className="section-label mb-4">Product Thinking</p>
          <h2 className="text-display-md font-bold text-text mb-8">
            Design Principles Behind Each Game
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {DESIGN_PRINCIPLES.map((p) => (
              <div
                key={p.title}
                className="p-5 rounded-xl"
                style={{
                  background: "rgba(255,255,255,0.02)",
                  border: "1px solid rgba(255,255,255,0.06)",
                }}
              >
                <h4 className="text-sm font-semibold text-text mb-2 flex items-center gap-2">
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ background: "#a78bfa", boxShadow: "0 0 6px rgba(167,139,250,0.5)" }}
                  />
                  {p.title}
                </h4>
                <p className="text-text-muted text-sm leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Each game's concept */}
        <div>
          <p className="section-label mb-4">What Each Game Demonstrates</p>
          <div className="space-y-3">
            {GAMES.map((g) => (
              <div
                key={g.title}
                className="flex gap-4 p-4 rounded-xl items-start"
                style={{
                  background: "rgba(255,255,255,0.02)",
                  border: "1px solid rgba(255,255,255,0.05)",
                }}
              >
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-sm"
                  style={{ background: g.glowColor, border: `1px solid ${g.accentColor}25` }}
                >
                  {g.emoji}
                </div>
                <div>
                  <h4
                    className="text-sm font-semibold mb-1"
                    style={{ color: g.accentColor }}
                  >
                    {g.title}
                  </h4>
                  <p className="text-text-muted text-sm leading-relaxed">{g.concept}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Back to portfolio */}
        <div className="mt-16 text-center">
          <Link href="/" className="btn-ghost text-sm inline-flex items-center gap-2">
            ← Back to Portfolio
          </Link>
        </div>
      </div>
    </div>
  );
}
