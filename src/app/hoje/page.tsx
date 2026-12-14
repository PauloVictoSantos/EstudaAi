'use client';
// Tela "Hoje" (seção 6.5.1): o botão principal é sempre "Estudar agora" (zero decisão).
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { AppShell, api, Chama } from '@/components/AppShell';
import { Icon } from '@/components/Icon';
import { item, Stagger } from '@/components/motion';
import { GotaCena } from '@/components/gota/GotaCena';
import { celebrar, type Novidades } from '@/components/trilha/Celebracoes';
import { CongelamentoCartao, type EstadoChama } from '@/components/Ofensiva';
import { CartaoLiga, type ResumoLiga } from '@/components/Liga';
import { MATERIA_IDS, MATERIAS, type Materia } from '@/lib/trilha/materias';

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

export default function HojePage() {
  const [h, setH] = useState<Hoje | null>(null), [erro, setErro] = useState('');
  const carregar = useCallback(() => api<Hoje>('/api/hoje').then(d => { setH(d); celebrar(d.jogo.novidades); }).catch(e => setErro(e.message)), []);
  useEffect(() => { carregar(); }, [carregar]);
  const diaRuim = async (v: boolean) => { await api('/api/hoje', { method: 'POST', json: { diaRuim: v } }); carregar(); };

  if (!h) return <AppShell><main className="page" style={{ maxWidth: 720 }}>{erro ? <p role="alert">{erro}</p> : <p className="text-muted">Montando seu plano…</p>}</main></AppShell>;
  const { plano, jogo } = h, prox = plano.proximo;
  const metaPct = Math.min(100, (jogo.meta.xp / jogo.meta.alvo) * 100);
  const semConteudo = Object.entries(h.folgaConteudo).filter(([, v]) => v < 2);

  const painel = (
    <>
      <section className="cartao">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><h5>Ofensiva</h5><span style={{ display: 'flex', gap: 6, alignItems: 'center', fontWeight: 800 }}><Chama seq={jogo.seq} estado={jogo.chama.estado} marco={jogo.chama.marco} size={22} />{jogo.seq} {jogo.seq === 1 ? 'dia' : 'dias'}</span></div>
        <span className="text-muted" style={{ fontSize: 13 }}>{jogo.chama.estado === 'garantida' ? 'Garantida hoje. ' : jogo.chama.estado === 'em_risco' ? 'Conclua uma lição para garantir hoje. ' : 'Conclua uma lição para acender. '}{jogo.chama.proximoMarco ? `Próximo marco: ${jogo.chama.proximoMarco} dias.` : ''}</span>
        {jogo.aviso && <p role="status" style={{ margin: 0, padding: '8px 12px', borderRadius: 10, background: 'var(--warn-100)', color: 'var(--warn)', fontSize: 13, display: 'flex', gap: 6, alignItems: 'center' }}><Icon name="flame" size={14} />{jogo.aviso}</p>}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, textAlign: 'center', fontSize: 12 }}>
          {jogo.semana.map((d, i) => (
            <div key={d.dia} style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'center' }}>
              <span className="text-muted">{'STQQSSD'[i]}</span>
              <span title={d.tipo === 'folga' ? 'Folga programada' : d.tipo === 'protegido' ? 'Congelamento usado' : d.conta ? 'Estudou' : ''}
                style={{ display: 'grid', placeItems: 'center', width: 30, height: 30, borderRadius: '50%', background: d.conta ? '#F97316' : d.tipo === 'protegido' ? 'var(--ice-100)' : 'var(--color-bg)', color: d.conta ? '#fff' : d.tipo === 'protegido' ? 'var(--ice)' : 'var(--color-muted)', boxShadow: d.hoje ? '0 0 0 2px var(--color-text)' : 'none' }}>
                <Icon name={d.conta ? 'check' : d.tipo === 'protegido' ? 'snowflake' : d.tipo === 'folga' ? 'coffee' : 'circle'} size={14} style={{ opacity: d.conta || d.tipo !== 'normal' ? 1 : 0.3 }} />
              </span>
            </div>
          ))}
        </div>
        <CongelamentoCartao dias={jogo.congelamento.dias} max={jogo.congelamento.max} usadoEm={jogo.congelamento.usadoEm} />
      </section>
      <section className="cartao">
        <h5>Missões</h5>
        {jogo.missoes.map(m => (
          <div key={m.id + m.semanal} style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 14 }}>
            <span style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
              <span style={{ display: 'flex', gap: 6, alignItems: 'center' }}>{m.feita ? <Icon name="circle-check" size={16} style={{ color: 'var(--ok-forte)' }} /> : <Icon name={m.semanal ? 'calendar' : 'target'} size={16} className="text-muted" />}<span style={{ textDecoration: m.feita ? 'line-through' : 'none' }}>{m.titulo}</span>{m.semanal && <span className="pilula" style={{ background: 'var(--color-bg)', fontSize: 11, padding: '2px 8px' }}>semana</span>}</span>
              <span className="tnum text-muted">{m.progresso}/{m.alvo}</span>
            </span>
            <div className="bar" style={{ height: 6 }}><div style={{ width: `${(m.progresso / m.alvo) * 100}%`, background: m.feita ? 'var(--ok-forte)' : 'var(--xp)' }} /></div>
          </div>
        ))}
      </section>
      <CartaoLiga liga={jogo.liga} />
    </>
  );

  return (
    <AppShell>
      <main className="page grade-hoje" style={{ maxWidth: 1100, width: '100%' }}>
        <Stagger style={{ display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 }}>
          <motion.div variants={item}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
              <h1 style={{ margin: '4px 0', fontSize: 'clamp(28px, 4vw, 32px)' }}>{h.saudacao}{h.nome ? `, ${h.nome}` : ''}!</h1>
              <GotaCena tamanho={68} lado="esquerda" eventos={[{ tipo: 'SESSAO_INICIO', diasFora: h.ausente }, ...(jogo.chama.estado === 'garantida' && h.ausente < 3 ? [{ tipo: 'OFENSIVA_ACESA' as const }] : [])]} />
            </div>
            {h.ausente > 0 && <p style={{ margin: '4px 0 0', padding: '10px 14px', borderRadius: 12, background: 'var(--ice-100)' }}>Que bom te ver de volta! 👋 Foram {h.ausente} dias. Sem pressa: hoje o plano é mais leve e a revisão acumulada está espalhada pelos próximos dias.</p>}
          </motion.div>
          <motion.div variants={item} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}><strong>Meta de hoje {jogo.meta.cumprida && '✓'}</strong><span className="tnum text-muted">{jogo.meta.xp}/{jogo.meta.alvo} XP</span></span>
            <div className="bar" style={{ height: 12 }}><motion.div initial={{ width: 0 }} animate={{ width: `${metaPct}%` }} transition={{ duration: 0.8 }} style={{ background: jogo.meta.cumprida ? 'var(--ok-forte)' : 'var(--xp)' }} /></div>
          </motion.div>

          <motion.div variants={item}>
            {plano.folga ? (
              <div className="cartao" style={{ alignItems: 'flex-start' }}><strong style={{ fontSize: 18 }}><Icon name="coffee" /> Hoje é sua folga programada</strong><span className="text-muted">Descansar faz parte. Se quiser estudar, o XP conta (a sequência não muda).</span>
                {prox && <Link className="btn btn-secondary" href={prox.href}>Estudar mesmo assim</Link>}</div>
            ) : prox ? (
              <Link href={prox.href} className="btn-principal" style={{ ['--cor' as string]: prox.materia ? COR[prox.materia] : 'var(--color-accent)', minHeight: 72, flexDirection: 'column', gap: 6, alignItems: 'flex-start', paddingBlock: 12 }}>
                <span style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 18 }}><Icon name="play" size={22} fill="currentColor" />ESTUDAR AGORA</span>
                <span style={{ fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: 14, opacity: 0.92, letterSpacing: 0 }}>{prox.titulo} · {prox.subtitulo} · {prox.minutos} min</span>
              </Link>
            ) : plano.concluido ? (
              <div className="cartao" style={{ background: 'var(--ok-100)', borderColor: 'transparent' }}><strong style={{ fontSize: 18, color: 'var(--ok-forte)' }}>Plano de hoje concluído! 🎉</strong><span>Se quiser mais, treine um ponto fraco no <Link href="/progresso">Progresso</Link> ou converse em inglês.</span></div>
            ) : (
              <div className="cartao"><strong>Nada no plano agora.</strong><span className="text-muted">Rode <code>npm run content:sync</code> para carregar as lições.</span></div>
            )}
          </motion.div>

          <motion.section variants={item} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}><h5 style={{ margin: 0 }}>Plano de hoje</h5><span className="text-muted" style={{ fontSize: 13 }}>~{plano.minutos} min{h.diaRuim ? ' · modo dia ruim' : ''}</span></div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 8 }}>
              {plano.cartoes.map(cc => {
                const proximo = prox?.id === cc.id;
                return (
                  <Link key={cc.id} href={cc.href} className="cartao" aria-label={`${cc.titulo}${cc.feito ? ' (feito)' : ''}`}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, textDecoration: 'none', color: 'inherit', borderColor: proximo ? (cc.materia ? COR[cc.materia] : 'var(--color-accent)') : undefined, borderWidth: proximo ? 2 : 1, opacity: cc.feito ? 0.7 : 1 }}>
                    <span style={{ display: 'grid', placeItems: 'center', width: 40, height: 40, borderRadius: 12, flex: 'none', background: cc.feito ? 'var(--ok-forte)' : cc.materia ? COR[cc.materia] : 'var(--color-text)', color: cc.feito ? '#fff' : 'var(--texto-sobre-materia)' }}>
                      <Icon name={cc.feito ? 'check' : ICONE[cc.tipo] ?? 'circle'} size={20} />
                    </span>
                    <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
                      <strong style={{ fontSize: 15, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{cc.titulo}</strong>
                      <span className="text-muted" style={{ fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{cc.subtitulo}{cc.minutos ? ` · ${cc.minutos} min` : ''}</span>
                    </span>
                    <span className="pilula" style={{ color: 'var(--xp-texto)' }}>+{cc.xp} XP</span>
                  </Link>
                );
              })}
            </div>
          </motion.section>

          <motion.div variants={item}>
            <Link href="/praticar" className="cartao" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, textDecoration: 'none', color: 'inherit' }}>
              <span style={{ display: 'grid', placeItems: 'center', width: 40, height: 40, borderRadius: 12, background: 'var(--color-text)', color: 'var(--color-bg)' }}><Icon name="target" size={20} /></span>
              <span style={{ flex: 1 }}><strong>Praticar o que quiser</strong><br /><span className="text-muted" style={{ fontSize: 13 }}>Só exercícios, de qualquer matéria, módulo ou habilidade</span></span>
              <Icon name="chevron-right" />
            </Link>
          </motion.div>

          {semConteudo.length > 0 && (
            <motion.p variants={item} style={{ margin: 0, padding: '10px 14px', borderRadius: 12, background: 'var(--warn-100)', color: 'var(--warn)', fontSize: 14 }}>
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
