// Economia do app: TODAS as constantes de XP, níveis e diamantes (cristais) ficam aqui.
// As fórmulas estão em ./economia.ts (funções puras, testadas em economia.test.ts).
// "Diamantes" = os cristais do app (ícone de gema na barra de status).

// ---------- 1. XP por etapa da lição ----------
/** XP de uma etapa perfeita antes do bônus (cada lição tem STEPS_PER_LESSON = 3 etapas). */
export const XP_BASE = 20;
/** Cada erro na etapa multiplica o ganho por este fator (−15% composto). */
export const FATOR_ERRO = 0.85;
/** Cada ajuda (dica) na etapa multiplica o ganho por este fator (−25% composto, pesa mais que o erro). */
export const FATOR_AJUDA = 0.75;
/** O desempenho nunca derruba o ganho abaixo desta fração do base. */
export const PISO_DESEMPENHO = 0.2;
/** Etapa sem erros e sem ajuda. */
export const BONUS_PERFEICAO = 1.2;
/** Questão que voltou à fila (errou ou pulou) rende esta fração. */
export const FATOR_RETRY = 0.5;
/** Anti-farm: cada conclusão anterior da mesma lição multiplica o ganho por este fator… */
export const FATOR_REPETICAO_LICAO = 0.5;
/** …sem ficar abaixo deste piso. */
export const PISO_REPETICAO_LICAO = 0.1;

// ---------- 2. Curva de níveis ----------
// xpToNext(L) = round((NIVEL_BASE + NIVEL_COEF × L^NIVEL_EXPOENTE) × LEVEL_CURVE_SCALE)
export const NIVEL_BASE = 100;
export const NIVEL_COEF = 15;
export const NIVEL_EXPOENTE = 1.3;
/**
 * Calibrado para o nível 100 sair em ~9 meses de uso diário (~200 XP/dia: 3 lições + revisão),
 * ou ~12 meses na meta "normal" (150 XP/dia). Cálculo no README (seção Economia).
 */
export const LEVEL_CURVE_SCALE = 0.2;
export const NIVEL_INICIAL = 1;

// ---------- 3. Diamantes ----------
/** Diamantes de uma etapa perfeita: D_BASE + D_EXTRA × min(L, cap)/cap (3 → 5 até o nível 100). */
export const DIAMANTE_BASE = 3;
export const DIAMANTE_EXTRA = 2;
/** A partir daqui os diamantes caem (soft cap). */
export const DIAMOND_SOFT_CAP_LEVEL = 100;
/** Queda depois do cap: f_dif(L) = 1 / (1 + DIAMANTE_QUEDA × (L − cap)). */
export const DIAMANTE_QUEDA = 0.05;
/** Etapa perfeita rende pelo menos isto. */
export const DIAMANTE_MIN_PERFEITA = 1;
/** Bônus ao subir para o nível L: max(SUBIDA_MIN, round(SUBIDA_BASE × SUBIDA_DECAIMENTO^L)) × f_dif(L). */
export const SUBIDA_BASE = 100;
export const SUBIDA_DECAIMENTO = 0.97;
export const SUBIDA_MIN = 5;
export const SUBIDA_MIN_POS_CAP = 1;

// ---------- outras fontes (já existiam; só vieram para cá) ----------
/** XP fixo de atividades fora das lições da trilha (revisão, cartões, chefão, redação, ENEM…). */
export const XP_ATIVIDADES = {
  primeira: 5, umaDica: 3, maisDicas: 1, // exercício certo na revisão/treino, conforme as dicas
  revisaoZerada: 15, cartoes10: 5,
  conversa: 20, audio: 10, textoIngles: 25,
  redacao: 40, redacaoSuperou: 20,
  chefao: 50, chefaoEstrela: 25,
  projeto: 100, desafioSemanal: 100,
  questaoEnem: 5, revisaoEnem: 10,
} as const;
/** Combo (revisão/treino): +1 no 3º acerto seguido, +2 no 4º… até COMBO_MAX. */
export const COMBO_INICIO = 3;
export const COMBO_MAX = 5;
/** Metas diárias de XP que o aluno escolhe. */
export const METAS_DIARIAS = { leve: 50, normal: 150, serio: 250 } as const;
/** Depois de LIMITE_DIARIO_MULT × a meta no mesmo dia, o XP vale LIMITE_DIARIO_FATOR (contra maratonas). */
export const LIMITE_DIARIO_MULT = 3;
export const LIMITE_DIARIO_FATOR = 0.5;
/** Diamantes fixos. */
export const CRISTAIS_META_DIARIA = 5;
export const CRISTAIS_CHEFAO_PERFEITO = 30;
/** Diamantes por marco de sequência: [a partir de N dias, diamantes] (do maior para o menor). */
export const CRISTAIS_MARCOS: readonly (readonly [number, number])[] = [[365, 100], [100, 50], [30, 30], [0, 10]];
export const PRECO_PROTETOR = 50;
export const MAX_PROTETORES = 2;
