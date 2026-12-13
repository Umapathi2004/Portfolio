import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowDown, faArrowLeft, faArrowRight, faEnvelope, faFileLines, faPaperPlane, faPhone, faUserGroup, faSchool, faIndustry, faLocationDot, faHelmetSafety, faHeartPulse } from '@fortawesome/free-solid-svg-icons';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Toaster, toast } from 'sonner';
import work from './Work.json';
import { profileLinks } from './profiles';
import { useGlitchLetters } from './useGlitchLetters';
import { ResumeDownload } from './ResumeDownload';

const projectIcons = {
  "introme": faUserGroup,
  "klasguru": faSchool,
  "kajupro": faIndustry,
  "eatta": faLocationDot,
  "mineone": faHelmetSafety,
  "synapse-md": faHeartPulse,
};

const skills = [
  ['Frontend', 'Angular', 'TypeScript', 'Responsive web UI'],
  ['Backend', 'Go (Golang)', 'REST APIs', 'PostgreSQL', 'MongoDB', 'Redis'],
  ['Mobile & tools', 'Flutter', 'Firebase Cloud Messaging', 'Docker', 'Ubuntu Linux'],
];

const featuredInterval = 6000;
const projectCount = work.length;
// Each cube face clips the corresponding rectangle from a full-sized card.
function flipProjectTiles(container, previous, current, direction) {
  const width = container.clientWidth;
  const height = container.clientHeight;
  if (!width || !height) return;

  const columns = Math.max(1, Math.round(width / 46));
  const rows = Math.max(1, Math.round(height / (width / columns)));
  const overlay = document.createElement('div');
  overlay.className = 'featured-cubes';
  overlay.inert = true;
  overlay.setAttribute('aria-hidden', 'true');
  const animations = [];

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      const x = Math.round(col * width / columns);
      const y = Math.round(row * height / rows);
      const tileWidth = Math.round((col + 1) * width / columns) - x;
      const tileHeight = Math.round((row + 1) * height / rows) - y;
      const depth = tileHeight / 2;
      const tile = document.createElement('div');
      tile.className = 'featured-cube';
      Object.assign(tile.style, { left: x + 'px', top: y + 'px', width: tileWidth + 'px', height: tileHeight + 'px' });
      tile.style.setProperty('--cube-depth', depth + 'px');
      tile.style.setProperty('--cube-half-width', tileWidth / 2 + 'px');

      for (const [card, angle] of [[previous, 0], [current, -90]]) {
        const face = document.createElement('div');
        face.className = 'featured-cube-face';
        face.style.transform = `rotateX(${angle}deg) translateZ(${depth}px)`;
        const slice = card.cloneNode(true);
        Object.assign(slice.style, { position: 'absolute', width: width + 'px', left: -x + 'px', top: -y + 'px' });
        face.append(slice);
        tile.append(face);
      }
      overlay.append(tile);
      const order = direction === 'forward' ? col : columns - 1 - col;
      // Four beats travel across the card; lower rows follow each beat slightly later.
      const wavePosition = (order + row * .6) / Math.max(1, columns - 1 + (rows - 1) * .6);
      const beat = Math.min(3, Math.floor(wavePosition * 4));
      const phase = (row + col) % 2;
      const tilt = phase ? -10 : 10;
      const pose = (angle, yaw, scale) =>
        `perspective(260px) translateZ(-${depth}px) scale3d(${scale}, ${scale}, ${scale}) rotateY(${yaw}deg) rotateX(${angle}deg)`;
      animations.push(tile.animate(
        [
          { transform: pose(0, 0, 1) },
          { transform: pose(45, tilt, .88) },
          { transform: pose(90, 0, 1) },
        ],
        {
          duration: 320,
          delay: beat * 88 + wavePosition * 96,
          easing: 'ease-in-out',
          fill: 'both',
        }
      ));
    }
  }
  container.append(overlay);
  Promise.allSettled(animations.map(animation => animation.finished)).then(() => overlay.remove());
  return () => {
    animations.forEach(animation => animation.cancel());
    overlay.remove();
  };
}

function stepProject(index, amount) {
  return { index: (index + amount + projectCount) % projectCount, direction: amount < 0 ? 'backward' : 'forward' };
}

function FeaturedWork() {
  const [{ index: activeIndex, direction }, setSlide] = useState({ index: 0, direction: 'initial' });
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [playing, setPlaying] = useState(!reducedMotion);
  const project = work[activeIndex];
  const rotating = playing && !focused;

  const slideRef = useRef(null);
  const previousCard = useRef(null);
  useLayoutEffect(() => {
    const current = slideRef.current;
    const previous = previousCard.current;
    previousCard.current = current.cloneNode(true);
    if (direction === 'initial' || reducedMotion || !previous || !current.animate) return;
    return flipProjectTiles(current.parentElement, previous, current, direction);
  }, [project.id, direction, reducedMotion]);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = (event) => {
      setReducedMotion(event.matches);
      if (event.matches) setPlaying(false);
    };
    preference.addEventListener('change', updatePreference);
    return () => preference.removeEventListener('change', updatePreference);
  }, []);

  useEffect(() => {
    if (!rotating) return;
    const timeout = window.setTimeout(() => setSlide(({ index }) => stepProject(index, 1)), featuredInterval);
    return () => window.clearTimeout(timeout);
  }, [activeIndex, rotating]);

  function moveProject(amount) {
    setSlide(({ index }) => stepProject(index, amount));
  }

  return (
    <aside className="featured-work" aria-labelledby="featured-title" aria-roledescription="carousel">
      <div className="featured-header">
        <h2 id="featured-title">Featured work</h2>
        <button type="button" className="featured-play" onClick={() => setPlaying((value) => !value)}
            aria-label={playing ? 'Pause featured work rotation' : 'Play featured work rotation'}>
            {playing ? 'Pause' : 'Play'}
        </button>
      </div>
      <div className="featured-slides" aria-live={rotating ? 'off' : 'polite'} aria-atomic="true">
        <div key={project.id} ref={slideRef} className="featured-slide" data-direction={direction} role="group" aria-roledescription="slide"
          aria-label={`${activeIndex + 1} of ${projectCount}`}>
          <span className="featured-icon" aria-hidden="true"><FontAwesomeIcon icon={projectIcons[project.id]} /></span>
          <div className="featured-label">
            <p className="featured-category">{project.category}</p>
            <h3>{project.name}</h3>
            <p>{project.highlight}</p>
            <Link to={`/CaseStudy?id=${project.id}`} aria-label={`View case study for ${project.name}`}
              onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}>
              View case study <FontAwesomeIcon icon={faArrowRight} />
            </Link>
          </div>
        </div>
      </div>
      <div className="featured-controls">
        <span className="featured-position" aria-hidden="true">{activeIndex + 1} / {projectCount}</span>
        <div className="featured-arrows">
          <button className="icon-button" type="button" aria-label="Previous featured project" onClick={() => moveProject(-1)}><FontAwesomeIcon icon={faArrowLeft} /></button>
          <button className="icon-button" type="button" aria-label="Next featured project" onClick={() => moveProject(1)}><FontAwesomeIcon icon={faArrowRight} /></button>
        </div>
      </div>
    </aside>
  );
}

function HeroTitle() {
  const [greeting, name] = useGlitchLetters('Hi, I’m\nUmapathi.');
  return (
    <h1 id="hero-title" aria-label="Hi, I’m Umapathi.">
      <span aria-hidden="true">{greeting}</span><br />
      <strong aria-hidden="true">{name}</strong>
    </h1>
  );
}

function Hero() {
  return (
    <section className="hero-section" aria-labelledby="hero-title">
      <div className="shell hero">
        <div className="hero-copy">
          <p className="eyebrow"><span className="status-dot" /> Full-Stack Software Engineer</p>
          <HeroTitle />
          <p className="hero-description">I build web and mobile software that helps people find the right connections, work offline, and run complex operations.</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#projects">Explore my work <FontAwesomeIcon icon={faArrowDown} /></a>
            <a className="button button-outline" href="#contact">Get in touch</a>
          </div>
          <div className="hero-links">
            <Link to="/resume"><FontAwesomeIcon icon={faFileLines} /> View resume</Link>
            <ResumeDownload />
            {profileLinks.slice(0, 2).map(({ name, url, icon }) => (
              <a key={name} href={url} target="_blank" rel="noopener noreferrer"><FontAwesomeIcon icon={icon} /> {name}</a>
            ))}
          </div>
        </div>
        <FeaturedWork />
      </div>
    </section>
  );
}

function Projects() {
  const letters = useGlitchLetters('Project experience');
  return (
    <section className="section projects-section" id="projects" aria-labelledby="projects-title">
      <div className="shell">
        <div className="section-heading" data-reveal>
          <h2 id="projects-title" aria-label="Project experience">
            <span aria-hidden="true">{letters}</span>
          </h2>
          <p>Six client projects across web, backend, and mobile development.</p>
        </div>
        <div className="project-grid">
          {work.map((project) => (
            <article className="project-card" data-reveal key={project.id}>
              <div className="project-art" aria-hidden="true">
                <span className="project-mark"><FontAwesomeIcon icon={projectIcons[project.id]} /></span>
              </div>
              <div className="project-copy">
                <p className="project-category">{project.category}</p>
                <h3><Link to={`/CaseStudy?id=${project.id}`}>{project.name}<FontAwesomeIcon icon={faArrowRight} /></Link></h3>
                <p>{project.summary}</p>
                <ul className="tags" aria-label="Highlighted technologies">
                  {project.tools.slice(0, 3).map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function About() {
  const letters = useGlitchLetters('About me');
  return (
    <section className="section about-section shell" id="about" aria-labelledby="about-title">
      <div className="section-heading" data-reveal>
        <h2 id="about-title" aria-label="About me">
          <span aria-hidden="true">{letters}</span>
        </h2>
      </div>
      <div className="about-grid">
        <div data-reveal>
          <p className="about-lead">I’m a full-stack engineer with 2 years of experience at KriyaTec IT Systems Private Limited.</p>
          <p className="muted">My work spans responsive Angular interfaces, Go APIs, and cross-platform Flutter apps. I’ve built AI-powered search, offline-first attendance tools, and ERP workflows for manufacturing and mining.</p>
          <h3 className="about-heading">Experience</h3>
          <ol className="timeline">
            <li><strong>Software Engineer</strong><span>Apr 2025 – Present</span></li>
            <li><strong>Software Engineer Intern</strong><span>Dec 2024 – Mar 2025</span></li>
          </ol>
          <h3 className="about-heading">Education</h3>
          <p className="education-title">B.Sc. in Computer Science</p>
          <p className="muted">L.N. Government College, Ponneri · 2021–2024</p>
        </div>
        <div className="skills-panel" data-reveal>
          <h3>Technical skills</h3>
          {skills.map(([group, ...items]) => (
            <div className="skills-group" key={group}>
              <h4>{group}</h4>
              <ul className="tags">{items.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
          ))}
          <p className="learning"><span className="status-dot" /> Currently learning <strong>n8n workflow automation</strong></p>
        </div>
      </div>
    </section>
  );
}

function Contact() {
  const letters = useGlitchLetters('Let’s talk');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setSubmitting(true);
    try {
      const response = await fetch('https://formspree.io/f/xpwawpvg', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Contact submission failed');
      form.reset();
      toast.success('Message sent.');
    } catch {
      toast.error('The message could not be sent. Please try again or email me directly.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="section contact-section" id="contact" aria-labelledby="contact-title">
      <div className="shell contact-grid">
        <div className="section-heading" data-reveal>
          <h2 id="contact-title" aria-label="Let’s talk">
            <span aria-hidden="true">{letters}</span>
          </h2>
          <p>Have a role, project, or collaboration in mind? Send me a message.</p>
          <a className="contact-email" href="mailto:umapathi1014@gmail.com"><FontAwesomeIcon icon={faEnvelope} /> umapathi1014@gmail.com</a>
          <a className="contact-phone" href="tel:+917094350136"><FontAwesomeIcon icon={faPhone} /> +91 7094350136</a>
        </div>
        <form className="contact-form" data-reveal onSubmit={handleSubmit}>
          <label>Name<input name="name" autoComplete="name" required /></label>
          <label>Email<input name="email" type="email" autoComplete="email" required /></label>
          <label>Message<textarea name="message" rows="5" required /></label>
          <button type="submit" className="button button-primary" disabled={submitting}>{submitting ? 'Sending…' : 'Send message'} <FontAwesomeIcon icon={faPaperPlane} /></button>
        </form>
      </div>
    </section>
  );
}

export function Home() {
  const main = useRef(null);

  useEffect(() => {
    if (!window.IntersectionObserver || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.12 });
    for (const item of main.current.querySelectorAll('[data-reveal]')) observer.observe(item);
    return () => observer.disconnect();
  }, []);

  return (
    <main id="main-content" ref={main} tabIndex={-1}>
      <Hero />
      <About />
      <Projects />
      <Contact />
      <Toaster richColors />
    </main>
  );
}
