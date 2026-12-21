import React, { useEffect, useRef, useState } from 'react';

/* Synthesize joyful sleigh bells + warm jolly "Ho Ho Ho!" + magical crystal swell */
function playHolidayFanfare() {
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance('Ho! Ho! Ho! Merry Christmas!');
      utter.lang = 'en-US';
      utter.pitch = 0.5;
      utter.rate = 0.85;
      utter.volume = 1.0;
      const voices = window.speechSynthesis.getVoices();
      const maleEng =
        voices.find((v) => v.lang.startsWith('en') && /david|mark|george|daniel|male/i.test(v.name)) ||
        voices.find((v) => v.lang.startsWith('en'));
      if (maleEng) utter.voice = maleEng;
      window.speechSynthesis.speak(utter);
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;

    // Sparkling ascending crystal arpeggio (galaxy explosion chime!)
    const chimeNotes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568.0, 2093.0, 2637.0];
    chimeNotes.forEach((freq, i) => {
      const t = now + i * 0.075;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.65);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.7);
    });

    // Warm festive chord pad underneath
    [261.63, 329.63, 392.0, 493.88].forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.06, now + 0.25);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.9);
    });

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 2600);
  } catch {
    // Ignore audio errors
  }
}

export default function ChristmasSplash() {
  const [phase, setPhase] = useState('idle'); // 'idle' | 'exploding' | 'leaving' | 'gone'
  const canvasRef = useRef(null);
  const explodeRef = useRef(false);
  const mouseRef = useRef({ tx: 0, ty: 0, x: 0, y: 0 });
  const timersRef = useRef([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  };

  const handleEnter = () => {
    if (phase !== 'idle') return;
    clearTimers();
    setPhase('exploding');
    explodeRef.current = true;
    playHolidayFanfare();

    const leaveTimer = setTimeout(() => {
      setPhase('leaving');
    }, 1150);

    const hideTimer = setTimeout(() => {
      setPhase('gone');
    }, 1850);

    timersRef.current = [leaveTimer, hideTimer];
  };

  useEffect(() => {
    return () => {
      clearTimers();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // 60fps True 3D Particle Light Christmas Tree (1,450 glowing 3D particles + 220 3D snowflakes)
  useEffect(() => {
    if (phase === 'gone') return undefined;
    const canvas = canvasRef.current;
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

    const treeH = Math.min(430, Math.max(290, H * 0.54));
    const maxR = treeH * 0.37;

    // Build 1,450 3D particles:
    // 1) Golden double-helix light ribbon
    // 2) Emerald-aqua pine body lights
    // 3) Coral-rose & ruby ornament globes
    // 4) Swirling stardust base ring
    const particles = [];

    // 1. Primary & Secondary Golden Spiral Ribbons (560 particles)
    for (let i = 0; i < 560; i++) {
      const u = i / 559; // 0 = top, 1 = bottom
      const strand = i % 2;
      const angle = u * Math.PI * 2 * 6.5 + strand * Math.PI;
      const r = u * maxR + (Math.random() - 0.5) * 7;
      const y = (u - 0.5) * treeH + (Math.random() - 0.5) * 6;
      const x = Math.cos(angle) * r;
      const z = Math.sin(angle) * r;

      const isChampagne = Math.random() > 0.25;
      particles.push({
        x,
        y,
        z,
        vx: (Math.random() - 0.5) * 14,
        vy: (Math.random() - 0.5) * 12 - 2,
        vz: (Math.random() - 0.5) * 16 + 4,
        size: 1.4 + Math.random() * 2.3,
        color: isChampagne ? [254, 240, 138] : [255, 255, 255],
        twinkleOffset: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.05 + Math.random() * 0.08,
        glow: true,
      });
    }

    // 2. Lush 3D Pine Cone Volume Particles (620 particles)
    for (let i = 0; i < 620; i++) {
      const u = Math.pow(Math.random(), 0.72);
      const angle = Math.random() * Math.PI * 2;
      const r = u * maxR * (0.55 + Math.random() * 0.48);
      const y = (u - 0.5) * treeH;
      const x = Math.cos(angle) * r;
      const z = Math.sin(angle) * r;

      const palette = [
        [52, 211, 153],  // glowing emerald
        [110, 231, 183], // mint light
        [125, 211, 252], // ice aqua
        [254, 249, 195], // warm gold frost
      ];
      particles.push({
        x,
        y,
        z,
        vx: (Math.random() - 0.5) * 13,
        vy: (Math.random() - 0.5) * 11,
        vz: (Math.random() - 0.5) * 14 + 3,
        size: 1.0 + Math.random() * 1.9,
        color: palette[i % palette.length],
        twinkleOffset: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.03 + Math.random() * 0.06,
        glow: false,
      });
    }

    // 3. Coral-Rose & Warm Gold Ornament Orbs (90 larger glowing baubles)
    for (let i = 0; i < 90; i++) {
      const u = 0.14 + Math.random() * 0.84;
      const angle = Math.random() * Math.PI * 2;
      const r = u * maxR * 0.98;
      const y = (u - 0.5) * treeH;
      const x = Math.cos(angle) * r;
      const z = Math.sin(angle) * r;

      const isRose = i % 2 === 0;
      particles.push({
        x,
        y,
        z,
        vx: (Math.random() - 0.5) * 16,
        vy: (Math.random() - 0.5) * 14,
        vz: (Math.random() - 0.5) * 18 + 5,
        size: 2.8 + Math.random() * 2.2,
        color: isRose ? [251, 113, 133] : [251, 191, 36],
        twinkleOffset: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.04 + Math.random() * 0.05,
        glow: true,
      });
    }

    // 4. Swirling Golden Snow-Ring Floor under the Tree (180 particles)
    for (let i = 0; i < 180; i++) {
      const angle = Math.random() * Math.PI * 2;
      const r = maxR * (0.45 + Math.random() * 1.15);
      const y = treeH * 0.52 + (Math.random() - 0.5) * 10;
      particles.push({
        x: Math.cos(angle) * r,
        y,
        z: Math.sin(angle) * r,
        vx: (Math.random() - 0.5) * 12,
        vy: -Math.random() * 6,
        vz: (Math.random() - 0.5) * 12,
        size: 1.1 + Math.random() * 1.8,
        color: i % 3 === 0 ? [254, 240, 138] : [186, 230, 253],
        twinkleOffset: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.04 + Math.random() * 0.06,
        glow: false,
      });
    }

    // 5. Thick Luxury 220-Flake Wind Snowfall in Background/Foreground
    const snow = Array.from({ length: 220 }, () => {
      const d = Math.random();
      return {
        x: Math.random() * W,
        y: Math.random() * H,
        r: 0.8 + d * 3.4,
        vy: 0.45 + d * 1.6,
        vx: 0.2 + d * 0.65,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.25 + d * 0.65,
        bokeh: d > 0.72,
      };
    });

    const drawFourPointStar = (x, y, size, color, alpha) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x, y - size);
      ctx.quadraticCurveTo(x, y, x + size, y);
      ctx.quadraticCurveTo(x, y, x, y + size);
      ctx.quadraticCurveTo(x, y, x - size, y);
      ctx.quadraticCurveTo(x, y, x, y - size);
      ctx.fill();
      ctx.restore();
    };

    let rafId;
    let t = 0;
    let rotY = 0;
    let explodeFrames = 0;

    const render = () => {
      t += 1;
      ctx.clearRect(0, 0, W, H);

      // Smooth mouse camera orbit damping
      mouseRef.current.x += (mouseRef.current.tx - mouseRef.current.x) * 0.06;
      mouseRef.current.y += (mouseRef.current.ty - mouseRef.current.y) * 0.06;

      // Auto-rotate + mouse horizontal orbit
      rotY += explodeRef.current ? 0.032 : 0.0085;
      const camRotY = rotY + mouseRef.current.x * 0.9;
      const camRotX = 0.14 + mouseRef.current.y * 0.28;

      const cosY = Math.cos(camRotY);
      const sinY = Math.sin(camRotY);
      const cosX = Math.cos(camRotX);
      const sinX = Math.sin(camRotX);

      const cx = W * 0.5;
      const cy = H * 0.53;
      const fov = 640;

      // 1. Background Soft Snowfall
      const wind = 0.8 + Math.sin(t * 0.015) * 0.55;
      for (let i = 0; i < snow.length; i++) {
        const s = snow[i];
        s.y += s.vy;
        s.x += s.vx * wind + Math.sin(t * 0.012 + s.phase) * 0.45;
        if (s.y > H + 10) {
          s.y = -10;
          s.x = Math.random() * W;
        }
        if (s.x > W + 10) s.x = -10;

        if (s.bokeh) {
          const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 1.9);
          g.addColorStop(0, `rgba(255, 255, 255, ${s.alpha * 0.8})`);
          g.addColorStop(1, 'rgba(186, 230, 253, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r * 1.9, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(255, 255, 255, ${s.alpha * 0.78})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 2. Project & Render 1,450 3D Light Particles (with Supernova Galaxy Explosion!)
      if (explodeRef.current) {
        explodeFrames += 1;
      }

      const projected = [];
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (explodeRef.current) {
          p.x += p.vx;
          p.y += p.vy;
          p.z += p.vz;
          p.vx *= 1.035;
          p.vy *= 1.035;
          p.vz *= 1.035;
        }

        // Rotate around Y then X
        const rx = p.x * cosY - p.z * sinY;
        const rz1 = p.x * sinY + p.z * cosY;
        const ry = p.y * cosX - rz1 * sinX;
        const rz = p.y * sinX + rz1 * cosX;

        const depth = fov + rz + 120;
        if (depth <= 20) continue;

        const scale = fov / depth;
        const sx = cx + rx * scale;
        const sy = cy + ry * scale;

        projected.push({ p, sx, sy, scale, rz });
      }

      // Painter's depth sort (back to front)
      projected.sort((a, b) => a.rz - b.rz);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      for (let i = 0; i < projected.length; i++) {
        const { p, sx, sy, scale, rz } = projected[i];
        const depthFade = Math.max(0.25, Math.min(1, (rz + maxR * 1.4) / (maxR * 2.4)));
        const twinkle = 0.65 + 0.35 * Math.sin(t * p.twinkleSpeed + p.twinkleOffset);
        const explodeFade = explodeRef.current ? Math.max(0, 1 - explodeFrames / 82) : 1;
        const alpha = depthFade * twinkle * explodeFade;
        if (alpha <= 0.02) continue;

        const r = Math.max(0.8, p.size * scale);
        const [cr, cg, cb] = p.color;

        if (p.glow) {
          const glowR = r * 3.4;
          const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, glowR);
          g.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
          g.addColorStop(0.35, `rgba(${cr}, ${cg}, ${cb}, ${alpha * 0.78})`);
          g.addColorStop(1, `rgba(${cr}, ${cg}, ${cb}, 0)`);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(sx, sy, glowR, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${alpha * 0.9})`;
          ctx.beginPath();
          ctx.arc(sx, sy, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3. Radiant 3D Star Topper at the Apex of the Tree!
      if (!explodeRef.current || explodeFrames < 28) {
        const apexY = -treeH * 0.52;
        const ary = apexY * cosX;
        const arz = apexY * sinX;
        const aScale = fov / (fov + arz + 120);
        const ax = cx;
        const ay = cy + ary * aScale;
        const starPulse = 1 + 0.14 * Math.sin(t * 0.08);
        const starAlpha = explodeRef.current ? Math.max(0, 1 - explodeFrames / 28) : 1;

        const halo = ctx.createRadialGradient(ax, ay, 2, ax, ay, 54 * aScale * starPulse);
        halo.addColorStop(0, `rgba(255, 255, 240, ${0.98 * starAlpha})`);
        halo.addColorStop(0.28, `rgba(254, 240, 138, ${0.68 * starAlpha})`);
        halo.addColorStop(0.6, `rgba(251, 113, 133, ${0.22 * starAlpha})`);
        halo.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(ax, ay, 54 * aScale * starPulse, 0, Math.PI * 2);
        ctx.fill();

        drawFourPointStar(ax, ay, 26 * aScale * starPulse, '#fef9c3', starAlpha);
        drawFourPointStar(ax, ay, 14 * aScale * starPulse, '#ffffff', starAlpha);
      }

      ctx.restore();

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [phase]);

  if (phase === 'gone') return null;

  const handleMouseMove = (e) => {
    mouseRef.current.tx = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseRef.current.ty = (e.clientY / window.innerHeight - 0.5) * 2;
  };

  return (
    <div
      className={`xmas-splash xmas-particle-mode${phase === 'leaving' ? ' is-leaving' : ''}`}
      role="dialog"
      aria-label="Merry Christmas 3D Light Tree"
      onMouseMove={handleMouseMove}
    >
      {/* Dreamy Deep Winter-Sapphire Frosted Glass Backdrop (18px blur) */}
      <div className="xmas-particle-backdrop" aria-hidden="true" />

      {/* 60fps True 3D 1,450-Particle Glowing Christmas Tree Canvas */}
      <canvas ref={canvasRef} className="xmas-particle-canvas" aria-hidden="true" />

      {/* Subtle Glass Skip Button */}
      <button
        type="button"
        className="xmas-close-btn xmas-close-dark"
        onClick={() => {
          clearTimers();
          setPhase('leaving');
          setTimeout(() => setPhase('gone'), 650);
        }}
        aria-label="ปิดหน้าคริสต์มาส"
      >
        ×
      </button>

      {/* Top Minimal Luxury Header */}
      <div className={`xmas-pt-header${phase === 'exploding' ? ' is-fading' : ''}`}>
        <span className="xmas-pt-pill">WELCOME TO WASHI</span>
        <h2 className="xmas-pt-title">Merry Christmas</h2>
        <p className="xmas-pt-sub">
          ขอให้มีความสุข สดใส และอบอุ่นตลอดเทศกาลคริสต์มาสนี้
        </p>
      </div>

      {/* Bottom Sculpted Luxury Enter Button */}
      <div className={`xmas-pt-footer${phase === 'exploding' ? ' is-fading' : ''}`}>
        <button
          type="button"
          className="xmas-pt-enter-btn"
          onClick={handleEnter}
        >
          <span className="xmas-btn-sheen" aria-hidden="true" />
          <span className="xmas-btn-label">เข้าสู่หน้าเว็บ</span>
        </button>
      </div>
    </div>
  );
}
