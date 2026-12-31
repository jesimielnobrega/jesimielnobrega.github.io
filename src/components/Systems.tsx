import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'motion/react';
import { ArrowUpRight, CarTaxiFront, Pause, Play } from 'lucide-react';
import { copy, systems, type Lang, type SystemId } from '../content';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

const TURN = 7000;

export default function Systems({ lang, id, setId, auto, setAuto, onRide }: { lang: Lang; id: SystemId; setId: (id: SystemId) => void; auto: boolean; setAuto: (on: boolean) => void; onRide: (id: SystemId) => void }) {
  const t = copy[lang].systems;
  const at = systems.findIndex((s) => s.id === id);
  const s = systems[at];
  const [seen, setSeen] = useState(false);
  const [over, setOver] = useState(false);
  const [dir, setDir] = useState(1);
  const box = useRef<HTMLElement>(null);
  const moved = useRef(false);
  const area = useRef<DOMRect>(undefined);
  const rail = useRef<HTMLDivElement>(null);
  const rx = useSpring(useMotionValue(0), { stiffness: 140, damping: 18 });
  const ry = useSpring(useMotionValue(0), { stiffness: 140, damping: 18 });
  const running = auto && seen && !over;

  useEffect(() => {
    const w = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.3 });
    w.observe(box.current!);
    return () => w.disconnect();
  }, []);

  useEffect(() => {
    if (!running || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setTimeout(() => { setDir(1); setId(systems[(at + 1) % systems.length].id); }, TURN);
    return () => clearTimeout(timer);
  }, [running, at, setId]);

  useEffect(() => {
    const r = rail.current!, b = r.children[at] as HTMLElement;
    if (r.scrollWidth > r.clientWidth) r.scrollTo({ left: b.offsetLeft - (r.clientWidth - b.clientWidth) / 2, behavior: 'smooth' });
  }, [at]);

  const pick = (i: number) => {
    const n = (i + systems.length) % systems.length;
    setDir(i > at ? 1 : -1);
    setAuto(false);
    setId(systems[n].id);
  };

  const keys = (e: React.KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const n = (at + step + systems.length) % systems.length;
    pick(n);
    (rail.current!.children[n] as HTMLElement).focus({ preventScroll: true });
  };

  const tilt = (e: React.PointerEvent) => {
    if (e.pointerType === 'touch') return;
    const r = (area.current ??= e.currentTarget.getBoundingClientRect());
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 10);
    rx.set(((e.clientY - r.top) / r.height - 0.5) * -8);
  };

  return (
    <section id="sistemas" className="systems" ref={box} style={{ '--tone': s.tone } as React.CSSProperties}>
      <AnimatePresence initial={false}><motion.i key={s.tone} className="wash" aria-hidden="true" style={{ '--tone': s.tone } as unknown as React.CSSProperties} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.7 }} /></AnimatePresence>
      <div className="wrap">
        <div className="top">
          <div><h2>{t.title}</h2><p className="sub">{t.sub}</p></div>
          <Tooltip><TooltipTrigger asChild><Button variant="outline" size="icon" className="rounded-full" onClick={() => setAuto(!auto)} aria-label={auto ? t.pause : t.play}>{auto ? <Pause /> : <Play />}</Button></TooltipTrigger><TooltipContent>{auto ? t.pause : t.play}</TooltipContent></Tooltip>
        </div>

        <div className="switch">
          <div className="rail" role="tablist" aria-label={t.title} ref={rail} onKeyDown={keys}>
            {systems.map((x, i) => (
              <button key={x.id} type="button" role="tab" id={`tab-${x.id}`} aria-selected={i === at} aria-controls="ecra" tabIndex={i === at ? 0 : -1} onClick={() => pick(i)} style={{ '--tone': x.tone } as React.CSSProperties}>
                <span className={x.dark ? 'mark dark' : 'mark'}><img src={`./assets/logos/${x.logo}`} alt="" /></span>
                <span className="lbl"><b>{x.name}</b><small>{x.scope[lang]}</small></span>
                {i === at && running && <i key={at} className="timer" style={{ animationDuration: `${TURN}ms` }} />}
              </button>
            ))}
          </div>

          <div className="stage" id="ecra" role="tabpanel" aria-labelledby={`tab-${id}`} onPointerEnter={(e) => e.pointerType !== 'touch' && setOver(true)} onPointerLeave={() => setOver(false)}>
            <div className="tilt" onPointerMove={tilt} onPointerLeave={() => { area.current = undefined; rx.set(0); ry.set(0); }}>
              <motion.a className="window" href={`https://${s.host}`} target="_blank" rel="noopener noreferrer" style={{ rotateX: rx, rotateY: ry }} drag="x" dragDirectionLock dragSnapToOrigin dragConstraints={{ left: 0, right: 0 }} dragElastic={0.3}
                onDragStart={() => { moved.current = true; }} onDragEnd={(_, d) => { setTimeout(() => { moved.current = false; }, 50); if (Math.abs(d.offset.x) > 50) pick(at + (d.offset.x < 0 ? 1 : -1)); }} onClick={(e) => { if (moved.current) e.preventDefault(); }} draggable={false} aria-label={`${t.open} ${s.host}, ${copy[lang].tab}`}>
                <span className="chrome"><i /><i /><i /><span>{s.host}</span></span>
                <span className="view">
                  <AnimatePresence initial={false} custom={dir}>
                    <motion.img key={s.id} src={`./assets/shots/${s.shot}-960.webp`} srcSet={`./assets/shots/${s.shot}-480.webp 480w, ./assets/shots/${s.shot}-960.webp 960w`} sizes="(max-width: 900px) 92vw, 760px" width={960} height={600} alt={`${t.shot}: ${s.name}`} draggable={false}
                      initial={{ x: dir * 70 + '%', opacity: 0, scale: 0.94 }} animate={{ x: 0, opacity: 1, scale: 1 }} exit={{ x: dir * -40 + '%', opacity: 0, scale: 0.94 }} transition={{ type: 'spring', stiffness: 170, damping: 25 }} />
                  </AnimatePresence>
                </span>
              </motion.a>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div className="info" key={s.id + lang} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.22 }}>
                <div>
                  <h3>{s.name}</h3>
                  <p className="full">{s.full[lang]}</p>
                  <div className="actions"><Button asChild><a href={`https://${s.host}`} target="_blank" rel="noopener noreferrer">{t.open} {s.host}<ArrowUpRight /></a></Button><Button variant="outline" onClick={() => onRide(s.id)}><CarTaxiFront />{t.ride}</Button></div>
                </div>
                <div>
                  <p>{s.body[lang]}</p>
                  <ul>{s.has[lang].map((h) => <li key={h}>{h}</li>)}</ul>
                  <p className="tech">{s.stack.join(', ')}</p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
