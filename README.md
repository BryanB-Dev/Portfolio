<h2 align="center">
  BryanOS · Portfolio<br/>
  <a href="https://bryanb-dev.vercel.app/">bryanb-dev.vercel.app</a>
</h2>
<div align="center">
  <img alt="The portfolio: a terminal window with a pixel BRYAN logo, neofetch-style info and a tmux status bar" src="./images/readme-img.png" />
</div>

My portfolio, built as a terminal you can actually use. Every section is the output of a command, and a real shell waits at the bottom of the page.

## What you can do

- **Type commands** in the shell: `help`, `projects ai`, `less sportsee`, `cd projects`, `ls -a`, `theme amber`… Tab completes, ↑ ↓ browse the history.
- **Search everything** with <kbd>Ctrl</kbd> + <kbd>K</kbd>: sections, projects (by name or by tool), commands, themes and links.
- **Grep the stack**: click a tool to list the projects that use it.
- **Read a project** in a `less`-style pager: <kbd>q</kbd> quits, <kbd>j</kbd> / <kbd>k</kbd> scroll, <kbd>n</kbd> / <kbd>p</kbd> jump to the next or previous project.
- **Browse my journey** as a `git log --graph`, and expand each commit.
- **Switch themes**: `bryanos`, `phosphor`, `amber` and `paper` (light). The GitHub stats cards follow the colors.
- **Find the easter eggs.** Start with `ls -a`.

The page respects `prefers-reduced-motion` (no boot sequence, no typing effect), works with the keyboard only, and adapts to phones. Old links such as `/projects` or `/skills` land on the matching section.

## Built with

React 19, Vite 8 and Sass, with JetBrains Mono self-hosted. No UI library. Deployed on Vercel.

## Run it

```bash
npm install
npm start       # http://localhost:3000
npm run build   # outputs to build/
```

## Edit the content

All the content lives in `src/data/`:

| File | What it holds |
|:---|:---|
| `profile.js` | Name, links, the about text. Fill in `email` or `linkedin` to show them in `contact`. |
| `skills.js` | The stack, by category. |
| `projects.js` | The projects shown in the cards, the shell and the pager. |
| `journey.js` | The commits of the `git log` timeline. |

The shell commands live in `src/shell/commands.jsx` and the virtual file system in `src/shell/fs.js`.
