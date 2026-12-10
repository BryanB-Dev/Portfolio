import { useEffect, useState } from 'react';
import { projects } from '../data/projects';

const LINES = [
  { text: 'BryanOS 2.0 (tty1)', cls: 'c-accent' },
  { text: '' },
  { ok: 'Started portfolio.service' },
  { ok: `Mounted /home/bryan/projects (${projects.length} entries)` },
  { ok: 'Loaded stack: React · Next.js · Node.js · Prisma' },
  { ok: 'Loaded python3: pandas · scikit-learn · Jupyter' },
  { ok: 'Connected AI modules: Mistral · Claude · LlamaIndex' },
  { ok: 'Reached target: interactive terminal' },
  { text: '' },
  { text: 'bryanos login: guest' },
  { text: 'Password: ********' },
];

export default function Boot({ onDone }) {
  const [shown, setShown] = useState(0);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (shown < LINES.length) {
      const t = setTimeout(() => setShown((n) => n + 1), shown < 2 ? 160 : 110);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setLeaving(true), 420);
    return () => clearTimeout(t);
  }, [shown]);

  useEffect(() => {
    if (!leaving) return undefined;
    const t = setTimeout(onDone, 320);
    return () => clearTimeout(t);
  }, [leaving, onDone]);

  useEffect(() => {
    const mountedAt = performance.now();
    const skip = (e) => {
      if (e.timeStamp && e.timeStamp < mountedAt) return; // the keystroke that ran `reboot`
      if (e.type === 'keydown') e.preventDefault();
      setLeaving(true);
    };
    window.addEventListener('keydown', skip);
    window.addEventListener('pointerdown', skip);
    return () => {
      window.removeEventListener('keydown', skip);
      window.removeEventListener('pointerdown', skip);
    };
  }, []);

  return (
    <div className={`boot ${leaving ? 'is-leaving' : ''}`} aria-hidden="true">
      <div className="boot__screen">
        {LINES.slice(0, shown).map((l, i) =>
          l.ok ? (
            <p key={i}>
              [ <span className="c-green">OK</span> ] {l.ok}
            </p>
          ) : (
            <p key={i} className={l.cls}>
              {l.text || ' '}
            </p>
          ),
        )}
        {shown < LINES.length && <span className="cursor cursor--block" />}
      </div>
      <p className="boot__skip">press any key to skip</p>
    </div>
  );
}
