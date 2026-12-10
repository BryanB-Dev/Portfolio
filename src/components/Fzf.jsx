import { useEffect, useMemo, useRef, useState } from 'react';
import { projects } from '../data/projects';
import { profile } from '../data/profile';
import { themes } from '../lib/theme';
import { useActions } from '../lib/actions';
import { commands, visibleCommands } from '../shell/commands';

export const SECTIONS = [
  ['home', '~ (top)'],
  ['about', 'about'],
  ['stack', 'stack'],
  ['projects', 'projects'],
  ['journey', 'journey'],
  ['stats', 'stats'],
  ['contact', 'contact'],
  ['shell', 'shell'],
];

/** Subsequence match with a small score: consecutive and word-start hits rank higher. */
export function fuzzy(text, query) {
  if (!query) return { score: 0, hits: [] };
  const t = text.toLowerCase();
  const q = query.toLowerCase().replace(/\s+/g, '');
  const hits = [];
  let score = 0;
  let from = 0;
  for (const ch of q) {
    const i = t.indexOf(ch, from);
    if (i < 0) return null;
    if (hits.length && i === hits[hits.length - 1] + 1) score += 3;
    if (i === 0 || /[\s/._-]/.test(t[i - 1])) score += 2;
    score -= (i - from) * 0.05;
    hits.push(i);
    from = i + 1;
  }
  return { score: score - t.length * 0.01, hits };
}

/** Fuzzy on the visible label, plain substring on the hint and hidden keywords (like a project's stack). */
function match(item, query) {
  const q = query.trim().toLowerCase();
  if (!q) return { score: 0, hits: [] };
  const label = fuzzy(item.label, q);
  const extra = `${item.hint ?? ''} ${item.keywords ?? ''}`.toLowerCase().includes(q);
  if (!label && !extra) return null;
  let score = label ? label.score : -5;
  if (item.label.toLowerCase().includes(q)) score += 20;
  if (extra) score += 8;
  return { score, hits: label?.hits ?? [] };
}

function Highlight({ text, hits }) {
  const set = new Set(hits);
  return [...text].map((ch, i) =>
    set.has(i) ? (
      <mark key={i} className="fzf__hit">
        {ch}
      </mark>
    ) : (
      ch
    ),
  );
}

export default function Fzf({ onClose }) {
  const actions = useActions();
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  const items = useMemo(
    () => [
      ...SECTIONS.map(([id, label]) => ({ kind: 'section', label: `cd ${label}`, act: () => actions.go(id) })),
      ...projects.map((p) => ({
        kind: 'project',
        label: `projects/${p.id}.md`,
        hint: p.tagline,
        keywords: `${p.name} ${p.stack.join(' ')}`,
        act: () => actions.openProject(p.id),
      })),
      ...visibleCommands.map((c) => ({ kind: 'command', label: c, hint: commands[c].desc, act: () => actions.run(c) })),
      ...Object.keys(themes).map((t) => ({ kind: 'theme', label: `theme ${t}`, act: () => actions.setTheme(t) })),
      ...Object.entries(profile.links).map(([k, url]) => ({
        kind: 'link',
        label: `open ${k}`,
        hint: url.replace(/^https:\/\/(www\.)?/, ''),
        act: () => actions.openUrl(url),
      })),
    ],
    [actions],
  );

  const results = useMemo(() => {
    const scored = items
      .map((item) => ({ item, m: match(item, q) }))
      .filter((r) => r.m);
    if (q) scored.sort((a, b) => b.m.score - a.m.score);
    return scored;
  }, [items, q]);

  useEffect(() => {
    const previous = document.activeElement;
    inputRef.current?.focus();
    return () => previous?.focus?.({ preventScroll: true });
  }, []);

  useEffect(() => setSel(0), [q]);

  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [sel]);

  const choose = (r) => {
    if (!r) return;
    onClose();
    r.item.act();
  };

  const onKeyDown = (e) => {
    const n = results.length;
    if (e.key === 'ArrowDown' || (e.ctrlKey && (e.key === 'n' || e.key === 'j'))) {
      e.preventDefault();
      setSel((s) => (n ? (s + 1) % n : 0));
    } else if (e.key === 'ArrowUp' || (e.ctrlKey && e.key === 'p')) {
      e.preventDefault();
      setSel((s) => (n ? (s - 1 + n) % n : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      choose(results[sel]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'Tab') {
      e.preventDefault();
    }
  };

  return (
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events
    <div className="overlay overlay--top" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="fzf" role="dialog" aria-modal="true" aria-label="Search everything">
        <div className="fzf__head">
          <span className="c-accent" aria-hidden="true">
            &gt;
          </span>
          <input
            ref={inputRef}
            className="fzf__input"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={onKeyDown}
            role="combobox"
            aria-expanded="true"
            aria-controls="fzf-list"
            aria-activedescendant={results[sel] ? `fzf-${sel}` : undefined}
            aria-autocomplete="list"
            aria-label="Search sections, projects, commands and links"
            placeholder="search sections, projects, commands…"
            autoComplete="off"
            spellCheck={false}
          />
          <span className="fzf__count c-muted" aria-live="polite">
            {results.length}/{items.length}
          </span>
        </div>
        <ul className="fzf__list" id="fzf-list" role="listbox" ref={listRef} aria-label="Results">
          {results.map((r, i) => (
            // eslint-disable-next-line jsx-a11y/click-events-have-key-events
            <li
              key={`${r.item.kind}-${r.item.label}`}
              id={`fzf-${i}`}
              role="option"
              aria-selected={i === sel}
              className="fzf__item"
              onMouseMove={() => i !== sel && setSel(i)}
              onClick={() => choose(r)}
            >
              <span className={`fzf__kind fzf__kind--${r.item.kind}`}>{r.item.kind}</span>
              <span className="fzf__label">
                <Highlight text={r.item.label} hits={r.m.hits} />
              </span>
              {r.item.hint && <span className="fzf__hint">{r.item.hint}</span>}
            </li>
          ))}
          {!results.length && <li className="fzf__empty c-muted">no match. Try another word.</li>}
        </ul>
        <p className="fzf__foot c-muted" aria-hidden="true">
          ↑ ↓ move · enter select · esc close
        </p>
      </div>
    </div>
  );
}
