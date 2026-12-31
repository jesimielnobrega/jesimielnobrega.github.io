/** Border Beam do Magic UI, em versão leve: dois feixes que deslizam nas margens de cima e de baixo, só com `transform`. */
export function BorderBeam({ from = '#7c93ff', to = 'var(--tone)' }: { from?: string; to?: string }) {
  return <span className="beam" aria-hidden="true" style={{ '--from': from, '--to': to } as React.CSSProperties}><i /><i /></span>;
}
