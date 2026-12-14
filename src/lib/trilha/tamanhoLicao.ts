// Tamanho dinâmico das lições: quantas questões cabem numa sessão, quanto tempo ela leva e onde dividir.
// Funções puras (sem banco), usadas pelo validador, pelo carregamento do conteúdo e pelo relatório de proposta.
// Referência: 8 questões por sessão, nunca um limite obrigatório. Nada aqui muda IDs ou divide lição sozinho.

export type Complexidade = 'revisao' | 'simples' | 'intermediario' | 'complexo';

/** Faixa recomendada de questões por complexidade. */
export const FAIXAS: Record<Complexidade, [number, number]> = {
  revisao: [5, 8],
  simples: [6, 8],
  intermediario: [8, 10],
  complexo: [10, 12],
};
export const QUESTOES_REFERENCIA = 8;
/** Abaixo disso a lição fica curta demais para fixar; acima, a sessão cansa. Ambos só geram aviso. */
export const MIN_QUESTOES_LICAO = 5;
export const MAX_QUESTOES_LICAO = 12;

/** Segundos médios por tipo de questão, quando a questão não traz o próprio tempo estimado. */
const SEGUNDOS_POR_TIPO: Record<string, number> = {
  escolha: 40, vf: 25, lacuna: 50, numerica: 75, ordenar: 60, pares: 60, classificar: 60, ponto: 45, grafico: 75,
  dissertativa: 180, codigo: 180, falar: 45, gerado: 60,
};
const SEGUNDOS_POR_DIFICULDADE = [0, -10, 0, 10, 20, 30]; // índice = dificuldade 1–5

export interface QuestaoTamanho { tipo: string; dificuldade?: number; etapa?: number; revisao?: boolean; meta?: { tempo_estimado_segundos?: number } }

/** Segundos estimados de uma questão: o tempo da origem, se houver; senão tipo + ajuste pela dificuldade. */
export function segundosDaQuestao(q: QuestaoTamanho): number {
  if (q.meta?.tempo_estimado_segundos) return q.meta.tempo_estimado_segundos;
  return Math.max(15, (SEGUNDOS_POR_TIPO[q.tipo] ?? 50) + (SEGUNDOS_POR_DIFICULDADE[q.dificuldade ?? 2] ?? 0));
}

/** Minutos da sessão: leitura da teoria (~200 palavras/min, mínimo 2) + questões; arredondado para cima, mínimo 3. */
export function minutosEstimados(questoes: QuestaoTamanho[], palavrasTeoria = 0): number {
  const seg = questoes.reduce((s, q) => s + segundosDaQuestao(q), 0) + Math.max(120, (palavrasTeoria / 200) * 60);
  return Math.max(3, Math.ceil(seg / 60));
}

/** Complexidade da lição: revisão se a maioria das questões revisa; senão pela dificuldade média e peso dos tipos longos. */
export function complexidadeDe(questoes: QuestaoTamanho[]): Complexidade {
  if (!questoes.length) return 'simples';
  if (questoes.filter(q => q.revisao).length * 2 > questoes.length) return 'revisao';
  const dif = questoes.reduce((s, q) => s + (q.dificuldade ?? 2), 0) / questoes.length;
  const longas = questoes.filter(q => ['dissertativa', 'codigo', 'numerica', 'grafico'].includes(q.tipo)).length / questoes.length;
  if (dif >= 3 || longas >= 0.4) return 'complexo';
  if (dif >= 2.2 || longas >= 0.2) return 'intermediario';
  return 'simples';
}

export type Diagnostico = 'curta' | 'ok' | 'longa';
export function diagnostico(n: number): Diagnostico {
  return n < MIN_QUESTOES_LICAO ? 'curta' : n > MAX_QUESTOES_LICAO ? 'longa' : 'ok';
}

/**
 * Proposta de divisão de uma lição longa em partes consecutivas (a ordem nunca muda).
 * Corta na fronteira entre etapas quando ela fica a até 2 questões do ponto de equilíbrio, para não separar
 * questões do mesmo bloco; senão corta no ponto de equilíbrio (partes de tamanho parecido). Devolve [n] (sem divisão) se a lição cabe.
 * Lição que o autor marcou como indivisível fica inteira, mesmo acima de 12.
 */
export function propostaDeDivisao(questoes: QuestaoTamanho[], opts: { indivisivel?: boolean; max?: number } = {}): number[] {
  const n = questoes.length, max = opts.max ?? MAX_QUESTOES_LICAO;
  if (opts.indivisivel || n <= max) return [n];
  const partes = Math.ceil(n / max), alvo = n / partes;
  // fronteiras naturais: índices onde a etapa muda
  const fronteiras: number[] = [];
  for (let i = 1; i < n; i++) if ((questoes[i].etapa ?? 0) !== (questoes[i - 1].etapa ?? 0)) fronteiras.push(i);
  const cortes: number[] = [];
  let inicio = 0;
  for (let p = 1; p < partes; p++) {
    const ideal = Math.round(alvo * p);
    // fronteira mais próxima do ideal que deixe as duas partes dentro de [MIN, max]
    const validas = fronteiras.filter(f => f - inicio >= MIN_QUESTOES_LICAO && f - inicio <= max && n - f >= MIN_QUESTOES_LICAO && n - f <= max * (partes - p));
    const escolhida = validas.filter(f => Math.abs(f - ideal) <= 2).sort((a, b) => Math.abs(a - ideal) - Math.abs(b - ideal))[0];
    const corte = escolhida ?? Math.min(inicio + max, Math.max(inicio + MIN_QUESTOES_LICAO, ideal, n - max * (partes - p)));
    cortes.push(corte);
    inicio = corte;
  }
  const tamanhos: number[] = [];
  let ant = 0;
  for (const c of [...cortes, n]) { tamanhos.push(c - ant); ant = c; }
  return tamanhos;
}
