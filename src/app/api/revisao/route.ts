import { rota } from '@/lib/api';
import { cols } from '@/lib/db';
import { SEGUNDOS_POR_ITEM, TETO_DIA_RUIM, TETO_REVISAO } from '@/lib/trilha/srs';

/** Resumo da fila de revisão de hoje (trilha) e do caderno de erros do ENEM. */
export const GET = rota(async x => {
  const { c, user, dia } = x;
  const por = await c.revisao.aggregate<{ _id: string; n: number }>([{ $match: { userId: user._id, vence: { $lte: dia } } }, { $group: { _id: '$tipo', n: { $sum: 1 } } }]).toArray();
  const n = (t: string) => por.find(p => p._id === t)?.n ?? 0;
  const total = por.reduce((s, p) => s + p.n, 0);
  const st = await c.stats.findOne({ _id: user._id });
  const diaRuim = st?.diaRuimEm === dia;
  const teto = diaRuim ? TETO_DIA_RUIM : TETO_REVISAO;
  const k = await cols();
  const enem = await k.cards.countDocuments({ userId: user._id, 'card.dueAt': { $lte: Date.now() } });
  const proximos = await c.revisao.aggregate<{ _id: string; n: number }>([{ $match: { userId: user._id, vence: { $gt: dia } } }, { $group: { _id: '$vence', n: { $sum: 1 } } }, { $sort: { _id: 1 } }, { $limit: 7 }]).toArray();
  return {
    total, hoje: Math.min(total, teto), teto, diaRuim, exercicios: n('exercicio'), habilidades: n('habilidade'), palavras: n('palavra'),
    minutos: Math.max(1, Math.ceil((Math.min(total, teto) * SEGUNDOS_POR_ITEM) / 60)), excedente: Math.max(0, total - teto),
    zerada: !!(await c.atividade.findOne({ userId: user._id, dia, revisaoZerada: true })), enem, proximos: proximos.map(p => ({ dia: p._id, n: p.n })),
  };
});
