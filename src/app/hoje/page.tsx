'use client';
// Tela "Início" (DS 1 · Início; seção 6.5.1): saudação + meta do dia, cartão verde "Continue de onde parou" com a Gota,
// desafios do dia, sequência da semana e o plano. O botão principal continua sendo "zero decisão".
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { AppShell, api } from '@/components/AppShell';
import { Icon } from '@/components/Icon';
import { item, Stagger } from '@/components/motion';
import { celebrar, type Novidades } from '@/components/trilha/Celebracoes';
import { CongelamentoCartao, type EstadoChama } from '@/components/Ofensiva';
import { CartaoLiga, type ResumoLiga } from '@/components/Liga';
import { GameIcon } from '@/components/jogo/GameIcon';
import { Gota } from '@/components/jogo/Gota';
import { MATERIA_IDS, MATERIAS, type Materia } from '@/lib/trilha/materias';
import { EstadoCarregando, EstadoErro } from '@/components/Estados';

interface Cartao { id: string; tipo: string; materia: Materia | null; titulo: string; subtitulo: string; minutos: number; xp: number; href: string; feito: boolean; itens?: number }
interface Missao { id: string; titulo: string; alvo: number; xp: number; cristais: number; progresso: number; feita: boolean; semanal: boolean }
interface Hoje {
  saudacao: string; nome: string | null; dia: string; diaRuim: boolean; ausente: number; folgaConteudo: Record<string, number>;
  plano: { folga: boolean; cartoes: Cartao[]; minutos: number; orcamento: number; proximo: Cartao | null; concluido: boolean };
  jogo: { seq: number; corChama: string; protetores: number; cristais: number; nivel: { nivel: number; pct: number; titulo: string }; meta: { xp: number; alvo: number; cumprida: boolean };
    semana: { dia: string; conta: boolean; tipo: string; meta: boolean; futuro: boolean; hoje: boolean }[]; liga: ResumoLiga; missoes: Missao[]; novidades: Novidades;
    chama: { estado: EstadoChama; marco: number; proximoMarco: number | null }; congelamento: { dias: number; max: number; usadoEm: string | null }; aviso: string | null };
}
const COR = Object.fromEntries(MATERIA_IDS.map(m => [m, `var(--${m})`])) as Record<string, string>;
const ICONE: Record<string, string> = { revisao: 'rotate-ccw', licao: 'book-open', ingles: 'message-circle', vocabulario: 'languages', chefao: 'swords' };
const NOMES = Object.fromEntries(MATERIA_IDS.map(m => [m, MATERIAS[m].nome])) as Record<string, string>;
const ROTULO = { fontSize: 12, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase' } as const;

/** Barra fina arredondada do DS. */
function Barra({ pct, cor, altura = 8 }: { pct: number; cor: string; altura?: number }) {
  return (
    <span style={{ flex: 1, height: altura, borderRadius: 999, background: 'var(--border-default)', overflow: 'hidden', display: 'block' }}>
      <motion.span initial={{ width: 0 }} animate={{ width: `${Math.min(100, Math.max(0, pct))}%` }} transition={{ duration: 0.8 }} style={{ display: 'block', height: '100%', borderRadius: 999, background: cor }} />
    </span>
  );
}

/** DS StreakCard: dia feito = amarelo com ✓; hoje = anel amarelo; futuro = cinza; congelamento = azul. */
function DiaSemana({ d, letra }: { d: Hoje['jogo']['semana'][number]; letra: string }) {
  const protegido = d.tipo === 'protegido', folga = d.tipo === 'folga';
  const bg = d.conta ? 'var(--yellow-500)' : protegido ? 'var(--blue-100)' : d.hoje ? 'var(--surface-card)' : 'var(--surface-sunken)';
  return (
    <span style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center' }}>
      <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-secondary)' }}>{letra}</span>
      <span title={folga ? 'Folga programada' : protegido ? 'Congelamento usado' : d.conta ? 'Estudou' : d.hoje ? 'Hoje' : ''}
        style={{ width: 32, height: 32, boxSizing: 'border-box', borderRadius: 999, background: bg, border: d.hoje && !d.conta ? '3px solid var(--yellow-500)' : 'none',
          display: 'grid', placeItems: 'center', color: protegido ? 'var(--blue-700)' : 'var(--yellow-900)', fontSize: 14, fontWeight: 900 }}>
        {d.conta ? '✓' : protegido ? <Icon name="snowflake" size={14} /> : folga ? <Icon name="coffee" size={14} style={{ color: 'var(--text-secondary)' }} /> : ''}
      </span>
    </span>
  );
}

export default function HojePage() {
  const [h, setH] = useState<Hoje | null>(null), [erro, setErro] = useState('');
  const carregar = useCallback(() => api<Hoje>('/api/hoje').then(d => { setH(d); celebrar(d.jogo.novidades); }).catch(e => setErro(e.message)), []);
  useEffect(() => { carregar(); }, [carregar]);
  const diaRuim = async (v: boolean) => { await api('/api/hoje', { method: 'POST', json: { diaRuim: v } }); carregar(); };

  if (!h) return <AppShell><main className="page" style={{ maxWidth: 720 }}>{erro ? <EstadoErro titulo="Não consegui montar seu plano" detalhe={erro} onTentar={() => { setErro(''); carregar(); }} /> : <EstadoCarregando rotulo="Montando seu plano" forma="painel" />}</main></AppShell>;
  const { plano, jogo } = h, prox = plano.proximo;
  const semConteudo = Object.entries(h.folgaConteudo).filter(([, v]) => v < 2);
  const diarias = jogo.missoes.filter(m => !m.semanal), semanais = jogo.missoes.filter(m => m.semanal);
  const subSequencia = jogo.chama.estado === 'garantida' ? 'Sequência garantida hoje' : jogo.chama.estado === 'em_risco' ? 'Uma aula hoje mantém a sequência' : 'Conclua uma aula para acender';

  const desafio = (m: Missao) => (
    <div key={m.id + m.semanal} className="card" style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, opacity: m.feita ? 0.75 : 1 }}>
      <span style={{ width: 48, height: 48, flexShrink: 0, borderRadius: 14, background: m.feita ? 'var(--color-success-surface)' : 'var(--color-info-surface)', display: 'grid', placeItems: 'center', color: m.feita ? 'var(--green-700)' : 'var(--blue-600)' }}>
        <Icon name={m.feita ? 'circle-check' : m.semanal ? 'calendar' : 'target'} size={24} />
      </span>
      <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
        <span style={{ ...ROTULO, color: 'var(--color-info-text)' }}>{m.semanal ? 'Desafio da semana' : 'Desafio do dia'}</span>
        <span style={{ fontSize: 17, fontWeight: 800, color: 'var(--text-heading)', textDecoration: m.feita ? 'line-through' : 'none' }}>{m.titulo}</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Barra pct={(m.progresso / m.alvo) * 100} cor={m.feita ? 'var(--color-primary)' : 'var(--color-secondary)'} />
          <span className="tnum" style={{ fontSize: 13, fontWeight: 800 }}>{m.progresso}/{m.alvo}</span>
        </span>
      </span>
      {m.xp > 0 && <span style={{ padding: '6px 10px', borderRadius: 10, background: 'var(--purple-50)', fontSize: 13, fontWeight: 900, color: 'var(--purple-800)', flexShrink: 0 }}>+{m.xp} XP</span>}
    </div>
  );

  const painel = (
    <>
      <section className="card" style={{ padding: 16, gap: 14 }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <GameIcon tipo="flame" size={36} decorativo estado={jogo.chama.estado === 'apagada' ? 'vazio' : 'preenchido'} />
          <span style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: 19, lineHeight: '24px', fontWeight: 900, color: 'var(--text-heading)' }}>{jogo.seq} {jogo.seq === 1 ? 'dia seguido' : 'dias seguidos'}</span>
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>{subSequencia}{jogo.chama.proximoMarco ? ` · próximo marco: ${jogo.chama.proximoMarco}` : ''}</span>
          </span>
        </div>
        {jogo.aviso && <p role="status" style={{ margin: 0, padding: '8px 12px', borderRadius: 12, background: 'var(--color-warning-surface)', color: 'var(--color-warning-text)', fontSize: 13, fontWeight: 700 }}>{jogo.aviso}</p>}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 6, textAlign: 'center' }}>
          {jogo.semana.map((d, i) => <DiaSemana key={d.dia} d={d} letra={'STQQSSD'[i]} />)}
        </div>
        <CongelamentoCartao dias={jogo.congelamento.dias} max={jogo.congelamento.max} usadoEm={jogo.congelamento.usadoEm} />
      </section>
      {semanais.map(desafio)}
      <CartaoLiga liga={jogo.liga} />
    </>
  );

  return (
    <AppShell>
      <main className="page grade-hoje" style={{ maxWidth: 1100, width: '100%' }}>
        <Stagger style={{ display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 }}>
          <motion.div variants={item} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <h1 style={{ margin: 0, fontSize: 26, lineHeight: '32px', fontWeight: 900, color: 'var(--text-heading)' }}>{h.saudacao}{h.nome ? `, ${h.nome}` : ''}</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, fontWeight: 700 }}>
              <span style={{ color: 'var(--text-secondary)' }}>Meta de hoje</span>
              <Barra pct={(jogo.meta.xp / jogo.meta.alvo) * 100} cor="var(--color-primary)" altura={10} />
              <span className="tnum" style={{ fontWeight: 900, color: 'var(--color-success-text)' }}>{jogo.meta.xp}/{jogo.meta.alvo} XP{jogo.meta.cumprida ? ' ✓' : ''}</span>
            </div>
            {h.ausente > 0 && <p style={{ margin: '4px 0 0', padding: '10px 14px', borderRadius: 12, background: 'var(--color-info-surface)', color: 'var(--color-info-text)', fontWeight: 600 }}>Que bom te ver de volta! Foram {h.ausente} dias. Sem pressa: hoje o plano é mais leve e a revisão acumulada está espalhada pelos próximos dias.</p>}
          </motion.div>

          <motion.div variants={item}>
            {plano.folga ? (
              <section className="card" style={{ alignItems: 'flex-start' }}>
                <strong style={{ fontSize: 18, color: 'var(--text-heading)' }}><Icon name="coffee" /> Hoje é sua folga programada</strong>
                <span className="text-muted">Descansar faz parte. Se quiser estudar, o XP conta (a sequência não muda).</span>
                {prox && <Link className="btn btn-secondary" href={prox.href}>Estudar mesmo assim</Link>}
              </section>
            ) : prox ? (
              // DS: cartão verde "Continue de onde parou" com a Gota incentivando e o botão branco com base verde
              <section style={{ position: 'relative', padding: 20, borderRadius: 24, background: 'var(--green-500)', display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
                    <span style={{ ...ROTULO, color: 'var(--green-900)' }}>{prox.tipo === 'revisao' ? 'Revisão de hoje' : 'Continue de onde parou'}</span>
                    <h2 style={{ margin: 0, fontSize: 22, lineHeight: '28px', fontWeight: 900, color: 'var(--green-900)' }}>{prox.titulo}</h2>
                    <span style={{ fontSize: 15, lineHeight: '22px', fontWeight: 700, color: 'var(--green-900)' }}>{prox.subtitulo}{prox.minutos ? ` · ${prox.minutos} min` : ''}</span>
                  </div>
                  <Gota humor="incentivando" size={76} decorativa />
                </div>
                <Link href={prox.href} style={{ height: 48, borderRadius: 12, background: '#FFFFFF', color: 'var(--green-800)', boxShadow: '0 4px 0 var(--green-600)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, textDecoration: 'none', fontSize: 15, fontWeight: 800, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                  <Icon name="play" size={18} fill="currentColor" />Continuar
                </Link>
              </section>
            ) : plano.concluido ? (
              <section className="card" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, background: 'var(--color-success-surface)', borderColor: 'transparent' }}>
                <Gota humor="comemorando" size={64} decorativa />
                <span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <strong style={{ fontSize: 18, color: 'var(--color-success-text)' }}>Plano de hoje concluído!</strong>
                  <span>Se quiser mais, treine um ponto fraco no <Link href="/progresso">Progresso</Link> ou converse em inglês.</span>
                </span>
              </section>
            ) : (
              <section className="card"><strong>Nada no plano agora.</strong><span className="text-muted">Rode <code>npm run content:sync</code> para carregar as lições.</span></section>
            )}
          </motion.div>

          {diarias.length > 0 && <motion.div variants={item} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>{diarias.map(desafio)}</motion.div>}

          <motion.section variants={item} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <h2 style={{ margin: 0, font: 'var(--text-h5)', color: 'var(--text-heading)' }}>Plano de hoje</h2>
              <span className="text-muted" style={{ fontSize: 13, fontWeight: 700 }}>~{plano.minutos} min{h.diaRuim ? ' · modo dia ruim' : ''}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 }}>
              {plano.cartoes.map(cc => {
                const proximo = prox?.id === cc.id;
                return (
                  <Link key={cc.id} href={cc.href} className="card card-acao" aria-label={`${cc.titulo}${cc.feito ? ' (feito)' : ''}`}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderColor: proximo ? 'var(--color-primary)' : undefined, opacity: cc.feito ? 0.7 : 1 }}>
                    <span style={{ display: 'grid', placeItems: 'center', width: 44, height: 44, borderRadius: 14, flex: 'none', background: cc.feito ? 'var(--color-primary)' : cc.materia ? COR[cc.materia] : 'var(--text-heading)', color: cc.feito ? 'var(--color-on-primary)' : 'var(--texto-sobre-materia)' }}>
                      <Icon name={cc.feito ? 'check' : ICONE[cc.tipo] ?? 'circle'} size={22} />
                    </span>
                    <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
                      <strong style={{ fontSize: 15, color: 'var(--text-heading)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{cc.titulo}</strong>
                      <span className="text-muted" style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{cc.subtitulo}{cc.minutos ? ` · ${cc.minutos} min` : ''}</span>
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, fontWeight: 900, color: 'var(--color-success-text)' }}><GameIcon tipo="xp" size={16} decorativo />+{cc.xp}</span>
                  </Link>
                );
              })}
            </div>
          </motion.section>

          <motion.div variants={item}>
            <Link href="/praticar" className="card card-acao" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 }}>
              <span style={{ display: 'grid', placeItems: 'center', width: 44, height: 44, borderRadius: 14, background: 'var(--color-info-surface)', color: 'var(--blue-600)' }}><Icon name="target" size={22} /></span>
              <span style={{ flex: 1 }}><strong style={{ color: 'var(--text-heading)' }}>Praticar o que quiser</strong><br /><span className="text-muted" style={{ fontSize: 13, fontWeight: 600 }}>Só exercícios, de qualquer matéria, módulo ou habilidade. Não gasta energia.</span></span>
              <Icon name="chevron-right" />
            </Link>
          </motion.div>

          {semConteudo.length > 0 && (
            <motion.p variants={item} style={{ margin: 0, padding: '10px 14px', borderRadius: 12, background: 'var(--color-warning-surface)', color: 'var(--color-warning-text)', fontSize: 14, fontWeight: 600 }}>
              <Icon name="circle-alert" size={16} /> Pouco conteúdo pronto à frente em {semConteudo.map(([m, v]) => `${NOMES[m]} (${Math.max(0, v)} sem.)`).join(', ')}. Gere o próximo lote: <code>npm run content:gerar -- --modulo=…</code>
            </motion.p>
          )}

          <motion.div variants={item} style={{ display: 'flex', justifyContent: 'center' }}>
            {h.diaRuim
              ? <button className="btn btn-ghost" onClick={() => diaRuim(false)}><Icon name="sun" size={16} />Voltar ao plano completo</button>
              : <button className="btn btn-ghost" onClick={() => diaRuim(true)}><Icon name="cloud-rain" size={16} />Dia ruim? Fazer só 10 min</button>}
          </motion.div>

          <div className="so-celular" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>{painel}</div>
        </Stagger>
        <aside className="so-desktop" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>{painel}</aside>
      </main>
    </AppShell>
  );
}
