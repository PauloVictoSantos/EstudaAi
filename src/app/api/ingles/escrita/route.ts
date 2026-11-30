import { z } from 'zod';
import { corpo, rota } from '@/lib/api';
import { corrigirEscrita } from '@/lib/ia/trilha';
import { concederXP, marcarDia, novidades } from '@/lib/gamificacao/motor';
import { segundaDe, XP } from '@/lib/gamificacao/regras';
import { ErroTrilha } from '@/lib/trilha/servidor';

const LIMITES_PALAVRAS: Record<string, [number, number]> = { A1: [80, 120], A2: [100, 150], B1: [120, 180], B2: [150, 220], C1: [180, 250] };

/** Texto semanal em inglês: 80 a 250 palavras conforme o nível. 25 XP uma vez por semana. */
export const POST = rota(async (x, req) => {
  const b = await corpo(req, z.object({ tema: z.string().max(200), texto: z.string().max(6000) }));
  const palavras = b.texto.trim().split(/\s+/).filter(Boolean).length;
  const [min] = LIMITES_PALAVRAS[x.prefs.nivelIngles] ?? [80, 250];
  if (palavras < Math.round(min * 0.6)) throw new ErroTrilha('CURTO', `Escreva pelo menos ${Math.round(min * 0.6)} palavras (você escreveu ${palavras}).`);
  const correcao = await corrigirEscrita({ userId: x.user._id, nivel: x.prefs.nivelIngles, tema: b.tema, texto: b.texto });
  const nov = novidades();
  const xp = await concederXP(x, { quantia: XP.textoIngles, motivo: 'texto_ingles', fonteTipo: 'semana', fonteId: segundaDe(x.dia), materia: 'ing' }, nov);
  await marcarDia(x, { ingles: true, minutos: 15 }, nov);
  return { correcao, xp, palavras, novidades: nov };
});

export const GET = rota(async x => ({ nivel: x.prefs.nivelIngles, limites: LIMITES_PALAVRAS[x.prefs.nivelIngles] }));
