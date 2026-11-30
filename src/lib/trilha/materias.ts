// As 4 matérias da trilha de 5 anos (seção 2 do documento v2).
export const MATERIAS = {
  mat: { slug: 'matematica', nome: 'Matemática', curto: 'Mat', icone: 'sigma' },
  por: { slug: 'portugues', nome: 'Português', curto: 'Por', icone: 'type' },
  prog: { slug: 'programacao', nome: 'Programação', curto: 'Prog', icone: 'code' },
  ing: { slug: 'ingles', nome: 'Inglês', curto: 'Ing', icone: 'languages' },
} as const;
export type Materia = keyof typeof MATERIAS;
export const MATERIA_IDS = Object.keys(MATERIAS) as Materia[];
export const isMateria = (s: unknown): s is Materia => typeof s === 'string' && s in MATERIAS;
export const materiaPorSlug = (slug: string) => MATERIA_IDS.find(m => MATERIAS[m].slug === slug) ?? null;
export const cor = (m: Materia) => `var(--${m})`;
/** 'mat-1-01-03-e4' → 'mat' */
export const materiaDoId = (id: string): Materia => {
  const m = id.split('-')[0];
  if (!isMateria(m)) throw new Error(`ID sem matéria válida: ${id}`);
  return m;
};
/** 'mat-1-01-03' → 'mat-1-01' */
export const moduloDoId = (licaoId: string) => licaoId.split('-').slice(0, 3).join('-');

/** Rodízio da prática de inglês por dia da semana (seção 11.3). 0 = domingo. */
export const RODIZIO_INGLES: Record<number, { tipo: 'conversa' | 'audio' | 'escrita' | 'vocabulario'; titulo: string; minutos: number } | null> = {
  0: null,
  1: { tipo: 'conversa', titulo: 'Conversa em inglês', minutos: 10 },
  2: { tipo: 'audio', titulo: 'Áudio para correção', minutos: 5 },
  3: { tipo: 'vocabulario', titulo: 'Palavras extras', minutos: 5 },
  4: { tipo: 'conversa', titulo: 'Conversa em inglês', minutos: 10 },
  5: { tipo: 'conversa', titulo: 'Conversa longa', minutos: 15 },
  6: { tipo: 'escrita', titulo: 'Texto semanal em inglês', minutos: 20 },
};
