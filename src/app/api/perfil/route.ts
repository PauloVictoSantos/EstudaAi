import { rota } from '@/lib/api';
import { estadoJogo } from '@/lib/gamificacao/motor';
import { CONQUISTAS, LOJA } from '@/lib/gamificacao/catalogo';
import { TITULOS } from '@/lib/gamificacao/regras';
import { codigoDe, fotoUrl } from '@/lib/social';

/** Perfil: nível, título, conquistas (grade de medalhas), itens e loja. */
export const GET = rota(async x => {
  const jogo = await estadoJogo(x);
  const [minhas, itens] = await Promise.all([
    x.c.conquistas.find({ userId: x.user._id }).toArray(),
    x.c.itens.find({ userId: x.user._id }).toArray(),
  ]);
  const quando = new Map(minhas.map(m => [m.conquistaId, m.em]));
  return {
    email: x.user.email, nome: x.user.nome ?? null, foto: fotoUrl(await codigoDe(x.user), x.user), jogo, titulos: TITULOS.map(([n, t]) => ({ nivel: n, titulo: t })),
    conquistas: CONQUISTAS.filter(c => !c.secreta || quando.has(c.id)).map(({ teste: _t, gatilhos: _g, ...c }) => ({ ...c, em: quando.get(c.id) ?? null })),
    secretas: CONQUISTAS.filter(c => c.secreta && !quando.has(c.id)).length,
    loja: LOJA.map(i => { const meu = itens.find(m => m.itemId === i.id); return { ...i, tenho: !!meu, equipado: !!meu?.equipado }; }),
  };
});
