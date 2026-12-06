'use client';
// Nó de lição (biblioteca visual): botão circular com relevo (camada de baixo deslocada 4 px). Estados: completed
// (verde, check, coroa laranja com número), current (azul, anel de 3 segmentos com os feitos em verde e pulso),
// available (azul) e locked (cinza com cadeado: ao tocar treme e mostra "Conclua a lição anterior").
// Toque: a face desce 4 px e a sombra some; volta com spring.soft.
import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { C } from '@/lib/ui/tokens';
import { pulseRing, spring, useLoop, useMotionSafe } from '@/lib/ui/motion';
import { ProgressRing } from './ProgressRing';

export type LessonState = 'completed' | 'current' | 'available' | 'locked';

const FACE: Record<LessonState, { face: string; base: string; anel: string }> = {
  completed: { face: C.success, base: C.successDark, anel: C.success },
  current: { face: C.blue500, base: C.blue900, anel: C.line },
  available: { face: C.blue500, base: C.blue900, anel: C.line },
  locked: { face: C.line, base: C.surface2, anel: C.surface2 },
};

function Simbolo({ state, icone }: { state: LessonState; icone?: React.ReactNode }) {
  const p = { fill: 'none', stroke: C.white, strokeWidth: 5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  if (state === 'completed') return <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden><path d="M9 21l7 7 15-16" {...p} /></svg>;
  if (state === 'locked') return <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden><path d="M11 15v-4a6 6 0 0 1 12 0v4" {...p} stroke={C.locked} strokeWidth={3.5} /><rect x="8" y="15" width="18" height="13" rx="3" fill={C.locked} /></svg>;
  if (icone) return <span style={{ color: C.white, display: 'grid' }}>{icone}</span>;
  if (state === 'current') return <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden><path d="M12 8l14 9-14 9Z" fill={C.white} strokeLinejoin="round" /></svg>;
  return <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden><path d="M9 11h16M9 17h16M9 23h9" {...p} strokeWidth={3.5} /></svg>;
}

export function LessonNode({ state, etapas = 0, total = 3, coroas = 0, label, icone, size = 72, onPress }:
  { state: LessonState; etapas?: number; total?: number; coroas?: number; label: string; icone?: React.ReactNode; size?: number; onPress?: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const loop = useLoop(ref), { shake, reduzido } = useMotionSafe();
  const [aviso, setAviso] = useState(0);
  const f = FACE[state], bloqueada = state === 'locked';
  const anel = size + 24;
  const tocar = () => { if (bloqueada) setAviso(a => a + 1); else onPress?.(); };
  return (
    <div ref={ref} style={{ position: 'relative', width: anel, height: anel + 4, display: 'grid', placeItems: 'center' }} data-state={state}>
      {/* anel de etapas: verde nos feitos */}
      <div style={{ position: 'absolute', inset: 0, height: anel }}>
        <ProgressRing done={state === 'completed' ? total : state === 'current' ? etapas : 0} total={total} size={anel} stroke={5} cor={C.success} trilho={f.anel}
          title={state === 'completed' ? 'Lição concluída' : `${etapas} de ${total} etapas`} />
      </div>
      {state === 'current' && loop && (
        <motion.span aria-hidden variants={pulseRing} initial="rest" animate="pulse"
          style={{ position: 'absolute', left: 12, top: 12, width: size, height: size, borderRadius: '50%', border: `3px solid ${C.blue400}` }} />
      )}
      <motion.button type="button" aria-label={`${label}${bloqueada ? ' (bloqueada)' : state === 'completed' ? ' (concluída)' : ''}`} aria-disabled={bloqueada || undefined} onClick={tocar}
        key={`b${aviso}`} animate={aviso && shake ? { x: [0, -6, 6, -6, 6, 0] } : undefined} transition={{ duration: 0.4 }}
        className="tw:relative tw:cursor-pointer tw:rounded-full tw:border-0 tw:p-0 tw:bg-transparent"
        style={{ width: size, height: size + 4, position: 'absolute', left: 12, top: 12 }} whileTap="baixo" initial="cima">
        <span aria-hidden style={{ position: 'absolute', left: 0, top: 4, width: size, height: size, borderRadius: '50%', background: f.base }} />
        <motion.span aria-hidden variants={{ cima: { y: 0 }, baixo: { y: reduzido ? 0 : 4 } }} transition={spring.soft}
          style={{ position: 'absolute', left: 0, top: 0, width: size, height: size, borderRadius: '50%', background: f.face, display: 'grid', placeItems: 'center', overflow: 'hidden' }}>
          <span style={{ position: 'absolute', left: size * 0.18, top: size * 0.1, width: size * 0.36, height: size * 0.14, borderRadius: 99, background: C.white, opacity: bloqueada ? 0.08 : 0.3, transform: 'rotate(-25deg)' }} />
          <Simbolo state={state} icone={icone} />
        </motion.span>
        {state === 'completed' && coroas > 0 && (
          <span aria-label={`${coroas} coroas`} className="tw:absolute tw:grid tw:place-items-center tw:rounded-full tw:font-extrabold"
            style={{ right: -4, bottom: 0, width: 26, height: 26, fontSize: 13, background: C.orange500, color: C.night, border: `3px solid ${C.bg}` }}>{coroas}</span>
        )}
      </motion.button>
      <AnimatePresence>
        {aviso > 0 && bloqueada && (
          <motion.span key={aviso} role="status" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            onAnimationComplete={() => setTimeout(() => setAviso(0), 1600)}
            className="tw:absolute tw:whitespace-nowrap tw:rounded-xl tw:px-3 tw:py-1.5 tw:text-xs tw:font-semibold tw:bg-surface2 tw:text-ink"
            style={{ top: anel + 6, zIndex: 2 }}>Conclua a lição anterior</motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
