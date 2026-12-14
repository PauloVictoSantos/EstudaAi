// GameIcon do DS (2 · "Componente GameIcon"): energia (raio), sequência (chama), XP e medalha.
// Mesma construção para os quatro: forma chapada, base deslocada 1,6 px na cor de sombra e um único reflexo.
// Estados: preenchido, vazio (cinza), ativo (anel suave) e desabilitado (45%).
import type { CSSProperties } from 'react';

export type TipoGameIcon = 'bolt' | 'flame' | 'xp' | 'medal';
export type EstadoGameIcon = 'preenchido' | 'vazio' | 'ativo' | 'desabilitado';

const NOMES: Record<TipoGameIcon, string> = { bolt: 'Energia', flame: 'Sequência', xp: 'XP', medal: 'Medalha' };
/** Cores pelos tokens do DS (ds-tokens.css), com o hex do DS como reserva. */
const COR: Record<TipoGameIcon, { main: string; shade: string; hi: string }> = {
  bolt: { main: 'var(--bolt-main, #1CB0F6)', shade: 'var(--bolt-shade, #1899D6)', hi: 'var(--bolt-hi, #CBEEFD)' },
  flame: { main: 'var(--flame-main, #FFC800)', shade: 'var(--flame-shade, #E5A800)', hi: 'var(--flame-hi, #FFF0B3)' },
  xp: { main: 'var(--xp-main, #58CC02)', shade: 'var(--xp-shade, #58A700)', hi: 'var(--xp-hi, #DDF6C4)' },
  medal: { main: 'var(--medal-main, #CE82FF)', shade: 'var(--medal-shade, #9347C9)', hi: 'var(--medal-hi, #F0DCFF)' },
};
const VAZIO = { main: 'var(--neutral-200, #E5E5E5)', shade: 'var(--neutral-300, #CECECE)', hi: 'var(--neutral-50, #F7F7F7)' };

const RAIO = 'M13.6 2.8 5.6 13.2h6l-1.2 8 8-10.4h-6z';
const CHAMA = 'M12 2.6c3 3.4 6.8 6.8 6.8 11.2 0 4.1-3 7.4-6.8 7.4s-6.8-3.3-6.8-7.4c0-2.3 1-4.3 2.5-5.6.2 2 1.2 3.2 2.4 3.2 1 0 1.4-.9 1.2-2.2-.3-2-.1-4.4.7-6.6z';
const HEX = 'M12 2.8l8 4.6v9.2l-8 4.6-8-4.6V7.4z';

function Forma({ tipo, c }: { tipo: TipoGameIcon; c: { main: string; shade: string; hi: string } }) {
  if (tipo === 'bolt') return (<>
    <path transform="translate(0 1.6)" d={RAIO} fill={c.shade} stroke={c.shade} strokeWidth="2.2" strokeLinejoin="round" />
    <path d={RAIO} fill={c.main} stroke={c.main} strokeWidth="2.2" strokeLinejoin="round" />
    <path d="M12.4 5.6 8.6 10.6" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
  </>);
  if (tipo === 'flame') return (<>
    <path transform="translate(0 1.6)" d={CHAMA} fill={c.shade} />
    <path d={CHAMA} fill={c.main} />
    <path d="M12 19.8c-1.9 0-3.3-1.5-3.3-3.4 0-2 1.6-3.4 3.3-5.3 1.7 1.9 3.3 3.3 3.3 5.3 0 1.9-1.4 3.4-3.3 3.4z" fill={c.hi} />
  </>);
  if (tipo === 'xp') return (<>
    <path transform="translate(0 1.6)" d={HEX} fill={c.shade} stroke={c.shade} strokeWidth="2" strokeLinejoin="round" />
    <path d={HEX} fill={c.main} stroke={c.main} strokeWidth="2" strokeLinejoin="round" />
    <path d="M12 7.4l1.3 3.3 3.3 1.3-3.3 1.3-1.3 3.3-1.3-3.3-3.3-1.3 3.3-1.3z" fill={c.hi} />
  </>);
  return (<>
    <path d="M6.5 1.8h4.2l2 6.2H8.5zM17.5 1.8h-4.2l-2 6.2h4.2z" fill={c.shade} stroke={c.shade} strokeWidth="1.2" strokeLinejoin="round" />
    <circle cx="12" cy="15.6" r="7" fill={c.shade} />
    <circle cx="12" cy="14.6" r="7" fill={c.main} />
    <path d="M12 10.6l1.2 2.5 2.7.3-2 1.9.5 2.7L12 16.7l-2.4 1.3.5-2.7-2-1.9 2.7-.3z" fill={c.hi} />
  </>);
}

export function GameIcon({ tipo, size = 24, estado = 'preenchido', title, decorativo = false, style }: {
  tipo: TipoGameIcon; size?: number; estado?: EstadoGameIcon; title?: string;
  /** true quando o número ao lado já é lido pelo leitor de tela (aria-label no pai). */
  decorativo?: boolean; style?: CSSProperties;
}) {
  const c = estado === 'vazio' ? VAZIO : COR[tipo];
  const rotulo = title ?? `${NOMES[tipo]}${estado === 'vazio' ? ' vazio' : estado === 'desabilitado' ? ' indisponível' : ''}`;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" role={decorativo ? undefined : 'img'} aria-hidden={decorativo || undefined} aria-label={decorativo ? undefined : rotulo}
      style={{ overflow: 'visible', flexShrink: 0, opacity: estado === 'desabilitado' ? 0.45 : 1, borderRadius: '50%', boxShadow: estado === 'ativo' ? `0 0 0 ${Math.max(2, size / 8)}px color-mix(in srgb, ${c.main} 25%, transparent)` : undefined, ...style }}>
      {!decorativo && <title>{rotulo}</title>}
      <Forma tipo={tipo} c={c} />
    </svg>
  );
}
