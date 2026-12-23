import React, { useEffect, useRef, useState } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Education from './components/Education';
import TechStack from './components/TechStack';
import Projects from './components/Projects';
import Contact from './components/Contact';
import Footer from './components/Footer';
import PondBackground from './components/PondBackground';
import ChristmasSplash from './components/ChristmasSplash';
import NewYearSplash from './components/NewYearSplash';

const THEME_ORDER = ['day', 'sunset', 'moonlight'];

export default function App() {
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [oceanTheme, setOceanTheme] = useState('day');
  const [soundOn, setSoundOn] = useState(false);
  const audioRef = useRef(null);

  const cycleOceanTheme = () => {
    setOceanTheme((prev) => {
      const nextIdx = (THEME_ORDER.indexOf(prev) + 1) % THEME_ORDER.length;
      return THEME_ORDER[nextIdx];
    });
  };

  /* ---------- Web Audio rich stereo ambient ocean waves ---------- */
  const toggleOceanSound = () => {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    if (!audioRef.current) {
      const ctx = new AudioCtx();
      // 6-second stereo noise buffers (deep brown swell + crisp pink surf wash)
      const bufferSize = ctx.sampleRate * 6;
      const swellBuf = ctx.createBuffer(2, bufferSize, ctx.sampleRate);
      const surfBuf = ctx.createBuffer(2, bufferSize, ctx.sampleRate);

      for (let ch = 0; ch < 2; ch++) {
        const swellData = swellBuf.getChannelData(ch);
        const surfData = surfBuf.getChannelData(ch);
        let lastBrown = 0;
        let b0 = 0;
        let b1 = 0;
        let b2 = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          // Deep brown noise for rolling ocean swell
          lastBrown = (lastBrown + 0.03 * white) / 1.03;
          swellData[i] = Math.max(-1, Math.min(1, lastBrown * 4.2));

          // Pink noise for crisp foamy surf hiss ("ซู่... ซ่าาา...")
          b0 = 0.997 * b0 + white * 0.029;
          b1 = 0.985 * b1 + white * 0.032;
          b2 = 0.95 * b2 + white * 0.048;
          surfData[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.14) * 1.4));
        }
      }

      // Layer 1: Deep rolling swell
      const swellSrc = ctx.createBufferSource();
      swellSrc.buffer = swellBuf;
      swellSrc.loop = true;

      const swellFilter = ctx.createBiquadFilter();
      swellFilter.type = 'lowpass';
      swellFilter.frequency.value = 460;
      swellFilter.Q.value = 0.8;

      const swellGain = ctx.createGain();
      swellGain.gain.value = 0.65;

      // Layer 2: Crisp foamy surf wash breaking on shore
      const surfSrc = ctx.createBufferSource();
      surfSrc.buffer = surfBuf;
      surfSrc.loop = true;

      const surfFilter = ctx.createBiquadFilter();
      surfFilter.type = 'bandpass';
      surfFilter.frequency.value = 1250;
      surfFilter.Q.value = 0.65;

      const surfGain = ctx.createGain();
      surfGain.gain.value = 0.28;

      // Primary wave cycle LFO (~7s per wave)
      const waveLfo = ctx.createOscillator();
      waveLfo.type = 'sine';
      waveLfo.frequency.value = 0.145;

      const swellFreqMod = ctx.createGain();
      swellFreqMod.gain.value = 260;
      waveLfo.connect(swellFreqMod);
      swellFreqMod.connect(swellFilter.frequency);

      const swellAmpMod = ctx.createGain();
      swellAmpMod.gain.value = 0.34;
      waveLfo.connect(swellAmpMod);
      swellAmpMod.connect(swellGain.gain);

      const surfFreqMod = ctx.createGain();
      surfFreqMod.gain.value = 680;
      waveLfo.connect(surfFreqMod);
      surfFreqMod.connect(surfFilter.frequency);

      const surfAmpMod = ctx.createGain();
      surfAmpMod.gain.value = 0.24;
      waveLfo.connect(surfAmpMod);
      surfAmpMod.connect(surfGain.gain);

      // Secondary slower LFO (~13s) so wave intensity varies naturally
      const slowLfo = ctx.createOscillator();
      slowLfo.type = 'sine';
      slowLfo.frequency.value = 0.075;
      const slowAmpMod = ctx.createGain();
      slowAmpMod.gain.value = 0.12;
      slowLfo.connect(slowAmpMod);
      slowAmpMod.connect(surfGain.gain);

      const masterGain = ctx.createGain();
      masterGain.gain.value = 0.0001;

      swellSrc.connect(swellFilter);
      swellFilter.connect(swellGain);
      swellGain.connect(masterGain);

      surfSrc.connect(surfFilter);
      surfFilter.connect(surfGain);
      surfGain.connect(masterGain);

      masterGain.connect(ctx.destination);

      swellSrc.start();
      surfSrc.start();
      waveLfo.start();
      slowLfo.start();
      audioRef.current = { ctx, masterGain };
    }

    const { ctx, masterGain } = audioRef.current;
    const nextOn = !soundOn;
    if (ctx.state === 'suspended') {
      ctx.resume();
    }
    const now = ctx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(masterGain.gain.value, now);
    masterGain.gain.linearRampToValueAtTime(nextOn ? 0.42 : 0.0001, now + 0.5);
    setSoundOn(nextOn);
  };

  useEffect(() => {
    document.body.dataset.oceanTheme = oceanTheme;
    return () => {
      delete document.body.dataset.oceanTheme;
    };
  }, [oceanTheme]);

  useEffect(() => {
    return () => {
      if (audioRef.current?.ctx) {
        audioRef.current.ctx.close();
        audioRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    /* ---------- Pointing hand cursor ---------- */
    const style = document.createElement('style');
    style.id = 'flower-cursor-style';
    style.textContent = `* { cursor: pointer !important; }`;
    document.head.appendChild(style);

    /* ---------- Scroll-to-top visibility ---------- */
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    /* ---------- AOS-like reveal on scroll ---------- */
    const aosEls = document.querySelectorAll('[data-aos]');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            const delay = parseInt(el.dataset.aosDelay || '0', 10);
            setTimeout(() => {
              el.style.transition = 'opacity 0.7s ease, transform 0.7s ease';
              el.style.opacity = '1';
              el.style.transform = 'none';
            }, delay);
            observer.unobserve(el);
          }
        });
      },
      { threshold: 0.12 }
    );

    aosEls.forEach((el) => {
      const type = el.dataset.aos;
      if (type === 'fade-up') el.style.transform = 'translateY(40px)';
      if (type === 'fade-down') el.style.transform = 'translateY(-40px)';
      if (type === 'fade-left') el.style.transform = 'translateX(40px)';
      if (type === 'fade-right') el.style.transform = 'translateX(-40px)';
      if (type === 'zoom-in') el.style.transform = 'scale(0.85)';
      el.style.opacity = '0';
      observer.observe(el);
    });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      observer.disconnect();
      document.getElementById('flower-cursor-style')?.remove();
    };
  }, []);

  return (
    <>
      <ChristmasSplash />
      <NewYearSplash />

      <PondBackground theme={oceanTheme} />

      <Navbar oceanTheme={oceanTheme} onCycleTheme={cycleOceanTheme} />

      <main>
        <Hero />
        <About />
        <Education />
        <TechStack />
        <Projects />
        <Contact />
      </main>

      <Footer />

      <button
        type="button"
        className={`ocean-sound-btn${soundOn ? ' is-playing' : ''}`}
        aria-label={soundOn ? 'ปิดเสียงคลื่นทะเล' : 'เปิดเสียงคลื่นทะเล'}
        title={soundOn ? 'ปิดเสียงคลื่นทะเล' : 'เปิดเสียงคลื่นทะเล'}
        onClick={toggleOceanSound}
      >
        <i className={soundOn ? 'fa-solid fa-volume-high' : 'fa-solid fa-volume-xmark'} />
      </button>

      <button
        type="button"
        className={`scroll-top${showScrollTop ? ' visible' : ''}`}
        aria-label="Scroll to top"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      >
        <i className="fa-solid fa-chevron-up" />
      </button>
    </>
  );
}
