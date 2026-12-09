import { rota } from '@/lib/api';
import { avaliarMedalhas, garantirStats, novidades } from '@/lib/gamificacao/motor';
import * as M from '@/lib/gamificacao/medalhas';

/**
 * GET /api/medalhas (GAM-002 §10, alias DS de /achievements): as 23 medalhas em 7 grupos, cada uma com tier, valor da
 * métrica, progresso até o próximo tier e estado. Avalia antes de listar (perfis antigos ganham aqui o registro retroativo).
 */
export const GET = rota(async x => {
  const st = await garantirStats(x);
  await avaliarMedalhas(x, novidades());
  const [atual, minhas] = await Promise.all([
    x.c.stats.findOne({ _id: x.user._id }),
    x.c.medalhas.find({ userId: x.user._id }).toArray(),
  ]);
  const por = new Map(minhas.map(d => [d.medalhaId, d]));
  const medalhas = M.MEDALHAS.map(def => {
    const valor = M.valorMetrica(def, atual?.contadores ?? st.contadores ?? {}, atual?.seqMelhor ?? 0);
    const tier = por.get(def.id)?.tier ?? 0, visto = por.get(def.id)?.vistoTier ?? 0;
    return {
      id: def.id, categoria: def.categoria, nome: def.nome, criterio: def.criterio, limiares: def.limiares, emBreve: !!def.emBreve,
      tier, tierNome: tier ? M.TIERS[tier - 1].nome : null, raridade: tier ? M.raridade(tier) : null,
      valor, proximo: tier < def.limiares.length ? def.limiares[tier] : null, progresso: M.progressoProximo(valor, tier, def.limiares),
      estado: def.emBreve ? 'locked' as const : M.estadoMedalha(tier, valor, visto),
    };
  });
  const grupos = (Object.keys(M.CATEGORIAS) as M.CategoriaMedalha[]).map(cat => {
    const lista = medalhas.filter(m => m.categoria === cat);
    return { categoria: cat, ...M.CATEGORIAS[cat], niveis: lista.reduce((n, m) => n + m.tier, 0), niveisTotal: lista.length * M.TIERS.length, medalhas: lista };
  });
  return { grupos, niveis: medalhas.reduce((n, m) => n + m.tier, 0), niveisTotal: medalhas.length * M.TIERS.length };
});
