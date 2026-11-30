import { rota } from '@/lib/api';
import { MATERIA_IDS } from '@/lib/trilha/materias';

/** Catálogo da prática livre: tudo que tem exercício publicado, sem bloqueio da trilha. */
export const GET = rota(async x => {
  const { c, user } = x;
  const [mods, licoes, contagem, habs, dom] = await Promise.all([
    c.modulos.find({}).sort({ materia: 1, ano: 1, posicao: 1 }).toArray(),
    c.licoes.find({ status: 'publicado' }, { projection: { titulo: 1, moduloId: 1, posicao: 1 } }).sort({ posicao: 1 }).toArray(),
    c.exercicios.aggregate<{ _id: { m: string; l: string; h: string }; n: number; g: number }>([
      { $match: { status: 'publicado', flagged: false, tipo: { $ne: 'dissertativa' } } },
      { $group: { _id: { m: '$moduloId', l: '$licaoId', h: '$habilidade' }, n: { $sum: 1 }, g: { $sum: { $cond: [{ $eq: ['$tipo', 'gerado'] }, 1, 0] } } } },
    ]).toArray(),
    c.habilidades.find({}).toArray(),
    c.dominio.find({ userId: user._id }).toArray(),
  ]);
  const nomeHab = new Map(habs.map(h => [h._id, h.nome]));
  const coroas = new Map(dom.map(d => [d.habilidade, { coroas: d.coroas, precisao: d.ultimos.length ? d.ultimos.filter(Boolean).length / d.ultimos.length : null }]));
  const materias = MATERIA_IDS.map(m => ({
    materia: m,
    total: contagem.filter(k => k._id.m.startsWith(`${m}-`)).reduce((s, k) => s + k.n, 0),
    modulos: mods.filter(md => md.materia === m).map(md => {
      const daqui = contagem.filter(k => k._id.m === md._id);
      const porHab = new Map<string, { n: number; g: number }>();
      for (const k of daqui) { const a = porHab.get(k._id.h) ?? { n: 0, g: 0 }; porHab.set(k._id.h, { n: a.n + k.n, g: a.g + k.g }); }
      return {
        id: md._id, ano: md.ano, posicao: md.posicao, titulo: md.titulo, exercicios: daqui.reduce((s, k) => s + k.n, 0),
        licoes: licoes.filter(l => l.moduloId === md._id).map(l => ({ id: l._id, posicao: l.posicao, titulo: l.titulo, exercicios: daqui.filter(k => k._id.l === l._id).reduce((s, k) => s + k.n, 0) })),
        habilidades: [...porHab].map(([id, v]) => ({ id, nome: nomeHab.get(id) ?? id, exercicios: v.n, infinitos: v.g > 0, ...(coroas.get(id) ?? { coroas: 0, precisao: null }) })),
      };
    }).filter(md => md.exercicios > 0),
  }));
  return { materias };
});
