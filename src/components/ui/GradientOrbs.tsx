"use client";

export default function GradientOrbs() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
      {/* Violet orb – top right */}
      <div
        className="absolute animate-blob"
        style={{
          top: "-20%",
          right: "-15%",
          width: "700px",
          height: "700px",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(124,58,237,1) 0%, rgba(99,102,241,0.6) 40%, transparent 70%)",
          filter: "blur(90px)",
          opacity: 0.09,
          animationDelay: "0s",
        }}
      />
      {/* Cyan orb – bottom left */}
      <div
        className="absolute animate-blob"
        style={{
          bottom: "-20%",
          left: "-15%",
          width: "600px",
          height: "600px",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(6,214,255,1) 0%, rgba(14,165,233,0.6) 40%, transparent 70%)",
          filter: "blur(90px)",
          opacity: 0.07,
          animationDelay: "3s",
        }}
      />
      {/* Center violet glow */}
      <div
        className="absolute top-1/3 left-1/2 -translate-x-1/2"
        style={{
          width: "400px",
          height: "200px",
          background: "radial-gradient(ellipse, rgba(139,92,246,0.12) 0%, transparent 70%)",
          filter: "blur(50px)",
          animation: "float 8s ease-in-out infinite",
        }}
      />
    </div>
  );
}
