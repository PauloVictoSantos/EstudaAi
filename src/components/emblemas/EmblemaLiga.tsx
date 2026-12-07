'use client';
// Emblema de divisão de liga: metal → gema, com mais moldura, cristais, asas e brilho a cada divisão.
// `bloqueada` troca todas as cores pelo cinza-lavanda (mesma silhueta).
import { useId } from 'react';
import { CINZA, visualLiga } from './config';
import { Asa } from './partes/Asas';
import { Brilho } from './partes/Brilho';
import { Cristais, EscudoLiga, GemaFacetada, Medalhao, MolduraRecortada, Perola, Pontas } from './partes/Gema';
import { Grad, ids } from './partes/Grad';

const BRILHOS: [number, number, number][] = [[86, 30, 6], [30, 86, 4], [92, 84, 4], [28, 30, 5]];

export function EmblemaLiga({ divisao, tamanho = 48, bloqueada = false }: { divisao: number; tamanho?: number; bloqueada?: boolean }) {
  const g = ids(useId());
  const v = visualLiga(divisao);
  const cor = (t?: [string, string, string]) => (bloqueada || !t ? CINZA : t);
  const metal = cor(v.metal), gema = cor(v.gema ?? v.metal), asa = cor(v.asa ?? v.metal);
  const contorno = bloqueada ? CINZA[2] : v.metal[2];
  const nAsas = v.asas ?? 0;
  const tonsAsa = { claro: asa[0], medio: asa[1], escuro: asa[2] };
  const petalas = v.borda === 1 ? 0 : v.borda === 2 ? 8 : 12;

  return (
    <svg viewBox="-14 -4 148 128" role="img" aria-label={bloqueada ? `${v.nome} (bloqueada)` : v.nome}
      style={{ width: `calc(${tamanho}px * var(--escala, 1))`, aspectRatio: '148 / 128', display: 'inline-block', flex: 'none', overflow: 'visible' }}>
      <defs>
        <Grad id={g('m')} de={metal[0]} meio={metal[1]} para={metal[2]} />
        <Grad id={g('a')} de="#FFFFFF" para={asa[1]} x1={1} x2={0} y2={0.8} />
        <Grad id={g('p')} de="#FFFFFF" para={metal[1]} />
      </defs>
      <ellipse cx={60} cy={118} rx={28} ry={4} fill="#000000" opacity={0.25} />
      {nAsas > 0 && <>
        <Asa x={30} y={56} lado={-1} tons={tonsAsa} fill={`url(#${g('a')})`} opcoes={{ penas: 2 + nAsas, comprimento: 24 + nAsas * 5, camadas: nAsas >= 2 ? 2 : 1 }} contorno={asa[2]} />
        <Asa x={90} y={56} lado={1} tons={tonsAsa} fill={`url(#${g('a')})`} opcoes={{ penas: 2 + nAsas, comprimento: 24 + nAsas * 5, camadas: nAsas >= 2 ? 2 : 1 }} contorno={asa[2]} />
      </>}
      {v.escudo && <EscudoLiga fill={`url(#${g('m')})`} contorno={contorno} />}
      {v.pontas && <Pontas fill={`url(#${g('m')})`} contorno={contorno} />}
      {petalas > 0 && <MolduraRecortada r={v.forma === 'medalhao' ? 44 : 40} petalas={petalas} fill={`url(#${g('m')})`} contorno={contorno} />}
      {v.cristais && <Cristais fill={gema[0]} contorno={gema[2]} />}
      {v.forma === 'medalhao' && <Medalhao aro={`url(#${g('m')})`} miolo={metal[1]} contorno={contorno} facetada={!!v.facetada} gema={metal} />}
      {v.forma === 'perola' && <Perola fill={`url(#${g('p')})`} contorno={contorno} acento={bloqueada ? undefined : v.acento} />}
      {v.forma === 'gema' && <GemaFacetada tons={gema} contorno={bloqueada ? CINZA[2] : gema[2]} forma={v.facetada === 'hex' ? 'hex' : 'losango'} />}
      {v.acento && v.forma === 'gema' && !bloqueada && <circle cx={60} cy={60} r={5} fill={v.acento} stroke="#FFFFFF" strokeWidth={1.6} />}
      {!bloqueada && BRILHOS.slice(0, v.brilhos ?? 0).map(([x, y, r], i) => <Brilho key={i} x={x} y={y} r={r} />)}
    </svg>
  );
}
