import { useEffect, useRef } from 'react';

export default function Matrix({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!, g = c.getContext('2d')!;
    c.width = innerWidth; c.height = innerHeight;
    const drops = Array.from({ length: Math.floor(c.width / 16) }, () => Math.random() * -40);
    const id = setInterval(() => {
      g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,.09)'; g.fillRect(0, 0, c.width, c.height);
      g.globalCompositeOperation = 'source-over'; g.fillStyle = '#7c93ff'; g.font = '16px "JetBrains Mono Variable", monospace';
      drops.forEach((d, i) => { g.fillText('LUANDAJN01{}<>/;=+*'[Math.floor(Math.random() * 19)], i * 16, d * 16); drops[i] = d * 16 > c.height && Math.random() > 0.97 ? 0 : d + 1; });
    }, 45);
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onDone();
    addEventListener('keydown', esc);
    return () => { clearInterval(id); removeEventListener('keydown', esc); };
  }, [onDone]);
  return <canvas ref={ref} className="matrix" aria-hidden="true" />;
}
