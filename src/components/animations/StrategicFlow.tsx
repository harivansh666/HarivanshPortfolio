"use client";

import { useRef, useEffect } from "react";

// ── Public API ─────────────────────────────────────────────────────────────────
export type FlowDensity = "low" | "medium" | "high";

export interface StrategicFlowProps {
  density?: FlowDensity;
  interactive?: boolean;
  className?: string;
}

// ── Internal types ─────────────────────────────────────────────────────────────
interface FlowNode {
  // base (grid) position
  bx: number; by: number;
  // animated position
  x: number; y: number;
  // float phases & speeds
  phX: number; phY: number;
  spX: number; spY: number;
  // appearance
  r: number;
  // highlight level (0→1) driven by mouse proximity
  hl: number;
}

interface Edge {
  a: number; b: number;          // node indices
  alpha: number;                 // current rendered opacity
  targetAlpha: number;           // lerp target
  maxAlpha: number;              // ceiling (based on proximity)
  phase: number;                 // breathing phase
  phaseSpeed: number;
  activeBoost: number;           // temporary boost when a pulse traverses
}

interface Pulse {
  eIdx: number;                  // index into edges[]
  forward: boolean;              // true: a→b, false: b→a
  t: number;                     // 0→1 progress
  speed: number;
  alpha: number;
  size: number;
  color: readonly [number, number, number];
}

// ── Config ─────────────────────────────────────────────────────────────────────
const DENSITY_CFG: Record<FlowDensity, { count: number; distFrac: number; maxDeg: number }> = {
  low:    { count: 28, distFrac: 0.24, maxDeg: 4 },
  medium: { count: 42, distFrac: 0.26, maxDeg: 5 },
  high:   { count: 58, distFrac: 0.28, maxDeg: 6 },
};

const FLOAT_AMP       = 10;    // px nodes drift from their grid base
const PULSE_INTERVAL  = 850;   // ms between auto-spawned pulses
const MAX_PULSES      = 28;    // hard cap to keep 60 fps
const HOVER_RADIUS    = 110;   // px — how close mouse must be to highlight a node
const MOUSE_EDGE_DIST = 160;   // px — range for edge brightness boost

// Pulse colours: cyan · violet · blue · lavender
const PULSE_COLORS = [
  [6,   214, 255],
  [139,  92, 246],
  [ 96, 165, 250],
  [167, 139, 250],
] as const;

// ── Component ──────────────────────────────────────────────────────────────────
export default function StrategicFlow({
  density    = "medium",
  interactive = true,
  className  = "",
}: StrategicFlowProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    // Cast once so TypeScript doesn't complain inside nested function closures
    const canvas: HTMLCanvasElement = canvasRef.current;
    const ctx = canvas.getContext("2d")!;

    // ── Mutable state (lives inside the effect closure) ──────────────────────
    let rafId   = 0;
    let nodes: FlowNode[] = [];
    let edges: Edge[]     = [];
    let pulses: Pulse[]   = [];
    let mX = -9999, mY = -9999;
    let lastPulseTs = 0;
    let W = 0, H = 0;
    let cd = 0; // connection distance (computed on resize)

    const cfg = DENSITY_CFG[density];

    // ── Build scene ───────────────────────────────────────────────────────────
    function buildScene(w: number, h: number) {
      W = w; H = h;
      cd = Math.min(w, h) * cfg.distFrac;
      nodes = []; edges = []; pulses = [];

      const count = cfg.count;
      const cols  = Math.round(Math.sqrt(count * (w / h)));
      const rows  = Math.ceil(count / cols);
      const cw = w / cols;
      const ch = h / rows;

      // Nodes in a jittered grid
      for (let i = 0; i < count; i++) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const bx = cw * (col + 0.15 + Math.random() * 0.7);
        const by = ch * (row + 0.15 + Math.random() * 0.7);
        nodes.push({
          bx, by, x: bx, y: by,
          phX: Math.random() * Math.PI * 2,
          phY: Math.random() * Math.PI * 2,
          spX: 0.0012 + Math.random() * 0.0025,
          spY: 0.0008 + Math.random() * 0.002,
          r: 1.6 + Math.random() * 1.5,
          hl: 0,
        });
      }

      // Edges — constrain per-node degree so graph stays readable
      const deg = new Int32Array(count);
      for (let i = 0; i < count; i++) {
        for (let j = i + 1; j < count; j++) {
          if (deg[i] >= cfg.maxDeg || deg[j] >= cfg.maxDeg) continue;
          const dist = Math.hypot(nodes[i].bx - nodes[j].bx, nodes[i].by - nodes[j].by);
          if (dist < cd) {
            const prox  = 1 - dist / cd;
            const maxA  = 0.012 + prox * 0.075;
            edges.push({
              a: i, b: j,
              alpha: 0,
              targetAlpha: maxA * 0.4,
              maxAlpha: maxA,
              phase:      Math.random() * Math.PI * 2,
              phaseSpeed: 0.003 + Math.random() * 0.009,
              activeBoost: 0,
            });
            deg[i]++; deg[j]++;
          }
        }
      }
    }

    // ── Pulse factory ─────────────────────────────────────────────────────────
    function spawnPulse(eIdx?: number) {
      if (pulses.length >= MAX_PULSES || edges.length === 0) return;
      const i = (eIdx !== undefined) ? eIdx : Math.floor(Math.random() * edges.length);
      if (!edges[i]) return;
      pulses.push({
        eIdx: i,
        forward: Math.random() < 0.5,
        t: 0,
        speed: 0.0025 + Math.random() * 0.006,
        alpha: 0.78 + Math.random() * 0.22,
        size:  1.5  + Math.random() * 1.6,
        color: PULSE_COLORS[Math.floor(Math.random() * PULSE_COLORS.length)],
      });
    }

    // ── Main loop ─────────────────────────────────────────────────────────────
    function draw(ts: number) {
      ctx.clearRect(0, 0, W, H);

      // ── Update: nodes (float + hover highlight) ───────────────────────────
      for (const n of nodes) {
        n.phX += n.spX;
        n.phY += n.spY;
        n.x = n.bx + Math.sin(n.phX) * FLOAT_AMP;
        n.y = n.by + Math.cos(n.phY) * FLOAT_AMP;

        if (interactive) {
          const d    = Math.hypot(n.x - mX, n.y - mY);
          const tgt  = d < HOVER_RADIUS ? (1 - d / HOVER_RADIUS) : 0;
          // smooth lerp so highlight fades gracefully
          n.hl += (tgt - n.hl) * 0.07;
        }
      }

      // ── Update: edge opacity (breathing + mouse + node highlight) ─────────
      for (const e of edges) {
        e.phase += e.phaseSpeed;
        // Breathing: sine wave 0→1 mapped to a fraction of maxAlpha
        const breath = Math.sin(e.phase) * 0.5 + 0.5;
        let target = e.maxAlpha * (0.12 + breath * 0.88);

        if (interactive) {
          const na  = nodes[e.a], nb = nodes[e.b];
          const mid = { x: (na.x + nb.x) * 0.5, y: (na.y + nb.y) * 0.5 };
          const d   = Math.hypot(mid.x - mX, mid.y - mY);
          // mouse proximity amplifies the edge
          if (d < MOUSE_EDGE_DIST) target += e.maxAlpha * 2.8 * (1 - d / MOUSE_EDGE_DIST);
          // connected highlighted nodes brighten the edge
          target += Math.max(na.hl, nb.hl) * 0.18;
        }

        e.alpha       += (target - e.alpha) * 0.04;
        e.activeBoost *= 0.88; // decay pulse glow
      }

      // ── Spawn periodic pulses ─────────────────────────────────────────────
      if (ts - lastPulseTs > PULSE_INTERVAL) {
        spawnPulse();
        if (Math.random() < 0.5) spawnPulse(); // occasionally spawn a pair
        lastPulseTs = ts;
      }

      // ── Update: pulses (advance + chain reaction on arrival) ──────────────
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        p.t += p.speed;

        // Light up the edge the pulse is riding
        const e = edges[p.eIdx];
        if (e) e.activeBoost = Math.max(e.activeBoost, 0.7);

        if (p.t >= 1) {
          // Chain: with 30% probability spawn a new pulse from the destination node
          if (e && Math.random() < 0.3) {
            const dest = p.forward ? e.b : e.a;
            const cands: number[] = [];
            for (let ci = 0; ci < edges.length; ci++) {
              if (ci !== p.eIdx && (edges[ci].a === dest || edges[ci].b === dest)) {
                cands.push(ci);
              }
            }
            if (cands.length > 0) {
              spawnPulse(cands[Math.floor(Math.random() * cands.length)]);
            }
          }
          pulses.splice(i, 1);
        }
      }

      // ════════════════════════════════════════════════════════════════════════
      // DRAW: Edges
      // ════════════════════════════════════════════════════════════════════════
      for (const e of edges) {
        const visualAlpha = e.alpha + e.activeBoost * 0.28;
        if (visualAlpha < 0.004) continue;

        const na = nodes[e.a];
        const nb = nodes[e.b];

        // Use a linear gradient when either endpoint is highlighted or edge is active
        const hlMax = Math.max(na.hl, nb.hl);
        if (e.activeBoost > 0.06 || hlMax > 0.04) {
          const g = ctx.createLinearGradient(na.x, na.y, nb.x, nb.y);
          g.addColorStop(0, `rgba(241,245,249,${visualAlpha + na.hl * 0.12})`);
          g.addColorStop(1, `rgba(241,245,249,${visualAlpha + nb.hl * 0.12})`);
          ctx.strokeStyle = g;
          ctx.lineWidth   = 0.5 + e.activeBoost * 0.9;
        } else {
          // cheap flat style for non-active edges
          ctx.strokeStyle = `rgba(241,245,249,${visualAlpha})`;
          ctx.lineWidth   = 0.5;
        }

        ctx.beginPath();
        ctx.moveTo(na.x, na.y);
        ctx.lineTo(nb.x, nb.y);
        ctx.stroke();
      }

      // ════════════════════════════════════════════════════════════════════════
      // DRAW: Nodes
      // ════════════════════════════════════════════════════════════════════════
      for (const n of nodes) {
        const baseAlpha = 0.18 + n.hl * 0.65;

        // Violet glow aura on hover
        if (n.hl > 0.04) {
          const auraR = n.r * 7 + n.hl * 12;
          const aura  = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, auraR);
          aura.addColorStop(0, `rgba(139,92,246,${n.hl * 0.38})`);
          aura.addColorStop(1, `rgba(139,92,246,0)`);
          ctx.beginPath();
          ctx.arc(n.x, n.y, auraR, 0, Math.PI * 2);
          ctx.fillStyle = aura;
          ctx.fill();
        }

        // Soft halo (always visible, adds depth)
        const haloR = n.r * 2.8;
        const halo  = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, haloR);
        halo.addColorStop(0, `rgba(210,220,255,${baseAlpha * 0.55})`);
        halo.addColorStop(1, `rgba(210,220,255,0)`);
        ctx.beginPath();
        ctx.arc(n.x, n.y, haloR, 0, Math.PI * 2);
        ctx.fillStyle = halo;
        ctx.fill();

        // Solid core
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(241,245,249,${baseAlpha})`;
        ctx.fill();
      }

      // ════════════════════════════════════════════════════════════════════════
      // DRAW: Pulses  ← THE CORE VISUAL
      // ════════════════════════════════════════════════════════════════════════
      for (const p of pulses) {
        const e = edges[p.eIdx];
        if (!e) continue;

        const nodeA = nodes[p.forward ? e.a : e.b];
        const nodeB = nodes[p.forward ? e.b : e.a];
        if (!nodeA || !nodeB) continue;

        // Current position along the edge
        const px = nodeA.x + (nodeB.x - nodeA.x) * p.t;
        const py = nodeA.y + (nodeB.y - nodeA.y) * p.t;
        const [r, g, b] = p.color;

        // ── Comet trail (tapering dots behind the pulse head) ──────────────
        const TRAIL = 9;
        for (let k = 1; k <= TRAIL; k++) {
          const tTrail = p.t - k * p.speed * 5.5;
          if (tTrail < 0) break;
          const tx = nodeA.x + (nodeB.x - nodeA.x) * tTrail;
          const ty = nodeA.y + (nodeB.y - nodeA.y) * tTrail;
          const ta = p.alpha * (1 - k / TRAIL) * 0.55;
          const tr = p.size * (1 - k / (TRAIL + 1)) * 0.75;
          ctx.beginPath();
          ctx.arc(tx, ty, Math.max(0.1, tr), 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${r},${g},${b},${ta})`;
          ctx.fill();
        }

        // ── Glow halo around the head ──────────────────────────────────────
        const haloR = p.size * 5.5;
        const halo  = ctx.createRadialGradient(px, py, 0, px, py, haloR);
        halo.addColorStop(0,   `rgba(${r},${g},${b},${p.alpha * 0.55})`);
        halo.addColorStop(0.35,`rgba(${r},${g},${b},${p.alpha * 0.18})`);
        halo.addColorStop(1,   `rgba(${r},${g},${b},0)`);
        ctx.beginPath();
        ctx.arc(px, py, haloR, 0, Math.PI * 2);
        ctx.fillStyle = halo;
        ctx.fill();

        // ── Coloured core ──────────────────────────────────────────────────
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r},${g},${b},${p.alpha})`;
        ctx.fill();

        // ── Bright white hot-spot at centre ───────────────────────────────
        ctx.beginPath();
        ctx.arc(px, py, p.size * 0.32, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${p.alpha * 0.95})`;
        ctx.fill();
      }

      rafId = requestAnimationFrame(draw);
    }

    // ── Resize handler ────────────────────────────────────────────────────────
    function onResize() {
      const parent = canvas.parentElement;
      if (!parent) return;
      const w = parent.clientWidth  || window.innerWidth;
      const h = parent.clientHeight || window.innerHeight;
      if (!w || !h) return;
      canvas.width  = w;
      canvas.height = h;
      cancelAnimationFrame(rafId);
      buildScene(w, h);
      rafId = requestAnimationFrame(draw);
    }

    // ── Input handlers ────────────────────────────────────────────────────────
    function onMouseMove(ev: MouseEvent) {
      const rect = canvas.getBoundingClientRect();
      mX = ev.clientX - rect.left;
      mY = ev.clientY - rect.top;
    }

    function onMouseLeave() {
      mX = -9999;
      mY = -9999;
    }

    // Click: burst pulses from the nearest node, with a ripple effect
    function onClick(ev: MouseEvent) {
      const rect = canvas.getBoundingClientRect();
      const cx = ev.clientX - rect.left;
      const cy = ev.clientY - rect.top;

      // Find nearest node to the click
      let bestIdx = -1, bestDist = Infinity;
      nodes.forEach((n, i) => {
        const d = Math.hypot(n.x - cx, n.y - cy);
        if (d < bestDist) { bestDist = d; bestIdx = i; }
      });
      if (bestIdx < 0) return;

      // Burst along every edge connected to that node
      edges.forEach((e, i) => {
        if (e.a === bestIdx || e.b === bestIdx) {
          // Two pulses per edge for a satisfying burst
          spawnPulse(i);
          spawnPulse(i);
          // Flash the edge
          e.activeBoost    = 1.8;
          e.targetAlpha    = e.maxAlpha * 3.5;
          // Gradually recover — we do this via a closure timeout
          const snap = e.maxAlpha;
          setTimeout(() => { if (edges.includes(e)) e.targetAlpha = snap; }, 800);
        }
      });
    }

    // ── Bootstrap ─────────────────────────────────────────────────────────────
    onResize();

    const ro = new ResizeObserver(onResize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    canvas.addEventListener("mousemove", onMouseMove);
    canvas.addEventListener("mouseleave", onMouseLeave);
    if (interactive) canvas.addEventListener("click", onClick);

    // ── Cleanup ───────────────────────────────────────────────────────────────
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      canvas.removeEventListener("mousemove", onMouseMove);
      canvas.removeEventListener("mouseleave", onMouseLeave);
      canvas.removeEventListener("click", onClick);
    };
  }, [density, interactive]);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 w-full h-full ${className}`}
      style={{ pointerEvents: interactive ? "auto" : "none" }}
    />
  );
}
