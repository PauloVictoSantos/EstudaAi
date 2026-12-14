// Preço por 1M de tokens (entrada / saída), em US$ — seção 10.1. Os preços mudam: confira a página oficial
// e ajuste aqui ou em GEMINI_PRECOS (JSON: {"modelo": [entrada, saida]}).
const TABELA: Record<string, [number, number]> = {
  'gemini-3.5-flash-lite': [0.3, 2.5],
  'gemini-3.8-flash': [1.5, 7.5],
  'gemini-4-argon': [4, 20],
  'gemini-3.8-live': [0.75, 4.5],
  'gemini-2.5-flash': [0.3, 2.5],
  'gemini-2.5-flash-lite': [0.1, 0.4],
  'gemini-2.5-pro': [1.25, 10],
};
const PADRAO: [number, number] = [1.5, 7.5]; // modelo desconhecido: estima pelo mais caro dos Flash

function tabela(): Record<string, [number, number]> {
  try { return { ...TABELA, ...(process.env.GEMINI_PRECOS ? JSON.parse(process.env.GEMINI_PRECOS) : {}) }; } catch { return TABELA; }
}

export function custoUSD(modelo: string, entrada: number, saida: number) {
  const [pe, ps] = tabela()[modelo] ?? PADRAO;
  return (entrada * pe + saida * ps) / 1e6;
}

const num = (v: string | undefined, padrao: number) => { const n = Number(v); return Number.isFinite(n) && n >= 0 ? n : padrao; };

/** Teto de gasto por aluno por dia (US$). */
export const tetoDiarioUSD = () => num(process.env.AI_DAILY_CAP_USD, 0.5);
/** Teto do app inteiro por dia, somando todos os alunos: é o que protege a conta/cota do Gemini. */
export const tetoGlobalUSD = () => num(process.env.AI_GLOBAL_DAILY_CAP_USD, 3);
/** Máximo de chamadas ao Gemini por dia no app inteiro (a cota gratuita do Google conta requisições). */
export const tetoGlobalChamadas = () => num(process.env.AI_GLOBAL_DAILY_CALLS, 800);

/**
 * Limites diários por recurso, por aluno (seção 13.1). Ajustáveis sem mexer no código com
 * AI_LIMITES='{"correcao_redacao": 20}'.
 */
const PADRAO_LIMITES = {
  correcao_redacao: 10, // "Correção inteligente" da redação (botão)
  assistente_redacao: 15, // argumentos / proposta / repertório / preencher lacuna
  tema_redacao: 5,
  explicacao_questao: 30, // explicação do erro numa questão do ENEM (fica guardada: a 2ª vez é grátis)
  nao_entendi: 10, dissertativa: 20, audio: 5, conversa_falas: 120, revisao_codigo: 30, escrita_ingles: 2,
  semantica: 60, // veredito de sentido numa lacuna semântica (curto; a mesma resposta fica em cache)
} as const;
export type RecursoIA = keyof typeof PADRAO_LIMITES;
export function limites(): Record<RecursoIA, number> {
  try { return { ...PADRAO_LIMITES, ...(process.env.AI_LIMITES ? JSON.parse(process.env.AI_LIMITES) : {}) }; } catch { return { ...PADRAO_LIMITES }; }
}
/** Compatibilidade: código antigo usa LIMITES.x direto. */
export const LIMITES = new Proxy({} as Record<RecursoIA, number>, { get: (_t, k: string) => limites()[k as RecursoIA] });

/** Nome de cada recurso para o aluno (contador de uso). O da conversa conta falas; o recurso registrado é "conversa". */
export const NOMES_IA: Record<string, string> = {
  correcao_redacao: 'Correção inteligente da redação', assistente_redacao: 'Assistente de redação', tema_redacao: 'Tema novo de redação',
  explicacao_questao: 'Explicação de questão', nao_entendi: '"Não entendi" (tutor)', dissertativa: 'Correção de resposta escrita',
  audio: 'Correção de áudio (inglês)', conversa_falas: 'Falas na conversa em inglês', revisao_codigo: 'Revisão de código', escrita_ingles: 'Correção de texto em inglês',
  semantica: 'Correção pelo sentido (lacunas)',
};
/** Recurso registrado em ai_chamadas → chave do limite. */
export const LIMITE_DO_RECURSO: Record<string, RecursoIA> = { conversa: 'conversa_falas' };
