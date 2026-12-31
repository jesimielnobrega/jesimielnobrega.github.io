import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Languages } from 'lucide-react';
import { copy, type Lang, type SystemId } from './content';
import { useShell } from './shell';
import { useTheme } from './hooks/useTheme';
import ScrollProgress from './components/ui/ScrollProgress';
import Hero from './components/Hero';
import Systems from './components/Systems';
import Demos from './components/Demos';
import Prompt from './components/Prompt';
import Matrix from './components/Matrix';
import { About, Contact, Dock, Games } from './components/Rest';
import BugHunterGame from './components/BugHunterGame';
import LogicPuzzleGame from './components/LogicPuzzleGame';
import TaxiTour, { type Ride } from './tour/TaxiTour';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { TooltipProvider } from '@/components/ui/tooltip';
import { AnimatedThemeToggler } from '@/components/magicui/animated-theme-toggler';

const saved = (): Lang => { try { return localStorage.getItem('lang') === 'en' ? 'en' : 'pt'; } catch { return 'pt'; } };

export default function App() {
  const [lang, setLang] = useState<Lang>(saved);
  const { isDark, toggleTheme } = useTheme();
  const [id, setId] = useState<SystemId>('etp');
  const [auto, setAuto] = useState(true);
  const [term, setTerm] = useState(false);
  const [bug, setBug] = useState(false);
  const [pairs, setPairs] = useState(false);
  const [matrix, setMatrix] = useState(false);
  const [active, setActive] = useState('');
  const [ride, setRide] = useState<Ride>();
  const [touring, setTouring] = useState(false);
  const lens = useRef<HTMLDivElement>(null);
  const t = copy[lang];

  useEffect(() => {
    document.documentElement.lang = lang === 'pt' ? 'pt-AO' : 'en';
    try { localStorage.setItem('lang', lang); } catch { /* fica só nesta visita */ }
  }, [lang]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setTerm((v) => !v); }
      if (e.key === 'Escape') { setBug(false); setPairs(false); }
    };
    addEventListener('keydown', key);
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('.hero, section[id], footer[id]').forEach((s) => io.observe(s));
    // Fora do ecrã, as animações de cada secção param.
    const away = new IntersectionObserver((es) => es.forEach((e) => e.target.toggleAttribute('data-away', !e.isIntersecting)), { rootMargin: '80px' });
    document.querySelectorAll('.hero, section[id], footer[id]').forEach((s) => away.observe(s));
    return () => { removeEventListener('keydown', key); io.disconnect(); away.disconnect(); };
  }, []);

  /** A luz da grelha segue o rato. */
  useEffect(() => {
    let raf = 0, x = 0, y = 0;
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      x = e.clientX; y = e.clientY;
      raf ||= requestAnimationFrame(() => {
        raf = 0;
        // A lente anda e a grelha lá dentro anda ao contrário, por isso as linhas ficam no sítio. Só mexe em camadas, não refaz a página.
        const a = lens.current, b = a?.firstElementChild as HTMLElement | null;
        if (!a || !b) return;
        a.style.transform = `translate3d(${x - 240}px,${y - 240}px,0)`;
        b.style.transform = `translate3d(${240 - x}px,${240 - y}px,0)`;
      });
    };
    addEventListener('pointermove', move, { passive: true });
    return () => { cancelAnimationFrame(raf); removeEventListener('pointermove', move); };
  }, []);

  const go = useCallback((s: string) => {
    setTerm(false);
    setTimeout(() => document.getElementById(s)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }), 60);
  }, []);
  const open = useCallback((s: SystemId) => { setAuto(false); setId(s); go('sistemas'); }, [go]);
  const tour = useCallback((mode: Ride['mode'] = 'free', to?: SystemId) => { go('visita'); setRide({ mode, to, n: Date.now() }); }, [go]);
  const stopMatrix = useCallback(() => setMatrix(false), []);

  const actions = useMemo(() => ({
    open, go, setLang,
    startTour: () => tour(),
    toggleTheme: () => { toggleTheme(); return !isDark; },
    playBug: () => { setTerm(false); setBug(true); },
    playPairs: () => { setTerm(false); setPairs(true); },
    toggleMatrix: () => { setMatrix(!matrix); return !matrix; },
  }), [open, go, tour, toggleTheme, isDark, matrix]);
  const shell = useShell(lang, actions);

  return (
    <TooltipProvider delayDuration={150}>
    <div className={touring ? 'page touring' : 'page'}>
      <a className="skip" href="#sistemas">{t.skip}</a>
      <ScrollProgress />
      <div className="mesh" aria-hidden="true"><div className="lens" ref={lens}><i /></div></div>

      <div className="bar">
        <nav className="wrap" aria-label={t.menu}>
          <a className="brand" href="#topo"><b>JN</b><span>Jesimiel Nóbrega</span></a>
          <div className="links">
            {(Object.keys(t.nav) as (keyof typeof t.nav)[]).map((k) => (
              <a key={k} href={`#${k}`} aria-current={active === k ? 'true' : undefined}>
                {active === k && <motion.i layoutId="nav" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}<span>{t.nav[k]}</span>
              </a>
            ))}
          </div>
          <Button variant="ghost" size="sm" onClick={() => setLang(lang === 'pt' ? 'en' : 'pt')} aria-label={lang === 'pt' ? 'Switch to English' : 'Mudar para português'}><Languages />{lang === 'pt' ? 'EN' : 'PT'}</Button>
          <AnimatedThemeToggler className="toggler" theme={isDark ? 'dark' : 'light'} onThemeChange={toggleTheme} aria-label={t.theme} />
        </nav>
      </div>

      <main>
        <Hero lang={lang} shell={shell} onOpen={open} onFull={() => setTerm(true)} onTour={() => tour()} />
        <TaxiTour lang={lang} night={isDark} ride={ride} onDetails={open} onOpenChange={setTouring} />
        <Systems lang={lang} id={id} setId={setId} auto={auto && !touring} setAuto={setAuto} onRide={(s) => tour('free', s)} />
        <Demos lang={lang} />
        <About lang={lang} />
        <Games lang={lang} tick={bug || pairs || touring} onTaxi={() => tour('race')} onBug={() => setBug(true)} onPairs={() => setPairs(true)} />
      </main>
      <Contact lang={lang} />
      <AnimatePresence>{!term && !bug && !pairs && !touring && !['', 'topo'].includes(active) && <Dock lang={lang} active={active} onTerm={() => setTerm(true)} />}</AnimatePresence>

      {matrix && <Matrix onDone={stopMatrix} />}
      <Dialog open={term} onOpenChange={setTerm}>
        <DialogContent showCloseButton={false} className="termbox">
          <DialogTitle className="sr-only">Terminal</DialogTitle><DialogDescription className="sr-only">{t.shell.hint}</DialogDescription>
          <Prompt lang={lang} shell={shell} onOpen={open} onClose={() => setTerm(false)} focus />
        </DialogContent>
      </Dialog>
    </div>
    <BugHunterGame isOpen={bug} onClose={() => setBug(false)} />
    <LogicPuzzleGame isOpen={pairs} onClose={() => setPairs(false)} />
    </TooltipProvider>
  );
}
