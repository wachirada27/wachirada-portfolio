import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FolderKanban,
  IceCreamCone,
  Images,
  MapPin,
  ShoppingBag,
  Truck,
  X,
} from 'lucide-react';
import { projects } from '../data/portfolioData';

const BOOK_BUBBLES = [
  { id: 1, size: 28, x: -16, dur: 2.6, delay: 0, track: 'A' },
  { id: 2, size: 16, x: 18, dur: 2.1, delay: 0.18, track: 'B' },
  { id: 3, size: 22, x: -4, dur: 2.8, delay: 0.36, track: 'C' },
  { id: 4, size: 12, x: 26, dur: 1.9, delay: 0.52, track: 'D' },
  { id: 5, size: 32, x: -24, dur: 3.1, delay: 0.7, track: 'B' },
  { id: 6, size: 14, x: 8, dur: 2.0, delay: 0.88, track: 'A' },
  { id: 7, size: 24, x: 20, dur: 2.7, delay: 1.04, track: 'C' },
  { id: 8, size: 18, x: -12, dur: 2.3, delay: 1.22, track: 'D' },
  { id: 9, size: 10, x: 4, dur: 1.8, delay: 1.38, track: 'B' },
  { id: 10, size: 26, x: -28, dur: 2.9, delay: 1.56, track: 'A' },
  { id: 11, size: 15, x: 14, dur: 2.2, delay: 1.72, track: 'C' },
  { id: 12, size: 20, x: -6, dur: 2.5, delay: 1.9, track: 'D' },
  { id: 13, size: 30, x: 22, dur: 3.0, delay: 2.06, track: 'A' },
  { id: 14, size: 13, x: -20, dur: 1.95, delay: 2.24, track: 'B' },
  { id: 15, size: 23, x: 10, dur: 2.65, delay: 2.4, track: 'C' },
  { id: 16, size: 11, x: -8, dur: 1.85, delay: 2.58, track: 'D' },
  { id: 17, size: 27, x: 2, dur: 2.85, delay: 2.74, track: 'A' },
  { id: 18, size: 17, x: -22, dur: 2.25, delay: 2.92, track: 'C' },
];

const iconMap = {
  Truck,
  MapPin,
  ShoppingBag,
  IceCreamCone,
};

function ThesisBookCard({
  pdfUrl,
  bookTilt,
  onMouseMove,
  onMouseLeave,
  onHoverChange,
}) {
  return (
    <a
      href={pdfUrl}
      target="_blank"
      rel="noreferrer"
      className="thesis-book-link"
      onMouseEnter={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        onHoverChange?.(true, {
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height * 0.38,
        });
      }}
      onMouseMove={onMouseMove}
      onMouseLeave={() => {
        onHoverChange?.(false);
        onMouseLeave?.();
      }}
      style={{
        '--tilt-x': `${bookTilt.x}deg`,
        '--tilt-y': `${bookTilt.y}deg`,
      }}
    >
      <div className="thesis-book-stage" aria-hidden="true">
        {/* Closed 3D Wave Hardcover Book (Idle) */}
        <div className="thesis-book">
          <div className="thesis-book-ribbon" />
          <div className="thesis-book-pages" />
          <div className="thesis-book-spine">
            <span className="spine-band top" />
            <span className="spine-band mid" />
            <span className="spine-band bot" />
          </div>
          <div className="thesis-book-cover">
            <div className="thesis-book-shine" />
            <div className="thesis-book-border">
              <div className="thesis-book-crest">
                <BookOpen size={16} strokeWidth={2} />
              </div>
              <span className="thesis-book-label">ปริญญานิพนธ์</span>
            </div>
          </div>
        </div>

        {/* Realistic 2-Page Flipbook Spread (On Hover) */}
        <div className="thesis-flipbook">
          <div className="fb-cover-back" />

          {/* Page 01: Left Base – System Overview Screen */}
          <div className="fb-page fb-base-left">
            <span className="fb-head">SYSTEM</span>
            <div className="fb-hero-card">
              <svg className="fb-hero-svg" viewBox="0 0 64 38" fill="none">
                <rect x="4" y="10" width="34" height="19" rx="3.5" fill="#0284c7" />
                <path d="M38 15H50L56 22V29H38V15Z" fill="#38bdf8" />
                <rect x="41" y="17.5" width="9" height="5" rx="1.5" fill="#e0f2fe" />
                <circle cx="15" cy="30" r="4.5" fill="#0e2130" stroke="#ffffff" strokeWidth="1.5" />
                <circle cx="47" cy="30" r="4.5" fill="#0e2130" stroke="#ffffff" strokeWidth="1.5" />
                <path d="M12 19H30" stroke="#bae6fd" strokeWidth="2" strokeLinecap="round" />
                <path d="M12 23H24" stroke="#7dd3fc" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>
            <strong className="fb-title">Driver Monitor</strong>
            <div className="fb-pill-row">
              <span className="fb-pill sky">GPS</span>
              <span className="fb-pill rose">FaceID</span>
            </div>
            <span className="fb-num">01</span>
          </div>

          {/* Page 06: Right Base – Open Full PDF CTA */}
          <div className="fb-page fb-base-right">
            <span className="fb-head">THESIS</span>
            <div className="fb-pdf-card">
              <svg className="fb-pdf-svg" viewBox="0 0 40 44" fill="none">
                <path d="M7 4H25L34 13V40H7V4Z" fill="#ffffff" stroke="#0284c7" strokeWidth="2.2" strokeLinejoin="round" />
                <path d="M25 4V13H34" stroke="#0284c7" strokeWidth="2.2" strokeLinejoin="round" />
                <rect x="12" y="21" width="17" height="3" rx="1.5" fill="#bae6fd" />
                <rect x="12" y="27" width="13" height="3" rx="1.5" fill="#bae6fd" />
                <rect x="12" y="33" width="9" height="3" rx="1.5" fill="#f472b6" />
              </svg>
            </div>
            <div className="fb-badge-mini">OPEN PDF</div>
            <span className="fb-num">06</span>
          </div>

          {/* Double-Sided Flipping Sheet 2 (under Sheet 1) */}
          <div className="fb-sheet fb-s2">
            {/* Page 04: Driving Time Gauge Dashboard */}
            <div className="fb-face fb-front">
              <span className="fb-head">TIMER</span>
              <div className="fb-gauge-wrap">
                <svg className="fb-gauge-svg" viewBox="0 0 56 56" fill="none">
                  <circle cx="28" cy="28" r="21" stroke="#e2edf5" strokeWidth="5.5" />
                  <circle
                    cx="28"
                    cy="28"
                    r="21"
                    stroke="url(#fbGaugeGrad)"
                    strokeWidth="5.5"
                    strokeLinecap="round"
                    strokeDasharray="106 132"
                    transform="rotate(-90 28 28)"
                  />
                  <defs>
                    <linearGradient id="fbGaugeGrad" x1="6" y1="6" x2="50" y2="50" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#0ea5e9" />
                      <stop offset="1" stopColor="#f43f5e" />
                    </linearGradient>
                  </defs>
                  <text x="28" y="31" textAnchor="middle" fill="#0e2130" fontSize="11" fontWeight="800">
                    7.5h
                  </text>
                </svg>
              </div>
              <div className="fb-bar-track">
                <span className="fb-bar-fill" style={{ width: '88%' }} />
              </div>
              <span className="fb-num">04</span>
            </div>

            {/* Page 05: Overtime Fatigue Alert Screen */}
            <div className="fb-face fb-back">
              <span className="fb-head">ALERT</span>
              <div className="fb-alert-panel">
                <svg className="fb-alert-svg" viewBox="0 0 44 38" fill="none">
                  <path d="M22 4L40 34H4L22 4Z" fill="#ffe4e6" stroke="#e11d48" strokeWidth="2.6" strokeLinejoin="round" />
                  <line x1="22" y1="14" x2="22" y2="23" stroke="#e11d48" strokeWidth="2.8" strokeLinecap="round" />
                  <circle cx="22" cy="28.5" r="1.8" fill="#e11d48" />
                </svg>
                <div className="fb-alert-box">
                  <span className="fb-alert-dot" />
                  <span>REST &gt; 8h</span>
                </div>
              </div>
              <span className="fb-num">05</span>
            </div>
          </div>

          {/* Double-Sided Flipping Sheet 1 (top sheet) */}
          <div className="fb-sheet fb-s1">
            {/* Page 02: Live GPS Route Map */}
            <div className="fb-face fb-front">
              <span className="fb-head">GPS MAP</span>
              <svg className="fb-map-svg" viewBox="0 0 76 62" fill="none">
                <path d="M4 16H72M4 42H72M24 4V58M54 4V58" stroke="#ffffff" strokeWidth="3" />
                <path
                  d="M12 50C18 36 32 40 38 28C44 16 56 22 62 12"
                  stroke="#0284c7"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeDasharray="3.5 2.5"
                />
                <circle cx="12" cy="50" r="3.2" fill="#10b981" stroke="#ffffff" strokeWidth="1.2" />
                <circle cx="38" cy="28" r="3.4" fill="#0284c7" stroke="#ffffff" strokeWidth="1.2" />
                <circle cx="62" cy="12" r="6" fill="rgba(239,68,68,0.22)" />
                <circle cx="62" cy="12" r="3.2" fill="#ef4444" stroke="#ffffff" strokeWidth="1.2" />
              </svg>
              <span className="fb-pill sky full">LIVE TRACK</span>
              <span className="fb-num">02</span>
            </div>

            {/* Page 03: FaceID Verification Scan */}
            <div className="fb-face fb-back">
              <span className="fb-head">FACE ID</span>
              <div className="fb-face-cam">
                <svg className="fb-face-svg" viewBox="0 0 60 52" fill="none">
                  <path d="M8 14V8H14M46 8H52V14M8 38V44H14M46 44H52V38" stroke="#38bdf8" strokeWidth="2.4" strokeLinecap="round" />
                  <circle cx="30" cy="22" r="8" fill="#bae6fd" />
                  <path d="M18 40C18 33 23 30 30 30C37 30 42 33 42 40" fill="#7dd3fc" />
                  <line x1="12" y1="25" x2="48" y2="25" stroke="#38bdf8" strokeWidth="1.6" strokeDasharray="3 2" />
                </svg>
              </div>
              <span className="fb-pill mint full">VERIFIED ✓</span>
              <span className="fb-num">03</span>
            </div>
          </div>

          {/* Realistic Center Gutter Crease Shadow */}
          <div className="fb-gutter-shadow" />
        </div>
      </div>

      <div className="thesis-pedestal-shadow" aria-hidden="true" />

      <div className="thesis-book-meta">
        <span className="thesis-meta-cta">
          <BookOpen size={14} />
          อ่านฉบับเต็ม
          <ExternalLink size={12} />
        </span>
      </div>
    </a>
  );
}

export default function Projects() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [barricadePinned, setBarricadePinned] = useState(false);
  const [barricadeHovered, setBarricadeHovered] = useState(false);
  const [galleryModal, setGalleryModal] = useState(null);
  const [bookTilt, setBookTilt] = useState({ x: 0, y: 0 });
  const [isBookHovered, setIsBookHovered] = useState(false);
  const [smokeOrigin, setSmokeOrigin] = useState({ x: 0, y: 0 });

  const activeProject = projects[activeIndex] || projects[0];
  const ActiveIcon = iconMap[activeProject.icon] || FolderKanban;
  const hasImages = Boolean(activeProject.images?.length);
  const hasPdf = Boolean(activeProject.pdfUrl);
  const showBarricade = Boolean(activeProject.status) && (barricadePinned || barricadeHovered);

  const handleBookHoverChange = (hovered, origin) => {
    setIsBookHovered(hovered);
    if (origin) setSmokeOrigin(origin);
  };

  const handleBookMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 14;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -10;
    setBookTilt({ x, y });
  };

  const resetBookTilt = () => {
    setBookTilt({ x: 0, y: 0 });
  };

  useEffect(() => {
    if (!galleryModal) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setGalleryModal(null);
      } else if (e.key === 'ArrowLeft') {
        setGalleryModal((prev) =>
          prev
            ? {
                ...prev,
                index:
                  (prev.index - 1 + prev.images.length) % prev.images.length,
              }
            : null,
        );
      } else if (e.key === 'ArrowRight') {
        setGalleryModal((prev) =>
          prev
            ? { ...prev, index: (prev.index + 1) % prev.images.length }
            : null,
        );
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [galleryModal]);

  const openGallery = (project, startIndex = 0) => {
    if (!project.images?.length) return;
    setGalleryModal({
      title: project.title,
      images: project.images,
      index: startIndex,
    });
  };

  return (
    <section id="projects">
      <div className="container">
        <div className="section-header" data-aos="fade-up">
          <span className="section-tag">Projects</span>
          <h2 className="section-title">ผลงานโปรเจกต์</h2>
          <div className="section-divider" />
        </div>

        <div className="projects-split" data-aos="fade-up">
          {/* Left: Project Selector List */}
          <div className="projects-split-nav" role="tablist" aria-label="รายการผลงานโปรเจกต์">
            {projects.map((project, idx) => {
              const IconComponent = iconMap[project.icon] || FolderKanban;
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={project.number}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`project-nav-item${isSelected ? ' is-active' : ''}`}
                  onClick={() => setActiveIndex(idx)}
                >
                  <div className="project-nav-icon">
                    <IconComponent size={18} strokeWidth={2.2} />
                  </div>
                  <div className="project-nav-text">
                    <span className="project-nav-meta">
                      <span>{project.number}</span>
                      <span>{project.period}</span>
                    </span>
                    <strong className="project-nav-title">{project.title}</strong>
                    {project.status && (
                      <span className="project-nav-status">
                        {project.status}
                      </span>
                    )}
                  </div>
                  <ChevronRight size={16} className="project-nav-arrow" />
                </button>
              );
            })}
          </div>

          {/* Right: Active Project Glass Stage */}
          <div
            key={activeProject.number}
            className={`projects-split-stage${showBarricade ? ' is-shutter-down' : ''}`}
            onMouseEnter={
              activeProject.status ? () => setBarricadeHovered(true) : undefined
            }
            onMouseLeave={
              activeProject.status
                ? () => setBarricadeHovered(false)
                : undefined
            }
            onClick={
              activeProject.status
                ? () => setBarricadePinned((prev) => !prev)
                : undefined
            }
          >
            {activeProject.status && (
              <>
                <div className="dev-x-tape-layer" aria-hidden="true">
                  <div className="dev-x-tape tape-a">
                    <div className="dev-x-tape-text">
                      <span>กำลังอยู่ในช่วงพัฒนา</span>
                      <i className="tape-sep" />
                      <span>กำลังอยู่ในช่วงพัฒนา</span>
                      <i className="tape-sep" />
                      <span>กำลังอยู่ในช่วงพัฒนา</span>
                      <i className="tape-sep" />
                      <span>กำลังอยู่ในช่วงพัฒนา</span>
                    </div>
                  </div>
                  <div className="dev-x-tape tape-b">
                    <div className="dev-x-tape-text">
                      <span>กำลังอยู่ในช่วงพัฒนา</span>
                      <i className="tape-sep" />
                      <span>กำลังอยู่ในช่วงพัฒนา</span>
                      <i className="tape-sep" />
                      <span>กำลังอยู่ในช่วงพัฒนา</span>
                      <i className="tape-sep" />
                      <span>กำลังอยู่ในช่วงพัฒนา</span>
                    </div>
                  </div>
                </div>

                <div
                  className="dev-scene-overlay"
                  aria-hidden={!showBarricade}
                >
                <svg
                  className="dev-scene-svg"
                  viewBox="0 0 640 340"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  preserveAspectRatio="xMidYMax slice"
                >
                  <defs>
                    <linearGradient id="siteSky" x1="0" y1="0" x2="0" y2="340" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#d8f2ff" />
                      <stop offset="68%" stopColor="#eef9ff" />
                      <stop offset="100%" stopColor="#e2edf5" />
                    </linearGradient>
                    <pattern id="barricadeStripe" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                      <rect width="9" height="18" fill="#fbbf24" />
                      <rect x="9" width="9" height="18" fill="#1e293b" />
                    </pattern>
                    <pattern id="redWhiteStripe" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                      <rect width="8" height="16" fill="#ef4444" />
                      <rect x="8" width="8" height="16" fill="#ffffff" />
                    </pattern>
                  </defs>

                  {/* Sky */}
                  <rect width="640" height="340" fill="url(#siteSky)" />

                  {/* Drifting Clouds */}
                  <g className="scene-cloud sc-1" opacity="0.92">
                    <path d="M 48 64 C 48 52, 62 46, 74 50 C 80 38, 102 38, 108 50 C 120 48, 130 56, 128 66 Z" fill="#ffffff" />
                  </g>
                  <g className="scene-cloud sc-2" opacity="0.88">
                    <path d="M 380 48 C 380 38, 394 33, 404 37 C 412 26, 434 27, 439 39 C 450 38, 458 45, 456 54 Z" fill="#ffffff" />
                  </g>

                  {/* Soft Background City Buildings */}
                  <g opacity="0.45">
                    <rect x="26" y="138" width="58" height="132" rx="4" fill="#b8d9ec" />
                    <rect x="92" y="168" width="48" height="102" rx="4" fill="#c7e2f2" />
                    <rect x="468" y="128" width="62" height="142" rx="4" fill="#b8d9ec" />
                    <rect x="540" y="156" width="56" height="114" rx="4" fill="#c7e2f2" />
                  </g>

                  {/* Tower Crane (Right Side) */}
                  <g className="scene-crane">
                    {/* Vertical Mast */}
                    <rect x="520" y="48" width="14" height="222" fill="#f59e0b" />
                    <path d="M 520 60 L 534 74 M 534 60 L 520 74 M 520 88 L 534 102 M 534 88 L 520 102 M 520 116 L 534 130 M 534 116 L 520 130 M 520 144 L 534 158 M 534 144 L 520 158 M 520 172 L 534 186 M 534 172 L 520 186 M 520 200 L 534 214 M 534 200 L 520 214" stroke="#b45309" strokeWidth="1.6" />
                    {/* Top Peak & Cables */}
                    <polygon points="527,26 518,48 536,48" fill="#d97706" />
                    <line x1="527" y1="28" x2="352" y2="54" stroke="#64748b" strokeWidth="1.5" />
                    <line x1="527" y1="28" x2="594" y2="54" stroke="#64748b" strokeWidth="1.5" />
                    {/* Horizontal Jib */}
                    <rect x="342" y="50" width="258" height="10" rx="2" fill="#fbbf24" />
                    <rect x="572" y="48" width="24" height="16" rx="2" fill="#334155" />
                    {/* Cabin */}
                    <rect x="506" y="60" width="18" height="18" rx="3" fill="#1e293b" />
                    <rect x="509" y="63" width="10" height="9" rx="1.5" fill="#7dd3fc" />

                    {/* Swaying Trolley & Hanging Beam */}
                    <g className="scene-crane-hook">
                      <rect x="394" y="60" width="16" height="7" rx="2" fill="#334155" />
                      <line x1="402" y1="67" x2="402" y2="112" stroke="#475569" strokeWidth="1.8" />
                      <path d="M 402 112 C 402 118, 408 119, 408 114" stroke="#334155" strokeWidth="2.2" strokeLinecap="round" />
                      <line x1="402" y1="116" x2="376" y2="132" stroke="#64748b" strokeWidth="1.4" />
                      <line x1="402" y1="116" x2="428" y2="132" stroke="#64748b" strokeWidth="1.4" />
                      <rect x="366" y="131" width="72" height="9" rx="3" fill="#64748b" />
                      <rect x="368" y="133" width="68" height="3" rx="1.5" fill="#94a3b8" />
                    </g>
                  </g>

                  {/* Ground & Road */}
                  <rect x="0" y="266" width="640" height="74" fill="#cbd5e1" />
                  <rect x="0" y="266" width="640" height="8" fill="#94a3b8" />
                  <rect x="0" y="294" width="640" height="46" fill="#475569" />
                  {/* Crosswalk stripes */}
                  <rect x="252" y="302" width="136" height="7" rx="2" fill="#f8fafc" opacity="0.88" />
                  <rect x="242" y="316" width="156" height="8" rx="2" fill="#f8fafc" opacity="0.88" />

                  {/* Cute Cartoon Builder Holding STOP / 404 Sign (Left) */}
                  <g className="scene-builder" transform="translate(88, 162)">
                    {/* Shadow */}
                    <ellipse cx="44" cy="126" rx="30" ry="6" fill="rgba(15, 23, 42, 0.22)" />
                    {/* Shoes */}
                    <rect x="26" y="114" width="16" height="10" rx="5" fill="#92400e" />
                    <rect x="46" y="114" width="16" height="10" rx="5" fill="#92400e" />
                    {/* Legs / Overalls */}
                    <rect x="28" y="84" width="13" height="32" rx="4" fill="#0f766e" />
                    <rect x="47" y="84" width="13" height="32" rx="4" fill="#0f766e" />
                    {/* Torso & Shirt */}
                    <rect x="24" y="54" width="40" height="38" rx="10" fill="#fde047" />
                    <rect x="28" y="60" width="32" height="32" rx="6" fill="#0d9488" />
                    <rect x="33" y="54" width="5" height="14" fill="#0d9488" />
                    <rect x="50" y="54" width="5" height="14" fill="#0d9488" />
                    {/* Left Arm */}
                    <path d="M 24 64 C 14 70, 14 84, 20 92" stroke="#fde047" strokeWidth="9" strokeLinecap="round" />
                    <circle cx="21" cy="94" r="5" fill="#fed7aa" />
                    {/* Head */}
                    <circle cx="44" cy="36" r="18" fill="#fed7aa" />
                    {/* Eyes & Smile */}
                    <circle cx="38" cy="36" r="2.3" fill="#1e293b" />
                    <circle cx="50" cy="36" r="2.3" fill="#1e293b" />
                    <path d="M 39 44 Q 44 48 49 44" stroke="#9a3412" strokeWidth="2" strokeLinecap="round" fill="none" />
                    {/* Yellow Hard Hat */}
                    <path d="M 24 31 C 24 16, 64 16, 64 31 Z" fill="#fbbf24" />
                    <rect x="20" y="29" width="48" height="5" rx="2.5" fill="#f59e0b" />
                    <rect x="40" y="17" width="8" height="12" rx="3" fill="#fef08a" />

                    {/* Waving Arm + Octagon STOP 404 Sign */}
                    <g className="scene-builder-sign">
                      <path d="M 64 64 C 76 62, 82 54, 88 46" stroke="#fde047" strokeWidth="9" strokeLinecap="round" />
                      <circle cx="89" cy="44" r="5" fill="#fed7aa" />
                      <line x1="90" y1="14" x2="90" y2="80" stroke="#94a3b8" strokeWidth="3.2" strokeLinecap="round" />
                      <polygon
                        points="78,-14 102,-14 116,0 116,24 102,38 78,38 64,24 64,0"
                        fill="#ef4444"
                        stroke="#ffffff"
                        strokeWidth="2.8"
                      />
                      <text
                        x="90"
                        y="17"
                        textAnchor="middle"
                        fill="#ffffff"
                        fontSize="14"
                        fontWeight="800"
                        fontFamily="Poppins, sans-serif"
                      >
                        STOP
                      </text>
                    </g>
                  </g>

                  {/* Center-Right Yellow/Black Barricade with Flashing Red Lights */}
                  <g transform="translate(344, 198)">
                    {/* Legs */}
                    <rect x="18" y="42" width="10" height="54" rx="2" fill="#64748b" />
                    <rect x="122" y="42" width="10" height="54" rx="2" fill="#64748b" />
                    {/* Flashing Beacons on top */}
                    <rect x="16" y="14" width="14" height="7" rx="2" fill="#475569" />
                    <path d="M 18 14 C 18 4, 28 4, 28 14 Z" fill="#ef4444" className="scene-beacon-light" />
                    <rect x="120" y="14" width="14" height="7" rx="2" fill="#475569" />
                    <path d="M 122 14 C 122 4, 132 4, 132 14 Z" fill="#ef4444" className="scene-beacon-light delay" />
                    {/* Two Striped Planks */}
                    <rect x="4" y="22" width="142" height="22" rx="4" fill="url(#barricadeStripe)" stroke="#1e293b" strokeWidth="1.5" />
                    <rect x="4" y="52" width="142" height="22" rx="4" fill="url(#barricadeStripe)" stroke="#1e293b" strokeWidth="1.5" />
                  </g>

                  {/* Red-White Mini Barrier (Far Left) */}
                  <g transform="translate(18, 224)">
                    <rect x="10" y="34" width="5" height="32" fill="#64748b" />
                    <rect x="52" y="34" width="5" height="32" fill="#64748b" />
                    <rect x="4" y="14" width="60" height="24" rx="4" fill="url(#redWhiteStripe)" stroke="#dc2626" strokeWidth="1.5" />
                  </g>

                  {/* Traffic Cones */}
                  <g transform="translate(226, 246)">
                    <ellipse cx="18" cy="44" rx="20" ry="4" fill="rgba(15, 23, 42, 0.22)" />
                    <rect x="2" y="38" width="32" height="6" rx="2" fill="#ea580c" />
                    <polygon points="18,4 6,38 30,38" fill="#f97316" />
                    <polygon points="14,16 22,16 24,23 12,23" fill="#ffffff" />
                    <polygon points="10,28 26,28 28,33 8,33" fill="#ffffff" />
                  </g>

                  <g transform="translate(508, 246)">
                    <ellipse cx="18" cy="44" rx="20" ry="4" fill="rgba(15, 23, 42, 0.22)" />
                    <rect x="2" y="38" width="32" height="6" rx="2" fill="#ea580c" />
                    <polygon points="18,4 6,38 30,38" fill="#f97316" />
                    <polygon points="14,16 22,16 24,23 12,23" fill="#ffffff" />
                    <polygon points="10,28 26,28 28,33 8,33" fill="#ffffff" />
                  </g>

                  {/* Red Triangle Construction Warning Sign (Far Right) */}
                  <g transform="translate(562, 188)">
                    <rect x="24" y="54" width="5" height="50" fill="#475569" />
                    <rect x="12" y="100" width="29" height="6" rx="2" fill="#334155" />
                    <polygon points="26,6 2,54 50,54" fill="#ffffff" stroke="#ef4444" strokeWidth="4.5" strokeLinejoin="round" />
                    <text x="26" y="45" textAnchor="middle" fill="#1e293b" fontSize="22" fontWeight="800">!</text>
                  </g>
                </svg>

                <div className="dev-scene-banner">
                  <span className="dev-scene-code">404</span>
                  <div className="dev-scene-text">
                    <strong>กำลังพัฒนา 404</strong>
                    <span>UNDER CONSTRUCTION</span>
                  </div>
                </div>
              </div>
              </>
            )}

            <div className="project-stage-header">
              <div className="project-stage-brand">
                <div className="project-icon">
                  <ActiveIcon size={22} strokeWidth={2.2} />
                </div>
                <span className="project-stage-num">{activeProject.number}</span>
              </div>

              <div className="project-stage-controls">
                <button
                  type="button"
                  className="project-stage-nav-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    setBarricadePinned(false);
                    setBarricadeHovered(false);
                    setActiveIndex(
                      (prev) => (prev - 1 + projects.length) % projects.length,
                    );
                  }}
                  aria-label="โปรเจกต์ก่อนหน้า"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  className="project-stage-nav-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    setBarricadePinned(false);
                    setBarricadeHovered(false);
                    setActiveIndex((prev) => (prev + 1) % projects.length);
                  }}
                  aria-label="โปรเจกต์ถัดไป"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

            <div className={`project-stage-body${hasPdf ? ' has-book' : ''}`}>
              <div className="project-stage-info">
                <h3 className="project-stage-title">{activeProject.title}</h3>
                <p className="project-stage-desc">{activeProject.description}</p>

                <div className="project-tags">
                  {activeProject.tags.map((tag) => (
                    <span key={tag} className="project-tag">
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="project-stage-footer">
                  <div className="project-period" style={{ marginTop: 0 }}>
                    <i
                      className="fa-regular fa-calendar"
                      style={{ marginRight: '6px' }}
                    />
                    {activeProject.period}
                  </div>

                  {hasImages && (
                    <button
                      type="button"
                      className="project-action-btn"
                      onClick={() => openGallery(activeProject, 0)}
                    >
                      <Images size={15} />
                      <span>รูปหน้าเว็บ ({activeProject.images.length})</span>
                    </button>
                  )}
                </div>
              </div>

              {hasPdf && (
                <div className="project-stage-book">
                  <ThesisBookCard
                    pdfUrl={activeProject.pdfUrl}
                    bookTilt={bookTilt}
                    onMouseMove={handleBookMouseMove}
                    onMouseLeave={resetBookTilt}
                    onHoverChange={handleBookHoverChange}
                  />
                </div>
              )}
            </div>

            {hasImages && (
              <div className="project-stage-gallery">
                <button
                  type="button"
                  className="project-stage-cover"
                  onClick={() => openGallery(activeProject, 0)}
                  aria-label={`ดูรูป ${activeProject.title}`}
                >
                  <img
                    src={activeProject.images[0]}
                    alt={`${activeProject.title} 1`}
                    loading="lazy"
                  />
                  <span className="project-stage-cover-badge">
                    <Images size={14} />
                    <span>{activeProject.images.length} รูป</span>
                  </span>
                </button>

                {activeProject.images.length > 1 && (
                  <div className="project-stage-thumbs">
                    {activeProject.images.slice(1, 4).map((src, idx) => (
                      <button
                        key={src}
                        type="button"
                        className="project-stage-thumb"
                        onClick={() => openGallery(activeProject, idx + 1)}
                        aria-label={`ดูรูป ${activeProject.title} รูปที่ ${idx + 2}`}
                      >
                        <img
                          src={src}
                          alt={`${activeProject.title} ${idx + 2}`}
                          loading="lazy"
                        />
                      </button>
                    ))}
                    {activeProject.images.length > 4 && (
                      <button
                        type="button"
                        className="project-stage-thumb-more"
                        onClick={() => openGallery(activeProject, 4)}
                      >
                        +{activeProject.images.length - 4}
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div
        className={`global-book-smoke${isBookHovered ? ' is-active' : ''}`}
        aria-hidden="true"
        style={{
          '--origin-x': `${smokeOrigin.x}px`,
          '--origin-y': `${smokeOrigin.y}px`,
        }}
      >
        {BOOK_BUBBLES.map((b) => (
          <span
            key={b.id}
            className={`book-bubble track-${b.track}`}
            style={{
              '--b-size': `${b.size}px`,
              '--b-x': `${b.x}px`,
              '--b-dur': `${b.dur}s`,
              '--b-delay': `${b.delay}s`,
            }}
          />
        ))}
      </div>

      {galleryModal && (
        <div
          className="project-modal-backdrop"
          onClick={() => setGalleryModal(null)}
        >
          <div
            className="project-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="project-modal-header">
              <div>
                <strong>{galleryModal.title}</strong>
                <span>
                  รูปที่ {galleryModal.index + 1} / {galleryModal.images.length}
                </span>
              </div>
              <button
                type="button"
                className="project-modal-close"
                onClick={() => setGalleryModal(null)}
                aria-label="ปิดหน้าต่าง"
              >
                <X size={20} />
              </button>
            </div>

            <div className="project-modal-body">
              {galleryModal.images.length > 1 && (
                <button
                  type="button"
                  className="project-modal-nav prev"
                  onClick={() =>
                    setGalleryModal((prev) => ({
                      ...prev,
                      index:
                        (prev.index - 1 + prev.images.length) %
                        prev.images.length,
                    }))
                  }
                  aria-label="รูปก่อนหน้า"
                >
                  <ChevronLeft size={22} />
                </button>
              )}

              <img
                src={galleryModal.images[galleryModal.index]}
                alt={`${galleryModal.title} ${galleryModal.index + 1}`}
                className="project-modal-img"
              />

              {galleryModal.images.length > 1 && (
                <button
                  type="button"
                  className="project-modal-nav next"
                  onClick={() =>
                    setGalleryModal((prev) => ({
                      ...prev,
                      index: (prev.index + 1) % prev.images.length,
                    }))
                  }
                  aria-label="รูปถัดไป"
                >
                  <ChevronRight size={22} />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
