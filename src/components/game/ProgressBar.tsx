'use client';
// Barra de progresso: cantos redondos, listra de brilho no topo, azul em andamento e verde ao completar (troca por
// opacidade), bolinha mínima com valor > 0, brilho correndo ao completar (0,6 s) e contador "x / y" fora da barra.
// O preenchimento é a barra inteira deslocada com translateX (só transform, sem achatar a ponta redonda).
import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { C } from '@/lib/ui/tokens';
import { ease, useMotionSafe } from '@/lib/ui/motion';

export function ProgressBar({ value, max, height = 16, label, mostrarContador = true, corContador, className }:
  { value: number; max: number; height?: number; label?: string; mostrarContador?: boolean; /** cor do "x / y" sobre fundos coloridos */ corContador?: string; className?: string }) {
  const { reduzido } = useMotionSafe();
  const v = Math.max(0, Math.min(max, value)), pct = max > 0 ? v / max : 0, cheia = max > 0 && v >= max;
  const antes = useRef(cheia);
  const [brilho, setBrilho] = useState(0);
  useEffect(() => { if (cheia && !antes.current && !reduzido) setBrilho(b => b + 1); antes.current = cheia; }, [cheia, reduzido]);
  const t = reduzido ? { duration: 0 } : { duration: 0.6, ease: ease.standard };
  return (
    <div className={`tw:flex tw:items-center tw:gap-3 ${className ?? ''}`}>
      <div role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={v} aria-label={label ?? 'Progresso'} data-cheia={cheia || undefined}
        style={{ position: 'relative', flex: 1, height, borderRadius: height, background: C.surface2, overflow: 'hidden' }}>
        {v > 0 && <span data-part="ponto" style={{ position: 'absolute', left: 0, top: 0, width: height, height, borderRadius: height, background: cheia ? C.success : C.blue500 }} />}
        <motion.div data-part="fill" initial={false} animate={{ x: `${(pct - 1) * 100}%` }} transition={t} style={{ position: 'absolute', inset: 0, borderRadius: height }}>
          <span style={{ position: 'absolute', inset: 0, borderRadius: height, background: C.blue500 }} />
          <motion.span initial={false} animate={{ opacity: cheia ? 1 : 0 }} transition={t} style={{ position: 'absolute', inset: 0, borderRadius: height, background: C.success }} />
          <span style={{ position: 'absolute', left: height / 2, right: height / 2, top: height * 0.22, height: Math.max(2, height * 0.18), borderRadius: 4, background: C.white, opacity: 0.35 }} />
        </motion.div>
        {brilho > 0 && (
          <motion.span key={brilho} aria-hidden initial={{ x: '-100%', opacity: 0.9 }} animate={{ x: '340%', opacity: 0 }} transition={{ duration: 0.6 }}
            style={{ position: 'absolute', top: 0, bottom: 0, width: '30%', background: `linear-gradient(90deg, transparent, ${C.white}, transparent)` }} />
        )}
      </div>
      {mostrarContador && (
        <span className="tw:tabular-nums tw:text-sm tw:font-semibold" style={{ color: corContador ?? (cheia ? C.success : C.muted), minWidth: 48 }}>{v} / {max}</span>
      )}
    </div>
  );
}
