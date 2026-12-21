import React, { useEffect, useState } from 'react';

const navItems = [
  { href: '#hero', id: 'hero', label: 'Home' },
  { href: '#about', id: 'about', label: 'About' },
  { href: '#education', id: 'education', label: 'Education' },
  { href: '#skills', id: 'skills', label: 'Skills' },
  { href: '#projects', id: 'projects', label: 'Projects' },
  { href: '#contact', id: 'contact', label: 'Contact' },
];

const OCEAN_THEMES = {
  day: { icon: 'fa-solid fa-sun', label: 'Day' },
  sunset: { icon: 'fa-solid fa-cloud-sun', label: 'Sunset' },
  moonlight: { icon: 'fa-solid fa-moon', label: 'Moon' },
};

export default function Navbar({ oceanTheme = 'day', onCycleTheme }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState('hero');

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);

      const sections = document.querySelectorAll('section[id]');
      let current = 'hero';
      sections.forEach((sec) => {
        if (window.scrollY >= sec.offsetTop - 120) {
          current = sec.id;
        }
      });
      setActiveId(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLinkClick = (e, href) => {
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 72;
      window.scrollTo({ top, behavior: 'smooth' });
    }
    setMenuOpen(false);
  };

  return (
    <nav className={`navbar${scrolled ? ' scrolled' : ''}`}>
      <div className="container nav-inner">
        <a
          href="#hero"
          className="nav-logo"
          onClick={(e) => handleLinkClick(e, '#hero')}
        >
          WASHI
        </a>

        <ul className={`nav-links${menuOpen ? ' open' : ''}`}>
          {navItems.map((item) => (
            <li key={item.id}>
              <a
                href={item.href}
                className={activeId === item.id ? 'active' : ''}
                onClick={(e) => handleLinkClick(e, item.href)}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="nav-actions">
          <button
            type="button"
            className={`ocean-theme-btn theme-${oceanTheme}`}
            onClick={onCycleTheme}
            title="เปลี่ยนบรรยากาศทะเล (Day / Sunset / Moonlight)"
            aria-label="Toggle ocean atmosphere"
          >
            <i className={OCEAN_THEMES[oceanTheme]?.icon || 'fa-solid fa-sun'} />
            <span>{OCEAN_THEMES[oceanTheme]?.label || 'Day'}</span>
          </button>

          <button
            type="button"
            className={`nav-hamburger${menuOpen ? ' open' : ''}`}
            aria-label="Menu"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>
    </nav>
  );
}
