'use client';
// Baú: 3 raridades (common laranja escuro, rare branco/azul-acinzentado, epic laranja brilhante) × fechado/aberto.
// A tampa fica em <g data-part="lid">. Fechado e pronto para coletar: balanço ±4° a cada 3 s. Abrindo: tampa sobe
// com spring.pop, brilho laranja expande e saem até 12 partículas.
import { useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { C } from '@/lib/ui/tokens';
import { spring, useLoop, useMotionSafe, wiggle } from '@/lib/ui/motion';
import { Grad, Svg, useGid, type ArtProps } from './base';

export type ChestRarity = 'common' | 'rare' | 'epic';
const COR: Record<ChestRarity, { claro: string; escuro: string; faixa: string; tampa: string }> = {
  common: { claro: C.orange600, escuro: C.orange700, faixa: C.orange300, tampa: C.orange500 },
  rare: { claro: C.white, escuro: C.muted, faixa: C.blue400, tampa: C.blue200 },
  epic: { claro: C.orange400, escuro: C.orange600, faixa: C.cream, tampa: C.orange300 },
};
const NOME: Record<ChestRarity, string> = { common: 'comum', rare: 'raro', epic: 'épico' };

export function Chest({ size = 64, className, title, rarity = 'common', open = false, ready = false }: ArtProps & { rarity?: ChestRarity; open?: boolean; ready?: boolean }) {
  const g = useGid(), ref = useRef<SVGGElement>(null);
  const loop = useLoop(ref), { particulas, reduzido } = useMotionSafe();
  const c = COR[rarity];
  return (
    <Svg size={size} title={title ?? `Baú ${NOME[rarity]} ${open ? 'aberto' : ready ? 'pronto para abrir' : 'fechado'}`} className={className}>
      <defs>
        <Grad id={g('b')} de={c.claro} ate={c.escuro} vertical />
        <radialGradient id={g('l')}><stop offset="0" stopColor={C.orange300} /><stop offset="1" stopColor={C.orange500} stopOpacity="0" /></radialGradient>
      </defs>
      <ellipse cx="32" cy="58" rx="21" ry="3" fill={C.bg} opacity=".5" />
      <AnimatePresence>
        {open && (
          <motion.circle key="glow" data-part="glow" cx="32" cy="30" r="26" fill={`url(#${g('l')})`}
            initial={reduzido ? false : { scale: 0.2, opacity: 0 }} animate={{ scale: 1, opacity: 0.9 }} transition={{ duration: 0.5 }}  />
        )}
      </AnimatePresence>
      {open && particulas && Array.from({ length: 12 }, (_, i) => {
        const a = (-170 + i * (160 / 11)) * (Math.PI / 180);
        return <motion.circle key={i} cx="32" cy="30" r={i % 3 ? 1.6 : 2.4} fill={i % 2 ? C.orange300 : C.white}
          initial={{ x: 0, y: 0, opacity: 1 }} animate={{ x: Math.cos(a) * 26, y: Math.sin(a) * 26, opacity: 0 }} transition={{ duration: 0.7, delay: 0.15 }} />;
      })}
      <motion.g ref={ref} style={{ originX: 0.5, originY: 1 }} variants={wiggle} initial="rest" animate={ready && !open && loop ? 'wiggle' : 'rest'}>
        <rect x="10" y="30" width="44" height="24" rx="4" fill={`url(#${g('b')})`} />
        <rect x="10" y="30" width="44" height="4" fill={C.bg} opacity=".18" />
        <rect x="28.5" y="30" width="7" height="24" fill={c.faixa} />
        <motion.g data-part="lid" style={{ originX: 0, originY: 1 }} initial={false}
          animate={open ? { y: -9, rotate: -16 } : { y: 0, rotate: 0 }} transition={reduzido ? { duration: 0 } : spring.pop}>
          <path d="M10 31V24a8 8 0 0 1 8-8h28a8 8 0 0 1 8 8v7Z" fill={c.tampa} />
          <rect x="28.5" y="16" width="7" height="15" fill={c.faixa} />
          <path d="M16 20h12" stroke={C.white} strokeOpacity=".55" strokeWidth="2.5" strokeLinecap="round" />
        </motion.g>
        {!open && <circle cx="32" cy="32" r="3.5" fill={C.bg} />}
      </motion.g>
    </Svg>
  );
}
