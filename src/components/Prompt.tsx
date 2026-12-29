import { useEffect, useRef, useState } from 'react';
import { CornerDownLeft, Maximize2, X } from 'lucide-react';
import { copy, systems, type Lang, type SystemId } from '../content';
import { complete, type Shell } from '../shell';
import { Button } from '@/components/ui/button';
import { BorderBeam } from '@/components/magicui/border-beam';

interface Props {
  lang: Lang;
  shell: Shell;
  onOpen: (id: SystemId) => void;
  onFull?: () => void;
  onClose?: () => void;
  focus?: boolean;
}

/** Escreve sozinho até a pessoa tocar no terminal. */
function useGhost(texts: string[], on: boolean) {
  const [ghost, setGhost] = useState('');
  useEffect(() => {
    if (!on || matchMedia('(prefers-reduced-motion: reduce)').matches) { setGhost(''); return; }
    let item = 0, at = 0, back = false, id = 0;
    const tick = () => {
      const text = texts[item];
      at += back ? -1 : 1;
      setGhost(text.slice(0, at));
      let wait = back ? 28 : 75;
      if (!back && at === text.length) { back = true; wait = 1700; }
      if (back && at === 0) { back = false; item = (item + 1) % texts.length; wait = 350; }
      id = window.setTimeout(tick, wait);
    };
    id = window.setTimeout(tick, 900);
    return () => clearTimeout(id);
  }, [texts, on]);
  return ghost;
}

export default function Prompt({ lang, shell, onOpen, onFull, onClose, focus }: Props) {
  const t = copy[lang].shell;
  const [text, setText] = useState('');
  const [back, setBack] = useState(0);
  const [live, setLive] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const ghost = useGhost(t.chips, !live && !text && !focus);
  const hint = complete(text);

  useEffect(() => { if (focus) input.current?.focus(); }, [focus]);
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight, behavior: 'smooth' }); }, [shell.lines]);

  const send = (value: string) => { shell.run(value); setText(''); setBack(0); setLive(true); };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Tab' && hint) { e.preventDefault(); setText(hint); }
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const next = Math.max(0, Math.min(shell.past.length, back + (e.key === 'ArrowUp' ? 1 : -1)));
      setBack(next);
      setText(next ? shell.past[shell.past.length - next] : '');
    }
  };

  return (
    <section className="prompt" aria-label="Terminal">
      <header>
        <i /><i /><i />
        <span>{t.title}</span>
        {onFull && <Button variant="ghost" size="icon" onClick={onFull} aria-label={t.full}><Maximize2 /></Button>}
        {onClose && <Button variant="ghost" size="icon" onClick={onClose} aria-label={copy[lang].close}><X /></Button>}
      </header>
      <div className="log" ref={log} role="log" onClick={() => !getSelection()?.toString() && input.current?.focus()}>
        <p>{t.hello}</p>
        <p className="dim">{t.try}</p>
        {shell.lines.map((l, i) => {
          if (l.kind === 'in') return <p key={i} className="typed"><b>›</b> {l.text}</p>;
          if (l.kind === 'list') return (
            <dl key={i}>{l.items.map(([cmd, what]) => (
              <div key={cmd}><dt><button type="button" onClick={() => send(cmd)}>{cmd}</button></dt><dd>{what}</dd></div>
            ))}</dl>
          );
          if (l.kind === 'systems') return (
            <ul key={i}>{l.ids.map((id) => {
              const s = systems.find((x) => x.id === id)!;
              return <li key={id}><button type="button" onClick={() => onOpen(id)} style={{ '--tone': s.tone } as React.CSSProperties}><i />{s.name}<span>{s.scope[lang]}</span></button></li>;
            })}</ul>
          );
          return <p key={i} className={l.kind === 'err' ? 'err' : undefined}>{l.text}</p>;
        })}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); send(text || ghost); }}>
        <b aria-hidden="true">›</b>
        <span className="field">
          <input ref={input} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={onKey} onFocus={() => setLive(true)} onBlur={() => setLive(false)}
            aria-label={t.hint} autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="go" id={focus ? 'linha-cheia' : 'linha'} />
          {!text && <span className="ghost" aria-hidden="true">{ghost || (live ? t.hint : '')}{!live && <em />}</span>}
          {text && hint && <span className="ghost" aria-hidden="true"><span>{text}</span>{hint.slice(text.length)}</span>}
        </span>
        <Button type="submit" variant="ghost" size="icon" aria-label={t.run}><CornerDownLeft /></Button>
      </form>
      <div className="chips">
        {t.chips.map((c) => <button key={c} type="button" onClick={() => send(c)}>{c}</button>)}
      </div>
      {!focus && <BorderBeam size={170} duration={9} borderWidth={2} colorFrom="#7c93ff" colorTo="var(--tone)" />}
    </section>
  );
}
