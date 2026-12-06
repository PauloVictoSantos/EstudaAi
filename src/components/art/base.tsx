'use client';
// Base comum dos assets SVG: <svg role="img"> com <title>, IDs únicos (useId) para gradientes e utilitários de forma.
// Convenção das camadas (luz de cima à esquerda): 1 sombra, 2 corpo, 3 aro, 4 realce. Partes animáveis têm nome
// (data-part="glow" | "sparkle" | "lid" | "core") para testes e para animar de fora.
import { useId } from 'react';
import { motion, type SVGMotionProps } from 'motion/react';

export interface ArtProps {
  /** Lado em px (o desenho é quadrado). */
  size?: number;
  className?: string;
  /** Texto acessível (vira <title> e aria-label). */
  title?: string;
  /** Mude este número para tocar a animação de novo (ex.: ao ganhar). */
  play?: number;
}

export function useGid() {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (nome: string) => `${nome}${id}`;
}

export function Svg({ size = 64, grade = 64, title, className, children, centro = false, ...rest }:
  { size?: number; grade?: number; title: string; className?: string; children: React.ReactNode; centro?: boolean } & Omit<SVGMotionProps<SVGSVGElement>, 'children'>) {
  const vb = centro ? `${-grade / 2} ${-grade / 2} ${grade} ${grade}` : `0 0 ${grade} ${grade}`;
  return (
    <motion.svg width={size} height={size} viewBox={vb} role="img" aria-label={title} className={className} style={{ overflow: 'visible', display: 'inline-block', flexShrink: 0 }} {...rest}>
      <title>{title}</title>
      {children}
    </motion.svg>
  );
}

/** Estrela de n pontas centrada em (cx, cy). */
export function estrela(cx: number, cy: number, R: number, r: number, n = 5) {
  const pts: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (Math.PI / n) * i - Math.PI / 2, raio = i % 2 ? r : R;
    pts.push(`${+(cx + raio * Math.cos(a)).toFixed(1)} ${+(cy + raio * Math.sin(a)).toFixed(1)}`);
  }
  return `M${pts.join('L')}Z`;
}

/** Gradiente linear diagonal (luz de cima à esquerda). */
export function Grad({ id, de, ate, vertical = false }: { id: string; de: string; ate: string; vertical?: boolean }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2={vertical ? 0 : 1} y2="1">
      <stop offset="0" stopColor={de} /><stop offset="1" stopColor={ate} />
    </linearGradient>
  );
}

/** Faísca de 4 pontas. */
export const faisca = (x: number, y: number, r: number) =>
  `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`;

/** Check padrão (grade 64). */
export const CHECK = 'M20 33l8 8 16-17';

/** Cadeado pequeno centrado em (x, y). */
export function Cadeado({ x, y, s = 1, cor }: { x: number; y: number; s?: number; cor: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={cor}>
      <path d="M-6 -3v-4a6 6 0 0 1 12 0v4" fill="none" stroke={cor} strokeWidth="3" />
      <rect x="-8.5" y="-3" width="17" height="13" rx="3" />
    </g>
  );
}
