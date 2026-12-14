'use client';
import { Diamond } from '@/components/art/Diamond';
// Tela de fim de sessão (seção 5.11): XP somando, precisão, tempo, coroas ganhas; estrelas e confete no chefão.
// Lição: detalhamento do XP por etapa (economia.ts), cristais e a barra de nível.
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Icon } from '@/components/Icon';
import { useStatus } from '@/components/AppShell';
import { GameIcon, type TipoGameIcon } from '@/components/jogo/GameIcon';
import { GotaCena } from '@/components/gota/GotaCena';
import type { InfoNivel, ResumoEconomia } from '@/lib/gamificacao/economia';
import { STEPS_PER_LESSON } from '@/lib/trilha/coroas';
import { Counter, spring } from '@/components/motion';
import { Confete } from './Celebracoes';
import { movimentoReduzido } from '@/components/Ofensiva';
import type { Resultado } from './Player';

export function Coroas({ n, size = 14 }: { n: number; size?: number }) {
  return (
    <span style={{ display: 'inline-flex', gap: 1 }} aria-label={`${n} de 5 coroas`}>
      {Array.from({ length: 5 }, (_, i) => <Icon key={i} name="crown" size={size} fill={i < n ? 'var(--yellow-500)' : 'none'} style={{ color: i < n ? 'var(--yellow-600)' : 'var(--border-strong)' }} />)}
    </span>
  );
}

type Economia = ResumoEconomia & { xpGanho?: number; limiteDiario?: boolean };

/** Detalhamento do XP da lição (degrau do nível, descontos) e os diamantes (cristais) ganhos. */
function CartaoEconomia({ e, estimado, modulo }: { e: Economia; estimado: boolean; modulo?: { titulo: string; diamantes: number } | null }) {
  const linhas: [string, number][] = [
    [`XP da lição (nível ${e.nivelInicio})`, e.base],
    [`Desconto por erros (${e.erros})`, e.descErros],
    [`Desconto por ajuda (${e.ajudas} ${e.ajudas === 1 ? 'dica' : 'dicas'})`, e.descAjuda],
    [e.vezesAntes > 0 ? `Lição refeita (${e.vezesAntes + 1}ª vez)` : 'Lição refeita', e.descRepeticao],
  ];
  const sinal = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0');
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: 0.2 }} className="card" style={{ width: '100%', maxWidth: 480, gap: 6, textAlign: 'left' }}>
      <strong style={{ fontSize: 14 }}>Como você ganhou XP{estimado ? ' (estimativa offline)' : ''}</strong>
      {linhas.filter(([, v], i) => i === 0 || v !== 0).map(([k, v], i) => (
        <div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 14 }}>
          <span className="text-muted">{k}</span>
          <span className="tnum" style={{ fontWeight: 700, color: i > 0 && v < 0 ? 'var(--erro)' : undefined }}>{i === 0 ? v : sinal(v)}</span>
        </div>
      ))}
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 13 }} className="text-muted">
        <span>Por etapa</span><span className="tnum">{e.etapas.map(x => x.xp).join(' + ')}</span>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 15, borderTop: '1px solid var(--line)', paddingTop: 6 }}>
        <strong>Total de XP</strong><strong className="tnum" style={{ color: 'var(--color-success-text)' }}>+{e.limiteDiario && e.xpGanho != null ? e.xpGanho : e.xp}</strong>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 15 }}>
        <strong>Diamantes{e.vezesAntes > 0 ? ' (lição refeita)' : ''}</strong><strong className="tnum" style={{ display: 'flex', gap: 4, alignItems: 'center', color: 'var(--cristal)' }}><Diamond size={22} title="" />+{e.diamantes}</strong>
      </div>
      {modulo && (
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 15 }}>
          <strong>Módulo concluído!</strong><strong className="tnum" style={{ display: 'flex', gap: 4, alignItems: 'center', color: 'var(--cristal)' }}><Diamond size={22} title="" />+{modulo.diamantes}</strong>
        </div>
      )}
      {e.limiteDiario && <span className="text-muted" style={{ fontSize: 12 }}>Você passou de 3× a meta de hoje: o XP vale metade até amanhã.</span>}
      {e.dica && <span style={{ fontSize: 13, display: 'flex', gap: 6, alignItems: 'center' }}><Icon name="lightbulb" size={14} style={{ color: 'var(--xp)' }} />{e.dica}</span>}
    </motion.div>
  );
}

/** Fim de lição: cristais voando para a barra de status (só o número final com movimento reduzido). */
function CristaisVoando({ n }: { n: number }) {
  const [mostrar, setMostrar] = useState(false);
  useEffect(() => { setMostrar(!movimentoReduzido()); }, []);
  if (!mostrar || n <= 0) return null;
  return (
    <div aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible' }}>
      {Array.from({ length: Math.min(8, Math.max(3, n)) }, (_, i) => (
        <motion.span key={i} initial={{ x: 0, y: 40, opacity: 0, scale: 0.6 }} animate={{ x: [0, (i - 3.5) * 22, 120], y: [40, -30, -260], opacity: [0, 1, 0], scale: [0.6, 1.1, 0.5] }}
          transition={{ duration: 1.2, delay: 0.5 + i * 0.07, ease: 'easeInOut' }} style={{ position: 'absolute', left: '50%', top: 40, color: 'var(--cristal)' }}>
          <Diamond size={24} title="" />
        </motion.span>
      ))}
    </div>
  );
}

/** Barra do nível: enche do valor de antes até o de agora; ao subir de nível, completa, comemora e recomeça. */
function BarraNivel({ antes, depois }: { antes: InfoNivel; depois: InfoNivel }) {
  const subiu = depois.nivel > antes.nivel;
  const [fase, setFase] = useState<{ nivel: number; pct: number; festa: boolean }>({ nivel: antes.nivel, pct: antes.pct, festa: false });
  useEffect(() => {
    const reduzido = movimentoReduzido();
    if (reduzido || !subiu) { const t = setTimeout(() => setFase({ nivel: depois.nivel, pct: depois.pct, festa: subiu }), reduzido ? 0 : 300); return () => clearTimeout(t); }
    const ts = [
      setTimeout(() => setFase({ nivel: antes.nivel, pct: 1, festa: false }), 300),
      setTimeout(() => setFase({ nivel: depois.nivel, pct: 0, festa: true }), 1100),
      setTimeout(() => setFase({ nivel: depois.nivel, pct: depois.pct, festa: true }), 1250),
    ];
    return () => ts.forEach(clearTimeout);
  }, [antes.nivel, antes.pct, depois.nivel, depois.pct, subiu]);
  const pronto = fase.nivel === depois.nivel;
  return (
    <div className="card" style={{ width: '100%', maxWidth: 480, gap: 6, position: 'relative', overflow: 'hidden' }}>
      {fase.festa && <Confete n={24} />}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: 14 }}>
        <motion.strong key={fase.nivel} initial={{ scale: fase.festa ? 1.6 : 1 }} animate={{ scale: 1 }} transition={spring} style={{ color: fase.festa ? 'var(--color-success-text)' : 'var(--text-heading)' }}>
          {fase.festa ? `Subiu para o nível ${fase.nivel}!` : `Nível ${fase.nivel}`}
        </motion.strong>
        <span className="text-muted tnum" style={{ fontSize: 12 }}>{pronto ? `${depois.noNivel} / ${depois.doNivel} XP · faltam ${depois.falta}` : ''}</span>
      </div>
      <div role="progressbar" aria-label={`Nível ${depois.nivel}`} aria-valuemin={0} aria-valuemax={depois.doNivel} aria-valuenow={depois.noNivel}
        style={{ height: 12, borderRadius: 99, background: 'var(--border-default)', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${Math.round(fase.pct * 1000) / 10}%`, borderRadius: 99, background: 'var(--color-primary)', transition: fase.pct === 0 ? 'none' : 'width .7s cubic-bezier(.2,.8,.2,1)', boxShadow: fase.festa ? '0 0 12px var(--color-primary)' : undefined }} />
      </div>
    </div>
  );
}

/** Bloco colorido do DS (Tela de resultado): faixa com o rótulo e o valor num miolo branco. */
function Bloco({ rotulo, valor, tom, icone }: { rotulo: string; valor: string; tom: 'verde' | 'azul' | 'amarelo'; icone?: TipoGameIcon }) {
  const c = { verde: ['var(--green-500)', 'var(--green-900)', 'var(--green-800)'], azul: ['var(--blue-500)', 'var(--blue-900)', 'var(--blue-800)'], amarelo: ['var(--yellow-500)', 'var(--yellow-900)', 'var(--yellow-800)'] }[tom];
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={spring}
      style={{ borderRadius: 16, border: `2px solid ${c[0]}`, background: c[0], overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <span style={{ padding: '6px 0', textAlign: 'center', fontSize: 12, fontWeight: 900, letterSpacing: '0.06em', textTransform: 'uppercase', color: c[1] }}>{rotulo}</span>
      <span className="tnum" style={{ margin: '0 2px 2px', padding: '12px 4px', borderRadius: 12, background: 'var(--surface-card)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: 20, fontWeight: 900, color: c[2] }}>
        {icone && <GameIcon tipo={icone} size={22} decorativo />}{valor}
      </span>
    </motion.div>
  );
}

export function Resumo({ r, titulo, acoes, subtitulo }: { r: Resultado; cor?: string; titulo: string; acoes: React.ReactNode; subtitulo?: string }) {
  const estrelas = typeof r.estrelas === 'number' ? (r.estrelas as number) : null;
  const coroas = (r.coroas ?? {}) as Record<string, number>;
  const concluida = r.concluida !== false;
  const economia = r.economia as Economia | undefined;
  const nivel = r.nivel as { antes: InfoNivel; depois: InfoNivel } | undefined;
  const seq = useStatus()?.seq;
  const medalha = r.novidades?.conquistas?.[0];
  return (
    <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'center', textAlign: 'center', paddingTop: 12 }}>
      {estrelas != null && estrelas > 0 && <Confete n={36} />}
      {/* DS: a Gota grande comemora (ou incentiva quando ainda não deu) */}
      <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
        <GotaCena tamanho={140} lado="esquerda" eventos={[concluida
          ? { tipo: 'AULA_FIM', melhorFato: (r.precisao ?? 0) >= 0.9 ? 'Mandou muito bem!' : `${r.acertos} acertos nesta aula!` }
          : { tipo: 'RESPOSTA', certa: false, combo: 0, errosSeguidos: 2 }]} />
        <h1 style={{ margin: '8px 0 0', fontSize: 30, lineHeight: '38px', fontWeight: 900, letterSpacing: '-0.015em', color: 'var(--text-heading)' }}>{titulo}</h1>
        {subtitulo && <p style={{ margin: 0, fontSize: 16, lineHeight: '24px', fontWeight: 600, color: 'var(--text-secondary)' }}>{subtitulo}</p>}
      </motion.div>
      {estrelas != null && (
        <div style={{ display: 'flex', gap: 6 }} aria-label={`${estrelas} de 3 estrelas`}>
          {[1, 2, 3].map(i => <motion.span key={i} initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ ...spring, delay: 0.3 + i * 0.2 }}><Icon name="star" size={44} fill={i <= estrelas ? 'var(--yellow-500)' : 'none'} style={{ color: i <= estrelas ? 'var(--yellow-600)' : 'var(--border-strong)' }} /></motion.span>)}
        </div>
      )}
      <div style={{ width: '100%', maxWidth: 480, display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10 }}>
        <Bloco rotulo="XP" valor={`+${Math.round(r.xp)}`} tom="verde" icone="xp" />
        <Bloco rotulo="Precisão" valor={`${Math.round((r.precisao ?? 0) * 100)}%`} tom="azul" />
        {seq != null ? <Bloco rotulo="Sequência" valor={String(seq)} tom="amarelo" icone="flame" /> : <Bloco rotulo="Tempo" valor={`${r.minutos ?? 1} min`} tom="amarelo" />}
      </div>
      {medalha && (
        <div style={{ width: '100%', maxWidth: 480, padding: 16, borderRadius: 20, background: 'var(--purple-50)', display: 'flex', gap: 14, alignItems: 'center', textAlign: 'left' }}>
          <span style={{ width: 60, height: 60, flexShrink: 0, display: 'grid', placeItems: 'center' }}><GameIcon tipo="medal" estado="ativo" size={44} decorativo /></span>
          <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span style={{ fontSize: 12, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--purple-800)' }}>Nova medalha</span>
            <span style={{ fontSize: 18, fontWeight: 900, color: 'var(--purple-900)' }}>{medalha.nome}</span>
            {medalha.cristais > 0 && <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--purple-800)' }}>+{medalha.cristais} diamantes</span>}
          </span>
        </div>
      )}
      {economia && <CristaisVoando n={economia.diamantes + ((r.modulo as { diamantes?: number } | undefined)?.diamantes ?? 0)} />}
      {economia && <CartaoEconomia e={economia} estimado={!!r.estimado} modulo={r.modulo as { titulo: string; diamantes: number } | undefined} />}
      {nivel && <BarraNivel antes={nivel.antes} depois={nivel.depois} />}
      {typeof r.erroSalvar === 'string' && <p role="alert" style={{ margin: 0, color: 'var(--color-error-text)', fontSize: 13, fontWeight: 700 }}>Não consegui salvar o resultado agora ({r.erroSalvar}). As respostas já foram salvas; tente abrir a trilha de novo.</p>}
      {Object.keys(coroas).length > 0 && (
        <div className="card" style={{ width: '100%', maxWidth: 480, gap: 6 }}>
          <strong style={{ fontSize: 14, textAlign: 'left' }}>Coroas por habilidade</strong>
          {Object.entries(coroas).map(([h, n]) => <div key={h} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 13 }}><code style={{ fontFamily: 'var(--font-mono)', overflow: 'hidden', textOverflow: 'ellipsis' }}>{h}</code><Coroas n={n} /></div>)}
          <span className="text-muted" style={{ fontSize: 12, textAlign: 'left' }}>As coroas sobem com acertos espaçados: amanhã, em ~3, ~8 e ~21 dias.</span>
        </div>
      )}
      {!concluida && <p style={{ margin: 0, maxWidth: 420 }}>Para concluir, acerte pelo menos {Math.round(Number(r.limiar ?? 0.7) * 100)}% (vale a primeira resposta de cada questão; as que voltaram na fila servem para fixar). Os erros já foram para a revisão. Bora de novo?</p>}
      {Array.isArray(r.reforco) && (r.reforco as string[]).length > 0 && <p style={{ margin: 0, maxWidth: 420 }}>Montei uma <Link href="/revisao">revisão de reforço</Link> com {(r.reforco as string[]).length} habilidade(s). Uma nova tentativa, com questões diferentes, libera amanhã.</p>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%', maxWidth: 480, marginTop: 8 }}>{acoes}</div>
    </div>
  );
}
