'use client';
// Confete leve (motion.div, máx. 40 partículas) e overlay de subida de nível (pulável: toque, Esc ou botão), com o
// número crescendo em spring.bounce. Com movimento reduzido não há confete: só o número e o texto.
import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { C } from '@/lib/ui/tokens';
import { spring, useMotionSafe } from '@/lib/ui/motion';
import { feedback } from '@/lib/feedback';

const CORES = [C.blue400, C.blue200, C.orange400, C.orange300, C.white];

export function ConfettiBurst({ n = 32, play = 0 }: { n?: number; play?: number }) {
  const { particulas } = useMotionSafe();
  if (!particulas) return null;
  const total = Math.min(40, n);
  return (
    <div aria-hidden key={play} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', display: 'grid', placeItems: 'center', overflow: 'visible' }}>
      {Array.from({ length: total }, (_, i) => {
        const a = (i / total) * Math.PI * 2 + (i % 3) * 0.2, r = 90 + (i % 5) * 28;
        return (
          <motion.span key={i} style={{ position: 'absolute', width: i % 2 ? 8 : 6, height: i % 2 ? 12 : 6, borderRadius: i % 3 ? 2 : 99, background: CORES[i % CORES.length] }}
            initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
            animate={{ x: Math.cos(a) * r, y: [0, Math.sin(a) * r - 40, Math.sin(a) * r + 60], opacity: [1, 1, 0], rotate: (i % 2 ? 1 : -1) * 240 }}
            transition={{ duration: 1.4, ease: 'easeOut' }} />
        );
      })}
    </div>
  );
}

export function LevelUpOverlay({ nivel, aberto, onClose }: { nivel: number; aberto: boolean; onClose: () => void }) {
  const { reduzido } = useMotionSafe();
  useEffect(() => {
    if (!aberto) return;
    feedback.trigger('conquista');
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [aberto, onClose]);
  return (
    <AnimatePresence>
      {aberto && (
        <motion.div role="dialog" aria-modal="true" aria-label={`Você chegou ao nível ${nivel}`} onClick={onClose}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="tw:fixed tw:inset-0 tw:z-50 tw:grid tw:place-items-center tw:p-6" style={{ background: `color-mix(in srgb, ${C.night} 88%, transparent)` }}>
          <div className="tw:relative tw:flex tw:flex-col tw:items-center tw:gap-4 tw:text-center" onClick={e => e.stopPropagation()}>
            <ConfettiBurst n={40} />
            <span className="tw:text-sm tw:font-bold tw:uppercase tw:tracking-widest" style={{ color: C.orange300 }}>Subiu de nível</span>
            <motion.span initial={reduzido ? false : { scale: 0.3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={spring.bounce}
              className="tw:grid tw:place-items-center tw:rounded-full tw:font-extrabold tw:tabular-nums"
              style={{ width: 128, height: 128, fontSize: 56, background: C.blue500, color: C.white, border: `6px solid ${C.orange500}` }}>{nivel}</motion.span>
            <p className="tw:m-0 tw:text-base" style={{ color: C.white }}>Você chegou ao nível {nivel}. Continue assim!</p>
            <button type="button" onClick={onClose} autoFocus className="tw:min-h-11 tw:rounded-full tw:px-6 tw:font-bold tw:border-0 tw:cursor-pointer"
              style={{ background: C.orange500, color: C.night }}>Continuar</button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
