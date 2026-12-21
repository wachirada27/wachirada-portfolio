import React, { useEffect, useRef, useState } from 'react';
import { personalInfo } from '../data/portfolioData';

export default function Hero() {
  const [roleText, setRoleText] = useState(personalInfo.roles[0]);
  const floatRef = useRef(null);

  useEffect(() => {
    let roleIdx = 0;
    let charIdx = 0;
    let deleting = false;
    let timerId;

    const typewrite = () => {
      const current = personalInfo.roles[roleIdx];
      if (!deleting) {
        setRoleText(current.slice(0, charIdx + 1));
        charIdx++;
        if (charIdx === current.length) {
          deleting = true;
          timerId = setTimeout(typewrite, 1800);
          return;
        }
      } else {
        setRoleText(current.slice(0, charIdx - 1));
        charIdx--;
        if (charIdx === 0) {
          deleting = false;
          roleIdx = (roleIdx + 1) % personalInfo.roles.length;
        }
      }
      timerId = setTimeout(typewrite, deleting ? 55 : 90);
    };

    timerId = setTimeout(typewrite, 800);
    return () => clearTimeout(timerId);
  }, []);

  /* ---------- Buoyant water-push physics for the floating swim ring ---------- */
  useEffect(() => {
    const el = floatRef.current;
    if (!el) return undefined;

    let ox = 0;
    let oy = 0;
    let vx = 0;
    let vy = 0;
    let rot = 0;
    let vRot = 0;
    const mouse = { x: -9999, y: -9999, active: false };

    const onMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    };
    const onLeave = () => {
      mouse.active = false;
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    let animId;
    const step = () => {
      const rect = el.getBoundingClientRect();
      const heroSection = el.closest('section');
      const heroRect = heroSection ? heroSection.getBoundingClientRect() : null;
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      const baseX = cx - ox;
      const baseY = cy - oy;

      // Only push when user is viewing the Hero section (not scrolled down to About)
      const isHeroInView = !heroRect || heroRect.bottom > window.innerHeight * 0.45;

      let beingPushed = false;
      if (mouse.active && isHeroInView) {
        const dx = cx - mouse.x;
        const dy = cy - mouse.y;
        const dist = Math.hypot(dx, dy);
        const pushRadius = 270;
        if (dist < pushRadius && dist > 1) {
          beingPushed = true;
          const strength = Math.pow(1 - dist / pushRadius, 1.25);
          const push = strength * 4.4;
          vx += (dx / dist) * push;
          vy += (dy / dist) * push;
          vRot += (dx / dist) * strength * 0.85;
        }
      }

      // Return gently when left alone, and return cleanly to home when scrolled away
      const spring = beingPushed ? 0.0012 : isHeroInView ? 0.0055 : 0.04;
      vx += -ox * spring;
      vy += -oy * spring;
      vRot += -rot * 0.025;

      vx *= 0.93;
      vy *= 0.93;
      vRot *= 0.9;

      ox += vx;
      oy += vy;
      rot += vRot;

      // Keep inside Hero section bounds so it NEVER drops down into About Me when scrolling
      const padX = 175;
      const targetX = baseX + ox;
      if (targetX < padX) {
        ox = padX - baseX;
        vx = Math.abs(vx) * 0.45;
      } else if (targetX > window.innerWidth - padX) {
        ox = window.innerWidth - padX - baseX;
        vx = -Math.abs(vx) * 0.45;
      }

      if (heroRect) {
        const halfH = rect.height * 0.5;
        const minCenterY = heroRect.top + halfH + 16;
        const maxCenterY = heroRect.bottom - halfH - 24;
        const targetY = baseY + oy;
        if (targetY < minCenterY) {
          oy = minCenterY - baseY;
          vy = Math.abs(vy) * 0.4;
        } else if (targetY > maxCenterY) {
          oy = maxCenterY - baseY;
          vy = -Math.abs(vy) * 0.4;
        }
      }

      const maxOffset = 260;
      const len = Math.hypot(ox, oy);
      if (len > maxOffset) {
        ox = (ox / len) * maxOffset;
        oy = (oy / len) * maxOffset;
      }

      el.style.transform = `translate3d(${ox.toFixed(2)}px, ${oy.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg)`;
      animId = requestAnimationFrame(step);
    };

    animId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  const handleImageClick = (e) => {
    const count = 5;
    for (let i = 0; i < count; i++) {
      const el = document.createElement('span');
      el.classList.add('flower-particle');
      el.textContent = 'Hello';
      el.style.color = '#e8a0b4';
      el.style.fontWeight = '700';
      el.style.textShadow = '0 0 8px rgba(232,160,180,0.6)';

      const angle = (360 / count) * i + (Math.random() * 20 - 10);
      const rad = (angle * Math.PI) / 180;
      const dist1 = 80 + Math.random() * 60;
      const dist2 = 130 + Math.random() * 80;

      el.style.setProperty('--tx', `${Math.cos(rad) * dist1}px`);
      el.style.setProperty('--ty', `${Math.sin(rad) * dist1}px`);
      el.style.setProperty('--tx2', `${Math.cos(rad) * dist2}px`);
      el.style.setProperty('--ty2', `${Math.sin(rad) * dist2 + 40}px`);
      el.style.setProperty('--rot', `${(Math.random() - 0.5) * 180}deg`);
      el.style.setProperty('--rot2', `${(Math.random() - 0.5) * 360}deg`);
      el.style.left = `${e.clientX - 12}px`;
      el.style.top = `${e.clientY - 12}px`;
      el.style.fontSize = `${1.1 + Math.random() * 0.8}rem`;

      document.body.appendChild(el);
      el.addEventListener('animationend', () => el.remove());
    }
  };

  const handleContactScroll = (e) => {
    const target = document.querySelector('#contact');
    if (target) {
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 72;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  return (
    <section id="hero">
      <div className="container">
        <div className="hero-grid">
          <div className="hero-text">
            <div className="hero-greeting">
              <span className="hero-greeting-dot" />
              สวัสดี, ยินดีที่ได้รู้จัก!
            </div>

            <h1 className="hero-name">
              {personalInfo.fullName}
              <br />
              <span className="highlight">{personalInfo.nameTh}</span>
            </h1>

            <p className="hero-role">{roleText}</p>
            <p className="hero-bio">{personalInfo.bio}</p>

            <div className="hero-buttons">
              <a
                href={personalInfo.resumePath}
                target="_blank"
                rel="noreferrer"
                className="btn-primary"
              >
                <i className="fa-solid fa-file-arrow-down" /> Download Resume
              </a>
              <a
                href="#contact"
                className="btn-secondary"
                onClick={handleContactScroll}
              >
                <i className="fa-solid fa-paper-plane" /> ติดต่อฉัน
              </a>
            </div>

            <div className="hero-socials">
              <a
                href={`mailto:${personalInfo.email}`}
                className="social-link"
                title="Email"
              >
                <i className="fa-solid fa-envelope" />
              </a>
              <a
                href={personalInfo.linkedin}
                target="_blank"
                rel="noreferrer"
                className="social-link"
                title="LinkedIn"
              >
                <i className="fa-brands fa-linkedin-in" />
              </a>
              <a
                href={personalInfo.github}
                target="_blank"
                rel="noreferrer"
                className="social-link"
                title="GitHub"
              >
                <i className="fa-brands fa-github" />
              </a>
            </div>
          </div>

          <div className="hero-image">
            <div ref={floatRef} style={{ willChange: 'transform' }}>
              <div className="hero-img-wrapper">
                <div className="hero-img-ring" />
                <div className="hero-img-ring-2" />

                {/* Lifebuoy grab-rope loops, knotted tie-ins & top strap */}
                <svg
                  className="hero-buoy-rope"
                  viewBox="0 0 500 500"
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    inset: '-95px',
                    width: 'calc(100% + 190px)',
                    height: 'calc(100% + 190px)',
                    pointerEvents: 'none',
                    zIndex: 3,
                    overflow: 'visible',
                  }}
                >
                  <defs>
                    <filter id="ropeShadow" x="-15%" y="-15%" width="130%" height="130%">
                      <feDropShadow dx="2" dy="5" stdDeviation="3.5" floodColor="#0e6076" floodOpacity="0.26" />
                    </filter>
                    <filter id="waterBlur" x="-15%" y="-15%" width="130%" height="130%">
                      <feGaussianBlur stdDeviation="0.9" />
                    </filter>
                  </defs>

                  {/* 1. Submerged sections of the rope dipping underneath the turquoise water */}
                  <g fill="none" strokeLinecap="round" strokeLinejoin="round" filter="url(#waterBlur)" opacity="0.72">
                    {/* Bottom sagging arc submerged in water */}
                    <path
                      d="M 118 378 C 166 426, 226 446, 286 442"
                      stroke="#5fa8b8"
                      strokeWidth="7.5"
                    />
                    <path
                      d="M 118 378 C 166 426, 226 446, 286 442"
                      stroke="#bfe6ec"
                      strokeWidth="4.4"
                    />
                    <path
                      d="M 118 378 C 166 426, 226 446, 286 442"
                      stroke="rgba(42, 128, 146, 0.45)"
                      strokeWidth="5"
                      strokeDasharray="2 5.5"
                    />

                    {/* Lower-right sagging slack submerged in water */}
                    <path
                      d="M 416 356 C 446 338, 456 322, 438 296"
                      stroke="#5fa8b8"
                      strokeWidth="7.2"
                    />
                    <path
                      d="M 416 356 C 446 338, 456 322, 438 296"
                      stroke="#bfe6ec"
                      strokeWidth="4.2"
                    />

                    {/* Left outer slack bend dipping into water */}
                    <path
                      d="M 88 154 C 60 160, 54 172, 70 198"
                      stroke="#5fa8b8"
                      strokeWidth="7.2"
                    />
                    <path
                      d="M 88 154 C 60 160, 54 172, 70 198"
                      stroke="#bfe6ec"
                      strokeWidth="4.2"
                    />
                  </g>

                  {/* Delicate white water-surface meniscus rings where the rope enters/exits the water */}
                  <g fill="none" stroke="rgba(255, 255, 255, 0.82)" strokeWidth="1.4">
                    {[
                      [118, 378, 12, 5, 38],
                      [286, 442, 13, 5, -10],
                      [416, 356, 11, 4.5, -35],
                      [438, 296, 11, 4.5, -75],
                      [88, 154, 10, 4, -45],
                      [70, 198, 10, 4, 72],
                    ].map(([mx, my, rx, ry, rot], i) => (
                      <ellipse
                        key={i}
                        cx={mx}
                        cy={my}
                        rx={rx}
                        ry={ry}
                        transform={`rotate(${rot}, ${mx}, ${my})`}
                      />
                    ))}
                  </g>

                  {/* 2. Dry above-water braided rope segments */}
                  <g filter="url(#ropeShadow)" fill="none" strokeLinecap="round" strokeLinejoin="round">
                    {/* Top-right -> Top -> Top-left -> Left-upper dry arc */}
                    <path
                      d="M 88 154 C 118 118, 138 66, 182 70 C 204 54, 232 46, 268 48 C 344 52, 414 114, 434 176 C 448 218, 448 260, 438 296 M 416 356 C 402 396, 378 422, 326 436 C 312 440, 299 442, 286 442 M 118 378 C 98 358, 82 334, 72 308 C 56 276, 58 234, 70 198"
                      stroke="#cbc2b6"
                      strokeWidth="6.5"
                    />
                    <path
                      d="M 88 154 C 118 118, 138 66, 182 70 C 204 54, 232 46, 268 48 C 344 52, 414 114, 434 176 C 448 218, 448 260, 438 296 M 416 356 C 402 396, 378 422, 326 436 C 312 440, 299 442, 286 442 M 118 378 C 98 358, 82 334, 72 308 C 56 276, 58 234, 70 198"
                      stroke="#f8f4ee"
                      strokeWidth="4.2"
                    />
                    {/* Fine braided diagonal twist texture */}
                    <path
                      d="M 88 154 C 118 118, 138 66, 182 70 C 204 54, 232 46, 268 48 C 344 52, 414 114, 434 176 C 448 218, 448 260, 438 296 M 416 356 C 402 396, 378 422, 326 436 C 312 440, 299 442, 286 442 M 118 378 C 98 358, 82 334, 72 308 C 56 276, 58 234, 70 198"
                      stroke="rgba(130, 115, 102, 0.36)"
                      strokeWidth="5.2"
                      strokeDasharray="1.8 5.2"
                    />

                    {/* 4 recessed rope tie-in V-loops tucked neatly into the swim ring (like photo) */}
                    {[
                      { nx: 189, ny: 84, ox: 182, oy: 70, rot: -112 },
                      { nx: 416, ny: 186, ox: 434, oy: 176, rot: -20 },
                      { nx: 318, ny: 414, ox: 326, oy: 436, rot: 70 },
                      { nx: 92, ny: 312, ox: 72, oy: 308, rot: 162 },
                    ].map((pt, idx) => (
                      <g key={idx}>
                        {/* Small recessed oval notch on buoy rim */}
                        <ellipse
                          cx={pt.nx}
                          cy={pt.ny}
                          rx="6"
                          ry="10"
                          transform={`rotate(${pt.rot}, ${pt.nx}, ${pt.ny})`}
                          fill="rgba(145, 52, 70, 0.24)"
                        />
                        {/* Rope loop dipping cleanly into the notch */}
                        <line x1={pt.ox} y1={pt.oy} x2={pt.nx} y2={pt.ny} stroke="#c8bfb3" strokeWidth="6.2" />
                        <line x1={pt.ox} y1={pt.oy} x2={pt.nx} y2={pt.ny} stroke="#f8f4ee" strokeWidth="3.8" />
                        <circle cx={pt.nx} cy={pt.ny} r="3.4" fill="#e5ddd3" stroke="#b9afa3" strokeWidth="1" />
                      </g>
                    ))}
                  </g>
                </svg>

                <div className="hero-img-circle" onClick={handleImageClick}>
                  <img src={personalInfo.imgPath} alt={personalInfo.fullName} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
