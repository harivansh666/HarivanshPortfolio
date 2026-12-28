"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Coins, TrendingUp, Flame, RefreshCw, Trophy, AlertTriangle, Zap,
} from "lucide-react";

// ── Card model ────────────────────────────────────────────────────────────────
type CardType = "safe-low" | "safe-mid" | "safe-high" | "safe-jackpot" | "bust";

interface Card {
  type: CardType;
  value: number; // Points added (0 for bust)
}

// Deck composition: 30 cards total — 70% safe, 30% bust
const DECK_TEMPLATE: Card[] = [
  ...Array(10).fill({ type: "safe-low", value: 10 }),
  ...Array(8).fill({ type: "safe-mid", value: 15 }),
  ...Array(5).fill({ type: "safe-high", value: 25 }),
  ...Array(1).fill({ type: "safe-jackpot", value: 50 }),
  ...Array(6).fill({ type: "bust", value: 0 }),
];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function formatScore(n: number) {
  return n.toLocaleString();
}

// Risk percentage: how many busts remain relative to cards left
function riskPercent(deck: Card[], idx: number): number {
  const remaining = deck.slice(idx);
  const busts = remaining.filter((c) => c.type === "bust").length;
  return Math.round((busts / remaining.length) * 100);
}

// ── Card face visual ──────────────────────────────────────────────────────────
interface CardFaceProps {
  card: Card;
  flipped: boolean;
}

function CardVisual({ card, flipped }: CardFaceProps) {
  const isBust = card.type === "bust";
  const isJackpot = card.type === "safe-jackpot";

  return (
    <div
      className="relative w-40 h-56 rounded-2xl select-none"
      style={{ perspective: "800px" }}
    >
      {/* Inner container — flips */}
      <motion.div
        className="relative w-full h-full"
        initial={false}
        animate={{ rotateY: flipped ? 0 : 180 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        style={{ transformStyle: "preserve-3d" }}
      >
        {/* Front (value side) */}
        <div
          className="absolute inset-0 rounded-2xl flex flex-col items-center justify-center gap-3"
          style={{
            backfaceVisibility: "hidden",
            background: isBust
              ? "linear-gradient(135deg, rgba(239,68,68,0.12), rgba(220,38,38,0.06))"
              : isJackpot
              ? "linear-gradient(135deg, rgba(251,191,36,0.18), rgba(245,158,11,0.08))"
              : "linear-gradient(135deg, rgba(0,255,157,0.1), rgba(16,185,129,0.05))",
            border: isBust
              ? "1px solid rgba(239,68,68,0.35)"
              : isJackpot
              ? "1px solid rgba(251,191,36,0.4)"
              : "1px solid rgba(0,255,157,0.25)",
            boxShadow: isBust
              ? "0 0 30px rgba(239,68,68,0.12)"
              : isJackpot
              ? "0 0 30px rgba(251,191,36,0.15)"
              : "0 0 30px rgba(0,255,157,0.08)",
          }}
        >
          <span style={{ fontSize: "3rem" }}>
            {isBust ? "💥" : isJackpot ? "⚡" : card.value >= 25 ? "🔥" : "✦"}
          </span>
          <div className="text-center">
            <div
              className="text-3xl font-black font-mono"
              style={{
                color: isBust ? "#f87171" : isJackpot ? "#fbbf24" : "#00ff9d",
                textShadow: `0 0 20px currentColor`,
              }}
            >
              {isBust ? "BUST" : `+${card.value}`}
            </div>
            <div
              className="text-xs font-mono mt-0.5"
              style={{ color: isBust ? "#f87171" : isJackpot ? "#fbbf24" : "#00ff9d", opacity: 0.7 }}
            >
              {isBust ? "lose streak" : isJackpot ? "jackpot!" : "pts"}
            </div>
          </div>
        </div>

        {/* Back (pattern side) */}
        <div
          className="absolute inset-0 rounded-2xl flex items-center justify-center overflow-hidden"
          style={{
            backfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
            background: "linear-gradient(135deg, rgba(124,58,237,0.15), rgba(99,102,241,0.1))",
            border: "1px solid rgba(124,58,237,0.3)",
          }}
        >
          {/* Circuit pattern */}
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "radial-gradient(rgba(139,92,246,0.8) 1px, transparent 1px)",
              backgroundSize: "12px 12px",
            }}
          />
          <span className="text-4xl" style={{ position: "relative", zIndex: 1 }}>
            🂠
          </span>
          <div
            className="absolute inset-0 rounded-2xl"
            style={{
              background:
                "radial-gradient(ellipse at center, transparent 40%, rgba(2,2,9,0.4) 100%)",
            }}
          />
        </div>
      </motion.div>
    </div>
  );
}

// ── Risk meter ────────────────────────────────────────────────────────────────
function RiskMeter({ pct }: { pct: number }) {
  const color =
    pct < 25 ? "#00ff9d" : pct < 40 ? "#fbbf24" : pct < 55 ? "#f97316" : "#ef4444";
  const label =
    pct < 25 ? "Low Risk" : pct < 40 ? "Moderate" : pct < 55 ? "Dangerous" : "CRITICAL";
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-text-subtle font-mono">Bust Risk</span>
        <span className="font-mono font-semibold" style={{ color }}>
          {pct}% — {label}
        </span>
      </div>
      <div className="h-1.5 rounded-full bg-surface-3 overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.4 }}
          style={{ background: color, boxShadow: `0 0 8px ${color}80` }}
        />
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
type Phase = "start" | "playing" | "bust" | "cashout" | "finished";

export default function RiskCards() {
  const [deck, setDeck] = useState<Card[]>([]);
  const [deckIdx, setDeckIdx] = useState(0);
  const [streak, setStreak] = useState(0);
  const [banked, setBanked] = useState(0);
  const [phase, setPhase] = useState<Phase>("start");
  const [lastCard, setLastCard] = useState<Card | null>(null);
  const [cardFlipped, setCardFlipped] = useState(false);
  const [flipCount, setFlipCount] = useState(0); // cards flipped this round
  const [bestScore, setBestScore] = useState<number>(0);
  const [isAnimating, setIsAnimating] = useState(false);

  const totalScore = banked + (phase === "playing" ? streak : 0);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("pd_cards_best");
      if (saved) setBestScore(parseInt(saved, 10));
    } catch { /* ignore */ }
  }, []);

  const startGame = useCallback(() => {
    setDeck(shuffle([...DECK_TEMPLATE]));
    setDeckIdx(0);
    setStreak(0);
    setBanked(0);
    setPhase("playing");
    setLastCard(null);
    setCardFlipped(false);
    setFlipCount(0);
  }, []);

  const flipCard = useCallback(() => {
    if (isAnimating || phase !== "playing") return;
    if (deckIdx >= deck.length) {
      setPhase("finished");
      return;
    }

    setIsAnimating(true);
    setCardFlipped(false);

    setTimeout(() => {
      const card = deck[deckIdx];
      setLastCard(card);
      setCardFlipped(true);
      setDeckIdx((i) => i + 1);
      setFlipCount((n) => n + 1);

      if (card.type === "bust") {
        setTimeout(() => {
          setStreak(0);
          setPhase("bust");
          setIsAnimating(false);
        }, 700);
      } else {
        setStreak((s) => s + card.value);
        setTimeout(() => setIsAnimating(false), 500);
      }
    }, 200);
  }, [isAnimating, phase, deck, deckIdx]);

  const cashOut = useCallback(() => {
    if (phase !== "playing" || streak === 0) return;
    const newBanked = banked + streak;
    setBanked(newBanked);
    setStreak(0);
    setPhase("cashout");
    setCardFlipped(false);

    if (newBanked > bestScore) {
      setBestScore(newBanked);
      try { localStorage.setItem("pd_cards_best", String(newBanked)); } catch { /* ignore */ }
    }
  }, [phase, streak, banked, bestScore]);

  const continueAfterBust = () => {
    if (deckIdx >= deck.length) {
      setPhase("finished");
      return;
    }
    setPhase("playing");
    setLastCard(null);
    setCardFlipped(false);
    setFlipCount(0);
  };

  const currentRisk = deck.length > 0 && deckIdx < deck.length
    ? riskPercent(deck, deckIdx)
    : 0;
  const cardsLeft = deck.length - deckIdx;

  // ── START screen ─────────────────────────────────────────────────────────
  if (phase === "start") {
    return (
      <div className="flex flex-col items-center justify-center gap-8 py-8">
        <div className="text-center max-w-sm space-y-3">
          <div className="text-5xl mb-4">🃏</div>
          <h3 className="text-xl font-bold text-text">Push Your Luck</h3>
          <p className="text-text-muted text-sm leading-relaxed">
            Flip cards to earn points. At any time, <strong className="text-text">Cash Out</strong> to keep your streak.
            Draw a <strong className="text-red-400">BUST</strong> and you lose your streak — but not your banked score.
          </p>
          <p className="text-text-subtle text-xs font-mono">
            Deck: 30 cards &middot; Bust rate starts at 20%
          </p>
        </div>
        {bestScore > 0 && (
          <div
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm"
            style={{ background: "rgba(251,191,36,0.08)", border: "1px solid rgba(251,191,36,0.2)" }}
          >
            <Trophy size={14} className="text-yellow-400" />
            <span className="text-yellow-400 font-mono">Best: <strong>{formatScore(bestScore)}</strong></span>
          </div>
        )}
        <button onClick={startGame} className="btn-primary px-8 py-3 text-sm">
          <Zap size={15} className="text-yellow-300" /> Deal Cards
        </button>
      </div>
    );
  }

  // ── FINISHED screen ───────────────────────────────────────────────────────
  if (phase === "finished") {
    const isNewBest = banked >= bestScore && banked > 0;
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center justify-center gap-6 py-8"
      >
        <div className="text-6xl">{isNewBest ? "🏆" : "🃏"}</div>
        <div className="text-center">
          <p className="text-text-muted text-sm">Final Score</p>
          <p
            className="text-5xl font-black font-mono mt-1"
            style={{ color: "#00ff9d", textShadow: "0 0 30px rgba(0,255,157,0.4)" }}
          >
            {formatScore(banked)}
          </p>
          {isNewBest && (
            <p className="text-yellow-400 text-sm font-mono mt-2">✨ New Personal Best!</p>
          )}
        </div>
        <button onClick={startGame} className="btn-primary flex items-center gap-2">
          <RefreshCw size={14} /> Play Again
        </button>
      </motion.div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Score bar */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Banked", value: formatScore(banked), icon: Coins, color: "#a78bfa" },
          { label: "Streak", value: formatScore(streak), icon: Flame, color: "#f97316" },
          { label: "Total", value: formatScore(totalScore), icon: TrendingUp, color: "#06d6ff" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div
            key={label}
            className="text-center p-3 rounded-xl"
            style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}
          >
            <Icon size={14} className="mx-auto mb-1" style={{ color }} />
            <div className="text-xs text-text-subtle mb-0.5 font-mono">{label}</div>
            <motion.div
              key={value}
              initial={{ scale: 1.15, opacity: 0.6 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-base font-bold font-mono"
              style={{ color }}
            >
              {value}
            </motion.div>
          </div>
        ))}
      </div>

      {/* Main play area */}
      <div className="flex flex-col items-center gap-6">
        {/* Card */}
        <div className="relative">
          {lastCard ? (
            <CardVisual card={lastCard} flipped={cardFlipped} />
          ) : (
            <CardVisual card={{ type: "safe-low", value: 10 }} flipped={false} />
          )}
          {/* Remaining count badge */}
          {cardsLeft > 0 && (
            <div
              className="absolute -top-2 -right-2 w-7 h-7 rounded-full flex items-center justify-center text-xs font-mono font-bold"
              style={{
                background: "#020209",
                border: "1px solid rgba(124,58,237,0.4)",
                color: "#a78bfa",
              }}
            >
              {cardsLeft}
            </div>
          )}
        </div>

        {/* Risk meter */}
        {phase === "playing" && cardsLeft > 0 && (
          <div className="w-full max-w-xs">
            <RiskMeter pct={currentRisk} />
          </div>
        )}

        {/* BUST overlay */}
        <AnimatePresence>
          {phase === "bust" && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="text-center space-y-3"
            >
              <div className="flex items-center justify-center gap-2 text-red-400">
                <AlertTriangle size={20} />
                <span className="text-lg font-bold">Bust!</span>
              </div>
              <p className="text-text-muted text-sm">
                Lost <span className="text-red-400 font-mono font-bold">{formatScore(streak > 0 ? streak : 0)}</span> streak points.
                Banked score is safe.
              </p>
              <button onClick={continueAfterBust} className="btn-primary text-sm">
                Continue Flipping
              </button>
              <div>
                <button
                  onClick={() => { setBanked((b) => b); setPhase("finished"); }}
                  className="btn-ghost text-xs"
                >
                  Cash Out & Finish
                </button>
              </div>
            </motion.div>
          )}

          {phase === "cashout" && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="text-center space-y-3"
            >
              <div
                className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl"
                style={{ background: "rgba(0,255,157,0.08)", border: "1px solid rgba(0,255,157,0.2)" }}
              >
                <Coins size={16} className="text-[#00ff9d]" />
                <span className="text-[#00ff9d] font-semibold text-sm">
                  Cashed out! {formatScore(banked)} banked.
                </span>
              </div>
              {cardsLeft > 0 ? (
                <button
                  onClick={() => {
                    setStreak(0);
                    setPhase("playing");
                    setLastCard(null);
                    setCardFlipped(false);
                    setFlipCount(0);
                  }}
                  className="btn-primary text-sm"
                >
                  Keep Going ({cardsLeft} cards left)
                </button>
              ) : null}
              <div>
                <button onClick={() => setPhase("finished")} className="btn-ghost text-xs">
                  End Game
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Action buttons */}
        {phase === "playing" && (
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <button
              onClick={flipCard}
              disabled={isAnimating || cardsLeft === 0}
              className="btn-primary px-8 py-3 text-sm disabled:opacity-40"
              style={{ minWidth: "140px" }}
            >
              {isAnimating ? "..." : cardsLeft === 0 ? "Deck Empty" : "Flip Card"}
            </button>
            <button
              onClick={cashOut}
              disabled={streak === 0}
              className="btn-cyber text-sm px-6 py-3 disabled:opacity-30"
              style={{ minWidth: "140px" }}
            >
              <Coins size={14} /> Cash Out ({formatScore(streak)})
            </button>
          </div>
        )}

        {phase === "playing" && (
          <button onClick={startGame} className="btn-ghost text-xs flex items-center gap-1.5">
            <RefreshCw size={11} /> New Deck
          </button>
        )}
      </div>

      {/* Best score */}
      {bestScore > 0 && (
        <div className="flex items-center justify-center gap-2 text-xs text-text-subtle">
          <Trophy size={11} className="text-yellow-400" />
          <span>Personal best: <span className="text-text font-mono font-semibold">{formatScore(bestScore)}</span></span>
        </div>
      )}
    </div>
  );
}
