import { rota } from '@/lib/api';
import { cenariosDoNivel } from '@/lib/ia/trilha';
import { RODIZIO_INGLES } from '@/lib/trilha/materias';
import { diaDaSemana } from '@/lib/gamificacao/regras';
import { palavrasNovasHoje } from '@/lib/trilha/servidor';
import { hasGemini } from '@/lib/gemini';

/** Painel de inglês: cenários do nível, prática do dia, palavras e conversas recentes. */
export const GET = rota(async x => {
  const { c, user, dia, prefs } = x;
  const [conversas, palavrasHoje, devidas, conhecidas, total, hoje] = await Promise.all([
    c.conversas.find({ userId: user._id }).sort({ iniciadaEm: -1 }).limit(8).project({ cenario: 1, nivel: 1, iniciadaEm: 1, terminadaEm: 1, resumo: 1, turnos: { $slice: 0 } }).toArray(),
    palavrasNovasHoje(x),
    c.revisao.countDocuments({ userId: user._id, tipo: 'palavra', vence: { $lte: dia } }),
    c.revisao.countDocuments({ userId: user._id, tipo: 'palavra' }),
    c.palavras.countDocuments(),
    c.atividade.findOne({ userId: user._id, dia }),
  ]);
  return {
    nivel: prefs.nivelIngles, ia: hasGemini(), cenarios: cenariosDoNivel(prefs.nivelIngles), pratica: RODIZIO_INGLES[diaDaSemana(dia)],
    vocabulario: { novasHoje: palavrasHoje, devidas, conhecidas, total, feito: !!hoje?.vocabularioFeito },
    conversas: conversas.map(cv => ({ id: String(cv._id), cenario: cv.cenario, nivel: cv.nivel, em: cv.iniciadaEm, terminada: !!cv.terminadaEm, nota: (cv.resumo as { nota?: number } | null)?.nota ?? null })),
  };
});
