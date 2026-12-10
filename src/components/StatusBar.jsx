import { useEffect, useRef, useState } from 'react';
import { SECTIONS } from './Fzf';

const LABELS = { home: '~' };
const clock = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

export default function StatusBar({ active, theme, go, onTheme, onSearch, inert }) {
  const [time, setTime] = useState(clock);
  const listRef = useRef(null);

  // Keep the active window visible when the bar scrolls sideways on small screens.
  useEffect(() => {
    const list = listRef.current;
    const link = list?.querySelector('.is-active');
    if (!list || !link || list.scrollWidth <= list.clientWidth) return;
    list.scrollTo({ left: link.offsetLeft - list.clientWidth / 2 + link.offsetWidth / 2 });
  }, [active]);
  useEffect(() => {
    const id = setInterval(() => setTime(clock()), 15000);
    return () => clearInterval(id);
  }, []);

  return (
    <nav className="tmux" aria-label="Sections" inert={inert}>
      <span className="tmux__session" aria-hidden="true">
        [bryanos]
      </span>
      <ul className="tmux__windows" ref={listRef}>
        {SECTIONS.map(([id], i) => (
          <li key={id}>
            <a
              href={`#${id}`}
              className={active === id ? 'is-active' : undefined}
              aria-current={active === id ? 'location' : undefined}
              onClick={(e) => {
                e.preventDefault();
                go(id);
              }}
            >
              <span aria-hidden="true">{i}:</span>
              {LABELS[id] ?? id}
              {id === 'home' && <span className="sr-only">top</span>}
              <span aria-hidden="true">{active === id ? '*' : ' '}</span>
            </a>
          </li>
        ))}
      </ul>
      <span className="tmux__right">
        <button type="button" onClick={onSearch} aria-keyshortcuts="Control+K">
          <span aria-hidden="true">^K </span>search
        </button>
        <button type="button" onClick={onTheme}>
          <span className="tmux__theme-label">theme:</span>
          {theme}
          <span className="sr-only">, switch to the next theme</span>
        </button>
        <time className="tmux__clock">{time}</time>
      </span>
    </nav>
  );
}
