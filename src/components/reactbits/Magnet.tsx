import { useEffect, useRef, type ReactNode } from 'react';

/** Magnet do React Bits, em versão leve: só ouve o rato por cima do botão e deixa a transição ao CSS. */
export default function Magnet({ children, strength = 5 }: { children: ReactNode; strength?: number }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const o = outer.current!, i = inner.current!;
    if (!matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return;
    let box: DOMRect | undefined;
    const move = (e: PointerEvent) => { box ??= o.getBoundingClientRect(); i.style.transform = `translate3d(${(e.clientX - box.left - box.width / 2) / strength}px,${(e.clientY - box.top - box.height / 2) / strength}px,0)`; };
    const leave = () => { box = undefined; i.style.transform = ''; };
    o.addEventListener('pointermove', move, { passive: true }); o.addEventListener('pointerleave', leave);
    return () => { o.removeEventListener('pointermove', move); o.removeEventListener('pointerleave', leave); };
  }, [strength]);
  return <div ref={outer} className="magnet"><div ref={inner}>{children}</div></div>;
}
