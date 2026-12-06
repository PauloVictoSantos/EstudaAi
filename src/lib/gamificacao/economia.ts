// Fórmulas da economia (Estratégia de Pontuação e Gamificação): XP por lição em degraus de nível, divisão nas
// 3 etapas, anti-farm, diamantes, curva de níveis e migração. Funções puras: sem banco, usadas pelo servidor,
// pelo navegador (prévia imediata do fim de lição) e pelos testes. Todas as constantes vêm de economyConfig.ts.
import * as E from './economyConfig';
import { coroasDe, STEPS_PER_LESSON, type ProgressoCoroas } from '@/lib/trilha/coroas';

// ---------- 1. XP por lição ----------
export interface Etapa { erros: number; ajudas: number; questoes: number; voltaram: number }

/** XP_degrau: XP de uma lição perfeita para quem a começou no nível L (15 · 12 · 10 · 5). É o teto. */
export const xpDegrau = (L: number) => E.XP_DEGRAUS.find(([min]) => Math.floor(L) >= min)?.[1] ?? E.XP_DEGRAUS[E.XP_DEGRAUS.length - 1][1];

/** XP = max(1, round(XP_degrau × 0.85^erros × 0.75^ajudas)). */
export function xpDesempenho(degrau: number, erros: number, ajudas: number): number {
  return Math.max(E.XP_MINIMO_LICAO, Math.round(degrau * E.FATOR_ERRO ** Math.max(0, erros) * E.FATOR_AJUDA ** Math.max(0, ajudas)));
}

/** Anti-farm: XP = max(1, round(XP × 0.5^repetições)). r = quantas vezes a lição já foi concluída na temporada. */
export const xpComRepeticao = (xp: number, r: number) => Math.max(E.XP_MINIMO_LICAO, Math.round(xp * E.FATOR_REPETICAO_LICAO ** Math.max(0, r)));

/** XP final de uma lição concluída. */
export const xpLicao = (nivelInicio: number, erros: number, ajudas: number, r: number) => xpComRepeticao(xpDesempenho(xpDegrau(nivelInicio), erros, ajudas), r);

/** Divide um total em `n` inteiros que somam exatamente o total; o resto vai para as primeiras etapas (10 → 4/3/3). */
export function dividirEmEtapas(total: number, n: number = STEPS_PER_LESSON): number[] {
  const t = Math.max(0, Math.round(total)), q = Math.floor(t / n), resto = t - q * n;
  return Array.from({ length: n }, (_, i) => q + (i < resto ? 1 : 0));
}

/** XP de referência de uma lição nova feita sem erros e sem ajuda (para mostrar no plano do dia). */
export const xpLicaoPerfeita = (nivel = E.NIVEL_INICIAL) => xpDegrau(nivel);

/** Diamantes de uma lição concluída: 5 na primeira vez; repetição max(1, round(5 × 0.5^r)). Erros e ajuda não reduzem. */
export const diamantesLicao = (r: number) => (r <= 0 ? E.DIAMANTES_LICAO_NOVA : Math.max(E.DIAMANTES_MINIMO_REPETICAO, Math.round(E.DIAMANTES_LICAO_NOVA * E.FATOR_REPETICAO_LICAO ** r)));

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

/** Nível pela curva, só pelo XP. */
export function nivelPorXp(xpTotal: number, escala: number = E.LEVEL_CURVE_SCALE): InfoNivel {
  const xp = Math.max(0, xpTotal);
  let n = E.NIVEL_INICIAL;
  while (xpAcumulado(n + 1, escala) <= xp) n++;
  const de = xpAcumulado(n, escala), ate = xpAcumulado(n + 1, escala);
  return { nivel: n, de, ate, falta: ate - xp, pct: (xp - de) / (ate - de), noNivel: xp - de, doNivel: ate - de };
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
  /** Detalhamento do XP (inteiros; base + descErros + descAjuda + descRepeticao = xp). */
  nivelInicio: number; base: number; descErros: number; descAjuda: number; descRepeticao: number;
  erros: number; ajudas: number; xp: number; diamantes: number; vezesAntes: number; dica: string | null;
}

/**
 * Fim de lição: XP (pelo degrau do nível em que a lição começou), dividido nas etapas em inteiros que somam o
 * total, diamantes, o detalhamento para a tela e uma dica curta quando o ganho caiu.
 */
export function resumoDaLicao(etapas: Etapa[], r: number, nivelInicio: number): ResumoEconomia {
  const erros = etapas.reduce((s, e) => s + Math.max(0, e.erros), 0), ajudas = etapas.reduce((s, e) => s + Math.max(0, e.ajudas), 0);
  const base = xpDegrau(nivelInicio);
  const comErros = Math.max(E.XP_MINIMO_LICAO, Math.round(base * E.FATOR_ERRO ** erros));
  const desempenho = xpDesempenho(base, erros, ajudas);
  const xp = xpComRepeticao(desempenho, r), diamantes = diamantesLicao(r);
  const xps = dividirEmEtapas(xp, etapas.length), ds = dividirEmEtapas(diamantes, etapas.length);
  const ets = etapas.map((e, k) => ({ ...e, xp: xps[k], diamantes: ds[k], perfeita: e.erros <= 0 && e.ajudas <= 0 }));
  const dica = ajudas > 0 ? 'Tente sem ajuda para ganhar mais XP.'
    : erros > 0 ? 'Acerte de primeira para ganhar o XP cheio.'
      : r > 0 ? 'Lição refeita rende menos: avance para a próxima para ganhar XP cheio.' : null;
  return {
    etapas: ets, nivelInicio, base, descErros: comErros - base, descAjuda: desempenho - comErros, descRepeticao: xp - desempenho,
    erros, ajudas, xp, diamantes, vezesAntes: r, dica,
  };
}

/**
 * Anti-farm: quantas vezes a lição já foi concluída na temporada. Progresso sem o contador (anterior a esta
 * economia) usa o nível interno da lição; o reset da temporada grava { t, n: 0 }.
 */
export function repeticoesDe(p: (ProgressoCoroas & { rep?: { t: string; n: number } }) | null | undefined, temporada: string = E.TEMPORADA_ATUAL): number {
  if (!p) return 0;
  if (p.rep) return p.rep.t === temporada ? Math.max(0, p.rep.n) : 0;
  return coroasDe(p);
}

// ---------- 5. Migração ----------
export interface ProgressoSalvo { xpTotal: number; nivel: number; cristais?: number; economia?: number; xpAjusteNivel?: number | null }
/** 3 = Estratégia de Pontuação: nível sempre pela curva, sem XP de ajuste. */
export const VERSAO_ECONOMIA = 3;

/**
 * Regra da seção 3: nenhuma migração eleva o nível sem o XP correspondente. O nível passa a ser sempre o da
 * curva para o XP guardado (o reset da temporada zera os dois juntos); XP e diamantes não mudam aqui.
 */
export function migrarProgresso(p: ProgressoSalvo): { nivel: number; xpAjusteNivel: number; xpTotal: number; cristais: number | undefined } {
  return { nivel: nivelPorXp(p.xpTotal).nivel, xpAjusteNivel: 0, xpTotal: p.xpTotal, cristais: p.cristais };
}

/** Nível de quem tem este progresso salvo (só pela curva). */
export const nivelDoProgresso = (p: ProgressoSalvo) => nivelPorXp(p.xpTotal);
