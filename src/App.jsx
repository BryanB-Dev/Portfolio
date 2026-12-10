import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActionsContext } from './lib/actions';
import { prefersReducedMotion, openExternal } from './lib/hooks';
import { applyTheme, initialTheme, themes } from './lib/theme';
import { profile } from './data/profile';
import Hero from './components/Hero';
import About from './components/About';
import Stack from './components/Stack';
import Projects from './components/Projects';
import Journey from './components/Journey';
import Stats from './components/Stats';
import Contact from './components/Contact';
import Shell from './components/Shell';
import Pager from './components/Pager';
import Fzf, { SECTIONS } from './components/Fzf';
import Matrix from './components/Matrix';
import Boot from './components/Boot';
import StatusBar from './components/StatusBar';
import TitleBar from './components/TitleBar';
import { Ext } from './components/ui';

const SECTION_IDS = SECTIONS.map(([id]) => id);
// Paths of the previous version of the site, kept so old links still land somewhere useful.
const ROUTES = {
  '/': null,
  '/profile': 'about',
  '/about': 'about',
  '/skills': 'stack',
  '/stack': 'stack',
  '/projects': 'projects',
  '/journey': 'journey',
  '/stats': 'stats',
  '/contact': 'contact',
};
const BOOT_KEY = 'bryanos:booted';

function readRoute() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  const hash = decodeURIComponent(window.location.hash.slice(1));
  if (SECTION_IDS.includes(hash)) return { target: hash };
  if (path in ROUTES) return { target: ROUTES[path] };
  return { target: null, missing: path };
}

function shouldBoot(route) {
  if (prefersReducedMotion() || route.target || route.missing) return false;
  try {
    return !sessionStorage.getItem(BOOT_KEY);
  } catch {
    return false;
  }
}

export default function App() {
  const route = useMemo(readRoute, []);
  const [theme, setThemeState] = useState(() => document.documentElement.dataset.theme || initialTheme());
  const [booting, setBooting] = useState(() => shouldBoot(route));
  const [ready, setReady] = useState(() => !booting);
  const [doc, setDoc] = useState(null);
  const [fzf, setFzf] = useState(false);
  const [matrix, setMatrix] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [active, setActive] = useState('home');
  const shellRef = useRef(null);
  const termRef = useRef(null);

  const setTheme = useCallback((name) => {
    applyTheme(name);
    setThemeState(name);
  }, []);

  const go = useCallback((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    window.history.replaceState(null, '', id === 'home' ? '/' : `/#${id}`);
    if (id === 'shell') shellRef.current?.focus();
  }, []);

  const endMatrix = useCallback(() => setMatrix(false), []);

  const finishBoot = useCallback(() => {
    setBooting(false);
    setReady(true);
    try {
      sessionStorage.setItem(BOOT_KEY, '1');
    } catch {
      /* storage unavailable */
    }
  }, []);

  const actions = useMemo(
    () => ({
      theme,
      ready,
      go,
      setTheme,
      run: (cmd) => shellRef.current?.run(cmd),
      openProject: (id) => setDoc({ kind: 'project', id }),
      openFile: (path, text) => setDoc({ kind: 'file', path, text }),
      openFzf: () => setFzf(true),
      openUrl: openExternal,
      matrix: () => setMatrix(true),
      reboot: () => setBooting(true),
      shake: () => {
        if (prefersReducedMotion()) return;
        setShaking(true);
        setTimeout(() => setShaking(false), 600);
      },
    }),
    [theme, ready, go, setTheme],
  );

  // Land on the section an old URL or a hash points to.
  useEffect(() => {
    if (route.missing) window.history.replaceState(null, '', '/');
    if (!route.target) return undefined;
    window.history.replaceState(null, '', `/#${route.target}`);
    const jump = () => document.getElementById(route.target)?.scrollIntoView({ block: 'start' });
    const t = setTimeout(jump, 60);
    document.fonts?.ready.then(jump);
    return () => clearTimeout(t);
  }, [route]);

  // Highlight the section in view in the status bar and the title bar.
  useEffect(() => {
    const sections = SECTION_IDS.map((id) => document.getElementById(id)).filter(Boolean);
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: '-35% 0px -60% 0px' },
    );
    sections.forEach((s) => io.observe(s));
    const atBottom = () => {
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) setActive('shell');
    };
    window.addEventListener('scroll', atBottom, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', atBottom);
    };
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setFzf((open) => !open);
        return;
      }
      if (doc || fzf || matrix || booting) return;
      const typing = e.target.closest?.('input, textarea, select, [contenteditable="true"]');
      if (!typing && e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        shellRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [doc, fzf, matrix, booting]);

  const names = Object.keys(themes);
  const overlay = Boolean(doc || fzf);

  return (
    <ActionsContext.Provider value={actions}>
      <a
        className="skip-link"
        href="#shell"
        onClick={(e) => {
          e.preventDefault();
          go('shell');
        }}
      >
        Skip to the interactive shell
      </a>
      <div className="backdrop" aria-hidden="true" />
      <div className={`window ${shaking ? 'is-shaking' : ''}`} inert={overlay}>
        <TitleBar active={active} termRef={termRef} />
        <main className="term" id="main" ref={termRef}>
          <Hero notice={route.missing} />
          <About />
          <Stack />
          <Projects />
          <Journey />
          <Stats />
          <Contact />
          <Shell ref={shellRef} />
          <footer className="term__footer">
            <span>
              © {new Date().getFullYear()} {profile.name} · built with React and Vite, no particles harmed
            </span>
            <Ext href={profile.links.source}>source on GitHub</Ext>
          </footer>
        </main>
      </div>
      <StatusBar
        active={active}
        theme={theme}
        go={go}
        onTheme={() => setTheme(names[(names.indexOf(theme) + 1) % names.length])}
        onSearch={() => setFzf(true)}
        inert={overlay}
      />
      {doc && <Pager doc={doc} onClose={() => setDoc(null)} onOpen={setDoc} />}
      {fzf && <Fzf onClose={() => setFzf(false)} />}
      {matrix && <Matrix onDone={endMatrix} />}
      {booting && <Boot onDone={finishBoot} />}
    </ActionsContext.Provider>
  );
}
