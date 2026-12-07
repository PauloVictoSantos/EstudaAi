// Ícone central: desenhado numa caixa de -18 a 18, arredondado. Recebe as cores e é desenhado duas vezes pelo
// emblema (sombra deslocada + corpo), o que dá o volume.
import type { ReactNode } from 'react';
export interface CoresIcone { corpo: string; detalhe: string; destaque: string }
export type DesenhoIcone = (c: CoresIcone) => ReactNode;
/** Traço grosso e arredondado para detalhes (nada abaixo de 3 unidades: legível em 48 px). */
export const traco = (cor: string, w = 3.4) => ({ fill: 'none', stroke: cor, strokeWidth: w, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const });
