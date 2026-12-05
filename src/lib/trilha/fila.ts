// Fila de questões de uma sessão (lição, revisão, treino, chefão, vocabulário). Código puro: usado pelo Player
// online e offline, e testado em fila.test.ts.
//  - acertou: sai da fila;
//  - errou: volta no fim da fila (numa nova "rodada"), depois que o aluno vê o feedback;
//  - pulou: vai para o fim da fila, sem contar como erro nem acerto;
//  - dispensou (não dá para responder aqui: sem microfone, sem IA): sai da fila;
//  - a sessão termina quando a fila esvazia;
//  - a mesma questão não aparece duas vezes seguidas, a não ser que seja a única restante.

export interface EntradaFila { slot: number; rodada: number }
export interface Fila {
  pendentes: EntradaFila[];
  total: number; acertos: number; erros: number; puladas: number;
  /** slot mostrado por último (para não repetir em seguida) */
  ultimo: number | null;
}
export type Desfecho = 'acerto' | 'erro' | 'pulo' | 'dispensa';

export function criarFila(slots: number[]): Fila {
  return { pendentes: slots.map(slot => ({ slot, rodada: 1 })), total: slots.length, acertos: 0, erros: 0, puladas: 0, ultimo: null };
}

export const atual = (f: Fila): EntradaFila | null => f.pendentes[0] ?? null;
export const terminou = (f: Fila) => f.pendentes.length === 0;
/** Questões que já saíram da fila (acertadas ou dispensadas), de 0 a 1. */
export const progresso = (f: Fila) => (f.total ? (f.total - new Set(f.pendentes.map(p => p.slot)).size) / f.total : 1);

/**
 * Aplica o desfecho da questão atual e devolve a fila nova (não altera a original).
 * `reinserirErros = false` (chefão): errou também sai da fila.
 */
export function aplicar(f: Fila, desfecho: Desfecho, reinserirErros = true): Fila {
  const [cabeca, ...resto] = f.pendentes;
  if (!cabeca) return f;
  const n: Fila = { ...f, pendentes: resto, ultimo: cabeca.slot };
  if (desfecho === 'acerto') n.acertos++;
  else if (desfecho === 'erro') { n.erros++; if (reinserirErros) n.pendentes = [...resto, { slot: cabeca.slot, rodada: cabeca.rodada + 1 }]; }
  else if (desfecho === 'pulo') { n.puladas++; n.pendentes = [...resto, cabeca]; }
  // dispensa: só sai
  return evitarRepeticao(n);
}

/** Se a próxima for a mesma que acabou de sair e houver outra, troca as duas primeiras. */
function evitarRepeticao(f: Fila): Fila {
  const [a, b, ...resto] = f.pendentes;
  if (a && b && a.slot === f.ultimo) return { ...f, pendentes: [b, a, ...resto] };
  return f;
}
