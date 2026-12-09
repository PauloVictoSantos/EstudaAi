'use client';
// Peças comuns da Trilha e da tela do Módulo.
import Link from 'next/link';
import { useStatus } from '@/components/AppShell';
import { Icon } from '@/components/Icon';

export interface Licao { id: string | null; posicao: number; titulo: string; icone: string; etapas: number; status: 'bloqueada' | 'disponivel' | 'concluida' | 'dominada' | 'em_producao'; atual: boolean; rachada: boolean; coroas: number; minutos: number; precisao: number | null }
export interface Modulo { id: string; ano: number; posicao: number; titulo: string; descricao: string | null; projeto: string | null; cenario: string | null; liberado: boolean; licoes: Licao[]; concluidas: number; total: number; publicadas: number; chefao: { status: 'bloqueado' | 'disponivel' | 'vencido' | 'amanha'; estrelas: number }; habilidades: { id: string; nome: string; coroas: number }[] }

/** Status curto ao lado do nó (DS PathMap): texto e cor por estado. */
export function statusDaLicao(l: Licao): { texto: string; cor: string } {
  if (l.status === 'em_producao') return { texto: 'Em produção', cor: 'var(--text-secondary)' };
  if (l.status === 'bloqueada') return { texto: `${l.minutos} min`, cor: 'var(--text-secondary)' };
  if (l.rachada) return { texto: `Revisar · ${l.minutos} min`, cor: 'var(--color-warning-text)' };
  if (l.atual) return { texto: `Em andamento · ${l.etapas}/3`, cor: 'var(--color-info-text)' };
  if (l.coroas > 0) return { texto: l.status === 'dominada' ? 'Dominada' : 'Concluída', cor: 'var(--color-success-text)' };
  return { texto: 'Disponível', cor: 'var(--color-success-text)' };
}

/** Avaliação do módulo (chefão), no fim do caminho: cartão no estilo do DS ("Avaliação da unidade"). */
export function Chefao({ md }: { md: Modulo }) {
  const ok = md.chefao.status === 'disponivel' || md.chefao.status === 'vencido';
  const raios = useStatus()?.energia ? ' · usa 3 raios' : ''; // DS: custo da avaliação do módulo
  const sub = md.chefao.status === 'vencido' ? `${'★'.repeat(md.chefao.estrelas)}${'☆'.repeat(3 - md.chefao.estrelas)} · refazer`
    : md.chefao.status === 'amanha' ? 'Nova tentativa amanhã' : md.chefao.status === 'disponivel' ? `15 questões${raios}` : `Libera com as ${md.total} lições`;
  const corpo = (
    <>
      <span style={{ width: 48, height: 48, flexShrink: 0, borderRadius: 16, display: 'grid', placeItems: 'center', background: ok ? 'var(--yellow-50)' : 'var(--surface-sunken)', color: ok ? 'var(--yellow-800)' : 'var(--text-secondary)' }}>
        <Icon name={ok ? 'swords' : 'lock'} size={24} />
      </span>
      <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2, textAlign: 'left' }}>
        <span style={{ fontSize: 12, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: ok ? 'var(--color-warning-text)' : 'var(--text-secondary)' }}>Avaliação do módulo</span>
        <strong style={{ fontSize: 16, color: ok ? 'var(--text-heading)' : 'var(--text-secondary)' }}>Chefão · {md.titulo}</strong>
        <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)' }}>{sub}</span>
      </span>
      {ok && <Icon name="chevron-right" />}
    </>
  );
  const estilo = { flexDirection: 'row' as const, alignItems: 'center', gap: 14, padding: 14, width: '100%', maxWidth: 420 };
  return ok ? <Link href={`/chefao/${md.id}`} className="card card-acao" style={{ ...estilo, borderColor: 'var(--yellow-500)', boxShadow: '0 4px 0 var(--yellow-600)' }}>{corpo}</Link>
    : <div className="card" style={{ ...estilo, background: 'var(--bg-subtle)' }} aria-disabled>{corpo}</div>;
}

