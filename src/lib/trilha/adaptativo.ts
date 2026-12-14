// Desafios adaptativos (código puro, testado em fase3.test.ts): a dificuldade-alvo sai do desempenho recente
// na habilidade, e o treino prefere questões perto desse alvo. Sem IA: só a dificuldade (1–5) gravada em cada exercício.

/** Dificuldade-alvo de 1 a 5 pelas últimas tentativas (mais recentes no fim). Com menos de 3 tentativas, 2. */
export function nivelAlvo(ultimos: readonly boolean[]): number {
  const rec = ultimos.slice(-10);
  if (rec.length < 3) return 2;
  const p = rec.filter(Boolean).length / rec.length;
  return Math.min(5, Math.max(1, Math.round(1 + p * 4)));
}

/** Embaralha e depois ordena (estável) pela distância até o alvo: os mais próximos primeiro, sorteados entre si. */
export function ordenarPorNivel<T extends { dificuldade: number }>(lista: readonly T[], alvo: number, embaralhar: (xs: T[]) => T[]): T[] {
  return embaralhar([...lista]).map((e, i) => ({ e, i })).sort((a, b) => Math.abs(a.e.dificuldade - alvo) - Math.abs(b.e.dificuldade - alvo) || a.i - b.i).map(x => x.e);
}

/**
 * Treino personalizado: distribui `qtd` vagas entre as habilidades fracas (as mais fracas primeiro, em rodízio).
 * Devolve a habilidade de cada vaga.
 */
export function vagasPorHabilidade(fracas: readonly string[], qtd: number): string[] {
  if (!fracas.length) return [];
  return Array.from({ length: qtd }, (_, i) => fracas[i % fracas.length]);
}
