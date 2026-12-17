import React, { useEffect, useRef, useState } from 'react';
import { aboutStats } from '../data/portfolioData';

function AnimatedCounter({ count, isFloat }) {
  const [display, setDisplay] = useState(isFloat ? '0.00' : '0');
  const elRef = useRef(null);

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const duration = 1800;
            const start = performance.now();

            const tick = (now) => {
              const elapsed = now - start;
              const progress = Math.min(elapsed / duration, 1);
              const eased = 1 - Math.pow(1 - progress, 3);
              const value = count * eased;
              setDisplay(isFloat ? value.toFixed(2) : String(Math.round(value)));
              if (progress < 1) {
                requestAnimationFrame(tick);
              }
            };

            requestAnimationFrame(tick);
            observer.unobserve(el);
          }
        });
      },
      { threshold: 0.5 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [count, isFloat]);

  return (
    <div ref={elRef} className="stat-number">
      {display}
    </div>
  );
}

const statIcons = [
  'fa-solid fa-graduation-cap',
  'fa-solid fa-star',
  'fa-solid fa-laptop-code',
];

export default function About() {
  const cardRefs = useRef([]);
  const hoveredRef = useRef(-1);

  /* ---------- Smooth organic water-floating physics (drift ~3s -> rest ~3s, new path each cycle) ---------- */
  useEffect(() => {
    const cards = aboutStats.map(() => ({
      x: 0,
      y: 0,
      rot: 0,
      vx: 0,
      vy: 0,
      vRot: 0,
      tx: 0,
      ty: 0,
      tRot: 0,
      phaseX: Math.random() * Math.PI * 2,
      phaseY: Math.random() * Math.PI * 2,
    }));

    const pickNewTargets = () => {
      const wide = window.innerWidth >= 1024 ? 1 : 0.3;
      const flipY = Math.random() > 0.5 ? 1 : -1;

      // Always drift outward apart like rafts separating on water, with fresh random arcs each cycle
      // Card 0 (Left): drifts outward left + soft vertical arc
      cards[0].tx = -(85 + Math.random() * 90) * wide;
      cards[0].ty = flipY * (26 + Math.random() * 34);
      cards[0].tRot = -(3.2 + Math.random() * 4.2);

      // Card 1 (Center): drifts opposite vertically so all 3 separate cleanly into open water
      cards[1].tx = (Math.random() * 2 - 1) * 34 * wide;
      cards[1].ty = -flipY * (38 + Math.random() * 30);
      cards[1].tRot = (Math.random() * 2 - 1) * 4.5;

      // Card 2 (Right): drifts outward right + varied vertical arc
      cards[2].tx = (85 + Math.random() * 90) * wide;
      cards[2].ty = (Math.random() > 0.35 ? flipY : -flipY) * (24 + Math.random() * 36);
      cards[2].tRot = 3.2 + Math.random() * 4.2;
    };

    const DRIFT_MS = 3200;
    const REST_MS = 3000;
    const CYCLE_MS = DRIFT_MS + REST_MS;
    let lastCycleIndex = -1;
    const startTime = performance.now();
    let animId;

    const tick = (now) => {
      const elapsed = now - startTime;
      const cycleIndex = Math.floor(elapsed / CYCLE_MS);
      const inCycle = elapsed % CYCLE_MS;
      const isDrifting = inCycle < DRIFT_MS;

      if (cycleIndex !== lastCycleIndex) {
        lastCycleIndex = cycleIndex;
        pickNewTargets();
      }

      const t = elapsed * 0.001;

      cards.forEach((c, idx) => {
        const el = cardRefs.current[idx];
        if (!el || hoveredRef.current === idx) return;

        // Multi-frequency water swell so the cards curve and bob naturally instead of moving in straight lines
        const swellAmp = isDrifting ? 1 : 0.16;
        const waveX = (Math.sin(t * 1.1 + c.phaseX) * 10 + Math.cos(t * 0.65 + c.phaseY) * 6) * swellAmp;
        const waveY = (Math.cos(t * 1.35 + c.phaseY) * 9 + Math.sin(t * 0.8 + c.phaseX) * 5) * swellAmp;
        const waveRot = Math.sin(t * 0.9 + c.phaseX) * 1.6 * swellAmp;

        const goalX = (isDrifting ? c.tx : 0) + waveX;
        const goalY = (isDrifting ? c.ty : 0) + waveY;
        const goalRot = (isDrifting ? c.tRot : 0) + waveRot;

        // Silky viscous water inertia: glides outward smoothly and settles back softly
        const k = isDrifting ? 0.0044 : 0.0095;
        const drag = 0.945;

        c.vx = (c.vx + (goalX - c.x) * k) * drag;
        c.vy = (c.vy + (goalY - c.y) * k) * drag;
        c.vRot = (c.vRot + (goalRot - c.rot) * (k * 1.15)) * drag;

        c.x += c.vx;
        c.y += c.vy;
        c.rot += c.vRot;

        // Subtle buoyant scale breathing as it rises/dips on water swells
        const bobScale = 1 + Math.sin(t * 1.4 + c.phaseY) * (isDrifting ? 0.012 : 0.002);

        el.style.transform = `translate3d(${c.x.toFixed(2)}px, ${c.y.toFixed(2)}px, 0) rotate(${c.rot.toFixed(2)}deg) scale(${bobScale.toFixed(4)})`;
      });

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, []);

  const handleCardMove = (idx) => (e) => {
    hoveredRef.current = idx;
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const px = x / rect.width - 0.5;
    const py = y / rect.height - 0.5;
    const rotX = (-py * 12).toFixed(2);
    const rotY = (px * 12).toFixed(2);

    card.style.setProperty('--mx', `${x.toFixed(1)}px`);
    card.style.setProperty('--my', `${y.toFixed(1)}px`);
    card.style.transition =
      'transform 0.14s ease-out, background 0.35s ease, box-shadow 0.35s ease, border-color 0.35s ease';
    card.style.transform = `perspective(700px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-8px)`;
  };

  const handleCardLeave = (e) => {
    hoveredRef.current = -1;
    const card = e.currentTarget;
    card.style.transition =
      'background 0.35s ease, box-shadow 0.35s ease, border-color 0.35s ease';
  };

  const scrollToProjects = () => {
    const el = document.getElementById('projects');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section id="about">
      <div className="container">
        <div className="section-header" data-aos="fade-up">
          <span className="section-tag">About Me</span>
          <h2 className="section-title">เกี่ยวกับฉัน</h2>
          <div className="section-divider" />
        </div>

        <div className="stats-grid">
          {aboutStats.map((stat, idx) => {
            const isProjectsCard = idx === 2;
            return (
              <div
                key={stat.label}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                className={`stat-card${isProjectsCard ? ' is-clickable' : ''}`}
                data-aos="fade-up"
                data-aos-delay={stat.delay}
                onMouseMove={handleCardMove(idx)}
                onMouseLeave={handleCardLeave}
                onClick={isProjectsCard ? scrollToProjects : undefined}
                onKeyDown={
                  isProjectsCard
                    ? (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          scrollToProjects();
                        }
                      }
                    : undefined
                }
                role={isProjectsCard ? 'button' : undefined}
                tabIndex={isProjectsCard ? 0 : undefined}
                title={isProjectsCard ? 'คลิกเพื่อไปที่ผลงานโปรเจกต์' : undefined}
              >
                <div className={`stat-icon stat-icon-${idx}`}>
                  <i className={statIcons[idx % statIcons.length]} />
                </div>
                <AnimatedCounter count={stat.count} isFloat={stat.isFloat} />
                <div className="stat-label">{stat.label}</div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
