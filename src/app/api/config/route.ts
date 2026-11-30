import { cols } from '@/lib/db';
import { corpo, rota } from '@/lib/api';
import { lerPrefs, PrefsSchema } from '@/lib/trilha/prefs';
import { z } from 'zod';

export const GET = rota(async x => ({ prefs: lerPrefs(x.user.prefs), nome: x.user.nome ?? '' }));

export const PUT = rota(async (x, req) => {
  const b = await corpo(req, z.object({ prefs: PrefsSchema.partial(), nome: z.string().max(60).optional() }));
  const prefs = PrefsSchema.parse({ ...lerPrefs(x.user.prefs), ...b.prefs });
  try { new Intl.DateTimeFormat('en', { timeZone: prefs.fuso }); } catch { return { error: 'Fuso horário inválido' }; }
  const { users } = await cols();
  await users.updateOne({ _id: x.user._id }, { $set: { prefs, ...(b.nome != null ? { nome: b.nome.trim() } : {}) } });
  return { prefs };
});
