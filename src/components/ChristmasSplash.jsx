import React, { useEffect, useRef, useState } from 'react';

export default function ChristmasSplash() {
  const [phase, setPhase] = useState('visible'); // 'visible' | 'leaving' | 'gone'
  const snowCanvasRef = useRef(null);

  useEffect(() => {
    // Santa glides smoothly from left to right (~3.6s), then scene fades out cleanly
    const leaveTimer = setTimeout(() => {
      setPhase('leaving');
    }, 3550);

    const hideTimer = setTimeout(() => {
      setPhase('gone');
    }, 4250);

    return () => {
      clearTimeout(leaveTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  // 60fps Volumetric Snowfall + Live Golden Stardust Sparkles
  useEffect(() => {
    if (phase === 'gone') return undefined;
    const canvas = snowCanvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let W = window.innerWidth;
    let H = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const flakes = Array.from({ length: 165 }, () => {
      const depth = Math.random();
      const isGold = Math.random() > 0.84;
      return {
        x: Math.random() * W,
        y: Math.random() * H,
        r: 1.2 + depth * 4.4,
        vy: 0.6 + depth * 2.0,
        vx: 0.25 + depth * 0.7,
        swayAmp: 0.35 + depth * 0.95,
        swayFreq: 0.009 + Math.random() * 0.015,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.35 + depth * 0.58,
        isGold,
        bokeh: depth > 0.66,
      };
    });

    let rafId;
    let t = 0;

    const render = () => {
      t += 1;
      ctx.clearRect(0, 0, W, H);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.vy;
        f.x += f.vx + Math.sin(t * f.swayFreq + f.phase) * f.swayAmp;

        if (f.y > H + 12) {
          f.y = -12;
          f.x = Math.random() * W;
        }
        if (f.x > W + 12) f.x = -12;
        if (f.x < -12) f.x = W + 12;

        if (f.isGold) {
          // Warm gold sparkle flake
          const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 1.6);
          g.addColorStop(0, `rgba(245, 180, 65, ${f.alpha * 0.85})`);
          g.addColorStop(1, 'rgba(245, 180, 65, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * 1.6, 0, Math.PI * 2);
          ctx.fill();
        } else if (f.bokeh) {
          const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 1.8);
          g.addColorStop(0, `rgba(255, 255, 255, ${f.alpha})`);
          g.addColorStop(0.55, `rgba(186, 230, 253, ${f.alpha * 0.55})`);
          g.addColorStop(1, 'rgba(186, 230, 253, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * 1.8, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(219, 238, 252, ${f.alpha})`;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [phase]);

  if (phase === 'gone') return null;

  const handleDismiss = () => {
    setPhase('leaving');
    setTimeout(() => setPhase('gone'), 650);
  };

  return (
    <div
      className={`xmas-splash${phase === 'leaving' ? ' is-leaving' : ''}`}
      role="dialog"
      aria-label="Merry Christmas Greeting"
      onClick={handleDismiss}
    >
      {/* 60fps Volumetric Snowfall + Gold Sparkles */}
      <canvas ref={snowCanvasRef} className="xmas-snow-canvas" aria-hidden="true" />

      {/* Subtle Skip Button */}
      <button
        type="button"
        className="xmas-close-btn"
        onClick={handleDismiss}
        aria-label="ปิดหน้าคริสต์มาส"
      >
        ×
      </button>

      {/* Layer 1: 3D Paper-Cut Merry Christmas Title & Ribbon */}
      <div className="xmas-title-wrap">
        <img
          src="/xmas-title.png"
          alt="Welcome to WASHI – Merry Christmas!"
          className="xmas-title-img"
        />
      </div>

      {/* Layer 2: 3D Paper-Cut Santa & Reindeer Flying Left -> Right */}
      <div className="xmas-santa-track" aria-hidden="true">
        <div className="xmas-santa-bob">
          <img src="/xmas-santa.png" alt="" className="xmas-santa-img" />
        </div>
      </div>

      {/* Layer 3: Full-Width 3D Paper-Cut Winter Village */}
      <div className="xmas-village-wrap" aria-hidden="true">
        <img src="/xmas-village.png" alt="" className="xmas-village-img" />
      </div>
    </div>
  );
}
