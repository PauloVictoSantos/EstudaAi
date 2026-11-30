import { ObjectId } from 'mongodb';
import { z } from 'zod';
import { corpo, rota } from '@/lib/api';
import { tutor } from '@/lib/ia/trilha';
import { modelo } from '@/lib/gemini';
import { materiaDoId } from '@/lib/trilha/materias';
import { ErroTrilha } from '@/lib/trilha/servidor';

/** 👍/👎 numa resposta do tutor. 👎 tenta de novo com o modelo forte e marca a lição para melhorar. */
export const POST = rota(async (x, req) => {
  const b = await corpo(req, z.object({ id: z.string(), util: z.boolean() }));
  if (!ObjectId.isValid(b.id)) throw new ErroTrilha('NOT_FOUND', 'Dúvida não encontrada.', 404);
  const d = await x.c.duvidas.findOneAndUpdate({ _id: new ObjectId(b.id), userId: x.user._id }, { $set: { util: b.util } }, { returnDocument: 'after' });
  if (!d) throw new ErroTrilha('NOT_FOUND', 'Dúvida não encontrada.', 404);
  if (b.util) return { ok: true };
  const licao = d.licaoId ? await x.c.licoes.findOne({ _id: d.licaoId }) : null;
  const ex = d.exercicioId ? await x.c.exercicios.findOne({ _id: d.exercicioId }) : null;
  const contexto = [licao && `# ${licao.titulo}\n${licao.explicacao}`, ex && `## Exercício\n${ex.publico.enunciado ?? ''}`].filter(Boolean).join('\n\n');
  const resposta = await tutor({ userId: x.user._id, materia: materiaDoId((d.licaoId ?? d.exercicioId)!), contexto, pergunta: `${d.pergunta}\n(A explicação anterior não ajudou: "${d.resposta.slice(0, 500)}". Explique de um jeito bem diferente.)`, modo: 'simples', historico: [], forte: true });
  const _id = new ObjectId();
  await x.c.duvidas.insertOne({ _id, userId: x.user._id, licaoId: d.licaoId, exercicioId: d.exercicioId, pergunta: d.pergunta, modo: 'segunda_tentativa', resposta, util: null, modelo: modelo('forte'), criadaEm: x.agora });
  return { ok: true, nova: { id: String(_id), resposta } };
});
