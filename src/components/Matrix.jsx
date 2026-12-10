import { useEffect, useRef, useState } from 'react';

const GLYPHS = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789BRYAN<>/{}$#';
const DURATION = 9000;

export default function Matrix({ onDone }) {
  const canvasRef = useRef(null);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const css = getComputedStyle(document.documentElement);
    const accent = css.getPropertyValue('--accent').trim() || '#c084fc';
    const head = css.getPropertyValue('--fg').trim() || '#ffffff';
    const bg = css.getPropertyValue('--bg').trim() || '#000000';
    const size = 16;
    let drops = [];
    let raf = 0;
    let last = 0;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cols = Math.ceil(window.innerWidth / size);
      drops = Array.from({ length: cols }, () => Math.floor(Math.random() * -40));
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
    };
    resize();

    const draw = (t) => {
      raf = requestAnimationFrame(draw);
      if (t - last < 45) return;
      last = t;
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
      ctx.globalAlpha = 1;
      ctx.font = `${size}px "JetBrains Mono Variable", monospace`;
      drops.forEach((y, i) => {
        const ch = GLYPHS[(Math.random() * GLYPHS.length) | 0];
        ctx.fillStyle = Math.random() > 0.96 ? head : accent;
        ctx.fillText(ch, i * size, y * size);
        if (y * size > window.innerHeight && Math.random() > 0.975) drops[i] = 0;
        else drops[i] = y + 1;
      });
    };
    raf = requestAnimationFrame(draw);

    // Ignore the very keystroke (Enter) that launched the command.
    const mountedAt = performance.now();
    const leave = (e) => {
      if (e && e.timeStamp && e.timeStamp < mountedAt) return;
      if (e?.type === 'keydown') e.preventDefault(); // don't type the key into the shell
      setLeaving(true);
    };
    const timer = setTimeout(leave, DURATION);
    window.addEventListener('resize', resize);
    window.addEventListener('keydown', leave);
    window.addEventListener('pointerdown', leave);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', leave);
      window.removeEventListener('pointerdown', leave);
    };
  }, []);

  useEffect(() => {
    if (!leaving) return undefined;
    const t = setTimeout(onDone, 450);
    return () => clearTimeout(t);
  }, [leaving, onDone]);

  return (
    <div className={`matrix ${leaving ? 'is-leaving' : ''}`} aria-hidden="true">
      <canvas ref={canvasRef} />
      <p className="matrix__hint">press any key to exit</p>
    </div>
  );
}
