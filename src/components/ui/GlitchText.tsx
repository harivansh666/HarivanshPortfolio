"use client";

import { useEffect, useState, useRef } from "react";

interface GlitchTextProps {
  text: string;
  className?: string;
  as?: keyof JSX.IntrinsicElements;
}

export default function GlitchText({ text, className = "", as: Tag = "span" }: GlitchTextProps) {
  const [isGlitching, setIsGlitching] = useState(false);
  const timerRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    // Initial glitch on mount
    const mountTimer = setTimeout(() => {
      triggerGlitch();
    }, 800);

    // Periodic glitch
    const scheduleNext = () => {
      const delay = 5000 + Math.random() * 8000;
      timerRef.current = setTimeout(() => {
        triggerGlitch();
        scheduleNext();
      }, delay);
    };
    scheduleNext();

    return () => {
      clearTimeout(mountTimer);
      clearTimeout(timerRef.current);
    };
  }, []);

  const triggerGlitch = () => {
    setIsGlitching(true);
    setTimeout(() => setIsGlitching(false), 350);
  };

  return (
    <Tag
      className={`glitch-text relative inline-block ${isGlitching ? "active" : ""} ${className}`}
      data-text={text}
      onClick={triggerGlitch}
      style={{ cursor: "none" }}
    >
      {text}
    </Tag>
  );
}
