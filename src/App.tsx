import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';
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
  const page = useRef<HTMLDivElement>(null);
  const t = copy[lang];

  useEffect(() => {
    document.documentElement.lang = lang === 'pt' ? 'pt-AO' : 'en';
    try { localStorage.setItem('lang', lang); } catch { /* fica só nesta visita */ }
  }, [lang]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setTerm((v) => !v); }
      if (e.key === 'Escape') { setTerm(false); setBug(false); setPairs(false); }
    };
    addEventListener('keydown', key);
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('.hero, section[id], footer[id]').forEach((s) => io.observe(s));
    return () => { removeEventListener('keydown', key); io.disconnect(); };
  }, []);

  /** A luz da grelha segue o rato. */
  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      page.current?.style.setProperty('--mx', `${e.clientX}px`);
      page.current?.style.setProperty('--my', `${e.clientY}px`);
    };
    addEventListener('pointermove', move, { passive: true });
    return () => removeEventListener('pointermove', move);
  }, []);

  const go = useCallback((s: string) => {
    setTerm(false);
    setTimeout(() => document.getElementById(s)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }), 60);
  }, []);
  const open = useCallback((s: SystemId) => { setAuto(false); setId(s); go('sistemas'); }, [go]);
  const stopMatrix = useCallback(() => setMatrix(false), []);

  const actions = useMemo(() => ({
    open, go, setLang,
    toggleTheme: () => { toggleTheme(); return !isDark; },
    playBug: () => { setTerm(false); setBug(true); },
    playPairs: () => { setTerm(false); setPairs(true); },
    toggleMatrix: () => { setMatrix(!matrix); return !matrix; },
  }), [open, go, toggleTheme, isDark, matrix]);
  const shell = useShell(lang, actions);

  return (
    <>
    <div ref={page} className="page">
      <a className="skip" href="#sistemas">{t.skip}</a>
      <ScrollProgress />
      <div className="mesh" aria-hidden="true" />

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
          <button type="button" className="tool" onClick={() => setLang(lang === 'pt' ? 'en' : 'pt')} aria-label={lang === 'pt' ? 'Switch to English' : 'Mudar para português'}>{lang === 'pt' ? 'EN' : 'PT'}</button>
          <button type="button" className="tool" onClick={toggleTheme} aria-label={t.theme}>{isDark ? <Sun size={19} /> : <Moon size={19} />}</button>
        </nav>
      </div>

      <main>
        <Hero lang={lang} shell={shell} onOpen={open} onFull={() => setTerm(true)} />
        <Systems lang={lang} id={id} setId={setId} auto={auto} setAuto={setAuto} />
        <Demos lang={lang} />
        <About lang={lang} />
        <Games lang={lang} tick={bug || pairs} onBug={() => setBug(true)} onPairs={() => setPairs(true)} />
      </main>
      <Contact lang={lang} />
      <AnimatePresence>{!term && !bug && !pairs && !['', 'topo', 'contacto'].includes(active) && <Dock lang={lang} onTerm={() => setTerm(true)} onBug={() => setBug(true)} onPairs={() => setPairs(true)} />}</AnimatePresence>

      {matrix && <Matrix onDone={stopMatrix} />}
      <AnimatePresence>
        {term && (
          <motion.div className="overlay" role="dialog" aria-modal="true" aria-label="Terminal" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={(e) => e.target === e.currentTarget && setTerm(false)}>
            <motion.div initial={{ y: 40, scale: 0.96 }} animate={{ y: 0, scale: 1 }} exit={{ y: 30, scale: 0.97 }} transition={{ type: 'spring', stiffness: 300, damping: 26 }}>
              <Prompt lang={lang} shell={shell} onOpen={open} onClose={() => setTerm(false)} focus />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
    <BugHunterGame isOpen={bug} onClose={() => setBug(false)} />
    <LogicPuzzleGame isOpen={pairs} onClose={() => setPairs(false)} />
    </>
  );
}
