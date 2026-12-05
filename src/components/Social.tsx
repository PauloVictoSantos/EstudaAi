'use client';
import { Icon } from './Icon';

export const COR_LIGA: Record<string, string> = { Bronze: '#b45309', Prata: '#94a3b8', Ouro: '#eab308', Diamante: '#22d3ee' };

/** Selo da liga da semana (Bronze, Prata, Ouro, Diamante). */
export function Selo({ liga, size = 22, comNome = false }: { liga: string | null; size?: number; comNome?: boolean }) {
  const cor = liga ? COR_LIGA[liga] : 'var(--line)';
  return (
    <span title={liga ? `Liga ${liga}` : 'Sem liga nesta semana'} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: liga ? cor : 'var(--color-muted)', fontWeight: 700, fontSize: 13 }}>
      <Icon name="medal" size={size} fill={liga ? cor : 'none'} style={{ color: liga ? '#1b1918' : 'var(--color-muted)', opacity: liga ? 0.9 : 0.5 }} />
      {comNome && <span>{liga ?? 'Sem liga'}</span>}
      <span className="sr-only">{liga ? `Liga ${liga}` : 'Sem liga'}</span>
    </span>
  );
}

/** Avatar com a inicial e a moldura equipada. */
export function Avatar({ nome, moldura, size = 44 }: { nome: string; moldura: string | null; size?: number }) {
  return (
    <span style={{ padding: Math.max(2, size / 18), borderRadius: '50%', background: moldura ?? 'var(--line)', flex: 'none' }}>
      <span style={{ display: 'grid', placeItems: 'center', width: size, height: size, borderRadius: '50%', background: 'var(--color-accent)', color: '#fff', font: `700 ${Math.round(size * 0.42)}px/1 var(--font-heading)`, border: '2px solid var(--color-surface)' }}>
        {nome.slice(0, 1).toUpperCase()}
      </span>
    </span>
  );
}
