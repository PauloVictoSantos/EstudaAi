'use client';
// Desafio do mês: card azul com troféu, barra grande, baú no fim e contagem regressiva. Faltando menos de 3 dias o
// texto fica amarelo com pulso suave.
import { motion } from 'motion/react';
import { C } from '@/lib/ui/tokens';
import { useMotionSafe } from '@/lib/ui/motion';
import { Chest } from '@/components/art/Chest';
import { ProgressBar } from './ProgressBar';

export function diasRestantes(fim: Date, agora = new Date()) {
  return Math.max(0, Math.ceil((fim.getTime() - agora.getTime()) / 86400000));
}

export function MonthlyChallenge({ titulo, atual, meta, fim, agora }: { titulo: string; atual: number; meta: number; fim: Date; agora?: Date }) {
  const { loop } = useMotionSafe();
  const dias = diasRestantes(fim, agora), urgente = dias < 3;
  return (
    <section aria-label={`Desafio do mês: ${titulo}`} className="tw:flex tw:flex-col tw:gap-3 tw:rounded-2xl tw:p-4" style={{ background: C.blue700, color: C.white }}>
      <div className="tw:flex tw:items-center tw:gap-3">
        <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden>
          <path d="M11 6h18v8a9 9 0 0 1-18 0Z" fill={C.orange400} /><path d="M11 9H6a5 5 0 0 0 6 8M29 9h5a5 5 0 0 1-6 8" fill="none" stroke={C.orange400} strokeWidth="2.5" />
          <rect x="18" y="22" width="4" height="7" fill={C.orange500} /><rect x="12" y="29" width="16" height="5" rx="2" fill={C.orange600} />
          <path d="M15 9v4" stroke={C.white} strokeOpacity=".6" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
        <div className="tw:flex tw:flex-col tw:min-w-0">
          <strong className="tw:text-lg">{titulo}</strong>
          <motion.span className="tw:text-sm tw:font-semibold" style={{ color: urgente ? C.pending : C.blue200 }}
            animate={urgente && loop ? { opacity: [1, 0.6, 1] } : undefined} transition={{ duration: 1.8, repeat: Infinity }}>
            {dias === 0 ? 'Termina hoje' : dias === 1 ? 'Falta 1 dia' : `Faltam ${dias} dias`}
          </motion.span>
        </div>
      </div>
      <div className="tw:flex tw:items-center tw:gap-2">
        <div className="tw:flex-1"><ProgressBar value={atual} max={meta} height={20} label={titulo} corContador={C.white} /></div>
        <Chest size={44} rarity="rare" ready={atual >= meta} title="Prêmio do desafio" />
      </div>
    </section>
  );
}
