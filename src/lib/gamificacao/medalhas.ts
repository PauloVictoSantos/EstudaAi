// GAM-002 — Medalhas evolutivas: catálogo das 23 medalhas do DS, 7 tiers, estados e regras puras.
// As métricas vêm dos contadores do servidor (user_stats.contadores e seqMelhor; BR-GAM-010). Medalhas cuja métrica
// o app ainda não mede ficam marcadas `emBreve`: aparecem bloqueadas, com o critério, e não são avaliadas.
import type { Contador } from './catalogo';

export type CategoriaMedalha = 'aprendizagem' | 'questoes' | 'consistencia' | 'conhecimento' | 'desafios' | 'programacao' | 'idiomas';
export type EstadoMedalha = 'locked' | 'progress' | 'new' | 'evolving' | 'unlocked';
/** Métrica lida do servidor: um contador de user_stats.contadores ou o recorde de sequência. */
export type MetricaMedalha = Contador | 'seqMelhor';

export interface MedalhaDef {
  id: string; categoria: CategoriaMedalha; nome: string; criterio: string;
  /** limiar de cada tier, do 1 ao 7 (BR-GAM-009) */
  limiares: readonly number[];
  metrica: MetricaMedalha | null;
  emBreve?: boolean;
}

export const CATEGORIAS: Record<CategoriaMedalha, { nome: string; cor: string; icone: string }> = {
  aprendizagem: { nome: 'Aprendizagem', cor: '#58CC02', icone: 'book-open' },
  questoes: { nome: 'Questões', cor: '#1CB0F6', icone: 'circle-help' },
  consistencia: { nome: 'Consistência', cor: '#FFC800', icone: 'calendar' },
  conhecimento: { nome: 'Conhecimento', cor: '#CE82FF', icone: 'lightbulb' },
  desafios: { nome: 'Desafios', cor: '#FF4B4B', icone: 'flag' },
  programacao: { nome: 'Programação', cor: '#4B4B4B', icone: 'braces' },
  idiomas: { nome: 'Idiomas', cor: '#FF9600', icone: 'message-circle' },
};

/** Nome e XP de cada tier (GAM-002 §4). Índice 0 = tier 1. */
export const TIERS = [
  { nome: 'Iniciante', xp: 25 }, { nome: 'Aprendiz', xp: 50 }, { nome: 'Dedicado', xp: 100 }, { nome: 'Avançado', xp: 250 },
  { nome: 'Especialista', xp: 500 }, { nome: 'Mestre', xp: 1000 }, { nome: 'Lendário', xp: 2500 },
] as const;
export type Raridade = 'comum' | 'rara' | 'epica' | 'lendaria';
/** Raridade é função do tier (ADR-017). */
export const raridade = (tier: number): Raridade => tier >= 7 ? 'lendaria' : tier >= 5 ? 'epica' : tier >= 3 ? 'rara' : 'comum';

const UM_A_SETE = [1, 2, 3, 4, 5, 6, 7] as const;
const m = (id: string, categoria: CategoriaMedalha, nome: string, criterio: string, limiares: readonly number[], metrica: MetricaMedalha | null): MedalhaDef =>
  ({ id, categoria, nome, criterio, limiares, metrica, ...(metrica ? {} : { emBreve: true }) });

/** Catálogo inicial (GAM-002 §5). `metrica: null` = o app ainda não mede: medalha "em breve". */
export const MEDALHAS: MedalhaDef[] = [
  m('aprendizagem.estudioso', 'aprendizagem', 'Estudioso', 'Concluir lições', [1, 10, 50, 100, 250, 500, 1000], 'licoes'),
  m('aprendizagem.construtor', 'aprendizagem', 'Construtor', 'Concluir módulos inteiros', [1, 3, 10, 25, 50, 100, 200], 'modulos'),
  m('aprendizagem.formado', 'aprendizagem', 'Formado', 'Concluir uma trilha inteira de uma matéria', [1, 2, 3, 5, 8, 12, 20], 'ano1Concluido'),
  m('questoes.mestre', 'questoes', 'Mestre das Questões', 'Acertar exercícios na primeira tentativa', [1, 10, 50, 100, 500, 1000, 5000], 'acertos'),
  m('consistencia.constancia', 'consistencia', 'Constância', 'Dias seguidos de estudo (recorde)', [1, 3, 7, 15, 30, 100, 365], 'seqMelhor'),
  m('conhecimento.dominio', 'conhecimento', 'Domínio', 'Habilidades dominadas (5 coroas)', [1, 10, 25, 50, 100, 150, 200], 'habilidades5'),
  m('conhecimento.modulo_perfeito', 'conhecimento', 'Módulo perfeito', 'Módulos com todas as habilidades dominadas', [1, 3, 5, 10, 20, 35, 50], null),
  m('conhecimento.especialista', 'conhecimento', 'Especialista', 'Matérias com 80% das habilidades dominadas', UM_A_SETE, null),
  m('desafios.desbravador', 'desafios', 'Desbravador', 'Concluir desafios difíceis', [1, 5, 10, 25, 50, 100, 250], null),
  m('desafios.sob_pressao', 'desafios', 'Sob pressão', 'Acertar questões de dificuldade alta', [10, 25, 50, 100, 250, 500, 1000], null),
  m('desafios.avaliado', 'desafios', 'Avaliado', 'Vencer avaliações de módulo (chefões)', [1, 5, 10, 20, 40, 75, 150], 'chefoes'),
  m('desafios.meta_batida', 'desafios', 'Meta batida', 'Semanas com a meta cumprida em 5 dias', [1, 4, 8, 12, 26, 52, 104], 'semanasMeta'),
  m('desafios.superacao', 'desafios', 'Superação', 'Bater recordes pessoais', [1, 3, 5, 10, 20, 35, 50], null),
  m('programacao.programador', 'programacao', 'Programador', 'Acertar exercícios de programação', [1, 10, 25, 50, 100, 250, 500], 'acertosProg'),
  m('programacao.algoritmista', 'programacao', 'Algoritmista', 'Enviar algoritmos no editor de código', [1, 5, 10, 25, 50, 100, 200], null),
  m('programacao.logico', 'programacao', 'Lógico', 'Acertar desafios de lógica e blocos', [1, 10, 25, 50, 100, 250, 500], null),
  m('programacao.lacos', 'programacao', 'Laços', 'Dominar habilidades de laços', UM_A_SETE, null),
  m('programacao.funcoes', 'programacao', 'Funções', 'Dominar habilidades de funções', UM_A_SETE, null),
  m('programacao.estruturas', 'programacao', 'Estruturas de dados', 'Dominar habilidades de estruturas de dados', UM_A_SETE, null),
  m('idiomas.vocabulario', 'idiomas', 'Vocabulário', 'Palavras estudadas', [1, 25, 100, 250, 500, 1000, 2500], 'palavrasEstudadas'),
  m('idiomas.conversador', 'idiomas', 'Conversador', 'Conversas concluídas', [1, 5, 15, 30, 60, 120, 250], 'conversas'),
  m('idiomas.pronuncia', 'idiomas', 'Pronúncia', 'Atividades de pronúncia', [1, 10, 25, 50, 100, 250, 500], null),
  m('idiomas.ritmo', 'idiomas', 'Ritmo de idiomas', 'Dias seguidos estudando idiomas (recorde)', [3, 7, 15, 30, 60, 100, 365], null),
];
export const medalha = (id: string) => MEDALHAS.find(x => x.id === id);

/** Valor da métrica a partir dos contadores e do recorde de sequência. */
export function valorMetrica(def: MedalhaDef, contadores: Partial<Record<string, number>>, seqMelhor: number) {
  if (!def.metrica) return 0;
  return def.metrica === 'seqMelhor' ? seqMelhor : contadores[def.metrica] ?? 0;
}

/** Maior tier atingido pelo valor (0 = nenhum). Um valor pode pular vários tiers de uma vez (BR-GAM-026). */
export function tierPara(valor: number, limiares: readonly number[]) {
  let t = 0;
  for (let i = 0; i < limiares.length; i++) if (valor >= limiares[i]) t = i + 1;
  return t;
}

/** Progresso até o próximo tier, de 0 a 1: (valor − limiar atual) / (limiar próximo − limiar atual). No tier 7, 1. */
export function progressoProximo(valor: number, tier: number, limiares: readonly number[]) {
  if (tier >= limiares.length) return 1;
  const de = tier === 0 ? 0 : limiares[tier - 1], ate = limiares[tier];
  return Math.max(0, Math.min(1, (valor - de) / (ate - de)));
}

/** Estado da medalha (GAM-002 §6). `vistoTier` = maior tier que o aluno já viu. */
export function estadoMedalha(tier: number, valor: number, vistoTier: number): EstadoMedalha {
  if (tier === 0) return valor > 0 ? 'progress' : 'locked';
  if (tier > vistoTier) return vistoTier === 0 ? 'new' : 'evolving';
  return 'unlocked';
}

/** Tiers novos entre o tier guardado e o atingido; conquistas nunca regridem (BR-GAM-027). */
export function tiersNovos(guardado: number, atingido: number) {
  const r: number[] = [];
  for (let t = guardado + 1; t <= atingido; t++) r.push(t);
  return r;
}

export const XP_DO_TIER = (tier: number) => TIERS[tier - 1]?.xp ?? 0;
