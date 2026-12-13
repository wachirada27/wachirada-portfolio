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
  const handleCardMove = (e) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const px = x / rect.width - 0.5;
    const py = y / rect.height - 0.5;
    const rotX = (-py * 14).toFixed(2);
    const rotY = (px * 14).toFixed(2);

    card.style.setProperty('--mx', `${x.toFixed(1)}px`);
    card.style.setProperty('--my', `${y.toFixed(1)}px`);
    card.style.transition = 'transform 0.12s ease-out, background 0.35s ease, box-shadow 0.35s ease, border-color 0.35s ease';
    card.style.transform = `perspective(700px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-8px)`;
  };

  const handleCardLeave = (e) => {
    const card = e.currentTarget;
    card.style.transition = 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), background 0.35s ease, box-shadow 0.35s ease, border-color 0.35s ease';
    card.style.transform = '';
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
          {aboutStats.map((stat, idx) => (
            <div
              key={stat.label}
              className="stat-card"
              data-aos="fade-up"
              data-aos-delay={stat.delay}
              onMouseMove={handleCardMove}
              onMouseLeave={handleCardLeave}
            >
              <div className={`stat-icon stat-icon-${idx}`}>
                <i className={statIcons[idx % statIcons.length]} />
              </div>
              <AnimatedCounter count={stat.count} isFloat={stat.isFloat} />
              <div className="stat-label">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
