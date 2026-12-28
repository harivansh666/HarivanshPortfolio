"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Timer, Trophy, RefreshCw, Zap, CheckCircle2, BarChart2 } from "lucide-react";

// ── Types ─────────────────────────────────────────────────────────────────────
type GameState = "idle" | "waiting" | "ready" | "too-early" | "result" | "complete";

const TOTAL_ROUNDS = 5;
const WAIT_MIN = 1500;
const WAIT_MAX = 4500;

// Skill tiers
function getTier(ms: number) {
  if (ms < 180) return { label: "LEGENDARY", color: "#fbbf24", glow: "rgba(251,191,36,0.3)" };
  if (ms < 220) return { label: "ELITE", color: "#a78bfa", glow: "rgba(167,139,250,0.3)" };
  if (ms < 260) return { label: "PRO", color: "#06d6ff", glow: "rgba(6,214,255,0.3)" };
  if (ms < 310) return { label: "SKILLED", color: "#00ff9d", glow: "rgba(0,255,157,0.3)" };
  if (ms < 380) return { label: "AVERAGE", color: "#f97316", glow: "rgba(249,115,22,0.2)" };
  return { label: "SLOW", color: "#6b7280", glow: "rgba(107,114,128,0.15)" };
}

function avg(arr: number[]) {
  return arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0;
}

// ── Histogram mini bar ────────────────────────────────────────────────────────
function TimingBar({ times }: { times: number[] }) {
  const max = Math.max(...times, 1);
  return (
    <div className="space-y-2">
      {times.map((t, i) => {
        const tier = getTier(t);
        const pct = (t / Math.max(max, 500)) * 100;
        return (
          <div key={i} className="flex items-center gap-3">
            <span className="text-[11px] text-text-subtle font-mono w-4">{i + 1}</span>
            <div className="flex-1 h-4 bg-surface-3 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(pct, 100)}%` }}
                transition={{ duration: 0.4, delay: i * 0.06 }}
                className="h-full rounded-full"
                style={{ background: tier.color, boxShadow: `0 0 6px ${tier.glow}` }}
              />
            </div>
            <span className="text-[11px] font-mono w-14 text-right" style={{ color: tier.color }}>
              {t}ms
            </span>
          </div>
        );
      })}
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function ReactionTest() {
  const [gameState, setGameState] = useState<GameState>("idle");
  const [round, setRound] = useState(1);
  const [times, setTimes] = useState<number[]>([]);
  const [lastTime, setLastTime] = useState<number>(0);
  const [bestTime, setBestTime] = useState<number | null>(null);
  const [bestAvg, setBestAvg] = useState<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clickBlockRef = useRef(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("pd_reaction_best");
      if (saved) setBestTime(parseInt(saved, 10));
      const savedAvg = localStorage.getItem("pd_reaction_best_avg");
      if (savedAvg) setBestAvg(parseInt(savedAvg, 10));
    } catch { /* ignore */ }
    return () => { if (timeoutRef.current) clearTimeout(timeoutRef.current); };
  }, []);

  const startRound = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    clickBlockRef.current = false;
    setGameState("waiting");

    const delay = WAIT_MIN + Math.random() * (WAIT_MAX - WAIT_MIN);
    timeoutRef.current = setTimeout(() => {
      setGameState("ready");
      startTimeRef.current = performance.now();
      clickBlockRef.current = false;
    }, delay);
  }, []);

  const handleClick = useCallback(() => {
    if (clickBlockRef.current) return;

    if (gameState === "waiting") {
      // Too early
      clickBlockRef.current = true;
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      setGameState("too-early");
      return;
    }

    if (gameState === "ready") {
      clickBlockRef.current = true;
      const elapsed = Math.round(performance.now() - startTimeRef.current);
      setLastTime(elapsed);

      const newTimes = [...times, elapsed];
      setTimes(newTimes);

      // Update bests
      const isNewBest = !bestTime || elapsed < bestTime;
      if (isNewBest) {
        setBestTime(elapsed);
        try { localStorage.setItem("pd_reaction_best", String(elapsed)); } catch { /* ignore */ }
      }

      if (round >= TOTAL_ROUNDS) {
        const average = avg(newTimes);
        if (!bestAvg || average < bestAvg) {
          setBestAvg(average);
          try { localStorage.setItem("pd_reaction_best_avg", String(average)); } catch { /* ignore */ }
        }
        setGameState("complete");
      } else {
        setRound(round + 1);
        setGameState("result");
      }
    }
  }, [gameState, times, round, bestTime, bestAvg]);

  const reset = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setGameState("idle");
    setRound(1);
    setTimes([]);
    setLastTime(0);
  };

  const tier = lastTime > 0 ? getTier(lastTime) : null;
  const averageTime = avg(times);
  const averageTier = averageTime > 0 ? getTier(averageTime) : null;

  // ── Background color for the click zone ──────────────────────────────────
  const zoneBg = {
    idle: "rgba(124,58,237,0.06)",
    waiting: "rgba(245,158,11,0.05)",
    ready: "rgba(0,255,157,0.12)",
    "too-early": "rgba(239,68,68,0.1)",
    result: "rgba(6,214,255,0.06)",
    complete: "rgba(124,58,237,0.08)",
  }[gameState];

  const zoneBorder = {
    idle: "1px solid rgba(124,58,237,0.2)",
    waiting: "1px solid rgba(245,158,11,0.2)",
    ready: "1px solid rgba(0,255,157,0.35)",
    "too-early": "1px solid rgba(239,68,68,0.3)",
    result: "1px solid rgba(6,214,255,0.2)",
    complete: "1px solid rgba(124,58,237,0.2)",
  }[gameState];

  return (
    <div className="space-y-6">
      {/* Header stats */}
      <div className="flex flex-wrap gap-3">
        <div
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono"
          style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}
        >
          <Timer size={11} className="text-text-muted" />
          <span className="text-text-subtle">Round</span>
          <span className="text-text font-semibold">{Math.min(round, TOTAL_ROUNDS)} / {TOTAL_ROUNDS}</span>
        </div>
        {bestTime && (
          <div
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono"
            style={{ background: "rgba(251,191,36,0.06)", border: "1px solid rgba(251,191,36,0.2)" }}
          >
            <Trophy size={11} className="text-yellow-400" />
            <span className="text-yellow-400">Best: {bestTime}ms</span>
          </div>
        )}
        {bestAvg && (
          <div
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono"
            style={{ background: "rgba(6,214,255,0.06)", border: "1px solid rgba(6,214,255,0.15)" }}
          >
            <BarChart2 size={11} className="text-cyan" />
            <span className="text-cyan">Avg best: {bestAvg}ms</span>
          </div>
        )}
      </div>

      {/* Main click zone */}
      <motion.div
        onClick={handleClick}
        className="relative rounded-2xl overflow-hidden flex flex-col items-center justify-center gap-4 min-h-[260px]"
        animate={{ background: zoneBg, borderColor: zoneBorder }}
        transition={{ duration: 0.2 }}
        style={{
          border: zoneBorder,
          cursor: gameState === "waiting" || gameState === "ready" ? "pointer" : "default",
        }}
      >
        <AnimatePresence mode="wait">
          {/* IDLE */}
          {gameState === "idle" && (
            <motion.div
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center space-y-4 p-8"
            >
              <div className="text-5xl">⚡</div>
              <div className="space-y-1">
                <p className="text-text font-semibold">Reaction Speed Test</p>
                <p className="text-text-muted text-sm">
                  Wait for the screen to turn <span className="text-[#00ff9d] font-semibold">green</span>, then click as fast as you can.
                </p>
                <p className="text-text-subtle text-xs mt-2 font-mono">
                  5 rounds &middot; click early = penalty
                </p>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); startRound(); }}
                className="btn-primary text-sm"
              >
                <Zap size={14} className="text-yellow-300" /> Start
              </button>
            </motion.div>
          )}

          {/* WAITING */}
          {gameState === "waiting" && (
            <motion.div
              key="waiting"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center space-y-3 p-8 w-full"
              onClick={handleClick}
            >
              <motion.div
                animate={{ scale: [1, 1.1, 1], opacity: [0.5, 1, 0.5] }}
                transition={{ repeat: Infinity, duration: 1.2 }}
                className="text-4xl font-mono font-black"
                style={{ color: "#f59e0b" }}
              >
                ...
              </motion.div>
              <p className="text-text-muted text-sm font-mono">Get ready. Wait for green.</p>
              <p className="text-text-subtle text-xs">Click anywhere</p>
            </motion.div>
          )}

          {/* READY */}
          {gameState === "ready" && (
            <motion.div
              key="ready"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.08 }}
              className="text-center space-y-2 p-8 w-full cursor-pointer"
              onClick={handleClick}
            >
              <motion.div
                animate={{ scale: [1, 1.03, 1] }}
                transition={{ repeat: Infinity, duration: 0.3 }}
                className="text-5xl font-black font-mono tracking-tighter"
                style={{
                  color: "#00ff9d",
                  textShadow: "0 0 40px rgba(0,255,157,0.6)",
                }}
              >
                CLICK!
              </motion.div>
              <p className="text-[#00ff9d] text-sm font-mono opacity-70">NOW!</p>
            </motion.div>
          )}

          {/* TOO EARLY */}
          {gameState === "too-early" && (
            <motion.div
              key="too-early"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center space-y-4 p-8"
            >
              <div className="text-4xl">🚫</div>
              <div>
                <p className="text-red-400 font-bold">Too early!</p>
                <p className="text-text-muted text-sm mt-1">Wait for the screen to turn green.</p>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); startRound(); }}
                className="btn-secondary text-sm"
              >
                Try Again
              </button>
            </motion.div>
          )}

          {/* RESULT (between rounds) */}
          {gameState === "result" && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center space-y-4 p-8"
            >
              <div
                className="text-5xl font-black font-mono"
                style={{ color: tier?.color, textShadow: `0 0 30px ${tier?.glow}` }}
              >
                {lastTime}ms
              </div>
              <div>
                <span
                  className="inline-block px-3 py-1 rounded-lg text-xs font-mono font-bold"
                  style={{
                    background: `${tier?.glow}`,
                    border: `1px solid ${tier?.color}40`,
                    color: tier?.color,
                  }}
                >
                  {tier?.label}
                </span>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); startRound(); }}
                className="btn-primary text-sm"
              >
                Round {round} →
              </button>
            </motion.div>
          )}

          {/* COMPLETE */}
          {gameState === "complete" && (
            <motion.div
              key="complete"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center space-y-2 p-8"
            >
              <CheckCircle2 size={32} className="mx-auto" style={{ color: "#00ff9d" }} />
              <p className="text-text font-semibold">Complete!</p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Results after completion */}
      {gameState === "complete" && times.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-4"
        >
          {/* Average score */}
          <div className="text-center p-4 rounded-xl space-y-1"
            style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}>
            <p className="text-text-subtle text-xs font-mono">AVERAGE</p>
            <p
              className="text-4xl font-black font-mono"
              style={{ color: averageTier?.color, textShadow: `0 0 30px ${averageTier?.glow}` }}
            >
              {averageTime}ms
            </p>
            <p className="text-xs font-mono" style={{ color: averageTier?.color }}>
              {averageTier?.label}
            </p>
          </div>

          {/* Per-round breakdown */}
          <div
            className="p-4 rounded-xl space-y-3"
            style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}
          >
            <p className="text-xs text-text-subtle font-mono flex items-center gap-1.5">
              <BarChart2 size={11} /> Per Round
            </p>
            <TimingBar times={times} />
          </div>

          <button onClick={reset} className="w-full btn-secondary flex items-center justify-center gap-2 text-sm">
            <RefreshCw size={13} /> Play Again
          </button>
        </motion.div>
      )}

      {/* Reset during game */}
      {(gameState === "waiting" || gameState === "ready") && (
        <div className="text-center">
          <button onClick={reset} className="btn-ghost text-xs">Cancel</button>
        </div>
      )}
    </div>
  );
}
