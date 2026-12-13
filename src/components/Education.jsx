import React, { useEffect, useRef, useState } from 'react';
import { educationInfo } from '../data/portfolioData';

export default function Education() {
  const cardRef = useRef(null);
  const [isAssembled, setIsAssembled] = useState(false);

  useEffect(() => {
    const target = cardRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsAssembled(true);
        } else {
          setIsAssembled(false);
        }
      },
      { threshold: 0.35 },
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  const handleCardMove = (e) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const px = x / rect.width - 0.5;
    const py = y / rect.height - 0.5;
    const rotX = (-py * 10).toFixed(2);
    const rotY = (px * 10).toFixed(2);

    card.style.setProperty('--mx', `${x.toFixed(1)}px`);
    card.style.setProperty('--my', `${y.toFixed(1)}px`);
    card.style.transition =
      'transform 0.12s ease-out, background 0.35s ease, box-shadow 0.35s ease, border-color 0.35s ease';
    card.style.transform = `perspective(800px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-6px)`;
  };

  const handleCardLeave = (e) => {
    const card = e.currentTarget;
    card.style.transition =
      'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), background 0.35s ease, box-shadow 0.35s ease, border-color 0.35s ease';
    card.style.transform = '';
  };

  return (
    <section id="education">
      <div className="container">
        <div className="section-header" data-aos="fade-up">
          <span className="section-tag">Education</span>
          <h2 className="section-title">การศึกษา</h2>
          <div className="section-divider" />
        </div>

        <div
          ref={cardRef}
          className={`edu-card${isAssembled ? ' is-assembled' : ''}`}
          data-aos="zoom-in"
          onMouseMove={handleCardMove}
          onMouseLeave={handleCardLeave}
        >
          <div className="edu-icon" aria-hidden="true">
            <svg
              className="edu-cap-svg"
              viewBox="0 0 48 48"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Clean minimal monoline academic mortarboard */}
              <path
                className="edu-cap-part edu-cap-base"
                d="M12 24.5V31.5C12 34.4 17.4 36.8 24 36.8C30.6 36.8 36 34.4 36 31.5V24.5"
                stroke="#162a3a"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                className="edu-cap-part edu-cap-top"
                d="M24 12L6 20.5L24 29L42 20.5L24 12Z"
                fill="rgba(22, 42, 58, 0.06)"
                stroke="#162a3a"
                strokeWidth="2.1"
                strokeLinejoin="round"
              />
              <circle
                className="edu-cap-part edu-cap-button"
                cx="24"
                cy="20.5"
                r="1.9"
                fill="#df5870"
              />
              <g className="edu-cap-part edu-cap-tassel">
                <path
                  d="M24 20.5L37.5 24.5V33"
                  stroke="#df5870"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="37.5" cy="34.2" r="2.2" fill="#df5870" />
              </g>
            </svg>
          </div>
          <div className="edu-info">
            <div className="edu-header-row">
              <h3>{educationInfo.university}</h3>
              <span className="edu-period">{educationInfo.period}</span>
            </div>
            <p className="edu-major">{educationInfo.major}</p>
            <div className="edu-meta-row">
              <span className="edu-badge">{educationInfo.gpa}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
