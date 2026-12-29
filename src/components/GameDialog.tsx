import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { L } from '@/lib/lang';

/** Moldura comum aos jogos: título, marcador e fecho. */
export function GameDialog({ open, onClose, title, sub, tone, stats, tools, children }: {
  open: boolean; onClose: () => void; title: string; sub: string; tone: string; stats: [string, ReactNode][]; tools?: ReactNode; children: ReactNode;
}) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent showCloseButton={false} className="game dark" style={{ '--tone': tone } as React.CSSProperties}>
        <div className="gtop">
          <div><DialogTitle>{title}</DialogTitle><DialogDescription>{sub}</DialogDescription></div>
          {tools}
          <Button variant="secondary" size="icon" onClick={onClose} aria-label={L('Fechar', 'Close')}><X className="size-5" /></Button>
        </div>
        <dl className="gstats">{stats.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        {children}
      </DialogContent>
    </Dialog>
  );
}
