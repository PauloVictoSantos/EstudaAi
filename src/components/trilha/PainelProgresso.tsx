'use client';
// Estatísticas (DS · 14): período (7 dias / 30 dias / tudo), três números do período, mapa de atividade,
// XP por semana, progresso por curso, pontos para revisar (com "Treinar") e totais.
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { api } from '@/components/AppShell';
import { MATERIA_IDS, MATERIAS, type Materia } from '@/lib/trilha/materias';
import { EstadoCarregando, EstadoErro } from '@/components/Estados';

interface Dados {
  semanas: { semana: string; xp: number }[]; calor: { dia: string; xp: number; futuro: boolean }[];
  materias: { materia: Materia; pct: number; feitas: number; total: number }[];
  fracos: { habilidade: string; nome: string; materia: string; precisao: number; tentativas: number; lapsos: number }[];
  totais: { horas: number; acerto: number | null; respostas: number; recorde: number; coroas: number; palavras: number };
  jogo: { xpTotal: number; seq: number; nivel: { nivel: number } };
}
type Periodo = '7' | '30' | 'tudo';
const NOME = Object.fromEntries(MATERIA_IDS.map(m => [m, MATERIAS[m].nome])) as Record<Materia, string>;
const PERIODOS: { v: Periodo; label: string }[] = [{ v: '7', label: '7 dias' }, { v: '30', label: '30 dias' }, { v: 'tudo', label: 'Tudo' }];
/** DS: 4 tons de verde do mapa de atividade. */
const TONS = ['var(--surface-sunken)', 'var(--green-200, #BDEE8A)', 'var(--green-400, #78D624)', 'var(--green-700, #468A00)'];

const cartao: React.CSSProperties = { padding: 16, borderRadius: 20, border: '2px solid var(--border-default)', background: 'var(--surface-card)', display: 'flex', flexDirection: 'column', gap: 12 };
const h2: React.CSSProperties = { margin: 0, fontSize: 17, fontWeight: 800, color: 'var(--text-heading)' };
const sub: React.CSSProperties = { fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)' };

function Numero({ v, rotulo, fundo, tinta }: { v: React.ReactNode; rotulo: string; fundo: string; tinta: string }) {
  return (
    <div style={{ padding: 12, borderRadius: 16, background: fundo, display: 'flex', flexDirection: 'column', gap: 2 }}>
      <span className="tnum" style={{ fontSize: 20, fontWeight: 900, color: tinta }}>{v}</span>
      <span style={{ fontSize: 12, fontWeight: 700, color: tinta }}>{rotulo}</span>
    </div>
  );
}

export function PainelProgresso() {
  const [d, setD] = useState<Dados | null>(null), [erro, setErro] = useState('');
  const [periodo, setPeriodo] = useState<Periodo>('30');
  useEffect(() => { api<Dados>('/api/progresso').then(setD).catch(e => setErro(e.message)); }, []);

  const dias = useMemo(() => (d?.calor ?? []).filter(c => !c.futuro), [d]);
  const doPeriodo = periodo === 'tudo' ? dias : dias.slice(-Number(periodo));
  const xpPeriodo = doPeriodo.reduce((n, c) => n + c.xp, 0), ativos = doPeriodo.filter(c => c.xp > 0).length;
  // mapa: últimas 13 semanas (7/30 dias) ou o ano todo; começa numa segunda-feira para as linhas serem dias da semana
  const mapa = useMemo(() => {
    const base = periodo === 'tudo' ? d?.calor ?? [] : (d?.calor ?? []).slice(-91);
    const inicio = base[0] ? (new Date(base[0].dia + 'T12:00').getDay() + 6) % 7 : 0;
    return [...Array.from({ length: inicio }, () => null), ...base];
  }, [d, periodo]);
  const maxDia = Math.max(1, ...mapa.map(c => c?.xp ?? 0));
  const tom = (xp: number) => xp <= 0 ? TONS[0] : TONS[Math.min(3, 1 + Math.floor((xp / maxDia) * 3))];

  if (!d) return <main className="page" style={{ maxWidth: 720, width: '100%' }}>{erro ? <EstadoErro titulo="Não consegui carregar as estatísticas" detalhe={erro} onTentar={() => { setErro(''); api<Dados>('/api/progresso').then(setD).catch(e => setErro(e.message)); }} /> : <EstadoCarregando rotulo="Carregando estatísticas" forma="painel" />}</main>;
  const max = Math.max(1, ...d.semanas.map(s => s.xp));
  const horas = d.totais.horas, h = Math.floor(horas), min = Math.round((horas - h) * 60);

  return (
    <main className="page" style={{ maxWidth: 720, width: '100%', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div role="radiogroup" aria-label="Período" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 4, padding: 4, borderRadius: 14, background: 'var(--surface-sunken)' }}>
        {PERIODOS.map(p => (
          <button key={p.v} type="button" role="radio" aria-checked={periodo === p.v} onClick={() => setPeriodo(p.v)}
            style={{ height: 40, border: 'none', borderRadius: 10, cursor: 'pointer', fontFamily: 'inherit', fontSize: 14, fontWeight: 800,
              background: periodo === p.v ? 'var(--surface-card)' : 'transparent', boxShadow: periodo === p.v ? '0 2px 0 var(--border-default)' : 'none', color: periodo === p.v ? 'var(--color-info-text)' : 'var(--text-secondary)' }}>
            {p.label}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10 }}>
        <Numero v={xpPeriodo.toLocaleString('pt-BR')} rotulo="XP ganhos" fundo="var(--color-success-surface)" tinta="var(--color-success-text)" />
        <Numero v={d.totais.acerto == null ? '—' : `${Math.round(d.totais.acerto * 100)}%`} rotulo="Precisão" fundo="var(--blue-50)" tinta="var(--color-info-text)" />
        <Numero v={h ? `${h} h${min ? ` ${String(min).padStart(2, '0')}` : ''}` : `${min} min`} rotulo="Tempo de estudo" fundo="var(--yellow-50, #FFF9E0)" tinta="var(--color-warning-text)" />
      </div>

      <section style={cartao}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
          <h2 style={h2}>Atividade</h2>
          <span style={sub}>{ativos} de {doPeriodo.length} dias</span>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <div role="img" aria-label={`Mapa de atividade: ${mapa.filter(c => c && c.xp > 0).length} dias com estudo`}
            style={{ display: 'grid', gridAutoFlow: 'column', gridTemplateRows: 'repeat(7, 18px)', gridAutoColumns: periodo === 'tudo' ? '14px' : 'minmax(18px, 1fr)', gap: 4 }}>
            {mapa.map((c, i) => <span key={c?.dia ?? `v${i}`} title={c ? `${c.dia.slice(8)}/${c.dia.slice(5, 7)}: ${c.xp} XP` : undefined}
              style={{ borderRadius: 4, background: !c || c.futuro ? 'transparent' : tom(c.xp) }} />)}
          </div>
        </div>
        <div aria-hidden style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 4, fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)' }}>
          Menos{TONS.map(t => <span key={t} style={{ width: 12, height: 12, borderRadius: 3, background: t }} />)}Mais
        </div>
      </section>

      <section style={cartao}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
          <h2 style={h2}>XP por semana</h2>
          <span style={sub}>esta semana: {d.semanas[d.semanas.length - 1]?.xp ?? 0} XP</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 120 }} role="img" aria-label={`XP das últimas 12 semanas: ${d.semanas.map(s => s.xp).join(', ')}`}>
          {d.semanas.map((s, i) => (
            <div key={s.semana} style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', height: '100%' }} title={`Semana de ${s.semana.slice(8)}/${s.semana.slice(5, 7)}: ${s.xp} XP`}>
              <motion.div initial={{ height: 0 }} animate={{ height: `${(s.xp / max) * 100}%` }} transition={{ duration: 0.6, delay: i * 0.03 }}
                style={{ background: i === d.semanas.length - 1 ? 'var(--color-primary)' : 'var(--green-200, #BDEE8A)', borderRadius: '6px 6px 2px 2px', minHeight: s.xp ? 3 : 0 }} />
            </div>
          ))}
        </div>
      </section>

      <section style={cartao}>
        <h2 style={h2}>Progresso por curso</h2>
        {d.materias.map(m => {
          const p = Math.round(m.pct * 100);
          return (
            <Link key={m.materia} href={`/trilha?m=${m.materia}`} style={{ display: 'flex', flexDirection: 'column', gap: 6, textDecoration: 'none' }}>
              <span style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, fontWeight: 800 }}>
                <span style={{ color: 'var(--text-heading)' }}>{NOME[m.materia]}</span>
                <span className="tnum" style={{ color: 'var(--color-info-text)' }}>{p}% · {m.feitas}/{m.total}</span>
              </span>
              <span style={{ height: 10, borderRadius: 999, background: 'var(--blue-50)', overflow: 'hidden' }}>
                <motion.span initial={{ width: 0 }} animate={{ width: `${p}%` }} transition={{ duration: 0.8 }} style={{ display: 'block', height: '100%', borderRadius: 999, background: 'var(--color-secondary)' }} />
              </span>
            </Link>
          );
        })}
      </section>

      <section style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ fontSize: 14, fontWeight: 800, color: 'var(--text-heading)', width: 100 }}>Para revisar</span>
        {!d.fracos.length
          ? <span style={sub}>Nada por enquanto. Aparecem aqui as habilidades com acerto abaixo de 60% ou com 3+ lapsos na revisão.</span>
          : d.fracos.slice(0, 8).map(f => (
            <Link key={f.habilidade} href={`/treino/${encodeURIComponent(f.habilidade)}`} title={`Treinar · acerto ${Math.round(f.precisao * 100)}%${f.lapsos ? ` · ${f.lapsos} lapsos` : ''}`}
              style={{ height: 32, padding: '0 12px', borderRadius: 999, background: 'var(--yellow-50, #FFF9E0)', display: 'flex', alignItems: 'center', fontSize: 13, fontWeight: 800, color: 'var(--color-warning-text)', textDecoration: 'none' }}>
              {f.nome}
            </Link>
          ))}
      </section>

      <section style={cartao}>
        <h2 style={h2}>Totais</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12 }}>
          {[['XP total', d.jogo.xpTotal.toLocaleString('pt-BR')], ['Sequência recorde', `${d.totais.recorde} dias`], ['Coroas', d.totais.coroas], ['Palavras estudadas', d.totais.palavras], ['Respostas', d.totais.respostas], ['Nível', d.jogo.nivel.nivel]].map(([k, v]) => (
            <div key={k as string}><span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)' }}>{k}</span><div className="tnum" style={{ fontWeight: 900, fontSize: 20, color: 'var(--text-heading)' }}>{v}</div></div>
          ))}
        </div>
        <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>Alvo de acerto na 1ª tentativa: 70% a 85%. Abaixo, o conteúdo está difícil demais; acima, fácil demais.</span>
      </section>
    </main>
  );
}
