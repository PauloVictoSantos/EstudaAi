// Regras de jogo puras (seção 5). Sem banco: tudo aqui é testado em regras.test.ts.

/** Tabela de XP (seção 5.2). */
export const XP = {
  primeira: 5, umaDica: 3, maisDicas: 1,
  licao: 20, licaoPerfeita: 10,
  revisaoZerada: 15, cartoes10: 5,
  conversa: 20, audio: 10, textoIngles: 25,
  redacao: 40, redacaoSuperou: 20,
  chefao: 50, chefaoEstrela: 25,
  projeto: 100, desafioSemanal: 100,
  // atividades do modo ENEM (mantidas da versão anterior)
  questaoEnem: 5, revisaoEnem: 10,
} as const;

export const METAS = { leve: 50, normal: 150, serio: 250 } as const;
export type MetaNome = keyof typeof METAS;

/** XP de um exercício certo conforme as dicas já vistas (tentativas erradas mostram dicas automaticamente). */
export function xpExercicio(dicas: number) {
  return dicas <= 0 ? XP.primeira : dicas === 1 ? XP.umaDica : XP.maisDicas;
}

/** Bônus de combo: +1 no 3º acerto seguido, +2 no 4º… até +5. */
export const bonusCombo = (seguidos: number) => (seguidos >= 3 ? Math.min(5, seguidos - 2) : 0);

/** Depois de 3× a meta no mesmo dia, o XP cai pela metade (contra maratonas). */
export const fatorDiario = (xpHoje: number, meta: number) => (xpHoje >= 3 * meta ? 0.5 : 1);

// ---------- níveis (seção 5.3) ----------
/** XP total para alcançar o nível n = 80·n·(n−1). */
export const xpDoNivel = (n: number) => 80 * n * (n - 1);
export function nivelDe(xp: number) {
  // n(n−1) ≤ xp/80 → n = ⌊(1 + √(1 + xp/20)) / 2⌋
  let n = Math.max(1, Math.floor((1 + Math.sqrt(1 + Math.max(0, xp) / 20)) / 2));
  while (xpDoNivel(n + 1) <= xp) n++;
  while (n > 1 && xpDoNivel(n) > xp) n--;
  const de = xpDoNivel(n), ate = xpDoNivel(n + 1);
  return { nivel: n, de, ate, falta: ate - xp, pct: (xp - de) / (ate - de), titulo: tituloDo(n) };
}
export const TITULOS: [number, string, string | null][] = [
  [1, 'Iniciante', null], [5, 'Aprendiz', 'moldura_bronze'], [10, 'Estudante', 'moldura_prata'],
  [20, 'Dedicado', 'moldura_ouro'], [30, 'Veterano', 'tema_veterano'], [40, 'Mestre', 'moldura_animada'], [50, 'Lenda dos 5 Anos', null],
];
export const tituloDo = (n: number) => [...TITULOS].reverse().find(([min]) => n >= min)![1];
export const CRISTAIS_POR_NIVEL = 20;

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
export const cristaisDoMarco = (m: number) => (m >= 365 ? 100 : m >= 100 ? 50 : m >= 30 ? 30 : 10);
export const PRECO_PROTETOR = 50, MAX_PROTETORES = 2;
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
