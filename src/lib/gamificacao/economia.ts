// Fórmulas da economia (XP por etapa, curva de níveis, diamantes e migração). Funções puras: sem banco,
// usadas pelo servidor, pelo navegador (prévia imediata do fim de lição) e pelos testes.
import * as E from './economyConfig';
import { STEPS_PER_LESSON } from '@/lib/trilha/coroas';

// ---------- 1. XP por etapa ----------
const perfeita = (erros: number, ajudas: number) => erros <= 0 && ajudas <= 0;

/** m_perf: 0.85^erros × 0.75^ajudas, com piso de 0.20; etapa perfeita = 1.20. */
export function mPerf(erros: number, ajudas: number): number {
  if (perfeita(erros, ajudas)) return E.BONUS_PERFEICAO;
  return Math.max(E.PISO_DESEMPENHO, E.FATOR_ERRO ** Math.max(0, erros) * E.FATOR_AJUDA ** Math.max(0, ajudas));
}

/** m_rep (anti-farm): 0.5^r, nunca abaixo de 0.10. r = quantas vezes a lição já foi concluída antes. */
export const mRep = (r: number) => Math.max(E.PISO_REPETICAO_LICAO, E.FATOR_REPETICAO_LICAO ** Math.max(0, r));

/**
 * m_retry da etapa: média do fator de cada questão (1 se acertou na 1ª rodada, FATOR_RETRY se voltou à fila
 * por erro ou pulo). Etapa sem questões (só leitura) vale 1.
 */
export function mRetry(voltaram: number, questoes: number): number {
  if (questoes <= 0) return 1;
  const v = Math.max(0, Math.min(questoes, voltaram));
  return ((questoes - v) + v * E.FATOR_RETRY) / questoes;
}

export interface Etapa { erros: number; ajudas: number; questoes: number; voltaram: number }

/** XP_etapa = round(XP_BASE × m_perf × m_retry × m_rep). */
export const xpEtapa = (e: Etapa, r: number) => Math.round(E.XP_BASE * mPerf(e.erros, e.ajudas) * mRetry(e.voltaram, e.questoes) * mRep(r));

/** XP de referência de uma lição nova feita sem erros e sem ajuda (para mostrar no plano do dia). */
export const xpLicaoPerfeita = () => STEPS_PER_LESSON * xpEtapa({ erros: 0, ajudas: 0, questoes: 0, voltaram: 0 }, 0);

// ---------- 2. Curva de níveis ----------
/** XP para sair do nível L para o L+1. */
export function xpToNext(L: number, escala: number = E.LEVEL_CURVE_SCALE): number {
  const n = Math.max(E.NIVEL_INICIAL, Math.floor(L));
  return Math.round((E.NIVEL_BASE + E.NIVEL_COEF * n ** E.NIVEL_EXPOENTE) * escala);
}

const cacheAcum = new Map<number, number[]>();
/** XP acumulado para alcançar o nível N (soma de xpToNext de 1 a N−1). Nível 1 = 0. */
export function xpAcumulado(N: number, escala: number = E.LEVEL_CURVE_SCALE): number {
  const alvo = Math.max(E.NIVEL_INICIAL, Math.floor(N));
  let t = cacheAcum.get(escala);
  if (!t) { t = [0, 0]; cacheAcum.set(escala, t); } // t[n] = acumulado para alcançar n
  while (t.length <= alvo) t.push(t[t.length - 1] + xpToNext(t.length - 1, escala));
  return t[alvo];
}

export interface InfoNivel { nivel: number; de: number; ate: number; falta: number; pct: number; noNivel: number; doNivel: number }

/** Nível pela curva. `ajuste` = XP extra só para a curva (migração: ver migrarProgresso). */
export function nivelPorXp(xpTotal: number, ajuste = 0, escala: number = E.LEVEL_CURVE_SCALE): InfoNivel {
  const xp = Math.max(0, xpTotal) + Math.max(0, ajuste);
  let n = E.NIVEL_INICIAL;
  while (xpAcumulado(n + 1, escala) <= xp) n++;
  const de = xpAcumulado(n, escala), ate = xpAcumulado(n + 1, escala);
  return { nivel: n, de, ate, falta: ate - xp, pct: (xp - de) / (ate - de), noNivel: xp - de, doNivel: ate - de };
}

// ---------- 3. Diamantes ----------
/** D_base(L) = 3 + 2 × min(L, 100)/100. */
export const dBase = (L: number) => E.DIAMANTE_BASE + (E.DIAMANTE_EXTRA * Math.min(L, E.DIAMOND_SOFT_CAP_LEVEL)) / E.DIAMOND_SOFT_CAP_LEVEL;
/** f_dif(L): 1 até o nível 100; depois 1 / (1 + 0.05 × (L − 100)). */
export const fDif = (L: number) => (L <= E.DIAMOND_SOFT_CAP_LEVEL ? 1 : 1 / (1 + E.DIAMANTE_QUEDA * (L - E.DIAMOND_SOFT_CAP_LEVEL)));

/** Diamantes_etapa = floor(D_base × f_dif × min(1, m_perf) × m_retry × m_rep); perfeita rende pelo menos 1. */
export function diamantesEtapa(e: Etapa, r: number, L: number): number {
  const v = Math.floor(dBase(L) * fDif(L) * Math.min(1, mPerf(e.erros, e.ajudas)) * mRetry(e.voltaram, e.questoes) * mRep(r));
  const d = Math.max(0, v);
  return perfeita(e.erros, e.ajudas) ? Math.max(E.DIAMANTE_MIN_PERFEITA, d) : d;
}

/** Bônus ao subir para o nível L: grande no começo, cai rápido; mínimo 5 até o 100 e 1 depois. */
export function bonusSubida(L: number): number {
  const v = Math.round(Math.max(E.SUBIDA_MIN, Math.round(E.SUBIDA_BASE * E.SUBIDA_DECAIMENTO ** L)) * fDif(L));
  return Math.max(L <= E.DIAMOND_SOFT_CAP_LEVEL ? E.SUBIDA_MIN : E.SUBIDA_MIN_POS_CAP, v);
}

// ---------- etapas de uma sessão de lição ----------
export interface QuestaoSessao { erros: number; ajudas: number; voltou: boolean }

/** Divide as questões da lição em `n` etapas, em ordem (etapa k = k-ésima fatia das questões). */
export function etapasDaSessao(questoes: QuestaoSessao[], n: number): Etapa[] {
  return Array.from({ length: n }, (_, k) => {
    const fatia = questoes.filter((_, i) => Math.min(n - 1, Math.floor((i * n) / Math.max(1, questoes.length))) === k);
    return {
      erros: fatia.reduce((s, q) => s + Math.max(0, q.erros), 0), ajudas: fatia.reduce((s, q) => s + Math.max(0, q.ajudas), 0),
      questoes: fatia.length, voltaram: fatia.filter(q => q.voltou).length,
    };
  });
}

export interface ResumoEconomia {
  etapas: (Etapa & { xp: number; diamantes: number; perfeita: boolean })[];
  /** Detalhamento do XP (inteiros; base + linhas = xp). */
  base: number; descErros: number; descAjuda: number; bonusPerfeicao: number; descRetry: number; descRepeticao: number;
  xp: number; diamantes: number; vezesAntes: number; dica: string | null;
}

/** Inteiros que somam `total`, o mais perto possível dos valores reais (maior resto). Zero continua zero. */
function arredondarSomando(vals: number[], total: number): number[] {
  const base = vals.map(v => Math.trunc(v));
  let falta = total - base.reduce((s, v) => s + v, 0);
  const ordem = vals.map((v, i) => ({ i, resto: v - Math.trunc(v) })).filter(o => vals[o.i] !== 0);
  ordem.sort((a, b) => (falta > 0 ? b.resto - a.resto : a.resto - b.resto));
  for (let k = 0; falta !== 0 && ordem.length; k = (k + 1) % ordem.length) { base[ordem[k].i] += Math.sign(falta); falta -= Math.sign(falta); }
  return base;
}

/** Fim de lição: XP e diamantes de cada etapa, o detalhamento para a tela e uma dica curta quando o ganho caiu. */
export function resumoDaLicao(etapas: Etapa[], r: number, nivel: number): ResumoEconomia {
  const ets = etapas.map(e => ({ ...e, xp: xpEtapa(e, r), diamantes: diamantesEtapa(e, r, nivel), perfeita: perfeita(e.erros, e.ajudas) }));
  const xp = ets.reduce((s, e) => s + e.xp, 0), diamantes = ets.reduce((s, e) => s + e.diamantes, 0);
  // fatores aplicados em sequência: erros → ajuda (com piso) → perfeição → questões repetidas → lição refeita
  const linhas = [0, 0, 0, 0, 0];
  for (const e of ets) {
    const a0 = E.XP_BASE, a1 = a0 * E.FATOR_ERRO ** e.erros;
    const a2 = e.perfeita ? a0 : a0 * Math.max(E.PISO_DESEMPENHO, E.FATOR_ERRO ** e.erros * E.FATOR_AJUDA ** e.ajudas);
    const a3 = e.perfeita ? a0 * E.BONUS_PERFEICAO : a2;
    const a4 = a3 * mRetry(e.voltaram, e.questoes), a5 = a4 * mRep(r);
    [a1 - a0, a2 - a1, a3 - a2, a4 - a3, a5 - a4].forEach((d, i) => { linhas[i] += d; });
  }
  const base = E.XP_BASE * ets.length;
  const [descErros, descAjuda, bonusPerfeicao, descRetry, descRepeticao] = arredondarSomando(linhas, xp - base);
  const erros = ets.reduce((s, e) => s + e.erros, 0), ajudas = ets.reduce((s, e) => s + e.ajudas, 0), voltaram = ets.reduce((s, e) => s + e.voltaram, 0);
  const dica = ajudas > 0 ? 'Tente sem ajuda para ganhar mais XP.'
    : erros > 0 || voltaram > 0 ? 'Acerte de primeira para ganhar o bônus de perfeição.'
      : r > 0 ? 'Lição refeita rende menos: avance para a próxima para ganhar XP cheio.' : null;
  return { etapas: ets, base, descErros, descAjuda, bonusPerfeicao, descRetry, descRepeticao, xp, diamantes, vezesAntes: r, dica };
}

// ---------- 5. Migração ----------
export interface ProgressoSalvo { xpTotal: number; nivel: number; cristais?: number; economia?: number; xpAjusteNivel?: number | null }
export const VERSAO_ECONOMIA = 2;

/**
 * Passa o progresso para a curva nova sem tirar nada: XP e diamantes ficam iguais e o nível nunca desce.
 * Se a curva nova der um nível menor que o guardado, o nível fica e o aluno começa do 0% dele:
 * o `ajuste` é o XP que falta só para a curva (o XP mostrado continua o mesmo).
 */
export function migrarProgresso(p: ProgressoSalvo): { nivel: number; xpAjusteNivel: number; xpTotal: number; cristais: number | undefined } {
  const pelaCurva = nivelPorXp(p.xpTotal).nivel;
  const nivel = Math.max(pelaCurva, Math.floor(p.nivel || E.NIVEL_INICIAL));
  const xpAjusteNivel = nivel > pelaCurva ? xpAcumulado(nivel) - Math.max(0, p.xpTotal) : 0;
  return { nivel, xpAjusteNivel, xpTotal: p.xpTotal, cristais: p.cristais };
}

/** Ajuste de nível de um progresso salvo (já migrado ou não). */
export const ajusteDe = (p: ProgressoSalvo) => (p.economia === VERSAO_ECONOMIA ? Math.max(0, p.xpAjusteNivel ?? 0) : migrarProgresso(p).xpAjusteNivel);

/** Nível de quem tem este progresso salvo, já na curva nova. */
export const nivelDoProgresso = (p: ProgressoSalvo) => nivelPorXp(p.xpTotal, ajusteDe(p));
