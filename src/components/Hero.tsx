import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowDown, CarTaxiFront } from 'lucide-react';
import { copy, systems, type Lang, type SystemId } from '../content';
import type { Shell } from '../shell';
import { Button } from '@/components/ui/button';
import Magnet from '@/components/reactbits/Magnet';
import Prompt from './Prompt';

const TONES = ['#f08a1c', '#4d86f5', '#9b8cf5', '#17a5d0', '#ee2a92'];

export default function Hero({ lang, shell, onOpen, onFull, onTour }: { lang: Lang; shell: Shell; onOpen: (id: SystemId) => void; onFull: () => void; onTour: () => void }) {
  const t = copy[lang].hero;
  const [word, setWord] = useState(0);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => setWord((w) => (w + 1) % t.words.length), 2600);
    return () => clearInterval(id);
  }, [t]);

  return (
    <header className="hero wrap" id="topo">
      <div className="say">
        <p className="badge"><i />{t.badge}</p>
        <h1 aria-label={`${t.lead} ${t.words.join(', ')}`}>
          <span aria-hidden="true">{t.lead}</span>
          <span className="roll" aria-hidden="true" style={{ '--tone': TONES[word] } as React.CSSProperties}>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={lang + word} initial={{ y: '90%', opacity: 0, rotateX: -60 }} animate={{ y: 0, opacity: 1, rotateX: 0 }} exit={{ y: '-90%', opacity: 0, rotateX: 60 }} transition={{ type: 'spring', stiffness: 210, damping: 24 }}>
                {t.words[word]}
              </motion.span>
            </AnimatePresence>
          </span>
        </h1>
        <p className="sub">{t.sub}</p>
        <div className="actions">
          <Magnet><Button size="lg" onClick={onTour}><CarTaxiFront className="size-6" />{t.see}</Button></Magnet>
          <Button asChild size="lg" variant="outline"><a href="#sistemas">{t.systems}<ArrowDown /></a></Button>
        </div>
      </div>
      <Orbit label={t.orbit} onOpen={onOpen} word={word} />
      <Prompt lang={lang} shell={shell} onOpen={onOpen} onFull={onFull} />
    </header>
  );
}

/** Os logótipos passam por trás e pela frente do retrato, numa elipse que segue o rato. */
function Orbit({ label, onOpen, word }: { label: string; onOpen: (id: SystemId) => void; word: number }) {
  const box = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLButtonElement | null)[]>([]);
  const me = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const el = box.current!;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0, last = performance.now(), turn = 0.4, speed = 1, over = false, px = 0, py = 0, tx = 0, ty = 0, seen = true;
    // As medidas só mudam com a janela: lê-las em cada imagem obrigava o navegador a refazer o cálculo da página.
    let w = el.clientWidth, h = el.clientHeight;
    const size = new ResizeObserver(() => { w = el.clientWidth; h = el.clientHeight; });
    const front: boolean[] = [];
    const place = () => {
      items.current.forEach((b, i) => {
        if (!b) return;
        const a = turn + (i / systems.length) * Math.PI * 2;
        const depth = Math.sin(a);
        const x = Math.cos(a) * w * 0.43 + px * 14 * depth;
        const y = depth * h * 0.14 + Math.cos(a) * h * 0.07 + py * 10 * depth;
        const s = 0.74 + (depth + 1) * 0.2;
        b.style.transform = `translate(-50%,-50%) translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${s.toFixed(3)})`;
        if (front[i] !== depth > 0) { front[i] = depth > 0; b.style.zIndex = front[i] ? '3' : '1'; }
        b.style.opacity = (0.55 + (depth + 1) * 0.225).toFixed(2);
      });
      if (me.current) me.current.style.transform = `translate3d(calc(-50% - ${(px * 8).toFixed(1)}px),0,0)`;
    };
    const frame = (now: number) => {
      const dt = Math.min(50, now - last) / 1000;
      last = now;
      speed += ((over ? 0.08 : 1) - speed) * 0.08;
      turn += dt * 0.32 * speed;
      px += (tx - px) * 0.07;
      py += (ty - py) * 0.07;
      place();
      raf = seen ? requestAnimationFrame(frame) : 0;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      tx = (e.clientX / innerWidth) * 2 - 1;
      ty = (e.clientY / innerHeight) * 2 - 1;
    };
    const enter = () => { over = true; };
    const leave = () => { over = false; };
    const watch = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting && e.intersectionRatio > 0.05;
      if (seen && !still && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    }, { threshold: [0, 0.06] });
    size.observe(el);
    place();
    if (still) return () => size.disconnect();
    addEventListener('pointermove', move, { passive: true });
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointerleave', leave);
    watch.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      watch.disconnect(); size.disconnect();
      removeEventListener('pointermove', move);
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointerleave', leave);
    };
  }, []);

  return (
    <div className="orbit" ref={box} role="group" aria-label={label}>
      <div className="halo" aria-hidden="true">{TONES.map((c, i) => <b key={c} data-on={i === word} style={{ '--tone': c } as React.CSSProperties} />)}<i /><i /><i /></div>
      <img className="me" ref={me} src="./assets/entrada.webp" srcSet="./assets/entrada-520.webp 520w, ./assets/entrada.webp 900w" sizes="(max-width: 900px) 74vw, 460px" width={900} height={1092} alt="Jesimiel Nóbrega" fetchPriority="high" />
      {systems.map((s, i) => (
        <button key={s.id} type="button" ref={(b) => { items.current[i] = b; }} className={s.dark ? 'dark' : undefined} onClick={() => onOpen(s.id)} aria-label={s.name} title={s.name} style={{ '--tone': s.tone } as React.CSSProperties}>
          <img src={`./assets/logos/${s.logo}`} alt="" />
        </button>
      ))}
    </div>
  );
}
