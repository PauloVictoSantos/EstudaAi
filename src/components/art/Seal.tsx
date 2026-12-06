'use client';
// Selos (grade 64). Variantes base: done-special, done, pending, review, error, frozen, streak; novas: streak-3/7/30/
// 100/365, perfect, no-help, speedy, comeback, weekend. Qualquer uma aceita `locked` (cinza com cadeado, treme ao
// tocar). Animações: entrada com pop e check desenhado; error treme ±6 px com flash; review com ponteiro girando;
// frozen: o gelo cresce das bordas ao centro (0,6 s) e um reflexo passa a cada 4 s; ao trocar frozen → streak o gelo
// racha (0,2 s), cai em fragmentos e o selo volta ao laranja.
import { useRef, useState } from 'react';
import { AnimatePresence, motion, type Variants } from 'motion/react';
import { C } from '@/lib/ui/tokens';
import { drawCheck, pop, shine, useLoop, useMotionSafe } from '@/lib/ui/motion';
import { Cadeado, CHECK, estrela, Svg, useGid, type ArtProps } from './base';
import { FLAME_CORE, FLAME_OUT } from './Flame';

export const SEAL_VARIANTS = ['done-special', 'done', 'pending', 'review', 'error', 'frozen', 'streak',
  'streak-3', 'streak-7', 'streak-30', 'streak-100', 'streak-365', 'perfect', 'no-help', 'speedy', 'comeback', 'weekend'] as const;
export type SealVariant = typeof SEAL_VARIANTS[number];

export const SEAL_TITULO: Record<SealVariant, string> = {
  'done-special': 'Concluído', done: 'Feito', pending: 'Pendente', review: 'Revisão', error: 'Erro', frozen: 'Ofensiva congelada',
  streak: 'Ofensiva', 'streak-3': 'Ofensiva de 3 dias', 'streak-7': 'Ofensiva de 7 dias', 'streak-30': 'Ofensiva de 30 dias',
  'streak-100': 'Ofensiva de 100 dias', 'streak-365': 'Ofensiva de 365 dias', perfect: 'Lição perfeita', 'no-help': 'Sem ajuda',
  speedy: 'Rapidez', comeback: 'De volta', weekend: 'Fim de semana',
};

function Chama({ s = 0.5, y = 33 }: { s?: number; y?: number }) {
  return (
    <g transform={`translate(32 ${y}) scale(${s}) translate(-32 -36)`}>
      <path d={FLAME_OUT} fill={C.orange500} /><path d={FLAME_CORE} fill={C.cream} />
    </g>
  );
}

function Check({ d = CHECK, w = 5.5 }: { d?: string; w?: number }) {
  return <motion.path d={d} variants={drawCheck} fill="none" stroke={C.white} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
}

/** Corpo de cada variante (sem gelo). */
function Corpo({ v, loop }: { v: Exclude<SealVariant, 'frozen'>; loop: boolean }) {
  const realce = <path d="M17 24a16 16 0 0 1 9-9" stroke={C.white} strokeOpacity=".5" strokeWidth="3" strokeLinecap="round" fill="none" />;
  switch (v) {
    case 'done-special': return (<>
      <path d="M32 6a23 23 0 0 1 23 23c0 13-11 21-23 31C20 50 9 42 9 29A23 23 0 0 1 32 6Z" fill={C.blue400} />
      <path d="M16 20a18 18 0 0 1 10-8" stroke={C.white} strokeOpacity=".55" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <Check d="M21 29l8 8 15-15" /></>);
    case 'done': return (<><circle cx="32" cy="32" r="24" fill={C.orange500} stroke={C.orange600} strokeWidth="3" />{realce}<Check d="M21 32l8 8 15-15" /></>);
    case 'pending': return <circle cx="32" cy="32" r="24" fill={C.line} stroke={C.surface2} strokeWidth="3" />;
    case 'review': return (<>
      <circle cx="32" cy="32" r="24" fill={C.pending} />{realce}
      <circle cx="32" cy="32" r="12" fill="none" stroke={C.onPending} strokeWidth="4" />
      <path d="M32 32h6" stroke={C.onPending} strokeWidth="3.5" strokeLinecap="round" />
      <motion.path d="M32 32v-8" stroke={C.onPending} strokeWidth="3.5" strokeLinecap="round" style={{ originX: 0.5, originY: 1 }}
        animate={loop ? { rotate: 360 } : { rotate: 0 }} transition={{ duration: 8, repeat: Infinity, ease: 'linear' }} />
      <circle cx="32" cy="32" r="2.5" fill={C.onPending} /></>);
    case 'error': return (<>
      <circle cx="32" cy="32" r="24" fill={C.danger} />{realce}
      <Check d="M23 23l18 18M41 23L23 41" w={6} /></>);
    case 'streak': return (<><circle cx="32" cy="32" r="23" fill={C.surface2} stroke={C.orange500} strokeWidth="4" /><Chama /></>);
    case 'perfect': return (<>
      <circle cx="32" cy="32" r="24" fill={C.blue500} stroke={C.blue700} strokeWidth="3" />{realce}
      <path d={estrela(32, 33, 17, 7.5)} fill={C.orange400} strokeLinejoin="round" />
      <Check d="M26 33l4.5 4.5 8-8.5" w={3.5} /></>);
    case 'no-help': return (<>
      <circle cx="32" cy="32" r="24" fill={C.blue700} />{realce}
      <circle cx="32" cy="27" r="9" fill={C.white} /><rect x="28" y="34" width="8" height="7" rx="2" fill={C.white} /><rect x="29" y="43" width="6" height="2.5" rx="1" fill={C.white} />
      <path d="M19 45L45 19" stroke={C.blue700} strokeWidth="8" strokeLinecap="round" /><path d="M19 45L45 19" stroke={C.orange500} strokeWidth="4" strokeLinecap="round" /></>);
    case 'speedy': return (<>
      <circle cx="32" cy="32" r="24" fill={C.blue500} />{realce}
      <circle cx="29" cy="34" r="11" fill="none" stroke={C.white} strokeWidth="3.5" /><path d="M29 34v-6M29 34h5" stroke={C.white} strokeWidth="3" strokeLinecap="round" />
      <path d="M46 12l-8 12h6l-4 10 10-14h-6l5-8Z" fill={C.orange400} stroke={C.blue500} strokeWidth="1.5" strokeLinejoin="round" /></>);
    case 'comeback': return (<>
      <circle cx="32" cy="32" r="24" fill={C.blue700} />{realce}
      <path d="M43 26a12 12 0 1 0 1 9" fill="none" stroke={C.white} strokeWidth="4" strokeLinecap="round" />
      <path d="M44 17v10h-10" fill="none" stroke={C.orange400} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></>);
    case 'weekend': return (<>
      <circle cx="32" cy="32" r="24" fill={C.blue500} />{realce}
      <rect x="18" y="19" width="28" height="26" rx="4" fill={C.white} /><path d="M18 23a4 4 0 0 1 4-4h20a4 4 0 0 1 4 4v4H18Z" fill={C.orange500} />
      <g fill={C.blue200}>{[0, 1, 2].map(i => <rect key={i} x={22 + i * 7} y="31" width="5" height="4" rx="1" />)}</g>
      <rect x="22" y="38" width="5" height="4" rx="1" fill={C.blue200} /><rect x="29" y="38" width="12" height="4" rx="1" fill={C.orange400} /></>);
    default: {
      // streak-N: fogo maior conforme o marco e o número numa pílula
      const n = Number(v.split('-')[1]);
      const s = n >= 365 ? 0.62 : n >= 100 ? 0.58 : n >= 30 ? 0.54 : n >= 7 ? 0.5 : 0.46;
      return (<>
        <circle cx="32" cy="32" r="23" fill={C.surface2} stroke={C.orange500} strokeWidth="4" />
        {n >= 30 && <circle cx="32" cy="32" r="28" fill="none" stroke={C.orange300} strokeWidth="1.5" opacity=".7" />}
        <Chama s={s} y={29} />
        <rect x={n >= 100 ? 19 : 22} y="44" width={n >= 100 ? 26 : 20} height="13" rx="6.5" fill={C.orange500} stroke={C.surface2} strokeWidth="2" />
        <text x="32" y="53.5" textAnchor="middle" fontSize="10" fontWeight="800" fill={C.white} fontFamily="system-ui, sans-serif">{n}</text></>);
    }
  }
}

const CRISTAIS = [0, 72, 144, 216, 288].map(g => {
  const a = (g - 90) * (Math.PI / 180), p = (r: number, d: number) => `${(32 + r * Math.cos(a + d)).toFixed(1)} ${(32 + r * Math.sin(a + d)).toFixed(1)}`;
  return `M${p(31, 0)}L${p(21, -0.22)}L${p(21, 0.22)}Z`;
});

function Gelo({ reduzido, loop }: { reduzido: boolean; loop: boolean }) {
  const g = useGid();
  const pai: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.08 } }, sai: { transition: { when: 'afterChildren' } } };
  const corpo: Variants = { hidden: { opacity: 0 }, show: { opacity: 1 }, sai: { opacity: 0, transition: { delay: 0.35, duration: 0.25 } } };
  const cristal = (i: number): Variants => ({
    hidden: { scale: 0, opacity: 0 }, show: { scale: 1, opacity: 1, transition: { duration: 0.3 } },
    sai: { y: 26, rotate: i % 2 ? 40 : -40, opacity: 0, transition: { delay: 0.2 + i * 0.04, duration: 0.4 } },
  });
  const racha: Variants = { hidden: { pathLength: 0 }, show: { pathLength: 1, transition: { duration: 0.6 } }, sai: { pathLength: 1, strokeOpacity: 1, transition: { duration: 0.2 } } };
  return (
    <motion.g data-part="ice" variants={pai} initial={reduzido ? false : 'hidden'} animate="show" exit={reduzido ? undefined : 'sai'}>
      <defs><clipPath id={g('c')}><circle cx="32" cy="32" r="22" /></clipPath></defs>
      <motion.circle cx="32" cy="32" r="22" fill={C.blue400} stroke={C.blue200} strokeWidth="3" variants={corpo} />
      {CRISTAIS.map((d, i) => <motion.path key={i} d={d} fill={i % 2 ? C.blue200 : C.white} variants={cristal(i)} />)}
      <motion.path d="M14 40l8-4 3 5M44 16l-4 7 5 3M47 42l-6-2" fill="none" stroke={C.white} strokeOpacity=".5" strokeWidth="1.2" strokeLinecap="round" variants={racha} />
      <motion.g variants={corpo} stroke={C.white} strokeWidth="3.2" strokeLinecap="round">
        {[0, 60, 120].map(r => <path key={r} d="M32 20v24M29 22.5l3 3 3-3M29 41.5l3-3 3 3" fill="none" transform={`rotate(${r} 32 32)`} />)}
      </motion.g>
      <motion.path d="M13 30a19 19 0 0 1 17-17v9a10 10 0 0 0-8 8Z" fill={C.white} opacity=".35" variants={corpo} />
      <g clipPath={`url(#${g('c')})`}>
        <g transform="rotate(30 32 32)"><motion.rect data-part="glow" x="26" y="0" width="7" height="64" fill={C.white} variants={shine} initial="rest" animate={loop ? 'shine' : 'rest'} /></g>
      </g>
    </motion.g>
  );
}

export function Seal({ variant = 'done', locked = false, size = 64, className, title, play = 0, onTap }: ArtProps & { variant?: SealVariant; locked?: boolean; onTap?: () => void }) {
  const ref = useRef<SVGGElement>(null);
  const loop = useLoop(ref), { reduzido, shake } = useMotionSafe();
  const [toque, setToque] = useState(0);
  const rotulo = title ?? `${SEAL_TITULO[variant]}${locked ? ' (bloqueado)' : ''}`;
  const tocar = () => { if (locked) setToque(t => t + 1); onTap?.(); };
  return (
    <Svg size={size} title={rotulo} className={className} onClick={locked || onTap ? tocar : undefined} data-variant={locked ? 'locked' : variant}>
      <ellipse cx="32" cy="60" rx="14" ry="2.5" fill={C.bg} opacity=".45" />
      <g ref={ref}>
        {locked ? (
          <motion.g key={`l${toque}`} animate={toque && shake ? { rotate: [0, -8, 8, -6, 6, 0] } : undefined} transition={{ duration: 0.4 }}>
            <circle cx="32" cy="32" r="24" fill={C.line} stroke={C.surface2} strokeWidth="3" />
            <Cadeado x={32} y={31} s={1.1} cor={C.locked} />
          </motion.g>
        ) : (<>
          <AnimatePresence initial={false}>
            {variant !== 'frozen' && (
              <motion.g key={`${variant}-${play}`} variants={pop} initial={reduzido ? false : 'hidden'} animate="show" exit={{ opacity: 0, transition: { duration: 0.12 } }}>
                <motion.g animate={variant === 'error' && shake ? { x: [0, -6, 6, -6, 6, -6, 6, 0] } : undefined} transition={{ duration: 0.4 }}>
                  <Corpo v={variant} loop={loop} />
                </motion.g>
                {variant === 'error' && !reduzido && (
                  <motion.circle cx="32" cy="32" r="24" fill="none" stroke={C.danger} strokeWidth="4" initial={{ scale: 1, opacity: 0.9 }} animate={{ scale: 1.35, opacity: 0 }} transition={{ duration: 0.45 }} />
                )}
              </motion.g>
            )}
          </AnimatePresence>
          <AnimatePresence>{variant === 'frozen' && <Gelo key="gelo" reduzido={reduzido} loop={loop} />}</AnimatePresence>
        </>)}
      </g>
    </Svg>
  );
}
