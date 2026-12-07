'use client';
// Emblema de conquista em "3D cartoon": escudo chanfrado com asas em camadas, fita "LV-N" e ícone central com
// volume. Dois estados com a mesma silhueta: acesa (cores cheias, brilhos) e apagada (cinza-lavanda, sem brilhos).
// LV-1/2 asas simples · LV-3/4 asas maiores e mais brilho · LV-5/6 mais camadas e cravos · LV-7 + coroinha.
import { useId } from 'react';
import { motion } from 'motion/react';
import { useMotionSafe } from '@/lib/ui/motion';
import { estiloTons, TONS_LOCAIS, type IconeEmblema, type Nivel, type Paleta } from './config';
import { ICONES } from './icones';
import { Asa, type OpcoesAsa } from './partes/Asas';
import { Brilho } from './partes/Brilho';
import { Coroa } from './partes/Coroa';
import { ESCUDO, Escudo, PadraoLosangos } from './partes/Escudo';
import { Fita } from './partes/Fita';
import { Grad, ids } from './partes/Grad';

export type EstadoBadge = 'acesa' | 'apagada';
export interface BadgeConquistaProps {
  icone: IconeEmblema; nivel: Nivel; paleta: Paleta; estado?: EstadoBadge;
  tamanho?: number; titulo: string;
  /** Tela de comemoração: entra com "pop", brilho passando uma vez e estrelinhas piscando. */
  celebrar?: boolean;
}

const ASAS: Record<Nivel, OpcoesAsa> = {
  1: { penas: 3, comprimento: 22, camadas: 1 }, 2: { penas: 3, comprimento: 24, camadas: 1 },
  3: { penas: 4, comprimento: 28, camadas: 1 }, 4: { penas: 4, comprimento: 30, camadas: 1 },
  5: { penas: 5, comprimento: 32, camadas: 2 }, 6: { penas: 5, comprimento: 34, camadas: 2 }, 7: { penas: 5, comprimento: 36, camadas: 2 },
};
const BRILHOS: [number, number, number][] = [[42, 30, 5], [84, 74, 4], [90, 18, 6], [24, 72, 4]];
/** viewBox com folga para as asas e a sombra. */
const VB = { x: -12, y: -8, w: 144, h: 140 };

export function BadgeConquista({ icone, nivel, paleta, estado = 'acesa', tamanho = 72, titulo, celebrar = false }: BadgeConquistaProps) {
  const g = ids(useId());
  const { reduzido } = useMotionSafe();
  const acesa = estado === 'acesa';
  const t = TONS_LOCAIS;
  const n = Math.min(7, Math.max(1, nivel)) as Nivel;
  const destaque = acesa ? (paleta === 'amarelo' ? '#FF7A1F' : '#FFB516') : t.medio;
  const desenho = ICONES[icone] ?? ICONES.medalha;
  const nBrilhos = !acesa ? 0 : n >= 5 ? 4 : n >= 3 ? 3 : 2;
  const animar = celebrar && acesa && !reduzido;
  const rotulo = `Conquista ${titulo}, nível ${n}, ${acesa ? 'conquistada' : 'bloqueada'}`;

  const svg = (
    <svg viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`} width="100%" height="100%" role="img" aria-label={rotulo} style={{ display: 'block', overflow: 'visible', ...estiloTons(acesa ? paleta : 'cinza') }}>
      <defs>
        <Grad id={g('m')} de="#FFFFFF" meio={t.claro} para={t.medio} />
        <Grad id={g('i')} de={t.medio} para={t.escuro} x2={0.4} />
        <Grad id={g('a')} de="#FFFFFF" para={t.claro} x1={1} x2={0} y2={0.8} />
        <Grad id={g('f')} de={t.medio} para={t.escuro} x2={0} />
        <Grad id={g('c')} de="#FFFFFF" para={acesa ? t.claro : '#C9CCE0'} />
        <Grad id={g('o')} de="#FFF3B0" para="#F5A623" />
        <PadraoLosangos id={g('p')} />
        {animar && <clipPath id={g('clip')}><path d={ESCUDO} /></clipPath>}
      </defs>
      <ellipse cx={60} cy={124} rx={30} ry={5} fill="#000000" opacity={0.28} />
      <g id={g('asa')}><Asa x={35} y={46} lado={-1} tons={t} fill={`url(#${g('a')})`} opcoes={ASAS[n]} contorno={t.escuro} /></g>
      {/* a asa direita é o espelho da esquerda (metade do SVG) */}
      <use href={`#${g('asa')}`} transform="matrix(-1 0 0 1 120 0)" />
      <Escudo moldura={`url(#${g('m')})`} miolo={`url(#${g('i')})`} contorno={t.escuro} padrao={`url(#${g('p')})`} ornamento={n >= 5} />
      {n === 7 && <Coroa x={60} y={6} fill={acesa ? `url(#${g('o')})` : t.claro} contorno={acesa ? '#9A5A00' : t.escuro} />}
      {/* sombra do ícone: a mesma figura, escurecida e deslocada (sem desenhar duas vezes) */}
      <use href={`#${g('ic')}`} transform="translate(1.5 3)" style={{ filter: 'brightness(0)', opacity: 0.35 }} />
      <g id={g('ic')} transform="translate(60 56) rotate(-15)">{desenho({ corpo: `url(#${g('c')})`, detalhe: t.escuro, destaque })}</g>
      <Fita nivel={n} fill={`url(#${g('f')})`} dobra={t.escuro} contorno={t.escuro} texto={tamanho >= 56} />
      {animar && (
        <g clipPath={`url(#${g('clip')})`}>
          <motion.rect x={0} y={-10} width={22} height={130} fill="#FFFFFF" opacity={0.45} transform="skewX(-20)"
            initial={{ x: -20 }} animate={{ x: 150 }} transition={{ duration: 0.9, delay: 0.35, ease: 'easeInOut' }} />
        </g>
      )}
      {BRILHOS.slice(0, nBrilhos).map(([x, y, r], i) => animar
        ? <motion.g key={i} initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0.3, 1] }} transition={{ duration: 1.2, delay: 0.3 + i * 0.15 }}><Brilho x={x} y={y} r={r} /></motion.g>
        : <Brilho key={i} x={x} y={y} r={r} />)}
    </svg>
  );

  const estilo = { width: `calc(${tamanho}px * var(--escala, 1))`, aspectRatio: `${VB.w} / ${VB.h}`, flex: 'none' as const };
  if (!animar) return <span style={{ ...estilo, display: 'inline-block' }}>{svg}</span>;
  return (
    <motion.span style={{ ...estilo, display: 'inline-block' }} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: [0.6, 1.1, 1], opacity: 1 }} transition={{ duration: 0.5, ease: 'easeOut' }}>
      {svg}
    </motion.span>
  );
}
