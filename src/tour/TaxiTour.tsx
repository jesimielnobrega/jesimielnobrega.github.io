import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { ArrowUpRight, CarTaxiFront, Clock3, Megaphone, RotateCcw, Users, X } from 'lucide-react';
import { copy, systems, type Lang, type SystemId } from '../content';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { BorderBeam } from '@/components/magicui/border-beam';
import type { City } from './city';

export type Ride = { mode: 'free' | 'race'; to?: SystemId; n: number };
type Stage = 'off' | 'free' | 'brief' | 'race' | 'end';

const SHIFT = 120;
const byId = (id: SystemId) => systems.find((s) => s.id === id)!;
const shuffle = (a: SystemId[]) => a.map((v) => [Math.random(), v] as const).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
export const taxiBest = () => { try { return localStorage.getItem('taxi_best'); } catch { return null; } };

/** A cidade só é descarregada quando a secção se aproxima do ecrã. */
export default function TaxiTour({ lang, night, ride, onDetails, onOpenChange }: { lang: Lang; night: boolean; ride?: Ride; onDetails: (id: SystemId) => void; onOpenChange: (open: boolean) => void }) {
  const t = copy[lang].tour;
  const canvas = useRef<HTMLCanvasElement>(null);
  const root = useRef<HTMLElement>(null);
  const city = useRef<City>(undefined);
  const dot = useRef<SVGGElement>(null);
  const kmh = useRef<HTMLSpanElement>(null);
  const beat = useRef(0);
  const [state, setState] = useState<'wait' | 'load' | 'ready' | 'fail'>('wait');
  const [stage, setStage] = useState<Stage>('off');
  const [at, setAt] = useState<SystemId>();
  const [goal, setGoal] = useState<SystemId>();
  const [line, setLine] = useState<SystemId[]>([]);
  const [turn, setTurn] = useState(0);
  const [left, setLeft] = useState(SHIFT);
  const [say, setSay] = useState<{ ok: boolean; n: number }>();
  const [best, setBest] = useState(taxiBest);
  const [touch] = useState(() => matchMedia('(pointer: coarse)').matches);
  const open = stage !== 'off';
  const live = useRef({ stage, line, turn, left });
  live.current = { stage, line, turn, left };

  const finish = useCallback((done: number, secs: number) => {
    setStage('end'); city.current?.drive(false); setAt(undefined); setGoal(undefined);
    const mark = done === 7 ? `7/7, ${secs} s` : `${done}/7`;
    const old = taxiBest(), score = (m: string | null) => (m ? parseInt(m) * 1000 + (parseInt(m.split(', ')[1]) || 0) : -1);
    if (score(mark) > score(old)) { try { localStorage.setItem('taxi_best', mark); } catch { /* fica só nesta visita */ } setBest(mark); }
    if (done === 7) confetti({ particleCount: 160, spread: 90, origin: { y: 0.7 }, zIndex: 95, disableForReducedMotion: true });
  }, []);

  const arrive = useCallback((id: SystemId) => {
    const s = live.current;
    setGoal(undefined);
    if (s.stage === 'race') {
      const ok = s.line[s.turn] === id;
      setSay({ ok, n: Date.now() });
      if (!ok) { setLeft((v) => Math.max(1, v - 5)); return; }
      if (s.turn === s.line.length - 1) finish(7, s.left);
      else setTurn(s.turn + 1);
    } else setAt(id);
  }, [finish]);

  useEffect(() => {
    let dead = false;
    let ro: ResizeObserver | undefined, io: IntersectionObserver | undefined;
    const near = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting || city.current || dead) return;
      near.disconnect();
      setState('load');
      try {
        // Espera por uma folga, para não travar a entrada da página.
        await new Promise<void>((ok) => ('requestIdleCallback' in window ? requestIdleCallback(() => ok(), { timeout: 1500 }) : setTimeout(ok, 400)));
        const { City } = await import('./city');
        if (dead || !canvas.current) return;
        const c = new City(canvas.current, systems, {
          onArrive: arrive,
          onLeave: () => setAt(undefined),
          onTick: (x, z, h, v) => {
            if (beat.current++ % 3) return;
            dot.current?.setAttribute('transform', `translate(${x} ${z}) rotate(${180 - (h * 180) / Math.PI})`);
            const s = String(Math.round(v)); if (kmh.current && kmh.current.textContent !== s) kmh.current.textContent = s;
          },
        }, matchMedia('(prefers-reduced-motion: reduce)').matches);
        city.current = c;
        c.setNight(document.documentElement.classList.contains('dark'));
        await c.ready();
        if (dead) { c.dispose(); return; }
        c.size();
        ro = new ResizeObserver(() => c.size()); ro.observe(canvas.current);
        // Só anda quando ocupa uma parte razoável do ecrã: espreitar por baixo da entrada não chega.
        io = new IntersectionObserver(([v]) => (v.intersectionRatio > 0.3 ? c.start() : c.stop()), { threshold: [0, 0.31] }); io.observe(canvas.current!);
        setState('ready');
      } catch { if (!dead) setState('fail'); }
    }, { rootMargin: '600px' });
    near.observe(root.current!);
    return () => { dead = true; near.disconnect(); ro?.disconnect(); io?.disconnect(); city.current?.dispose(); city.current = undefined; };
  }, [arrive]);

  useEffect(() => { city.current?.setNight(night); }, [night, state]);

  const enter = useCallback((mode: 'free' | 'race') => {
    city.current?.reset(); setAt(undefined); setGoal(undefined); setSay(undefined);
    if (mode === 'race') { setStage('brief'); city.current?.drive(false); } else { setStage('free'); city.current?.drive(true); }
  }, []);

  const begin = () => {
    city.current?.reset(); city.current?.drive(true);
    setLine(shuffle(systems.map((s) => s.id))); setTurn(0); setLeft(SHIFT); setSay(undefined); setStage('race');
  };
  const leave = useCallback(() => { setStage('off'); setAt(undefined); setGoal(undefined); city.current?.drive(false); }, []);
  const send = useCallback((id: SystemId) => { setAt(undefined); setGoal(id); city.current?.goTo(id); }, []);

  // Pedidos vindos do resto da página: terminal, entrada, sistemas e jogos
  useEffect(() => {
    if (!ride || state !== 'ready') return;
    enter(ride.mode);
    if (ride.to) { const id = ride.to; setTimeout(() => send(id), 700); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ride?.n, state]);

  useEffect(() => {
    onOpenChange(open);
    if (!open) return;
    const y = scrollY, b = document.body.style;
    b.overflow = 'hidden';
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && leave();
    addEventListener('keydown', esc);
    root.current?.querySelector<HTMLElement>('.exit')?.focus({ preventScroll: true });
    return () => { b.overflow = ''; removeEventListener('keydown', esc); scrollTo({ top: y, behavior: 'instant' }); };
  }, [open, leave, onOpenChange]);

  useEffect(() => {
    if (stage !== 'race') return;
    const id = setInterval(() => setLeft((v) => v - 1), 1000);
    return () => clearInterval(id);
  }, [stage]);
  useEffect(() => { if (stage === 'race' && left <= 0) finish(turn, 0); }, [left, stage, turn, finish]);
  useEffect(() => { if (!say) return; const id = setTimeout(() => setSay(undefined), 1700); return () => clearTimeout(id); }, [say]);

  // Tocar num edifício, sem confundir com arrastar
  const press = useRef({ x: 0, y: 0 });
  const tap = (e: React.PointerEvent) => {
    if (!open || Math.hypot(e.clientX - press.current.x, e.clientY - press.current.y) > 10 || !['free', 'race'].includes(stage)) return;
    const id = city.current?.hit(e.clientX, e.clientY);
    if (id) send(id);
  };

  const horn = () => {
    try {
      const a = new AudioContext(), g = a.createGain(); g.connect(a.destination);
      g.gain.setValueAtTime(0.0001, a.currentTime); g.gain.exponentialRampToValueAtTime(0.12, a.currentTime + 0.02); g.gain.setValueAtTime(0.12, a.currentTime + 0.28); g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + 0.36);
      [392, 494].forEach((f) => { const o = a.createOscillator(); o.type = 'square'; o.frequency.value = f; o.connect(g); o.start(); o.stop(a.currentTime + 0.38); });
      setTimeout(() => a.close(), 600);
    } catch { /* sem som */ }
  };

  const here = at && byId(at);
  const who = stage === 'race' ? byId(line[turn] ?? 'etp') : undefined;

  return (
    <section id="visita" className={open ? 'tour open' : 'tour'} ref={root} role={open ? 'dialog' : undefined} aria-modal={open || undefined} aria-label={t.title}>
      <canvas ref={canvas} onPointerDown={(e) => { press.current = { x: e.clientX, y: e.clientY }; }} onPointerUp={tap} aria-hidden="true" />

      {!open && (
        <div className="cover">
          <div className="wrap">
            <h2>{t.title}</h2>
            <p>{state === 'fail' ? t.fail : t.sub}</p>
            <div className="actions">
              {state === 'fail'
                ? <Button asChild size="lg"><a href="#sistemas">{t.retry}</a></Button>
                : <>
                    <Button size="lg" disabled={state !== 'ready'} onClick={() => enter('free')}><CarTaxiFront className="size-6" />{state === 'ready' ? t.start : t.loading}</Button>
                    <Button size="lg" variant="outline" disabled={state !== 'ready'} onClick={() => enter('race')}><Users className="size-5" />{t.race}</Button>
                  </>}
            </div>
          </div>
        </div>
      )}

      {open && (
        <>
          <div className="hud">
            <ToggleGroup type="single" value={stage === 'free' ? 'free' : 'race'} onValueChange={(v) => v && enter(v as 'free' | 'race')} spacing={1} aria-label={t.title} className="modes">
              <ToggleGroupItem value="free"><CarTaxiFront />{t.free}</ToggleGroupItem>
              <ToggleGroupItem value="race"><Users />{t.race}</ToggleGroupItem>
            </ToggleGroup>
            <span className="speed" aria-hidden="true"><b><span ref={kmh}>0</span></b> {t.spd}</span>
            <Tooltip><TooltipTrigger asChild><Button variant="secondary" size="icon" onClick={horn} aria-label={t.horn}><Megaphone /></Button></TooltipTrigger><TooltipContent>{t.horn}</TooltipContent></Tooltip>
            <Button variant="secondary" size="sm" className="exit" onClick={leave} aria-label={t.leave}><X /><span className="lbl">{t.leave}</span></Button>
          </div>

          {(stage === 'free' || stage === 'race') && <svg className="mini" viewBox="-64 -52 128 104" role="img" aria-label={t.map}>
            <rect x="-62" y="-50" width="124" height="100" rx="16" />
            <path d="M-38-28H38V28H-38ZM0-28V44M-38 0H38" />
            {systems.map((s) => { const p = MINI[s.id]; return <circle key={s.id} cx={p[0]} cy={p[1]} r={goal === s.id ? 6.5 : 4.6} fill={s.tone} />; })}
            <g ref={dot}><path className="me" d="M0-7 5 6H-5Z" /></g>
          </svg>}

          {(stage === 'free' || stage === 'race') && (
            <div className={stage === 'race' ? 'dest racing' : 'dest'} role="group" aria-label={t.where}>
              {systems.map((s) => (
                <button key={s.id} type="button" onClick={() => send(s.id)} aria-pressed={goal === s.id || at === s.id} aria-label={`${t.go} ${s.name}`} style={{ '--tone': s.tone } as React.CSSProperties}>
                  <span className={s.dark ? 'mark dark' : 'mark'}><img src={`./assets/logos/${s.logo}`} alt="" /></span><span>{s.name.replace('Portal do ', '')}</span>
                </button>
              ))}
            </div>
          )}

          <AnimatePresence mode="wait">
            {stage === 'free' && here && (
              <motion.div className="sheet" key={here.id} style={{ '--tone': here.tone } as React.CSSProperties} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 26 }}>
                <img src={`./assets/shots/${here.shot}-480.webp`} alt="" width={480} height={300} />
                <div>
                  <h3>{here.name}</h3><p className="full">{here.full[lang]}</p>
                  <p className="body">{here.body[lang]}</p>
                  <div className="actions">
                    <Button asChild size="sm"><a href={`https://${here.host}`} target="_blank" rel="noopener noreferrer" aria-label={`${t.visit} ${here.host}`}>{t.visit} <span className="host">{here.host}</span><ArrowUpRight /></a></Button>
                    <Button variant="outline" size="sm" onClick={() => { leave(); onDetails(here.id); }}>{t.more}</Button>
                  </div>
                </div>
              </motion.div>
            )}
            {stage === 'free' && !here && (
              <motion.p className="hint" key={goal ?? 'hint'} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{goal ? `${t.heading} ${byId(goal).name}` : touch ? t.touch : t.keys}</motion.p>
            )}
            {who && (
              <motion.div className="ask" key={turn} initial={{ y: 40, opacity: 0, rotate: -2 }} animate={{ y: 0, opacity: 1, rotate: 0 }} exit={{ y: -20, opacity: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 22 }} aria-live="polite">
                <Rider n={turn} />
                <p><span>{t.asks}</span>{who.ask[lang]}</p>
                <BorderBeam />
              </motion.div>
            )}
          </AnimatePresence>

          {stage === 'race' && (
            <div className="clock" data-low={left <= 20}>
              <p><Clock3 /><b>{Math.floor(left / 60)}:{String(Math.max(0, left % 60)).padStart(2, '0')}</b><span><i>{t.done}</i> {turn}/7</span></p>
              <Progress value={(left / SHIFT) * 100} aria-label={t.left} />
            </div>
          )}

          <AnimatePresence>{say && stage === 'race' && <motion.p key={say.n} className="verdictbig" data-ok={say.ok} role="status" initial={{ scale: 0.6, opacity: 0, x: '-50%' }} animate={{ scale: 1, opacity: 1, x: '-50%' }} exit={{ opacity: 0, y: -30, x: '-50%' }} transition={{ type: 'spring', stiffness: 380, damping: 18 }}>{say.ok ? t.right : t.wrong}</motion.p>}</AnimatePresence>

          {touch && (stage === 'free' || stage === 'race') && !here && <Stick label={t.stick} onMove={(x, y) => { if (city.current) city.current.stick = { x, y }; if (x || y) setGoal(undefined); }} />}

          {stage === 'brief' && (
            <div className="panel">
              <Users className="size-10" /><h3>{t.raceT}</h3><p>{t.raceB}</p>
              <p className="soft">{touch ? t.touch : t.keys}</p>
              {best && <p className="soft">{t.best}: {best}</p>}
              <Button size="lg" onClick={begin}>{t.raceGo}</Button>
            </div>
          )}
          {stage === 'end' && (
            <div className="panel">
              <h3>{turn >= 6 && left > 0 ? t.endAll : t.endT}</h3>
              <p>{t.endB(left > 0 ? 7 : turn, left)}</p>
              {best && <p className="soft">{t.best}: {best}</p>}
              <div className="actions"><Button onClick={begin}><RotateCcw />{t.again}</Button><Button variant="outline" onClick={() => enter('free')}>{t.free}</Button></div>
              <h4>{t.answers}</h4>
              <ul>{line.map((id) => { const s = byId(id); return <li key={id}><span className={s.dark ? 'mark dark' : 'mark'}><img src={`./assets/logos/${s.logo}`} alt="" /></span><span><b>{s.name}</b>{s.ask[lang]}</span></li>; })}</ul>
            </div>
          )}
        </>
      )}
    </section>
  );
}

const MINI: Record<SystemId, [number, number]> = { etp: [-19, -39], ipel: [19, -39], sipe: [-19, -13], piga: [19, -13], reprogest: [-19, 15], sge: [19, 15], ipil: [51, 0] };

/** Retrato simples do passageiro; muda de cor a cada pedido. */
function Rider({ n }: { n: number }) {
  const skin = ['#8d5a3a', '#6f4329', '#a56b45', '#5b3722'][n % 4], top = ['#ff9c1a', '#4d86f5', '#ee2a92', '#35b57a', '#9b8cf5', '#e5533d', '#17a5d0'][n % 7];
  return (
    <svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="40" fill="#ffd21c" /><path d="M12 80c2-19 13-26 28-26s26 7 28 26z" fill={top} /><path d="M33 46h14v12a7 7 0 0 1-14 0z" fill={skin} /><circle cx="40" cy="35" r="15" fill={skin} />
      {n % 2 ? <path d="M23 36c-3-16 7-24 17-24s20 8 17 24c-3-7-8-11-17-11s-14 4-17 11z" fill="#191416" /> : <path d="M20 50c-3-26 6-39 20-39s23 13 20 39l-6-2c2-12-2-22-14-22S24 36 26 48z" fill="#191416" />}
      <circle cx="34.500" cy="36" r="1.900" fill="#191416" /><circle cx="45.500" cy="36" r="1.900" fill="#191416" /><path d="M35 42.500q5 4 10 0" fill="none" stroke="#191416" strokeWidth="1.900" strokeLinecap="round" /></svg>
  );
}

function Stick({ label, onMove }: { label: string; onMove: (x: number, y: number) => void }) {
  const [p, setP] = useState({ x: 0, y: 0 });
  const move = (e: React.PointerEvent) => {
    if (e.type === 'pointermove' && !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const r = e.currentTarget.getBoundingClientRect(), R = r.width / 2;
    let x = (e.clientX - r.left - R) / (R * 0.7), y = (e.clientY - r.top - R) / (R * 0.7);
    const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
    setP({ x, y }); onMove(x, -y);
  };
  const end = () => { setP({ x: 0, y: 0 }); onMove(0, 0); };
  return (
    <div className="stick" role="group" aria-label={label} onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); move(e); }} onPointerMove={move} onPointerUp={end} onPointerCancel={end}>
      <i style={{ transform: `translate(${p.x * 34}px, ${p.y * 34}px)` }} />
    </div>
  );
}
