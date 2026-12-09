// Currículo de 1.000 lições (rascunho v0.1.0): gera e revisa UMA lição por vez com os prompts de content/curriculo-1000/prompts.
//   npm run curriculo:gerar -- --licao=les_mat_001 [--habilidade="Ler e escrever números até 1.000"] [--publico="adultos"]
//   npm run curriculo:revisar -- --licao=les_mat_001
// Saída em content/curriculo-1000/rascunhos/. Tudo fica "draft" até revisão humana; nada vai para o MongoDB.
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';
import { askJson, hasGemini, modelo } from '../src/lib/gemini';

const RAIZ = path.join(process.cwd(), 'content/curriculo-1000');
const args = Object.fromEntries(process.argv.slice(3).map(a => { const [k, ...v] = a.replace(/^--/, '').split('='); return [k, v.join('=')]; }));
const Json = z.record(z.string(), z.unknown());
const OBJ = { type: 'object' };

type Licao = { id: string; titulo: string; prerequisitos: string[]; objetivo_observavel: string | null };
type Curriculo = { subjects: { nome: string; modules: { etapa: string; lessons: Licao[] }[] }[] };

async function main() {
  if (!hasGemini()) throw new Error('Defina GEMINI_API_KEY no .env.local.');
  const cur = JSON.parse(await readFile(path.join(RAIZ, 'curriculo.json'), 'utf8')) as Curriculo;
  const todas = cur.subjects.flatMap(s => s.modules.flatMap(m => m.lessons.map(l => ({ s, m, l }))));
  const alvo = todas.find(x => x.l.id === args.licao);
  if (!alvo) throw new Error(`lição ${args.licao} não está no curriculo.json`);
  const { s, m, l } = alvo;
  const saida = path.join(RAIZ, 'rascunhos');
  await mkdir(saida, { recursive: true });
  const arqLicao = path.join(saida, `${l.id}.json`);

  if (process.argv[2] === 'revisar') {
    if (!existsSync(arqLicao)) throw new Error(`gere antes: npm run curriculo:gerar -- --licao=${l.id}`);
    const r = await askJson(Json, OBJ, await readFile(path.join(RAIZ, 'prompts/revisar.md'), 'utf8'), [await readFile(arqLicao, 'utf8')], { model: modelo('forte'), temperature: 0 });
    await writeFile(path.join(saida, `${l.id}.revisao.json`), JSON.stringify(r, null, 2) + '\n');
    return console.log(`✓ revisão de ${l.id} salva`);
  }

  const titulo = (id: string) => todas.find(x => x.l.id === id)?.l.titulo ?? id;
  const prompt = (await readFile(path.join(RAIZ, 'prompts/gerar.md'), 'utf8'))
    .replace('[MATÉRIA]', s.nome).replace('[MÓDULO]', m.etapa).replace('[ID] — [TÍTULO]', `${l.id} — ${l.titulo}`)
    .replace('[HABILIDADE OBSERVÁVEL]', args.habilidade || l.objetivo_observavel || '(não definida)')
    .replace('[LIÇÕES ANTERIORES E CONHECIMENTOS]', l.prerequisitos.map(titulo).join('; ') || 'nenhum')
    .replace('[PÚBLICO/NÍVEL]', args.publico || `estudante autodidata, ${m.etapa}`)
    .replace('[FONTES E TRECHOS, ou "nenhuma"]', 'nenhuma');
  const r = await askJson(Json, OBJ, 'Responda somente com JSON.', [prompt], { model: modelo('padrao'), temperature: 0.4 });
  await writeFile(arqLicao, JSON.stringify(r, null, 2) + '\n');
  console.log(`✓ ${l.id} salvo em rascunho. Próximo: npm run curriculo:revisar -- --licao=${l.id}`);
}

main().catch(e => { console.error(e.message); process.exitCode = 1; });
