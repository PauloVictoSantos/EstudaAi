import { ObjectId } from 'mongodb';
import { z } from 'zod';
import { corpo, rota } from '@/lib/api';
import { MODOS_TUTOR, tutor, type ModoTutor } from '@/lib/ia/trilha';
import { modelo } from '@/lib/gemini';
import { materiaDoId } from '@/lib/trilha/materias';
import { ErroTrilha } from '@/lib/trilha/servidor';

const Body = z.object({
  licaoId: z.string().max(40).nullable().optional(),
  exercicioId: z.string().max(50).nullable().optional(),
  /** enunciado como o aluno vê (exercícios gerados têm números sorteados) */
  enunciado: z.string().max(3000).optional(),
  pergunta: z.string().max(1000).default(''),
  modo: z.enum(Object.keys(MODOS_TUTOR) as [ModoTutor, ...ModoTutor[]]).default('livre'),
});

/** "Não entendi" (seção 10.8): outra explicação em < 8 s, limite de 10 por dia. */
export const POST = rota(async (x, req) => {
  const b = await corpo(req, Body);
  const { c } = x;
  const licao = b.licaoId ? await c.licoes.findOne({ _id: b.licaoId }) : null;
  const ex = b.exercicioId ? await c.exercicios.findOne({ _id: b.exercicioId }) : null;
  if (!licao && !ex) throw new ErroTrilha('INVALID_INPUT', 'Informe a lição ou o exercício.');
  const materia = materiaDoId((licao?._id ?? ex?._id)!);
  const contexto = [
    licao && `# ${licao.titulo}\n${licao.explicacao}\n\n## Exemplo\n${licao.exemplo}`,
    ex && `## Exercício\n${b.enunciado ?? ex.publico.enunciado ?? ''}${ex.publico.alternativas ? '\n' + ex.publico.alternativas.map((a, i) => `${i + 1}) ${a}`).join('\n') : ''}`,
  ].filter(Boolean).join('\n\n');
  const historico = await c.duvidas.find({ userId: x.user._id, licaoId: licao?._id ?? ex?.licaoId ?? null }).sort({ criadaEm: -1 }).limit(3).toArray();
  const resposta = await tutor({ userId: x.user._id, materia, contexto, pergunta: b.pergunta, modo: b.modo, historico: historico.map(h => ({ pergunta: h.pergunta, resposta: h.resposta })) });
  const _id = new ObjectId();
  await c.duvidas.insertOne({ _id, userId: x.user._id, licaoId: licao?._id ?? ex?.licaoId ?? null, exercicioId: ex?._id ?? null, pergunta: b.pergunta || `[${b.modo}]`, modo: b.modo, resposta, util: null, modelo: modelo('rapido'), criadaEm: x.agora });
  return { id: String(_id), resposta };
});
