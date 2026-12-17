import React, { useEffect, useRef, useState } from 'react';
import { educationInfo } from '../data/portfolioData';

export default function Education() {
  const [flingState, setFlingState] = useState(null);
  const flingTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (flingTimerRef.current) clearTimeout(flingTimerRef.current);
    };
  }, []);

  const triggerCapFling = () => {
    if (flingState) return;
    const dir = Math.random() > 0.5 ? 1 : -1;
    const dx = dir * (190 + Math.round(Math.random() * 110));
    const dy = -(170 + Math.round(Math.random() * 80));
    const rot = dir * (520 + Math.round(Math.random() * 220));
    setFlingState({ dx, dy, rot });

    flingTimerRef.current = setTimeout(() => {
      setFlingState(null);
      flingTimerRef.current = null;
    }, 1050);
  };

  return (
    <section id="education">
      <div className="container">
        <div className="section-header" data-aos="fade-up">
          <span className="section-tag">Education</span>
          <h2 className="section-title">การศึกษา</h2>
          <div className="section-divider" />
        </div>

        <div className="edu-card is-assembled" data-aos="zoom-in">
          <button
            type="button"
            className={`edu-icon${flingState ? ' is-flung' : ''}`}
            style={
              flingState
                ? {
                    '--fling-x': `${flingState.dx}px`,
                    '--fling-y': `${flingState.dy}px`,
                    '--fling-rot': `${flingState.rot}deg`,
                  }
                : undefined
            }
            onMouseEnter={triggerCapFling}
            onClick={triggerCapFling}
            aria-label="หมวกรับปริญญา"
          >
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
          </button>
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
