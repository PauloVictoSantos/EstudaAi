import { z } from 'zod';
import { corpo, rota } from '@/lib/api';
import { comprarItem, garantirStats, SemSaldo } from '@/lib/gamificacao/motor';
import { itemLoja } from '@/lib/gamificacao/catalogo';
import { MAX_PROTETORES } from '@/lib/gamificacao/regras';
import { ErroTrilha } from '@/lib/trilha/servidor';

/** Comprar (protetor, moldura, tema) ou equipar. Nada na loja compra XP nem desbloqueia conteúdo. */
export const POST = rota(async (x, req) => {
  const b = await corpo(req, z.object({ itemId: z.string(), acao: z.enum(['comprar', 'equipar', 'desequipar']) }));
  const it = itemLoja(b.itemId);
  if (!it) throw new ErroTrilha('NOT_FOUND', 'Item não encontrado.', 404);
  const { c, user } = x;
  await garantirStats(x);
  if (b.acao === 'comprar') {
    if (!it.preco) throw new ErroTrilha('NAO_VENDE', 'Este item é recompensa de nível.');
    // débito atômico: só compra com saldo suficiente (motor.ts: comprarItem)
    try {
      const r = await comprarItem(x, it);
      if (r === 'ja_tem') throw new ErroTrilha('JA_TEM', 'Você já tem este item.');
      if (r === 'maximo') throw new ErroTrilha('MAXIMO', `Você já guarda ${MAX_PROTETORES} protetores.`);
    } catch (e) { if (e instanceof SemSaldo) throw new ErroTrilha('SEM_CRISTAIS', e.message); throw e; }
  } else {
    if (it.tipo === 'protetor') throw new ErroTrilha('INVALID_INPUT', 'Protetores são usados sozinhos.');
    if (!(await c.itens.findOne({ userId: user._id, itemId: it.id }))) throw new ErroTrilha('NAO_TEM', 'Você ainda não tem este item.');
    const mesmos = (await c.itens.find({ userId: user._id }).toArray()).filter(i => itemLoja(i.itemId)?.tipo === it.tipo).map(i => i.itemId);
    await c.itens.updateMany({ userId: user._id, itemId: { $in: mesmos } }, { $set: { equipado: false } });
    if (b.acao === 'equipar') await c.itens.updateOne({ userId: user._id, itemId: it.id }, { $set: { equipado: true } });
  }
  const depois = await c.stats.findOne({ _id: user._id });
  return { cristais: depois?.cristais ?? 0, protetores: depois?.protetores ?? 0 };
});
