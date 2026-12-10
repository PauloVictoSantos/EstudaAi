// Currículo de 1.000 lições (rascunho v0.1.0): gera e revisa UMA lição por vez com os prompts de content/curriculo-1000/prompts.
//   npm run curriculo:gerar -- --licao=les_mat_001 [--habilidade="Ler e escrever números até 1.000"] [--publico="adultos"]
//   npm run curriculo:revisar -- --licao=les_mat_001
//   npm run curriculo:objetivos [-- --materia=subj_mat]   preenche objetivo_observavel vazio, um módulo por chamada
//   npm run curriculo:auditar -- --dir=/caminho/dos/lotes [--saida=relatorio.json]   Quality Gate em lote (sem IA, não altera os arquivos)
//   npm run curriculo:corrigir -- --arquivo=lote-01-matematica.json [--licao=les_mat_001]   reescreve com IA só as questões reprovadas,
//        como versão nova (versao+1, substitui=<id da anterior>), em rascunhos/correcoes/. O original e os ids ficam intactos.
// Saída em content/curriculo-1000/rascunhos/. Tudo fica "draft" até revisão humana; nada vai para o MongoDB.
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';
import { askJson, hasGemini, modelo } from '../src/lib/gemini';
import { auditarBanco, type Licao as LicaoQ } from '../src/lib/pedagogia/qualidade';
import { orientacao } from '../src/lib/pedagogia/disciplinas';

const RAIZ = path.join(process.cwd(), 'content/curriculo-1000');
const args = Object.fromEntries(process.argv.slice(3).map(a => { const [k, ...v] = a.replace(/^--/, '').split('='); return [k, v.join('=')]; }));
const Json = z.record(z.string(), z.unknown());
const OBJ = { type: 'object' };

type Licao = { id: string; titulo: string; prerequisitos: string[]; objetivo_observavel: string | null };
type Curriculo = { subjects: { id: string; nome: string; modules: { etapa: string; lessons: Licao[] }[] }[] };

const lerLotes = async (dir: string) => {
  const { readdir } = await import('node:fs/promises');
  const arqs = (await readdir(dir)).filter(f => /^lote-.*\.json$/.test(f)).sort();
  return (await Promise.all(arqs.map(async f => (JSON.parse(await readFile(path.join(dir, f), 'utf8')).licoes as LicaoQ[])))).flat();
};

async function auditar() {
  if (!args.dir) throw new Error('use --dir=<pasta dos lote-*.json>');
  const r = auditarBanco(await lerLotes(args.dir));
  const { resultados, ...resumo } = r;
  console.log(JSON.stringify(resumo, null, 2));
  if (args.saida) await writeFile(args.saida, JSON.stringify(r, null, 1) + '\n');
}

async function corrigir(cur: Curriculo) {
  if (!args.arquivo) throw new Error('use --arquivo=<lote.json>');
  const lote = JSON.parse(await readFile(args.arquivo, 'utf8')) as { licoes: LicaoQ[] };
  const aud = auditarBanco(lote.licoes);
  const saida = path.join(RAIZ, 'rascunhos/correcoes');
  await mkdir(saida, { recursive: true });
  for (const [i, l] of lote.licoes.entries()) {
    if (args.licao && l.lesson.id !== args.licao) continue;
    const ruins = aud.resultados[i].questoes.filter(q => q.status !== 'approved');
    if (!ruins.length) continue;
    const subj = cur.subjects.find(s => s.modules.some(m => m.lessons.some(x => x.id === l.lesson.id)));
    const pedido = `Corrija as questões abaixo SEM mudar o que elas medem. Para cada uma devolva a questão completa no schema do prompt de geração, com "versao" = versão anterior + 1 e "substitui" = id anterior; mantenha o mesmo "id". Corrija os alertas listados, reescreva o feedback de CADA alternativa incorreta com o raciocínio específico que leva a ela, embaralhe a posição da correta, escreva habilidade, justificativa de alinhamento e de dificuldade próprias da questão. Se a questão não tiver conserto, devolva {"id": ..., "descartar": true, "motivo": ...}. Não invente fatos.\n\nORIENTAÇÃO DA DISCIPLINA\n${orientacao(subj?.id ?? '')}\n\nOBJETIVO DA LIÇÃO: ${l.lesson.objetivo_observavel}\n\nQUESTÕES E ALERTAS:\n${JSON.stringify(ruins.map(r => ({ questao: l.questions.find(q => q.id === r.id), alertas: r.alertas.map(a => a.msg) })))}\n\nRetorne {"questions": [...]}`;
    const r = await askJson(Json, OBJ, 'Responda somente com JSON.', [pedido], { model: modelo('forte'), temperature: 0.2 });
    await writeFile(path.join(saida, `${l.lesson.id}.json`), JSON.stringify({ status: 'draft', aguardando_revisao_humana: true, origem: path.basename(args.arquivo), ...r }, null, 2) + '\n');
    console.log(`✓ ${l.lesson.id}: ${ruins.length} questão(ões) reescrita(s) em rascunho`);
  }
}

async function main() {
  if (process.argv[2] === 'auditar') return auditar();
  if (!hasGemini()) throw new Error('Defina GEMINI_API_KEY no .env.local.');
  const cur = JSON.parse(await readFile(path.join(RAIZ, 'curriculo.json'), 'utf8')) as Curriculo;
  if (process.argv[2] === 'objetivos') {
    const R = z.object({ objetivos: z.array(z.object({ id: z.string(), objetivo: z.string() })) });
    const RS = { type: 'object', properties: { objetivos: { type: 'array', items: { type: 'object', properties: { id: { type: 'string' }, objetivo: { type: 'string' } }, required: ['id', 'objetivo'] } } }, required: ['objetivos'] };
    for (const s of cur.subjects.filter(s => !args.materia || (s as unknown as { id: string }).id === args.materia)) for (const m of s.modules) {
      const vazias = m.lessons.filter(l => !l.objetivo_observavel);
      if (!vazias.length) continue;
      const r = await askJson(R, RS, 'Você é planejador pedagógico. Responda só com JSON.', [`Matéria: ${s.nome}. Etapa: ${m.etapa}. Para cada lição abaixo, escreva UM objetivo observável curto (começa com verbo como calcular, identificar, escrever, explicar; diz o que o estudante faz ao final). Não invente códigos BNCC/CEFR.\n${vazias.map(l => `${l.id}: ${l.titulo}`).join('\n')}`], { model: modelo('padrao'), temperature: 0.2 });
      for (const o of r.objetivos) { const l = vazias.find(x => x.id === o.id); if (l) l.objetivo_observavel = o.objetivo; }
      await writeFile(path.join(RAIZ, 'curriculo.json'), JSON.stringify(cur, null, 1) + '\n');
      console.log(`✓ ${s.nome} · ${m.etapa}: ${r.objetivos.length}/${vazias.length}`);
    }
    return;
  }
  if (process.argv[2] === 'corrigir') return corrigir(cur);
  const todas = cur.subjects.flatMap(s => s.modules.flatMap(m => m.lessons.map(l => ({ s, m, l }))));
  const alvo = todas.find(x => x.l.id === args.licao);
  if (!alvo) throw new Error(`lição ${args.licao} não está no curriculo.json`);
  const { s, m, l } = alvo;
  const saida = path.join(RAIZ, 'rascunhos');
  await mkdir(saida, { recursive: true });
  const arqLicao = path.join(saida, `${l.id}.json`);

  if (process.argv[2] === 'revisar') {
    if (!existsSync(arqLicao)) throw new Error(`gere antes: npm run curriculo:gerar -- --licao=${l.id}`);
    const r = await askJson(Json, OBJ, (await readFile(path.join(RAIZ, 'prompts/revisar.md'), 'utf8')).replace('[ORIENTAÇÃO DA DISCIPLINA]', orientacao(s.id)), [await readFile(arqLicao, 'utf8')], { model: modelo('forte'), temperature: 0 });
    await writeFile(path.join(saida, `${l.id}.revisao.json`), JSON.stringify(r, null, 2) + '\n');
    return console.log(`✓ revisão de ${l.id} salva`);
  }

  const titulo = (id: string) => todas.find(x => x.l.id === id)?.l.titulo ?? id;
  const prompt = (await readFile(path.join(RAIZ, 'prompts/gerar.md'), 'utf8'))
    .replace('[MATÉRIA]', s.nome).replace('[MÓDULO]', m.etapa).replace('[ID] — [TÍTULO]', `${l.id} — ${l.titulo}`)
    .replace('[HABILIDADE OBSERVÁVEL]', args.habilidade || l.objetivo_observavel || '(não definida)')
    .replace('[LIÇÕES ANTERIORES E CONHECIMENTOS]', l.prerequisitos.map(titulo).join('; ') || 'nenhum')
    .replace('[PÚBLICO/NÍVEL]', args.publico || `estudante autodidata, ${m.etapa}`)
    .replace('[FONTES E TRECHOS, ou "nenhuma"]', 'nenhuma')
    .replace('[ORIENTAÇÃO DA DISCIPLINA]', orientacao(s.id));
  const r = await askJson(Json, OBJ, 'Responda somente com JSON.', [prompt], { model: modelo('padrao'), temperature: 0.4 });
  await writeFile(arqLicao, JSON.stringify(r, null, 2) + '\n');
  const gate = auditarBanco([r as unknown as LicaoQ]);
  console.log(`Quality Gate: nota ${gate.nota_media_questoes}, ${JSON.stringify(gate.porStatus)}, alertas ${JSON.stringify(gate.porRegra)}`);
  console.log(`✓ ${l.id} salvo em rascunho. Próximo: npm run curriculo:revisar -- --licao=${l.id}`);
}

main().catch(e => { console.error(e.message); process.exitCode = 1; });
