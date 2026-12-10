import { profile } from '../data/profile';
import { stack } from '../data/skills';
import { byId, projects, tracks } from '../data/projects';
import { themes } from '../lib/theme';
import { prefersReducedMotion } from '../lib/hooks';
import { AboutBody } from '../components/About';
import { ContactBody } from '../components/Contact';
import { GitLog } from '../components/Journey';
import { Neofetch } from '../components/Hero';
import { Contributions } from '../components/Stats';
import { filterProjects } from '../components/Projects';
import { Ext, ProjectLink, Run, prettyUrl } from '../components/ui';
import { useActions } from '../lib/actions';
import * as vfs from './fs';

const fail = (out) => ({ out, code: 1 });
const Err = ({ children }) => <p className="c-red">{children}</p>;
const Pre = ({ children }) => <pre className="out-pre">{children}</pre>;

const projectIds = projects.map((p) => p.id);
const trackIds = tracks.map((t) => t.id);
const LINKS = Object.fromEntries(
  Object.entries({
    github: profile.links.github,
    linkedin: profile.linkedin,
    coffee: profile.links.coffee,
    source: profile.links.source,
  }).filter(([, url]) => url),
);
const LINK_NAMES = Object.keys(LINKS).join('|');

function GoTo({ id, label }) {
  const { go } = useActions();
  return (
    <p className="c-muted">
      # also on the page:{' '}
      <button type="button" className="run" onClick={() => go(id)}>
        {label ?? id}
      </button>
    </p>
  );
}

function ProjectRows({ list }) {
  return (
    <table className="ls-table">
      <tbody>
        {list.map((p) => (
          <tr key={p.id}>
            <td className="c-muted">{p.private ? '-rw-------' : p.coursework ? '-rw-r-----' : '-rw-r--r--'}</td>
            <td className="c-muted">{p.year}</td>
            <td>
              <ProjectLink id={p.id}>{p.id}.md</ProjectLink>
            </td>
            <td className="ls-table__desc">{p.tagline}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Listing({ cwd, items, base }) {
  return (
    <ul className="ls">
      {items.map((e) => {
        const path = `${base}${e.name}`;
        const cmd = e.dir ? `ls ${path}` : vfs.projectIdFromPath(vfs.resolve(cwd, path)) ? `less ${path}` : `cat ${path}`;
        return (
          <li key={e.name}>
            <Run cmd={cmd} className={e.dir ? 'ls__dir' : e.name.startsWith('.') ? 'ls__hidden' : 'ls__file'}>
              {e.name}
              {e.dir ? '/' : ''}
            </Run>
          </li>
        );
      })}
    </ul>
  );
}

function Help() {
  const groups = [
    ['portfolio', 'Portfolio'],
    ['files', 'Files'],
    ['terminal', 'Terminal'],
  ];
  return (
    <div className="help">
      {groups.map(([g, title]) => (
        <div key={g} className="help__group">
          <p className="help__title">{title}</p>
          <dl className="kv kv--help">
            {Object.entries(commands)
              .filter(([, c]) => c.group === g)
              .map(([name, c]) => (
                <div key={name}>
                  <dt>
                    <Run cmd={name} />
                  </dt>
                  <dd>
                    {c.desc}
                    {c.usage && <span className="c-muted"> · {c.usage}</span>}
                  </dd>
                </div>
              ))}
          </dl>
        </div>
      ))}
      <p className="c-muted">
        Tab completes, ↑ ↓ browse history, Ctrl+L clears, Ctrl+K searches everything. There are a few hidden
        commands too… have you tried <Run cmd="ls -a" />?
      </p>
    </div>
  );
}

const COFFEE = String.raw`
      ( (
       ) )
    .______.
    |      |]
    \      /
     '----'`;

function env(ctx) {
  return {
    USER: 'guest',
    HOME: '/home/bryan',
    PWD: vfs.absolute(ctx.cwd),
    SHELL: '/bin/zsh',
    LANG: 'fr_FR.UTF-8',
    EDITOR: 'code',
    THEME: ctx.theme,
    ROLE: profile.roles[0],
  };
}

export const commands = {
  help: { group: 'terminal', desc: 'list the commands', run: () => <Help /> },

  about: {
    group: 'portfolio',
    desc: 'who I am',
    run: () => (
      <>
        <AboutBody />
        <GoTo id="about" />
      </>
    ),
  },
  stack: {
    group: 'portfolio',
    desc: 'tools I work with',
    usage: 'stack [category]',
    complete: () => stack.map((c) => c.id),
    run: ([cat]) => {
      const shown = cat ? stack.filter((c) => c.id === cat) : stack;
      if (!shown.length) {
        return fail(
          <Err>
            stack: unknown category &apos;{cat}&apos;. Try: {stack.map((c) => c.id).join(', ')}
          </Err>,
        );
      }
      return (
        <>
          <dl className="kv">
            {shown.map((c) => (
              <div key={c.id}>
                <dt>
                  <Run cmd={`stack ${c.id}`}>{c.id}</Run>
                </dt>
                <dd>{c.items.join(', ')}</dd>
              </div>
            ))}
          </dl>
          <GoTo id="stack" label="stack (click a tool to see where I used it)" />
        </>
      );
    },
  },
  projects: {
    group: 'portfolio',
    desc: 'list my projects',
    usage: `projects [${trackIds.join('|')}]`,
    complete: () => trackIds,
    run: ([track = 'all']) => {
      if (!trackIds.includes(track)) {
        return fail(
          <Err>
            projects: unknown filter &apos;{track}&apos;. Try: {trackIds.join(', ')}
          </Err>,
        );
      }
      return (
        <>
          <ProjectRows list={filterProjects(track)} />
          <p className="c-muted"># click a file, or run less &lt;name&gt;</p>
        </>
      );
    },
  },
  journey: {
    group: 'portfolio',
    desc: 'my path, as a git log',
    run: () => <GitLog />,
  },
  stats: {
    group: 'portfolio',
    desc: 'my GitHub activity',
    run: () => (
      <>
        <Contributions />
        <GoTo id="stats" label="stats (with the stats cards)" />
      </>
    ),
  },
  contact: { group: 'portfolio', desc: 'how to reach me', run: () => <ContactBody /> },
  open: {
    group: 'portfolio',
    desc: 'open a project or a link in a new tab',
    usage: `open <project|${LINK_NAMES}>`,
    complete: () => [...projectIds, ...Object.keys(LINKS)],
    run: ([target], ctx) => {
      if (!target) return fail(<Err>usage: open &lt;project|{LINK_NAMES}&gt;</Err>);
      const p = byId[target];
      const url = LINKS[target] ?? p?.demo ?? p?.repo;
      if (p && !url) {
        return fail(
          <Err>
            open: {p.name} {p.coursework ? 'is a course project, not published' : 'lives in a private repository'}. Read
            about it with <Run cmd={`less ${p.id}`} />.
          </Err>,
        );
      }
      if (!url) return fail(<Err>open: nothing called &apos;{target}&apos;. Try {projectIds.slice(0, 3).join(', ')}…</Err>);
      ctx.actions.openUrl(url);
      return (
        <p>
          opening <Ext href={url}>{prettyUrl(url)}</Ext>
        </p>
      );
    },
  },

  ls: {
    group: 'files',
    desc: 'list files',
    usage: 'ls [-a] [path]',
    complete: (ctx, arg) => vfs.completePath(ctx.cwd, arg),
    run: (args, ctx) => {
      const all = args.some((a) => /^-\w*a/.test(a));
      const path = args.find((a) => !a.startsWith('-')) ?? '';
      const segs = vfs.resolve(ctx.cwd, path || '.');
      const node = vfs.lookup(segs);
      if (!node) return fail(<Err>ls: cannot access &apos;{path}&apos;: No such file or directory</Err>);
      if (node.type === 'file') return <p>{path}</p>;
      const base = path && !path.endsWith('/') ? `${path}/` : path;
      return <Listing cwd={ctx.cwd} items={vfs.entries(node, all)} base={base} />;
    },
  },
  cd: {
    group: 'files',
    desc: 'change directory',
    usage: 'cd [path]',
    complete: (ctx, arg) => vfs.completePath(ctx.cwd, arg, { dirsOnly: true }),
    run: ([path = '~'], ctx) => {
      const segs = vfs.resolve(ctx.cwd, path);
      const node = vfs.lookup(segs);
      if (!node) return fail(<Err>cd: no such file or directory: {path}</Err>);
      if (node.type !== 'dir') return fail(<Err>cd: not a directory: {path}</Err>);
      ctx.setCwd(segs);
      return null;
    },
  },
  pwd: { group: 'files', desc: 'print working directory', run: (_, ctx) => <p>{vfs.absolute(ctx.cwd)}</p> },
  cat: {
    group: 'files',
    desc: 'print a file',
    usage: 'cat <file>',
    complete: (ctx, arg) => vfs.completePath(ctx.cwd, arg),
    run: ([path], ctx) => {
      if (!path) return fail(<Err>usage: cat &lt;file&gt;</Err>);
      const segs = vfs.resolve(ctx.cwd, path);
      const node = vfs.lookup(segs);
      if (!node) return fail(<Err>cat: {path}: No such file or directory</Err>);
      if (node.type === 'dir') return fail(<Err>cat: {path}: Is a directory</Err>);
      const id = vfs.projectIdFromPath(segs);
      return (
        <>
          <Pre>{node.content}</Pre>
          {id && (
            <p className="c-muted">
              # nicer in the pager: <Run cmd={`less ${id}`} />
            </p>
          )}
        </>
      );
    },
  },
  less: {
    group: 'files',
    desc: 'read a project or file in the pager',
    usage: 'less <project|file>',
    complete: (ctx, arg) => [...projectIds, ...vfs.completePath(ctx.cwd, arg)],
    run: ([target], ctx) => {
      if (!target) return fail(<Err>usage: less &lt;project|file&gt;</Err>);
      if (byId[target]) {
        ctx.actions.openProject(target);
        return null;
      }
      const segs = vfs.resolve(ctx.cwd, target);
      const node = vfs.lookup(segs);
      if (!node) return fail(<Err>less: {target}: No such file or directory</Err>);
      if (node.type === 'dir') return fail(<Err>less: {target} is a directory</Err>);
      const id = vfs.projectIdFromPath(segs);
      if (id) ctx.actions.openProject(id);
      else ctx.actions.openFile(vfs.display(segs), node.content);
      return null;
    },
  },
  tree: {
    group: 'files',
    desc: 'show the file tree',
    run: ([path = '.'], ctx) => {
      const node = vfs.lookup(vfs.resolve(ctx.cwd, path));
      if (!node || node.type !== 'dir') return fail(<Err>tree: {path}: not a directory</Err>);
      const lines = vfs.tree(node);
      const dirs = lines.filter((l) => l.endsWith('/')).length;
      return <Pre>{`${path}\n${lines.join('\n')}\n\n${dirs} directories, ${lines.length - dirs} files`}</Pre>;
    },
  },

  theme: {
    group: 'terminal',
    desc: 'change the colors',
    usage: 'theme [name|next]',
    complete: () => [...Object.keys(themes), 'next'],
    run: ([name], ctx) => {
      const names = Object.keys(themes);
      if (!name) {
        return (
          <dl className="kv">
            {names.map((n) => (
              <div key={n}>
                <dt>
                  <Run cmd={`theme ${n}`}>{n}</Run>
                  {n === ctx.theme ? ' *' : ''}
                </dt>
                <dd>{themes[n].label}</dd>
              </div>
            ))}
          </dl>
        );
      }
      const target = name === 'next' ? names[(names.indexOf(ctx.theme) + 1) % names.length] : name;
      if (!themes[target]) return fail(<Err>theme: unknown theme &apos;{name}&apos;. Try: {names.join(', ')}</Err>);
      ctx.actions.setTheme(target);
      return <p>theme set to {target}</p>;
    },
  },
  neofetch: { group: 'terminal', desc: 'system info, the classic way', run: () => <Neofetch /> },
  fzf: {
    group: 'terminal',
    desc: 'fuzzy search everything (Ctrl+K)',
    run: (_, ctx) => {
      ctx.actions.openFzf();
      return null;
    },
  },
  history: {
    group: 'terminal',
    desc: 'commands you typed',
    run: (_, ctx) => (
      <ol className="history">
        {ctx.history.map((h, i) => (
          <li key={`${i}-${h}`}>
            <span className="c-muted">{String(i + 1).padStart(4)} </span>
            <Run cmd={h} />
          </li>
        ))}
      </ol>
    ),
  },
  clear: { group: 'terminal', desc: 'clear the screen (Ctrl+L)', run: () => null },
  echo: {
    group: 'terminal',
    desc: 'print text ($ROLE works too)',
    run: (args, ctx) => {
      const vars = env(ctx);
      return <p>{args.join(' ').replace(/\$(\w+)/g, (_, v) => vars[v] ?? '')}</p>;
    },
  },
  whoami: {
    group: 'terminal',
    desc: 'who you are',
    run: () => (
      <p>
        guest <span className="c-muted"># looking for me? try </span>
        <Run cmd="about" />
      </p>
    ),
  },
  date: { group: 'terminal', desc: 'current date', run: () => <p>{new Date().toString()}</p> },
  uname: {
    group: 'terminal',
    desc: 'system name',
    run: (args) => (
      <p>{args.includes('-a') ? 'BryanOS bryanos 2.0.0 React-19 Vite-8 wasm-ish GNU/JavaScript' : 'BryanOS'}</p>
    ),
  },
  man: {
    group: 'terminal',
    desc: 'help for one command',
    usage: 'man <command>',
    complete: () => Object.keys(commands).filter((c) => !commands[c].hidden),
    run: ([name]) => {
      if (!name) return fail(<Err>What manual page do you want? Try man ls.</Err>);
      const c = commands[name];
      if (!c || c.hidden) return fail(<Err>No manual entry for {name}</Err>);
      return (
        <dl className="kv">
          <div>
            <dt>NAME</dt>
            <dd>
              {name}: {c.desc}
            </dd>
          </div>
          <div>
            <dt>USAGE</dt>
            <dd>{c.usage ?? name}</dd>
          </div>
        </dl>
      );
    },
  },
  reboot: {
    group: 'terminal',
    desc: 'restart BryanOS',
    run: (_, ctx) => {
      ctx.actions.reboot();
      return <p className="c-muted">rebooting…</p>;
    },
  },
  exit: {
    group: 'terminal',
    desc: 'log out',
    run: (_, ctx) => {
      setTimeout(ctx.actions.reboot, 700);
      return <Pre>{'logout\nConnection to bryanos closed.'}</Pre>;
    },
  },

  // Hidden commands
  skills: { hidden: true, alias: 'stack' },
  logout: { hidden: true, alias: 'exit' },
  search: { hidden: true, alias: 'fzf' },
  git: {
    hidden: true,
    run: ([sub]) => {
      if (sub === 'log') return <GitLog />;
      if (sub === 'status') {
        return <Pre>{"On branch main\nYour branch is ahead of 'origin/yesterday' by 1 portfolio.\n\nnothing to commit, working tree clean"}</Pre>;
      }
      if (sub === 'blame') return <p>Bryan. It was always Bryan.</p>;
      return fail(
        <Err>
          git: &apos;{sub ?? ''}&apos; is not a git command here. Try <Run cmd="git log" /> or <Run cmd="git status" />.
        </Err>,
      );
    },
  },
  sudo: {
    hidden: true,
    run: () =>
      fail(
        <Pre>
          {'[sudo] password for guest: ********\nguest is not in the sudoers file. This incident will be reported.\n(to Bryan, who will probably laugh)'}
        </Pre>,
      ),
  },
  rm: {
    hidden: true,
    run: (args, ctx) => {
      const target = args.filter((a) => !a.startsWith('-')).join(' ') || '';
      if (args.some((a) => /^-\w*r/.test(a))) {
        ctx.actions.shake();
        return fail(<Err>rm: refusing to remove &apos;{target || '/'}&apos;: this portfolio took a while to build.</Err>);
      }
      return fail(<Err>rm: cannot remove &apos;{target}&apos;: Read-only file system</Err>);
    },
  },
  matrix: {
    hidden: true,
    run: (_, ctx) => {
      if (prefersReducedMotion()) return <p className="c-muted">matrix: skipped, your system asks for reduced motion.</p>;
      ctx.actions.matrix();
      return <p className="c-muted">press any key to wake up.</p>;
    },
  },
  coffee: {
    hidden: true,
    run: () => (
      <>
        <Pre>{COFFEE}</Pre>
        <p>
          Fuel for the next commit: <Ext href={profile.links.coffee}>buy me a coffee</Ext>
        </p>
      </>
    ),
  },
  vim: {
    hidden: true,
    run: () => (
      <p>
        You are now stuck in vim forever. Just kidding: this system is read-only. Try <Run cmd="less about.md" />.
      </p>
    ),
  },
  vi: { hidden: true, alias: 'vim' },
  nano: { hidden: true, alias: 'vim' },
  emacs: { hidden: true, alias: 'vim' },
  hello: {
    hidden: true,
    run: () => (
      <p>
        Hey, nice to see you here! Type <Run cmd="help" /> to look around.
      </p>
    ),
  },
  hi: { hidden: true, alias: 'hello' },
  hey: { hidden: true, alias: 'hello' },
  ping: {
    hidden: true,
    run: ([host = 'bryanos']) => (
      <Pre>
        {[
          `PING ${host} (127.0.0.1): 56 data bytes`,
          ...[0.042, 0.038, 0.051, 0.044].map((t, i) => `64 bytes from 127.0.0.1: icmp_seq=${i} ttl=64 time=${t} ms`),
          '',
          `--- ${host} ping statistics ---`,
          '4 packets transmitted, 4 packets received, 0.0% packet loss',
        ].join('\n')}
      </Pre>
    ),
  },
  make: {
    hidden: true,
    run: ([target]) =>
      fail(
        <Err>
          {target
            ? `make: *** No rule to make target '${target}'. Stop.`
            : 'make: *** No targets specified and no makefile found. Stop.'}
          {target === 'coffee' && (
            <>
              {' '}
              Try <Run cmd="coffee" />.
            </>
          )}
        </Err>,
      ),
  },
  npm: {
    hidden: true,
    run: ([sub, pkg]) => {
      if ((sub === 'install' || sub === 'i') && pkg === 'bryan') {
        return (
          <>
            <Pre>{'added 1 developer in 0.42s\n\n1 package would love to hear from you'}</Pre>
            <p>
              <span className="c-muted"> run </span>
              <Run cmd="contact" />
              <span className="c-muted"> for details</span>
            </p>
            <p>found 0 vulnerabilities</p>
          </>
        );
      }
      if (sub === 'audit') return <p>found 0 vulnerabilities</p>;
      if (sub === 'run' || sub === 'start') return <p>Already running: you are looking at it.</p>;
      return (
        <p>
          npm: try <Run cmd="npm install bryan" />
        </p>
      );
    },
  },
  hire: {
    hidden: true,
    run: () => (
      <>
        <p>Great choice. Here is how to reach me:</p>
        <ContactBody />
      </>
    ),
  },
};

export const commandNames = Object.keys(commands);
export const visibleCommands = commandNames.filter((c) => !commands[c].hidden);

export function tokenize(line) {
  const out = [];
  const re = /"([^"]*)"|'([^']*)'|(\S+)/g;
  let m;
  while ((m = re.exec(line))) out.push(m[1] ?? m[2] ?? m[3]);
  return out;
}

function distance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j += 1) d[0][j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
  }
  return d[a.length][b.length];
}

function resolveCommand(name) {
  let c = commands[name];
  if (c?.alias) c = commands[c.alias];
  return c;
}

/** Runs one line. Returns { out, code } where out is a React node or null. */
export function execute(line, ctx) {
  const [name, ...args] = tokenize(line);
  if (!name) return { out: null, code: 0 };
  const c = resolveCommand(name.toLowerCase());
  if (!c) {
    const near = visibleCommands
      .map((v) => [v, distance(name.toLowerCase(), v)])
      .sort((a, b) => a[1] - b[1])[0];
    return fail(
      <Err>
        zsh: command not found: {name}
        {near && near[1] <= 2 && (
          <>
            . Did you mean <Run cmd={near[0]} />?
          </>
        )}
      </Err>,
    );
  }
  const res = c.run(args, ctx);
  if (res && typeof res === 'object' && 'code' in res && 'out' in res) return res;
  return { out: res ?? null, code: 0 };
}

/** Tab completion. Returns { value, options } where options are listed when ambiguous. */
export function complete(line, ctx) {
  const parts = line.split(/\s+/);
  const last = parts[parts.length - 1];
  let pool;
  if (parts.length === 1) {
    pool = visibleCommands;
  } else {
    const c = resolveCommand(parts[0].toLowerCase());
    pool = c?.complete ? c.complete(ctx, last) : [];
  }
  const options = [...new Set(pool.filter((o) => o.startsWith(last)))];
  if (!options.length) return { value: line, options: [] };
  const head = parts.slice(0, -1).join(' ');
  const join = (v) => (head ? `${head} ${v}` : v);
  if (options.length === 1) {
    const o = options[0];
    return { value: join(o.endsWith('/') ? o : `${o} `), options: [] };
  }
  let prefix = options[0];
  for (const o of options) {
    while (!o.startsWith(prefix)) prefix = prefix.slice(0, -1);
  }
  return { value: join(prefix), options: prefix === last ? options : [] };
}
