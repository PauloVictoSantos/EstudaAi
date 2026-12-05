import { NextResponse } from 'next/server';
import { rota } from '@/lib/api';
import { conquistasPublicas, resumoPublico, social } from '@/lib/social';

/** Perfil público de um aluno pelo código de amigo: nome, título, fogo, selo da liga e conquistas. Nunca mostra o e-mail. */
export const GET = rota(async (x, _req, { codigo }) => {
  const { users, seguindo } = await social();
  const alvo = await users.findOne({ codigo: String(codigo).toUpperCase() });
  if (!alvo) return NextResponse.json({ error: 'NOT_FOUND', message: 'Perfil não encontrado.' }, { status: 404 });
  const [resumo, conquistas, segue, meSegue, seguidores, seguindoN] = await Promise.all([
    resumoPublico(alvo),
    conquistasPublicas(alvo._id),
    seguindo.countDocuments({ seguidorId: x.user._id, seguidoId: alvo._id }),
    seguindo.countDocuments({ seguidorId: alvo._id, seguidoId: x.user._id }),
    seguindo.countDocuments({ seguidoId: alvo._id }),
    seguindo.countDocuments({ seguidorId: alvo._id }),
  ]);
  return { ...resumo, eu: alvo._id.equals(x.user._id), segue: segue > 0, meSegue: meSegue > 0, seguidores, seguindo: seguindoN, conquistas };
});
