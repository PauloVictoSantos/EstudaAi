// Configuração única dos emblemas: paletas (3 tons cada, como variáveis CSS em game.css), o visual de cada
// conquista (ícone, nível LV-1…7, paleta) e o visual de cada divisão de liga. Só visual: as regras ficam em
// src/lib/gamificacao (catálogo, ligas, economia).
import { LIGAS } from '@/lib/gamificacao/economyConfig';

export type Paleta = 'roxo' | 'laranja' | 'azul' | 'verdeagua' | 'amarelo' | 'rosa' | 'lima' | 'vermelho';
export interface Tons { claro: string; medio: string; escuro: string }

/** Tons das paletas: lidos das variáveis CSS (--emb-<paleta>-1/2/3), com o valor de reserva aqui. */
export const PALETAS_HEX: Record<Paleta | 'cinza', [string, string, string]> = {
  roxo: ['#C9A6FF', '#8B4DFF', '#4A1FA8'],
  laranja: ['#FFC48A', '#FF7A1F', '#B53D08'],
  azul: ['#9FD0FF', '#2F80FF', '#1340A8'],
  verdeagua: ['#8FF0DC', '#14B89A', '#07655A'],
  amarelo: ['#FFE68A', '#FFB516', '#B86A00'],
  rosa: ['#FFB0DD', '#F2399E', '#97105A'],
  lima: ['#D6F57A', '#6CC21F', '#2F6E0A'],
  vermelho: ['#FFA3A3', '#EE3333', '#8C0F1D'],
  cinza: ['#EEF0F8', '#B9BDD6', '#7C81A6'],
};
export const tons = (p: Paleta | 'cinza'): Tons => {
  const [a, b, c] = PALETAS_HEX[p];
  return { claro: `var(--emb-${p}-1, ${a})`, medio: `var(--emb-${p}-2, ${b})`, escuro: `var(--emb-${p}-3, ${c})` };
};

/** Tons curtos (var(--t1..3)) para usar dentro de um SVG que declara `estiloTons(p)` na raiz: SVG bem menor. */
export const TONS_LOCAIS: Tons = { claro: 'var(--t1)', medio: 'var(--t2)', escuro: 'var(--t3)' };
export const estiloTons = (p: Paleta | 'cinza') => {
  const t = tons(p);
  return { '--t1': t.claro, '--t2': t.medio, '--t3': t.escuro } as Record<string, string>;
};

export type IconeEmblema =
  | 'bussola' | 'livro' | 'balao' | 'radar' | 'play' | 'codigo' | 'prancheta' | 'frasco' | 'carimbo' | 'bandeira'
  | 'microfone' | 'medalha' | 'trofeu' | 'celular' | 'chama' | 'calendario' | 'sol' | 'lua' | 'raio' | 'coroa'
  | 'espadas' | 'fracao' | 'caneta' | 'inseto' | 'capelo' | 'ciclo' | 'segredo';
export type Nivel = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export interface VisualConquista { icone: IconeEmblema; nivel: Nivel; paleta: Paleta }

/**
 * Visual de cada conquista do catálogo (src/lib/gamificacao/catalogo.ts). O nível segue a dificuldade (o prêmio em
 * cristais e o tamanho da meta): 10 cristais → LV-1/2, 20 → LV-2/3, 30 → LV-4/5, 50 → LV-5/6, 100 → LV-7.
 */
export const VISUAL_CONQUISTA: Record<string, VisualConquista> = {
  primeiro_passo: { icone: 'bussola', nivel: 1, paleta: 'roxo' },
  primeira_conversa: { icone: 'balao', nivel: 1, paleta: 'azul' },
  sequencia_7: { icone: 'chama', nivel: 2, paleta: 'laranja' },
  de_volta: { icone: 'ciclo', nivel: 2, paleta: 'rosa' },
  madrugador: { icone: 'sol', nivel: 3, paleta: 'amarelo' },
  coruja: { icone: 'lua', nivel: 3, paleta: 'azul' },
  sem_rodinhas: { icone: 'raio', nivel: 3, paleta: 'lima' },
  revisao_em_dia: { icone: 'prancheta', nivel: 3, paleta: 'verdeagua' },
  sequencia_30: { icone: 'chama', nivel: 4, paleta: 'vermelho' },
  coroa_ouro: { icone: 'coroa', nivel: 4, paleta: 'amarelo' },
  chefao_perfeito: { icone: 'espadas', nivel: 4, paleta: 'vermelho' },
  mestre_fracoes: { icone: 'fracao', nivel: 4, paleta: 'verdeagua' },
  redator: { icone: 'caneta', nivel: 4, paleta: 'rosa' },
  cacador_bugs: { icone: 'inseto', nivel: 4, paleta: 'lima' },
  primeiro_projeto: { icone: 'codigo', nivel: 4, paleta: 'azul' },
  sequencia_100: { icone: 'chama', nivel: 6, paleta: 'roxo' },
  nota_900: { icone: 'trofeu', nivel: 6, paleta: 'amarelo' },
  tagarela: { icone: 'microfone', nivel: 5, paleta: 'rosa' },
  palavras_500: { icone: 'livro', nivel: 5, paleta: 'laranja' },
  ano1_concluido: { icone: 'capelo', nivel: 6, paleta: 'azul' },
  ngsl_completa: { icone: 'livro', nivel: 7, paleta: 'verdeagua' },
  sequencia_365: { icone: 'calendario', nivel: 7, paleta: 'vermelho' },
  lenda: { icone: 'medalha', nivel: 7, paleta: 'roxo' },
};
/** Conquista nova sem visual definido: medalha LV-1 laranja (nunca quebra a tela). */
export const visualConquista = (id: string): VisualConquista => VISUAL_CONQUISTA[id] ?? { icone: 'medalha', nivel: 1, paleta: 'laranja' };

// ---------- ligas ----------

export type FormaLiga = 'medalhao' | 'perola' | 'gema';
export interface VisualLiga {
  nome: string;
  forma: FormaLiga;
  /** metal da moldura; gema (quando houver); asas */
  metal: [string, string, string]; gema?: [string, string, string]; asa?: [string, string, string];
  /** enfeites, do mais simples ao mais rico: a progressão fica óbvia */
  borda: 1 | 2 | 3; cristais?: boolean; pontas?: boolean; asas?: 0 | 1 | 2 | 3; escudo?: boolean; brilhos?: number; acento?: string; facetada?: 'losango' | 'hex';
}
const BRONZE: [string, string, string] = ['#F0B48A', '#B86B3A', '#6E3517'];
const PRATA: [string, string, string] = ['#FFFFFF', '#C3CADB', '#6E7896'];
const OURO: [string, string, string] = ['#FFF0A8', '#FFBE2E', '#A8650A'];

/**
 * As 10 divisões do app (economyConfig.LIGAS), da 1 à 10. Cada uma usa o material do próprio nome; quanto maior a
 * divisão, mais moldura, cristais, asas e brilho.
 */
export const VISUAL_LIGA: VisualLiga[] = [
  { nome: LIGAS[0], forma: 'medalhao', metal: BRONZE, borda: 1 },
  { nome: LIGAS[1], forma: 'medalhao', metal: PRATA, borda: 2, facetada: 'losango' },
  { nome: LIGAS[2], forma: 'medalhao', metal: OURO, borda: 3, facetada: 'losango', brilhos: 1 },
  { nome: LIGAS[3], forma: 'gema', metal: PRATA, gema: ['#A8DAFF', '#2D7BFF', '#122F8C'], borda: 2, cristais: true },
  { nome: LIGAS[4], forma: 'gema', metal: OURO, gema: ['#FFB3BE', '#E8213F', '#760A1C'], borda: 2, cristais: true, brilhos: 1 },
  { nome: LIGAS[5], forma: 'gema', metal: OURO, gema: ['#A6F5C2', '#19B35C', '#09552B'], borda: 3, cristais: true, pontas: true, brilhos: 1 },
  { nome: LIGAS[6], forma: 'gema', metal: PRATA, gema: ['#E6BEFF', '#9A36EC', '#4A1286'], asa: ['#FFFFFF', '#D9C8F5', '#8F79C2'], borda: 3, cristais: true, pontas: true, asas: 1, brilhos: 2 },
  { nome: LIGAS[7], forma: 'perola', metal: ['#FFFFFF', '#DCD5F3', '#8E84BE'], asa: ['#FFFFFF', '#E6E0FA', '#9A90C8'], borda: 3, pontas: true, asas: 2, brilhos: 2, acento: '#FF8FC8' },
  { nome: LIGAS[8], forma: 'gema', metal: OURO, gema: ['#B7A2F0', '#3A2C66', '#0F0B1F'], asa: ['#FFB0B0', '#D9283A', '#6E0A16'], borda: 3, cristais: true, asas: 2, escudo: true, brilhos: 3, facetada: 'hex' },
  { nome: LIGAS[9], forma: 'gema', metal: OURO, gema: ['#FFFFFF', '#D3ECFF', '#5E9AD6'], asa: ['#FFFFFF', '#EEF4FF', '#9DB4D8'], borda: 3, cristais: true, pontas: true, asas: 3, escudo: true, brilhos: 4, acento: '#FF3FA4', facetada: 'hex' },
];
export const visualLiga = (divisao: number) => VISUAL_LIGA[Math.min(10, Math.max(1, Math.round(divisao))) - 1];
export const CINZA = PALETAS_HEX.cinza;
