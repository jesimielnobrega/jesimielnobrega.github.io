import { useCallback, useState } from 'react';
import { copy, cvUrl, links, marquee, systems, type Lang, type SystemId } from './content';

export type Line =
  | { kind: 'in'; text: string }
  | { kind: 'out'; text: string }
  | { kind: 'err'; text: string }
  | { kind: 'list'; items: string[][] }
  | { kind: 'systems'; ids: SystemId[] };

export interface ShellActions {
  open: (id: SystemId) => void;
  go: (section: string) => void;
  toggleTheme: () => boolean;
  setLang: (lang: Lang) => void;
  startTour: () => void;
  playBug: () => void;
  playPairs: () => void;
  toggleMatrix: () => boolean;
}

const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[?!.,;:«»“”"]/g, '').trim();

const SECTIONS: Record<string, string> = {
  sistemas: 'sistemas', systems: 'sistemas', projectos: 'sistemas', projetos: 'sistemas', projects: 'sistemas',
  experimentar: 'experimentar', try: 'experimentar', demos: 'experimentar', sobre: 'percurso', about: 'percurso', percurso: 'percurso', background: 'percurso', visita: 'visita',
  jogos: 'jogos', games: 'jogos', contacto: 'contacto', contato: 'contacto', contact: 'contacto', topo: 'topo', top: 'topo',
};

const COMMANDS = ['ajuda', 'help', 'sistemas', 'systems', 'quem', 'who', 'stack', 'tema', 'theme', 'english', 'portugues', 'jogar', 'play', 'memoria', 'memory', 'matrix', 'cv', 'contacto', 'contact', 'limpar', 'clear', 'whatsapp', 'visita', 'tour', 'taxi', ...systems.map((s) => `abrir ${s.id}`)];

function distance(a: string, b: string) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const hold = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = hold;
    }
  }
  return row[b.length];
}

export const complete = (typed: string) => {
  const p = plain(typed);
  return p ? COMMANDS.find((c) => c.startsWith(p) && c !== p) : undefined;
};

/** Um só histórico, partilhado pelo terminal da entrada e pelo de ecrã inteiro. */
export function useShell(lang: Lang, act: ShellActions) {
  const [lines, setLines] = useState<Line[]>([]);
  const [past, setPast] = useState<string[]>([]);

  const run = useCallback((raw: string) => {
    const cmd = plain(raw);
    if (!cmd) return;
    const t = copy[lang].shell;
    const out: Line[] = [];
    const say = (text: string) => out.push({ kind: 'out', text });
    const words = cmd.split(/\s+/);
    const is = (...names: string[]) => names.includes(cmd);
    setPast((p) => [...p.filter((x) => x !== raw), raw]);

    if (is('limpar', 'clear', 'cls')) { setLines([]); return; }

    if (is('ajuda', 'help', '?')) out.push({ kind: 'list', items: t.help });
    else if (is('sistemas', 'systems', 'projectos', 'projetos', 'projects', 'ls')) out.push({ kind: 'systems', ids: systems.map((s) => s.id) });
    else if (is('quem', 'who', 'whoami', 'sobre', 'about', 'quem es', 'quem es tu')) say(t.who);
    else if (is('stack')) say(marquee.map((m) => m[0]).join(', ') + '.');
    else if (is('tema', 'theme')) say(act.toggleTheme() ? t.dark : t.light);
    else if (is('english', 'en', 'ingles')) { act.setLang('en'); say('English it is.'); }
    else if (is('portugues', 'pt', 'portuguese')) { act.setLang('pt'); say('Em português, então.'); }
    else if (is('jogar', 'jogo', 'game', 'play', 'bug hunter')) { say(t.game); act.playBug(); }
    else if (is('memoria', 'memory', 'pares', 'pairs', 'jogo da memoria')) { say(t.pairs); act.playPairs(); }
    else if (is('matrix')) say(act.toggleMatrix() ? t.matrixOn : t.matrixOff);
    else if (is('cv', 'curriculo', 'resume')) { say(t.cv); window.open(cvUrl(lang), '_blank', 'noopener'); }
    else if (is('visita', 'visita 3d', 'tour', 'taxi', '3d', 'cidade', 'city', 'passear')) { say(t.tour); act.startTour(); }
    else if (is('whatsapp', 'falar', 'chat')) { say(t.hire); window.open(links.whatsapp, '_blank', 'noopener'); }
    else if (is('ola', 'oi', 'hi', 'hello', 'hey', 'bom dia', 'boa tarde', 'boa noite')) say(t.hi);
    else if (/obrigad|thank/.test(cmd)) say(t.thanks);
    else {
      const target = ['ir', 'go', 'cd'].includes(words[0]) ? words.slice(1).join(' ') : cmd;
      const section = SECTIONS[target];
      if (section) { say(`${t.going} ${target}`); act.go(section); }
      else {
        const hits = systems.filter((s) => s.words.some((w) => words.some((x) => x.startsWith(w))));
        const exact = hits.find((s) => words.includes(s.id)) ?? (hits.length === 1 ? hits[0] : undefined);
        if (exact) { say(`${t.opened} ${exact.name}. ${exact.full[lang]}.`); act.open(exact.id); }
        else if (hits.length) { say(t.found); out.push({ kind: 'systems', ids: hits.map((s) => s.id) }); }
        else {
          const near = COMMANDS.map((c) => [c, distance(cmd, c)] as const).sort((a, b) => a[1] - b[1])[0];
          out.push({ kind: 'err', text: near[1] <= 2 ? `${t.near} ${near[0]}?` : t.none });
        }
      }
    }
    setLines((l) => [...l, { kind: 'in' as const, text: raw }, ...out].slice(-80));
  }, [lang, act]);

  return { lines, past, run };
}

export type Shell = ReturnType<typeof useShell>;
