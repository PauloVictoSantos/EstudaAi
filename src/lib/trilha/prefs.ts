// Configurações do aluno (seção 6.5.7 · Configurações). Ficam em users.prefs.
import { z } from 'zod';
import { MATERIA_IDS, type Materia } from './materias';

export const PrefsSchema = z.object({
  fuso: z.string().default('America/Manaus'),
  virada: z.number().int().min(0).max(6).default(3),
  metaDiaria: z.number().int().refine(v => [50, 150, 250].includes(v)).default(150),
  orcamentoMin: z.number().int().min(10).max(180).default(55),
  folga: z.number().int().min(0).max(6).nullable().default(0),
  nivelIngles: z.enum(['A1', 'A2', 'B1', 'B2', 'C1']).default('A1'),
  // matérias do plano do dia, em ordem (1 a 9; o padrão continua com as 4 de antes)
  ordem: z.array(z.enum(MATERIA_IDS as [Materia, ...Materia[]])).min(1).max(MATERIA_IDS.length).refine(o => new Set(o).size === o.length, 'matéria repetida').default(['ing', 'prog', 'mat', 'por']),
  favorita: z.enum(MATERIA_IDS as [Materia, ...Materia[]]).default('mat'),
  lembrete: z.string().regex(/^\d{2}:\d{2}$/).default('07:30'),
  som: z.boolean().default(true),
  /** Reduzir animações (além do prefers-reduced-motion do sistema): mostra só o estado final. */
  reduzirAnimacoes: z.boolean().default(false),
  fonte: z.number().int().refine(v => [100, 115, 130].includes(v)).default(100),
  livre: z.boolean().default(false),
  /** Maratona: várias lições da mesma matéria no mesmo dia, sem o teto semanal nem o corte pelo tempo do dia. */
  maratona: z.boolean().default(false),
  inglesIntenso: z.boolean().default(false),
});
export type Prefs = z.infer<typeof PrefsSchema>;
export const prefsPadrao = (): Prefs => PrefsSchema.parse({});
export const lerPrefs = (p: unknown): Prefs => {
  const r = PrefsSchema.safeParse(p ?? {});
  return r.success ? r.data : prefsPadrao();
};
