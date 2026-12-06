'use client';
// Missão: ícone, título, barra e recompensa (baú ou diamante) à direita. Estados: progress, ready (baú balançando e
// borda azul pulsando), claimed (check verde e card esmaecido). Ao tocar em ready: o baú abre, o prêmio voa até a
// carteira e a carteira faz pop. A recompensa é paga UMA vez (onClaim nunca roda duas vezes, nem com toque duplo).
import { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { C } from '@/lib/ui/tokens';
import { useLoop } from '@/lib/ui/motion';
import { feedback } from '@/lib/feedback';
import { Chest } from '@/components/art/Chest';
import { Diamond } from '@/components/art/Diamond';
import { FLAME_CORE, FLAME_OUT } from '@/components/art/Flame';
import { ProgressBar } from './ProgressBar';
import { voarRecompensa, type Premio } from './RewardFly';

export type QuestState = 'progress' | 'ready' | 'claimed';

export function QuestCard({ titulo, atual, meta, recompensa = 'bau', premio = 'diamante', quantia = 5, claimed = false, icone, onClaim }: {
  titulo: string; atual: number; meta: number; recompensa?: 'bau' | 'diamante'; premio?: Premio; quantia?: number; claimed?: boolean;
  icone?: React.ReactNode; onClaim?: () => void | Promise<unknown>;
}) {
  const ref = useRef<HTMLButtonElement>(null), alvo = useRef<HTMLSpanElement>(null);
  const pago = useRef(claimed);
  const [resgatado, setResgatado] = useState(claimed);
  const loop = useLoop(ref);
  const state: QuestState = resgatado ? 'claimed' : atual >= meta ? 'ready' : 'progress';
  const resgatar = () => {
    if (state !== 'ready' || pago.current) return;
    pago.current = true; setResgatado(true);
    feedback.trigger('bau');
    // guarda a posição agora: o card pode sair da tela antes do voo começar
    const de = alvo.current?.getBoundingClientRect();
    if (de) setTimeout(() => voarRecompensa({ de, tipo: premio, n: Math.min(8, quantia) }), 250);
    void onClaim?.();
  };
  return (
    <motion.button ref={ref} type="button" onClick={resgatar} data-state={state} aria-disabled={state !== 'ready' || undefined}
      aria-label={`${titulo}: ${Math.min(atual, meta)} de ${meta}${state === 'ready' ? ', toque para resgatar' : state === 'claimed' ? ', resgatada' : ''}`}
      className="tw:relative tw:flex tw:w-full tw:items-center tw:gap-3 tw:rounded-2xl tw:p-4 tw:text-left tw:bg-surface tw:min-h-[72px]"
      style={{ border: `2px solid ${state === 'ready' ? C.blue400 : C.line}`, cursor: state === 'ready' ? 'pointer' : 'default', opacity: state === 'claimed' ? 0.6 : 1 }}>
      {state === 'ready' && loop && (
        <motion.span aria-hidden className="tw:absolute tw:-inset-[2px] tw:rounded-2xl" style={{ border: `2px solid ${C.blue200}` }}
          animate={{ opacity: [0, 1, 0] }} transition={{ duration: 1.6, repeat: Infinity }} />
      )}
      <span aria-hidden className="tw:grid tw:place-items-center" style={{ width: 32 }}>
        {icone ?? <svg width="28" height="28" viewBox="0 0 64 64"><path d={FLAME_OUT} fill={C.orange500} /><path d={FLAME_CORE} fill={C.cream} /></svg>}
      </span>
      <span className="tw:flex tw:flex-1 tw:flex-col tw:gap-2 tw:min-w-0">
        <strong className="tw:text-ink tw:text-base tw:truncate">{titulo}</strong>
        <ProgressBar value={atual} max={meta} height={14} label={titulo} />
      </span>
      <span ref={alvo} aria-hidden className="tw:grid tw:place-items-center" style={{ width: 44 }}>
        {state === 'claimed'
          ? <svg width="32" height="32" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill={C.success} /><path d="M9 16.5l4.5 4.5L23 11" fill="none" stroke={C.onSuccess} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          : recompensa === 'bau' ? <Chest size={44} rarity="epic" ready={state === 'ready'} open={false} title="" /> : <Diamond size={36} title="" />}
      </span>
    </motion.button>
  );
}
