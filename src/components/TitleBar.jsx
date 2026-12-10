import { useEffect, useState } from 'react';

const PATHS = { home: '~', shell: '~', about: '~/about.md', contact: '~/contact.txt' };

/** Window title with a live columns × rows size, like a real terminal emulator. */
export default function TitleBar({ active, termRef }) {
  const [size, setSize] = useState('80×24');

  useEffect(() => {
    const el = termRef.current;
    if (!el) return undefined;
    const probe = document.createElement('span');
    probe.textContent = 'MMMMMMMMMM';
    probe.setAttribute('aria-hidden', 'true');
    probe.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;font:inherit';
    el.appendChild(probe);
    const measure = () => {
      const cw = probe.getBoundingClientRect().width / 10 || 9;
      const lh = parseFloat(getComputedStyle(el).lineHeight) || 24;
      setSize(`${Math.floor(el.clientWidth / cw)}×${Math.floor(window.innerHeight / lh)}`);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener('resize', measure);
    document.fonts?.ready.then(measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
      probe.remove();
    };
  }, [termRef]);

  return (
    <header className="titlebar">
      <span className="titlebar__dots" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <span className="titlebar__title">
        guest@bryanos: {PATHS[active] ?? `~/${active}`} <span className="titlebar__size">— zsh — {size}</span>
      </span>
    </header>
  );
}
