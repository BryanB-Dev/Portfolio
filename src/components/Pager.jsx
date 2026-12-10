import { useCallback, useEffect, useRef, useState } from 'react';
import { byId, projects, tracks } from '../data/projects';
import { Ext, Prompt, prettyUrl } from './ui';

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

function ProjectDoc({ p }) {
  const track = tracks.find((t) => t.id === p.track)?.label;
  return (
    <article className="doc">
      <h2 className="doc__title">
        <span className="c-accent" aria-hidden="true">
          #{' '}
        </span>
        {p.name}
      </h2>
      <p className="doc__tagline">{p.tagline}</p>
      <dl className="kv">
        <div>
          <dt>year</dt>
          <dd>{p.year}</dd>
        </div>
        <div>
          <dt>track</dt>
          <dd>{track}</dd>
        </div>
        <div>
          <dt>code</dt>
          <dd>{p.private ? 'private repository' : p.coursework ? 'course project, not published' : 'public on GitHub'}</dd>
        </div>
      </dl>
      <h3 className="doc__h">
        <span className="c-accent" aria-hidden="true">
          ##{' '}
        </span>
        What it does
      </h3>
      <p>{p.summary}</p>
      <h3 className="doc__h">
        <span className="c-accent" aria-hidden="true">
          ##{' '}
        </span>
        Highlights
      </h3>
      <ul className="doc__list">
        {p.highlights.map((h) => (
          <li key={h}>{h}</li>
        ))}
      </ul>
      <h3 className="doc__h">
        <span className="c-accent" aria-hidden="true">
          ##{' '}
        </span>
        Stack
      </h3>
      <ul className="tags">
        {p.stack.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
      <h3 className="doc__h">
        <span className="c-accent" aria-hidden="true">
          ##{' '}
        </span>
        Links
      </h3>
      {p.repo || p.demo ? (
        <dl className="kv kv--links">
          {p.repo && (
            <div>
              <dt>repo</dt>
              <dd>
                <Ext href={p.repo}>{prettyUrl(p.repo)}</Ext>
              </dd>
            </div>
          )}
          {p.demo && (
            <div>
              <dt>demo</dt>
              <dd>
                <Ext href={p.demo}>{prettyUrl(p.demo)}</Ext>
              </dd>
            </div>
          )}
        </dl>
      ) : (
        <p className="c-muted">
          {p.coursework
            ? 'A course project, not published on GitHub. I am happy to walk you through it.'
            : 'The code is private, but I am happy to talk about it.'}
        </p>
      )}
    </article>
  );
}

/** A `less`-style reader for a project (doc.kind = 'project') or a plain text file. */
export default function Pager({ doc, onClose, onOpen }) {
  const dialogRef = useRef(null);
  const bodyRef = useRef(null);
  const [pos, setPos] = useState({ pct: 0, end: false });
  const project = doc.kind === 'project' ? byId[doc.id] : null;
  const index = project ? projects.indexOf(project) : -1;
  const path = project ? `~/projects/${project.id}.md` : doc.path;

  const update = useCallback(() => {
    const el = bodyRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    setPos({ pct: max <= 0 ? 100 : Math.round((el.scrollTop / max) * 100), end: el.scrollTop >= max - 2 });
  }, []);

  useEffect(() => {
    const previous = document.activeElement;
    dialogRef.current?.focus();
    document.documentElement.classList.add('no-scroll');
    return () => {
      document.documentElement.classList.remove('no-scroll');
      previous?.focus?.({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
    update();
  }, [doc, update]);

  const step = (d) => {
    if (!project) return;
    const next = projects[(index + d + projects.length) % projects.length];
    onOpen({ kind: 'project', id: next.id });
  };

  const onKeyDown = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const el = bodyRef.current;
    const onControl = e.target !== dialogRef.current && e.target !== el;
    const page = el.clientHeight * 0.9;
    switch (e.key) {
      case 'Escape':
      case 'q':
        onClose();
        break;
      case 'j':
      case 'ArrowDown':
        el.scrollBy({ top: 48 });
        break;
      case 'k':
      case 'ArrowUp':
        el.scrollBy({ top: -48 });
        break;
      case ' ':
      case 'f':
      case 'PageDown':
        if (onControl && e.key === ' ') return;
        el.scrollBy({ top: page });
        break;
      case 'b':
      case 'PageUp':
        el.scrollBy({ top: -page });
        break;
      case 'g':
      case 'Home':
        el.scrollTo({ top: 0 });
        break;
      case 'G':
      case 'End':
        el.scrollTo({ top: el.scrollHeight });
        break;
      case 'n':
        step(1);
        break;
      case 'p':
        step(-1);
        break;
      case 'Tab': {
        const items = [...dialogRef.current.querySelectorAll(FOCUSABLE)];
        if (!items.length) break;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) {
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          first.focus();
        } else return;
        break;
      }
      default:
        return;
    }
    e.preventDefault();
  };

  return (
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
      <div
        className="pager"
        role="dialog"
        aria-modal="true"
        aria-label={project ? `${project.name}, project details` : path}
        tabIndex={-1}
        ref={dialogRef}
        onKeyDown={onKeyDown}
      >
        <header className="pager__top">
          <p className="cmdline cmdline--inline">
            <Prompt />
            <span>less {path}</span>
          </p>
          <button type="button" className="pager__close" onClick={onClose}>
            q<span className="sr-only">uit the pager</span>
          </button>
        </header>
        {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
        <div className="pager__body" ref={bodyRef} onScroll={update} tabIndex={0}>
          {project ? <ProjectDoc p={project} /> : <pre className="out-pre">{doc.text}</pre>}
        </div>
        <footer className="pager__status">
          <span className="pager__file">
            {path} {pos.end ? '(END)' : `${pos.pct}%`}
          </span>
          <span className="pager__keys" aria-hidden="true">
            q quit · j/k scroll{project ? ' · n/p next/prev' : ''}
          </span>
          {project && (
            <span className="pager__nav">
              <button type="button" onClick={() => step(-1)}>
                prev<span className="sr-only"> project</span>
              </button>
              <button type="button" onClick={() => step(1)}>
                next<span className="sr-only"> project</span>
              </button>
            </span>
          )}
        </footer>
      </div>
    </div>
  );
}
