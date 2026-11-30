import { ObjectId } from 'mongodb';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { corpo, rota } from '@/lib/api';
import { acharCenario, sistemaConversa } from '@/lib/ia/trilha';
import { iaStream } from '@/lib/ia';
import { LIMITES } from '@/lib/custos';
import { novidades, progredirMissao } from '@/lib/gamificacao/motor';
import { ErroTrilha } from '@/lib/trilha/servidor';
import type { Ctx } from '@/lib/gamificacao/motor';

async function carregar(x: Ctx, id: string) {
  if (!ObjectId.isValid(id)) throw new ErroTrilha('NOT_FOUND', 'Conversa não encontrada.', 404);
  const cv = await x.c.conversas.findOne({ _id: new ObjectId(id), userId: x.user._id });
  if (!cv) throw new ErroTrilha('NOT_FOUND', 'Conversa não encontrada.', 404);
  return cv;
}

export const GET = rota(async (x, _req, p) => {
  const cv = await carregar(x, p.id);
  const cen = acharCenario(cv.cenario);
  return { id: String(cv._id), cenario: cen ?? { id: cv.cenario, titulo: cv.cenario, objetivo: '', palavras: cv.palavrasAlvo }, nivel: cv.nivel, turnos: cv.turnos, iniciadaEm: cv.iniciadaEm, terminadaEm: cv.terminadaEm, resumo: cv.resumo };
});

/** Manda uma fala do aluno e devolve a resposta da IA em streaming (texto puro). */
export const POST = rota(async (x, req, p) => {
  const b = await corpo(req, z.object({ texto: z.string().min(1).max(600) }));
  const cv = await carregar(x, p.id);
  if (cv.terminadaEm) throw new ErroTrilha('TERMINADA', 'Esta conversa já terminou.', 409);
  const cen = acharCenario(cv.cenario);
  if (!cen) throw new ErroTrilha('NOT_FOUND', 'Cenário não encontrado.', 404);
  const falasHoje = await x.c.chamadasIA.countDocuments({ userId: x.user._id, recurso: 'conversa', dia: x.agora.toISOString().slice(0, 10) });
  if (falasHoje >= LIMITES.conversa_falas) throw new ErroTrilha('LIMITE_IA', 'Limite de conversa de hoje atingido (cerca de 30 min). Volte amanhã!', 429);
  const turnos = [...cv.turnos, { papel: 'user' as const, texto: b.texto, em: x.agora }];
  await x.c.conversas.updateOne({ _id: cv._id }, { $push: { turnos: turnos[turnos.length - 1] } });
  const nov = novidades();
  await progredirMissao(x, 'fale_ingles', turnos.filter(t => t.papel === 'user').length, 'max', nov);
  const stream = await iaStream({
    userId: x.user._id, recurso: 'conversa', nivel: 'padrao', sistema: sistemaConversa(cen, cv.nivel),
    conteudo: turnos.slice(-30).map(t => ({ role: t.papel === 'user' ? 'user' : 'model', parts: [{ text: t.texto }] })),
  });
  const enc = new TextEncoder();
  let resposta = '';
  const body = new ReadableStream<Uint8Array>({
    async pull(ctrl) {
      try {
        const { value, done } = await stream.next();
        if (done) {
          await x.c.conversas.updateOne({ _id: cv._id }, { $push: { turnos: { papel: 'ai', texto: resposta.trim(), em: new Date() } } });
          ctrl.close(); return;
        }
        resposta += value; ctrl.enqueue(enc.encode(value));
      } catch (e) { ctrl.error(e); }
    },
  });
  return new NextResponse(body, { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } });
});
