// Resumo leve do progresso de cada trilha (para o seletor de matéria): lições concluídas, etapas feitas e %.
// Função pura; o servidor só busca os dados (3 consultas para as 9 trilhas, sem montar a trilha inteira).
import { coroasDe, etapasDe, STEPS_PER_LESSON, type ProgressoCoroas } from './coroas';
import { MATERIA_IDS, type Materia } from './materias';

export interface ResumoTrilha {
  materia: Materia; modulos: number; licoes: number; publicadas: number;
  concluidas: number; etapas: number; etapasTotal: number; pct: number;
}

export function resumirTrilhas(
  modulos: { _id: string; materia: Materia; titulos: string[] }[],
  licoes: { _id: string; moduloId: string; materia: Materia }[],
  progresso: (ProgressoCoroas & { licaoId: string; materia: Materia })[],
): Record<Materia, ResumoTrilha> {
  const publicadas = new Map<string, number>();
  for (const l of licoes) publicadas.set(l.moduloId, (publicadas.get(l.moduloId) ?? 0) + 1);
  const existe = new Set(licoes.map(l => l._id));
  const out = {} as Record<Materia, ResumoTrilha>;
  for (const m of MATERIA_IDS) {
    const mods = modulos.filter(x => x.materia === m);
    // mesmo total da trilha (estadoTrilha): títulos planejados ou lições publicadas, o que for maior
    const total = mods.reduce((s, x) => s + (Math.max(x.titulos.length, publicadas.get(x._id) ?? 0) || 16), 0);
    const meus = progresso.filter(p => p.materia === m && existe.has(p.licaoId));
    const concluidas = meus.filter(p => coroasDe(p) >= 1).length;
    const etapas = meus.reduce((s, p) => s + etapasDe(p), 0);
    const etapasTotal = total * STEPS_PER_LESSON;
    out[m] = {
      materia: m, modulos: mods.length, licoes: total, publicadas: licoes.filter(l => l.materia === m).length,
      concluidas, etapas, etapasTotal, pct: etapasTotal ? Math.min(1, etapas / etapasTotal) : 0,
    };
  }
  return out;
}
