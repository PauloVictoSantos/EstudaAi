// Coleções da trilha de 5 anos e da gamificação (seção 9, adaptada para MongoDB).
import type { Db, ObjectId } from 'mongodb';
import { db } from '@/lib/db';
import type { Materia } from './materias';
import type { Status, TipoExercicio } from './conteudo';
import type { BlocoExplicacao, ImagemBloco } from './explicacao';
import type { TipoDia } from '@/lib/gamificacao/regras';

// ---------- conteúdo ----------
export interface ModuloDoc {
  _id: string; materia: Materia; ano: number; posicao: number; titulo: string; descricao: string | null;
  habilidades: string[]; bncc: string[]; cefr: string | null; cenario: string | null; projeto: string | null;
  titulos: string[]; atualizadoEm: Date;
  /** módulo de base/reforço (curriculo.yaml): sempre liberado e fora da sequência de desbloqueio */
  opcional?: boolean;
}
export interface HabilidadeDoc { _id: string; materia: Materia; nome: string; moduloId: string }
export interface LicaoDoc {
  _id: string; moduloId: string; materia: Materia; ano: number; posicao: number; titulo: string; objetivos: string[];
  porQueImporta: string; explicacao: string; exemplo: string; resumo: string[]; minutos: number; habilidades: string[];
  bncc: string[]; cefr: string | null; fonte: string | null; licenca: string | null; status: Status; hash: string; atualizadoEm: Date;
  /** Ícone do nó na trilha (nome de src/components/Icon.tsx). Sem ele, vale a heurística do título (coroas.ts). */
  icone?: string | null;
  /** explicação estruturada (explicacao.ts); lições sincronizadas antes não têm */
  blocos?: BlocoExplicacao[];
}
export interface ExercicioDoc {
  _id: string; licaoId: string | null; moduloId: string; materia: Materia; habilidade: string; tipo: TipoExercicio;
  dificuldade: number; revisao: boolean; posicao: number;
  /** o que pode ir para o navegador */
  publico: { enunciado?: string; audio?: string; frase?: string; alternativas?: string[]; blocos?: string[]; gerador?: string; params?: Record<string, unknown>; linguagem?: string; codigo_inicial?: string; testes_visiveis?: string; testes_ocultos?: string; dicas: string[];
    imagem?: ImagemBloco; imagens?: ImagemBloco[]; audio_url?: string; categorias?: string[]; formato?: 'texto' | 'expressao'; plano?: { min: number; max: number }; referencias?: [number, number, string][];
    regioes?: [number, number, number, number][]; grafico?: { rotulos: string[]; max: number; passo: number } };
  /** gabarito: nunca vai para o navegador antes da resposta */
  gabarito: { correta?: number; erros?: (string | null)[]; resposta?: number | string; tolerancia?: number; respostas?: string[]; blocos?: string[]; referencia?: string; solucao?: string; pares?: [string, string][]; corretas?: number[]; itens?: [string, number][]; pontos?: [number, number][]; valores?: number[]; semantica?: boolean };
  explicacao: string | null; status: Status; flagged: boolean;
  /** metadados pedagógicos da origem (categoria, conceito, tempo estimado, critérios…): só no servidor, não afetam a correção */
  meta?: Record<string, unknown> | null;
}
export interface PalavraDoc { _id: string; word: string; pos: string; meaningPt: string; exampleEn: string; examplePt: string; rank: number; cefr: string; fonte: string; licenca: string }

// ---------- progresso ----------
export interface ProgressoLicaoDoc { userId: ObjectId; licaoId: string; moduloId: string; materia: Materia; status: 'em_andamento' | 'concluida'; precisao: number | null; melhor: number | null; iniciadaEm: Date; concluidaEm: Date | null; diaConclusao: string | null;
  /** Nível interno (0–5, não exibido) e etapas (0–3) da lição; docs antigos não têm ou estão na escala de 5:
   *  ver coroasDe/etapasDe/migrarEtapas em coroas.ts. etapasEscala = 3 marca o valor já na escala nova. */
  coroas?: number; etapas?: number; etapasEscala?: number;
  /** Anti-farm: quantas vezes a lição foi concluída na temporada `t` (o reset começa a contagem de novo). */
  rep?: { t: string; n: number } }
export type ItemExecucao =
  | { k: 'ex'; exercicioId: string; seedBase: number }
  | { k: 'palavra'; palavraId: string; nova: boolean };
export interface ExecucaoDoc {
  _id: ObjectId; userId: ObjectId; tipo: 'licao' | 'revisao' | 'chefao' | 'treino' | 'vocabulario'; refId: string | null;
  /** id gerado no aparelho quando a sessão foi feita offline (evita importar duas vezes) */
  clienteId?: string;
  itens: ItemExecucao[]; dia: string; iniciadaEm: Date; terminadaEm: Date | null; combo: number; maiorCombo: number; diaRuim?: boolean;
  /** Nível do aluno quando a lição começou: define o degrau de XP (15/12/10/5). */
  nivelInicio?: number;
  resultado?: Record<string, unknown>;
}
export interface SubmissaoDoc {
  _id: ObjectId; userId: ObjectId; execucaoId: ObjectId; slot: number; exercicioId: string | null; palavraId?: string; contexto: ExecucaoDoc['tipo'];
  tentativa: number; dicas: number; resposta: unknown; params: Record<string, unknown> | null; correto: boolean; final: boolean; xp: number;
  feedbackIA?: unknown; criadaEm: Date; dia: string;
  /** lacuna semântica: resposta normalizada e o veredito da IA (cache: a mesma resposta não paga IA de novo) */
  respostaNorm?: string; semantica?: boolean;
  /** tempo até responder (ms), medido no aparelho: desempenho e adaptação */
  tempoMs?: number;
  /** 2, 3…: a questão voltou na fila depois de um erro (não conta na nota da lição) */
  repeticao?: number;
}
export interface ItemRevisaoDoc {
  userId: ObjectId; tipo: 'exercicio' | 'habilidade' | 'palavra'; itemId: string; vence: string;
  intervalo: number; ease: number; sequencia: number; lapsos: number; prioridade: number; atualizadoEm: Date;
}
export interface DominioDoc { userId: ObjectId; habilidade: string; coroas: number; ultimos: boolean[]; vencidoNaoFeito?: boolean; atualizadoEm: Date }

// ---------- gamificação ----------
export interface EventoXPDoc { userId: ObjectId; quantia: number; motivo: string; fonteTipo: string; fonteId: string; materia: Materia | null; dia: string; criadoEm: Date }
export interface EventoCristalDoc { userId: ObjectId; quantia: number; motivo: string; fonteId: string; criadoEm: Date }
export interface AtividadeDoc {
  userId: ObjectId; dia: string; xp: number; minutos: number; licoes: number; licoesPorMateria: Partial<Record<Materia, number>>;
  revisaoZerada: boolean; metaCumprida: boolean; conta: boolean; tipo: TipoDia; primeiraAtividade: Date | null; horaLocal: number | null;
  vocabularioFeito?: boolean; inglesFeito?: boolean;
}
export interface StatsDoc {
  _id: ObjectId; xpTotal: number; nivel: number; seq: number; seqMelhor: number; seqAntesQuebra: number | null; ultimaRecuperacao: string | null;
  cristais: number; protetores: number; ultimoDiaAtivo: string | null; marcos: number[]; migradoLegado?: boolean; diaRuimEm?: string | null; atualizadoEm: Date;
  /** Versão da economia (3 = Estratégia de Pontuação; o nível vem só do XP) e o antigo XP de ajuste (sempre 0 agora). */
  economia?: number; xpAjusteNivel?: number;
  /** Temporada (seasonId) e quando ela começou para este perfil: eventos com data anterior não pontuam (dados offline antigos). */
  temporada?: string; temporadaInicioEm?: Date | null; temporadaDia?: string | null;
  /** Divisão da liga semanal (1 = Bronze … 10 = Diamante) e módulos que já pagaram o bônus de 100 diamantes (moduleBonusPaid). */
  divisao?: number; modulosBonusPagos?: string[];
  /** Desde quando as medalhas evolutivas valem para este perfil. Ausente = perfil anterior às medalhas (1ª avaliação é retroativa, sem XP). */
  medalhasEm?: Date;
  /** Energia (GAM-001 §7): valor gravado e referência da recarga. Ausentes = cheio (25); nenhuma migração necessária. */
  energia?: number; energiaEm?: Date;
  contadores: Record<string, number>;
}
/** Livro de energia: gasto (delta < 0, uma vez por motivo+refId), estorno e recarga pela meta. */
export interface EnergiaEventoDoc { userId: ObjectId; delta: number; motivo: string; refId: string; criadoEm: Date; estornadoEm?: Date | null }
/** Participação semanal na liga: grupo de até 30 alunos da mesma divisão e faixa de nível. `resultado` é gravado depois que a semana acaba. */
export interface LigaMembroDoc { userId: ObjectId; semana: string; divisao: number; faixa: number; grupo: string; xp: number; entrouEm: Date; resultado: 'sobe' | 'fica' | 'desce' | 'reset' | null }
export interface LigaGrupoDoc { _id: string; semana: string; divisao: number; faixa: number; n: number; criadoEm: Date }
/** Registro de auditoria das operações de administração (reset de temporada). */
export interface AuditoriaDoc { acao: string; temporada: string; por: string; em: Date; dryRun: boolean; resumo: Record<string, unknown> }
export interface ConquistaUsuarioDoc { userId: ObjectId; conquistaId: string; em: Date }
/** Medalha evolutiva do aluno (GAM-002 = user_achievements): maior tier atingido e maior tier já visto. */
export interface MedalhaUsuarioDoc { userId: ObjectId; medalhaId: string; tier: number; vistoTier: number; atualizadaEm: Date }
/** Histórico de tiers (achievement_events); único por (aluno, medalha, tier) = avaliação idempotente (BR-GAM-029). */
export interface MedalhaEventoDoc { userId: ObjectId; medalhaId: string; tier: number; xp: number; valor: number; retroativo: boolean; em: Date }
export interface MissaoUsuarioDoc { userId: ObjectId; missaoId: string; periodo: string; progresso: number; alvo: number; concluidaEm: Date | null }
export interface ItemUsuarioDoc { userId: ObjectId; itemId: string; em: Date; equipado: boolean }
export interface ChefaoTentativaDoc { _id: ObjectId; userId: ObjectId; moduloId: string; execucaoId: ObjectId; acertos: number; total: number; estrelas: number; dia: string; iniciadaEm: Date; terminadaEm: Date | null }

// ---------- IA, dúvidas, relatos, inglês ----------
export interface DuvidaDoc { _id: ObjectId; userId: ObjectId; licaoId: string | null; exercicioId: string | null; pergunta: string; modo: string; resposta: string; util: boolean | null; modelo: string; criadaEm: Date }
export interface RelatoDoc { _id: ObjectId; userId: ObjectId; licaoId: string | null; exercicioId: string | null; mensagem: string; resolvido: boolean; criadoEm: Date }
export interface ConversaDoc {
  _id: ObjectId; userId: ObjectId; cenario: string; papel: string; nivel: string; modo: 'texto' | 'voz'; palavrasAlvo: string[];
  turnos: { papel: 'user' | 'ai'; texto: string; em: Date }[]; iniciadaEm: Date; terminadaEm: Date | null; resumo: unknown | null;
}
export interface ChamadaIADoc { userId: ObjectId | null; recurso: string; modelo: string; tokensEntrada: number; tokensSaida: number; custoUSD: number; latenciaMs: number; ok: boolean; criadaEm: Date; dia: string }

const g = globalThis as unknown as { _tidx?: Promise<unknown> };

export async function tcols() {
  const d = await db();
  g._tidx ??= indices(d).catch(e => { g._tidx = undefined; throw e; });
  await g._tidx;
  return {
    modulos: d.collection<ModuloDoc>('trilha_modulos'),
    habilidades: d.collection<HabilidadeDoc>('trilha_habilidades'),
    licoes: d.collection<LicaoDoc>('trilha_licoes'),
    exercicios: d.collection<ExercicioDoc>('trilha_exercicios'),
    palavras: d.collection<PalavraDoc>('vocabulario'),
    progresso: d.collection<ProgressoLicaoDoc>('licao_progresso'),
    execucoes: d.collection<ExecucaoDoc>('trilha_execucoes'),
    submissoes: d.collection<SubmissaoDoc>('submissoes'),
    revisao: d.collection<ItemRevisaoDoc>('revisao_itens'),
    dominio: d.collection<DominioDoc>('dominio_habilidades'),
    xp: d.collection<EventoXPDoc>('xp_eventos'),
    cristais: d.collection<EventoCristalDoc>('cristal_eventos'),
    energia: d.collection<EnergiaEventoDoc>('energia_eventos'),
    atividade: d.collection<AtividadeDoc>('atividade_diaria'),
    stats: d.collection<StatsDoc>('user_stats'),
    conquistas: d.collection<ConquistaUsuarioDoc>('user_conquistas'),
    medalhas: d.collection<MedalhaUsuarioDoc>('user_medalhas'),
    medalhaEventos: d.collection<MedalhaEventoDoc>('medalha_eventos'),
    missoes: d.collection<MissaoUsuarioDoc>('user_missoes'),
    itens: d.collection<ItemUsuarioDoc>('user_itens'),
    chefoes: d.collection<ChefaoTentativaDoc>('chefao_tentativas'),
    ligaMembros: d.collection<LigaMembroDoc>('liga_membros'),
    ligaGrupos: d.collection<LigaGrupoDoc>('liga_grupos'),
    auditoria: d.collection<AuditoriaDoc>('auditoria_admin'),
    duvidas: d.collection<DuvidaDoc>('duvidas'),
    relatos: d.collection<RelatoDoc>('relatos_conteudo'),
    conversas: d.collection<ConversaDoc>('conversas_ingles'),
    chamadasIA: d.collection<ChamadaIADoc>('ai_chamadas'),
  };
}
export type TCols = Awaited<ReturnType<typeof tcols>>;

async function indices(d: Db) {
  const c = (n: string) => d.collection(n);
  await Promise.all([
    c('trilha_modulos').createIndex({ materia: 1, ano: 1, posicao: 1 }, { unique: true }),
    c('trilha_licoes').createIndex({ moduloId: 1, posicao: 1 }, { unique: true }),
    c('trilha_licoes').createIndex({ materia: 1, status: 1 }),
    c('trilha_exercicios').createIndex({ licaoId: 1, posicao: 1 }),
    c('trilha_exercicios').createIndex({ habilidade: 1, status: 1, flagged: 1 }),
    c('trilha_exercicios').createIndex({ moduloId: 1, status: 1 }),
    c('vocabulario').createIndex({ rank: 1 }),
    c('licao_progresso').createIndex({ userId: 1, licaoId: 1 }, { unique: true }),
    c('licao_progresso').createIndex({ userId: 1, diaConclusao: 1 }),
    c('trilha_execucoes').createIndex({ userId: 1, iniciadaEm: -1 }),
    c('trilha_execucoes').createIndex({ userId: 1, clienteId: 1 }, { unique: true, partialFilterExpression: { clienteId: { $type: 'string' } } }),
    c('submissoes').createIndex({ execucaoId: 1, slot: 1, tentativa: 1 }, { unique: true }),
    c('submissoes').createIndex({ userId: 1, criadaEm: -1 }),
    c('revisao_itens').createIndex({ userId: 1, tipo: 1, itemId: 1 }, { unique: true }),
    c('revisao_itens').createIndex({ userId: 1, vence: 1 }),
    c('dominio_habilidades').createIndex({ userId: 1, habilidade: 1 }, { unique: true }),
    // idempotência do XP (seção 5.13): o mesmo evento nunca rende XP duas vezes
    c('xp_eventos').createIndex({ userId: 1, motivo: 1, fonteTipo: 1, fonteId: 1 }, { unique: true }),
    c('xp_eventos').createIndex({ userId: 1, dia: 1 }),
    c('cristal_eventos').createIndex({ userId: 1, motivo: 1, fonteId: 1 }, { unique: true }),
    c('energia_eventos').createIndex({ userId: 1, motivo: 1, refId: 1 }, { unique: true, partialFilterExpression: { delta: { $lt: 0 } } }),
    c('atividade_diaria').createIndex({ userId: 1, dia: 1 }, { unique: true }),
    c('user_conquistas').createIndex({ userId: 1, conquistaId: 1 }, { unique: true }),
    c('user_medalhas').createIndex({ userId: 1, medalhaId: 1 }, { unique: true }),
    c('medalha_eventos').createIndex({ userId: 1, medalhaId: 1, tier: 1 }, { unique: true }),
    c('user_missoes').createIndex({ userId: 1, missaoId: 1, periodo: 1 }, { unique: true }),
    c('user_itens').createIndex({ userId: 1, itemId: 1 }, { unique: true }),
    c('chefao_tentativas').createIndex({ userId: 1, moduloId: 1, dia: 1 }),
    c('duvidas').createIndex({ userId: 1, criadaEm: -1 }),
    c('relatos_conteudo').createIndex({ resolvido: 1, criadoEm: -1 }),
    c('conversas_ingles').createIndex({ userId: 1, iniciadaEm: -1 }),
    c('ai_chamadas').createIndex({ userId: 1, dia: 1 }),
    c('liga_membros').createIndex({ userId: 1, semana: 1 }, { unique: true }),
    c('liga_membros').createIndex({ grupo: 1, xp: -1 }),
    c('liga_grupos').createIndex({ semana: 1, divisao: 1, faixa: 1, n: 1 }),
  ]);
}

export const duplicado = (e: unknown) => typeof e === 'object' && e !== null && (e as { code?: number }).code === 11000;
