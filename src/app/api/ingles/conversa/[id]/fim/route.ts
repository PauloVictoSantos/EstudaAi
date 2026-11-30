import { ObjectId } from 'mongodb';
import { rota } from '@/lib/api';
import { acharCenario, resumirConversa } from '@/lib/ia/trilha';
import { avaliarConquistas, concederXP, incrementar, marcarDia, novidades } from '@/lib/gamificacao/motor';
import { somaDias, XP } from '@/lib/gamificacao/regras';
import { slugify } from '@/lib/trilha/conteudo';
import { ErroTrilha } from '@/lib/trilha/servidor';

/** "Terminar e ver correções": resumo final, XP e as palavras novas viram cartões (seção 10.6). */
export const POST = rota(async (x, _req, p) => {
  if (!ObjectId.isValid(p.id)) throw new ErroTrilha('NOT_FOUND', 'Conversa não encontrada.', 404);
  const cv = await x.c.conversas.findOne({ _id: new ObjectId(p.id), userId: x.user._id });
  if (!cv) throw new ErroTrilha('NOT_FOUND', 'Conversa não encontrada.', 404);
  if (cv.resumo) return { resumo: cv.resumo, novidades: novidades(), xp: 0 };
  const falas = cv.turnos.filter(t => t.papel === 'user');
  if (!falas.length) throw new ErroTrilha('VAZIA', 'Mande pelo menos uma fala antes de terminar.', 409);
  const resumo = await resumirConversa({ userId: x.user._id, nivel: cv.nivel, cenario: acharCenario(cv.cenario)?.titulo ?? cv.cenario, turnos: cv.turnos });
  await x.c.conversas.updateOne({ _id: cv._id }, { $set: { resumo, terminadaEm: x.agora } });
  const nov = novidades();
  const minutos = (x.agora.getTime() - cv.iniciadaEm.getTime()) / 6e4;
  let xp = 0;
  if (falas.length >= 10 || minutos >= 5) {
    xp = await concederXP(x, { quantia: XP.conversa, motivo: 'conversa', fonteTipo: 'conversa', fonteId: String(cv._id), materia: 'ing' }, nov);
    await incrementar(x, 'conversas');
    await avaliarConquistas(x, 'conversa', nov);
  }
  await marcarDia(x, { ingles: true, minutos: Math.min(60, Math.round(minutos)) }, nov);
  // vocabulário novo → cartões para amanhã
  for (const v of resumo.vocabulario_novo.slice(0, 8)) {
    const id = `conv-${slugify(v.word).slice(0, 40)}`;
    await x.c.palavras.updateOne({ _id: id }, { $setOnInsert: { word: v.word, pos: '', meaningPt: v.meaning_pt, exampleEn: v.example_en, examplePt: '', rank: 999999, cefr: cv.nivel, fonte: 'conversa', licenca: 'conteúdo próprio' } }, { upsert: true });
    await x.c.revisao.updateOne({ userId: x.user._id, tipo: 'palavra', itemId: id }, { $setOnInsert: { vence: somaDias(x.dia, 1), intervalo: 0, ease: 2.5, sequencia: 0, lapsos: 0, prioridade: 0, atualizadoEm: x.agora } }, { upsert: true });
  }
  return { resumo, xp, novidades: nov, minimo: { falas: falas.length, minutos: Math.round(minutos) } };
});
