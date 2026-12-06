import { z } from 'zod';
import { corpo, rota } from '@/lib/api';
import { novidades } from '@/lib/gamificacao/motor';
import { responder } from '@/lib/trilha/servidor';
import { corrigirDissertativa } from '@/lib/ia/trilha';

const Resposta = z.union([
  z.object({ pular: z.literal(true) }),
  z.object({ indice: z.number().int().min(0).max(9) }),
  // fala: o texto escolhido + as outras alternativas do reconhecedor e o rigor do aluno (lacuna e numérica usam só `valor`)
  z.object({ valor: z.string().max(300), alternativas: z.array(z.string().max(300)).max(5).optional(), rigor: z.enum(['tolerante', 'normal', 'rigido']).optional() }),
  z.object({ ordem: z.array(z.string().max(300)).max(20) }),
  z.object({ lembrou: z.boolean() }),
  z.object({ codigo: z.string().max(20000), resultado: z.object({ testes: z.array(z.object({ ok: z.boolean() }).passthrough()).max(50), erro: z.unknown(), tempoEsgotado: z.boolean().optional() }).passthrough() }),
  z.object({ texto: z.string().max(5000), imagem: z.object({ base64: z.string().max(6_000_000), mime: z.enum(['image/jpeg', 'image/png', 'image/webp']) }).optional() }),
]);
const Body = z.object({ execucaoId: z.string(), slot: z.number().int().min(0).max(200), resposta: Resposta, dicas: z.number().int().min(0).max(5).default(0), rodada: z.number().int().min(1).max(50).default(1) });

/** Corrige uma resposta. Escolha, número, lacuna, ordenar e código: sistema. Dissertativa/foto: Gemini. */
export const POST = rota(async (x, req) => {
  const b = await corpo(req, Body);
  const nov = novidades();
  const r = await responder(x, b.execucaoId, b.slot, b.resposta, b.dicas, nov, async (ex, resp, tentativa) => {
    const f = await corrigirDissertativa({ userId: x.user._id, materia: ex.materia, enunciado: ex.publico.enunciado ?? '', referencia: ex.gabarito.referencia, texto: resp.texto, imagem: resp.imagem, tentativa });
    return { correto: f.correto, feedback: f };
  }, b.rodada);
  return { ...r, novidades: nov };
});
