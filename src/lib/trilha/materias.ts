// Matérias da trilha. Cada entrada é uma TRILHA (com progresso próprio); as trilhas se agrupam em 7 ÁREAS.
// Linguagens é uma área com 3 trilhas (Inglês, Espanhol, Francês). O Inglês mantém o id "ing" de antes:
// todo progresso salvo (lições "ing-…", XP, coroas) continua valendo sem migração de dados.
export const MATERIAS = {
  mat: { slug: 'matematica', nome: 'Matemática', curto: 'Mat', icone: 'sigma', area: 'mat', idioma: 'pt' },
  por: { slug: 'portugues', nome: 'Português', curto: 'Por', icone: 'book-open', area: 'por', idioma: 'pt' },
  prog: { slug: 'programacao', nome: 'Programação', curto: 'Prog', icone: 'code', area: 'prog', idioma: 'pt' },
  ing: { slug: 'ingles', nome: 'Inglês', curto: 'EN', icone: 'languages', area: 'ling', idioma: 'en', ttsLang: 'en-US', bandeira: '🇺🇸' },
  esp: { slug: 'espanhol', nome: 'Espanhol', curto: 'ES', icone: 'languages', area: 'ling', idioma: 'es', ttsLang: 'es-ES', bandeira: '🇪🇸' },
  fra: { slug: 'frances', nome: 'Francês', curto: 'FR', icone: 'languages', area: 'ling', idioma: 'fr', ttsLang: 'fr-FR', bandeira: '🇫🇷' },
  ple: { slug: 'portugues-estrangeiros', nome: 'Português para estrangeiros', curto: 'PLE', icone: 'languages', area: 'ling', idioma: 'pt', ttsLang: 'pt-BR', bandeira: '🇧🇷' },
  bio: { slug: 'biologia', nome: 'Biologia', curto: 'Bio', icone: 'leaf', area: 'bio', idioma: 'pt' },
  fis: { slug: 'fisica', nome: 'Física', curto: 'Fís', icone: 'atom', area: 'fis', idioma: 'pt' },
  qui: { slug: 'quimica', nome: 'Química', curto: 'Quím', icone: 'flask-conical', area: 'qui', idioma: 'pt' },
} as const satisfies Record<string, { slug: string; nome: string; curto: string; icone: string; area: string; idioma: 'pt' | 'en' | 'es' | 'fr'; ttsLang?: string; bandeira?: string }>;
export type Materia = keyof typeof MATERIAS;
export const MATERIA_IDS = Object.keys(MATERIAS) as Materia[];
export type Idioma = (typeof MATERIAS)[Materia]['idioma'];

/** Áreas mostradas no seletor (7). Cor em CSS: var(--<id>) para áreas e trilhas. */
export const AREAS = [
  { id: 'mat', nome: 'Matemática', curto: 'Mat', icone: 'sigma', trilhas: ['mat'] },
  { id: 'por', nome: 'Português', curto: 'Por', icone: 'book-open', trilhas: ['por'] },
  { id: 'prog', nome: 'Programação', curto: 'Prog', icone: 'code', trilhas: ['prog'] },
  { id: 'ling', nome: 'Linguagens', curto: 'Ling', icone: 'languages', trilhas: ['ing', 'esp', 'fra', 'ple'] },
  { id: 'bio', nome: 'Biologia', curto: 'Bio', icone: 'leaf', trilhas: ['bio'] },
  { id: 'fis', nome: 'Física', curto: 'Fís', icone: 'atom', trilhas: ['fis'] },
  { id: 'qui', nome: 'Química', curto: 'Quím', icone: 'flask-conical', trilhas: ['qui'] },
] as const satisfies readonly { id: string; nome: string; curto: string; icone: string; trilhas: readonly Materia[] }[];
export type Area = (typeof AREAS)[number]['id'];
export const areaDe = (m: Materia) => AREAS.find(a => (a.trilhas as readonly Materia[]).includes(m))!;

/** Módulos que toda trilha precisa ter completos (as matérias antigas têm mais módulos planejados, que continuam). */
export const MODULES_PER_TRACK = 5;
/** Regex dos ids de conteúdo, gerada a partir das matérias. */
export const RE_MATERIA = MATERIA_IDS.join('|');

export const isMateria = (s: unknown): s is Materia => typeof s === 'string' && s in MATERIAS;
export const materiaPorSlug = (slug: string) => MATERIA_IDS.find(m => MATERIAS[m].slug === slug) ?? null;
export const cor = (m: Materia) => `var(--${m})`;
/** Idioma da trilha (pt nas matérias escolares) e a voz do navegador para ouvir. */
export const idiomaDe = (m: Materia): Idioma => MATERIAS[m].idioma;
export const ttsLangDe = (m: Materia): string | null => ('ttsLang' in MATERIAS[m] ? (MATERIAS[m] as { ttsLang: string }).ttsLang : null);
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
