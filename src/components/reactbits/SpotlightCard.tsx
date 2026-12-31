import { useEffect, useRef, type HTMLAttributes } from 'react';

/**
 * SpotlightCard do React Bits, em versão leve: a luz é uma camada já pintada que só muda de sítio.
 * O original refaz dois gradientes e duas máscaras em cada movimento do rato, em todos os cartões da página.
 */
export default function SpotlightCard({ color, className = '', children, ...rest }: HTMLAttributes<HTMLDivElement> & { color: string }) {
  const root = useRef<HTMLDivElement>(null);
  const light = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = root.current!, l = light.current!;
    if (!matchMedia('(hover: hover)').matches) return;
    let box: DOMRect | undefined, raf = 0, x = 0, y = 0;
    const paint = () => { raf = 0; l.style.transform = `translate3d(${x}px,${y}px,0)`; };
    const enter = () => { box = el.getBoundingClientRect(); l.style.opacity = '.32'; };
    const move = (e: PointerEvent) => { if (!box) enter(); x = e.clientX - box!.left; y = e.clientY - box!.top; raf ||= requestAnimationFrame(paint); };
    const leave = () => { box = undefined; l.style.opacity = '0'; };
    const scroll = () => { box = undefined; };
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointermove', move, { passive: true });
    el.addEventListener('pointerleave', leave);
    addEventListener('scroll', scroll, { passive: true });
    return () => { cancelAnimationFrame(raf); el.removeEventListener('pointerenter', enter); el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); removeEventListener('scroll', scroll); };
  }, []);

  return (
    <div ref={root} className={`relative isolate overflow-hidden ${className}`} {...rest}>
      <span ref={light} className="spot" style={{ background: `radial-gradient(circle closest-side, ${color}, transparent)` }} aria-hidden="true" />
      {children}
    </div>
  );
}
