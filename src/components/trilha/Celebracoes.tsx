'use client';
import { Diamond } from '@/components/art/Diamond';
// Feedback de jogo global (seção 5.11): toasts de conquista e missão, modal de subida de nível (confete só aqui e no chefão).
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Icon } from '@/components/Icon';
import { atualizarStatus } from '@/components/AppShell';
import { Dialog, spring } from '@/components/motion';
import { ChamaOfensiva, movimentoReduzido } from '@/components/Ofensiva';
import { EmblemaLiga } from '@/components/emblemas/EmblemaLiga';
import { BadgeConquista } from '@/components/emblemas/BadgeConquista';
import { visualConquista } from '@/components/emblemas/config';

export interface Novidades {
  xp: number; cristais: number; subiuNivel: number | null; marco: number | null; recuperada: boolean;
  liga?: { de: number; para: number; nome: string; subiu: boolean } | null;
  modulo?: { id: string; titulo: string; diamantes: number } | null;
  conquistas: { id: string; nome: string; icone: string; cristais: number }[];
  missoes: { id: string; titulo: string; xp: number; cristais: number }[];
}

/** Chame depois de qualquer resposta do servidor que traga `novidades`. */
export function celebrar(n?: Novidades | null) {
  if (!n) return;
  window.dispatchEvent(new CustomEvent('estudaai:novidades', { detail: n }));
}

// som + vibração ficam em src/lib/feedback.ts (feedback.trigger); som() continua exportado daqui por compatibilidade
import { feedback, som } from '@/lib/feedback';
export { som };

export function Confete({ n = 28 }: { n?: number }) {
  return (
    <div aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible' }}>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2, r = 110 + (i % 4) * 35;
        return (
          <motion.span key={i} initial={{ x: 0, y: 0, scale: 0.4, opacity: 1, rotate: 0 }} animate={{ x: Math.cos(a) * r, y: Math.sin(a) * r + 40, scale: 1, opacity: 0, rotate: 270 }} transition={{ duration: 1.5, delay: (i % 5) * 0.04, ease: 'easeOut' }}
            style={{ position: 'absolute', left: '50%', top: 60, width: 9, height: 9, borderRadius: i % 3 ? 2 : 9, background: ['var(--mat)', 'var(--por)', 'var(--prog)', 'var(--ing)', 'var(--xp)'][i % 5] }} />
        );
      })}
    </div>
  );
}

/** Telas curtas e puláveis, uma de cada vez, do evento maior para o menor (celebração proporcional). */
type Tela = { tipo: 'modulo'; titulo: string; diamantes: number } | { tipo: 'nivel'; nivel: number } | { tipo: 'liga'; de: number; para: number; nome: string; subiu: boolean } | { tipo: 'marco'; dias: number }
  | { tipo: 'conquista'; id: string; nome: string; cristais: number };

/** Troca de emblema na mudança de liga: o antigo encolhe e some, o novo entra girando. Sem movimento: só o novo. */
function TrocaEmblema({ de, para }: { de: number; para: number }) {
  const [fase, setFase] = useState<'antigo' | 'novo'>(movimentoReduzido() || de === para ? 'novo' : 'antigo');
  useEffect(() => { if (fase === 'antigo') { const t = setTimeout(() => setFase('novo'), 700); return () => clearTimeout(t); } }, [fase]);
  if (movimentoReduzido()) return <EmblemaLiga divisao={para} tamanho={96} />;
  return (
    <span style={{ display: 'grid', placeItems: 'center', minHeight: 96 }}>
      <AnimatePresence mode="wait">
        {fase === 'antigo'
          ? <motion.span key="a" initial={{ scale: 1, opacity: 1 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.3, opacity: 0, rotate: 20 }} transition={{ duration: 0.3 }}><EmblemaLiga divisao={de} tamanho={96} /></motion.span>
          : <motion.span key="n" initial={{ scale: 0.3, rotate: -20, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }}><EmblemaLiga divisao={para} tamanho={96} /></motion.span>}
      </AnimatePresence>
    </span>
  );
}

function ConteudoTela({ t }: { t: Tela }) {
  const pop = { initial: { scale: 0 }, animate: { scale: 1 }, transition: { type: 'spring' as const, stiffness: 300, damping: 12 } };
  if (t.tipo === 'modulo') return (<>
    <Confete n={40} />
    <motion.span {...pop} style={{ display: 'grid', placeItems: 'center', width: 96, height: 96, borderRadius: '50%', background: 'var(--xp)', color: '#1b1918' }}><Icon name="trophy" size={48} /></motion.span>
    <h3 id="tela-titulo" style={{ margin: 0 }}>Módulo concluído!</h3>
    <p style={{ margin: 0 }}>{t.titulo}</p>
    <strong style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 22, color: 'var(--cristal)' }}><Diamond size={28} title="" />+{t.diamantes} diamantes</strong>
  </>);
  if (t.tipo === 'nivel') return (<>
    <Confete />
    <motion.span {...pop} style={{ display: 'grid', placeItems: 'center', width: 88, height: 88, borderRadius: '50%', background: 'var(--xp)', color: '#1b1918', font: '700 38px/1 var(--font-heading)' }}>{t.nivel}</motion.span>
    <h3 id="tela-titulo" style={{ margin: 0 }}>Nível {t.nivel}!</h3>
    <p className="text-muted" style={{ margin: 0 }}>Cada lição te trouxe até aqui.</p>
  </>);
  if (t.tipo === 'liga') return (<>
    {t.subiu && <Confete n={24} />}
    <TrocaEmblema de={t.de} para={t.para} />
    <h3 id="tela-titulo" style={{ margin: 0 }}>{t.subiu ? `Subiu para a liga ${t.nome}!` : `Nova semana na liga ${t.nome}`}</h3>
    <p className="text-muted" style={{ margin: 0 }}>{t.subiu ? 'Sua constância na semana passada fez a diferença.' : 'Semana nova, chance nova: cada lição conta.'}</p>
  </>);
  if (t.tipo === 'conquista') return (<>
    <BadgeConquista {...visualConquista(t.id)} tamanho={128} titulo={t.nome} celebrar />
    <h3 id="tela-titulo" style={{ margin: 0 }}>Conquista: {t.nome}</h3>
    {t.cristais > 0 && <strong style={{ display: 'flex', gap: 6, alignItems: 'center', color: 'var(--cristal)' }}><Diamond size={22} title="" />+{t.cristais} cristais</strong>}
  </>);
  return (<>
    <Confete n={30} />
    <motion.span {...pop}><ChamaOfensiva seq={t.dias} estado="garantida" marco={t.dias} size={72} /></motion.span>
    <h3 id="tela-titulo" style={{ margin: 0 }}>{t.dias} dias de ofensiva!</h3>
    <p className="text-muted" style={{ margin: 0 }}>Constância vale mais que intensidade.</p>
  </>);
}

export function Celebracoes() {
  const [toasts, setToasts] = useState<{ id: number; icone: string; titulo: string; sub: string; cor: string }[]>([]);
  const [telas, setTelas] = useState<Tela[]>([]);
  const tela = telas[0] ?? null;
  const proxima = () => setTelas(t => t.slice(1));
  // a tela some sozinha em ~2 s (com movimento reduzido fica até o aluno tocar em Continuar)
  useEffect(() => { if (!tela || movimentoReduzido()) return; const t = setTimeout(proxima, tela.tipo === 'modulo' ? 3200 : 2200); return () => clearTimeout(t); }, [tela]);
  useEffect(() => {
    let seq = 0;
    const f = (e: Event) => {
      const n = (e as CustomEvent<Novidades>).detail;
      const novos = [
        ...n.missoes.map(m => ({ id: ++seq, icone: 'target', titulo: `Missão cumprida: ${m.titulo}`, sub: `+${m.xp} XP · +${m.cristais} cristais`, cor: 'var(--ok-forte)' })),
        ...(n.recuperada ? [{ id: ++seq, icone: 'rotate-cw', titulo: 'Sequência recuperada', sub: '3 dias de meta cumprida trouxeram sua sequência de volta.', cor: 'var(--ing)' }] : []),
      ];
      if (novos.length) {
        setToasts(t => [...t, ...novos]);
        novos.forEach(x => setTimeout(() => setToasts(t => t.filter(y => y.id !== x.id)), 4200));
      }
      const novas: Tela[] = [
        ...(n.modulo ? [{ tipo: 'modulo' as const, titulo: n.modulo.titulo, diamantes: n.modulo.diamantes }] : []),
        ...(n.subiuNivel ? [{ tipo: 'nivel' as const, nivel: n.subiuNivel }] : []),
        ...(n.liga ? [{ tipo: 'liga' as const, ...n.liga }] : []),
        ...(n.marco ? [{ tipo: 'marco' as const, dias: n.marco }] : []),
        ...n.conquistas.map(c => ({ tipo: 'conquista' as const, id: c.id, nome: c.nome, cristais: c.cristais })),
      ];
      if (novas.length) setTelas(t => [...t, ...novas]);
      // um som por lote, do mais importante para o menos (feedback.trigger: som + vibração + ganchos)
      if (n.liga) feedback.trigger(n.liga.subiu ? 'liga-sobe' : 'liga-desce');
      else if (n.conquistas.length) feedback.trigger('conquista');
      else if (novas.length) feedback.trigger('conclusao');
      else if (n.missoes.length) feedback.trigger('bau');
      if (n.xp || n.cristais || n.subiuNivel) atualizarStatus();
    };
    addEventListener('estudaai:novidades', f);
    return () => removeEventListener('estudaai:novidades', f);
  }, []);
  return (
    <>
      <div aria-live="polite" style={{ position: 'fixed', top: 12, left: '50%', transform: 'translateX(-50%)', zIndex: 60, display: 'flex', flexDirection: 'column', gap: 8, width: 'min(420px, calc(100% - 32px))', pointerEvents: 'none' }}>
        <AnimatePresence>
          {toasts.map(t => (
            <motion.div key={t.id} layout initial={{ opacity: 0, y: -16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10 }} transition={spring}
              style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '12px 14px', borderRadius: 16, background: 'var(--color-surface)', boxShadow: 'var(--shadow-lg)', border: '1px solid var(--line)' }}>
              <span style={{ display: 'grid', placeItems: 'center', width: 40, height: 40, borderRadius: 12, background: t.cor, color: '#fff', flex: 'none' }}><Icon name={t.icone} size={20} /></span>
              <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}><strong style={{ fontSize: 14 }}>{t.titulo}</strong>{t.sub && <span className="text-muted" style={{ fontSize: 12 }}>{t.sub}</span>}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <Dialog open={tela != null} onClose={proxima} labelledBy="tela-titulo" width={380}>
        <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center', textAlign: 'center' }}>
          {tela && <ConteudoTela key={JSON.stringify(tela)} t={tela} />}
          <button className="btn-principal" onClick={proxima} autoFocus>{telas.length > 1 ? 'Próximo' : 'Continuar'}</button>
        </div>
      </Dialog>
    </>
  );
}
