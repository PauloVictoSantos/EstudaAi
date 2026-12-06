'use client';
// Diamante (azul): coroa clara, pavilhão escuro, facetas brancas a 35% e faíscas. Faísca pisca; brilho diagonal a
// cada 4 s; pop ao ganhar (play muda).
import { useRef } from 'react';
import { motion } from 'motion/react';
import { C } from '@/lib/ui/tokens';
import { pop, shine, useLoop, useMotionSafe } from '@/lib/ui/motion';
import { faisca, Grad, Svg, useGid, type ArtProps } from './base';

const FORMA = 'M20 12h24l12 14-24 32L8 26Z';

export function Diamond({ size = 64, className, title = 'Diamante', play = 0 }: ArtProps) {
  const g = useGid(), ref = useRef<SVGGElement>(null);
  const loop = useLoop(ref), { reduzido } = useMotionSafe();
  return (
    <Svg size={size} title={title} className={className} key={play} variants={pop} initial={play && !reduzido ? 'hidden' : false} animate="show">
      <defs>
        <Grad id={g('c')} de={C.blue200} ate={C.blue400} vertical />
        <Grad id={g('p')} de={C.blue500} ate={C.blue900} vertical />
        <clipPath id={g('k')}><path d={FORMA} /></clipPath>
      </defs>
      <ellipse cx="32" cy="60" rx="12" ry="2.5" fill={C.bg} opacity=".5" />
      <path d="M8 26h48L32 58Z" fill={`url(#${g('p')})`} />
      <path d="M20 12h24l12 14H8Z" fill={`url(#${g('c')})`} />
      <g stroke={C.white} strokeOpacity=".35" strokeWidth="1.5" fill="none" strokeLinejoin="round">
        <path d="M26 12l-4 14 10 32 10-32-4-14M8 26h48" />
      </g>
      <path d="M22 26l4-14h12l4 14Z" fill={C.white} opacity=".18" />
      <g clipPath={`url(#${g('k')})`} ref={ref}>
        <g transform="rotate(30 32 32)"><motion.rect data-part="glow" x="24" y="-6" width="8" height="76" fill={C.white} variants={shine} initial="rest" animate={loop ? 'shine' : 'rest'} /></g>
      </g>
      <motion.path data-part="sparkle" d={faisca(20, 16, 5)} fill={C.white}
        animate={loop ? { opacity: [1, 0.2, 1], scale: [1, 0.6, 1] } : { opacity: 1 }} transition={{ duration: 1.6, repeat: Infinity }} />
      <path d={faisca(50, 40, 2.5)} fill={C.white} opacity=".8" />
    </Svg>
  );
}
