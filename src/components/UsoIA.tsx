'use client';
// Contador de uso de IA do dia: quanto o aluno já usou de cada recurso e quanto ainda resta.
import { useCallback, useEffect, useState } from 'react';
import { api } from './AppShell';
import { Icon } from './Icon';

export interface RecursoUso { id: string; nome: string; usados: number; limite: number }
export interface UsoIA { dia: string; disponivel: boolean; motivo: 'sem_ia' | 'global' | 'teto' | null; gastoPct: number; recursos: RecursoUso[] }

let cache: UsoIA | null = null;
const ouvintes = new Set<(u: UsoIA) => void>();
/** Atualiza o contador em toda a tela (chame depois de usar a IA, ou passe o "uso" que a API devolveu). */
export async function atualizarUsoIA(novo?: UsoIA) {
  try { cache = novo ?? await api<UsoIA>('/api/ia/uso'); ouvintes.forEach(f => f(cache!)); } catch { /* offline */ }
}
export function useUsoIA() {
  const [u, setU] = useState<UsoIA | null>(cache);
  useEffect(() => { ouvintes.add(setU); atualizarUsoIA(); return () => { ouvintes.delete(setU); }; }, []);
  return u;
}
export const restante = (u: UsoIA | null, id: string) => {
  const r = u?.recursos.find(x => x.id === id);
  return r ? Math.max(0, r.limite - r.usados) : null;
};

const MOTIVO: Record<string, string> = {
  sem_ia: 'A IA não está configurada neste servidor.',
  global: 'A IA do app atingiu o limite de hoje. Volta amanhã.',
  teto: 'Você atingiu o limite diário de IA. Volta amanhã.',
};

/** Selo compacto: "✨ 7 de 10 hoje". */
export function ContadorIA({ recurso, rotulo }: { recurso: string; rotulo?: string }) {
  const u = useUsoIA();
  const r = u?.recursos.find(x => x.id === recurso);
  if (!u || !r) return null;
  const resta = Math.max(0, r.limite - r.usados), acabou = resta === 0 || !u.disponivel;
  return (
    <span title={!u.disponivel ? MOTIVO[u.motivo ?? ''] : `${r.nome}: ${r.usados} de ${r.limite} usados hoje`} className="tnum"
      style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12, fontWeight: 700, padding: '2px 8px', borderRadius: 99,
        background: acabou ? 'var(--line)' : 'color-mix(in srgb, var(--cristal) 14%, transparent)', color: acabou ? 'var(--color-muted)' : 'var(--cristal)' }}>
      <Icon name="sparkles" size={12} />{rotulo ? `${rotulo} · ` : ''}{!u.disponivel ? 'indisponível' : `restam ${resta} de ${r.limite} hoje`}
    </span>
  );
}

/** Painel completo (Configurações): todos os recursos com barra de uso. */
export function PainelUsoIA() {
  const u = useUsoIA();
  const carregar = useCallback(() => atualizarUsoIA(), []);
  if (!u) return <span className="text-muted" style={{ fontSize: 13 }}>Carregando…</span>;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {!u.disponivel && <span role="status" style={{ fontSize: 13, color: 'var(--warn)' }}>{MOTIVO[u.motivo ?? '']}</span>}
      {u.recursos.map(r => {
        const pct = Math.min(1, r.usados / Math.max(1, r.limite));
        return (
          <div key={r.id} style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '2px 12px', fontSize: 13 }}>
            <span>{r.nome}</span>
            <span className="tnum text-muted">{r.usados}/{r.limite}</span>
            <span className="bar" style={{ gridColumn: '1 / -1', height: 6 }}><span style={{ display: 'block', width: `${pct * 100}%`, background: pct >= 1 ? 'var(--erro)' : 'var(--cristal)' }} /></span>
          </div>
        );
      })}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '2px 12px', fontSize: 13, marginTop: 4 }}>
        <strong>Uso total de IA hoje</strong>
        <span className="tnum text-muted">{Math.round(u.gastoPct * 100)}%</span>
        <span className="bar" style={{ gridColumn: '1 / -1', height: 6 }}><span style={{ display: 'block', width: `${u.gastoPct * 100}%`, background: u.gastoPct >= 1 ? 'var(--erro)' : 'var(--xp)' }} /></span>
      </div>
      <span className="text-muted" style={{ fontSize: 12 }}>Os contadores zeram à meia-noite. Sem IA, o app continua corrigindo pelo próprio corretor. <button className="btn btn-ghost" onClick={carregar} style={{ fontSize: 12, minHeight: 24, padding: '0 6px' }}>Atualizar</button></span>
    </div>
  );
}
