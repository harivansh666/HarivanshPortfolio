"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

const METRICS = [
  { key: "STATUS", value: "ONLINE", color: "#00ff9d", blink: true },
  { key: "RUNTIME", value: "Node.js", color: "#06d6ff", blink: false },
  { key: "DATABASE", value: "PostgreSQL", color: "#a78bfa", blink: false },
  { key: "CACHE", value: "Redis", color: "#06d6ff", blink: false },
  { key: "QUEUE", value: "BullMQ", color: "#a78bfa", blink: false },
  { key: "AUTH", value: "OTP + RBAC", color: "#06d6ff", blink: false },
];

const CODE_LINES = [
  "@Get('jobs/recommended')",
  "async recommended(user: User) {",
  "  const hit = await redis.get(key);",
  "  if (hit) return JSON.parse(hit);",
  "  // sort by skill priority",
  "  return jobs.match(user.skills);",
  "}",
];

export default function HologramTerminal() {
  const [visibleLines, setVisibleLines] = useState(0);
  const [packets, setPackets] = useState(1024);
  const [ping, setPing] = useState(32);

  useEffect(() => {
    // Animate code lines appearing
    const interval = setInterval(() => {
      setVisibleLines((v) => {
        if (v >= CODE_LINES.length) {
          clearInterval(interval);
          return v;
        }
        return v + 1;
      });
    }, 280);

    // Animate live metrics
    const metricsInterval = setInterval(() => {
      setPackets((p) => p + Math.floor(Math.random() * 12) + 1);
      setPing(28 + Math.floor(Math.random() * 20));
    }, 1800);

    return () => {
      clearInterval(interval);
      clearInterval(metricsInterval);
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, x: 40, rotateY: -8 }}
      animate={{ opacity: 1, x: 0, rotateY: 0 }}
      transition={{ duration: 0.8, delay: 0.9, ease: [0.16, 1, 0.3, 1] }}
      className="relative w-full max-w-xs"
      style={{ transformStyle: "preserve-3d" }}
    >
      {/* Outer glow */}
      <div
        className="absolute inset-0 rounded-2xl pointer-events-none"
        style={{
          background: "radial-gradient(ellipse at center, rgba(6,214,255,0.06) 0%, transparent 70%)",
          filter: "blur(20px)",
          transform: "scale(1.2)",
        }}
      />

      {/* Terminal panel */}
      <div
        className="relative rounded-2xl overflow-hidden"
        style={{
          background: "linear-gradient(135deg, rgba(11,11,20,0.95), rgba(18,18,30,0.9))",
          border: "1px solid rgba(6,214,255,0.2)",
          boxShadow: "0 0 40px rgba(6,214,255,0.08), 0 20px 60px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.05)",
        }}
      >
        {/* Top bar */}
        <div
          className="flex items-center justify-between px-4 py-3"
          style={{
            borderBottom: "1px solid rgba(6,214,255,0.1)",
            background: "rgba(6,214,255,0.03)",
          }}
        >
          <div className="flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full animate-pulse"
              style={{ background: "#00ff9d", boxShadow: "0 0 6px #00ff9d" }}
            />
            <span className="terminal-text text-[10px] tracking-widest">SYSTEM_MONITOR</span>
          </div>
          <span className="terminal-text text-[10px] opacity-50">v2.4.1</span>
        </div>

        {/* Metrics */}
        <div className="p-4 space-y-2">
          {METRICS.map((m) => (
            <div key={m.key} className="flex items-center justify-between">
              <span className="text-[11px] text-text-subtle font-mono tracking-wider">
                {m.key}
              </span>
              <span
                className="text-[11px] font-mono font-semibold"
                style={{
                  color: m.color,
                  textShadow: `0 0 8px ${m.color}60`,
                  animation: m.blink ? "cyberFlicker 3s steps(1) infinite" : undefined,
                }}
              >
                {m.key === "STATUS" ? (
                  <span className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00ff9d] animate-pulse" />
                    {m.value}
                  </span>
                ) : (
                  m.value
                )}
              </span>
            </div>
          ))}

          {/* Live counters */}
          <div
            className="mt-3 pt-3"
            style={{ borderTop: "1px solid rgba(6,214,255,0.08)" }}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-text-subtle font-mono tracking-wider">REQUESTS</span>
              <span className="terminal-text text-[11px]">{packets.toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between mt-1.5">
              <span className="text-[11px] text-text-subtle font-mono tracking-wider">PING</span>
              <span
                className="text-[11px] font-mono font-semibold"
                style={{ color: ping < 40 ? "#00ff9d" : "#f59e0b", textShadow: ping < 40 ? "0 0 8px #00ff9d60" : "none" }}
              >
                {ping}ms
              </span>
            </div>
          </div>
        </div>

        {/* Code section */}
        <div
          className="mx-4 mb-4 rounded-xl p-3"
          style={{ background: "rgba(0,0,0,0.4)", border: "1px solid rgba(255,255,255,0.04)" }}
        >
          <div className="flex items-center gap-1.5 mb-3">
            <span className="w-2 h-2 rounded-full bg-danger opacity-70" />
            <span className="w-2 h-2 rounded-full bg-warning opacity-70" />
            <span className="w-2 h-2 rounded-full bg-success opacity-70" />
            <span className="text-[10px] text-text-subtle font-mono ml-2">jobs.controller.ts</span>
          </div>
          <div className="space-y-1">
            {CODE_LINES.slice(0, visibleLines).map((line, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -5 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2 }}
                className="text-[10px] font-mono leading-relaxed"
                style={{
                  color: line.trim().startsWith("//") ? "#4b5568" : line.includes("redis") || line.includes("@Get") ? "#06d6ff" : "#a78bfa",
                  textShadow: line.trim().startsWith("//") ? "none" : "0 0 6px currentColor30",
                }}
              >
                {line}
              </motion.div>
            ))}
            {visibleLines < CODE_LINES.length && (
              <div className="text-[10px] font-mono text-text-subtle">
                <span className="animate-pulse">█</span>
              </div>
            )}
          </div>
        </div>

        {/* Bottom scan line animation */}
        <div
          className="absolute left-0 right-0 h-[1px] pointer-events-none opacity-30"
          style={{
            background: "linear-gradient(90deg, transparent, rgba(6,214,255,0.8), transparent)",
            animation: "scanLine 4s linear infinite",
          }}
        />
      </div>
    </motion.div>
  );
}
