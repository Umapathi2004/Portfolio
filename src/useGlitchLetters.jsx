import { Fragment, useEffect, useRef, useState } from 'react';
import { useTheme } from './useTheme';

const letterStyles = ['ink', 'outline', 'poster', 'print', 'cutout', 'stripe'];

function randomGlitch(word, index) {
  const neighbors = [index - 1, index + 1].filter(position => word[position]);
  if (Math.random() < .5) neighbors.reverse();
  const positions = [index, ...neighbors.slice(0, Math.floor(Math.random() * 3))];
  const choices = [...letterStyles];
  const styles = {};
  for (const position of positions) {
    const pick = Math.floor(Math.random() * choices.length);
    styles[position] = choices.splice(pick, 1)[0];
  }
  return { word, styles };
}

export function useGlitchLetters(title) {
  const { dark } = useTheme();
  const previousTheme = useRef(dark);
  const [hover, setHover] = useState(null);
  const [burst, setBurst] = useState(null);
  const glitch = hover ?? burst;

  useEffect(() => {
    const changed = previousTheme.current !== dark;
    previousTheme.current = dark;
    setBurst(null);
    if (!changed || !title || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const words = title.split(/\s+/);
    const word = words[Math.floor(Math.random() * words.length)];
    const start = Math.floor(Math.random() * word.length);
    // Let the circular theme reveal reach the heading before the letters move.
    const delay = document.startViewTransition ? 350 : 0;
    const timers = [0, 150, 300].map((offset, step) =>
      window.setTimeout(() => setBurst(randomGlitch(word, (start + step) % word.length)), delay + offset)
    );
    timers.push(window.setTimeout(() => setBurst(null), delay + 820));
    return () => timers.forEach(timer => window.clearTimeout(timer));
  }, [dark, title]);

  return title.split('\n').map(line =>
    line.split(' ').map((word, wordIndex) => (
      <Fragment key={wordIndex}>
        {wordIndex > 0 && ' '}
        <span className="glitch-word">
          {Array.from(word, (letter, index) => (
            <span key={index} className="glitch-letter"
              onPointerEnter={event => {
                if (event.pointerType !== 'touch') setHover(randomGlitch(word, index));
              }}
              onPointerLeave={() => setHover(null)}
              data-style={glitch?.word === word ? glitch.styles[index] : undefined}
              data-letter={letter}>{letter}</span>
          ))}
        </span>
      </Fragment>
    ))
  );
}
