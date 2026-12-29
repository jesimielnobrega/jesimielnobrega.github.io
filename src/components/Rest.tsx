import { Fragment, useEffect, useRef, useState } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import { Building2, CarTaxiFront, Check, Copy, FileText, Gamepad2, Home, MessageCircle, Play, Route, Send, SlidersHorizontal, Terminal } from 'lucide-react';
import { copy, cvUrl, links, marquee, type Lang } from '../content';
import { taxiBest } from '../tour/TaxiTour';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Dock as MagicDock, DockIcon } from '@/components/magicui/dock';
import { ScrollVelocityContainer, ScrollVelocityRow } from '@/components/magicui/scroll-based-velocity';

export function About({ lang }: { lang: Lang }) {
  const t = copy[lang].about;
  const line = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: line, offset: ['start 75%', 'end 55%'] });
  const grow = useSpring(scrollYProgress, { stiffness: 90, damping: 22 });
  return (
    <section id="percurso" className="about">
      <div className="wrap two">
        <div className="bio">
          <h2>{t.title}</h2>
          {t.p.map((p) => <p key={p}>{p}</p>)}
          <dl>{t.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </div>
        <ol className="path" ref={line}>
          <motion.i style={{ scaleY: grow }} aria-hidden="true" />
          {t.path.map(([when, what, where, body]) => (
            <motion.li key={what} initial={{ opacity: 0.25, x: 18 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ margin: '-15% 0px -15% 0px', once: true }} transition={{ type: 'spring', stiffness: 120, damping: 20 }}>
              <small>{when}</small><h3>{what}</h3><b>{where}</b><p>{body}</p>
            </motion.li>
          ))}
        </ol>
      </div>
      <h3 className="wrap toolsay">{t.stack}</h3>
      <ScrollVelocityContainer className="techs">
        {[marquee.slice(0, 9), marquee.slice(9)].map((row, r) => (
          <ScrollVelocityRow key={r} baseVelocity={3} direction={r ? -1 : 1}>
            {row.map(([name, icon]) => <span className="tech" key={icon}><img src={`./assets/tech/${icon}.svg`} alt="" className={icon === 'nextjs' ? 'inv' : undefined} />{name}</span>)}
          </ScrollVelocityRow>
        ))}
      </ScrollVelocityContainer>
    </section>
  );
}

const best = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };

export function Games({ lang, onTaxi, onBug, onPairs, tick }: { lang: Lang; onTaxi: () => void; onBug: () => void; onPairs: () => void; tick: boolean }) {
  const t = copy[lang].games;
  const [b, setB] = useState<(string | null)[]>([]);
  useEffect(() => { if (!tick) setB([taxiBest(), best('bughunter_highscore'), best('logicpuzzle_besttime')]); }, [tick]);
  const cards = [
    { k: 'taxi', c: t.taxi, on: onTaxi, best: b[0], scene: <TaxiArt /> },
    { k: 'bug', c: t.bug, on: onBug, best: b[1], scene: <><i /><i /><i /><i /><em /></> },
    { k: 'pair', c: t.pair, on: onPairs, best: b[2] && `${b[2]} ${t.secs}`, scene: ['react', 'laravel', 'docker', 'react', 'typescript', 'docker'].map((k, i) => <i key={i} style={{ animationDelay: `${i * 0.45}s` }}><img src={`./assets/tech/${k}.svg`} alt="" /></i>) },
  ];
  return (
    <section id="jogos" className="games wrap">
      <h2>{t.title}</h2><p className="sub">{t.sub}</p>
      <div className="arcade">
        {cards.map((g) => (
          <button key={g.k} type="button" className={`g ${g.k}`} onClick={g.on}>
            <span className="scene" aria-hidden="true">{g.scene}</span>
            <span className="cap"><b>{g.c[0]}</b><span>{g.c[1]}</span><Button asChild className="fake"><span><Play />{t.play}</span></Button>{g.best && <small>{t.best}: {g.best}</small>}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

function TaxiArt() {
  return (
    <svg viewBox="0 0 400 230" preserveAspectRatio="xMidYMax slice">
      <g fill="#0f5b8f"><path d="M20 160V70h54v90zM86 160v-60h40v60zM300 160V54h46v106zM352 160V96h40v64z" /></g>
      <g fill="#ffd98a">{[30, 46, 60].map((x) => [82, 100, 118].map((y) => <rect key={`${x}${y}`} x={x} y={y} width="8" height="10" />))}{[308, 326].map((x) => [66, 84, 102, 120].map((y) => <rect key={`${x}${y}`} x={x} y={y} width="10" height="10" />))}</g>
      <path fill="#2b3145" d="M0 160h400v70H0z" /><path stroke="#fff" strokeWidth="5" strokeDasharray="34 26" d="M0 206h400" className="dash" />
      <g className="cab"><path fill="#fff" d="M112 92c0-9 6-14 15-14h118c10 0 17 5 22 13l17 29H112z" /><path fill="#1f6fe0" d="M108 118h180c8 0 13 6 13 14v32H108z" /><path fill="#27324f" d="M124 90h32v26h-32zM164 90h34v26h-34zM206 90h38c6 0 10 2 13 7l11 19h-62z" /><path fill="#ffd21c" d="M176 66h40v12h-40z" /><path fill="#fff3cf" d="M290 136h11v12h-11z" /><g fill="#14161f"><circle cx="146" cy="166" r="18" /><circle cx="258" cy="166" r="18" /></g><g fill="#c8cedb"><circle cx="146" cy="166" r="8" /><circle cx="258" cy="166" r="8" /></g></g>
    </svg>
  );
}

export function Contact({ lang }: { lang: Lang }) {
  const t = copy[lang].contact;
  const [name, setName] = useState('');
  const [topic, setTopic] = useState('0');
  const [done, setDone] = useState(false);
  const msg = t.msg(name.trim(), t.topics[+topic]);
  const copyMail = () => {
    navigator.clipboard?.writeText(links.email).then(() => { setDone(true); setTimeout(() => setDone(false), 1800); }).catch(() => {});
  };
  return (
    <footer id="contacto" className="contact">
      <div className="wrap two">
        <div>
          <h2>{t.title}</h2><p className="sub">{t.sub}</p>
          <a className="mail" href={`mailto:${links.email}`}>{links.email}</a>
          <div className="actions">
            <Button className="light" onClick={copyMail} aria-live="polite">{done ? <Check /> : <Copy />}{done ? t.copied : t.copy}</Button>
            <Button asChild className="light"><a href={cvUrl(lang)} target="_blank" rel="noopener noreferrer"><FileText />{t.cv}</a></Button>
          </div>
        </div>
        <div className="chat dark">
          <Label htmlFor="nome">{t.name}</Label>
          <Input id="nome" value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" maxLength={40} />
          <p className="lab" id="assunto">{t.about}</p>
          <ToggleGroup type="single" spacing={2} value={topic} onValueChange={(v) => v && setTopic(v)} aria-labelledby="assunto" className="opts">
            {t.topics.map((x, i) => <ToggleGroupItem key={x} value={String(i)}>{x}</ToggleGroupItem>)}
          </ToggleGroup>
          <motion.p className="bubble" key={topic + lang} initial={{ scale: 0.92, opacity: 0, y: 10 }} animate={{ scale: 1, opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 320, damping: 20 }}>{msg}</motion.p>
          <Button asChild size="lg" className="wa"><a href={`${links.whatsapp}?text=${encodeURIComponent(msg)}`} target="_blank" rel="noopener noreferrer"><Send />{t.send}</a></Button>
        </div>
      </div>
      <p className="wrap end">
        <span>© 2026 Jesimiel Nóbrega. {t.end}.</span>
        <a href={links.github} target="_blank" rel="noopener noreferrer">GitHub</a>
        <a href={links.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
        <a href="https://sosoft.ao" target="_blank" rel="noopener noreferrer">SOSOFT</a>
      </p>
    </footer>
  );
}

const ICONS = { topo: Home, visita: CarTaxiFront, sistemas: Building2, experimentar: SlidersHorizontal, percurso: Route, jogos: Gamepad2, contacto: MessageCircle };

/** Magic UI Dock: no computador amplia com o rato e mostra dicas; no telefone tem o nome por baixo. */
export function Dock({ lang, active, onTerm }: { lang: Lang; active: string; onTerm: () => void }) {
  const t = copy[lang];
  const [fine] = useState(() => matchMedia('(hover: hover) and (min-width: 901px)').matches);
  const names: Record<string, string> = { topo: t.dock.inicio, ...t.nav };
  return (
    <motion.nav className="dockbox" aria-label={t.menu} initial={{ y: 100, x: '-50%' }} animate={{ y: 0, x: '-50%' }} exit={{ y: 100, x: '-50%' }} transition={{ type: 'spring', stiffness: 260, damping: 26 }}>
      <MagicDock iconSize={46} iconMagnification={68} iconDistance={120} disableMagnification={!fine} direction={fine ? 'bottom' : 'middle'} className="dock">
        {(Object.keys(ICONS) as (keyof typeof ICONS)[]).filter((k) => fine || !['percurso', 'experimentar'].includes(k)).map((k) => {
          const Icon = ICONS[k];
          return (
            <DockIcon key={k} className="di">
              <Tooltip><TooltipTrigger asChild><a href={`#${k}`} aria-label={names[k]} aria-current={active === k ? 'true' : undefined}><Icon /><span>{names[k]}</span></a></TooltipTrigger>{fine && <TooltipContent sideOffset={12}>{names[k]}</TooltipContent>}</Tooltip>
            </DockIcon>
          );
        })}
        {fine && <Fragment key="sep"><i className="sep" /></Fragment>}
        <DockIcon className="di">
          <Tooltip><TooltipTrigger asChild><button type="button" onClick={onTerm} aria-label={t.dock.term}><Terminal /><span>{t.dock.term}</span></button></TooltipTrigger>{fine && <TooltipContent sideOffset={12}>{t.dock.term} (Ctrl K)</TooltipContent>}</Tooltip>
        </DockIcon>
      </MagicDock>
    </motion.nav>
  );
}

