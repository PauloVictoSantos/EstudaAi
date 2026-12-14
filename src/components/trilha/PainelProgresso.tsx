'use client';
// Progresso (seção 6.5.7): XP por semana, mapa de calor (12 meses), anéis por matéria, pontos fracos com "Treinar", totais.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { api } from '@/components/AppShell';
import { Icon } from '@/components/Icon';
import { MATERIA_IDS, MATERIAS, type Materia } from '@/lib/trilha/materias';
import { item, Stagger } from '@/components/motion';

interface Dados {
  semanas: { semana: string; xp: number }[]; calor: { dia: string; xp: number; futuro: boolean }[];
  materias: { materia: Materia; pct: number; feitas: number; total: number }[];
  fracos: { habilidade: string; nome: string; materia: string; precisao: number; tentativas: number; lapsos: number }[];
  totais: { horas: number; acerto: number | null; respostas: number; recorde: number; coroas: number; palavras: number };
  jogo: { xpTotal: number; seq: number; nivel: { nivel: number } };
}
const NOME = Object.fromEntries(MATERIA_IDS.map(m => [m, MATERIAS[m].nome])) as Record<Materia, string>;

function Anel({ pct, cor, rotulo }: { pct: number; cor: string; rotulo: string }) {
  const r = 26, c = 2 * Math.PI * r;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <svg width="64" height="64" viewBox="0 0 64 64" role="img" aria-label={`${rotulo}: ${Math.round(pct * 100)}% do Ano 1`}>
        <circle cx="32" cy="32" r={r} fill="none" stroke="var(--line)" strokeWidth="7" />
        <motion.circle cx="32" cy="32" r={r} fill="none" stroke={cor} strokeWidth="7" strokeLinecap="round" transform="rotate(-90 32 32)" strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - pct) }} transition={{ duration: 1 }} />
        <text x="32" y="36" textAnchor="middle" fontSize="13" fontWeight="800" fill="currentColor">{Math.round(pct * 100)}%</text>
      </svg>
      <span style={{ fontSize: 14, fontWeight: 600 }}>{rotulo}</span>
    </div>
  );
}

export function PainelProgresso() {
  const [d, setD] = useState<Dados | null>(null), [erro, setErro] = useState('');
  useEffect(() => { api<Dados>('/api/progresso').then(setD).catch(e => setErro(e.message)); }, []);
  if (!d) return <main className="page" style={{ maxWidth: 1100 }}><p className="text-muted">{erro || 'Carregando…'}</p></main>;
  const max = Math.max(1, ...d.semanas.map(s => s.xp)), maxDia = Math.max(1, ...d.calor.map(c => c.xp));
  const tom = (xp: number) => (xp <= 0 ? 'var(--line)' : `color-mix(in srgb, var(--ok-forte) ${Math.round(25 + (xp / maxDia) * 75)}%, var(--color-surface))`);
  return (
    <Stagger as="main" className="page" style={{ maxWidth: 1100, width: '100%', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: 16, alignContent: 'start' }}>
      <motion.section variants={item} className="cartao">
        <h5>XP por semana</h5>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: 120 }} role="img" aria-label={`XP das últimas 12 semanas: ${d.semanas.map(s => s.xp).join(', ')}`}>
          {d.semanas.map((s, i) => (
            <div key={s.semana} style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', height: '100%' }} title={`Semana de ${s.semana.slice(8)}/${s.semana.slice(5, 7)}: ${s.xp} XP`}>
              <motion.div initial={{ height: 0 }} animate={{ height: `${(s.xp / max) * 100}%` }} transition={{ duration: 0.6, delay: i * 0.03 }} style={{ background: i === d.semanas.length - 1 ? 'var(--xp)' : 'color-mix(in srgb, var(--xp) 55%, var(--line))', borderRadius: '6px 6px 2px 2px', minHeight: s.xp ? 3 : 0 }} />
            </div>
          ))}
        </div>
        <span className="text-muted" style={{ fontSize: 12 }}>Últimas 12 semanas · esta semana: {d.semanas[d.semanas.length - 1]?.xp ?? 0} XP</span>
      </motion.section>
      <motion.section variants={item} className="cartao" style={{ gridColumn: 'span 1' }}>
        <h5>Mapa de calor · 12 meses</h5>
        <div className="mapa-calor" role="img" aria-label={`Dias estudados no último ano: ${d.calor.filter(c => c.xp > 0).length}`}>
          {d.calor.map(c => <span key={c.dia} title={`${c.dia.slice(8)}/${c.dia.slice(5, 7)}: ${c.xp} XP`} style={{ background: c.futuro ? 'transparent' : tom(c.xp) }} />)}
        </div>
        <span className="text-muted" style={{ fontSize: 12 }}>{d.calor.filter(c => c.xp > 0).length} dias com estudo</span>
      </motion.section>
      <motion.section variants={item} className="cartao">
        <h5>Por matéria (Ano 1)</h5>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>{d.materias.map(m => <Anel key={m.materia} pct={m.pct} cor={`var(--${m.materia})`} rotulo={NOME[m.materia]} />)}</div>
      </motion.section>
      <motion.section variants={item} className="cartao">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'space-between' }}>
          <h5 style={{ margin: 0 }}>Pontos fracos</h5>
          {d.fracos.length > 1 && <Link href="/treino/fracos" className="btn btn-secondary" style={{ minHeight: 36 }}><Icon name="target" size={14} />Treinar todos</Link>}
        </div>
        {!d.fracos.length && <p className="text-muted" style={{ margin: 0, fontSize: 14 }}>Nenhum por enquanto. Aparecem aqui as habilidades com acerto abaixo de 60% nas últimas 20 tentativas, ou com 3+ lapsos na revisão.</p>}
        {d.fracos.slice(0, 6).map(f => (
          <div key={f.habilidade} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14 }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: `var(--${f.materia})`, flex: 'none' }} />
            <span style={{ flex: 1, minWidth: 0 }}>{f.nome}<span className="text-muted" style={{ fontSize: 12 }}> · {Math.round(f.precisao * 100)}%{f.lapsos ? ` · ${f.lapsos} lapsos` : ''}</span></span>
            <Link href={`/treino/${encodeURIComponent(f.habilidade)}`} className="btn btn-secondary" style={{ minHeight: 36 }}><Icon name="play" size={14} />Treinar</Link>
          </div>
        ))}
      </motion.section>
      <motion.section variants={item} className="cartao">
        <h5>Totais</h5>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: 14 }}>
          {[['Horas de estudo', `${String(d.totais.horas).replace('.', ',')} h`], ['Acerto', d.totais.acerto == null ? '—' : `${Math.round(d.totais.acerto * 100)}%`], ['Sequência recorde', `${d.totais.recorde} dias`], ['Coroas', d.totais.coroas], ['Palavras estudadas', d.totais.palavras], ['Respostas', d.totais.respostas]].map(([k, v]) => (
            <div key={k as string}><span className="text-muted" style={{ fontSize: 12 }}>{k}</span><div style={{ fontWeight: 800, fontSize: 20 }} className="tnum">{v}</div></div>
          ))}
        </div>
        <span className="text-muted" style={{ fontSize: 12 }}>Alvo de acerto na 1ª tentativa: 70% a 85%. Abaixo, o conteúdo está difícil demais; acima, fácil demais.</span>
      </motion.section>
    </Stagger>
  );
}
