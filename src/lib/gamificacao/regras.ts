// Regras de jogo puras (seção 5). Sem banco: tudo aqui é testado em regras.test.ts.

import * as E from './economyConfig';
import { nivelPorXp } from './economia';

/** XP fixo das atividades fora das lições (as lições usam XP por etapa: ver economia.ts). */
export const XP = E.XP_ATIVIDADES;

export const METAS = E.METAS_DIARIAS;
export type MetaNome = keyof typeof METAS;

/** XP de um exercício certo na revisão/treino conforme as dicas já vistas. */
export function xpExercicio(dicas: number) {
  return dicas <= 0 ? XP.primeira : dicas === 1 ? XP.umaDica : XP.maisDicas;
}

/** Bônus de combo: +1 no 3º acerto seguido, +2 no 4º… até +5. */
export const bonusCombo = (seguidos: number) => (seguidos >= E.COMBO_INICIO ? Math.min(E.COMBO_MAX, seguidos - (E.COMBO_INICIO - 1)) : 0);

/** Depois de 3× a meta no mesmo dia, o XP cai pela metade (contra maratonas). */
export const fatorDiario = (xpHoje: number, meta: number) => (xpHoje >= E.LIMITE_DIARIO_MULT * meta ? E.LIMITE_DIARIO_FATOR : 1);

// ---------- níveis: curva em economia.ts (xpToNext) ----------
/** Nível pela curva (só pelo XP: nenhuma migração eleva nível sem XP). */
export function nivelDe(xp: number) {
  const n = nivelPorXp(xp);
  return { ...n, titulo: tituloDo(n.nivel) };
}
export const TITULOS: [number, string, string | null][] = [
  [1, 'Iniciante', null], [5, 'Aprendiz', 'moldura_bronze'], [10, 'Estudante', 'moldura_prata'],
  [20, 'Dedicado', 'moldura_ouro'], [30, 'Veterano', 'tema_veterano'], [40, 'Mestre', 'moldura_animada'], [50, 'Lenda dos 5 Anos', null],
];
export const tituloDo = (n: number) => [...TITULOS].reverse().find(([min]) => n >= min)![1];

// ---------- dia de estudo e sequência (seção 5.4) ----------
/** Dia de estudo 'AAAA-MM-DD' no fuso do aluno, com a virada às `virada` horas (padrão 03:00). */
export function diaDeEstudo(quando: Date, fuso = 'America/Manaus', virada = 3): string {
  const t = new Date(quando.getTime() - virada * 3600e3);
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: fuso, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(t);
  const g = (k: string) => p.find(x => x.type === k)!.value;
  return `${g('year')}-${g('month')}-${g('day')}`;
}
/** Hora local (0–23) no fuso, sem virada: para "estude antes das 8h". */
export function horaLocal(quando: Date, fuso = 'America/Manaus') {
  return Number(new Intl.DateTimeFormat('en-GB', { timeZone: fuso, hour: '2-digit', hourCycle: 'h23' }).format(quando));
}
const DIA = 864e5;
export const somaDias = (iso: string, n: number) => new Date(Date.parse(iso + 'T12:00:00Z') + n * DIA).toISOString().slice(0, 10);
export const diaDaSemana = (iso: string) => new Date(iso + 'T12:00:00Z').getUTCDay();
export const diffDias = (a: string, b: string) => Math.round((Date.parse(a + 'T12:00:00Z') - Date.parse(b + 'T12:00:00Z')) / DIA);
/** Segunda-feira da semana do dia. */
export const segundaDe = (iso: string) => somaDias(iso, -((diaDaSemana(iso) + 6) % 7));

export type TipoDia = 'normal' | 'folga' | 'protegido' | 'dia_ruim';
export interface DiaResumo { conta: boolean; tipo: TipoDia; metaCumprida?: boolean }

/**
 * Sequência atual. Hoje ainda sem estudo não quebra (o dia não terminou).
 * Dias de folga programada e dias protegidos não somam nem quebram.
 */
export function calcularSequencia(dias: Record<string, DiaResumo>, hoje: string, folga: number | null): number {
  let seq = 0;
  for (let i = 0, d = hoje; i < 4000; i++, d = somaDias(d, -1)) {
    const x = dias[d];
    if (x?.conta) { seq++; continue; }
    if (i === 0) continue;
    if (x?.tipo === 'protegido') continue;
    if (folga != null && diaDaSemana(d) === folga) continue;
    break;
  }
  return seq;
}

/** Dias que faltaram (sem estudo, sem folga) entre o último dia que contou e ontem. */
export function diasFaltados(dias: Record<string, DiaResumo>, hoje: string, folga: number | null): string[] {
  const out: string[] = [];
  for (let i = 1, d = somaDias(hoje, -1); i < 60; i++, d = somaDias(d, -1)) {
    const x = dias[d];
    if (x?.conta) return out.reverse();
    if (x?.tipo === 'protegido' || (folga != null && diaDaSemana(d) === folga)) continue;
    out.push(d);
  }
  return []; // nunca estudou nos últimos 60 dias: não há sequência para proteger
}

/** Protetores só são gastos se cobrirem todas as faltas; senão a sequência quebra de qualquer jeito. */
export function usarProtetores(faltas: string[], protetores: number) {
  return faltas.length > 0 && faltas.length <= protetores ? faltas : [];
}

/** Marcos da ofensiva (economyConfig): chama maior e comemoração. */
export const MARCOS_SEQUENCIA: readonly number[] = E.MARCOS_OFENSIVA;
/** Último marco já alcançado (0 se nenhum): define o tamanho da chama. */
export const marcoAtual = (seq: number) => [...MARCOS_SEQUENCIA].reverse().find(m => seq >= m) ?? 0;

/**
 * Estado da chama (seção 5): apagada (sem ofensiva), em risco (amarela pulsante: ainda não estudou hoje)
 * ou garantida (laranja viva: já concluiu uma lição hoje).
 */
export type EstadoChama = 'apagada' | 'em_risco' | 'garantida';
export function estadoChama(seq: number, estudouHoje: boolean): EstadoChama {
  if (estudouHoje) return 'garantida';
  return seq > 0 ? 'em_risco' : 'apagada';
}
export const cristaisDoMarco = (m: number) => E.CRISTAIS_MARCOS.find(([min]) => m >= min)![1];
export const PRECO_PROTETOR = E.PRECO_PROTETOR, MAX_PROTETORES = E.MAX_PROTETORES;
/** Cor da chama: 1–6 laranja, 7–29 vermelha, 30–99 azul, 100+ roxa. */
export const corChama = (s: number) => (s >= 100 ? '#9333ea' : s >= 30 ? '#2563eb' : s >= 7 ? '#dc2626' : '#f97316');

/** Recuperação: sequência quebrou, aluno cumpriu a meta 3 dias seguidos, 1 vez por mês. */
export function podeRecuperar(dias: Record<string, DiaResumo>, hoje: string, ultimaRecuperacao: string | null) {
  if (ultimaRecuperacao && ultimaRecuperacao.slice(0, 7) === hoje.slice(0, 7)) return false;
  return [0, 1, 2].every(i => dias[somaDias(hoje, -i)]?.metaCumprida);
}

// ---------- ligas semanais (seção 6) ----------
export const LIGAS = E.LIGAS;
export type NomeLiga = (typeof E.LIGAS)[number];
/** Nome da divisão (1 = Bronze … 10 = Diamante). */
export const nomeLiga = (divisao: number): NomeLiga => E.LIGAS[Math.max(1, Math.min(E.LIGAS.length, Math.floor(divisao))) - 1];
/** Faixa de nível para formar grupos parecidos: 1–4, 5–9, 10–14, 15+ (devolve o início da faixa). */
export const faixaDeNivel = (nivel: number) => [...E.LIGA_FAIXAS].reverse().find(f => nivel >= f) ?? E.LIGA_FAIXAS[0];

/**
 * Quantos sobem e descem num grupo de n alunos: 7 e 5 num grupo de 30, proporcional nos menores
 * (sempre pelo menos 1 sobe; nunca mais vagas que alunos). A primeira divisão não desce e a última não sobe.
 */
export function vagasDoGrupo(n: number, divisao: number) {
  if (n <= 0) return { sobem: 0, descem: 0 };
  const total = E.LIGA_TAMANHO_GRUPO;
  let sobem = Math.min(E.LIGA_SOBEM, Math.max(1, Math.round((n * E.LIGA_SOBEM) / total)));
  let descem = Math.min(E.LIGA_DESCEM, Math.round((n * E.LIGA_DESCEM) / total));
  if (sobem + descem > n) descem = Math.max(0, n - sobem);
  if (divisao >= E.LIGAS.length) sobem = 0;
  if (divisao <= 1) descem = 0;
  return { sobem, descem };
}

export type Zona = 'sobe' | 'fica' | 'desce';
/** Zona de quem está na posição (1 = primeiro) de um grupo de n. */
export function zonaDaPosicao(posicao: number, n: number, divisao: number): Zona {
  const { sobem, descem } = vagasDoGrupo(n, divisao);
  return posicao <= sobem ? 'sobe' : posicao > n - descem ? 'desce' : 'fica';
}
/** Divisão da semana seguinte. */
export const proximaDivisao = (divisao: number, zona: Zona) => Math.max(1, Math.min(E.LIGAS.length, divisao + (zona === 'sobe' ? 1 : zona === 'desce' ? -1 : 0)));

/** Ordem do grupo: mais XP na semana; empate → quem entrou primeiro. */
export const ordemLiga = (a: { xp: number; entrouEm: Date | number }, b: { xp: number; entrouEm: Date | number }) => b.xp - a.xp || +a.entrouEm - +b.entrouEm;

// ---------- chefão e coroas ----------
/** Estrelas do chefão: 11, 13 e 15 de 15 (proporcional se houver menos questões). */
export function estrelasChefao(acertos: number, total: number) {
  if (total <= 0) return 0;
  if (acertos >= total) return 3;
  if (acertos >= Math.ceil((13 / 15) * total)) return 2;
  if (acertos >= Math.ceil((11 / 15) * total)) return 1;
  return 0;
}
export const xpChefao = (estrelas: number) => (estrelas > 0 ? XP.chefao + XP.chefaoEstrela * estrelas : 0);

export const coroas = (sequencia: number) => Math.max(0, Math.min(5, sequencia));

/** Lição concluída: ≥ 70% de acerto contando o que foi resolvido em até 2 tentativas. */
export const LIMIAR_LICAO = 0.7;

// ---------- energia / raio (GAM-001 §7) ----------
export const ENERGIA_MAX = E.ENERGIA_MAX;
const RECARGA_MS = E.ENERGIA_RECARGA_MIN * 60e3;

/** Energia gravada: valor e o instante de referência da recarga. Campos ausentes = aluno novo (cheio). */
export interface EnergiaGravada { energia?: number | null; energiaEm?: Date | null }
export interface EnergiaCalculada {
  valor: number;
  /** Novo instante de referência: guarda os minutos já acumulados para o próximo +1. */
  em: Date;
  /** Quando ganha o próximo +1; null se está cheio. */
  proximaRecarga: Date | null;
}

/**
 * Cálculo preguiçoso (BR-GAM-021): energia_agora = min(25, energia + floor((agora − em) / 20 min)).
 * A referência avança só pelos +1 inteiros, para não perder os minutos parciais.
 */
export function energiaAgora(g: EnergiaGravada | null | undefined, agora: Date): EnergiaCalculada {
  const base = g?.energia, em = g?.energiaEm;
  if (base == null || em == null) return { valor: ENERGIA_MAX, em: agora, proximaRecarga: null };
  const inicio = Math.max(0, Math.min(ENERGIA_MAX, Math.floor(base)));
  if (inicio >= ENERGIA_MAX) return { valor: ENERGIA_MAX, em: agora, proximaRecarga: null };
  const passou = Math.max(0, agora.getTime() - em.getTime()); // relógio que volta não tira energia
  const ganhos = Math.floor(passou / RECARGA_MS);
  const valor = Math.min(ENERGIA_MAX, inicio + ganhos);
  if (valor >= ENERGIA_MAX) return { valor, em: agora, proximaRecarga: null };
  const ref = new Date(em.getTime() + ganhos * RECARGA_MS);
  return { valor, em: ref, proximaRecarga: new Date(ref.getTime() + RECARGA_MS) };
}

/** Depois de gastar `custo` (o chamador já conferiu que dá): estado a gravar. Estando cheio, a recarga começa agora. */
export function energiaDepoisDeGastar(atual: EnergiaCalculada, custo: number, agora: Date): { energia: number; energiaEm: Date } {
  return { energia: atual.valor - custo, energiaEm: atual.valor >= ENERGIA_MAX ? agora : atual.em };
}

export type TipoSessao = 'licao' | 'revisao' | 'chefao' | 'treino' | 'vocabulario';
/** Custo de iniciar a sessão (BR-GAM-002). Refazer lição já concluída não custa. */
export function custoEnergia(tipo: TipoSessao, licaoJaConcluida = false): number {
  if (tipo === 'licao') return licaoJaConcluida ? 0 : E.ENERGIA_CUSTO_LICAO_NOVA;
  if (tipo === 'chefao') return E.ENERGIA_CUSTO_CHEFAO;
  return 0;
}
