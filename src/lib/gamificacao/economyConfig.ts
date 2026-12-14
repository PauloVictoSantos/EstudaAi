// Economia do app: TODAS as constantes de XP, níveis, diamantes (cristais), loja, ofensiva, ligas e temporada ficam aqui.
// As fórmulas estão em ./economia.ts (funções puras, testadas em economia.test.ts).
// "Diamantes" = os cristais do app (ícone de gema na barra de status).

// ---------- 1. XP por lição (Estratégia de Pontuação e Gamificação, seção 2) ----------
/**
 * XP de uma lição perfeita conforme o nível em que ela COMEÇOU: [a partir do nível, XP].
 * É também o teto: não há bônus de perfeição.
 */
export const XP_DEGRAUS: readonly (readonly [number, number])[] = [[15, 5], [10, 10], [5, 12], [1, 15]];
/** Cada erro na lição multiplica o ganho por este fator (−15% composto). */
export const FATOR_ERRO = 0.85;
/** Cada ajuda (dica) multiplica o ganho por este fator (−25% composto, pesa mais que o erro). */
export const FATOR_AJUDA = 0.75;
/** Ninguém sai de uma lição concluída com menos que isto. */
export const XP_MINIMO_LICAO = 1;
/** Anti-farm: cada conclusão anterior da mesma lição (na temporada) multiplica XP e diamantes por este fator. */
export const FATOR_REPETICAO_LICAO = 0.5;

// ---------- 2. Curva de níveis ----------
// xpToNext(L) = round((NIVEL_BASE + NIVEL_COEF × L^NIVEL_EXPOENTE) × LEVEL_CURVE_SCALE)
export const NIVEL_BASE = 100;
export const NIVEL_COEF = 15;
export const NIVEL_EXPOENTE = 1.3;
/**
 * Curva mantida exatamente como estava antes do ajuste de XP (decisão da seção 3). Qualquer mudança aqui
 * precisa passar pela simulação de economia.test.ts ("simulação da curva").
 */
export const LEVEL_CURVE_SCALE = 0.2;
export const NIVEL_INICIAL = 1;

// ---------- 3. Diamantes (seção 4) ----------
/** Lição concluída pela primeira vez na temporada. Erros e ajuda NÃO reduzem diamantes. */
export const DIAMANTES_LICAO_NOVA = 5;
/** Repetição: max(DIAMANTES_MINIMO_REPETICAO, round(DIAMANTES_LICAO_NOVA × FATOR_REPETICAO_LICAO^r)). */
export const DIAMANTES_MINIMO_REPETICAO = 1;
/** Módulo inteiro concluído: uma única vez por módulo e temporada (flag moduleBonusPaid). */
export const DIAMANTES_MODULO = 100;
/** Subir de nível não dá diamantes (só os itens de nível): a fonte principal são lições e módulos. */
export const DIAMANTES_SUBIDA_NIVEL = 0;

// ---------- 3b. Loja (preços em diamantes) ----------
export const PRECOS_LOJA = {
  protetor: 50,
  moldura_neon: 300, moldura_floresta: 300,
  tema_oceano: 500, tema_por_do_sol: 500,
} as const;

// ---------- 3c. Ofensiva (seção 5) ----------
/** Marcos da ofensiva: chama maior e comemoração. */
export const MARCOS_OFENSIVA = [3, 7, 30, 100, 365] as const;

// ---------- 3d. Ligas (seção 6) ----------
export const LIGAS = ['Bronze', 'Prata', 'Ouro', 'Safira', 'Rubi', 'Esmeralda', 'Ametista', 'Pérola', 'Obsidiana', 'Diamante'] as const;
/** Tamanho máximo do grupo semanal (alunos de níveis parecidos, mesma divisão). */
export const LIGA_TAMANHO_GRUPO = 30;
/** Num grupo cheio: os 7 primeiros sobem e os 5 últimos descem (proporcional em grupos menores). */
export const LIGA_SOBEM = 7;
export const LIGA_DESCEM = 5;
/** Faixas de nível usadas para formar grupos parecidos (as mesmas dos degraus de XP). */
export const LIGA_FAIXAS = [1, 5, 10, 15] as const;

// ---------- 3e. Temporada (seção 9) ----------
/** Id da temporada atual. Trocar o valor NÃO zera nada sozinho: rode scripts/reset-temporada.ts. */
export const TEMPORADA_ATUAL = '2026-T1';
/**
 * Aviso prévio do reset (banner no app). Ligue com a data combinada ANTES de rodar o script e desligue depois.
 * Texto sugerido na seção 9.4 da estratégia.
 */
export const AVISO_TEMPORADA = {
  ativo: false,
  data: '',
  mensagem: 'Estamos começando uma nova temporada com um sistema de pontos mais justo! Sua pontuação, nível e ofensiva voltam ao zero, mas você mantém suas conquistas, molduras e temas comprados. Vamos juntos nessa!',
} as const;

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
export const CRISTAIS_MARCOS: readonly (readonly [number, number])[] = [[365, 100], [100, 50], [30, 30], [7, 15], [0, 5]];
export const PRECO_PROTETOR = PRECOS_LOJA.protetor;
export const MAX_PROTETORES = 2;

// ---------- Energia / raio (GAM-001 §7, BR-GAM-001..004) ----------
/** Máximo de energia; aluno novo começa cheio. */
export const ENERGIA_MAX = 25;
/** +1 de energia a cada ENERGIA_RECARGA_MIN minutos, até o máximo. */
export const ENERGIA_RECARGA_MIN = 20;
/** Custo ao iniciar a sessão: aula nova e avaliação do módulo (chefão). Revisão, prática, vocabulário e refazer aula: 0. */
export const ENERGIA_CUSTO_LICAO_NOVA = 1;
export const ENERGIA_CUSTO_CHEFAO = 3;
