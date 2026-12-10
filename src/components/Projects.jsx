import { useState } from 'react';
import { projects, tracks } from '../data/projects';
import { useActions } from '../lib/actions';
import Section from './Section';
import { Ext } from './ui';

export function filterProjects(track) {
  if (track === 'all') return projects;
  if (track === 'featured') return projects.filter((p) => p.featured);
  return projects.filter((p) => p.track === track);
}

function Card({ p }) {
  const { openProject } = useActions();
  const extra = p.stack.length - 5;
  return (
    <article className="card">
      <header className="card__bar">
        <span className="card__path">~/projects/{p.id}</span>
        <span className="card__year">{p.year}</span>
      </header>
      <h3 className="card__title">
        <button type="button" className="card__open" onClick={() => openProject(p.id)}>
          {p.name}
        </button>
      </h3>
      <p className="card__tagline">{p.tagline}</p>
      <p className="card__summary">{p.summary}</p>
      <ul className="tags" aria-label="Stack">
        {p.stack.slice(0, 5).map((s) => (
          <li key={s}>{s}</li>
        ))}
        {extra > 0 && <li className="tags__more">+{extra}</li>}
      </ul>
      <footer className="card__links">
        <button type="button" className="link" onClick={() => openProject(p.id)}>
          less README<span className="sr-only"> of {p.name}</span>
        </button>
        {p.repo && (
          <Ext href={p.repo} className="link">
            repo<span className="sr-only"> of {p.name}</span>
          </Ext>
        )}
        {p.demo && (
          <Ext href={p.demo} className="link">
            demo<span className="sr-only"> of {p.name}</span>
          </Ext>
        )}
        {p.private && <span className="badge">private repo</span>}
        {p.coursework && <span className="badge">course project</span>}
      </footer>
    </article>
  );
}

export default function Projects() {
  const [track, setTrack] = useState('featured');
  const list = filterProjects(track);
  const cmd = track === 'all' ? 'ls -la ~/projects' : `ls ~/projects --${tracks.find((t) => t.id === track).label}`;

  return (
    <Section id="projects" cmd={cmd} label="Projects">
      <div className="chips" role="group" aria-label="Filter projects">
        {tracks.map((t) => (
          <button key={t.id} type="button" className="chip" aria-pressed={track === t.id} onClick={() => setTrack(t.id)}>
            --{t.label}
          </button>
        ))}
      </div>
      <p className="c-muted" aria-live="polite">
        total {list.length}
      </p>
      <div className="cards">
        {list.map((p) => (
          <Card key={p.id} p={p} />
        ))}
      </div>
    </Section>
  );
}
