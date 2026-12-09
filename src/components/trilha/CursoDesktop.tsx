'use client';
// Curso no desktop (DS · 10): cabeçalho do curso com progresso e "Continuar", e coluna lateral com
// sequência/energia, meta diária, desafios de hoje e o detalhe do módulo.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api, useStatus } from '@/components/AppShell';
import { Icon } from '@/components/Icon';
import { GameIcon } from '@/components/jogo/GameIcon';
import type { Modulo } from '@/components/trilha/partesModulo';
import type { ResumoTrilha } from '@/lib/trilha/resumoTrilhas';
import { MATERIAS, type Materia } from '@/lib/trilha/materias';

const cartao: React.CSSProperties = { padding: 20, borderRadius: 20, background: 'var(--surface-card)', border: '2px solid var(--border-default)' };
const sobre: React.CSSProperties = { fontSize: 12, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-secondary)' };

/** Próxima lição a fazer em toda a matéria (a atual, senão a primeira disponível ainda não feita). */
export function proximaLicao(mods: Modulo[]) {
  for (const md of mods) { const l = md.licoes.find(x => x.atual); if (l?.id) return { md, l }; }
  for (const md of mods) { const l = md.licoes.find(x => x.id && x.status === 'disponivel' && x.coroas === 0); if (l) return { md, l }; }
  return null;
}

export function CabecalhoCurso({ m, mods, resumo }: { m: Materia; mods: Modulo[]; resumo?: ResumoTrilha }) {
  const total = resumo?.licoes ?? mods.reduce((n, md) => n + md.total, 0);
  const feitas = resumo?.concluidas ?? mods.reduce((n, md) => n + md.concluidas, 0);
  const pct = resumo ? Math.round(resumo.pct) : total ? Math.round((feitas / total) * 100) : 0;
  const anos = new Set(mods.map(md => md.ano)).size;
  const prox = proximaLicao(mods);
  return (
    <div className="so-desktop" style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 24 }}>
      <nav aria-label="Você está em" style={{ display: 'flex', gap: 8, fontSize: 14, fontWeight: 700 }}>
        <Link href="/trilha" style={{ textDecoration: 'none', color: 'var(--text-link)' }}>Trilhas</Link>
        <span aria-hidden style={{ color: 'var(--text-disabled)' }}>›</span>
        <span aria-current="page" style={{ color: 'var(--text-heading)', fontWeight: 800 }}>{MATERIAS[m].nome}</span>
      </nav>
      <header style={{ padding: 28, borderRadius: 28, background: 'var(--surface-card)', border: '2px solid var(--border-default)', display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'center' }}>
        <span aria-hidden style={{ width: 96, height: 96, flexShrink: 0, borderRadius: 24, background: 'var(--green-100, #DDF6C4)', display: 'grid', placeItems: 'center', color: 'var(--color-success-text)' }}>
          <Icon name={MATERIAS[m].icone} size={44} />
        </span>
        <div style={{ flex: '1 1 260px', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h2 style={{ margin: 0, fontSize: 40, lineHeight: '48px', fontWeight: 900, letterSpacing: '-0.015em', color: 'var(--text-heading)' }}>{MATERIAS[m].nome}</h2>
          <p style={{ margin: 0, fontSize: 17, lineHeight: '26px', fontWeight: 500 }}>{anos} {anos === 1 ? 'ano' : 'anos'} · {mods.length} módulos · {total} lições</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, maxWidth: 420 }}>
            <span role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progresso no curso" style={{ flex: 1, height: 12, borderRadius: 999, background: 'var(--border-default)', overflow: 'hidden' }}>
              <span style={{ display: 'block', width: `${pct}%`, height: '100%', borderRadius: 999, background: 'var(--color-primary)' }} />
            </span>
            <span style={{ fontSize: 15, fontWeight: 900, color: 'var(--color-success-text)' }}>{pct}%</span>
          </div>
        </div>
        {prox && <Link href={`/licao/${prox.l.id}`} className="btn btn-primary btn-lg">{prox.l.atual ? `Continuar aula ${prox.l.posicao}` : `Começar aula ${prox.l.posicao}`}</Link>}
      </header>
    </div>
  );
}

interface Missao { id: string; titulo: string; alvo: number; progresso: number; feita: boolean; semanal: boolean }

function Anel({ pct }: { pct: number }) {
  const r = 34, c = 2 * Math.PI * r;
  return (
    <span style={{ position: 'relative', width: 80, height: 80, flexShrink: 0 }}>
      <svg width="80" height="80" viewBox="0 0 80 80" aria-hidden>
        <circle cx="40" cy="40" r={r} fill="none" stroke="var(--border-default)" strokeWidth="10" />
        <circle cx="40" cy="40" r={r} fill="none" stroke="var(--color-primary)" strokeWidth="10" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} transform="rotate(-90 40 40)" style={{ transition: 'stroke-dashoffset .6s' }} />
      </svg>
      <span style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontSize: 18, fontWeight: 900, color: 'var(--text-heading)' }}>{pct}%</span>
    </span>
  );
}

export function LateralCurso({ children }: { children?: React.ReactNode }) {
  const s = useStatus();
  const [missoes, setMissoes] = useState<Missao[] | null>(null);
  useEffect(() => { api<{ jogo: { missoes: Missao[] } }>('/api/hoje').then(d => setMissoes(d.jogo.missoes.filter(x => !x.semanal))).catch(() => setMissoes([])); }, []);
  const pct = s && s.meta ? Math.min(100, Math.round((s.xpHoje / s.meta) * 100)) : 0;
  const falta = s ? Math.max(0, s.meta - s.xpHoje) : 0;

  return (
    <aside style={{ display: 'flex', flexDirection: 'column', gap: 16, position: 'sticky', top: 'calc(var(--top-h) + 8px)' }}>
      {s && (
        <div style={{ ...cartao, padding: '16px 20px', display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
          <Link href="/progresso" aria-label={`Sequência de ${s.seq} dias`} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 18, fontWeight: 900, color: 'var(--color-warning-text)', textDecoration: 'none' }}>
            <GameIcon tipo="flame" size={28} decorativo estado={s.chama === 'apagada' ? 'vazio' : 'preenchido'} />{s.seq}
          </Link>
          {s.energia && (
            <span aria-label={`${s.energia.valor} de energia`} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 18, fontWeight: 900, color: 'var(--color-info-text)' }}>
              <GameIcon tipo="bolt" size={28} decorativo />{s.energia.valor}
            </span>
          )}
          <span aria-label={`Nível ${s.nivel}`} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 18, fontWeight: 900, color: 'var(--color-success-text)' }}>
            <GameIcon tipo="xp" size={28} decorativo />{s.nivel}
          </span>
        </div>
      )}
      {s && (
        <div style={{ ...cartao, display: 'flex', gap: 16, alignItems: 'center' }}>
          <Anel pct={pct} />
          <span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span style={sobre}>Meta diária</span>
            <span className="tnum" style={{ fontSize: 22, fontWeight: 900, color: 'var(--text-heading)' }}>{s.xpHoje} / {s.meta} XP</span>
            <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-secondary)' }}>{falta === 0 ? 'Meta cumprida hoje!' : falta <= 20 ? 'Falta uma aula curta.' : `Faltam ${falta} XP.`}</span>
          </span>
        </div>
      )}
      {missoes && missoes.length > 0 && (
        <div style={{ ...cartao, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Link href="/hoje" style={{ fontSize: 17, fontWeight: 800, color: 'var(--text-heading)', textDecoration: 'none' }}>Desafios de hoje</Link>
          {missoes.map(d => {
            const p = Math.min(d.progresso, d.alvo), w = d.alvo ? (p / d.alvo) * 100 : 0;
            return (
              <span key={d.id} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 14, fontWeight: 800 }}>
                  <span style={{ color: 'var(--text-heading)' }}>{d.titulo}</span>
                  <span className="tnum">{d.feita ? <Icon name="check" size={16} style={{ color: 'var(--color-success-text)' }} /> : `${p}/${d.alvo}`}</span>
                </span>
                <span style={{ height: 8, borderRadius: 999, background: 'var(--border-default)', overflow: 'hidden' }}>
                  <span style={{ display: 'block', width: `${w}%`, height: '100%', background: d.feita ? 'var(--color-primary)' : 'var(--yellow-500, #FFC800)' }} />
                </span>
              </span>
            );
          })}
        </div>
      )}
      {children}
    </aside>
  );
}
