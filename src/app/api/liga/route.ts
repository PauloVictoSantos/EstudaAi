import { rota } from '@/lib/api';
import { tcols } from '@/lib/trilha/db';
import { classificacaoDoGrupo, resumoLiga } from '@/lib/gamificacao/ligas';
import { codigoDe, fotoUrl, nomePublico, social } from '@/lib/social';
import { nivelDe } from '@/lib/gamificacao/regras';

/** Grupo da liga desta semana: posição, XP da semana e zona (sobe/fica/desce) de cada um. Nunca mostra e-mails. */
export const GET = rota(async x => {
  const resumo = await resumoLiga(x);
  const g = await classificacaoDoGrupo(x);
  if (!g) return { resumo, linhas: [] };
  const { users } = await social();
  const c = await tcols();
  const ids = g.membros.map(m => m.userId);
  const [us, sts] = await Promise.all([users.find({ _id: { $in: ids } }).toArray(), c.stats.find({ _id: { $in: ids } }, { projection: { xpTotal: 1 } }).toArray()]);
  const linhas = await Promise.all(g.membros.map(async m => {
    const u = us.find(v => v._id.equals(m.userId));
    const codigo = u ? await codigoDe(u) : null;
    return { posicao: m.posicao, nome: u ? nomePublico(u) : 'Estudante', foto: u && codigo ? fotoUrl(codigo, u) : null, xp: m.xp, zona: m.zona, eu: m.eu, codigo,
      nivel: nivelDe(sts.find(s => s._id.equals(m.userId))?.xpTotal ?? 0).nivel };
  }));
  return { resumo, linhas };
});
