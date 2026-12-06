// Reset geral da pontuação (Estratégia de Pontuação, seção 9). Script único de administração, idempotente.
//
//   npm run temporada:reset -- --dry-run                       mostra o que seria zerado, sem alterar nada
//   npm run temporada:reset -- --executar --backup-feito       zera de verdade (pede para digitar a palavra de confirmação)
//   npm run temporada:reset -- --verificar                     verificação pós-reset
//   opções: --manter-diamantes (decisão em aberto; o padrão zera) · --por=<nome do responsável> (vai para o log de auditoria)
//
// Antes de executar: 1) backup completo (mongodump) e guarde por 30 dias; 2) avise os alunos (banner/mensagem);
// 3) rode em homologação; 4) troque TEMPORADA_ATUAL em src/lib/gamificacao/economyConfig.ts e publique o app.
// O script também guarda uma cópia (EJSON) das coleções que altera em backups/temporada-<id>-<data>/.
import { createInterface } from 'node:readline/promises';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { BSON } from 'mongodb';
import { closeDb, db } from '../src/lib/db';
import { TEMPORADA_ATUAL } from '../src/lib/gamificacao/economyConfig';
import { resetarTemporada, verificarReset } from '../src/lib/gamificacao/temporada';

const args = new Set(process.argv.slice(2).filter(a => !a.includes('=')));
const valor = (k: string) => process.argv.slice(2).find(a => a.startsWith(`--${k}=`))?.split('=').slice(1).join('=');
const PALAVRA = `ZERAR-${TEMPORADA_ATUAL}`;
const COLECOES = ['user_stats', 'atividade_diaria', 'liga_membros', 'liga_grupos', 'licao_progresso'];

async function main() {
  const d = await db();
  console.log(`Banco: ${d.databaseName} · temporada: ${TEMPORADA_ATUAL}`);
  if (args.has('--verificar')) { console.log(await verificarReset(d, TEMPORADA_ATUAL)); return; }
  const manterDiamantes = args.has('--manter-diamantes');
  const por = valor('por') ?? process.env.USERNAME ?? process.env.USER ?? 'admin';

  if (!args.has('--executar')) {
    const r = await resetarTemporada(d, { temporada: TEMPORADA_ATUAL, dryRun: true, por, manterDiamantes });
    console.log('SIMULAÇÃO (--dry-run): nada foi alterado.');
    console.table(r);
    console.log(`Para executar: --executar --backup-feito e digite ${PALAVRA} quando pedido.`);
    return;
  }
  if (!args.has('--backup-feito')) throw new Error('Faça o backup completo do banco (mongodump) e rode de novo com --backup-feito.');
  const previa = await resetarTemporada(d, { temporada: TEMPORADA_ATUAL, dryRun: true, por, manterDiamantes });
  console.table(previa);
  if (!previa.resetados) { console.log('Nada a fazer: todos já estão na temporada.'); return; }
  // confirmação dupla: flags + palavra digitada
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const digitado = (await rl.question(`Isto zera ${previa.resetados} perfil(is)${manterDiamantes ? '' : ' (inclusive diamantes)'}. Digite ${PALAVRA} para confirmar: `)).trim();
  rl.close();
  if (digitado !== PALAVRA) { console.log('Confirmação diferente: nada foi alterado.'); return; }

  const pasta = path.join('backups', `temporada-${TEMPORADA_ATUAL}-${new Date().toISOString().replace(/[:.]/g, '-')}`);
  await mkdir(pasta, { recursive: true });
  for (const c of COLECOES) await writeFile(path.join(pasta, `${c}.json`), BSON.EJSON.stringify(await d.collection(c).find({}).toArray(), { relaxed: false }));
  console.log(`Cópia das coleções alteradas em ${pasta} (guarde junto do mongodump por 30 dias).`);

  const r = await resetarTemporada(d, { temporada: TEMPORADA_ATUAL, dryRun: false, por, manterDiamantes });
  console.table(r);
  console.log('Verificação pós-reset:', await verificarReset(d, TEMPORADA_ATUAL));
}

main().catch(e => { console.error(e instanceof Error ? e.message : e); process.exitCode = 1; }).finally(() => closeDb());
