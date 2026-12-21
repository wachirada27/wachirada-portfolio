import React, { useEffect, useRef, useState } from 'react';

// Delicate warm champagne-gold micro fairy lights (21 tiny glowing droplets along a graceful double-swag arc)
const FAIRY_LIGHTS = Array.from({ length: 21 }, (_, idx) => {
  const t = idx / 20;
  const swag = t <= 0.5 ? (t - 0.25) / 0.25 : (t - 0.75) / 0.25;
  const dip = Math.round(12 + (1 - swag * swag) * 26);
  const warmPalette = ['#fff7d6', '#fde68a', '#fed7aa', '#fecdd3'];
  return {
    id: idx + 1,
    dip,
    color: warmPalette[idx % warmPalette.length],
    delay: ((idx * 0.23) % 1.6).toFixed(2),
  };
});

// Pixel-accurate twinkling lights & warm window glows mapped to xmas-village.png (1152x379)
const TREE_SPARKLES = [
  // Left big tree star & baubles
  { id: 'ls', left: '14.9%', top: '9.5%', size: 28, color: '#fef08a', delay: '0s', type: 'star' },
  { id: 'l1', left: '12.6%', top: '36%', size: 13, color: '#fb7185', delay: '0.3s' },
  { id: 'l2', left: '16.9%', top: '42%', size: 12, color: '#fde047', delay: '0.6s' },
  { id: 'l3', left: '11.8%', top: '56%', size: 13, color: '#7dd3fc', delay: '0.2s' },
  { id: 'l4', left: '18.2%', top: '61%', size: 13, color: '#fb7185', delay: '0.75s' },
  // Left cottage warm window glow
  { id: 'lc', left: '33.6%', top: '55.5%', size: 32, color: '#fbbf24', delay: '0.4s', type: 'window' },
  // Center tree star & baubles
  { id: 'cs', left: '49.8%', top: '47%', size: 22, color: '#fef08a', delay: '0.5s', type: 'star' },
  { id: 'c1', left: '48.8%', top: '65%', size: 11, color: '#fb7185', delay: '0.15s' },
  { id: 'c2', left: '51.4%', top: '72%', size: 11, color: '#fde047', delay: '0.65s' },
  // Right cottage warm window glow
  { id: 'rc', left: '72.6%', top: '53%', size: 34, color: '#fbbf24', delay: '0.25s', type: 'window' },
  // Right big tree star & baubles
  { id: 'rs', left: '85.3%', top: '12%', size: 28, color: '#fef08a', delay: '0.2s', type: 'star' },
  { id: 'r1', left: '83.1%', top: '38%', size: 12, color: '#fde047', delay: '0.45s' },
  { id: 'r2', left: '87.5%', top: '44%', size: 12, color: '#7dd3fc', delay: '0.8s' },
  { id: 'r3', left: '81.6%', top: '58%', size: 13, color: '#fb7185', delay: '0.35s' },
  { id: 'r4', left: '88.6%', top: '60%', size: 13, color: '#fde047', delay: '0.7s' },
];

/* Synthesize joyful sleigh bells + warm jolly "Ho Ho Ho!" voice */
function playSantaHoHoHo() {
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance('Ho! Ho! Ho! Merry Christmas!');
      utter.lang = 'en-US';
      utter.pitch = 0.48;
      utter.rate = 0.82;
      utter.volume = 1.0;
      const voices = window.speechSynthesis.getVoices();
      const maleEng =
        voices.find((v) => v.lang.startsWith('en') && /david|mark|george|daniel|male/i.test(v.name)) ||
        voices.find((v) => v.lang.startsWith('en'));
      if (maleEng) utter.voice = maleEng;
      window.speechSynthesis.speak(utter);
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;

    const hoTimes = [0.06, 0.52, 0.98];
    const hoFreqs = [132, 122, 108];
    hoTimes.forEach((offset, idx) => {
      const osc = ctx.createOscillator();
      const sub = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(hoFreqs[idx] * 1.18, now + offset);
      osc.frequency.exponentialRampToValueAtTime(hoFreqs[idx] * 0.8, now + offset + 0.34);

      sub.type = 'triangle';
      sub.frequency.setValueAtTime(hoFreqs[idx] * 0.5, now + offset);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(420, now + offset);
      filter.Q.setValueAtTime(2.2, now + offset);

      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.linearRampToValueAtTime(0.55, now + offset + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.36);

      osc.connect(filter);
      sub.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + offset);
      sub.start(now + offset);
      osc.stop(now + offset + 0.38);
      sub.stop(now + offset + 0.38);
    });

    const jingle = [
      { f: 1318.5, t: 0.05 },
      { f: 1318.5, t: 0.24 },
      { f: 1318.5, t: 0.43 },
      { f: 1318.5, t: 0.76 },
      { f: 1318.5, t: 0.95 },
      { f: 1318.5, t: 1.14 },
      { f: 1318.5, t: 1.46 },
      { f: 1568.0, t: 1.64 },
      { f: 1046.5, t: 1.82 },
      { f: 1174.7, t: 2.0 },
      { f: 1318.5, t: 2.18 },
    ];
    jingle.forEach(({ f, t: dt }) => {
      const t = now + dt;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.13, t + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.28);
    });

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 3600);
    return ctx.state === 'running';
  } catch {
    return false;
  }
}

/* Sparkling gift-pop chime when Santa tosses the gifts at center */
function playGiftTossChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((freq, i) => {
      const t = now + i * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.09, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.36);
    });
    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 1200);
  } catch {
    // Ignore
  }
}

export default function ChristmasSplash() {
  const [phase, setPhase] = useState('gate'); // 'gate' | 'playing' | 'leaving' | 'gone'
  const [santaState, setSantaState] = useState('entering'); // 'entering' | 'parked'
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const snowCanvasRef = useRef(null);
  const giftBurstTriggeredRef = useRef(false);
  const santaPlayingRef = useRef(false);
  const santaStartTimeRef = useRef(0);
  const timersRef = useRef([]);

  const clearAllTimers = () => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  };

  const startChristmasShow = () => {
    clearAllTimers();
    setPhase('playing');
    setSantaState('entering');
    santaPlayingRef.current = true;
    santaStartTimeRef.current = performance.now();

    playSantaHoHoHo();

    const parkTimer = setTimeout(() => {
      setSantaState('parked');
      giftBurstTriggeredRef.current = true;
      playGiftTossChime();
    }, 2100);

    const leaveTimer = setTimeout(() => {
      setPhase('leaving');
    }, 3750);

    const hideTimer = setTimeout(() => {
      setPhase('gone');
    }, 4450);

    timersRef.current = [parkTimer, leaveTimer, hideTimer];
  };

  useEffect(() => {
    return () => {
      clearAllTimers();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // 60fps Champagne Bokeh + Volumetric Snowfall + Golden Stardust + 3D Gift Boxes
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

    // 1. Soft Champagne-Gold & Warm Pearl Bokeh Lights (luxurious & cohesive!)
    const BOKEH_TONES = [
      [255, 243, 196], // warm champagne
      [253, 224, 130], // soft gold
      [254, 215, 226], // blush rose
      [224, 242, 254], // ice pearl
    ];
    const bokehOrbs = Array.from({ length: 24 }, (_, i) => {
      const rgb = BOKEH_TONES[i % BOKEH_TONES.length];
      return {
        x: Math.random() * W,
        y: Math.random() * H * 0.78,
        r: 22 + Math.random() * 52,
        vx: (Math.random() - 0.5) * 0.18,
        vy: -0.08 - Math.random() * 0.16,
        phase: Math.random() * Math.PI * 2,
        speed: 0.018 + Math.random() * 0.025,
        rgb,
      };
    });

    // 2. Crisp Multi-Depth Volumetric Snowfall (190 flakes)
    const flakes = Array.from({ length: 190 }, () => {
      const depth = Math.random();
      const isGold = Math.random() > 0.86;
      return {
        x: Math.random() * W,
        y: Math.random() * H,
        r: 1.0 + depth * 4.2,
        vy: 0.55 + depth * 1.9,
        vx: 0.22 + depth * 0.65,
        swayAmp: 0.3 + depth * 0.85,
        swayFreq: 0.008 + Math.random() * 0.014,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.36 + depth * 0.58,
        isGold,
        bokeh: depth > 0.65,
      };
    });

    // 3. Tossed 3D Paper-Craft Gift Boxes + Golden Sparkles
    const tossedGifts = [];
    const sparkles = [];
    let giftsSpawned = false;

    const GIFT_PALETTES = [
      { body: '#d94862', side: '#9f2a42', ribbon: '#fef08a' },
      { body: '#6eb5d8', side: '#3d7fa3', ribbon: '#fffbeb' },
      { body: '#e6b25c', side: '#b07e2d', ribbon: '#be123c' },
      { body: '#4b9e7a', side: '#2b6b50', ribbon: '#fef08a' },
      { body: '#ec8fa4', side: '#b85c72', ribbon: '#ffffff' },
    ];

    const spawnTossedGifts = () => {
      const originX = W * 0.5;
      const originY = H * 0.48;

      for (let i = 0; i < 8; i++) {
        const pal = GIFT_PALETTES[i % GIFT_PALETTES.length];
        const spread = (i - 3.5) * 1.38 + (Math.random() - 0.5) * 0.65;
        tossedGifts.push({
          x: originX + (Math.random() - 0.5) * 34,
          y: originY + (Math.random() - 0.5) * 16,
          vx: spread * 1.55,
          vy: -(4.3 + Math.random() * 3.5),
          gravity: 0.155 + Math.random() * 0.035,
          size: 24 + Math.random() * 13,
          rot: (Math.random() - 0.5) * 0.45,
          vRot: (Math.random() - 0.5) * 0.1,
          scale: 0.25,
          pal,
          bounced: false,
        });
      }

      for (let j = 0; j < 52; j++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.5 + Math.random() * 5.2;
        sparkles.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.6,
          size: 3.5 + Math.random() * 6.5,
          life: 1,
          decay: 0.012 + Math.random() * 0.014,
          color: ['#fef08a', '#fbbf24', '#fecdd3', '#ffffff'][j % 4],
        });
      }
    };

    const drawGiftBox = (g) => {
      const s = g.size * g.scale;
      const d = s * 0.28;
      ctx.save();
      ctx.translate(g.x, g.y);
      ctx.rotate(g.rot);

      ctx.shadowColor = 'rgba(12, 28, 48, 0.28)';
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 6;

      ctx.fillStyle = g.pal.body;
      ctx.beginPath();
      ctx.roundRect(-s / 2, -s / 2, s, s * 0.88, 4);
      ctx.fill();

      ctx.shadowColor = 'transparent';

      ctx.fillStyle = g.pal.side;
      ctx.beginPath();
      ctx.moveTo(s / 2, -s / 2 + 2);
      ctx.lineTo(s / 2 + d, -s / 2 - d * 0.55);
      ctx.lineTo(s / 2 + d, s * 0.38 - d * 0.55);
      ctx.lineTo(s / 2, s * 0.38);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = g.pal.body;
      ctx.beginPath();
      ctx.moveTo(-s / 2 + 2, -s / 2);
      ctx.lineTo(-s / 2 + d, -s / 2 - d * 0.55);
      ctx.lineTo(s / 2 + d, -s / 2 - d * 0.55);
      ctx.lineTo(s / 2, -s / 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.fill();

      ctx.fillStyle = g.pal.ribbon;
      ctx.fillRect(-s * 0.09, -s / 2, s * 0.18, s * 0.88);
      ctx.fillRect(-s / 2, -s * 0.14, s, s * 0.17);

      const bx = d * 0.45;
      const by = -s / 2 - d * 0.55 - 2;
      ctx.beginPath();
      ctx.ellipse(bx - s * 0.16, by, s * 0.18, s * 0.1, -0.35, 0, Math.PI * 2);
      ctx.ellipse(bx + s * 0.16, by, s * 0.18, s * 0.1, 0.35, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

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

    const render = (now) => {
      t += 1;
      ctx.clearRect(0, 0, W, H);

      if (giftBurstTriggeredRef.current && !giftsSpawned) {
        giftsSpawned = true;
        spawnTossedGifts();
      }

      if (santaPlayingRef.current) {
        const dt = now - santaStartTimeRef.current;
        if (dt < 2150) {
          const p = Math.min(1, dt / 2100);
          const easeOut = 1 - Math.pow(1 - p, 3);
          const sx = -180 + easeOut * (W * 0.5 + 180) - 90;
          const sy = H * 0.47 + Math.sin(t * 0.12) * 10;
          for (let k = 0; k < 2; k++) {
            sparkles.push({
              x: sx + (Math.random() - 0.5) * 30,
              y: sy + (Math.random() - 0.5) * 24,
              vx: -1.1 - Math.random() * 1.4,
              vy: (Math.random() - 0.5) * 0.7,
              size: 3 + Math.random() * 5.5,
              life: 1,
              decay: 0.022 + Math.random() * 0.015,
              color: Math.random() > 0.3 ? '#fef08a' : '#ffffff',
            });
          }
        }
      }

      // 1. Soft Warm Champagne Bokeh
      for (let i = 0; i < bokehOrbs.length; i++) {
        const b = bokehOrbs[i];
        b.x += b.vx;
        b.y += b.vy;
        if (b.y < -b.r) {
          b.y = H + b.r;
          b.x = Math.random() * W;
        }
        const pulse = 0.16 + 0.16 * (0.5 + 0.5 * Math.sin(t * b.speed + b.phase));
        const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
        g.addColorStop(0, `rgba(${b.rgb[0]}, ${b.rgb[1]}, ${b.rgb[2]}, ${pulse})`);
        g.addColorStop(0.55, `rgba(${b.rgb[0]}, ${b.rgb[1]}, ${b.rgb[2]}, ${pulse * 0.35})`);
        g.addColorStop(1, `rgba(${b.rgb[0]}, ${b.rgb[1]}, ${b.rgb[2]}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Volumetric Snowfall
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
          const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 1.8);
          g.addColorStop(0, `rgba(254, 240, 138, ${f.alpha * 0.95})`);
          g.addColorStop(1, 'rgba(254, 240, 138, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * 1.8, 0, Math.PI * 2);
          ctx.fill();
        } else if (f.bokeh) {
          const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 1.9);
          g.addColorStop(0, `rgba(255, 255, 255, ${f.alpha})`);
          g.addColorStop(0.55, `rgba(224, 242, 254, ${f.alpha * 0.5})`);
          g.addColorStop(1, 'rgba(224, 242, 254, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * 1.9, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3. Golden Sparkles & Stardust
      for (let i = sparkles.length - 1; i >= 0; i--) {
        const sp = sparkles[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vy += 0.05;
        sp.vx *= 0.985;
        sp.life -= sp.decay;
        if (sp.life <= 0) {
          sparkles.splice(i, 1);
          continue;
        }
        drawFourPointStar(sp.x, sp.y, sp.size * sp.life, sp.color, sp.life);
      }

      // 4. Tossed 3D Gift Boxes
      const snowFloorY = H - Math.max(36, H * 0.08);
      for (let i = 0; i < tossedGifts.length; i++) {
        const g = tossedGifts[i];
        g.scale = Math.min(1, g.scale + 0.08);
        g.vy += g.gravity;
        g.x += g.vx;
        g.y += g.vy;
        g.rot += g.vRot;

        if (g.y > snowFloorY && !g.bounced) {
          g.y = snowFloorY;
          g.vy = -Math.abs(g.vy) * 0.38;
          g.vx *= 0.65;
          g.vRot *= 0.45;
          g.bounced = true;
        } else if (g.y > snowFloorY && g.bounced) {
          g.y = snowFloorY;
          g.vy = 0;
          g.vx *= 0.85;
          g.vRot *= 0.7;
        }

        drawGiftBox(g);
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

  const handleMouseMove = (e) => {
    const nx = (e.clientX / window.innerWidth - 0.5) * 2;
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;
    setParallax({ x: nx, y: ny });
  };

  const handleBackdropClick = () => {
    if (phase === 'gate') {
      startChristmasShow();
      return;
    }
    clearAllTimers();
    setPhase('leaving');
    setTimeout(() => setPhase('gone'), 650);
  };

  return (
    <div
      className={`xmas-splash${phase === 'leaving' ? ' is-leaving' : ''}`}
      role="dialog"
      aria-label="Merry Christmas Greeting"
      onMouseMove={handleMouseMove}
      onClick={handleBackdropClick}
      style={{
        '--px': parallax.x.toFixed(3),
        '--py': parallax.y.toFixed(3),
      }}
    >
      {/* Separate flat frosted glass backdrop layer so blur ALWAYS works in Chrome */}
      <div className="xmas-backdrop-blur" aria-hidden="true" />

      {/* Delicate Warm Champagne Fairy Lights across Top Edge */}
      <div className="xmas-fairy-string" aria-hidden="true">
        <svg className="xmas-fairy-wire" viewBox="0 0 1200 54" preserveAspectRatio="none">
          <path
            d="M0 12 Q300 52 600 12 Q900 52 1200 12"
            fill="none"
            stroke="rgba(254, 240, 138, 0.48)"
            strokeWidth="1.4"
          />
        </svg>
        <div className="xmas-fairy-bulbs">
          {FAIRY_LIGHTS.map((b) => (
            <span
              key={b.id}
              className="xmas-fairy-bulb"
              style={{
                '--bulb-color': b.color,
                '--bulb-dip': `${b.dip}px`,
                animationDelay: `${b.delay}s`,
              }}
            />
          ))}
        </div>
      </div>

      {/* 60fps Champagne Bokeh + Snowfall + Stardust + 3D Gift Boxes */}
      <canvas ref={snowCanvasRef} className="xmas-snow-canvas" aria-hidden="true" />

      {/* Subtle Glass Skip Button */}
      <button
        type="button"
        className="xmas-close-btn"
        onClick={(e) => {
          e.stopPropagation();
          clearAllTimers();
          setPhase('leaving');
          setTimeout(() => setPhase('gone'), 650);
        }}
        aria-label="ปิดหน้าคริสต์มาส"
      >
        ×
      </button>

      {/* 3D Perspective Diorama Stage (isolated from backdrop-filter so blur stays crisp!) */}
      <div className="xmas-3d-stage">
        {/* Layer 1: 3D Parallax Paper-Cut Merry Christmas Title & Welcome to WASHI Ribbon */}
        <div className="xmas-title-wrap">
          <img
            src="/xmas-title.png"
            alt="Welcome to WASHI – Merry Christmas!"
            className="xmas-title-img"
          />
        </div>

        {/* Sculpted 3D Embossed Cream-Gold Button — "เข้าสู่หน้าเว็บ" (No Emoji) */}
        {phase === 'gate' && (
          <button
            type="button"
            className="xmas-enter-gift-btn"
            onClick={(e) => {
              e.stopPropagation();
              startChristmasShow();
            }}
          >
            <span className="xmas-btn-sheen" aria-hidden="true" />
            <span className="xmas-btn-label">เข้าสู่หน้าเว็บ</span>
          </button>
        )}

        {/* Layer 2: Lively 3D Paper-Cut Santa Drives to Center -> Tosses Gifts -> Enters Site */}
        {(phase === 'playing' || phase === 'leaving') && (
          <div className={`xmas-santa-track is-${santaState}`} aria-hidden="true">
            <div className="xmas-santa-bob">
              <div className="xmas-santa-aura" />
              <img src="/xmas-santa.png" alt="" className="xmas-santa-img" />
            </div>
          </div>
        )}

        {/* Layer 3: Full-Width Living 3D Paper-Cut Winter Village with Aligned Lights & Chimney Smoke */}
        <div className="xmas-village-wrap" aria-hidden="true">
          <div className="xmas-village-stage">
            <img src="/xmas-village.png" alt="" className="xmas-village-img" />

            {/* Warm rising chimney smoke puffs from both cozy cottages */}
            <span className="xmas-chimney-smoke cs-left-1" />
            <span className="xmas-chimney-smoke cs-left-2" />
            <span className="xmas-chimney-smoke cs-right-1" />
            <span className="xmas-chimney-smoke cs-right-2" />

            {/* Pixel-aligned twinkling tree stars, ornaments, and warm cottage window glows */}
            {TREE_SPARKLES.map((s) => (
              <span
                key={s.id}
                className={`xmas-tree-glint${s.type ? ` is-${s.type}` : ''}`}
                style={{
                  left: s.left,
                  top: s.top,
                  width: `${s.size}px`,
                  height: `${s.size}px`,
                  '--glint-color': s.color,
                  animationDelay: s.delay,
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
