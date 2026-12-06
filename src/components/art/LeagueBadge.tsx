'use client';
// Emblema de liga (grade 128, tier 1–10): escudo + escudo interno; quanto maior a liga, mais ornamentos (chevron,
// estrela, gema, asas, coroa, halo). Nunca usa verde/amarelo/vermelho: as setas de subida/descida ficam fora.
// Animações: entrada "carimbando" (scale 1.4→1, spring.pop); event='promote' brilho girando e partículas; ligas 6+
// com asas batendo (±3°); liga 10 com halo pulsando e faíscas; event='demote' leve queda (y +6) e perda de brilho.
import { useRef } from 'react';
import { motion } from 'motion/react';
import { C } from '@/lib/ui/tokens';
import { spring, useLoop, useMotionSafe } from '@/lib/ui/motion';
import { estrela, faisca, Grad, Svg, useGid, type ArtProps } from './base';

/** Nomes provisórios: troque aqui (a ordem é a divisão 1…10). */
export const leaguesConfig = [
  { tier: 1, nome: 'Bronze' }, { tier: 2, nome: 'Prata' }, { tier: 3, nome: 'Ouro' }, { tier: 4, nome: 'Safira' }, { tier: 5, nome: 'Rubi' },
  { tier: 6, nome: 'Esmeralda' }, { tier: 7, nome: 'Ametista' }, { tier: 8, nome: 'Pérola' }, { tier: 9, nome: 'Obsidiana' }, { tier: 10, nome: 'Diamante' },
] as const;

const ESCUDO = 'M0 -32L26 -22V4C26 20 12 30 0 36C-12 30 -26 20 -26 4V-22Z';
const ASA = 'M-25 -14L-47 -24L-41 -8L-49 -2L-37 5L-25 4Z';
const COROA = 'M-11 -37L-8 -46L-3 -40L0 -48L3 -40L8 -46L11 -37Z';
const GEMA = 'M0 -9L9 1L0 11L-9 1Z';

interface Estilo { a: string; b: string; borda?: string; miolo: string; mioloB?: string; asa?: string; asaBorda?: string; simbolo: 'chevron' | 'chevron2' | 'estrela' | 'gema' | 'perola'; cor: string; asas: 0 | 1 | 2; coroa?: boolean; halo?: boolean }
const ESTILO: Record<number, Estilo> = {
  1: { a: C.orange600, b: C.orange700, miolo: C.orange600, mioloB: C.orange700, simbolo: 'chevron', cor: C.orange300, asas: 0 },
  2: { a: C.white, b: C.steel, miolo: C.white, mioloB: C.blue200, simbolo: 'chevron2', cor: C.blue900, asas: 0 },
  3: { a: C.orange400, b: C.orange600, miolo: C.orange300, mioloB: C.orange400, simbolo: 'estrela', cor: C.white, asas: 0 },
  4: { a: C.blue500, b: C.blue700, miolo: C.blue500, simbolo: 'gema', cor: C.blue200, asas: 0 },
  5: { a: C.night, b: C.night, borda: C.orange500, miolo: C.night, simbolo: 'gema', cor: C.orange500, asas: 0 },
  6: { a: C.blue400, b: C.blue500, miolo: C.blue200, simbolo: 'gema', cor: C.blue500, asas: 1, asa: C.blue200 },
  7: { a: C.blue700, b: C.blue900, miolo: C.blue500, simbolo: 'gema', cor: C.white, asas: 2, asa: C.blue400 },
  8: { a: C.white, b: C.blue200, borda: C.blue400, miolo: C.white, mioloB: C.blue200, simbolo: 'perola', cor: C.blue400, asas: 2, asa: C.white },
  9: { a: C.night, b: C.night, borda: C.blue400, miolo: C.night, simbolo: 'gema', cor: C.blue400, asas: 2, asa: C.surface2, asaBorda: C.blue400, coroa: true },
  10: { a: C.white, b: C.blue200, borda: C.white, miolo: C.blue200, mioloB: C.blue400, simbolo: 'gema', cor: C.white, asas: 2, asa: C.blue200, coroa: true, halo: true },
};

function Simbolo({ s, cor }: { s: Estilo['simbolo']; cor: string }) {
  const traço = { fill: 'none', stroke: cor, strokeWidth: 4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  if (s === 'chevron') return <path d="M-8 -2L0 6L8 -2" {...traço} />;
  if (s === 'chevron2') return <path d="M-8 -6L0 2L8 -6M-8 3L0 11L8 3" {...traço} />;
  if (s === 'estrela') return <path d={estrela(0, 2, 10, 4.3)} fill={cor} strokeLinejoin="round" />;
  if (s === 'perola') return <g><circle cy="2" r="8" fill={cor} /><circle cx="-2.5" cy="-0.5" r="2.5" fill={C.white} opacity=".85" /></g>;
  return <path d={GEMA} fill={cor} />;
}

export function LeagueBadge({ tier = 1, locked = false, event, size = 64, className, title, play = 0 }: ArtProps & { tier?: number; locked?: boolean; event?: 'promote' | 'demote' }) {
  const g = useGid(), ref = useRef<SVGGElement>(null);
  const loop = useLoop(ref), { reduzido, particulas } = useMotionSafe();
  const t = Math.max(1, Math.min(10, Math.round(tier)));
  const e = ESTILO[t];
  const nome = leaguesConfig[t - 1].nome;
  const sil = locked ? C.line : undefined;
  const asaS = e.asas === 2 ? 1.15 : 0.85;
  return (
    <Svg size={size} grade={128} centro title={title ?? `Liga ${nome}${locked ? ' (bloqueada)' : ''}`} className={className}>
      <defs>
        <Grad id={g('a')} de={e.a} ate={e.b} />
        <Grad id={g('m')} de={e.miolo} ate={e.mioloB ?? e.miolo} vertical />
      </defs>
      <ellipse cy="56" rx="22" ry="4" fill={C.bg} opacity=".45" />
      <motion.g ref={ref} key={`${play}-${event ?? ''}`}
        initial={reduzido ? false : event === 'demote' ? { y: 0, opacity: 1 } : { scale: 1.4, opacity: 0 }}
        animate={event === 'demote' ? { y: 6, opacity: 0.8 } : { scale: 1, opacity: 1 }}
        transition={event === 'demote' ? { duration: 0.5 } : spring.pop}>
        <g transform="scale(1.25)">
          {e.halo && !locked && (
            <motion.circle r="46" fill="none" stroke={C.muted} strokeWidth="1.5" data-part="glow"
              animate={loop ? { opacity: [0.4, 0.9, 0.4], scale: [1, 1.03, 1] } : { opacity: 0.6 }} transition={{ duration: 2.4, repeat: Infinity }} />
          )}
          {event === 'promote' && !locked && !reduzido && (
            <motion.g data-part="glow" initial={{ rotate: 0, opacity: 0.9 }} animate={{ rotate: 180, opacity: 0 }} transition={{ duration: 1.2 }}>
              {[0, 60, 120, 180, 240, 300].map(a => <path key={a} d="M0 -50L4 -36H-4Z" fill={C.orange300} transform={`rotate(${a})`} />)}
            </motion.g>
          )}
          {e.asas > 0 && [1, -1].map(lado => (
            <g key={lado} transform={`scale(${lado * asaS} ${asaS})`}>
              <motion.path d={ASA} fill={sil ?? e.asa} stroke={sil ? undefined : e.asaBorda} strokeWidth="1.5" strokeLinejoin="round"
                style={{ originX: 1, originY: 0.5 }}
                animate={loop && !locked ? { rotate: [-3, 3] } : undefined} transition={{ duration: 1.2, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }} />
            </g>
          ))}
          {e.coroa && <path d={COROA} fill={sil ?? C.orange500} strokeLinejoin="round" />}
          <path d={ESCUDO} fill={sil ?? `url(#${g('a')})`} stroke={sil ? undefined : e.borda} strokeWidth="3" strokeLinejoin="round" />
          <path d={ESCUDO} fill={sil ? C.surface2 : `url(#${g('m')})`} transform="scale(.74) translate(0 1)" />
          {!locked && <Simbolo s={e.simbolo} cor={e.cor} />}
          {!locked && <path d="M-17 -19L-4 -25" stroke={C.white} strokeOpacity=".45" strokeWidth="3" strokeLinecap="round" />}
          {e.halo && !locked && [[-30, -30, 4], [31, -16, 3]].map(([x, y, r], i) => (
            <motion.path key={i} data-part="sparkle" d={faisca(x, y, r)} fill={C.white} animate={loop ? { opacity: [1, 0.2, 1] } : { opacity: 1 }} transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.7 }} />
          ))}
        </g>
      </motion.g>
      {event === 'promote' && !locked && particulas && Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <motion.circle key={`${play}-${i}`} r={i % 2 ? 2 : 3} fill={i % 3 ? C.orange400 : C.white}
          initial={{ x: 0, y: 0, opacity: 0 }} animate={{ x: Math.cos(a) * 58, y: Math.sin(a) * 58, opacity: [0, 1, 0] }} transition={{ duration: 0.9, delay: 0.2 }} />;
      })}
    </Svg>
  );
}
