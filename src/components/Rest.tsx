import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { BrainCircuit, Check, Copy, FileText, Gamepad2, MessageCircle, Send, Terminal } from 'lucide-react';
import { copy, cvUrl, links, marquee, type Lang } from '../content';

export function About({ lang }: { lang: Lang }) {
  const t = copy[lang].about;
  const line = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: line, offset: ['start 75%', 'end 55%'] });
  const grow = useSpring(scrollYProgress, { stiffness: 90, damping: 22 });
  return (
    <section id="sobre" className="about">
      <div className="wrap two">
        <div className="bio">
          <h2>{t.title}</h2>
          {t.p.map((p) => <p key={p}>{p}</p>)}
          <dl>{t.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </div>
        <ol className="path" ref={line}>
          <motion.i style={{ scaleY: grow }} aria-hidden="true" />
          {t.path.map(([when, what, where, body]) => (
            <motion.li key={what} initial={{ opacity: 0.25, x: 18 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ margin: '-20% 0px -25% 0px', once: true }} transition={{ type: 'spring', stiffness: 120, damping: 20 }}>
              <small>{when}</small><h3>{what}</h3><b>{where}</b><p>{body}</p>
            </motion.li>
          ))}
        </ol>
      </div>
      <p className="wrap toolsay">{t.stack}</p>
      {[marquee.slice(0, 9), marquee.slice(9)].map((row, r) => (
        <div className="marquee" key={r}>
          <div style={{ animationDirection: r ? 'reverse' : 'normal' }}>
            {[...row, ...row, ...row, ...row].map(([name, icon], i) => (
              <span key={i} aria-hidden={i >= row.length}><img src={`./assets/tech/${icon}.svg`} alt="" className={icon === 'nextjs' ? 'inv' : undefined} loading="lazy" />{name}</span>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}

const best = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };

export function Games({ lang, onBug, onPairs, tick }: { lang: Lang; onBug: () => void; onPairs: () => void; tick: boolean }) {
  const t = copy[lang].games;
  const [b, setB] = useState<string | null>(null);
  const [p, setP] = useState<string | null>(null);
  useEffect(() => { if (!tick) { setB(best('bughunter_highscore')); setP(best('logicpuzzle_besttime')); } }, [tick]);
  return (
    <section id="jogos" className="games wrap">
      <h2>{t.title}</h2><p className="sub">{t.sub}</p>
      <div className="arcade">
        <button type="button" className="g bug" onClick={onBug}>
          <span className="scene" aria-hidden="true"><i /><i /><i /><i /><em /></span>
          <span className="cap"><b>{t.bug[0]}</b><span>{t.bug[1]}</span><span className="btn solid"><Gamepad2 size={18} />{t.play}</span>{b && <small>{t.best}: {b}</small>}</span>
        </button>
        <button type="button" className="g pair" onClick={onPairs}>
          <span className="scene" aria-hidden="true">{['react', 'laravel', 'docker', 'react', 'typescript', 'docker'].map((k, i) => <i key={i} style={{ animationDelay: `${i * 0.45}s` }}><img src={`./assets/tech/${k}.svg`} alt="" /></i>)}</span>
          <span className="cap"><b>{t.pair[0]}</b><span>{t.pair[1]}</span><span className="btn solid"><BrainCircuit size={18} />{t.play}</span>{p && <small>{t.best}: {p} {t.secs}</small>}</span>
        </button>
      </div>
    </section>
  );
}

export function Contact({ lang }: { lang: Lang }) {
  const t = copy[lang].contact;
  const [name, setName] = useState('');
  const [topic, setTopic] = useState(0);
  const [done, setDone] = useState(false);
  const msg = t.msg(name.trim(), t.topics[topic]);
  const copyMail = () => {
    navigator.clipboard?.writeText(links.email).then(() => { setDone(true); setTimeout(() => setDone(false), 1800); }).catch(() => {});
  };
  return (
    <footer id="contacto" className="contact">
      <div className="wrap two">
        <div>
          <h2>{t.title}</h2><p className="sub">{t.sub}</p>
          <a className="mail" href={`mailto:${links.email}`}>{links.email}</a>
          <button type="button" className="btn" onClick={copyMail} aria-live="polite">{done ? <Check size={18} /> : <Copy size={18} />}{done ? t.copied : t.copy}</button>
        </div>
        <div className="chat">
          <label htmlFor="nome">{t.name}</label>
          <input id="nome" value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" maxLength={40} />
          <fieldset><legend>{t.about}</legend>
            {t.topics.map((x, i) => <button key={x} type="button" aria-pressed={i === topic} onClick={() => setTopic(i)}>{x}</button>)}
          </fieldset>
          <motion.p className="bubble" key={topic + lang} initial={{ scale: 0.92, opacity: 0, y: 10 }} animate={{ scale: 1, opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 320, damping: 20 }}>{msg}</motion.p>
          <a className="btn wa" href={`${links.whatsapp}?text=${encodeURIComponent(msg)}`} target="_blank" rel="noopener noreferrer"><Send size={18} />{t.send}</a>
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

export function Dock({ lang, onTerm, onBug, onPairs }: { lang: Lang; onTerm: () => void; onBug: () => void; onPairs: () => void }) {
  const t = copy[lang].dock;
  return (
    <motion.nav className="dock" aria-label={lang === 'pt' ? 'Atalhos' : 'Shortcuts'} initial={{ y: 90, x: '-50%' }} animate={{ y: 0, x: '-50%' }} exit={{ y: 90, x: '-50%' }} transition={{ type: 'spring', stiffness: 260, damping: 26 }}>
      <button type="button" onClick={onTerm}><Terminal size={20} /><span>{t.term}</span></button>
      <button type="button" onClick={onBug}><Gamepad2 size={20} /><span>{t.bug}</span></button>
      <button type="button" onClick={onPairs}><BrainCircuit size={20} /><span>{t.pair}</span></button>
      <a href={cvUrl(lang)} target="_blank" rel="noopener noreferrer"><FileText size={20} /><span>{t.cv}</span></a>
      <a href={links.whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle size={20} /><span>{t.wa}</span></a>
    </motion.nav>
  );
}
