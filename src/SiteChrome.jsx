import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBars, faEnvelope, faMoon, faSun, faXmark } from '@fortawesome/free-solid-svg-icons';
import { useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Link } from 'react-router-dom';
import icon from './assets/icon.png';
import { useTheme } from './useTheme';
import { profileLinks } from './profiles';

export function SiteHeader() {
  const { dark, setDark } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const brandRef = useRef(null);
  const curtainRef = useRef(null);
  const themeTransition = useRef(null);

  function toggleTheme(event) {
    themeTransition.current?.skipTransition();
    if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDark(current => !current);
      return;
    }

    const button = event.currentTarget.getBoundingClientRect();
    const x = button.left + button.width / 2;
    const y = button.top + button.height / 2;
    const radius = Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)));
    const root = document.documentElement;
    root.style.setProperty('--theme-origin', `${x}px ${y}px`);
    root.style.setProperty('--theme-radius', `${radius}px`);
    root.classList.add('theme-revealing');
    const transition = document.startViewTransition(() => flushSync(() => setDark(current => !current)));
    themeTransition.current = transition;
    transition.finished.finally(() => {
      if (themeTransition.current !== transition) return;
      themeTransition.current = null;
      root.classList.remove('theme-revealing');
      root.style.removeProperty('--theme-origin');
      root.style.removeProperty('--theme-radius');
    });
  }

  useLayoutEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const brand = brandRef.current;
    if (motion.matches || !brand.animate || location.pathname !== '/' || location.hash) return;

    const curtain = curtainRef.current;
    const bounds = brand.getBoundingClientRect();
    const dx = (window.innerWidth - bounds.width) / 2 - bounds.left;
    const dy = (window.innerHeight - bounds.height) / 2 - bounds.top;
    const scale = Math.min(2.8, window.innerWidth * .78 / bounds.width);
    const centered = `translate(${dx}px, ${dy}px) scale(${scale})`;
    curtain.hidden = false;
    brand.classList.add('brand-entering');
    const travel = brand.animate([
      { transform: centered, opacity: 0 },
      { transform: centered, opacity: 1, offset: .18 },
      { transform: centered, opacity: 1, offset: .34, easing: 'cubic-bezier(.45, 0, .18, 1)' },
      { transform: 'none', opacity: 1 },
    ], { duration: 1450, fill: 'both' });
    const reveal = curtain.animate([
      { opacity: 1 }, { opacity: 1, offset: .38 }, { opacity: 0 },
    ], { duration: 1450, fill: 'both' });

    function finish() {
      travel.onfinish = null;
      curtain.hidden = true;
      brand.classList.remove('brand-entering');
      travel.cancel();
      reveal.cancel();
      for (const event of ['keydown', 'pointerdown', 'wheel', 'resize']) window.removeEventListener(event, finish);
      motion.removeEventListener('change', finish);
    }
    travel.onfinish = finish;
    for (const event of ['keydown', 'pointerdown', 'wheel', 'resize']) window.addEventListener(event, finish, { passive: true });
    motion.addEventListener('change', finish);
    return finish;
  }, []);

  return (
    <header className="site-header">
      <div ref={curtainRef} className="brand-curtain" aria-hidden="true" hidden />
      <a className="skip-link" href="#main-content">Skip to content</a>
      <div className="shell nav-shell">
        <Link ref={brandRef} className="brand" to="/" onClick={() => setMenuOpen(false)}>
          <img src={icon} alt="" width="35" height="35" />
          Umapathi<span>.</span>
        </Link>
        <button id="menu-toggle" className="icon-button menu-toggle" type="button" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={menuOpen} aria-controls="site-navigation" onClick={() => setMenuOpen(!menuOpen)}>
          <FontAwesomeIcon icon={menuOpen ? faXmark : faBars} />
        </button>
        <nav id="site-navigation" className={menuOpen ? 'site-nav is-open' : 'site-nav'} aria-label="Main navigation"
          onKeyDown={(event) => {
            if (event.key === 'Escape' && menuOpen) {
              setMenuOpen(false);
              document.getElementById('menu-toggle')?.focus();
            }
          }}>
          <Link to="/#about" onClick={() => setMenuOpen(false)}>About</Link>
          <Link to="/#projects" onClick={() => setMenuOpen(false)}>Projects</Link>
          <Link to="/#contact" className="nav-contact" onClick={() => setMenuOpen(false)}><FontAwesomeIcon icon={faEnvelope} /> Contact</Link>
        </nav>
        <button className="icon-button theme-button" type="button" onClick={toggleTheme}
          aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}>
          <FontAwesomeIcon icon={dark ? faSun : faMoon} />
        </button>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell footer-inner">
        <p>© {new Date().getFullYear()} Umapathi</p>
        <div className="footer-links">
          {profileLinks.map(({ name, url, icon }) => (
            <a key={name} href={url} target="_blank" rel="noopener noreferrer"><FontAwesomeIcon icon={icon} /> {name}</a>
          ))}
        </div>
      </div>
    </footer>
  );
}
