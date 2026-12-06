'use client';
// Moldura de avatar (grade 128, abertura transparente de raio 42 para a foto). Variantes: common, rare, epic,
// legendary, neon, forest e os temas da loja ocean e sunset. Animações em loop (só visíveis): rare pontos pulsando
// em sequência; epic faíscas piscando e anel tracejado girando (20 s); legendary raios respirando e anel girando;
// neon glow pulsando (0,6↔1, 2 s); forest folhas balançando ±6°. Trocar de moldura: crossfade + pop.
import { useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { C } from '@/lib/ui/tokens';
import { pop, useLoop, useMotionSafe } from '@/lib/ui/motion';
import { faisca, Grad, Svg, useGid, type ArtProps } from './base';

export const FRAME_VARIANTS = ['common', 'rare', 'epic', 'legendary', 'neon', 'forest', 'ocean', 'sunset', 'bronze'] as const;
export type FrameVariant = typeof FRAME_VARIANTS[number];
export const FRAME_NOME: Record<FrameVariant, string> = { common: 'Comum', rare: 'Rara', epic: 'Épica', legendary: 'Lendária', neon: 'Neon', forest: 'Floresta', ocean: 'Oceano', sunset: 'Pôr do sol', bronze: 'Bronze' };

/** Item da loja (id) → desenho da moldura. Temas da loja usam ocean/sunset como prévia. */
export const MOLDURA_DO_ITEM: Record<string, FrameVariant> = {
  moldura_neon: 'neon', moldura_floresta: 'forest', moldura_bronze: 'bronze', moldura_prata: 'common', moldura_ouro: 'epic', moldura_animada: 'legendary',
  tema_oceano: 'ocean', tema_por_do_sol: 'sunset', tema_veterano: 'rare',
};

const giro = (s: number) => ({ animate: { rotate: 360 }, transition: { duration: s, repeat: Infinity, ease: 'linear' as const } });
const ponto = (a: number, r: number) => [64 + r * Math.cos((a - 90) * Math.PI / 180), 64 + r * Math.sin((a - 90) * Math.PI / 180)].map(n => +n.toFixed(1));

function Desenho({ v, loop }: { v: FrameVariant; loop: boolean }) {
  const g = useGid();
  switch (v) {
    case 'common': return <circle cx="64" cy="64" r="47" fill="none" stroke={C.muted} strokeWidth="7" />;
    case 'rare': return (<>
      <circle cx="64" cy="64" r="47" fill="none" stroke={C.blue400} strokeWidth="7" />
      {[0, 90, 180, 270].map((a, i) => { const [x, y] = ponto(a, 60); return (
        <motion.circle key={a} cx={x} cy={y} r="4" fill={C.blue200}
          animate={loop ? { scale: [1, 1.5, 1], opacity: [0.7, 1, 0.7] } : { scale: 1 }} transition={{ duration: 1.6, repeat: Infinity, delay: i * 0.4 }} />); })}</>);
    case 'epic': return (<>
      <motion.circle cx="64" cy="64" r="57" fill="none" stroke={C.orange300} strokeWidth="2.5" strokeDasharray="5 7" strokeLinecap="round" {...(loop ? giro(20) : {})} />
      <circle cx="64" cy="64" r="47" fill="none" stroke={C.orange500} strokeWidth="7" />
      {[[106, 26, 7], [24, 104, 5]].map(([x, y, r], i) => (
        <motion.path key={i} data-part="sparkle" d={faisca(x, y, r)} fill={C.orange200} animate={loop ? { opacity: [1, 0.2, 1] } : { opacity: 1 }} transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.7 }} />))}</>);
    case 'legendary': return (<>
      <motion.g {...(loop ? giro(30) : {})}>
        {Array.from({ length: 8 }, (_, i) => (
          <motion.path key={i} d="M64 4v8" stroke={C.orange300} strokeWidth="4" strokeLinecap="round" transform={`rotate(${i * 45} 64 64)`}
            animate={loop ? { opacity: [0.5, 1, 0.5] } : { opacity: 1 }} transition={{ duration: 2.4, repeat: Infinity, delay: (i % 2) * 1.2 }} />))}
      </motion.g>
      <circle cx="64" cy="64" r="52" fill="none" stroke={C.blue400} strokeWidth="4" />
      <circle cx="64" cy="64" r="46" fill="none" stroke={C.orange500} strokeWidth="7" /></>);
    case 'neon': return (<>
      <motion.g data-part="glow" animate={loop ? { opacity: [0.6, 1, 0.6] } : { opacity: 1 }} transition={{ duration: 2, repeat: Infinity }}>
        <circle cx="64" cy="64" r="47" fill="none" stroke={C.blue500} strokeWidth="16" opacity=".15" />
        <circle cx="64" cy="64" r="47" fill="none" stroke={C.blue500} strokeWidth="10" opacity=".35" />
      </motion.g>
      <circle cx="64" cy="64" r="47" fill="none" stroke={C.blue200} strokeWidth="4" />
      <circle cx="64" cy="64" r="54" fill="none" stroke={C.blue400} strokeWidth="1.5" />
      <circle cx="64" cy="64" r="42.5" fill="none" stroke={C.blue400} strokeWidth="1.5" /></>);
    case 'forest': return (<>
      <circle cx="64" cy="64" r="47" fill="none" stroke={C.successDark} strokeWidth="7" />
      {[0, 60, 120, 180, 240, 300].map((a, i) => { const [x, y] = ponto(a, 52); return (
        <motion.ellipse key={a} cx={x} cy={y} rx="4" ry="8.5" fill={C.success} transform={`rotate(${a + 35} ${x} ${y})`}
          animate={loop ? { rotate: [a + 29, a + 41] } : undefined} transition={{ duration: 1.8, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut', delay: i * 0.2 }} />); })}</>);
    case 'ocean': return (<>
      <circle cx="64" cy="64" r="47" fill="none" stroke={C.blue700} strokeWidth="8" />
      <g transform="translate(0 44)">
        <motion.path d="M34 64q7.5-6 15 0t15 0 15 0 15 0" fill="none" stroke={C.blue200} strokeWidth="3" strokeLinecap="round"
          animate={loop ? { x: [-3, 3] } : undefined} transition={{ duration: 2, repeat: Infinity, repeatType: 'reverse' }} />
      </g>
      {[[104, 36, 4], [110, 50, 2.5], [22, 92, 3]].map(([x, y, r], i) => (
        <motion.circle key={i} cx={x} cy={y} r={r} fill="none" stroke={C.blue200} strokeWidth="1.5" animate={loop ? { y: [0, -6, 0], opacity: [1, 0.4, 1] } : undefined} transition={{ duration: 2.6, repeat: Infinity, delay: i * 0.6 }} />))}</>);
    case 'bronze': return (<>
      <circle cx="64" cy="64" r="47" fill="none" stroke={C.orange700} strokeWidth="8" />
      <circle cx="64" cy="64" r="52.5" fill="none" stroke={C.orange300} strokeWidth="1.5" opacity=".8" />
      {[45, 135, 225, 315].map(a => { const [x, y] = ponto(a, 47); return <circle key={a} cx={x} cy={y} r="4" fill={C.orange300} />; })}</>);
    case 'sunset': return (<>
      <defs><Grad id={g('s')} de={C.orange300} ate={C.orange700} vertical /></defs>
      <circle cx="64" cy="64" r="47" fill="none" stroke={`url(#${g('s')})`} strokeWidth="8" />
      <g stroke={C.orange400} strokeWidth="3.5" strokeLinecap="round">
        {[-60, -30, 0, 30, 60].map(a => <path key={a} d="M64 6v7" transform={`rotate(${a} 64 64)`} />)}
      </g>
      <path d="M30 104q34 12 68 0" fill="none" stroke={C.blue400} strokeWidth="3" strokeLinecap="round" /></>);
  }
}

export function AvatarFrame({ variant = 'common', size = 128, className, title, children }: ArtProps & { variant?: FrameVariant; children?: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const loop = useLoop(ref), { reduzido } = useMotionSafe();
  const furo = size * (42 / 128);
  return (
    <div ref={ref} className={className} style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      {children && (
        <div style={{ position: 'absolute', left: size / 2 - furo, top: size / 2 - furo, width: furo * 2, height: furo * 2, borderRadius: '50%', overflow: 'hidden', display: 'grid', placeItems: 'center' }}>{children}</div>
      )}
      <AnimatePresence initial={false}>
        <motion.div key={variant} style={{ position: 'absolute', inset: 0 }} variants={pop} initial={reduzido ? false : 'hidden'} animate="show" exit={{ opacity: 0, transition: { duration: 0.2 } }}>
          <Svg size={size} grade={128} title={title ?? `Moldura ${FRAME_NOME[variant]}`}><Desenho v={variant} loop={loop} /></Svg>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
