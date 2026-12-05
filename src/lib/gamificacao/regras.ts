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
/** Nível pela curva nova. `ajuste` vem da migração (economia.ts: migrarProgresso), para o nível nunca descer. */
export function nivelDe(xp: number, ajuste = 0) {
  const n = nivelPorXp(xp, ajuste);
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

export const MARCOS_SEQUENCIA = [7, 14, 30, 60, 100, 200, 365, 500, 1000];
export const cristaisDoMarco = (m: number) => E.CRISTAIS_MARCOS.find(([min]) => m >= min)![1];
export const PRECO_PROTETOR = E.PRECO_PROTETOR, MAX_PROTETORES = E.MAX_PROTETORES;
/** Cor da chama: 1–6 laranja, 7–29 vermelha, 30–99 azul, 100+ roxa. */
export const corChama = (s: number) => (s >= 100 ? '#9333ea' : s >= 30 ? '#2563eb' : s >= 7 ? '#dc2626' : '#f97316');

/** Recuperação: sequência quebrou, aluno cumpriu a meta 3 dias seguidos, 1 vez por mês. */
export function podeRecuperar(dias: Record<string, DiaResumo>, hoje: string, ultimaRecuperacao: string | null) {
  if (ultimaRecuperacao && ultimaRecuperacao.slice(0, 7) === hoje.slice(0, 7)) return false;
  return [0, 1, 2].every(i => dias[somaDias(hoje, -i)]?.metaCumprida);
}

// ---------- liga, chefão e coroas ----------
export function liga(diasDeMeta: number) {
  return diasDeMeta >= 6 ? 'Diamante' : diasDeMeta >= 5 ? 'Ouro' : diasDeMeta >= 4 ? 'Prata' : diasDeMeta >= 3 ? 'Bronze' : null;
}
export const proximaLiga = (d: number) => (d >= 6 ? null : { nome: liga(Math.max(3, d + 1))!, faltam: Math.max(3, d + 1) - d });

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
