"use client";

import { useState } from "react";

/** Turns the description typed in /admin into points: one per line or "•". **text** is shown in bold. */
function toPoints(description: string) {
  return description
    .split(/\r?\n|•/)
    .map((line) => line.replace(/^\s*[-*]\s+/, "").trim())
    .filter(Boolean);
}

function withBold(text: string) {
  return text.split(/\*\*(.+?)\*\*/g).map((part, i) =>
    i % 2 ? <strong key={i} className="font-semibold text-text">{part}</strong> : part
  );
}

interface ExperiencePointsProps {
  description: string;
  /** Show only this many points until "Show all" is pressed. Omit to show everything. */
  limit?: number;
}

export default function ExperiencePoints({ description, limit }: ExperiencePointsProps) {
  const [open, setOpen] = useState(false);
  const points = toPoints(description);

  if (points.length < 2) {
    return <p className="text-text-muted text-sm leading-relaxed">{withBold(points[0] ?? "")}</p>;
  }

  const collapsible = limit !== undefined && points.length > limit;
  const visible = collapsible && !open ? points.slice(0, limit) : points;

  return (
    <div>
      <ul className="list-disc pl-5 space-y-2.5 marker:text-accent-light">
        {visible.map((point, i) => (
          <li key={i} className="text-text-muted text-sm leading-relaxed pl-1">{withBold(point)}</li>
        ))}
      </ul>
      {collapsible && (
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className="mt-3 text-sm font-medium text-accent-light hover:underline"
        >
          {open ? "Show less" : `Show all ${points.length} points`}
        </button>
      )}
    </div>
  );
}
