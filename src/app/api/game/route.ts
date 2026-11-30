import { rota } from '@/lib/api';
import { cols } from '@/lib/db';
import { estadoJogo } from '@/lib/gamificacao/motor';
import { CONQUISTAS } from '@/lib/gamificacao/catalogo';
import { emptyGame } from '@/lib/progress';
import { somaDias } from '@/lib/gamificacao/regras';

/** Formato antigo (tela /progresso do modo ENEM), agora calculado pelo motor único de gamificação. */
export const GET = rota(async x => {
  const { user, c } = x;
  const g = user.game ?? emptyGame();
  const jogo = await estadoJogo(x);
  const k = await cols();
  const monday = new Date(); monday.setHours(0, 0, 0, 0); monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const [q, e, r, dias, minhas] = await Promise.all([
    k.attempts.countDocuments({ userId: user._id, createdAt: { $gte: monday } }),
    k.essays.countDocuments({ userId: user._id, createdAt: { $gte: monday } }),
    k.cards.countDocuments({ userId: user._id, 'card.lastAt': { $gte: monday.getTime() }, 'card.reps': { $gt: 1 } }),
    c.atividade.find({ userId: user._id, dia: { $gte: somaDias(x.dia, -14) } }, { projection: { dia: 1, conta: 1, tipo: 1 } }).toArray(),
    c.conquistas.find({ userId: user._id }).toArray(),
  ]);
  const feitas = new Set(minhas.map(m => m.conquistaId));
  return {
    ...g, xp: jogo.xpTotal, s: { streak: jogo.seq, freezes: jogo.protetores },
    days: Object.fromEntries(dias.flatMap(d => (d.conta ? [[d.dia, 'study']] : d.tipo === 'protegido' ? [[d.dia, 'freeze']] : []))),
    level: { level: jogo.nivel.nivel, to: jogo.nivel.ate, pct: jogo.nivel.pct }, week: { q, r, e },
    badges: CONQUISTAS.filter(b => !b.secreta || feitas.has(b.id)).map(b => ({ code: b.id, name: b.nome, rule: b.descricao, icon: b.icone, ok: feitas.has(b.id) })),
  };
});
