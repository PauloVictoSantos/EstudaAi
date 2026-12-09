'use client';
// Progresso (DS · 08 Dashboard): nível, XP por dia contra a meta (semana ou mês), quatro números e o link
// para as estatísticas detalhadas.
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { api, useStatus } from '@/components/AppShell';
import { Icon } from '@/components/Icon';
import { GameIcon } from '@/components/jogo/GameIcon';
import { EstadoCarregando, EstadoErro } from '@/components/Estados';

interface Dados {
  calor: { dia: string; xp: number; futuro: boolean }[];
  totais: { recorde: number };
  jogo: { xpTotal: number; seq: number; nivel: { nivel: number } };
}
type Periodo = 'semana' | 'mes';
const DIA = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

export function PainelResumo() {
  const s = useStatus();
  const [d, setD] = useState<Dados | null>(null), [erro, setErro] = useState('');
  const [periodo, setPeriodo] = useState<Periodo>('semana');
  useEffect(() => { api<Dados>('/api/progresso').then(setD).catch(e => setErro(e.message)); }, []);

  const dias = useMemo(() => (d?.calor ?? []).filter(c => !c.futuro).slice(periodo === 'semana' ? -7 : -30), [d, periodo]);
  const meta = s?.meta ?? 50;
  const xp = dias.reduce((n, c) => n + c.xp, 0), batidas = dias.filter(c => c.xp >= meta).length;
  const topo = Math.max(meta * 1.6, ...dias.map(c => c.xp), 1);
  const hoje = dias[dias.length - 1]?.dia;

  return (
    <main className="page" style={{ maxWidth: 720, width: '100%', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ minHeight: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <h1 style={{ margin: 0, fontSize: 26, lineHeight: '32px', fontWeight: 900, color: 'var(--text-heading)' }}>Progresso</h1>
        <div role="radiogroup" aria-label="Período" style={{ display: 'flex', gap: 2, padding: 3, borderRadius: 12, background: 'var(--surface-sunken)' }}>
          {(['semana', 'mes'] as const).map(p => (
            <button key={p} type="button" role="radio" aria-checked={periodo === p} onClick={() => setPeriodo(p)}
              style={{ height: 36, padding: '0 12px', border: 'none', borderRadius: 9, cursor: 'pointer', fontFamily: 'inherit', fontSize: 13, fontWeight: 800,
                background: periodo === p ? 'var(--surface-card)' : 'transparent', boxShadow: periodo === p ? '0 2px 0 var(--border-default)' : 'none', color: periodo === p ? 'var(--color-info-text)' : 'var(--text-secondary)' }}>
              {p === 'semana' ? 'Semana' : 'Mês'}
            </button>
          ))}
        </div>
      </div>

      {s && (
        <section style={{ padding: 16, borderRadius: 20, background: 'var(--purple-50)', display: 'flex', gap: 14, alignItems: 'center' }}>
          <span style={{ width: 56, height: 56, flexShrink: 0, borderRadius: 999, display: 'grid', placeItems: 'center', background: 'var(--purple-100)', border: '3px solid var(--purple-500)', fontSize: 20, fontWeight: 900, color: 'var(--color-medal-strong)' }}>{s.nivel}</span>
          <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontSize: 17, fontWeight: 900, color: 'var(--color-medal-strong)' }}>Nível {s.nivel} · {s.titulo}</span>
            <span style={{ height: 10, borderRadius: 999, background: 'var(--purple-100)', overflow: 'hidden' }}>
              <motion.span initial={{ width: 0 }} animate={{ width: `${Math.round(s.pct * 100)}%` }} transition={{ duration: 0.8 }} style={{ display: 'block', height: '100%', borderRadius: 999, background: 'var(--purple-500)' }} />
            </span>
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-medal-text)' }}>{Math.round(s.pct * 100)}% do caminho até o nível {s.nivel + 1}</span>
          </span>
        </section>
      )}

      <section style={{ padding: 16, borderRadius: 20, border: '2px solid var(--border-default)', background: 'var(--surface-card)', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
          <h2 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: 'var(--text-heading)' }}>{periodo === 'semana' ? 'XP desta semana' : 'XP dos últimos 30 dias'}</h2>
          <span className="tnum" style={{ fontSize: 20, fontWeight: 900, color: 'var(--color-success-text)' }}>{xp.toLocaleString('pt-BR')} XP</span>
        </div>
        {!d ? (erro ? <EstadoErro titulo="Não consegui carregar seu progresso" detalhe={erro} onTentar={() => { setErro(''); api<Dados>('/api/progresso').then(setD).catch(e => setErro(e.message)); }} /> : <EstadoCarregando rotulo="Carregando progresso" forma="painel" />) : <>
          <div role="img" aria-label={`XP por dia: ${dias.map(c => c.xp).join(', ')}. Meta diária de ${meta} XP, batida em ${batidas} dias.`}
            style={{ position: 'relative', height: 140, display: 'grid', gridTemplateColumns: `repeat(${dias.length}, minmax(0, 1fr))`, gap: periodo === 'semana' ? 10 : 3, alignItems: 'end' }}>
            <span aria-hidden style={{ position: 'absolute', left: 0, right: 0, bottom: `${(meta / topo) * 100}%`, borderTop: '2px dashed var(--border-strong, #CECECE)' }} />
            <span aria-hidden style={{ position: 'absolute', right: 0, bottom: `calc(${(meta / topo) * 100}% + 4px)`, fontSize: 11, fontWeight: 800, color: 'var(--text-secondary)', background: 'var(--surface-card)', paddingLeft: 4 }}>meta {meta}</span>
            {dias.map((c, i) => {
              const bateu = c.xp >= meta, ehHoje = c.dia === hoje;
              return (
                <motion.span key={c.dia} title={`${c.dia.slice(8)}/${c.dia.slice(5, 7)}: ${c.xp} XP`} initial={{ height: 0 }} animate={{ height: `${Math.max(c.xp ? 4 : 2, (c.xp / topo) * 100)}%` }} transition={{ duration: 0.5, delay: i * 0.02 }}
                  style={{ borderRadius: periodo === 'semana' ? '8px 8px 4px 4px' : '4px 4px 2px 2px', position: 'relative', zIndex: 1,
                    background: !c.xp ? 'var(--surface-sunken)' : bateu ? 'var(--color-primary)' : 'var(--green-200)', boxShadow: bateu && periodo === 'semana' ? 'inset 0 -4px 0 var(--color-primary-edge)' : 'none',
                    outline: ehHoje ? '2px solid var(--color-secondary)' : 'none', outlineOffset: 2 }} />
              );
            })}
          </div>
          {periodo === 'semana' && (
            <div aria-hidden style={{ display: 'grid', gridTemplateColumns: `repeat(${dias.length}, minmax(0, 1fr))`, gap: 10, textAlign: 'center', fontSize: 12, fontWeight: 800 }}>
              {dias.map(c => <span key={c.dia} style={{ color: c.dia === hoje ? 'var(--color-info-text)' : 'var(--text-secondary)' }}>{DIA[new Date(c.dia + 'T12:00').getDay()]}</span>)}
            </div>
          )}
        </>}
      </section>

      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
        {([
          ['flame', s?.seq ?? d?.jogo.seq ?? 0, 'dias de sequência'],
          ['xp', (d?.jogo.xpTotal ?? 0).toLocaleString('pt-BR'), 'XP no total'],
          ['bolt', `${batidas}/${dias.length}`, 'dias com a meta batida'],
          ['medal', `${d?.totais.recorde ?? 0}`, 'recorde de sequência'],
        ] as const).map(([k, v, l]) => (
          <div key={k} style={{ padding: 14, borderRadius: 20, border: '2px solid var(--border-default)', background: 'var(--surface-card)', display: 'flex', flexDirection: 'column', gap: 6 }}>
            <GameIcon tipo={k} size={26} decorativo />
            <span className="tnum" style={{ fontSize: 22, lineHeight: '28px', fontWeight: 900, color: 'var(--text-heading)' }}>{v}</span>
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)' }}>{l}</span>
          </div>
        ))}
      </section>

      <Link href="/progresso/estatisticas" style={{ minHeight: 52, padding: '0 16px', borderRadius: 16, background: 'var(--bg-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', textDecoration: 'none', fontSize: 15, fontWeight: 800, color: 'var(--text-link)' }}>
        Estatísticas detalhadas<Icon name="chevron-right" size={20} />
      </Link>
    </main>
  );
}
