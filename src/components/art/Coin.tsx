'use client';
// Moeda (laranja): aro, face, estrela creme e realce curvo. Brilho varrendo a cada 4 s; ao ganhar (play muda): pop
// e giro de 360° em Y (360 ms).
import { useRef } from 'react';
import { motion } from 'motion/react';
import { C } from '@/lib/ui/tokens';
import { ease, shine, useLoop, useMotionSafe } from '@/lib/ui/motion';
import { estrela, Grad, Svg, useGid, type ArtProps } from './base';

export function Coin({ size = 64, className, title = 'Moeda', play = 0 }: ArtProps) {
  const g = useGid(), ref = useRef<SVGGElement>(null);
  const loop = useLoop(ref), { reduzido } = useMotionSafe();
  return (
    <Svg size={size} title={title} className={className} key={play}
      initial={play && !reduzido ? { scale: 0.8, rotateY: 0 } : false}
      animate={play && !reduzido ? { scale: [0.8, 1.1, 1], rotateY: 360 } : undefined}
      transition={{ duration: 0.36, ease: ease.out }}>
      <defs>
        <Grad id={g('a')} de={C.orange200} ate={C.orange700} />
        <Grad id={g('f')} de={C.orange300} ate={C.orange600} />
        <clipPath id={g('c')}><circle cx="32" cy="31" r="24" /></clipPath>
      </defs>
      <ellipse cx="32" cy="59" rx="15" ry="3" fill={C.bg} opacity=".5" />
      <circle cx="32" cy="31" r="24" fill={`url(#${g('a')})`} />
      <circle cx="32" cy="31" r="18.5" fill={`url(#${g('f')})`} />
      <path d={estrela(32, 31.5, 10, 4.4)} fill={C.cream} strokeLinejoin="round" />
      <path d="M17 24a17 17 0 0 1 11-10" stroke={C.white} strokeOpacity=".6" strokeWidth="3" strokeLinecap="round" fill="none" />
      <g clipPath={`url(#${g('c')})`} ref={ref}>
        <g transform="rotate(25 32 32)"><motion.rect data-part="glow" x="22" y="-4" width="9" height="72" fill={C.white}
          variants={shine} initial="rest" animate={loop ? 'shine' : 'rest'} /></g>
      </g>
    </Svg>
  );
}
