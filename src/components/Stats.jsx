import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { profile } from '../data/profile';
import { useActions } from '../lib/actions';
import { useInView } from '../lib/hooks';
import { themeColors } from '../lib/theme';
import Section from './Section';
import { Ext, Prompt } from './ui';

const STATS_HOST = 'https://bryanb-dev-github-stats.vercel.app';
const CONTRIB_URL = `https://github-contributions-api.jogruber.de/v4/${profile.handle}?y=last`;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

let request = null;
function loadContributions() {
  if (!request) {
    request = fetch(CONTRIB_URL)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .catch((e) => {
        request = null;
        throw e;
      });
  }
  return request;
}

const plural = (n) => `${n} day${n === 1 ? '' : 's'}`;
const parseDate = (s) => new Date(`${s}T00:00:00`);
const fmtDay = (s) => {
  const d = parseDate(s);
  return `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
};

export function summarize(days) {
  let longest = 0;
  let run = 0;
  let best = days[0];
  const weekday = Array(7).fill(0);
  for (const d of days) {
    run = d.count > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
    if (d.count > best.count) best = d;
    weekday[parseDate(d.date).getDay()] += d.count;
  }
  let current = 0;
  let i = days.length - 1;
  if (i >= 0 && days[i].count === 0) i -= 1; // today may not have commits yet
  for (; i >= 0 && days[i].count > 0; i -= 1) current += 1;
  const total = days.reduce((s, d) => s + d.count, 0);
  const fav = weekday.indexOf(Math.max(...weekday));
  return { total, longest, current, best, favorite: total ? WEEKDAYS[fav] : '-' };
}

function Spinner() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((x) => x + 1), 120);
    return () => clearInterval(id);
  }, []);
  return <span aria-hidden="true">{'|/-\\'[i % 4]}</span>;
}

export function Contributions() {
  const ref = useRef(null);
  const scroller = useRef(null);
  const visible = useInView(ref, '300px 0px');
  const [state, setState] = useState({ status: 'idle' });

  useEffect(() => {
    if (!visible) return undefined;
    let alive = true;
    setState({ status: 'loading' });
    loadContributions()
      .then((data) => alive && setState({ status: 'ok', data }))
      .catch((error) => alive && setState({ status: 'error', error }));
    return () => {
      alive = false;
    };
  }, [visible]);

  const view = useMemo(() => {
    if (state.status !== 'ok') return null;
    const days = state.data.contributions ?? [];
    if (!days.length) return null;
    const offset = parseDate(days[0].date).getDay();
    const cells = [...Array(offset).fill(null), ...days];
    const weeks = Math.ceil(cells.length / 7);
    const months = [];
    let prev = -1;
    for (let w = 0; w < weeks; w += 1) {
      const first = cells.slice(w * 7, w * 7 + 7).find(Boolean);
      const m = first ? parseDate(first.date).getMonth() : prev;
      if (m !== prev && w < weeks - 2) months.push({ w, label: MONTHS[m] });
      prev = m;
    }
    return { cells, weeks, months, stats: summarize(days) };
  }, [state]);

  useLayoutEffect(() => {
    if (view && scroller.current) scroller.current.scrollLeft = scroller.current.scrollWidth;
  }, [view]);

  return (
    <div className="contrib" ref={ref}>
      <p className="cmdline cmdline--inline">
        <Prompt />
        <span>gh contributions --last-year</span>
      </p>
      {(state.status === 'idle' || state.status === 'loading') && (
        <p className="c-muted">
          <Spinner /> fetching contributions…
        </p>
      )}
      {state.status === 'error' && (
        <p className="c-red">
          error: could not reach the contributions API ({state.error.message}). See them on{' '}
          <Ext href={profile.links.github}>GitHub</Ext>.
        </p>
      )}
      {view && (
        <>
          <div className="heatmap" ref={scroller}>
            <div className="heatmap__inner" style={{ '--weeks': view.weeks }}>
              <div className="heatmap__months" aria-hidden="true">
                {view.months.map((m) => (
                  <span key={`${m.w}-${m.label}`} style={{ gridColumnStart: m.w + 1 }}>
                    {m.label}
                  </span>
                ))}
              </div>
              <div
                className="heatmap__grid"
                role="img"
                aria-label={`${view.stats.total} contributions in the last year`}
              >
                {view.cells.map((d, i) =>
                  d ? (
                    <span
                      key={d.date}
                      className={`hm hm--${d.level}`}
                      title={`${d.count} contribution${d.count === 1 ? '' : 's'} on ${fmtDay(d.date)}`}
                    />
                  ) : (
                    <span key={`pad-${i}`} className="hm hm--pad" />
                  ),
                )}
              </div>
            </div>
          </div>
          <div className="heatmap__legend" aria-hidden="true">
            less {[0, 1, 2, 3, 4].map((l) => <span key={l} className={`hm hm--${l}`} />)} more
          </div>
          <dl className="kv">
            <div>
              <dt>total</dt>
              <dd>
                <span className="c-accent">{view.stats.total.toLocaleString('en-US')}</span> contributions in the last
                year
              </dd>
            </div>
            <div>
              <dt>longest streak</dt>
              <dd>{plural(view.stats.longest)}</dd>
            </div>
            <div>
              <dt>current streak</dt>
              <dd>{plural(view.stats.current)}</dd>
            </div>
            <div>
              <dt>busiest day</dt>
              <dd>
                {fmtDay(view.stats.best.date)} ({view.stats.best.count})
              </dd>
            </div>
            <div>
              <dt>favorite day</dt>
              <dd>{view.stats.favorite}</dd>
            </div>
          </dl>
        </>
      )}
    </div>
  );
}

function StatCards() {
  const { theme } = useActions();
  const [failed, setFailed] = useState({});
  const c = useMemo(() => themeColors(), [theme]); // eslint-disable-line react-hooks/exhaustive-deps
  const common = `username=bryanb-dev&hide_border=true&bg_color=00000000&title_color=${c.accent}&text_color=${c.fg}`;
  const cards = [
    {
      id: 'stats',
      alt: 'GitHub stats: stars, commits, pull requests, issues and rank',
      src: `${STATS_HOST}/api?${common}&show_icons=true&rank_icon=github&icon_color=${c.accent2}&ring_color=${c.accent}`,
    },
    {
      id: 'langs',
      alt: 'Most used languages in my repositories',
      src: `${STATS_HOST}/api/top-langs/?${common}&layout=compact&langs_count=8&hide=jupyter%20notebook,hack&size_weight=0.5&count_weight=0.5`,
    },
  ];
  return (
    <div className="stat-cards">
      {cards.map((card) =>
        failed[card.id] ? (
          <p key={card.id} className="c-muted">
            curl: could not load the {card.id} card.
          </p>
        ) : (
          <img
            key={`${card.id}-${theme}`}
            className={`stat-card stat-card--${card.id}`}
            src={card.src}
            alt={card.alt}
            loading="lazy"
            decoding="async"
            onError={() => setFailed((f) => ({ ...f, [card.id]: true }))}
          />
        ),
      )}
    </div>
  );
}

export default function Stats() {
  return (
    <Section id="stats" cmd={`gh stats --user ${profile.handle}`} label="GitHub stats">
      <StatCards />
      <Contributions />
    </Section>
  );
}
