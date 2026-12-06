'use client';
// Fogo da ofensiva. Estados: off (cinza-azulado, sem núcleo), risk (núcleo amarelo e ponta tremendo), active
// (laranja), milestone (maior, com anel e estrelas: 1 para 7 dias, 2 para 30, 3 para 100, 4 para 365).
// Loop: flicker (scaleY 1→1.06, skewX ±2°, 1,4 s alternado) e núcleo oscilando.
import { useRef } from 'react';
import { motion } from 'motion/react';
import { C } from '@/lib/ui/tokens';
import { useLoop } from '@/lib/ui/motion';
import { estrela, Grad, Svg, useGid, type ArtProps } from './base';

export type FlameState = 'off' | 'risk' | 'active' | 'milestone';
export const FLAME_OUT = 'M32 4c4 11 18 17 18 34a18 18 0 0 1-36 0c0-8 4-14 9-18 0 6 3 9 6 10-2-10 0-19 3-26Z';
export const FLAME_CORE = 'M32 30c3 5 9 8 9 15a9 9 0 0 1-18 0c0-5 3-8 5-10 0 3 1 5 3 6-1-4-1-8 1-11Z';
const MARCOS = [7, 30, 100, 365];

export function Flame({ size = 64, className, title, state = 'active', milestone = 7 }: ArtProps & { state?: FlameState; milestone?: number }) {
  const g = useGid(), ref = useRef<SVGGElement>(null);
  const loop = useLoop(ref) && state !== 'off';
  const estrelas = state === 'milestone' ? Math.max(1, MARCOS.filter(m => milestone >= m).length) : 0;
  const rotulo = title ?? { off: 'Ofensiva apagada', risk: 'Ofensiva em risco', active: 'Ofensiva ativa', milestone: `Marco de ${milestone} dias` }[state];
  const off = state === 'off';
  return (
    <Svg size={size} title={rotulo} className={className}>
      <defs>
        <Grad id={g('o')} de={C.orange400} ate={C.orange600} vertical />
        <Grad id={g('n')} de={C.cream} ate={C.core} vertical />
      </defs>
      {state === 'milestone' && (
        <g data-part="glow">
          <circle cx="32" cy="36" r="29" fill="none" stroke={C.orange300} strokeWidth="2" opacity=".7" />
          {Array.from({ length: estrelas }, (_, i) => {
            const a = (-150 + (120 / Math.max(1, estrelas - 1 || 1)) * i) * (Math.PI / 180);
            const x = estrelas === 1 ? 32 : 32 + 29 * Math.cos(a), y = estrelas === 1 ? 7 : 36 + 29 * Math.sin(a);
            return <path key={i} d={estrela(+x.toFixed(1), +y.toFixed(1), 5, 2.2)} fill={C.orange300} />;
          })}
        </g>
      )}
      <ellipse cx="32" cy="60" rx="13" ry="2.5" fill={C.bg} opacity=".5" />
      <g ref={ref} transform={state === 'milestone' ? 'translate(32 58) scale(1.1) translate(-32 -58)' : undefined}>
        <motion.g style={{ originX: 0.5, originY: 1 }}
          animate={loop ? { scaleY: [1, 1.06], skewX: [-2, 2] } : { scaleY: 1, skewX: 0 }}
          transition={{ duration: 1.4, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}>
          <motion.path d={FLAME_OUT} fill={off ? C.ice : `url(#${g('o')})`}
            animate={loop && state === 'risk' ? { rotate: [-3, 3] } : { rotate: 0 }} style={{ originX: 0.5, originY: 1 }}
            transition={{ duration: 0.18, repeat: Infinity, repeatType: 'reverse' }} />
          {!off && (
            <motion.path data-part="core" d={FLAME_CORE} fill={state === 'risk' ? C.pending : `url(#${g('n')})`} style={{ originX: 0.5, originY: 1 }}
              animate={loop ? { scale: [1, 0.9, 1] } : { scale: 1 }} transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }} />
          )}
          <path d="M23 30c-3 4-4 7-4 11" stroke={C.white} strokeOpacity={off ? 0.15 : 0.45} strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </motion.g>
      </g>
    </Svg>
  );
}
