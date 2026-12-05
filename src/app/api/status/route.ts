import { rota } from '@/lib/api';
import { garantirStats } from '@/lib/gamificacao/motor';
import { corChama, nivelDe } from '@/lib/gamificacao/regras';
import { ajusteDe } from '@/lib/gamificacao/economia';
import { lerPrefs } from '@/lib/trilha/prefs';
import { itemLoja } from '@/lib/gamificacao/catalogo';

/** Barra de status (sequência, cristais, nível) e tema equipado. Leve: chamada em toda tela. */
export const GET = rota(async x => {
  const st = await garantirStats(x);
  const hoje = await x.c.atividade.findOne({ userId: x.user._id, dia: x.dia }, { projection: { xp: 1 } });
  const equipados = await x.c.itens.find({ userId: x.user._id, equipado: true }).toArray();
  const tema = equipados.map(e => itemLoja(e.itemId)).find(i => i?.tipo === 'tema');
  const moldura = equipados.map(e => itemLoja(e.itemId)).find(i => i?.tipo === 'moldura');
  const n = nivelDe(st.xpTotal, ajusteDe(st)), prefs = lerPrefs(x.user.prefs);
  return {
    seq: st.seq, cristais: st.cristais, protetores: st.protetores, corChama: corChama(st.seq), nivel: n.nivel, titulo: n.titulo, pct: n.pct, xpNoNivel: n.noNivel, xpDoNivel: n.doNivel,
    xpHoje: hoje?.xp ?? 0, meta: prefs.metaDiaria, tema: tema?.cor ?? null, moldura: moldura?.cor ?? null, fonte: prefs.fonte, som: prefs.som,
    email: x.user.email,
  };
});
