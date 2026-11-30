import { rota } from '@/lib/api';
import { estadoJogo } from '@/lib/gamificacao/motor';
import { segundaDe, somaDias } from '@/lib/gamificacao/regras';
import { pontosFracos } from '@/lib/trilha/servidor';
import { MATERIA_IDS } from '@/lib/trilha/materias';

/** Progresso (seção 6.5.7): XP por semana, mapa de calor, anéis por matéria, pontos fracos e totais. */
export const GET = rota(async x => {
  const { c, user, dia } = x;
  const inicio = somaDias(segundaDe(dia), -52 * 7);
  const [jogo, atividade, fracos, subs, coroas, palavras] = await Promise.all([
    estadoJogo(x),
    c.atividade.find({ userId: user._id, dia: { $gte: inicio } }, { projection: { dia: 1, xp: 1, minutos: 1, conta: 1, tipo: 1 } }).toArray(),
    pontosFracos(x),
    c.submissoes.aggregate<{ _id: null; n: number; ok: number }>([{ $match: { userId: user._id, final: true, palavraId: { $exists: false } } }, { $group: { _id: null, n: { $sum: 1 }, ok: { $sum: { $cond: ['$correto', 1, 0] } } } }]).toArray(),
    c.dominio.aggregate<{ t: number }>([{ $match: { userId: user._id } }, { $group: { _id: null, t: { $sum: '$coroas' } } }]).toArray(),
    c.revisao.countDocuments({ userId: user._id, tipo: 'palavra', sequencia: { $gte: 1 } }),
  ]);
  const porDia = new Map(atividade.map(a => [a.dia, a]));
  const semanas = Array.from({ length: 12 }, (_, i) => {
    const seg = somaDias(segundaDe(dia), -(11 - i) * 7);
    let xp = 0; for (let d = 0; d < 7; d++) xp += porDia.get(somaDias(seg, d))?.xp ?? 0;
    return { semana: seg, xp };
  });
  const calor = Array.from({ length: 53 * 7 }, (_, i) => { const d = somaDias(inicio, i); const a = porDia.get(d); return { dia: d, xp: a?.xp ?? 0, futuro: d > dia }; });
  const materias = [];
  for (const m of MATERIA_IDS) {
    const [total, feitas] = await Promise.all([c.modulos.aggregate<{ t: number }>([{ $match: { materia: m, ano: 1 } }, { $project: { n: { $max: [{ $size: '$titulos' }, 16] } } }, { $group: { _id: null, t: { $sum: '$n' } } }]).toArray(), c.progresso.countDocuments({ userId: user._id, materia: m, status: 'concluida', licaoId: { $regex: `^${m}-1-` } })]);
    materias.push({ materia: m, pct: total[0]?.t ? feitas / total[0].t : 0, feitas, total: total[0]?.t ?? 160 });
  }
  const minutos = atividade.reduce((s, a) => s + (a.minutos ?? 0), 0);
  return {
    jogo, semanas, calor, materias, fracos,
    totais: { horas: Math.round((minutos / 60) * 10) / 10, acerto: subs[0]?.n ? subs[0].ok / subs[0].n : null, respostas: subs[0]?.n ?? 0, recorde: jogo.seqMelhor, coroas: coroas[0]?.t ?? 0, palavras },
  };
});
