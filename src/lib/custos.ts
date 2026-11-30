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

export const tetoDiarioUSD = () => Number(process.env.AI_DAILY_CAP_USD ?? '0.50');

/** Limites por recurso (seção 13.1). */
export const LIMITES = { nao_entendi: 10, dissertativa: 20, redacao: 1, audio: 5, conversa_falas: 120, revisao_codigo: 30 } as const;
