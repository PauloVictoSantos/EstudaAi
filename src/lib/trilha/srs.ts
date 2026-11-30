// Revisão espaçada da trilha (seção 11.2). O caderno de erros do ENEM continua com FSRS (lib/fsrs.ts).
export type Resultado = 'errou' | 'dificil' | 'acertou'; // dificil = acertou com dica
export interface ItemSRS { intervalo: number; ease: number; sequencia: number }

export const novoItem = (): ItemSRS => ({ intervalo: 0, ease: 2.5, sequencia: 0 });

export function agendar(i: ItemSRS, r: Resultado): ItemSRS {
  if (r === 'errou') return { intervalo: 1, ease: Math.max(1.3, round2(i.ease - 0.2)), sequencia: 0 };
  if (r === 'dificil') return { intervalo: Math.max(1, Math.round(i.intervalo * 1.2)), ease: Math.max(1.3, round2(i.ease - 0.15)), sequencia: i.sequencia };
  const intervalo = i.intervalo === 0 ? 1 : Math.round(i.intervalo * i.ease);
  return { intervalo: Math.min(intervalo, 180), ease: Math.min(3.0, round2(i.ease + 0.05)), sequencia: i.sequencia + 1 };
}
const round2 = (x: number) => Math.round(x * 100) / 100;

export const TETO_REVISAO = 40, TETO_DIA_RUIM = 5, TETO_RETORNO = 30;
export const SEGUNDOS_POR_ITEM = 20;
export const PALAVRAS_POR_DIA = 8;
