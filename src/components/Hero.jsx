import { useEffect, useState } from 'react';
import { profile } from '../data/profile';
import { allSkills } from '../data/skills';
import { projects } from '../data/projects';
import { useActions } from '../lib/actions';
import { useReducedMotion } from '../lib/hooks';
import Section from './Section';
import { Run } from './ui';

const GLYPHS = {
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
};
const WORD = 'BRYAN';
const COLS = WORD.length * 6 - 1;
const CELLS = Array.from({ length: 7 * COLS }, (_, i) => {
  const r = Math.floor(i / COLS);
  const c = i % COLS;
  const lit = c % 6 < 5 && GLYPHS[WORD[Math.floor(c / 6)]][r][c % 6] === '1';
  return { lit, c };
});

export function PixelLogo() {
  return (
    <div className="pixel-logo" role="img" aria-label="BRYAN" style={{ '--cols': COLS }}>
      {CELLS.map(({ lit, c }, i) => (
        <span key={i} className={lit ? 'on' : undefined} style={lit ? { '--x': c / (COLS - 1) } : undefined} />
      ))}
    </div>
  );
}

export function Neofetch() {
  const { theme } = useActions();
  const years = new Date().getFullYear() - profile.codingSince;
  const rows = [
    ['OS', 'BryanOS 2.0 (portfolio edition)'],
    ['Role', profile.role],
    ['Focus', 'Next.js · Node.js · AI features'],
    ['Uptime', `${years} years of code (since ${profile.codingSince})`],
    ['Packages', `${allSkills.length} tools, ${projects.length} projects`],
    ['Education', 'OC Web Dev (Bac+2), AI Dev (Bac+3/4, ongoing)'],
    ['AI', 'Mistral · Claude · LlamaIndex · Hugging Face'],
    ['Shell', 'zsh, interactive (scroll down)'],
    ['Locale', 'fr_FR.UTF-8'],
    ['Theme', theme],
  ];
  return (
    <div className="neofetch">
      <PixelLogo />
      <div className="neofetch__info">
        <p className="neofetch__title">
          <span className="c-accent">{profile.user}</span>@<span className="c-accent">{profile.host}</span>
        </p>
        <p className="neofetch__rule" aria-hidden="true">
          {'-'.repeat(profile.user.length + profile.host.length + 1)}
        </p>
        <dl className="neofetch__rows">
          {rows.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <div className="neofetch__palette" aria-hidden="true">
          {['fg', 'red', 'green', 'yellow', 'blue', 'accent', 'cyan', 'muted'].map((c) => (
            <span key={c} style={{ background: `var(--${c})` }} />
          ))}
        </div>
      </div>
    </div>
  );
}

function RoleTyper() {
  const reduced = useReducedMotion();
  const [i, setI] = useState(0);
  const [n, setN] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const word = profile.roles[i % profile.roles.length];

  useEffect(() => {
    if (reduced) return undefined;
    let delay = deleting ? 35 : 70;
    if (!deleting && n === word.length) delay = 1800;
    if (deleting && n === 0) delay = 300;
    const id = setTimeout(() => {
      if (!deleting && n === word.length) setDeleting(true);
      else if (deleting && n === 0) {
        setDeleting(false);
        setI((x) => x + 1);
      } else setN((x) => x + (deleting ? -1 : 1));
    }, delay);
    return () => clearTimeout(id);
  }, [n, deleting, word, reduced]);

  return (
    <p className="hero__role">
      <span className="c-green" aria-hidden="true">{'> '}</span>
      <span aria-hidden="true">{reduced ? profile.roles[0] : word.slice(0, n)}</span>
      <span className="cursor" aria-hidden="true" />
      <span className="sr-only">{profile.roles.join(', ')}</span>
    </p>
  );
}

export default function Hero({ notice }) {
  const { openFzf, go } = useActions();
  return (
    <Section id="home" cmd="neofetch" label="Introduction" heading={false} className="hero">
      {notice && (
        <p className="notice">
          zsh: no such file or directory: {notice}. Here is the home page instead.
        </p>
      )}
      <Neofetch />
      <div className="hero__intro">
        <h1 className="hero__title">
          Hi, I&apos;m <span className="hero__name">Bryan</span>.
          <span className="sr-only"> Full-stack JavaScript and TypeScript developer.</span>
        </h1>
        <RoleTyper />
        <p className="hero__lead">
          I build web apps end to end (interface, API, database, deployment) and give them a few AI
          superpowers when it makes sense.
        </p>
        <div className="hero__actions">
          <button type="button" className="btn btn--primary" onClick={() => go('projects')}>
            ls projects/
          </button>
          <button type="button" className="btn" onClick={() => go('about')}>
            cat about.md
          </button>
          <button type="button" className="btn" onClick={() => go('contact')}>
            ./contact
          </button>
          <button type="button" className="btn btn--ghost" onClick={openFzf}>
            <kbd>Ctrl</kbd>
            <kbd>K</kbd> search
          </button>
        </div>
        <p className="hero__hint">
          <span className="c-muted"># everything here is a real shell: type </span>
          <Run cmd="help" />
          <span className="c-muted"> at the bottom, or press </span>
          <kbd>/</kbd>
          <span className="c-muted"> to jump there.</span>
        </p>
      </div>
    </Section>
  );
}
