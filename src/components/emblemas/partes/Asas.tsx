// Asas em camadas: penas arredondadas em leque, do topo para baixo. `lado` -1 = esquerda, 1 = direita (espelhada).
import type { Tons } from '../config';

const r1 = (n: number) => Math.round(n * 10) / 10;
const pena = (L: number, w: number) => `M0 0C${r1(-L * 0.3)} ${r1(-w)} ${r1(-L * 0.8)} ${r1(-w)} ${r1(-L)} 0C${r1(-L * 0.8)} ${r1(w * 0.7)} ${r1(-L * 0.3)} ${r1(w * 0.8)} 0 0Z`;

export interface OpcoesAsa { penas: number; comprimento: number; camadas: 1 | 2 }

/** Uma asa com o pivô em (x, y). As penas de trás (camada 2) ficam mais longas e mais escuras. */
export function Asa({ x, y, lado, tons, fill, opcoes, contorno }: { x: number; y: number; lado: -1 | 1; tons: Tons; fill: string; opcoes: OpcoesAsa; contorno: string }) {
  const { penas, comprimento: L, camadas } = opcoes;
  const angulos = Array.from({ length: penas }, (_, i) => -38 + (i * 76) / Math.max(1, penas - 1));
  const leque = (fator: number, cor: string, desloc: number) => angulos.map((a, i) => {
    const comp = L * fator * (1 - Math.abs(i - (penas - 1) / 2) / (penas * 1.6));
    return <path key={`${fator}-${i}`} d={pena(comp, 6.5 * fator)} transform={`rotate(${r1(a + desloc)})`} fill={cor} />;
  });
  return (
    <g transform={`translate(${x} ${y}) scale(${-lado} 1)`} stroke={contorno} strokeWidth={1.6} strokeLinejoin="round">
      {camadas === 2 && leque(1.18, tons.escuro, -6)}
      {leque(1, fill, 0)}
    </g>
  );
}
