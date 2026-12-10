import { useActions } from '../lib/actions';
import { profile } from '../data/profile';

export function Prompt({ cwd = '~', code = 0 }) {
  return (
    <span className="prompt" aria-hidden="true">
      <span className="prompt__user">guest</span>
      <span className="prompt__at">@</span>
      <span className="prompt__host">{profile.host}</span>
      <span className="prompt__path">{cwd}</span>
      <span className={code ? 'prompt__sym is-error' : 'prompt__sym'}>$</span>
    </span>
  );
}

/** A command name that runs in the shell when clicked. */
export function Run({ cmd, children, className = '' }) {
  const { run } = useActions();
  return (
    <button type="button" className={`run ${className}`} onClick={() => run(cmd)}>
      {children ?? cmd}
    </button>
  );
}

/** A project name that opens the project in the pager. */
export function ProjectLink({ id, children }) {
  const { openProject } = useActions();
  return (
    <button type="button" className="plink" onClick={() => openProject(id)}>
      {children}
    </button>
  );
}

export function Ext({ href, children, className = '' }) {
  return (
    <a className={`ext ${className}`} href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

export const prettyUrl = (url) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
