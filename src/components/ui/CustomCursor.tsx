"use client";

import { useEffect, useRef, useState } from "react";

export default function CustomCursor() {
  const dotRef  = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    // Only activate on pointer devices (not touch-only)
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    // Enable cursor: none via CSS class on <html>
    document.documentElement.classList.add("custom-cursor-active");

    let mouseX = 0, mouseY = 0;
    let ringX  = 0, ringY  = 0;
    let rafId: number;
    let isHovering = false;
    let started = false;

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!started) {
        // Snap ring to position on first move to avoid it sliding from (0,0)
        ringX = mouseX;
        ringY = mouseY;
        started = true;
      }
      setHidden(false);
    };

    const onMouseLeave  = () => setHidden(true);
    const onMouseEnter  = () => setHidden(false);

    const onMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const isInteractive = !!target.closest("a, button, [role='button'], input, textarea, select, label");
      if (isInteractive && !isHovering) {
        isHovering = true;
        ringRef.current?.classList.add("hovering");
      } else if (!isInteractive && isHovering) {
        isHovering = false;
        ringRef.current?.classList.remove("hovering");
      }
    };

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

    const animate = () => {
      if (dotRef.current) {
        dotRef.current.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
      }
      ringX = lerp(ringX, mouseX, 0.12);
      ringY = lerp(ringY, mouseY, 0.12);
      if (ringRef.current) {
        ringRef.current.style.transform = `translate(${ringX}px, ${ringY}px)`;
      }
      rafId = requestAnimationFrame(animate);
    };

    document.addEventListener("mousemove",  onMouseMove,  { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);
    document.addEventListener("mouseenter", onMouseEnter);
    document.addEventListener("mouseover",  onMouseOver,  { passive: true });
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      document.documentElement.classList.remove("custom-cursor-active");
      document.removeEventListener("mousemove",  onMouseMove);
      document.removeEventListener("mouseleave", onMouseLeave);
      document.removeEventListener("mouseenter", onMouseEnter);
      document.removeEventListener("mouseover",  onMouseOver);
    };
  }, []);

  return (
    <>
      <div
        ref={dotRef}
        className="cursor-dot"
        style={{ opacity: hidden ? 0 : 1, transition: "opacity 0.15s" }}
      />
      <div
        ref={ringRef}
        className="cursor-ring"
        style={{ opacity: hidden ? 0 : 1, transition: "opacity 0.15s" }}
      />
    </>
  );
}
