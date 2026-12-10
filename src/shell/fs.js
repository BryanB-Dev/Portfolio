import { about, now, profile } from '../data/profile';
import { stack } from '../data/skills';
import { projects, tracks } from '../data/projects';
import { journey } from '../data/journey';

const file = (content) => ({ type: 'file', content });
const dir = (children) => ({ type: 'dir', children });

const trackLabel = (id) => tracks.find((t) => t.id === id)?.label ?? id;

export function projectText(p) {
  const lines = [
    `# ${p.name}`,
    p.tagline,
    '',
    `year    ${p.year}`,
    `track   ${trackLabel(p.track)}`,
    `stack   ${p.stack.join(', ')}`,
  ];
  if (p.repo) lines.push(`repo    ${p.repo}`);
  if (p.demo) lines.push(`demo    ${p.demo}`);
  if (p.private) lines.push('repo    private repository');
  if (p.coursework) lines.push('repo    not published (course project)');
  lines.push('', p.summary, '', ...p.highlights.map((h) => `- ${h}`));
  return lines.join('\n');
}

const aboutText = [
  '# About me',
  '',
  ...about.flatMap((p) => [p, '']),
  '## Right now',
  ...now.map(([k, v]) => `- ${k}: ${v}`),
].join('\n');

const contactText = [
  `github    ${profile.links.github}`,
  profile.email && `email     ${profile.email}`,
  profile.linkedin && `linkedin  ${profile.linkedin}`,
  `coffee    ${profile.links.coffee}`,
  `source    ${profile.links.source}`,
]
  .filter(Boolean)
  .join('\n');

const journeyText = journey
  .filter((c) => c.hash)
  .map((c) => `${c.hash}  ${c.date.padEnd(12)} ${c.title}`)
  .join('\n');

const secretText = [
  'You found the hidden file. Real devs always run ls -a.',
  '',
  'Rewards unlocked:',
  '- type `matrix` for a little rain',
  '- type `sudo` if you feel lucky',
  '- type `npm install bryan` to add me to your team',
].join('\n');

export const root = dir({
  home: dir({
    bryan: dir({
      'about.md': file(aboutText),
      'contact.txt': file(contactText),
      'journey.log': file(journeyText),
      '.secret': file(secretText),
      stack: dir(Object.fromEntries(stack.map((c) => [`${c.id}.txt`, file(c.items.join('\n'))]))),
      projects: dir(Object.fromEntries(projects.map((p) => [`${p.id}.md`, file(projectText(p))]))),
    }),
  }),
});

export const HOME = ['home', 'bryan'];

/** Resolves `path` against `cwd` (both as segment arrays). Returns segments or null. */
export function resolve(cwd, path = '') {
  let segs;
  let rest = path;
  if (rest === '' || rest === '~') return [...HOME];
  if (rest.startsWith('~/')) {
    segs = [...HOME];
    rest = rest.slice(2);
  } else if (rest.startsWith('/')) {
    segs = [];
  } else {
    segs = [...cwd];
  }
  for (const part of rest.split('/')) {
    if (part === '' || part === '.') continue;
    if (part === '..') segs.pop();
    else segs.push(part);
  }
  return segs;
}

export function lookup(segs) {
  let node = root;
  for (const s of segs) {
    if (node.type !== 'dir' || !node.children[s]) return null;
    node = node.children[s];
  }
  return node;
}

export function display(segs) {
  const home = HOME.join('/');
  const full = segs.join('/');
  if (full === home) return '~';
  if (full.startsWith(`${home}/`)) return `~/${full.slice(home.length + 1)}`;
  return `/${full}`;
}

export function absolute(segs) {
  return `/${segs.join('/')}`;
}

export function entries(node, all = false) {
  return Object.entries(node.children)
    .filter(([name]) => all || !name.startsWith('.'))
    .map(([name, n]) => ({ name, dir: n.type === 'dir' }))
    .sort((a, b) => Number(b.dir) - Number(a.dir) || a.name.localeCompare(b.name));
}

/** Path completion: returns full candidates for the partial path typed so far. */
export function completePath(cwd, partial, { dirsOnly = false } = {}) {
  const slash = partial.lastIndexOf('/');
  const base = slash >= 0 ? partial.slice(0, slash + 1) : '';
  const prefix = slash >= 0 ? partial.slice(slash + 1) : partial;
  const node = lookup(resolve(cwd, base || '.'));
  if (!node || node.type !== 'dir') return [];
  return entries(node, prefix.startsWith('.'))
    .filter((e) => e.name.startsWith(prefix) && (!dirsOnly || e.dir))
    .map((e) => `${base}${e.name}${e.dir ? '/' : ''}`);
}

/** Returns the project id if the path points at ~/projects/<id>.md. */
export function projectIdFromPath(segs) {
  const [a, b, c, d] = segs;
  if (segs.length === 4 && a === HOME[0] && b === HOME[1] && c === 'projects' && d.endsWith('.md')) {
    return d.slice(0, -3);
  }
  return null;
}

export function tree(node, prefix = '') {
  const list = entries(node);
  return list.flatMap((e, i) => {
    const last = i === list.length - 1;
    const line = `${prefix}${last ? '`-- ' : '|-- '}${e.name}${e.dir ? '/' : ''}`;
    if (!e.dir) return [line];
    return [line, ...tree(node.children[e.name], `${prefix}${last ? '    ' : '|   '}`)];
  });
}
