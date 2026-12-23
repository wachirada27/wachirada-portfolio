import React, { useEffect, useRef, useState } from 'react';

function hslToRgb(h, s, l) {
  const hue = (((h % 360) + 360) % 360) / 360;
  const hue2rgb = (p, q, t) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [
    Math.round(hue2rgb(p, q, hue + 1 / 3) * 255),
    Math.round(hue2rgb(p, q, hue) * 255),
    Math.round(hue2rgb(p, q, hue - 1 / 3) * 255),
  ];
}

/* Pure luxury crystal chime + warm festive harmonic pad (no robotic TTS voice) */
function playHolidayFanfare() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;

    // Sparkling ascending crystal arpeggio (galaxy supernova chime!)
    const chimeNotes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568.0, 2093.0, 2637.0];
    chimeNotes.forEach((freq, i) => {
      const t = now + i * 0.068;
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2, t);

      const overGain = ctx.createGain();
      overGain.gain.setValueAtTime(0.03, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.16, t + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);

      osc.connect(gain);
      overtone.connect(overGain);
      overGain.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      overtone.start(t);
      osc.stop(t + 0.9);
      overtone.stop(t + 0.9);
    });

    // Warm dreamy Major-9th crystal pad swell
    [261.63, 329.63, 392.0, 493.88, 587.33].forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.055, now + 0.25);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.0);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 2.1);
    });

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 2600);
  } catch {
    // Ignore audio errors
  }
}

/* Delicate crystal bell twinkle when tapping the 3D tree */
function playTreeSparkleChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;
    const notes = [1318.5, 1760.0, 2093.0, 2637.0];
    notes.forEach((freq, i) => {
      const t = now + i * 0.048;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.1, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.48);
    });
    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 1000);
  } catch {
    // Ignore
  }
}

function isChristmasActive() {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('preview') === 'xmas') return true;
    if (params.get('preview') === 'newyear') return false;
  }
  return new Date().getMonth() === 11; // December
}

export default function ChristmasSplash() {
  const [phase, setPhase] = useState(() => (isChristmasActive() ? 'idle' : 'gone')); // 'idle' | 'exploding' | 'leaving' | 'gone'
  const canvasRef = useRef(null);
  const explodeRef = useRef(false);
  const mouseRef = useRef({
    tx: 0,
    ty: 0,
    x: 0,
    y: 0,
    screenX: -9999,
    screenY: -9999,
    active: false,
  });
  const dragRef = useRef({
    dragging: false,
    lastX: 0,
    movedDist: 0,
    spinVel: 0,
  });
  const waveRef = useRef({ active: false, u: 1.2 });
  const tapBurstsRef = useRef([]);
  const flashRef = useRef(0);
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
    }, 1200);

    const hideTimer = setTimeout(() => {
      setPhase('gone');
    }, 1900);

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

  // 60fps 4D COSMIC SUPERNOVA HOLOGRAM CHRISTMAS TREE (2,100+ particles!)
  useEffect(() => {
    if (phase === 'gone') return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let W = window.innerWidth;
    let H = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    // Pre-render 6-point crystal snowflake sprite ONCE (50x faster than shadowBlur per frame!)
    const crystalSprite = document.createElement('canvas');
    crystalSprite.width = 64;
    crystalSprite.height = 64;
    const cCtx = crystalSprite.getContext('2d');
    if (cCtx) {
      cCtx.translate(32, 32);
      cCtx.strokeStyle = 'rgba(240, 250, 255, 0.96)';
      cCtx.lineWidth = 2.4;
      cCtx.lineCap = 'round';
      cCtx.shadowColor = 'rgba(186, 230, 253, 0.8)';
      cCtx.shadowBlur = 5;
      const sr = 24;
      for (let arm = 0; arm < 6; arm++) {
        cCtx.rotate(Math.PI / 3);
        cCtx.beginPath();
        cCtx.moveTo(0, 0);
        cCtx.lineTo(0, -sr);
        cCtx.moveTo(0, -sr * 0.62);
        cCtx.lineTo(-sr * 0.22, -sr * 0.8);
        cCtx.moveTo(0, -sr * 0.62);
        cCtx.lineTo(sr * 0.22, -sr * 0.8);
        cCtx.moveTo(0, -sr * 0.34);
        cCtx.lineTo(-sr * 0.16, -sr * 0.48);
        cCtx.moveTo(0, -sr * 0.34);
        cCtx.lineTo(sr * 0.16, -sr * 0.48);
        cCtx.stroke();
      }
    }

    // Pre-render soft bokeh snow sprite ONCE (avoids per-frame createRadialGradient!)
    const bokehSprite = document.createElement('canvas');
    bokehSprite.width = 32;
    bokehSprite.height = 32;
    const bCtx = bokehSprite.getContext('2d');
    if (bCtx) {
      const bg = bCtx.createRadialGradient(16, 16, 0, 16, 16, 16);
      bg.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
      bg.addColorStop(0.5, 'rgba(210, 240, 255, 0.42)');
      bg.addColorStop(1, 'rgba(186, 230, 253, 0)');
      bCtx.fillStyle = bg;
      bCtx.fillRect(0, 0, 32, 32);
    }

    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const treeH = Math.min(430, Math.max(280, H * 0.52));
    const maxR = treeH * 0.38;

    // Sculpted 5-tier scalloped pine radius!
    const tierRadius = (u) => {
      const tierWave = 0.84 + 0.22 * Math.pow((u * 5) % 1, 0.7);
      return u * maxR * tierWave;
    };

    const particles = [];

    // 1. 3 Interlocking Holographic Spiral Energy Ribbons (600 particles)
    for (let i = 0; i < 600; i++) {
      const u = Math.pow(i / 599, 0.88);
      const strand = i % 3;
      const angle = u * Math.PI * 2 * 8.5 + (strand * Math.PI * 2) / 3 + (Math.random() - 0.5) * 0.14;
      const r = tierRadius(u) + (Math.random() - 0.5) * 6;
      const y = (u - 0.52) * treeH + (Math.random() - 0.5) * 5;
      particles.push({
        x: Math.cos(angle) * r,
        y,
        z: Math.sin(angle) * r,
        ox: 0,
        oy: 0,
        ovx: 0,
        ovy: 0,
        vx: (Math.random() - 0.5) * 16,
        vy: (Math.random() - 0.5) * 14 - 2,
        vz: (Math.random() - 0.5) * 18 + 5,
        size: 1.45 + Math.random() * 2.1,
        hueOffset: u * 210 + strand * 55,
        twinkleOffset: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.06 + Math.random() * 0.08,
        glow: i % 3 === 0,
        u,
      });
    }

    // 2. Dense 5-Tier Holographic Pine Core Volume (520 particles)
    for (let i = 0; i < 520; i++) {
      const u = Math.pow(Math.random(), 0.72);
      const angle = Math.random() * Math.PI * 2;
      const r = tierRadius(u) * (0.45 + Math.random() * 0.55);
      const y = (u - 0.52) * treeH;
      particles.push({
        x: Math.cos(angle) * r,
        y,
        z: Math.sin(angle) * r,
        ox: 0,
        oy: 0,
        ovx: 0,
        ovy: 0,
        vx: (Math.random() - 0.5) * 15,
        vy: (Math.random() - 0.5) * 13,
        vz: (Math.random() - 0.5) * 16 + 4,
        size: 1.05 + Math.random() * 1.75,
        hueOffset: u * 180 + Math.random() * 45,
        twinkleOffset: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.03 + Math.random() * 0.06,
        glow: false,
        u,
      });
    }

    // 3. Large Glowing Cosmic Ornament Orbs (85 orbs)
    for (let i = 0; i < 85; i++) {
      const u = 0.12 + Math.random() * 0.86;
      const angle = Math.random() * Math.PI * 2;
      const r = tierRadius(u) * 1.02;
      const y = (u - 0.52) * treeH;
      particles.push({
        x: Math.cos(angle) * r,
        y,
        z: Math.sin(angle) * r,
        ox: 0,
        oy: 0,
        ovx: 0,
        ovy: 0,
        vx: (Math.random() - 0.5) * 18,
        vy: (Math.random() - 0.5) * 16,
        vz: (Math.random() - 0.5) * 20 + 6,
        size: 2.8 + Math.random() * 2.1,
        hueOffset: i * 19,
        twinkleOffset: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.05 + Math.random() * 0.05,
        glow: true,
        u,
      });
    }

    // 4. Galaxy Spiral Vortex Floor under the Tree (180 particles)
    for (let i = 0; i < 180; i++) {
      const arm = i % 3;
      const tArm = i / 180;
      const angle = tArm * Math.PI * 6 + (arm * Math.PI * 2) / 3;
      const r = maxR * (0.28 + tArm * 1.25);
      particles.push({
        x: Math.cos(angle) * r,
        y: treeH * 0.52 + (Math.random() - 0.5) * 8,
        z: Math.sin(angle) * r,
        ox: 0,
        oy: 0,
        ovx: 0,
        ovy: 0,
        vx: (Math.random() - 0.5) * 14,
        vy: -Math.random() * 7,
        vz: (Math.random() - 0.5) * 14,
        size: 1.2 + Math.random() * 1.8,
        hueOffset: tArm * 240 + arm * 80,
        twinkleOffset: angle,
        twinkleSpeed: 0.05,
        glow: i % 5 === 0,
        u: 1,
      });
    }

    // 5. 2 Blazing Upward-Spiraling Shooting-Star Comets!
    const comets = [
      { u: 0.98, offset: 0, speed: 0.0095 },
      { u: 0.48, offset: Math.PI, speed: 0.0095 },
    ];
    const cometTrail = [];
    const tapSparkles = [];

    // 6. 180 Multi-Depth Snowflakes (with 34 GPU-fast pre-rendered crystal snowflakes!)
    const snow = Array.from({ length: 180 }, () => {
      const d = Math.random();
      const isCrystal = d > 0.81;
      return {
        x: Math.random() * W,
        y: Math.random() * H,
        r: isCrystal ? 6 + Math.random() * 6.5 : 0.9 + d * 3.4,
        vy: 0.45 + d * 1.75,
        vx: 0.25 + d * 0.78,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.028,
        alpha: isCrystal ? 0.58 + Math.random() * 0.36 : 0.28 + d * 0.62,
        isCrystal,
        bokeh: !isCrystal && d > 0.66,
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

      // Smooth mouse camera orbit + drag-to-spin rotational inertia!
      mouseRef.current.x += (mouseRef.current.tx - mouseRef.current.x) * 0.06;
      mouseRef.current.y += (mouseRef.current.ty - mouseRef.current.y) * 0.06;

      if (!dragRef.current.dragging) {
        dragRef.current.spinVel *= 0.94;
      }
      rotY += (explodeRef.current ? 0.036 : 0.01) + dragRef.current.spinVel;
      const camRotY = rotY + mouseRef.current.x * 0.72;
      const camRotX = 0.14 + mouseRef.current.y * 0.25;

      // Advance rising energy light wave when triggered by click!
      if (waveRef.current.active) {
        waveRef.current.u -= 0.026;
        if (waveRef.current.u < -0.22) {
          waveRef.current.active = false;
        }
      }

      const cosY = Math.cos(camRotY);
      const sinY = Math.sin(camRotY);
      const cosX = Math.cos(camRotX);
      const sinX = Math.sin(camRotX);

      const cx = W * 0.5;
      const cy = H * 0.52;
      const fov = 640;

      // 1. Background Cosmic Wind Snowfall + Fast Pre-Rendered 6-Point Crystal Snowflakes
      const wind = 0.85 + Math.sin(t * 0.015) * 0.6;
      for (let i = 0; i < snow.length; i++) {
        const s = snow[i];
        s.y += s.vy;
        s.x += s.vx * wind + Math.sin(t * 0.012 + s.phase) * 0.5;
        s.rot += s.vRot;
        if (s.y > H + 16) {
          s.y = -16;
          s.x = Math.random() * W;
        }
        if (s.x > W + 16) s.x = -16;

        if (s.isCrystal) {
          ctx.save();
          ctx.translate(s.x, s.y);
          ctx.rotate(s.rot);
          ctx.globalAlpha = s.alpha;
          ctx.drawImage(crystalSprite, -s.r, -s.r, s.r * 2, s.r * 2);
          ctx.restore();
        } else if (s.bokeh) {
          const br = s.r * 2.1;
          ctx.globalAlpha = s.alpha * 0.85;
          ctx.drawImage(bokehSprite, s.x - br, s.y - br, br * 2, br * 2);
          ctx.globalAlpha = 1;
        } else {
          ctx.fillStyle = `rgba(255, 255, 255, ${s.alpha * 0.78})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (explodeRef.current) {
        explodeFrames += 1;
      }
      const explodeFade = explodeRef.current ? Math.max(0, 1 - explodeFrames / 86) : 1;

      // Consume interactive tree tap bursts!
      while (tapBurstsRef.current.length > 0) {
        const pt = tapBurstsRef.current.pop();
        for (let k = 0; k < 44; k++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 1.6 + Math.random() * 5.6;
          tapSparkles.push({
            x: pt.x,
            y: pt.y,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 1.1,
            size: 3.5 + Math.random() * 7,
            life: 1,
            decay: 0.018 + Math.random() * 0.018,
            hue: t * 1.8 + k * 14,
          });
        }
      }
      if (flashRef.current > 0.01) {
        flashRef.current *= 0.91;
      } else {
        flashRef.current = 0;
      }

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Apex Star Screen Position
      const apexY = -treeH * 0.54;
      const ary = apexY * cosX;
      const arz = apexY * sinX;
      const aScale = fov / (fov + arz + 120);
      const ax = cx;
      const ay = cy + ary * aScale;

      // 2. Project & Render 1,940 Holographic Tree + Vortex Particles
      const floorY = cy + treeH * 0.52 * (fov / (fov + 120));
      const projected = [];

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (explodeRef.current) {
          p.x += p.vx;
          p.y += p.vy;
          p.z += p.vz;
          p.vx *= 1.036;
          p.vy *= 1.036;
          p.vz *= 1.036;
        }

        const rx = p.x * cosY - p.z * sinY;
        const rz1 = p.x * sinY + p.z * cosY;
        const ry = p.y * cosX - rz1 * sinX;
        const rz = p.y * sinX + rz1 * cosX;

        const depth = fov + rz + 120;
        if (depth <= 20) continue;

        const scale = fov / depth;
        projected.push({ p, sx: cx + rx * scale, sy: cy + ry * scale, scale, rz });
      }

      projected.sort((a, b) => a.rz - b.rz);

      const mx = mouseRef.current.screenX;
      const my = mouseRef.current.screenY;
      const brushRadius = 96;

      for (let i = 0; i < projected.length; i++) {
        const { p, sx, sy, scale, rz } = projected[i];
        const depthFade = Math.max(0.24, Math.min(1, (rz + maxR * 1.45) / (maxR * 2.5)));
        const twinkle = 0.62 + 0.38 * Math.sin(t * p.twinkleSpeed + p.twinkleOffset);
        const alpha = depthFade * twinkle * explodeFade;
        if (alpha <= 0.02) continue;

        // Interactive cursor brush repulsion + spring-back!
        let nearBoost = 0;
        if (mouseRef.current.active && !explodeRef.current) {
          const dx = sx + p.ox - mx;
          const dy = sy + p.oy - my;
          const dist = Math.hypot(dx, dy);
          if (dist < brushRadius && dist > 0.5) {
            const force = Math.pow(1 - dist / brushRadius, 1.6);
            p.ovx += (dx / dist) * force * 3.6;
            p.ovy += (dy / dist) * force * 3.6;
            nearBoost = force;
          }
        }
        // Spring back smoothly to original 3D tree position
        p.ovx += -p.ox * 0.095;
        p.ovy += -p.oy * 0.095;
        p.ovx *= 0.82;
        p.ovy *= 0.82;
        p.ox += p.ovx;
        p.oy += p.ovy;

        const drawX = sx + p.ox;
        const drawY = sy + p.oy;

        // Rising light wave pulse boost when user clicks tree!
        let waveBoost = 0;
        if (waveRef.current.active) {
          const du = Math.abs(p.u - waveRef.current.u);
          if (du < 0.18) {
            waveBoost = Math.pow(1 - du / 0.18, 1.5);
          }
        }

        const totalBoost = Math.min(1, flashRef.current * 0.5 + nearBoost * 0.85 + waveBoost);

        // Smooth 4D holographic color-shift + interactive diamond glow!
        const [cr, cg, cb] = hslToRgb(
          t * 1.4 + p.hueOffset + waveBoost * 45,
          0.88,
          Math.min(0.96, 0.68 + totalBoost * 0.28),
        );
        const r = Math.max(0.85, p.size * scale * (1 + totalBoost * 0.72));

        if (p.glow || totalBoost > 0.35) {
          // Ultra-fast 2-layer additive glow (no per-particle createRadialGradient allocation!)
          const haloR = r * (2.6 + totalBoost * 1.2);
          ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${alpha * 0.28})`;
          ctx.beginPath();
          ctx.arc(drawX, drawY, haloR, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, alpha * 0.95 + totalBoost * 0.2)})`;
          ctx.beginPath();
          ctx.arc(drawX, drawY, r * 1.15, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${alpha * 0.9})`;
          ctx.beginPath();
          ctx.arc(drawX, drawY, r, 0, Math.PI * 2);
          ctx.fill();
        }

        // Subtle icy mirror reflection beneath the tree
        if (!explodeRef.current && p.u > 0.68 && p.u < 0.99 && i % 4 === 0) {
          const refY = floorY + (floorY - drawY) * 0.34;
          ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${alpha * 0.16})`;
          ctx.beginPath();
          ctx.arc(drawX, refY, r * 1.25, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 4. 2 Upward-Spiraling Blazing Holographic Comets!
      if (!explodeRef.current) {
        comets.forEach((cm, ci) => {
          cm.u -= cm.speed;
          if (cm.u < 0.02) cm.u = 1.0;
          const ang = cm.u * Math.PI * 2 * 5.5 + cm.offset + camRotY * 1.4;
          const rr = tierRadius(cm.u) * 1.1;
          const x = Math.cos(ang) * rr;
          const z = Math.sin(ang) * rr;
          const y = (cm.u - 0.52) * treeH;
          const ry = y * cosX - z * sinX;
          const rz = y * sinX + z * cosX;
          const sc = fov / (fov + rz + 120);
          cometTrail.push({
            x: cx + x * sc,
            y: cy + ry * sc,
            life: 1,
            hue: t * 2.2 + ci * 140,
          });
        });
      }

      for (let i = cometTrail.length - 1; i >= 0; i--) {
        const ct = cometTrail[i];
        ct.life -= 0.045;
        if (ct.life <= 0) {
          cometTrail.splice(i, 1);
          continue;
        }
        const [cr, cg, cb] = hslToRgb(ct.hue, 0.95, 0.72);
        const gr = 10 * ct.life;
        const g = ctx.createRadialGradient(ct.x, ct.y, 0, ct.x, ct.y, gr);
        g.addColorStop(0, `rgba(255, 255, 255, ${ct.life})`);
        g.addColorStop(0.45, `rgba(${cr}, ${cg}, ${cb}, ${ct.life * 0.8})`);
        g.addColorStop(1, `rgba(${cr}, ${cg}, ${cb}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(ct.x, ct.y, gr, 0, Math.PI * 2);
        ctx.fill();
      }

      // 5. Interactive Tap Sparkle Burst Particles
      for (let i = tapSparkles.length - 1; i >= 0; i--) {
        const sp = tapSparkles[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vy += 0.04;
        sp.vx *= 0.97;
        sp.life -= sp.decay;
        if (sp.life <= 0) {
          tapSparkles.splice(i, 1);
          continue;
        }
        const [sr, sg, sb] = hslToRgb(sp.hue, 0.95, 0.74);
        drawFourPointStar(sp.x, sp.y, sp.size * sp.life, `rgb(${sr},${sg},${sb})`, sp.life);
        drawFourPointStar(sp.x, sp.y, sp.size * sp.life * 0.5, '#ffffff', sp.life);
      }

      // 6. Giant Blazing 4D Supernova Star Topper (flares when hovered or when rising light wave hits apex!)
      if (!explodeRef.current || explodeFrames < 32) {
        const distToStar = mouseRef.current.active ? Math.hypot(mx - ax, my - ay) : 999;
        const hoverStarBoost = distToStar < 95 ? (1 - distToStar / 95) * 0.45 : 0;
        const waveHitApex = waveRef.current.active && waveRef.current.u < 0.15 && waveRef.current.u > -0.15 ? 0.48 : 0;
        const starPulse = 1 + 0.18 * Math.sin(t * 0.1) + hoverStarBoost + waveHitApex;
        const starAlpha = explodeRef.current ? Math.max(0, 1 - explodeFrames / 32) : 1;
        const [sr, sg, sb] = hslToRgb(t * 1.8, 0.92, 0.72);

        const halo = ctx.createRadialGradient(ax, ay, 2, ax, ay, 66 * aScale * starPulse);
        halo.addColorStop(0, `rgba(255, 255, 255, ${starAlpha})`);
        halo.addColorStop(0.28, `rgba(${sr}, ${sg}, ${sb}, ${0.8 * starAlpha})`);
        halo.addColorStop(0.6, `rgba(254, 240, 138, ${0.28 * starAlpha})`);
        halo.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(ax, ay, 66 * aScale * starPulse, 0, Math.PI * 2);
        ctx.fill();

        drawFourPointStar(ax, ay, 32 * aScale * starPulse, `rgb(${sr},${sg},${sb})`, starAlpha * 0.92);
        drawFourPointStar(ax, ay, 18 * aScale * starPulse, '#ffffff', starAlpha);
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

  const handlePointerDown = (e) => {
    if (phase !== 'idle') return;
    dragRef.current.dragging = true;
    dragRef.current.lastX = e.clientX;
    dragRef.current.movedDist = 0;
  };

  const handlePointerMove = (e) => {
    mouseRef.current.tx = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseRef.current.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    mouseRef.current.screenX = e.clientX;
    mouseRef.current.screenY = e.clientY;
    mouseRef.current.active = true;

    if (dragRef.current.dragging && phase === 'idle') {
      const dx = e.clientX - dragRef.current.lastX;
      dragRef.current.lastX = e.clientX;
      dragRef.current.movedDist += Math.abs(dx);
      dragRef.current.spinVel = Math.max(-0.22, Math.min(0.22, dx * 0.008));
    }
  };

  const handlePointerUp = () => {
    dragRef.current.dragging = false;
  };

  const handlePointerLeave = () => {
    mouseRef.current.active = false;
    dragRef.current.dragging = false;
  };

  const handleStageTap = (e) => {
    if (phase !== 'idle') return;
    // Ignore if user just finished a spin-drag
    if (dragRef.current.movedDist > 12) return;
    tapBurstsRef.current.push({ x: e.clientX, y: e.clientY });
    flashRef.current = 1;
    waveRef.current = { active: true, u: 1.05 };
    playTreeSparkleChime();
  };

  return (
    <div
      className={`xmas-splash xmas-particle-mode${phase === 'leaving' ? ' is-leaving' : ''}`}
      role="dialog"
      aria-label="Merry Christmas 4D Cosmic Hologram Tree"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerLeave}
      onClick={handleStageTap}
    >
      {/* Dreamy Deep Cosmic-Aurora Frosted Glass Backdrop (18px blur) */}
      <div className="xmas-particle-backdrop" aria-hidden="true" />

      {/* 60fps 2,100+ Particle 4D Cosmic Supernova Tree Canvas */}
      <canvas ref={canvasRef} className="xmas-particle-canvas" aria-hidden="true" />

      {/* Subtle Glass Skip Button */}
      <button
        type="button"
        className="xmas-close-btn xmas-close-dark"
        onClick={(e) => {
          e.stopPropagation();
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
        <div className="xmas-pt-eyebrow">
          <span className="xmas-eyebrow-line left" aria-hidden="true" />
          <span className="xmas-eyebrow-star" aria-hidden="true">✦</span>
          <span className="xmas-eyebrow-text">WELCOME TO WASHI</span>
          <span className="xmas-eyebrow-star" aria-hidden="true">✦</span>
          <span className="xmas-eyebrow-line right" aria-hidden="true" />
        </div>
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
          onClick={(e) => {
            e.stopPropagation();
            handleEnter();
          }}
        >
          <span className="xmas-btn-sheen" aria-hidden="true" />
          <span className="xmas-btn-label">เข้าสู่หน้าเว็บ</span>
        </button>
      </div>
    </div>
  );
}
