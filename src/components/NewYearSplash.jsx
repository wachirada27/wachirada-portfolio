import React, { useEffect, useRef, useState } from 'react';

const DISPLAY_YEAR = (() => {
  const now = new Date();
  return now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear();
})();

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

function isNewYearActive() {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('preview') === 'newyear') return true;
    if (params.get('preview') === 'xmas') return false;
  }
  return new Date().getMonth() === 0; // January
}

/* Sparkling celebratory crystal chime + warm festive chord pad */
function playNewYearFanfare() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;

    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5, 1568.0, 2093.0];
    notes.forEach((freq, i) => {
      const t = now + i * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.15, t + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.9);
    });

    [261.63, 329.63, 392.0, 523.25, 659.25].forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.05, now + 0.22);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.0);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 2.1);
    });

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 2500);
  } catch {
    // Ignore
  }
}

/* Warm muffled firework "poom" + sparkle chime on tap */
function playFireworkPop() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;

    // Soft celebratory low "poom!" thump
    const boom = ctx.createOscillator();
    const boomGain = ctx.createGain();
    boom.type = 'sine';
    boom.frequency.setValueAtTime(115, now);
    boom.frequency.exponentialRampToValueAtTime(36, now + 0.22);
    boomGain.gain.setValueAtTime(0.0001, now);
    boomGain.gain.linearRampToValueAtTime(0.22, now + 0.012);
    boomGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
    boom.connect(boomGain);
    boomGain.connect(ctx.destination);
    boom.start(now);
    boom.stop(now + 0.28);

    // Sparkling crystal crackle chime
    [1318.5, 1760.0, 2093.0, 2637.0].forEach((freq, i) => {
      const t = now + 0.03 + i * 0.042;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.075, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.38);
    });

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 900);
  } catch {
    // Ignore
  }
}

export default function NewYearSplash() {
  const [phase, setPhase] = useState(() => (isNewYearActive() ? 'idle' : 'gone'));
  const canvasRef = useRef(null);
  const tapQueueRef = useRef([]);
  const mouseRef = useRef({ x: -9999, y: -9999, active: false });
  const finaleRef = useRef(false);
  const timersRef = useRef([]);

  const displayYear = DISPLAY_YEAR;

  const clearTimers = () => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  };

  const handleEnter = () => {
    if (phase !== 'idle') return;
    clearTimers();
    setPhase('exploding');
    finaleRef.current = true;
    playNewYearFanfare();

    const leaveTimer = setTimeout(() => {
      setPhase('leaving');
    }, 1250);

    const hideTimer = setTimeout(() => {
      setPhase('gone');
    }, 1950);

    timersRef.current = [leaveTimer, hideTimer];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  // 60fps Interactive New Year Spectacle:
  // - 550+ Interactive 3D Particle Year "2027" (brush to ripple & scatter!)
  // - 4 Firework Types (Gold Willow, Double-Ring Saturn, Coral Heart, Diamond Starburst)
  // - 8 Floating Warm Sky Lanterns (tap a lantern to boost & chime!)
  // - Floating Champagne Stardust & Confetti Finale
  useEffect(() => {
    if (phase === 'gone') return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let W = window.innerWidth;
    let H = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    // Vibrant sunlit festival palettes optimized for bright pearl-sky backdrop
    const PALETTES = [
      [234, 88, 12],   // warm tangerine gold
      [217, 119, 6],   // rich honey gold
      [225, 29, 72],   // coral crimson
      [236, 72, 153],  // rose pink
      [2, 132, 199],   // ocean sapphire
      [13, 148, 136],  // tropical teal
    ];

    // Build interactive 3D particle points forming the year (e.g., "2027") — unchanged mechanics!
    let yearParticles = [];
    const buildYearParticles = () => {
      const off = document.createElement('canvas');
      const ow = Math.min(540, Math.floor(W * 0.86));
      const oh = Math.floor(ow * 0.34);
      off.width = ow;
      off.height = oh;
      const octx = off.getContext('2d');
      if (!octx) return;

      const fontSize = Math.floor(oh * 0.84);
      octx.font = `800 ${fontSize}px Poppins, Georgia, sans-serif`;
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      octx.fillStyle = '#ffffff';
      octx.fillText(String(displayYear), ow / 2, oh / 2);

      const img = octx.getImageData(0, 0, ow, oh).data;
      const step = ow > 400 ? 6 : 5;
      const centerX = W * 0.5;
      const centerY = H * 0.53;
      const pts = [];

      for (let y = 0; y < oh; y += step) {
        for (let x = 0; x < ow; x += step) {
          const alpha = img[(y * ow + x) * 4 + 3];
          if (alpha > 140) {
            const tx = centerX - ow / 2 + x;
            const ty = centerY - oh / 2 + y;
            const ratio = x / ow;
            pts.push({
              tx,
              ty,
              x: tx + (Math.random() - 0.5) * 90,
              y: ty + (Math.random() - 0.5) * 90,
              vx: 0,
              vy: 0,
              evx: (Math.random() - 0.5) * 18,
              evy: (Math.random() - 0.5) * 16 - 2,
              size: 1.8 + Math.random() * 1.6,
              phase: Math.random() * Math.PI * 2,
              ratio,
            });
          }
        }
      }
      yearParticles = pts;
    };

    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildYearParticles();
    };
    resize();
    window.addEventListener('resize', resize);

    // 1. Floating Warm Sky Lanterns (8 interactive lanterns!)
    const lanterns = Array.from({ length: 8 }, (_, i) => ({
      x: W * (0.08 + (i / 7) * 0.84) + (Math.random() - 0.5) * 30,
      y: H * (0.22 + Math.random() * 0.72),
      vy: -(0.32 + Math.random() * 0.35),
      scale: 0.65 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
      boost: 0,
    }));

    // 2. Ambient Champagne Stardust Motes (95 motes)
    const motes = Array.from({ length: 95 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 0.8 + Math.random() * 2.1,
      vy: -0.22 - Math.random() * 0.5,
      vx: (Math.random() - 0.5) * 0.3,
      phase: Math.random() * Math.PI * 2,
      color: PALETTES[Math.floor(Math.random() * PALETTES.length)],
    }));

    const rockets = [];
    const embers = [];
    const confetti = [];

    // 4 Distinct Luxury Firework Shells!
    const burstAt = (bx, by, forcedType) => {
      const types = ['willow', 'ring', 'heart', 'starburst'];
      const type = forcedType || types[Math.floor(Math.random() * types.length)];
      const c1 = PALETTES[Math.floor(Math.random() * PALETTES.length)];
      const c2 = PALETTES[Math.floor(Math.random() * PALETTES.length)];

      if (type === 'heart') {
        // Coral-Rose & Gold Heart Firework!
        const count = 48;
        for (let i = 0; i < count; i++) {
          const a = (Math.PI * 2 * i) / count;
          const hx = 16 * Math.pow(Math.sin(a), 3);
          const hy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
          embers.push({
            x: bx,
            y: by,
            px: bx,
            py: by,
            vx: hx * 0.24,
            vy: hy * 0.24,
            gravity: 0.035,
            drag: 0.968,
            life: 1,
            decay: 0.013,
            size: 2.3,
            color: i % 3 === 0 ? [217, 119, 6] : [225, 29, 72],
          });
        }
      } else if (type === 'ring') {
        // Double Concentric Saturn Ring Burst
        for (let ring = 0; ring < 2; ring++) {
          const count = ring === 0 ? 36 : 48;
          const spd = ring === 0 ? 2.6 : 4.8;
          const col = ring === 0 ? [225, 29, 72] : [2, 132, 199];
          for (let i = 0; i < count; i++) {
            const a = (Math.PI * 2 * i) / count;
            embers.push({
              x: bx,
              y: by,
              px: bx,
              py: by,
              vx: Math.cos(a) * spd,
              vy: Math.sin(a) * spd,
              gravity: 0.045,
              drag: 0.972,
              life: 1,
              decay: 0.014,
              size: ring === 0 ? 1.9 : 2.3,
              color: col,
            });
          }
        }
      } else if (type === 'willow') {
        // Cascading Weeping Golden-Amber Willow
        const count = 58;
        for (let i = 0; i < count; i++) {
          const a = Math.random() * Math.PI * 2;
          const spd = 1.4 + Math.random() * 4.6;
          embers.push({
            x: bx,
            y: by,
            px: bx,
            py: by,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd - 0.6,
            gravity: 0.085,
            drag: 0.978,
            life: 1,
            decay: 0.011 + Math.random() * 0.008,
            size: 1.9 + Math.random() * 1.4,
            color: i % 4 === 0 ? [234, 88, 12] : [217, 119, 6],
          });
        }
      } else {
        // Crisp Multi-Color Diamond Starburst
        const count = 64;
        for (let i = 0; i < count; i++) {
          const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.18;
          const spd = 1.8 + Math.random() * 5.2;
          embers.push({
            x: bx,
            y: by,
            px: bx,
            py: by,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            gravity: 0.055,
            drag: 0.972,
            life: 1,
            decay: 0.014 + Math.random() * 0.01,
            size: 1.5 + Math.random() * 2.0,
            color: i % 3 === 0 ? c2 : c1,
          });
        }
      }
    };

    const spawnConfettiShower = () => {
      for (let i = 0; i < 65; i++) {
        confetti.push({
          x: W * (0.15 + Math.random() * 0.7),
          y: H * (0.2 + Math.random() * 0.3),
          vx: (Math.random() - 0.5) * 6,
          vy: -(2.5 + Math.random() * 4.5),
          w: 6 + Math.random() * 5,
          h: 3 + Math.random() * 3,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.25,
          life: 1,
          color: ['#fef08a', '#fb7185', '#7dd3fc', '#ffffff', '#fbbf24'][i % 5],
        });
      }
    };

    const launchRocket = (targetX, forcedType) => {
      const startX = targetX ?? W * (0.14 + Math.random() * 0.72);
      rockets.push({
        x: startX,
        y: H + 10,
        vx: (Math.random() - 0.5) * 1.3,
        vy: -(8.6 + Math.random() * 3.4),
        targetY: H * (0.16 + Math.random() * 0.3),
        color: PALETTES[Math.floor(Math.random() * PALETTES.length)],
        forcedType,
      });
    };

    const drawLantern = (l, t) => {
      const s = l.scale;
      const sway = Math.sin(t * 0.025 + l.phase) * 0.08;
      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.rotate(sway);

      // Soft warm sunlit coral-gold paper lantern (crisp on bright theme!)
      ctx.fillStyle = `rgba(251, 146, 60, ${0.18 + l.boost * 0.2})`;
      ctx.beginPath();
      ctx.arc(0, 0, 26 * s, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(244, 114, 140, 0.85)';
      ctx.beginPath();
      ctx.roundRect(-10 * s, -15 * s, 20 * s, 26 * s, [8 * s, 8 * s, 4 * s, 4 * s]);
      ctx.fill();

      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.ellipse(0, 3 * s, 5.5 * s, 7.5 * s, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(180, 83, 9, 0.72)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-6 * s, 11 * s);
      ctx.lineTo(6 * s, 11 * s);
      ctx.stroke();

      ctx.restore();
    };

    // Launch initial welcoming fireworks (Heart + Gold Willow!)
    launchRocket(W * 0.24, 'heart');
    launchRocket(W * 0.76, 'willow');

    let rafId;
    let t = 0;
    let finaleDone = false;
    let finaleFrames = 0;

    const render = () => {
      t += 1;
      ctx.clearRect(0, 0, W, H);

      if (!finaleRef.current && t % 48 === 0) {
        launchRocket();
      }

      if (finaleRef.current) {
        finaleFrames += 1;
        if (!finaleDone) {
          finaleDone = true;
          burstAt(W * 0.5, H * 0.36, 'heart');
          burstAt(W * 0.22, H * 0.28, 'willow');
          burstAt(W * 0.78, H * 0.28, 'ring');
          burstAt(W * 0.5, H * 0.52, 'starburst');
          spawnConfettiShower();
        }
      }

      // Process interactive taps (either boost a tapped lantern OR launch custom firework!)
      while (tapQueueRef.current.length > 0) {
        const pt = tapQueueRef.current.pop();
        let hitLantern = false;
        for (let i = 0; i < lanterns.length; i++) {
          const l = lanterns[i];
          if (Math.hypot(pt.x - l.x, pt.y - l.y) < 34 * l.scale) {
            l.boost = 1;
            l.vy = -2.4;
            burstAt(l.x, l.y, 'ring');
            hitLantern = true;
            break;
          }
        }
        if (!hitLantern) {
          burstAt(pt.x, pt.y);
        }
      }

      // 1. Draw Floating Sky Lanterns
      for (let i = 0; i < lanterns.length; i++) {
        const l = lanterns[i];
        l.y += l.vy;
        l.x += Math.sin(t * 0.018 + l.phase) * 0.32;
        if (l.boost > 0.01) {
          l.boost *= 0.95;
          l.vy += (-0.45 - l.vy) * 0.03;
        }
        if (l.y < -40) {
          l.y = H + 40;
          l.x = W * (0.08 + Math.random() * 0.84);
          l.vy = -(0.32 + Math.random() * 0.35);
        }
        drawLantern(l, t);
      }

      ctx.save();

      // 2. Ambient Sunlit Stardust Motes
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        m.y += m.vy;
        m.x += m.vx + Math.sin(t * 0.015 + m.phase) * 0.25;
        if (m.y < -10) {
          m.y = H + 10;
          m.x = Math.random() * W;
        }
        const a = 0.22 + 0.36 * (0.5 + 0.5 * Math.sin(t * 0.06 + m.phase));
        const [r, g, b] = m.color;
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${a})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Interactive 3D Particle Year "2027" (unchanged mechanics, vibrant on bright theme!)
      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;
      const yearFade = finaleRef.current ? Math.max(0, 1 - finaleFrames / 65) : 1;

      if (yearFade > 0.02) {
        for (let i = 0; i < yearParticles.length; i++) {
          const p = yearParticles[i];
          if (finaleRef.current) {
            p.x += p.evx;
            p.y += p.evy;
            p.evy += 0.14;
          } else {
            // Cursor brush repulsion physics
            let near = 0;
            if (mouseRef.current.active) {
              const dx = p.x - mx;
              const dy = p.y - my;
              const dist = Math.hypot(dx, dy);
              if (dist < 85 && dist > 0.5) {
                const force = Math.pow(1 - dist / 85, 1.5);
                p.vx += (dx / dist) * force * 4.2;
                p.vy += (dy / dist) * force * 4.2;
                near = force;
              }
            }
            // Spring smoothly back to form "2027"
            p.vx += (p.tx - p.x) * 0.085;
            p.vy += (p.ty - p.y) * 0.085;
            p.vx *= 0.8;
            p.vy *= 0.8;
            p.x += p.vx;
            p.y += p.vy;

            const tw = 0.72 + 0.28 * Math.sin(t * 0.08 + p.phase);
            // Continuous flowing gradient wave across "2027"
            const [r, g, b] = hslToRgb(t * 2.2 - p.ratio * 240, 0.88, 0.48);
            const rad = p.size * (1 + near * 0.85);
            // Soft luminous halo
            ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${0.22 * tw * yearFade})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, rad * 2.2, 0, Math.PI * 2);
            ctx.fill();
            // Crisp vibrant jewel core
            ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${0.95 * tw * yearFade})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
            ctx.fill();
            continue;
          }

          const [r, g, b] = hslToRgb(t * 2.2 - p.ratio * 240, 0.88, 0.48);
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${yearFade})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 4. Rising Rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const rk = rockets[i];
        const prevX = rk.x;
        const prevY = rk.y;
        rk.x += rk.vx;
        rk.y += rk.vy;
        rk.vy += 0.08;

        const [r, g, b] = rk.color;
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.88)`;
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(prevX, prevY);
        ctx.lineTo(rk.x, rk.y);
        ctx.stroke();

        if (rk.y <= rk.targetY || rk.vy >= -0.6) {
          burstAt(rk.x, rk.y, rk.forcedType);
          rockets.splice(i, 1);
        }
      }

      // 5. Blooming Firework Embers (Willow / Ring / Heart / Starburst)
      for (let i = embers.length - 1; i >= 0; i--) {
        const e = embers[i];
        e.px = e.x;
        e.py = e.y;
        e.x += e.vx;
        e.y += e.vy;
        e.vy += e.gravity;
        e.vx *= e.drag;
        e.vy *= e.drag;
        e.life -= e.decay;

        if (e.life <= 0) {
          embers.splice(i, 1);
          continue;
        }

        const [r, g, b] = e.color;
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${e.life * 0.78})`;
        ctx.lineWidth = Math.max(0.8, e.size * e.life);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(e.px, e.py);
        ctx.lineTo(e.x, e.y);
        ctx.stroke();

        ctx.fillStyle = `rgba(255, 255, 255, ${e.life * 0.92})`;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.size * 0.52 * e.life, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();

      // 6. Grand Finale Golden Confetti Ribbons
      for (let i = confetti.length - 1; i >= 0; i--) {
        const cf = confetti[i];
        cf.x += cf.vx;
        cf.y += cf.vy;
        cf.vy += 0.12;
        cf.vx *= 0.985;
        cf.rot += cf.vRot;
        cf.life -= 0.014;
        if (cf.life <= 0) {
          confetti.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.translate(cf.x, cf.y);
        ctx.rotate(cf.rot);
        ctx.globalAlpha = cf.life;
        ctx.fillStyle = cf.color;
        ctx.fillRect(-cf.w / 2, -cf.h / 2, cf.w, cf.h);
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [phase, displayYear]);

  if (phase === 'gone') return null;

  const handlePointerMove = (e) => {
    mouseRef.current.x = e.clientX;
    mouseRef.current.y = e.clientY;
    mouseRef.current.active = true;
  };

  const handlePointerLeave = () => {
    mouseRef.current.active = false;
  };

  const handleStageTap = (e) => {
    if (phase !== 'idle') return;
    tapQueueRef.current.push({ x: e.clientX, y: e.clientY });
    playFireworkPop();
  };

  return (
    <div
      className={`xmas-splash xmas-particle-mode ny-light-mode${phase === 'leaving' ? ' is-leaving' : ''}`}
      role="dialog"
      aria-label={`Happy New Year ${displayYear}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={handleStageTap}
    >
      {/* Bright Sunlit Pearl-Champagne Frosted Backdrop */}
      <div className="xmas-particle-backdrop ny-backdrop" aria-hidden="true" />

      {/* 60fps Interactive Fireworks + Particle "2027" + Sky Lanterns Canvas */}
      <canvas ref={canvasRef} className="xmas-particle-canvas" aria-hidden="true" />

      {/* Subtle Skip Button */}
      <button
        type="button"
        className="xmas-close-btn ny-close-light"
        onClick={(e) => {
          e.stopPropagation();
          clearTimers();
          setPhase('leaving');
          setTimeout(() => setPhase('gone'), 650);
        }}
        aria-label="ปิดหน้าปีใหม่"
      >
        ×
      </button>

      {/* Top Celebration Header (blessing text & 2027 untouched!) */}
      <div className={`xmas-pt-header${phase === 'exploding' ? ' is-fading' : ''}`}>
        <div className="xmas-pt-eyebrow">
          <span className="xmas-eyebrow-line left" aria-hidden="true" />
          <span className="xmas-eyebrow-star" aria-hidden="true">✦</span>
          <span className="xmas-eyebrow-text">WELCOME TO WASHI</span>
          <span className="xmas-eyebrow-star" aria-hidden="true">✦</span>
          <span className="xmas-eyebrow-line right" aria-hidden="true" />
        </div>
        <h2 className="xmas-pt-title">Happy New Year</h2>
        <p className="xmas-pt-sub">
          ขอให้เป็นปีที่สดใส เติบโต และเต็มไปด้วยความสุขตลอดทั้งปี
        </p>
      </div>

      {/* Bottom Sculpted Light-Crystal Enter Button */}
      <div className={`xmas-pt-footer${phase === 'exploding' ? ' is-fading' : ''}`}>
        <button
          type="button"
          className="xmas-pt-enter-btn ny-enter-light"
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
