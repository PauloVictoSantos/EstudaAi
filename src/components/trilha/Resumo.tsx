'use client';
// Tela de fim de sessão (seção 5.11): XP somando, precisão, tempo, coroas ganhas; estrelas e confete no chefão.
import Link from 'next/link';
import { motion } from 'motion/react';
import { Icon } from '@/components/Icon';
import { Counter, spring } from '@/components/motion';
import { Confete } from './Celebracoes';
import type { Resultado } from './Player';

export function Coroas({ n, size = 14 }: { n: number; size?: number }) {
  return (
    <span style={{ display: 'inline-flex', gap: 1 }} aria-label={`${n} de 5 coroas`}>
      {Array.from({ length: 5 }, (_, i) => <Icon key={i} name="crown" size={size} fill={i < n ? 'var(--xp)' : 'none'} style={{ color: i < n ? 'var(--xp)' : 'var(--line)' }} />)}
    </span>
  );
}

export function Resumo({ r, cor, titulo, acoes }: { r: Resultado; cor: string; titulo: string; acoes: React.ReactNode }) {
  const estrelas = typeof r.estrelas === 'number' ? (r.estrelas as number) : null;
  const coroas = (r.coroas ?? {}) as Record<string, number>;
  const concluida = r.concluida !== false;
  const lic = r.coroasLicao as { antes: number; depois: number; subiu: boolean } | undefined;
  return (
    <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center', textAlign: 'center', paddingTop: 16 }}>
      {estrelas != null && estrelas > 0 && <Confete n={36} />}
      <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }}
        style={{ display: 'grid', placeItems: 'center', width: 88, height: 88, borderRadius: '50%', background: concluida ? cor : 'var(--line)', color: 'var(--texto-sobre-materia)' }}>
        <Icon name={estrelas != null ? 'swords' : concluida ? 'trophy' : 'rotate-ccw'} size={40} />
      </motion.span>
      <h2 style={{ margin: 0, fontSize: 28 }}>{titulo}</h2>
      {estrelas != null && (
        <div style={{ display: 'flex', gap: 6 }} aria-label={`${estrelas} de 3 estrelas`}>
          {[1, 2, 3].map(i => <motion.span key={i} initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ ...spring, delay: 0.3 + i * 0.2 }}><Icon name="star" size={44} fill={i <= estrelas ? 'var(--xp)' : 'none'} style={{ color: i <= estrelas ? 'var(--xp)' : 'var(--line)' }} /></motion.span>)}
        </div>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8, width: '100%', maxWidth: 480 }}>
        {[
          ['XP', <span key="xp" style={{ color: 'var(--xp-texto)' }}>+<Counter value={r.xp} /></span>],
          ['Precisão', `${Math.round((r.precisao ?? 0) * 100)}%`],
          ['Tempo', `${r.minutos ?? 1} min`],
        ].map(([k, v]) => (
          <div key={k as string} className="cartao" style={{ gap: 2, padding: 12, alignItems: 'center' }}>
            <span className="text-muted" style={{ fontSize: 12, fontWeight: 600 }}>{k}</span>
            <strong className="tnum" style={{ fontSize: 22 }}>{v}</strong>
          </div>
        ))}
      </div>
      {lic && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: 0.4 }} className="cartao"
          style={{ width: '100%', maxWidth: 480, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: 12 }}>
          <strong style={{ fontSize: 14 }}>{lic.subiu ? `Coroa ${lic.depois} de 5 nesta lição!` : 'Lição no nível máximo'}</strong>
          <Coroas n={lic.depois} size={18} />
        </motion.div>
      )}
      {Object.keys(coroas).length > 0 && (
        <div className="cartao" style={{ width: '100%', maxWidth: 480, gap: 6 }}>
          <strong style={{ fontSize: 14, textAlign: 'left' }}>Coroas por habilidade</strong>
          {Object.entries(coroas).map(([h, n]) => <div key={h} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 13 }}><code style={{ fontFamily: 'var(--font-mono)', overflow: 'hidden', textOverflow: 'ellipsis' }}>{h}</code><Coroas n={n} /></div>)}
          <span className="text-muted" style={{ fontSize: 12, textAlign: 'left' }}>As coroas sobem com acertos espaçados: amanhã, em ~3, ~8 e ~21 dias.</span>
        </div>
      )}
      {!concluida && <p style={{ margin: 0, maxWidth: 420 }}>Para concluir, acerte pelo menos {Math.round(Number(r.limiar ?? 0.7) * 100)}% (vale a primeira resposta de cada questão; as que voltaram na fila servem para fixar). Os erros já foram para a revisão. Bora de novo?</p>}
      {Array.isArray(r.reforco) && (r.reforco as string[]).length > 0 && <p style={{ margin: 0, maxWidth: 420 }}>Montei uma <Link href="/revisao">revisão de reforço</Link> com {(r.reforco as string[]).length} habilidade(s). Uma nova tentativa, com questões diferentes, libera amanhã.</p>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%', maxWidth: 480 }}>{acoes}</div>
    </div>
  );
}
