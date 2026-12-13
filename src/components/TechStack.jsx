import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Atom,
  Box,
  Braces,
  ChevronLeft,
  ChevronRight,
  Code2,
  Cpu,
  Database,
  FileCode,
  GitBranch,
  Globe,
  HardDrive,
  Hash,
  Laptop,
  Layers,
  Layout,
  Palette,
  Pause,
  Play,
  RotateCw,
  Send,
  Server,
  Smartphone,
  Terminal,
  Wrench,
  Zap,
} from 'lucide-react';
import {
  skillGroups,
  techStackCategories,
  techStackList,
} from '../data/portfolioData';

const iconMap = {
  Atom,
  Box,
  Braces,
  Code2,
  Cpu,
  Database,
  FileCode,
  GitBranch,
  Globe,
  HardDrive,
  Hash,
  Laptop,
  Layers,
  Layout,
  Palette,
  Pause,
  Play,
  RotateCw,
  Send,
  Server,
  Smartphone,
  Terminal,
  Wrench,
  Zap,
};

export default function TechStack() {
  const [selectedCategory, setSelectedCategory] = useState('ทั้งหมด');
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredDeckIndex, setHoveredDeckIndex] = useState(null);
  const [dragOrder, setDragOrder] = useState([]);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [flyOutDir, setFlyOutDir] = useState(0);
  const [dbSwapped, setDbSwapped] = useState(false);
  const [activeAccordionIndex, setActiveAccordionIndex] = useState(0);
  const [isAutoPlay, setIsAutoPlay] = useState(false);
  const [glideDir, setGlideDir] = useState(0);
  const [centerTilt, setCenterTilt] = useState({ rx: 0, ry: 0, mx: 50, my: 50 });
  const [poppedOrbIdx, setPoppedOrbIdx] = useState(null);
  const touchStartXRef = useRef(null);
  const pointerStartXRef = useRef(null);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const dragMovedRef = useRef(false);
  const flyOutTimerRef = useRef(null);
  const glideTimerRef = useRef(null);
  const glideDirRef = useRef(0);
  const glideStepCountRef = useRef(0);
  const bubbleCtxRef = useRef(null);
  const popTimerRef = useRef(null);
  const isAllView = selectedCategory === 'ทั้งหมด';
  const isBackendView = selectedCategory === 'Backend';
  const isDatabaseView = selectedCategory === 'Database';
  const isToolsView = selectedCategory === 'Tools & DevOps';

  const filteredTechStack = isAllView
    ? techStackList
    : techStackList.filter((item) => item.category === selectedCategory);

  const total = filteredTechStack.length;

  const stopHoverGlide = () => {
    if (glideTimerRef.current) {
      clearTimeout(glideTimerRef.current);
      glideTimerRef.current = null;
    }
    glideDirRef.current = 0;
    glideStepCountRef.current = 0;
    setGlideDir(0);
  };

  const startHoverGlide = (direction) => {
    if (glideDirRef.current === direction) return;
    stopHoverGlide();
    glideDirRef.current = direction;
    glideStepCountRef.current = 0;
    setGlideDir(direction);

    const scheduleStep = (delay) => {
      glideTimerRef.current = setTimeout(() => {
        if (glideDirRef.current !== direction) return;
        glideStepCountRef.current += 1;
        setActiveIndex((prev) => (prev + direction + total) % total);
        // Smoothly accelerate from 220ms down to 135ms while holding hover
        const nextDelay = Math.max(135, 220 - glideStepCountRef.current * 14);
        scheduleStep(nextDelay);
      }, delay);
    };

    scheduleStep(110);
  };

  const playBubbleSound = (idx = 0) => {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!bubbleCtxRef.current || bubbleCtxRef.current.state === 'closed') {
      bubbleCtxRef.current = new AudioCtx();
    }
    const ctx = bubbleCtxRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const now = ctx.currentTime;
    // Slight musical pitch rise across the 7 orbs + tiny organic variation
    const baseFreq = 255 + (idx % 7) * 26 + (Math.random() * 14 - 7);
    const peakFreq = baseFreq * 2.45;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(peakFreq, now + 0.095);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.28, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);

    // Subtle secondary droplet harmonic for crisp liquid "บุ๋ม" resonance
    const overtone = ctx.createOscillator();
    const overGain = ctx.createGain();
    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(baseFreq * 1.9, now + 0.01);
    overtone.frequency.exponentialRampToValueAtTime(peakFreq * 1.5, now + 0.085);

    overGain.gain.setValueAtTime(0.0001, now);
    overGain.gain.linearRampToValueAtTime(0.09, now + 0.02);
    overGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);

    osc.connect(gain);
    gain.connect(ctx.destination);
    overtone.connect(overGain);
    overGain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.14);
    overtone.start(now + 0.01);
    overtone.stop(now + 0.11);
  };

  const playSwipeSound = (direction = 1) => {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!bubbleCtxRef.current || bubbleCtxRef.current.state === 'closed') {
      bubbleCtxRef.current = new AudioCtx();
    }
    const ctx = bubbleCtxRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const startFreq = direction > 0 ? 310 : 420;
    const endFreq = direction > 0 ? 540 : 280;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.085);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  };

  useEffect(() => {
    return () => {
      if (flyOutTimerRef.current) clearTimeout(flyOutTimerRef.current);
      if (glideTimerRef.current) clearTimeout(glideTimerRef.current);
      if (popTimerRef.current) clearTimeout(popTimerRef.current);
      if (bubbleCtxRef.current && bubbleCtxRef.current.state !== 'closed') {
        bubbleCtxRef.current.close();
      }
    };
  }, []);

  const handleSelectCategory = (category) => {
    if (category === selectedCategory) return;
    if (flyOutTimerRef.current) {
      clearTimeout(flyOutTimerRef.current);
      flyOutTimerRef.current = null;
    }
    stopHoverGlide();
    const nextList =
      category === 'ทั้งหมด'
        ? techStackList
        : techStackList.filter((item) => item.category === category);

    setSelectedCategory(category);
    setActiveIndex(0);
    setHoveredDeckIndex(null);
    setDragOrder(nextList.map((_, i) => i));
    setDragOffset({ x: 0, y: 0 });
    setIsDragging(false);
    setFlyOutDir(0);
    setCenterTilt({ rx: 0, ry: 0, mx: 50, my: 50 });
    setActiveAccordionIndex(0);
    setIsAutoPlay(false);
  };

  const handleTwinCardMove = (e) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - y) * 9;
    const ry = (x - 0.5) * 11;
    el.style.setProperty('--mx', `${Math.round(x * 100)}%`);
    el.style.setProperty('--my', `${Math.round(y * 100)}%`);
    el.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
  };

  const handleTwinCardLeave = (e) => {
    e.currentTarget.style.transform = '';
  };

  const triggerCardCycle = (direction) => {
    if (flyOutTimerRef.current || dragOrder.length <= 1) return;
    playSwipeSound(direction);
    setFlyOutDir(direction);
    setDragOffset({ x: direction * 310, y: 24 });
    flyOutTimerRef.current = setTimeout(() => {
      setDragOrder((prev) => {
        if (prev.length <= 1) return prev;
        return direction > 0
          ? [...prev.slice(1), prev[0]]
          : [prev[prev.length - 1], ...prev.slice(0, -1)];
      });
      setFlyOutDir(0);
      setDragOffset({ x: 0, y: 0 });
      flyOutTimerRef.current = null;
    }, 240);
  };

  const handleDragStart = (e) => {
    if (flyOutDir !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragMovedRef.current = false;
    dragStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleDragMove = (e) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = (e.clientY - dragStartRef.current.y) * 0.28;
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
      dragMovedRef.current = true;
    }
    setDragOffset({ x: dx, y: dy });
  };

  const handleDragEnd = () => {
    if (!isDragging) return;
    setIsDragging(false);
    if (Math.abs(dragOffset.x) > 65) {
      triggerCardCycle(dragOffset.x > 0 ? 1 : -1);
    } else if (!dragMovedRef.current) {
      triggerCardCycle(1);
    } else {
      setDragOffset({ x: 0, y: 0 });
    }
  };

  useEffect(() => {
    if (!isAllView || !isAutoPlay || total <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, 2800);
    return () => clearInterval(timer);
  }, [isAllView, isAutoPlay, total]);

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % total);
  };

  const handleTouchStart = (e) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartXRef.current === null) return;
    const diff = e.changedTouches[0].clientX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(diff) > 40) {
      if (diff > 0) goPrev();
      else goNext();
    }
  };

  const handleStagePointerDown = (e) => {
    if (e.pointerType === 'touch') return;
    pointerStartXRef.current = e.clientX;
  };

  const handleStagePointerUp = (e) => {
    if (pointerStartXRef.current === null) return;
    const diff = e.clientX - pointerStartXRef.current;
    pointerStartXRef.current = null;
    if (Math.abs(diff) > 48) {
      if (diff > 0) goPrev();
      else goNext();
    }
  };

  const handleStageMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);

    if (Math.abs(dx) > 165) {
      startHoverGlide(dx > 0 ? 1 : -1);
      setCenterTilt({ rx: 0, ry: 0, mx: 50, my: 50 });
    } else {
      stopHoverGlide();
      const nx = Math.max(-1, Math.min(1, dx / 150));
      const ny = Math.max(-1, Math.min(1, dy / 156));
      setCenterTilt({
        rx: -ny * 7,
        ry: nx * 9,
        mx: 50 + nx * 36,
        my: 50 + ny * 36,
      });
    }
  };

  const handleStageMouseLeave = () => {
    stopHoverGlide();
    setCenterTilt({ rx: 0, ry: 0, mx: 50, my: 50 });
  };

  const getOffset = (index) => {
    let offset = index - activeIndex;
    if (offset > total / 2) offset -= total;
    if (offset < -total / 2) offset += total;
    return offset;
  };

  const getCardStyle = (offset, item) => {
    const abs = Math.abs(offset);
    if (abs > 1) {
      return {
        '--card-accent': item.accentColor,
        opacity: 0,
        pointerEvents: 'none',
        zIndex: 1,
        transform: `translate3d(-50%, -50%, 0) translateX(${offset > 0 ? 440 : -440}px) translateY(24px) scale(0.72) rotateY(${offset > 0 ? -22 : 22}deg)`,
      };
    }

    if (abs === 1) {
      const dir = offset > 0 ? 1 : -1;
      const isGlidingThisSide = glideDir === dir;
      return {
        '--card-accent': item.accentColor,
        opacity: isGlidingThisSide ? 0.96 : 0.9,
        zIndex: 6,
        transform: `translate3d(-50%, -50%, 0) translateX(${dir * (isGlidingThisSide ? 292 : 302)}px) translateY(${isGlidingThisSide ? 6 : 12}px) scale(${isGlidingThisSide ? 0.92 : 0.9}) rotateY(${dir * -8}deg)`,
      };
    }

    const hasTilt = centerTilt.rx !== 0 || centerTilt.ry !== 0;
    return {
      '--card-accent': item.accentColor,
      '--mx': `${centerTilt.mx}%`,
      '--my': `${centerTilt.my}%`,
      opacity: 1,
      zIndex: 10,
      transform: hasTilt
        ? `translate3d(-50%, -50%, 0) rotateX(${centerTilt.rx}deg) rotateY(${centerTilt.ry}deg)`
        : 'translate(-50%, -50%)',
    };
  };

  const activeItem = filteredTechStack[activeIndex] || filteredTechStack[0];
  const ActiveIcon = activeItem ? iconMap[activeItem.icon] || Code2 : Code2;

  return (
    <section id="skills">
      <div className="container">
        <div className="section-header" data-aos="fade-up">
          <span className="section-tag">Skills</span>
          <h2 className="section-title">ทักษะและเครื่องมือ</h2>
          <div className="section-divider" />
        </div>

        <div className="skills-wrapper">
          {skillGroups.map((group) => {
            const GroupIcon = iconMap[group.icon] || Code2;
            return (
              <div
                key={group.title}
                className="skills-group"
                data-aos={group.aos}
              >
                <div className="skills-group-title">
                  <div className="skills-group-icon">
                    <GroupIcon size={18} strokeWidth={2.2} />
                  </div>
                  {group.title}
                </div>

                <div className="skill-tags">
                  {group.items.map((item) => (
                    <span
                      key={item.name}
                      className="skill-tag"
                      onClick={(e) => {
                        const el = e.currentTarget;
                        el.classList.add('is-clicked');
                        setTimeout(() => el.classList.remove('is-clicked'), 380);
                      }}
                    >
                      <i className={item.iconClass} /> {item.name}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Tech Stack Cards Showcase */}
        <div className="techstack-showcase" data-aos="fade-up">
          <div className="techstack-filters" role="tablist" aria-label="หมวดหมู่ทักษะ">
            {techStackCategories.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`techstack-filter-btn${isActive ? ' active' : ''}`}
                  onClick={() => handleSelectCategory(category)}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div key={selectedCategory} className="techstack-stage-view">
            {isAllView ? (
              <div className="glassy-carousel-wrap">
                <div
                  className={`glassy-carousel-stage${glideDir < 0 ? ' is-gliding-left' : glideDir > 0 ? ' is-gliding-right' : ''}`}
                  onTouchStart={handleTouchStart}
                  onTouchEnd={handleTouchEnd}
                  onPointerDown={handleStagePointerDown}
                  onPointerUp={handleStagePointerUp}
                  onMouseMove={handleStageMouseMove}
                  onMouseLeave={handleStageMouseLeave}
                >
                  {filteredTechStack.map((item, idx) => {
                    const IconComponent = iconMap[item.icon] || Code2;
                    const offset = getOffset(idx);
                    const isActive = offset === 0;
                    const bobDuration = 4.4 + (idx % 3) * 0.65;
                    const bobDelay = -(idx % 5) * 1.1;
                    return (
                      <div
                        key={item.name}
                        className={`glassy-card-slot${isActive ? ' is-active' : ''}`}
                        style={getCardStyle(offset, item)}
                        onClick={() => {
                          if (!isActive) setActiveIndex(idx);
                        }}
                      >
                        <div
                          className={`techstack-card glassy-card${isActive ? ' is-active' : ''}`}
                          style={{
                            '--bob-dur': `${bobDuration}s`,
                            '--bob-delay': `${bobDelay}s`,
                            '--mx': `${centerTilt.mx}%`,
                            '--my': `${centerTilt.my}%`,
                          }}
                        >
                          <div
                            className="techstack-card-glow"
                            style={{ background: item.glowColor }}
                          />

                          <div className="techstack-card-top">
                            <div
                              className="techstack-card-icon"
                              style={{ background: item.iconBg }}
                            >
                              <IconComponent size={22} strokeWidth={2.2} />
                            </div>
                            <span className="techstack-card-cat">{item.category}</span>
                          </div>

                          <div className="glassy-card-title-row">
                            <h3 className="techstack-card-title">{item.name}</h3>
                            <span className="glassy-card-index">
                              {idx + 1}/{total}
                            </span>
                          </div>

                          <p
                            className="techstack-card-role"
                            style={{ color: item.accentColor }}
                          >
                            {item.role}
                          </p>
                          <p className="techstack-card-desc">{item.description}</p>
                        </div>
                        <div
                          className="glassy-card-water-shadow"
                          style={{
                            '--bob-dur': `${bobDuration}s`,
                            '--bob-delay': `${bobDelay}s`,
                          }}
                        />
                      </div>
                    );
                  })}
                </div>

                {/* Glassy Control Bar */}
                {activeItem && (
                  <div className="glassy-control-bar">
                    <button
                      type="button"
                      className="glassy-ctrl-btn"
                      onClick={goPrev}
                      onMouseEnter={() => startHoverGlide(-1)}
                      onMouseLeave={stopHoverGlide}
                      aria-label="ก่อนหน้า"
                    >
                      <ChevronLeft size={18} />
                    </button>

                    <button
                      type="button"
                      className={`glassy-ctrl-btn${isAutoPlay ? ' is-playing' : ''}`}
                      onClick={() => setIsAutoPlay((prev) => !prev)}
                      aria-label={isAutoPlay ? 'หยุดเลื่อนอัตโนมัติ' : 'เล่นอัตโนมัติ'}
                      title={isAutoPlay ? 'หยุดเล่นอัตโนมัติ' : 'เล่นอัตโนมัติ'}
                    >
                      {isAutoPlay ? <Pause size={15} /> : <Play size={15} />}
                    </button>

                    <div className="glassy-ctrl-info">
                      <span
                        className="glassy-ctrl-badge"
                        style={{ background: activeItem.iconBg }}
                      >
                        <ActiveIcon size={14} strokeWidth={2.3} />
                      </span>
                      <div className="glassy-ctrl-text">
                        <strong>{activeItem.name}</strong>
                        <span>
                          {activeItem.category} · {activeIndex + 1}/{total}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="glassy-ctrl-btn"
                      onClick={goNext}
                      onMouseEnter={() => startHoverGlide(1)}
                      onMouseLeave={stopHoverGlide}
                      aria-label="ถัดไป"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </div>
                )}
              </div>
            ) : isBackendView ? (
              <div className="drag-deck-wrap">
                <div className="drag-deck-stage">
                  <button
                    type="button"
                    className="drag-deck-nav-btn"
                    onClick={() => triggerCardCycle(-1)}
                    aria-label="การ์ดก่อนหน้า"
                  >
                    <ChevronLeft size={20} />
                  </button>

                  <div className="drag-deck">
                    {dragOrder.map((itemIdx, orderPos) => {
                      const item = filteredTechStack[itemIdx];
                      if (!item) return null;
                      const IconComponent = iconMap[item.icon] || Code2;
                      const isTop = orderPos === 0;
                      const dragProgress = Math.min(Math.abs(dragOffset.x) / 140, 1);
                      const effectivePos = isTop
                        ? 0
                        : Math.max(orderPos - dragProgress, 0);
                      const sideSign = orderPos % 2 === 1 ? 1 : -1;
                      const xFan = isTop ? 0 : sideSign * effectivePos * 16;
                      const tilt = isTop
                        ? dragOffset.x * 0.072
                        : sideSign * effectivePos * 3.8;

                      const cardStyle = {
                        '--card-accent': item.accentColor,
                        zIndex: total - orderPos,
                        opacity:
                          isTop && flyOutDir !== 0
                            ? 0
                            : Math.max(1 - effectivePos * 0.1, 0.55),
                        transform: isTop
                          ? `translate(-50%, -50%) translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0) rotate(${tilt}deg)`
                          : `translate(-50%, -50%) translate3d(${xFan}px, ${effectivePos * 10}px, 0) rotate(${tilt}deg) scale(${1 - effectivePos * 0.042})`,
                        transition:
                          isTop && isDragging
                            ? 'none'
                            : 'transform 0.44s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.3s ease',
                      };

                      return (
                        <div
                          key={item.name}
                          className={`techstack-card drag-deck-card${isTop ? ' is-top' : ''}${isTop && isDragging ? ' is-dragging' : ''}`}
                          style={cardStyle}
                          onPointerDown={isTop ? handleDragStart : undefined}
                          onPointerMove={isTop ? handleDragMove : undefined}
                          onPointerUp={isTop ? handleDragEnd : undefined}
                          onPointerCancel={isTop ? handleDragEnd : undefined}
                        >
                          <div
                            className="techstack-card-glow"
                            style={{ background: item.glowColor }}
                          />

                          <div className="techstack-card-top">
                            <div
                              className="techstack-card-icon"
                              style={{ background: item.iconBg }}
                            >
                              <IconComponent size={22} strokeWidth={2.2} />
                            </div>
                            <span className="techstack-card-cat">{item.category}</span>
                          </div>

                          <div className="glassy-card-title-row">
                            <h3 className="techstack-card-title">{item.name}</h3>
                            <span className="glassy-card-index">
                              {itemIdx + 1}/{total}
                            </span>
                          </div>

                          <p
                            className="techstack-card-role"
                            style={{ color: item.accentColor }}
                          >
                            {item.role}
                          </p>
                          <p className="techstack-card-desc">{item.description}</p>
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    className="drag-deck-nav-btn"
                    onClick={() => triggerCardCycle(1)}
                    aria-label="การ์ดถัดไป"
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>

                <div className="drag-deck-dots" aria-hidden="true">
                  {filteredTechStack.map((item, idx) => (
                    <span
                      key={item.name}
                      className={`drag-deck-dot${dragOrder[0] === idx ? ' is-active' : ''}`}
                    />
                  ))}
                </div>

                <p className="drag-deck-hint">
                  ลากการ์ดไปทางซ้ายหรือขวาเพื่อสลับใบถัดไป
                </p>
              </div>
            ) : isDatabaseView && filteredTechStack.length >= 2 ? (
              (() => {
                const sqlItem = filteredTechStack[0];
                const mongoItem = filteredTechStack[1];
                const leftItem = dbSwapped ? mongoItem : sqlItem;
                const rightItem = dbSwapped ? sqlItem : mongoItem;
                const LeftIcon = iconMap[leftItem.icon] || Code2;
                const RightIcon = iconMap[rightItem.icon] || Code2;

                const renderQueryDrawer = (item) => {
                  const isSql = item.name.toLowerCase().includes('sql');
                  return isSql ? (
                    <div className="db-query-drawer" aria-hidden="true">
                      <div className="db-query-head">
                        <span className="db-query-dot" />
                        <span>SQL QUERY</span>
                      </div>
                      <code className="db-query-code">
                        <span className="q-kw">SELECT</span> *{' '}
                        <span className="q-kw">FROM</span> users
                        <br />
                        <span className="q-kw">WHERE</span> active ={' '}
                        <span className="q-val">TRUE</span>;
                        <span className="q-cursor" />
                      </code>
                    </div>
                  ) : (
                    <div className="db-query-drawer" aria-hidden="true">
                      <div className="db-query-head">
                        <span className="db-query-dot is-nosql" />
                        <span>MQL QUERY</span>
                      </div>
                      <code className="db-query-code">
                        db.users.<span className="q-fn">find</span>({'{ '}
                        <span className="q-key">active</span>:{' '}
                        <span className="q-val">true</span>
                        {' }'})
                        <br />.<span className="q-fn">sort</span>({'{ '}
                        <span className="q-key">updatedAt</span>:{' '}
                        <span className="q-num">-1</span>
                        {' }'});
                        <span className="q-cursor" />
                      </code>
                    </div>
                  );
                };

                return (
                  <div className="db-twin-wrap">
                    <div
                      key={`left-${leftItem.name}`}
                      className="db-twin-slot db-twin-slot-left db-swap-anim-left"
                    >
                      <div
                        className="techstack-card db-twin-card"
                        style={{ '--card-accent': leftItem.accentColor }}
                        onMouseMove={handleTwinCardMove}
                        onMouseLeave={handleTwinCardLeave}
                      >
                        <div
                          className="techstack-card-glow"
                          style={{ background: leftItem.glowColor }}
                        />

                        <div className="techstack-card-top">
                          <div
                            className="techstack-card-icon"
                            style={{ background: leftItem.iconBg }}
                          >
                            <LeftIcon size={24} strokeWidth={2.2} />
                          </div>
                          <span className="techstack-card-cat">
                            {leftItem.category}
                          </span>
                        </div>

                        <h3 className="techstack-card-title">
                          {leftItem.name}
                        </h3>
                        <p
                          className="techstack-card-role"
                          style={{ color: leftItem.accentColor }}
                        >
                          {leftItem.role}
                        </p>
                        <p className="techstack-card-desc">
                          {leftItem.description}
                        </p>

                        {renderQueryDrawer(leftItem)}
                      </div>
                      <div className="db-twin-shadow" />
                    </div>

                    <div className="db-swap-center">
                      <button
                        type="button"
                        className={`db-swap-btn${dbSwapped ? ' is-swapped' : ''}`}
                        onClick={() => {
                          setDbSwapped((prev) => !prev);
                          playBubbleSound(dbSwapped ? 1 : 4);
                        }}
                        aria-label="สลับตำแหน่งการ์ดฐานข้อมูล"
                        title="สลับฝั่ง MySQL ⇄ MongoDB"
                      >
                        <ArrowLeftRight size={18} strokeWidth={2.2} />
                      </button>
                    </div>

                    <div
                      key={`right-${rightItem.name}`}
                      className="db-twin-slot db-twin-slot-right db-swap-anim-right"
                    >
                      <div
                        className="techstack-card db-twin-card"
                        style={{ '--card-accent': rightItem.accentColor }}
                        onMouseMove={handleTwinCardMove}
                        onMouseLeave={handleTwinCardLeave}
                      >
                        <div
                          className="techstack-card-glow"
                          style={{ background: rightItem.glowColor }}
                        />

                        <div className="techstack-card-top">
                          <div
                            className="techstack-card-icon"
                            style={{ background: rightItem.iconBg }}
                          >
                            <RightIcon size={24} strokeWidth={2.2} />
                          </div>
                          <span className="techstack-card-cat">
                            {rightItem.category}
                          </span>
                        </div>

                        <h3 className="techstack-card-title">
                          {rightItem.name}
                        </h3>
                        <p
                          className="techstack-card-role"
                          style={{ color: rightItem.accentColor }}
                        >
                          {rightItem.role}
                        </p>
                        <p className="techstack-card-desc">
                          {rightItem.description}
                        </p>

                        {renderQueryDrawer(rightItem)}
                      </div>
                      <div className="db-twin-shadow" />
                    </div>
                  </div>
                );
              })()
            ) : isToolsView ? (
              <div className="accordion-cards">
                {filteredTechStack.map((item, idx) => {
                  const IconComponent = iconMap[item.icon] || Code2;
                  const isExpanded = activeAccordionIndex === idx;
                  return (
                    <div
                      key={item.name}
                      className={`techstack-card accordion-card${isExpanded ? ' is-expanded' : ''}`}
                      style={{ '--card-accent': item.accentColor }}
                      onMouseEnter={() => setActiveAccordionIndex(idx)}
                      onClick={() => setActiveAccordionIndex(idx)}
                    >
                      <div
                        className="techstack-card-glow"
                        style={{ background: item.glowColor }}
                      />

                      <div className="techstack-card-top">
                        <div
                          className="techstack-card-icon"
                          style={{ background: item.iconBg }}
                        >
                          <IconComponent size={22} strokeWidth={2.2} />
                        </div>
                        {isExpanded && (
                          <span className="techstack-card-cat">
                            {item.category}
                          </span>
                        )}
                      </div>

                      <div className="accordion-card-body">
                        <h3 className="techstack-card-title">{item.name}</h3>
                        <div className="accordion-card-details">
                          <p
                            className="techstack-card-role"
                            style={{ color: item.accentColor }}
                          >
                            {item.role}
                          </p>
                          <p className="techstack-card-desc">
                            {item.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              (() => {
                const activeOrbIdx =
                  hoveredDeckIndex !== null && hoveredDeckIndex < total
                    ? hoveredDeckIndex
                    : Math.floor(total / 2);
                const activeOrb =
                  filteredTechStack[activeOrbIdx] || filteredTechStack[0];
                const ActiveOrbIcon = activeOrb
                  ? iconMap[activeOrb.icon] || Code2
                  : Code2;

                return (
                  <div className="frontend-orbs-showcase">
                    <div className="frontend-orbs-rail">
                      {filteredTechStack.map((item, idx) => {
                        const IconComponent = iconMap[item.icon] || Code2;
                        const isSelected = idx === activeOrbIdx;
                        const mid = (total - 1) / 2;
                        const norm = mid > 0 ? (idx - mid) / mid : 0;
                        const archY = Math.round(norm * norm * 22);
                        const bobDur = 3.8 + (idx % 3) * 0.55;
                        const bobDelay = -(idx % 4) * 0.9;

                        return (
                          <button
                            key={item.name}
                            type="button"
                            className={`frontend-orb-item${isSelected ? ' is-active' : ''}${poppedOrbIdx === idx ? ' is-popped' : ''}`}
                            style={{
                              '--orb-arch': `${archY}px`,
                              '--bob-dur': `${bobDur}s`,
                              '--bob-delay': `${bobDelay}s`,
                              '--orb-glow': item.glowColor,
                            }}
                            onMouseEnter={() => setHoveredDeckIndex(idx)}
                            onClick={() => {
                              setHoveredDeckIndex(idx);
                              playBubbleSound(idx);
                              setPoppedOrbIdx(idx);
                              if (popTimerRef.current) {
                                clearTimeout(popTimerRef.current);
                              }
                              popTimerRef.current = setTimeout(() => {
                                setPoppedOrbIdx(null);
                              }, 320);
                            }}
                          >
                            <span className="frontend-orb-bubble">
                              <span
                                className="frontend-orb-core"
                                style={{ background: item.iconBg }}
                              >
                                <IconComponent size={22} strokeWidth={2.2} />
                              </span>
                            </span>
                            <span className="frontend-orb-label">
                              {item.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {activeOrb && (
                      <div
                        key={activeOrb.name}
                        className="techstack-card frontend-orb-preview"
                        style={{ '--card-accent': activeOrb.accentColor }}
                      >
                        <div
                          className="techstack-card-glow"
                          style={{ background: activeOrb.glowColor }}
                        />

                        <div className="techstack-card-top">
                          <div
                            className="techstack-card-icon"
                            style={{ background: activeOrb.iconBg }}
                          >
                            <ActiveOrbIcon size={24} strokeWidth={2.2} />
                          </div>
                          <div className="frontend-orb-preview-meta">
                            <span className="glassy-card-index">
                              {activeOrbIdx + 1}/{total}
                            </span>
                            <span className="techstack-card-cat">
                              {activeOrb.category}
                            </span>
                          </div>
                        </div>

                        <h3 className="techstack-card-title">
                          {activeOrb.name}
                        </h3>
                        <p
                          className="techstack-card-role"
                          style={{ color: activeOrb.accentColor }}
                        >
                          {activeOrb.role}
                        </p>
                        <p className="techstack-card-desc">
                          {activeOrb.description}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })()
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
