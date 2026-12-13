import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useGlitchLetters } from './useGlitchLetters';
import { characters } from './spiderCharacters';
import './ScrollToTop.css';

function nextCharacter(previous) {
  const choices = characters.filter(character => character !== previous);
  return choices[Math.floor(Math.random() * choices.length)];
}

function costume(name) {
  const redMask = (
    <g fill="#e83948" stroke="#20192e" strokeWidth="5" strokeLinejoin="round">
      <path d="M165 244Q171 197 236 164Q295 183 311 251Q298 304 249 318Q173 301 165 244Z" />
      <path d="M238 171L253 237L244 314M174 218L253 237L299 215M182 284L253 237L299 280M203 191Q238 209 271 186M190 291Q241 265 292 290M216 305Q229 267 218 244L197 200M275 301Q272 264 279 242L277 198" fill="none" strokeWidth="2.5" />
      <path d="M182 207Q222 214 246 239Q236 270 205 259Q183 249 182 207ZM261 236Q273 208 284 205Q294 246 277 251Q266 252 261 236Z" fill="white" strokeWidth="8" />
    </g>
  );
  switch (name) {
    case 'Peter':
      return redMask;
    case 'Peter B':
      return (
        <g>
          {redMask}
          <path d="M192 303Q243 331 283 305L277 334Q240 356 194 326Z" fill="#ffbb48" stroke="#281d32" strokeWidth="5" />
        </g>
      );
    case 'Ham':
      return (
        <g stroke="#401631" strokeWidth="5" fill="#ff819d">
          {redMask}
          <path d="M156 203Q95 135 115 214L131 192L145 221Z M260 164Q314 119 302 187L291 169L280 186Z" />
          <ellipse cx="249" cy="272" rx="31" ry="21" />
          <path d="M238 265V277M259 265V277" strokeWidth="8" strokeLinecap="round" />
        </g>
      );
    case 'Noir':
      return (
        <g fill="#252434" stroke="#11101c" strokeWidth="6">
          <path d="M135 200L155 141Q191 126 213 145Q242 127 265 148L286 183Z" />
          <path d="M111 206Q195 173 311 180Q322 196 260 200L132 219Q97 218 111 206Z" />
          <path d="M245 232H263" />
          <g fill="#b9c7dc" strokeWidth="10">
            <ellipse cx="214" cy="234" rx="33" ry="29" />
            <ellipse cx="277" cy="225" rx="19" ry="25" />
          </g>
          <path d="M199 218L220 247M269 214L281 233" stroke="white" />
        </g>
      );
    case 'Miles':
      return (
        <g stroke="#16172a" strokeWidth="8">
          <path d="M136 265Q115 177 213 155Q273 142 303 223" fill="none" strokeWidth="17" />
          <rect x="114" y="222" width="52" height="79" rx="24" fill="#fc3849" />
          <path d="M126 262H134L141 246L147 274L155 260" fill="none" stroke="white" strokeWidth="5" />
        </g>
      );
    default:
      return null;
  }
}

function renderClimber(character) {
  const { art, frame, body, arm } = character;
  return (
    <div className="web-climber" aria-hidden="true">
      <svg className="web-hero" viewBox={frame.join(' ')}>
        <defs>
          <image id="climber-art" href={art.src} width={art.width} height={art.height} />
          <clipPath id="climber-body"><path d={body} /></clipPath>
          <clipPath id="climber-arm"><path d={arm} /></clipPath>
        </defs>
        <g className="climber-pose">
          <g style={{ filter: character.filter }}>
            <g className="climber-arm">
              <use href="#climber-art" clipPath="url(#climber-arm)" />
            </g>
            <use href="#climber-art" clipPath="url(#climber-body)" />
          </g>
          {costume(character.name)}
        </g>
      </svg>
      <svg className="web-silk" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path className="web-core" />
        <path className="web-fiber" />
        <path className="web-fiber" />
        <g className="web-anchor">
          <g className="web-impact">
            <path stroke="#00d9ee" d="M-56 -7L-78 -10M-35 21L-49 32M28 24L42 37M54 4L73 7" />
            <path stroke="#ff3577" d="M-52 10L-66 15M-11 30L-15 46M46 15L59 21" />
          </g>
          <path d="M0 0L-48 -26M0 0L-19 -39M0 0L9 -35M0 0L46 -22M0 0L34 8M0 0L12 22M0 0L-25 15M0 0L-39 -5" />
          <path d="M-36 -19Q-19 -12 -13 -27Q-4 -16 6 -25Q11 -10 31 -15Q18 -5 25 6Q11 3 8 15Q0 6 -17 10Q-13 -2 -27 -3Q-19 -9 -36 -19Z M-15 -8Q-6 -6 -6 -12Q0 -6 3 -12Q4 -3 15 -7Q8 -2 13 3Q5 1 4 8Q0 3 -8 5Q-7 0 -15 -2Z" />
        </g>
      </svg>
    </div>
  );
}

function ease(value) {
  return value * value * (3 - 2 * value);
}

function drawWeb(stage, character) {
  const { frame, shoulder, hand, swing } = character;
  const base = frame[1] + frame[3];
  const fingertip = new DOMPoint(...hand);
  const pose = stage.querySelector('.climber-pose');

  const arm = stage.querySelector('.climber-arm');
  const core = stage.querySelector('.web-core');
  const fibers = stage.querySelectorAll('.web-fiber');
  const anchor = stage.querySelector('.web-anchor');
  const impact = stage.querySelector('.web-impact');

  return elapsed => {
    const phase = (from, duration) => Math.min(1, Math.max(0, (elapsed - from) / duration));
    const windup = Math.sin(Math.PI * phase(100, 210));
    const shot = phase(300, 205);
    const hit = phase(505, 240);
    const tug = ease(phase(550, 340));
    const regrip = ease(phase(870, 160));
    const finish = ease(phase(1010, 380));
    const release = ease(phase(1400, 200));
    // The arm resets between pulls while the page keeps its upward momentum.
    const tension = (.72 * tug - .42 * regrip + .7 * finish) * (1 - release);
    const crouch = .07 * windup + .12 * tension;
    pose.setAttribute('transform', `translate(0 ${base}) skewX(${Math.sign(swing) * tension * 4}) scale(1 ${1 - crouch}) translate(0 ${-base})`);
    arm.setAttribute('transform', `rotate(${swing * (windup * .35 + tension)} ${shoulder.join(' ')})`);
    const scroll = .5 * tug + .13 * ease(phase(730, 490)) + .37 * finish;
    if (shot === 0 || release === 1) return scroll;

    const { x, y } = fingertip.matrixTransform(arm.getScreenCTM());
    const anchorX = window.innerWidth - Math.min(170, window.innerWidth * .28);
    const reach = shot * (1 - release);
    const dx = (anchorX - x) * reach;
    const dy = (22 - y) * reach;
    // A travelling ripple loses amplitude as the strands come under tension.
    const slack = 14 * (1 - hit) + 3 * (1 - tension) + 10 * release;
    function strand(offset) {
      let path = `M${x} ${y}`;
      for (let i = 1; i <= 48; i++) {
        const t = i / 48;
        const wave = slack * Math.sin(t * 13 - elapsed * .024);
        const twist = offset * Math.cos(t * 20 + elapsed * .006);
        const bend = (wave + twist) * Math.sin(t * Math.PI) * reach;
        path += ` L${x + dx * t + bend} ${y + dy * t}`;
      }
      return path;
    }
    core.setAttribute('d', strand(0));
    fibers[0].setAttribute('d', strand(2.2));
    fibers[1].setAttribute('d', strand(-1.8));
    const spread = Math.max(0, (reach - .90) * 10) * (1 + .22 * Math.sin(hit * Math.PI));
    impact.setAttribute('opacity', 1 - hit);
    impact.setAttribute('transform', `scale(${.65 + hit * .65})`);
    anchor.setAttribute('transform', `translate(${x + dx} ${y + dy}) scale(${spread})`);
    return scroll;
  };
}

function ScrollArrow() {
  const arrow = useGlitchLetters('↑');
  return (
    <span className="scroll-arrow" aria-hidden="true">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 11L12 4L19 11M12 4V20" />
      </svg>
      {arrow}
    </span>
  );
}

export function ScrollToTop() {
  const { key } = useLocation();
  const [visible, setVisible] = useState(false);
  const [character, setCharacter] = useState(null);
  const previousCharacter = useRef(null);
  const stage = useRef(null);

  useEffect(() => {
    for (const src of new Set(characters.map(item => item.art.src))) {
      const artwork = new Image();
      artwork.src = src;
    }

    function updateVisibility() {
      setVisible(window.scrollY > 240);
    }
    updateVisibility();
    window.addEventListener('scroll', updateVisibility, { passive: true });
    return () => window.removeEventListener('scroll', updateVisibility);
  }, []);

  useEffect(() => {
    if (!character) return;
    const startY = window.scrollY;
    const updateWeb = drawWeb(stage.current, character);
    const start = performance.now();
    let frame;

    function cancel() {
      cancelAnimationFrame(frame);
      setCharacter(null);
    }

    function animate(now) {
      const elapsed = now - start;
      const progress = updateWeb(elapsed);
      if (progress > 0) window.scrollTo({ top: startY * (1 - progress), behavior: 'instant' });
      if (elapsed < 1800) {
        frame = requestAnimationFrame(animate);
      } else {
        setCharacter(null);
        document.getElementById('main-content')?.focus({ preventScroll: true });
      }
    }

    frame = requestAnimationFrame(animate);
    const interrupts = ['wheel', 'touchstart', 'pointerdown', 'keydown', 'popstate'];
    for (const event of interrupts) window.addEventListener(event, cancel, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      for (const event of interrupts) window.removeEventListener(event, cancel);
    };
  }, [character]);

  useEffect(() => setCharacter(null), [key]);

  function scrollUp() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      document.getElementById('main-content')?.focus({ preventScroll: true });
    } else {
      previousCharacter.current = nextCharacter(previousCharacter.current);
      setCharacter(previousCharacter.current);
    }
  }

  if (character) return <div ref={stage} className="web-stage">{renderClimber(character)}</div>;
  if (!visible) return null;
  return (
    <button type="button" className="scroll-top" onClick={scrollUp} aria-label="Scroll to top" title="Scroll to top">
      <ScrollArrow />
    </button>
  );
}
