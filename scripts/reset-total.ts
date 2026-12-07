// Reset TOTAL do progresso de todos os usuários: XP, nível, diamantes, ofensiva, ligas e TODAS as lições
// (progresso, execuções, chefões, domínio de habilidades e fila de revisão da trilha).
// Preserva: contas, perfis, preferências, itens comprados/equipados, protetores, conquistas e vocabulário.
//
//   npx tsx --env-file=.env.local scripts/reset-total.ts            simulação: só mostra as contagens
//   npx tsx --env-file=.env.local scripts/reset-total.ts --executar faz backup (EJSON em backups/) e zera
//   ... --tudo  também zera conquistas, molduras/itens comprados, missões, contadores e protetores da ofensiva
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { BSON } from 'mongodb';
import { closeDb, db } from '../src/lib/db';
import { TEMPORADA_ATUAL } from '../src/lib/gamificacao/economyConfig';
import { camposZerados } from '../src/lib/gamificacao/temporada';
import * as R from '../src/lib/gamificacao/regras';
import { lerPrefs } from '../src/lib/trilha/prefs';
// mesmo valor de emptyGame() em src/lib/progress.ts (que é server-only e não importa em script)
const emptyGame = () => ({ xp: 0, questions: 0, reviews: 0, essays: 0, s: { streak: 0, lastDay: null, freezes: 2, freezeMonth: null }, days: {} });

// coleções apagadas por inteiro (filtro vazio) ou em parte
const APAGAR: [string, Record<string, unknown>][] = [
  ['licao_progresso', {}], ['trilha_execucoes', {}], ['chefao_tentativas', {}], ['dominio_habilidades', {}],
  ['revisao_itens', { tipo: { $in: ['exercicio', 'habilidade'] } }],
  ['xp_eventos', {}], ['cristal_eventos', {}], ['liga_membros', {}], ['liga_grupos', {}], ['atividade_diaria', {}],
];

const TUDO: [string, Record<string, unknown>][] = [['user_conquistas', {}], ['user_itens', {}], ['user_missoes', {}]];

async function main() {
  const executar = process.argv.includes('--executar'), tudo = process.argv.includes('--tudo');
  if (tudo) APAGAR.push(...TUDO);
  const d = await db();
  console.log(`Banco: ${d.databaseName} · temporada: ${TEMPORADA_ATUAL} · ${executar ? 'EXECUTANDO' : 'SIMULAÇÃO'}`);
  const usuarios = await d.collection('users').countDocuments();
  const contagens: Record<string, number> = { usuarios, user_stats: await d.collection('user_stats').countDocuments() };
  for (const [c, f] of APAGAR) contagens[c] = await d.collection(c).countDocuments(f);
  console.table(contagens);
  if (!executar) { console.log('Nada foi alterado. Rode com --executar para zerar.'); return; }

  const agora = new Date();
  const pasta = path.join('backups', `reset-total-${agora.toISOString().replace(/[:.]/g, '-')}`);
  await mkdir(pasta, { recursive: true });
  for (const c of ['users', 'user_stats', ...APAGAR.map(a => a[0])]) {
    await writeFile(path.join(pasta, `${c}.json`), BSON.EJSON.stringify(await d.collection(c).find({}).toArray(), { relaxed: false }));
  }
  console.log(`Backup em ${pasta}`);

  const stats = d.collection('user_stats');
  for await (const u of d.collection('users').find({}, { projection: { _id: 1, prefs: 1 } })) {
    const prefs = lerPrefs(u.prefs);
    const campos = camposZerados(TEMPORADA_ATUAL, agora, R.diaDeEstudo(agora, prefs.fuso, prefs.virada), false);
    // --tudo: troca o objeto inteiro (não dá para ter "contadores" e "contadores.seq" no mesmo $set)
    if (tudo) { delete campos['contadores.seq']; delete campos['contadores.nivel']; }
    await stats.updateOne({ _id: u._id }, {
      $set: { ...campos, ultimoDiaAtivo: null, ...(tudo ? { contadores: { seq: 0, nivel: 1 }, protetores: 0 } : {}) },
      $setOnInsert: tudo ? { migradoLegado: true } : { protetores: 0, migradoLegado: true },
    }, { upsert: true });
  }
  await d.collection('users').updateMany({}, { $set: tudo ? { game: emptyGame() } : { 'game.xp': 0 } });
  const apagados: Record<string, number> = {};
  for (const [c, f] of APAGAR) apagados[c] = (await d.collection(c).deleteMany(f)).deletedCount;
  console.table(apagados);
  await d.collection('auditoria_admin').insertOne({ acao: tudo ? 'reset_total_tudo' : 'reset_total', temporada: TEMPORADA_ATUAL, por: 'admin', em: agora, dryRun: false, resumo: { usuarios, apagados, backup: pasta } });
  console.log('Pronto.');
}

main().catch(e => { console.error(e instanceof Error ? e.message : e); process.exitCode = 1; }).finally(() => closeDb());
