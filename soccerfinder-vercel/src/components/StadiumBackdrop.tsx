"use client";

import { useEffect, useRef } from "react";

export function StadiumBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    const handleResize = () => {
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener("resize", handleResize);

    // Subtle floating stadium dust / emerald energy particles
    const particles = Array.from({ length: 34 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.8 + 0.6,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -Math.random() * 0.28 - 0.08,
      alpha: Math.random() * 0.45 + 0.12,
    }));

    let t = 0;
    const draw = () => {
      t += 0.008;
      ctx.clearRect(0, 0, width, height);

      // Draw subtle perspective football pitch lines at the bottom
      const cx = width / 2;
      const centerY = height * 0.62;
      ctx.save();
      ctx.strokeStyle = "rgba(52, 211, 153, 0.11)";
      ctx.lineWidth = 1.25;

      // Animated center pitch circle
      const pulse = 1 + Math.sin(t * 1.5) * 0.03;
      ctx.beginPath();
      ctx.ellipse(cx, centerY, Math.min(width * 0.16, 130) * pulse, 42 * pulse, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Inner dot
      ctx.beginPath();
      ctx.arc(cx, centerY, 3, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(52, 211, 153, 0.35)";
      ctx.fill();

      // Midfield horizontal line
      ctx.beginPath();
      ctx.moveTo(cx - Math.min(width * 0.46, 520), centerY);
      ctx.lineTo(cx + Math.min(width * 0.46, 520), centerY);
      ctx.stroke();

      // Outer perspective pitch border
      const topW = Math.min(width * 0.34, 380);
      const botW = Math.min(width * 0.52, 620);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
      ctx.beginPath();
      ctx.moveTo(cx - topW, height * 0.38);
      ctx.lineTo(cx + topW, height * 0.38);
      ctx.lineTo(cx + botW, height * 0.96);
      ctx.lineTo(cx - botW, height * 0.96);
      ctx.closePath();
      ctx.stroke();

      // Soft orbiting football trajectory arc
      ctx.strokeStyle = "rgba(52, 211, 153, 0.18)";
      ctx.setLineDash([6, 8]);
      ctx.lineDashOffset = -t * 36;
      ctx.beginPath();
      ctx.moveTo(cx - 190, centerY + 35);
      ctx.quadraticCurveTo(cx, centerY - 125, cx + 190, centerY + 25);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Floating glowing particles
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(110, 231, 183, ${p.alpha})`;
        ctx.fill();
      }

      rafId = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* Darkened cinematic stadium floodlight cones */}
      <div className="absolute -top-24 -left-20 w-[420px] h-[520px] bg-gradient-to-b from-emerald-400/20 via-emerald-500/5 to-transparent blur-3xl animate-floodlight-left" />
      <div className="absolute -top-24 -right-20 w-[420px] h-[520px] bg-gradient-to-b from-sky-400/18 via-cyan-500/5 to-transparent blur-3xl animate-floodlight-right" />

      {/* Subtle tactical football pitch animation canvas */}
      <canvas ref={canvasRef} className="w-full h-full opacity-90" />

      {/* Dark vignette fade at bottom for smooth Apple.com transition */}
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#05080f] to-transparent" />
    </div>
  );
}
