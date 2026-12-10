import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { useActions } from '../lib/actions';
import { complete, execute } from '../shell/commands';
import * as vfs from '../shell/fs';
import { Prompt, Run } from './ui';

const HISTORY_KEY = 'bryanos:history';
const SUGGESTIONS = ['help', 'about', 'projects', 'stack', 'journey', 'stats', 'contact', 'theme', 'ls -a'];

function loadHistory() {
  try {
    return JSON.parse(sessionStorage.getItem(HISTORY_KEY)) ?? [];
  } catch {
    return [];
  }
}

let nextId = 0;
const entry = (fields) => ({ id: (nextId += 1), ...fields });

const Shell = forwardRef(function Shell({ notice }, ref) {
  const actions = useActions();
  const [entries, setEntries] = useState(() => (notice ? [entry({ out: notice, code: 1 })] : []));
  const [input, setInput] = useState('');
  const [caret, setCaret] = useState(0);
  const [focused, setFocused] = useState(false);
  const [cwd, setCwd] = useState(vfs.HOME);
  const [code, setCode] = useState(0);
  const [history, setHistory] = useState(loadHistory);
  const histIdx = useRef(null);
  const draft = useRef('');
  const inputRef = useRef(null);
  const lineRef = useRef(null);
  const follow = useRef(false);

  useEffect(() => {
    try {
      sessionStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(-100)));
    } catch {
      /* storage unavailable */
    }
  }, [history]);

  useEffect(() => {
    if (follow.current) {
      lineRef.current?.scrollIntoView({ block: 'nearest' });
      follow.current = false;
    }
  }, [entries]);

  const run = useCallback(
    (raw) => {
      const line = raw.trim();
      follow.current = true;
      if (line) setHistory((h) => (h[h.length - 1] === line ? h : [...h, line]));
      if (line === 'clear') {
        setEntries([]);
        setCode(0);
        return;
      }
      const ctx = { cwd, setCwd, history: [...history, line], actions, theme: actions.theme };
      let res;
      try {
        res = execute(line, ctx);
      } catch (e) {
        res = { out: <p className="c-red">zsh: {String(e.message)}</p>, code: 1 };
      }
      setCode(res.code);
      setEntries((list) => [...list, entry({ cwd: vfs.display(cwd), input: raw, out: res.out, code: res.code })]);
    },
    [cwd, history, actions],
  );

  useImperativeHandle(ref, () => ({
    run: (cmd) => {
      run(cmd);
    },
    focus: () => {
      inputRef.current?.focus({ preventScroll: true });
      lineRef.current?.scrollIntoView({ block: 'center' });
    },
  }));

  const set = (value) => {
    setInput(value);
    setCaret(value.length);
    requestAnimationFrame(() => inputRef.current?.setSelectionRange(value.length, value.length));
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      run(input);
      setInput('');
      setCaret(0);
      histIdx.current = null;
      return;
    }
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      if (!history.length) return;
      e.preventDefault();
      if (histIdx.current === null) draft.current = input;
      const up = e.key === 'ArrowUp';
      let i = histIdx.current ?? history.length;
      i = up ? Math.max(0, i - 1) : i + 1;
      if (i >= history.length) {
        histIdx.current = null;
        set(draft.current);
      } else {
        histIdx.current = i;
        set(history[i]);
      }
      return;
    }
    if (e.key === 'Tab' && input.trim()) {
      e.preventDefault();
      const { value, options } = complete(input, { cwd, theme: actions.theme });
      set(value);
      if (options.length) {
        follow.current = true;
        setEntries((list) => [
          ...list,
          entry({
            cwd: vfs.display(cwd),
            input,
            code: 0,
            out: (
              <ul className="ls">
                {options.map((o) => (
                  <li key={o}>{o}</li>
                ))}
              </ul>
            ),
          }),
        ]);
      }
      return;
    }
    if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      setEntries([]);
      return;
    }
    if (e.ctrlKey && e.key.toLowerCase() === 'c') {
      if (window.getSelection()?.toString()) return;
      e.preventDefault();
      setEntries((list) => [...list, entry({ cwd: vfs.display(cwd), input: `${input}^C`, out: null, code: 130 })]);
      setCode(130);
      set('');
      return;
    }
    if (e.ctrlKey && e.key.toLowerCase() === 'u') {
      e.preventDefault();
      set('');
      return;
    }
    if (e.key === 'Escape') {
      set('');
    }
  };

  const syncCaret = (e) => setCaret(e.target.selectionStart ?? input.length);

  const focusFromClick = (e) => {
    if (e.target.closest('button, a, input') || window.getSelection()?.toString()) return;
    inputRef.current?.focus({ preventScroll: true });
  };

  const before = input.slice(0, caret);
  const at = input.slice(caret, caret + 1);
  const after = input.slice(caret + 1);

  return (
    <section id="shell" className="section shell is-revealed" aria-label="Interactive shell" data-section="shell">
      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
      <div className="shell__screen" onClick={focusFromClick}>
        <div className="shell__motd">
          <p>
            <span className="c-accent">BryanOS 2.0</span> interactive shell. Type <Run cmd="help" /> to list the
            commands.
          </p>
          <p className="c-muted">Tab completes, ↑ ↓ browse history, Ctrl+L clears, Ctrl+K searches everything.</p>
        </div>
        <div className="shell__log" role="log" aria-live="polite" aria-label="Shell output">
          {entries.map((en) => (
            <div key={en.id} className="shell__entry">
              {en.input !== undefined && (
                <p className="cmdline">
                  <Prompt cwd={en.cwd} />
                  <span className="cmdline__cmd">{en.input}</span>
                </p>
              )}
              {en.out && <div className="shell__out">{en.out}</div>}
            </div>
          ))}
        </div>
        <div className="cmdline shell__line" ref={lineRef}>
          <Prompt cwd={vfs.display(cwd)} code={code} />
          <span className="shell__field">
            <input
              ref={inputRef}
              className="shell__input"
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                syncCaret(e);
                histIdx.current = null;
              }}
              onKeyDown={onKeyDown}
              onKeyUp={syncCaret}
              onSelect={syncCaret}
              onClick={syncCaret}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              aria-label="Shell command. Type a command, then press Enter. Type help for the list."
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="send"
            />
            <span className="shell__mirror" aria-hidden="true">
              {before}
              <span className={`cursor cursor--block ${focused ? '' : 'is-idle'}`}>{at || ' '}</span>
              {after}
              {!input && !focused && <span className="shell__placeholder">type a command, or tap one below</span>}
            </span>
          </span>
        </div>
      </div>
      <div className="chips shell__chips" role="group" aria-label="Suggested commands">
        {SUGGESTIONS.map((s) => (
          <Run key={s} cmd={s} className="chip" />
        ))}
      </div>
    </section>
  );
});

export default Shell;
