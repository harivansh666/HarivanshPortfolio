"use client";

export default function CyberGrid() {
  return (
    <div className="absolute bottom-0 left-0 right-0 h-48 overflow-hidden pointer-events-none" aria-hidden>
      {/* Perspective container */}
      <div
        className="absolute inset-x-0 bottom-0 h-80"
        style={{
          perspective: "300px",
          perspectiveOrigin: "50% 100%",
        }}
      >
        <div
          className="absolute inset-0 cyber-grid-floor"
          style={{
            transform: "rotateX(60deg)",
            transformOrigin: "50% 100%",
          }}
        />
      </div>

      {/* Horizontal glow line at horizon */}
      <div
        className="absolute left-0 right-0"
        style={{
          bottom: "192px",
          height: "1px",
          background: "linear-gradient(90deg, transparent 0%, rgba(6,214,255,0.5) 20%, rgba(139,92,246,0.7) 50%, rgba(6,214,255,0.5) 80%, transparent 100%)",
          boxShadow: "0 0 20px rgba(6,214,255,0.4), 0 0 40px rgba(139,92,246,0.2)",
        }}
      />

      {/* Fade to background at top */}
      <div
        className="absolute inset-x-0 top-0 h-24 pointer-events-none"
        style={{
          background: "linear-gradient(to bottom, #020209, transparent)",
        }}
      />

      {/* Corner angle decorations */}
      <div className="absolute bottom-2 left-6 flex items-center gap-2">
        <div className="w-8 h-px" style={{ background: "rgba(6,214,255,0.6)" }} />
        <div className="w-px h-8" style={{ background: "rgba(6,214,255,0.6)" }} />
      </div>
      <div className="absolute bottom-2 right-6 flex items-center gap-2 flex-row-reverse">
        <div className="w-8 h-px" style={{ background: "rgba(6,214,255,0.6)" }} />
        <div className="w-px h-8" style={{ background: "rgba(6,214,255,0.6)" }} />
      </div>
    </div>
  );
}
