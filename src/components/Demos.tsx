import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { NumberTicker } from '@/components/magicui/number-ticker';
import SpotlightCard from '@/components/reactbits/SpotlightCard';
import { copy, type Lang } from '../content';
import { dots, provinces } from '../data/angola';

export const group = (n: number, lang: Lang) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, lang === 'pt' ? '\u202f' : ',');
const dec = (n: number, lang: Lang) => n.toFixed(1).replace('.', lang === 'pt' ? ',' : '.');

/** Magic UI NumberTicker, com o separador de milhares da língua. */
const Num = ({ to, lang, from = to }: { to: number; lang: Lang; from?: number }) => <NumberTicker value={to} startValue={from} separator={lang === 'pt' ? '\u202f' : ','} />;

/** React Bits SpotlightCard nas cores do site. */
function Card({ tone, className = '', children }: { tone: string; className?: string; children: React.ReactNode }) {
  return (
    <SpotlightCard className={`demo ${className}`} color={tone} style={{ '--tone': tone } as React.CSSProperties}>
      {children}
    </SpotlightCard>
  );
}

export default function Demos({ lang }: { lang: Lang }) {
  const t = copy[lang].play;
  return (
    <section id="experimentar" className="demos wrap">
      <h2>{t.title}</h2>
      <p className="sub">{t.sub}</p>
      <div className="bento">
        <MapDemo lang={lang} />
        <Grades lang={lang} />
        <Pay lang={lang} />
        <Counter lang={lang} />
      </div>
    </section>
  );
}

const X0 = 11.3, X1 = 24.3, Y0 = -4.1, Y1 = -18.3;

function MapDemo({ lang }: { lang: Lang }) {
  const t = copy[lang].play.map;
  const canvas = useRef<HTMLCanvasElement>(null);
  const [pick, setPick] = useState(8);
  const [sent, setSent] = useState<{ n: number; p: number }>();
  const fire = useRef<(i: number, mine?: boolean) => void>(() => {});
  const chosen = useRef(8);
  chosen.current = pick;

  useEffect(() => {
    const c = canvas.current!, g = c.getContext('2d')!;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, k = 1, ox = 0, oy = 0, raf = 0, seen = false, next = 0;
    let shots: { i: number; t: number; mine?: boolean }[] = [];
    let rings: { t: number; mine?: boolean }[] = [];
    let mouse = { x: -999, y: -999 };
    const pt = (lon: number, lat: number): [number, number] => [ox + (lon - X0) * k, oy + (Y0 - lat) * k];
    const size = () => {
      const d = Math.min(2, devicePixelRatio);
      w = c.clientWidth; h = c.clientHeight;
      c.width = w * d; c.height = h * d;
      g.setTransform(d, 0, 0, d, 0, 0);
      k = Math.min(w / (X1 - X0), h / (Y0 - Y1));
      ox = (w - k * (X1 - X0)) / 2; oy = (h - k * (Y0 - Y1)) / 2;
      draw(performance.now());
    };
    // Os pontos parados ficam pintados à parte; em cada imagem só se desenham os que estão acesos.
    const base = document.createElement('canvas');
    let key = '';
    const rest = (light: boolean) => {
      const want = `${c.width}x${c.height}${light}`;
      if (key === want || !c.width) return;
      key = want; base.width = c.width; base.height = c.height;
      const b = base.getContext('2d')!; b.scale(c.width / w, c.height / h);
      b.fillStyle = light ? 'rgba(17,19,24,.2)' : 'rgba(255,255,255,.17)';
      b.beginPath();
      for (let i = 0; i < dots.length; i += 2) { const [x, y] = pt(dots[i], dots[i + 1]); b.moveTo(x + k * 0.1, y); b.arc(x, y, k * 0.1, 0, 7); }
      b.fill();
    };
    const draw = (now: number) => {
      const light = document.documentElement.classList.contains('light');
      rest(light);
      const [lx, ly] = pt(provinces[0][1], provinces[0][2]);
      g.clearRect(0, 0, w, h);
      if (base.width) g.drawImage(base, 0, 0, w, h);
      if (rings.length || mouse.x > -900) for (let i = 0; i < dots.length; i += 2) {
        const [x, y] = pt(dots[i], dots[i + 1]);
        let glow = 0;
        for (const r of rings) { const d = Math.abs(Math.hypot(x - lx, y - ly) - r.t * w * 0.9); if (d < 26) glow = Math.max(glow, (1 - d / 26) * (1 - r.t) * (r.mine ? 1 : 0.5)); }
        const m = Math.max(0, 1 - Math.hypot(x - mouse.x, y - mouse.y) / 70);
        const v = Math.max(glow, m * 0.8);
        if (v <= 0.04) continue;
        g.fillStyle = `rgba(240,138,28,${0.25 + v * 0.75})`;
        g.beginPath(); g.arc(x, y, k * 0.1 + v * k * 0.07, 0, 7); g.fill();
      }
      for (const s of shots) {
        const [x, y] = pt(provinces[s.i][1], provinces[s.i][2]);
        const mx = (x + lx) / 2, my = (y + ly) / 2 - Math.hypot(x - lx, y - ly) * 0.34;
        const at = (q: number): [number, number] => [(1 - q) ** 2 * x + 2 * (1 - q) * q * mx + q * q * lx, (1 - q) ** 2 * y + 2 * (1 - q) * q * my + q * q * ly];
        const steps = 18, tail = 0.35;
        for (let j = 0; j < steps; j++) {
          const q = s.t - (j / steps) * tail;
          if (q < 0 || q > 1) continue;
          const [ax, ay] = at(q);
          g.fillStyle = `rgba(240,138,28,${(1 - j / steps) * (s.mine ? 1 : 0.6)})`;
          g.beginPath(); g.arc(ax, ay, (s.mine ? 4.2 : 2.6) * (1 - (j / steps) * 0.7), 0, 7); g.fill();
        }
      }
      provinces.forEach(([, lon, lat], i) => {
        const [x, y] = pt(lon, lat), on = i === chosen.current;
        if (on) { g.strokeStyle = '#f08a1c'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 11 + (still ? 0 : Math.sin(now / 260) * 2), 0, 7); g.stroke(); }
        g.fillStyle = i === 0 ? '#f08a1c' : light ? '#111318' : '#fff';
        g.beginPath(); g.arc(x, y, i === 0 ? 6.5 : 4, 0, 7); g.fill();
      });
    };
    let last = 0;
    const loop = (now: number) => {
      raf = seen ? requestAnimationFrame(loop) : 0;
      if (now - last < 24) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (now > next) { shots.push({ i: 1 + Math.floor(Math.random() * 20), t: 0 }); next = now + 900 + Math.random() * 900; }
      for (const s of shots) { s.t += dt * (s.mine ? 0.75 : 0.6); if (s.t >= 1.0 && s.t - dt * 0.76 < 1.0) rings.push({ t: 0, mine: s.mine }); }
      shots = shots.filter((s) => s.t < 1.35);
      for (const r of rings) r.t += dt * 0.6;
      rings = rings.filter((r) => r.t < 1);
      draw(now);
    };
    fire.current = (i, mine) => { if (still) draw(performance.now()); else shots.push({ i, t: 0, mine }); };
    const near = (e: PointerEvent) => {
      const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      mouse = e.pointerType === 'touch' ? mouse : { x, y };
      return provinces.map(([, a, b], i) => { const [px, py] = pt(a, b); return [i, Math.hypot(px - x, py - y)] as const; }).sort((a, b) => a[1] - b[1])[0];
    };
    const move = (e: PointerEvent) => { const n = near(e); c.style.cursor = n[1] < 40 ? 'pointer' : ''; };
    const click = (e: PointerEvent) => { const n = near(e); if (n[1] < 60) { setPick(n[0]); send(n[0]); } };
    const out = () => { mouse = { x: -999, y: -999 }; };
    const ro = new ResizeObserver(size); ro.observe(c);
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf && !still) { last = performance.now(); raf = requestAnimationFrame(loop); } }); io.observe(c);
    c.addEventListener('pointermove', move); c.addEventListener('click', click as EventListener); c.addEventListener('pointerleave', out);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); c.removeEventListener('pointermove', move); c.removeEventListener('click', click as EventListener); c.removeEventListener('pointerleave', out); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function send(i: number) { fire.current(i, true); setSent((s) => ({ n: (s?.n ?? 0) + 1, p: i })); }

  return (
    <Card tone="#f08a1c" className="map">
      <div className="side">
        <h3>{t.t}</h3>
        <p>{t.b}</p>
        <div className="send">
          <Select value={String(pick)} onValueChange={(v) => { setPick(+v); send(+v); }}>
            <SelectTrigger className="flex-1" aria-label={t.n3}><SelectValue /></SelectTrigger>
            <SelectContent position="popper" className="max-h-72">{provinces.map(([n], i) => <SelectItem key={n} value={String(i)}>{n}</SelectItem>)}</SelectContent>
          </Select>
          <Button className="tone" onClick={() => send(pick)}>{t.send}</Button>
        </div>
        <p className="live" aria-live="polite">{sent && <motion.span key={sent.n} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>{t.sent}: {provinces[sent.p][0]}.</motion.span>}</p>
        <dl>
          <div className="big"><dd><Num from={0} to={231925} lang={lang} /></dd><dt>{t.n1}</dt></div>
          <div><dd><Num from={0} to={283} lang={lang} /></dd><dt>{t.n2}</dt></div>
          <div><dd><Num from={0} to={21} lang={lang} /></dd><dt>{t.n3}</dt></div>
        </dl>
        <p className="note">{t.src}</p>
      </div>
      <canvas ref={canvas} role="img" aria-label={`Angola, 21 ${t.n3}`} />
      <span className="by">Acesso ETP</span>
    </Card>
  );
}

function Field({ label, value, set, min, max, step = 1, show }: { label: string; value: number; set: (n: number) => void; min: number; max: number; step?: number; show: string }) {
  return (
    <div className="slide">
      <span>{label}</span><output>{show}</output>
      <Slider className="col-span-2" aria-label={label} aria-valuetext={show} min={min} max={max} step={step} value={[value]} onValueChange={([v]) => set(v)} />
    </div>
  );
}

function Grades({ lang }: { lang: Lang }) {
  const t = copy[lang].play.grade;
  const [g, setG] = useState([12, 8, 14]);
  const avg = g.reduce((a, b) => a + b) / 3;
  const ok = avg >= 10;
  const ord = lang === 'pt' ? ['1.º', '2.º', '3.º'] : ['1st', '2nd', '3rd'];
  return (
    <Card tone="#9b8cf5">
      <h3>{t.t}</h3><p>{t.b}</p>
      <div className="grade">
        <div className="dial" data-ok={ok}>
          <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" /><motion.circle cx="60" cy="60" r="52" pathLength={1} animate={{ strokeDashoffset: 1 - avg / 20 }} transition={{ type: 'spring', stiffness: 120, damping: 18 }} strokeDasharray="1" initial={false} /></svg>
          <p><b>{dec(avg, lang)}</b><span>{t.avg}</span></p>
        </div>
        <div>
          {g.map((v, i) => <Field key={i} label={`${ord[i]} ${t.term}`} value={v} min={0} max={20} show={String(v)} set={(n) => setG(g.map((x, j) => (j === i ? n : x)))} />)}
        </div>
      </div>
      <p className="verdict" data-ok={ok} aria-live="polite"><motion.span key={String(ok) + lang} initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 16 }}>{ok ? t.pass : t.fail}</motion.span></p>
      <p className="note">{t.note}</p>
      <span className="by">PIGA</span>
    </Card>
  );
}

function Pay({ lang }: { lang: Lang }) {
  const t = copy[lang].play.pay;
  const [base, setBase] = useState(250000);
  const worker = base * 0.03, firm = base * 0.08;
  return (
    <Card tone="#17a5d0">
      <h3>{t.t}</h3><p>{t.b}</p>
      <Field label={t.base} value={base} min={100000} max={1000000} step={10000} show={`${group(base, lang)} Kz`} set={setBase} />
      <div className="split" aria-hidden="true"><motion.i animate={{ flexGrow: base - worker }} /><i className="a" style={{ flexGrow: worker * 2.2 }} /><i className="b" style={{ flexGrow: firm * 2.2 }} /></div>
      <dl className="lines">
        <div className="a"><dt>{t.worker}</dt><dd><Num to={worker} lang={lang} /> Kz</dd></div>
        <div className="b"><dt>{t.firm}</dt><dd><Num to={firm} lang={lang} /> Kz</dd></div>
        <div className="sum"><dt>{t.cost}</dt><dd><Num to={base + firm} lang={lang} /> Kz</dd></div>
      </dl>
      <p className="note">{t.note}</p>
      <span className="by">SGE</span>
    </Card>
  );
}

function Counter({ lang }: { lang: Lang }) {
  const t = copy[lang].play.shop;
  const [n, setN] = useState(240);
  const [color, setColor] = useState(false);
  const [big, setBig] = useState(false);
  const [duplex, setDuplex] = useState(true);
  const tier = n >= 200 ? ['200+', 10] as const : n >= 50 ? ['50+', 15] as const : ['1+', 20] as const;
  const each = tier[1] * (color ? 5 : 1) * (big ? 2 : 1);
  const sheets = duplex ? Math.ceil(n / 2) : n;
  const pile = Math.max(2, Math.round(sheets / 14));
  return (
    <Card tone="#ee2a92" className="shop">
      <div>
        <h3>{t.t}</h3><p>{t.b}</p>
        <Field label={t.pages} value={n} min={10} max={500} step={10} show={String(n)} set={setN} />
        <ToggleGroup type="multiple" spacing={2} className="opts" aria-label={t.b} value={[color && 'c', big && 'b', duplex && 'd'].filter(Boolean) as string[]} onValueChange={(v) => { setColor(v.includes('c')); setBig(v.includes('b')); setDuplex(v.includes('d')); }}>
          <ToggleGroupItem value="c">{t.color}</ToggleGroupItem><ToggleGroupItem value="b">{t.big}</ToggleGroupItem><ToggleGroupItem value="d">{t.duplex}</ToggleGroupItem>
        </ToggleGroup>
        <p className="note">{t.note}</p>
      </div>
      <div className="pile" aria-hidden="true">
        <AnimatePresence initial={false}>
          {Array.from({ length: pile }, (_, i) => (
            <motion.i key={i} data-color={color} style={{ bottom: i * 4, zIndex: i }} initial={{ y: -90, opacity: 0, rotate: 8 }} animate={{ y: 0, opacity: 1, rotate: (i % 3) - 1, width: big ? '100%' : '74%' }} exit={{ x: 140, opacity: 0, rotate: 16 }} transition={{ type: 'spring', stiffness: 260, damping: 22, delay: Math.min(0.25, i * 0.008) }} />
          ))}
        </AnimatePresence>
      </div>
      <div className="receipt">
        <p><span>{group(n, lang)} × {big ? 'A3' : 'A4'}</span><span>{group(each, lang)} Kz {t.each}</span></p>
        <p><span>{t.tier}</span><span>{tier[0]}</span></p>
        <p><span>{t.paper}</span><span>{group(sheets, lang)}</span></p>
        <p className="sum"><span>{t.total}</span><span><Num to={n * each} lang={lang} /> Kz</span></p>
      </div>
      <span className="by">REPROGEST</span>
    </Card>
  );
}
