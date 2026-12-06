'use client';
// Ofensiva: StreakFlame (fogo + número) e StreakSeal (selo do estado). Estados: active, risk, frozen, off.
// A troca de estado é animada (crossfade + pop); congelar/descongelar disparam o feedback de gelo.
import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { C } from '@/lib/ui/tokens';
import { pop, useMotionSafe } from '@/lib/ui/motion';
import { feedback } from '@/lib/feedback';
import { Flame } from '@/components/art/Flame';
import { Seal, type SealVariant } from '@/components/art/Seal';

export type StreakState = 'active' | 'risk' | 'frozen' | 'off';
const MARCOS = [3, 7, 30, 100, 365] as const;
export const marcoDe = (dias: number) => [...MARCOS].reverse().find(m => dias >= m) ?? 0;

/** Selo para o estado: frozen → gelo; ativa com marco → streak-N; senão streak. */
export function sealDoEstado(estado: StreakState, dias: number): SealVariant {
  if (estado === 'frozen') return 'frozen';
  const m = marcoDe(dias);
  return m ? (`streak-${m}` as SealVariant) : 'streak';
}

function useGelo(estado: StreakState) {
  const antes = useRef(estado);
  useEffect(() => {
    if (antes.current !== estado) {
      if (estado === 'frozen') feedback.trigger('congelar');
      else if (antes.current === 'frozen') feedback.trigger('descongelar');
    }
    antes.current = estado;
  }, [estado]);
}

export function StreakFlame({ estado, dias, size = 32 }: { estado: StreakState; dias: number; size?: number }) {
  const { reduzido } = useMotionSafe();
  useGelo(estado);
  const m = marcoDe(dias);
  const rotulo = { active: 'ativa', risk: 'em risco hoje', frozen: 'congelada', off: 'apagada' }[estado];
  return (
    <span className="tw:inline-flex tw:items-center tw:gap-1 tw:font-extrabold tw:tabular-nums" aria-label={`Ofensiva de ${dias} dias, ${rotulo}`}
      style={{ color: estado === 'off' ? C.muted : estado === 'frozen' ? C.blue200 : C.orange500 }}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={estado} variants={pop} initial={reduzido ? false : 'hidden'} animate="show" exit={{ opacity: 0, transition: { duration: 0.1 } }} style={{ display: 'inline-grid' }}>
          {estado === 'frozen'
            ? <Seal variant="frozen" size={size} title="" />
            : <Flame size={size} state={estado === 'off' ? 'off' : estado === 'risk' ? 'risk' : m >= 7 ? 'milestone' : 'active'} milestone={m} title="" />}
        </motion.span>
      </AnimatePresence>
      {dias}
    </span>
  );
}

export function StreakSeal({ estado, dias, size = 64 }: { estado: StreakState; dias: number; size?: number }) {
  useGelo(estado);
  return <Seal variant={sealDoEstado(estado, dias)} locked={estado === 'off'} size={size} />;
}
