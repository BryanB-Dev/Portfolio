import { useState } from 'react';
import { stack } from '../data/skills';
import { projectsUsing } from '../data/projects';
import Section from './Section';
import { ProjectLink, Prompt } from './ui';

function Grep({ skill }) {
  if (!skill) {
    return <p className="c-muted"># pick a tool to grep the projects that use it</p>;
  }
  const matches = projectsUsing(skill);
  return (
    <div className="grep">
      <p className="cmdline cmdline--inline">
        <Prompt />
        <span>
          grep -rl <span className="c-yellow">&quot;{skill}&quot;</span> ~/projects
        </span>
      </p>
      {matches.length ? (
        <ul className="grep__list">
          {matches.map((p) => (
            <li key={p.id}>
              <ProjectLink id={p.id}>~/projects/{p.id}.md</ProjectLink>
              <span className="c-muted"> # {p.tagline}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="c-muted">no match: it lives in my toolbox, not in a public project (yet).</p>
      )}
      <p className="c-muted">
        {matches.length} file{matches.length === 1 ? '' : 's'} matched
      </p>
    </div>
  );
}

export default function Stack() {
  const [cat, setCat] = useState('all');
  const [skill, setSkill] = useState(null);
  const shown = cat === 'all' ? stack : stack.filter((c) => c.id === cat);

  return (
    <Section id="stack" cmd={cat === 'all' ? 'ls ~/stack/*' : `ls ~/stack/${cat}`} label="Tech stack">
      <div className="chips" role="group" aria-label="Filter the stack by category">
        {['all', ...stack.map((c) => c.id)].map((id) => (
          <button key={id} type="button" className="chip" aria-pressed={cat === id} onClick={() => setCat(id)}>
            --{id}
          </button>
        ))}
      </div>
      <div className="stack">
        {shown.map((c) => (
          <div key={c.id} className="stack__group">
            <h3 className="stack__title">
              {c.id}/ <span className="c-muted">({c.items.length})</span>
            </h3>
            <ul className="stack__list">
              {c.items.map((s) => {
                const n = projectsUsing(s).length;
                return (
                  <li key={s}>
                    <button
                      type="button"
                      className="skill"
                      aria-pressed={skill === s}
                      onClick={() => setSkill(skill === s ? null : s)}
                    >
                      {s}
                      {n > 0 && (
                        <>
                          <span className="skill__n" aria-hidden="true">
                            {n}
                          </span>
                          <span className="sr-only">, used in {n} project{n > 1 ? 's' : ''}</span>
                        </>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      <div className="stack__grep" aria-live="polite">
        <Grep skill={skill} />
      </div>
    </Section>
  );
}
