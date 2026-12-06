'use client';
// Anel de 3 segmentos (etapas da lição): arcos com folga e pontas arredondadas. Segmento novo enche com pathLength
// em 0,5 s e o anel termina com um pop.
import { useEffect, useRef } from 'react';
import { motion, useAnimationControls } from 'motion/react';
import { C } from '@/lib/ui/tokens';
import { useMotionSafe } from '@/lib/ui/motion';

function arco(cx: number, cy: number, r: number, de: number, ate: number) {
  const p = (a: number) => [cx + r * Math.cos((a - 90) * Math.PI / 180), cy + r * Math.sin((a - 90) * Math.PI / 180)].map(n => +n.toFixed(2));
  const [x1, y1] = p(de), [x2, y2] = p(ate);
  return `M${x1} ${y1}A${r} ${r} 0 ${ate - de > 180 ? 1 : 0} 1 ${x2} ${y2}`;
}

export function ProgressRing({ done, total = 3, size = 88, stroke = 6, cor = C.success, trilho = C.line, className, title }:
  { done: number; total?: number; size?: number; stroke?: number; cor?: string; trilho?: string; className?: string; title?: string }) {
  const { reduzido } = useMotionSafe();
  const antes = useRef(done);
  const controle = useAnimationControls();
  const novo = done > antes.current;
  useEffect(() => {
    if (done > antes.current && !reduzido) controle.start({ scale: [1, 1.06, 1], transition: { delay: 0.5, duration: 0.3 } });
    antes.current = done;
  }, [done, reduzido, controle]);
  const r = size / 2 - stroke / 2 - 1, folga = 14, passo = 360 / total;
  return (
    <motion.svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={title ?? `${done} de ${total} etapas`} className={className} animate={controle} data-done={done}>
      <title>{title ?? `${done} de ${total} etapas`}</title>
      {Array.from({ length: total }, (_, i) => {
        const d = arco(size / 2, size / 2, r, i * passo + folga / 2, (i + 1) * passo - folga / 2);
        const cheio = i < done, animar = cheio && novo && i >= antes.current && !reduzido;
        return (
          <g key={i}>
            <path d={d} fill="none" stroke={trilho} strokeWidth={stroke} strokeLinecap="round" />
            {cheio && <motion.path d={d} fill="none" stroke={cor} strokeWidth={stroke} strokeLinecap="round" data-seg="cheio"
              initial={animar ? { pathLength: 0 } : false} animate={{ pathLength: 1 }} transition={{ duration: 0.5 }} />}
          </g>
        );
      })}
    </motion.svg>
  );
}
