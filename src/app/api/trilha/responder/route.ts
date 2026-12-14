import { corpo, rota } from '@/lib/api';
import { novidades } from '@/lib/gamificacao/motor';
import { responder } from '@/lib/trilha/servidor';
import { corrigirDissertativa, julgarSemantica } from '@/lib/ia/trilha';
import { hasGemini } from '@/lib/gemini';
import { CorpoResponder } from '@/lib/trilha/respostaSchema';

/** Corrige uma resposta. Escolha, número, lacuna, ordenar e código: sistema. Dissertativa/foto e lacuna semântica recusada pela correção exata: Gemini. */
export const POST = rota(async (x, req) => {
  const b = await corpo(req, CorpoResponder);
  const nov = novidades();
  const r = await responder(x, b.execucaoId, b.slot, b.resposta, b.dicas, nov, async (ex, resp, tentativa) => {
    if (ex.gabarito.semantica) {
      if (!hasGemini()) throw new Error('sem IA'); // vale a correção exata
      const v = await julgarSemantica({ userId: x.user._id, materia: ex.materia, enunciado: ex.publico.enunciado ?? '', aceitas: ex.gabarito.respostas ?? [], resposta: resp.texto ?? '' });
      return { correto: v.correto, feedback: v };
    }
    const f = await corrigirDissertativa({ userId: x.user._id, materia: ex.materia, enunciado: ex.publico.enunciado ?? '', referencia: ex.gabarito.referencia, texto: resp.texto, imagem: resp.imagem, tentativa });
    return { correto: f.correto, feedback: f };
  }, b.rodada, { tempoMs: b.tempoMs });
  return { ...r, novidades: nov };
});
