import { useState } from 'react';
import { journey } from '../data/journey';
import { byId } from '../data/projects';
import Section from './Section';
import { ProjectLink } from './ui';

const LANE_CLASS = ['lane-a', 'lane-b', 'lane-c'];

function Graph({ text }) {
  return (
    <span className="gitlog__graph" aria-hidden="true">
      {[...text].map((ch, i) => (
        <span key={i} className={ch === '*' ? `${LANE_CLASS[i]} node` : LANE_CLASS[i] ?? ''}>
          {ch}
        </span>
      ))}
    </span>
  );
}

/** Vertical lanes drawn next to an expanded commit, continuing the graph above. */
function Rail({ graph, last }) {
  const lanes = last ? '   ' : graph.replace('*', '|');
  return (
    <span
      className={`gitlog__rail ${lanes[0] === '|' ? 'has-a' : ''} ${lanes[2] === '|' ? 'has-c' : ''}`}
      aria-hidden="true"
    />
  );
}

export function GitLog() {
  const [open, setOpen] = useState(() => new Set(['7be21d0']));
  const lastHash = journey.filter((c) => c.hash).at(-1).hash;
  const toggle = (h) =>
    setOpen((s) => {
      const next = new Set(s);
      if (next.has(h)) next.delete(h);
      else next.add(h);
      return next;
    });

  return (
    <ol className="gitlog">
      {journey.map((c, i) =>
        c.hash ? (
          <li key={c.hash} className="gitlog__commit">
            <button
              type="button"
              className="gitlog__line"
              aria-expanded={open.has(c.hash)}
              onClick={() => toggle(c.hash)}
            >
              <Graph text={c.graph} />
              <span className="gitlog__text">
                <span className="c-yellow">{c.hash}</span>{' '}
                {c.refs.length > 0 && (
                  <span className="gitlog__refs">
                    (
                    {c.refs.map((r, j) => (
                      <span key={r.label}>
                        <span className={`ref ref--${r.type}`}>{r.label}</span>
                        {j < c.refs.length - 1 ? ', ' : ''}
                      </span>
                    ))}
                    ){' '}
                  </span>
                )}
                <span className="c-muted">{c.date}</span> <span className="gitlog__title">{c.title}</span>
              </span>
            </button>
            {open.has(c.hash) && (
              <div className="gitlog__body">
                <Rail graph={c.graph} last={c.hash === lastHash} />
                <div className="gitlog__details">
                  {c.body.map((b) => (
                    <p key={b}>{b}</p>
                  ))}
                  {c.projects.length > 0 && (
                    <p className="gitlog__projects">
                      <span className="c-muted">projects: </span>
                      {c.projects.map((id, j) => (
                        <span key={id}>
                          <ProjectLink id={id}>{byId[id].name}</ProjectLink>
                          {j < c.projects.length - 1 ? <span className="c-muted"> · </span> : null}
                        </span>
                      ))}
                    </p>
                  )}
                </div>
              </div>
            )}
          </li>
        ) : (
          <li key={`connector-${i}`} className="gitlog__connector" aria-hidden="true">
            <Graph text={c.graph} />
          </li>
        ),
      )}
    </ol>
  );
}

export default function Journey() {
  return (
    <Section id="journey" cmd="git log --graph ~/journey" label="Journey and education">
      <p className="c-muted"># click a commit to expand it</p>
      <GitLog />
    </Section>
  );
}
