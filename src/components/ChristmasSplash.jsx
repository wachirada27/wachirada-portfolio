import React, { useEffect, useRef, useState } from 'react';

/* Synthesize joyful sleigh bells + warm jolly "Ho Ho Ho!" voice */
function playSantaHoHoHo() {
  try {
    // 1. Deep jolly Santa voice ("Ho! Ho! Ho!")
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

    // 2. Warm jolly "Ho - Ho - Ho" formant laugh + sparkling sleigh bells
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;

    // 3 jolly "Ho - Ho - Ho!" bass vocal bounces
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

    // Jingle Bells sparkle motif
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
      gain.gain.linearRampToValueAtTime(0.08, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.35);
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
  const snowCanvasRef = useRef(null);
  const giftBurstTriggeredRef = useRef(false);
  const timersRef = useRef([]);

  const clearAllTimers = () => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  };

  const startChristmasShow = () => {
    clearAllTimers();
    setPhase('playing');
    setSantaState('entering');

    // 1. Guaranteed Santa voice ("Ho! Ho! Ho!") + Jingle Bells on click!
    playSantaHoHoHo();

    // 2. Santa reaches center (~2.1s) -> parks & tosses 3D gift boxes!
    const parkTimer = setTimeout(() => {
      setSantaState('parked');
      giftBurstTriggeredRef.current = true;
      playGiftTossChime();
    }, 2100);

    // 3. Smoothly fade into normal portfolio right after gift toss (~3.6s)
    const leaveTimer = setTimeout(() => {
      setPhase('leaving');
    }, 3600);

    const hideTimer = setTimeout(() => {
      setPhase('gone');
    }, 4250);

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

  // 60fps Volumetric Snowfall + Live Tossed 3D Gift Boxes + Golden Confetti Sparkles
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

    // 1. Multi-layer snowfall
    const flakes = Array.from({ length: 175 }, () => {
      const depth = Math.random();
      const isGold = Math.random() > 0.84;
      return {
        x: Math.random() * W,
        y: Math.random() * H,
        r: 1.2 + depth * 4.4,
        vy: 0.65 + depth * 2.1,
        vx: 0.25 + depth * 0.72,
        swayAmp: 0.35 + depth * 0.95,
        swayFreq: 0.009 + Math.random() * 0.015,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.38 + depth * 0.56,
        isGold,
        bokeh: depth > 0.66,
      };
    });

    // 2. Tossed Gift Boxes + Sparkling Confetti (spawned when Santa reaches center!)
    const tossedGifts = [];
    const sparkles = [];
    let giftsSpawned = false;

    const GIFT_PALETTES = [
      { body: '#e11d48', side: '#9f1239', ribbon: '#fef08a' },
      { body: '#38bdf8', side: '#0369a1', ribbon: '#ffffff' },
      { body: '#f59e0b', side: '#b45309', ribbon: '#e11d48' },
      { body: '#10b981', side: '#065f46', ribbon: '#fef08a' },
      { body: '#f472b6', side: '#be185d', ribbon: '#ffffff' },
      { body: '#fb7185', side: '#be123c', ribbon: '#fef08a' },
    ];

    const spawnTossedGifts = () => {
      const originX = W * 0.5;
      const originY = H * 0.48;

      // 7 adorable 3D gift boxes tossed upward & outward from Santa's sleigh!
      for (let i = 0; i < 7; i++) {
        const pal = GIFT_PALETTES[i % GIFT_PALETTES.length];
        const spread = (i - 3) * 1.45 + (Math.random() - 0.5) * 0.8;
        tossedGifts.push({
          x: originX + (Math.random() - 0.5) * 34,
          y: originY + (Math.random() - 0.5) * 16,
          vx: spread * 1.65,
          vy: -(4.2 + Math.random() * 3.6),
          gravity: 0.16 + Math.random() * 0.04,
          size: 24 + Math.random() * 14,
          rot: (Math.random() - 0.5) * 0.5,
          vRot: (Math.random() - 0.5) * 0.11,
          scale: 0.25,
          pal,
          bounced: false,
        });
      }

      // 42 golden & pastel burst sparkles around the toss!
      for (let j = 0; j < 42; j++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.6 + Math.random() * 5.2;
        sparkles.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.5,
          size: 3 + Math.random() * 6,
          life: 1,
          decay: 0.014 + Math.random() * 0.015,
          color: ['#fbbf24', '#f43f5e', '#38bdf8', '#34d399', '#fef08a'][j % 5],
        });
      }
    };

    const drawGiftBox = (g) => {
      const s = g.size * g.scale;
      const d = s * 0.28;
      ctx.save();
      ctx.translate(g.x, g.y);
      ctx.rotate(g.rot);

      // Soft drop shadow
      ctx.shadowColor = 'rgba(15, 41, 66, 0.22)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 5;

      // Front face
      ctx.fillStyle = g.pal.body;
      ctx.beginPath();
      ctx.roundRect(-s / 2, -s / 2, s, s * 0.88, 4);
      ctx.fill();

      ctx.shadowColor = 'transparent';

      // 3D right side bevel
      ctx.fillStyle = g.pal.side;
      ctx.beginPath();
      ctx.moveTo(s / 2, -s / 2 + 2);
      ctx.lineTo(s / 2 + d, -s / 2 - d * 0.55);
      ctx.lineTo(s / 2 + d, s * 0.38 - d * 0.55);
      ctx.lineTo(s / 2, s * 0.38);
      ctx.closePath();
      ctx.fill();

      // 3D top lid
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

      // Ribbons
      ctx.fillStyle = g.pal.ribbon;
      ctx.fillRect(-s * 0.09, -s / 2, s * 0.18, s * 0.88);
      ctx.fillRect(-s / 2, -s * 0.14, s, s * 0.17);

      // Cute bow on top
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

    const render = () => {
      t += 1;
      ctx.clearRect(0, 0, W, H);

      if (giftBurstTriggeredRef.current && !giftsSpawned) {
        giftsSpawned = true;
        spawnTossedGifts();
      }

      // Draw Snowfall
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
          ctx.fillStyle = `rgba(224, 242, 254, ${f.alpha})`;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Update & draw sparkle confetti burst
      for (let i = sparkles.length - 1; i >= 0; i--) {
        const sp = sparkles[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vy += 0.06;
        sp.vx *= 0.985;
        sp.life -= sp.decay;
        if (sp.life <= 0) {
          sparkles.splice(i, 1);
          continue;
        }
        drawFourPointStar(sp.x, sp.y, sp.size * sp.life, sp.color, sp.life);
      }

      // Update & draw tossed 3D gift boxes (with soft bounce on snow!)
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
      onClick={handleBackdropClick}
    >
      {/* 60fps Volumetric Snowfall + Tossed 3D Gift Boxes + Confetti */}
      <canvas ref={snowCanvasRef} className="xmas-snow-canvas" aria-hidden="true" />

      {/* Subtle Skip Button */}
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

      {/* Layer 1: 3D Paper-Cut Merry Christmas Title & Welcome to WASHI Ribbon */}
      <div className="xmas-title-wrap">
        <img
          src="/xmas-title.png"
          alt="Welcome to WASHI – Merry Christmas!"
          className="xmas-title-img"
        />
      </div>

      {/* Tap-to-Open Gift Button (Guarantees 100% Santa Audio on all browsers) */}
      {phase === 'gate' && (
        <button
          type="button"
          className="xmas-enter-gift-btn"
          onClick={(e) => {
            e.stopPropagation();
            startChristmasShow();
          }}
        >
          <span className="xmas-gift-bounce">🎁</span>
          <span>เปิดการ์ดคริสต์มาส</span>
        </button>
      )}

      {/* Layer 2: 3D Paper-Cut Santa Drives to Center -> Tosses Gifts -> Enters Site */}
      {(phase === 'playing' || phase === 'leaving') && (
        <div className={`xmas-santa-track is-${santaState}`} aria-hidden="true">
          <div className="xmas-santa-bob">
            <img src="/xmas-santa.png" alt="" className="xmas-santa-img" />
          </div>
        </div>
      )}

      {/* Layer 3: Full-Width 3D Paper-Cut Winter Village */}
      <div className="xmas-village-wrap" aria-hidden="true">
        <img src="/xmas-village.png" alt="" className="xmas-village-img" />
      </div>
    </div>
  );
}
