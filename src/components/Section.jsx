import { useEffect, useRef, useState } from 'react';
import { useActions } from '../lib/actions';
import { useInView, useTyping } from '../lib/hooks';
import { Prompt } from './ui';

/** A block of the session: a prompt that types `cmd`, then the output fades in. */
export default function Section({ id, cmd, cwd = '~', label, heading = true, className = '', children }) {
  const ref = useRef(null);
  const { ready } = useActions();
  const seen = useInView(ref) && ready;
  const { typed, done } = useTyping(cmd, seen, 26);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (done && seen) setRevealed(true);
  }, [done, seen]);

  const Line = heading ? 'h2' : 'div';
  return (
    <section
      id={id}
      ref={ref}
      className={`section ${revealed ? 'is-revealed' : ''} ${className}`}
      aria-labelledby={heading ? `${id}-title` : undefined}
      aria-label={heading ? undefined : label}
      data-section={id}
    >
      <Line id={heading ? `${id}-title` : undefined} className="cmdline">
        <Prompt cwd={cwd} />
        <span className="cmdline__cmd" aria-hidden="true">
          {typed}
          {!done && <span className="cursor" />}
        </span>
        {heading && <span className="sr-only">{label}</span>}
      </Line>
      <div className="section__out">{children}</div>
    </section>
  );
}
