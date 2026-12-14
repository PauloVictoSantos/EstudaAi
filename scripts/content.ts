// Linha de produção do conteúdo (seção 4.4 do documento v2).
//   npm run content:sync                                   arquivos → MongoDB (só o que está "publicado")
//   npm run content:validar [-- --cruzada]                 validadores automáticos (+ resolução cruzada com IA)
//   npm run content:gerar -- --modulo=mat-1-02 [--planejar] [--fonte=content/fontes/x.txt]
//   npm run content:gerar -- --licao=mat-1-02-05 --instrucao="exemplo mais simples"
//   npm run content:publicar -- --licao=mat-1-02-05 | --modulo=mat-1-02   (depois de revisar no VS Code)
//   npm run content:importar -- --fonte=ngsl --arquivo=NGSL_1.2.csv [--traduzir]
//   npm run content:importar -- --fonte=curriculo --arquivo=docs/curriculo/completo-matematica.json [--seco]
//   npm run content:importar -- --fonte=exercism --pasta=problem-specifications/exercises/leap --licao=prog-1-06-02
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { parse as parseYaml, stringify as yaml } from 'yaml';
import { z } from 'zod';
import { closeDb } from '../src/lib/db';
import { sincronizar } from '../src/lib/trilha/sync';
import { ExercicioArquivo, lerCurriculo, lerLicao, listarArquivosDeLicao, pastaDoModulo, RAIZ, slugify, type LicaoCarregada, type ModuloCarregado } from '../src/lib/trilha/conteudo';
import { validarLicao, python, type Problema } from '../src/lib/trilha/validar';
import { askJson, hasGemini, modelo, S } from '../src/lib/gemini';
import { custoUSD } from '../src/lib/custos';
import { GERADORES, geradorDaHabilidade } from '../src/lib/geradores';
import { MATERIAS } from '../src/lib/trilha/materias';
import { converterLicao, type LicaoOrigem, type QuestaoOrigem } from '../src/lib/trilha/importarCurriculo';
import { complexidadeDe, diagnostico, MAX_QUESTOES_LICAO, MIN_QUESTOES_LICAO, minutosEstimados, propostaDeDivisao, QUESTOES_REFERENCIA } from '../src/lib/trilha/tamanhoLicao';

const args = Object.fromEntries(process.argv.slice(3).map(a => { const [k, ...v] = a.replace(/^--/, '').split('='); return [k, v.length ? v.join('=') : true]; })) as Record<string, string | true>;
const cmd = process.argv[2];
const arg = (k: string) => (typeof args[k] === 'string' ? (args[k] as string) : undefined);

async function carregarTudo() {
  const mods = await lerCurriculo();
  // títulos planejados ficam em _modulo.yaml (gerado por --planejar)
  for (const m of mods) {
    const f = path.join(pastaDoModulo(RAIZ, m), '_modulo.yaml');
    if (!m.licoes.length && existsSync(f)) {
      const p = parseYaml(await readFile(f, 'utf8')) as { licoes?: { titulo: string }[] };
      m.licoes = (p.licoes ?? []).map(l => l.titulo);
    }
  }
  const licoes: LicaoCarregada[] = [];
  for (const a of await listarArquivosDeLicao()) {
    try { licoes.push(await lerLicao(a)); } catch (e) { console.error(`✗ ${path.relative(RAIZ, a)}: ${e instanceof z.ZodError ? e.issues.map(i => `${i.path.join('.')}: ${i.message}`).join('; ') : (e as Error).message}`); process.exitCode = 1; }
  }
  return { mods, licoes };
}

// ---------------- sync ----------------
async function sync() {
  const { mods, licoes } = await carregarTudo();
  const r = await sincronizar(mods, licoes);
  console.log(`✓ ${r.modulos} módulos · ${r.novas} lições atualizadas · ${r.iguais} sem mudança · ${r.ocultas} retiradas do ar · ${r.palavras} palavras`);
}

// ---------------- validar ----------------
async function validar() {
  const { mods, licoes } = await carregarTudo();
  const temPy = !!python();
  if (!temPy) console.warn('⚠ Python 3 não encontrado: pulando as contas (verificacao_python) e os testes de código.');
  const modulos = new Map(mods.map(m => [m.id, m])), habs = new Set(mods.flatMap(m => Object.keys(m.habilidades))), vistos = new Map<string, string>();
  const relatorio: string[] = [];
  let erros = 0;
  for (const l of licoes) {
    const p: Problema[] = validarLicao(l, modulos, habs, vistos, { python: temPy });
    if (args.cruzada && hasGemini() && l.fm.status === 'rascunho') p.push(...(await resolucaoCruzada(l)));
    const e = p.filter(x => x.nivel === 'erro');
    erros += e.length;
    const rel = path.relative(RAIZ, l.arquivo);
    if (p.length) { relatorio.push(`## ${l.fm.id} — ${l.fm.titulo}\n\n${p.map(x => `- ${x.nivel === 'erro' ? '❌' : '⚠️'} \`${x.id}\` ${x.msg}`).join('\n')}\n`); console.log(`${e.length ? '✗' : '!'} ${rel}\n${p.map(x => `   ${x.nivel === 'erro' ? 'erro ' : 'aviso'} ${x.id}: ${x.msg}`).join('\n')}`); }
    else console.log(`✓ ${rel}`);
    if (l.fm.status === 'rascunho' || l.fm.status === 'validado' || l.fm.status === 'rejeitado') await mudarStatus(l.arquivo, e.length ? 'rejeitado' : l.fm.status === 'rejeitado' ? 'validado' : l.fm.status === 'rascunho' ? 'validado' : l.fm.status);
  }
  await writeFile(path.join(RAIZ, 'relatorio-validacao.md'), `# Relatório de validação\n\n${new Date().toLocaleString('pt-BR')} · ${licoes.length} lições · ${erros} erros\n\n${relatorio.join('\n') || 'Nenhum problema encontrado.'}\n`);
  console.log(`\n${erros ? `✗ ${erros} erro(s)` : '✓ tudo certo'} · relatório em content/relatorio-validacao.md`);
  if (erros) process.exitCode = 1;
}

/** Uma 2ª chamada resolve sem ver o gabarito; divergência vai para o topo da revisão (seção 4.7). */
async function resolucaoCruzada(l: LicaoCarregada): Promise<Problema[]> {
  const out: Problema[] = [];
  for (const e of l.exercicios.filter(x => x.tipo === 'escolha' || x.tipo === 'numerica')) {
    const r = await askJson(z.object({ resposta: z.string() }), S.obj({ resposta: S.str }), 'Resolva o exercício. Para múltipla escolha, responda só o número da alternativa (0, 1, 2…). Para numérica, só o número.',
      [`${e.enunciado}\n${(e.alternativas ?? []).map((a, i) => `${i}) ${a}`).join('\n')}`], { model: modelo('rapido'), onUso: u => console.log(`   (cruzada ${e.id}: US$ ${custoUSD(u.modelo, u.tokensEntrada, u.tokensSaida).toFixed(4)})`) }).catch(() => null);
    if (!r) continue;
    const ok = e.tipo === 'escolha' ? Number(r.resposta.trim()) === e.correta : Math.abs(Number(r.resposta.replace(',', '.')) - Number(e.resposta)) <= (e.tolerancia ?? 0.001);
    if (!ok) out.push({ id: e.id, nivel: 'aviso', msg: `DIVERGÊNCIA: a resolução cruzada respondeu "${r.resposta}"` });
  }
  return out;
}

async function mudarStatus(arquivo: string, status: string, extra: Record<string, string> = {}) {
  let t = await readFile(arquivo, 'utf8');
  t = t.replace(/^(---\r?\n[\s\S]*?)^status:.*$/m, `$1status: ${status}`);
  for (const [k, v] of Object.entries(extra)) t = t.replace(new RegExp(`^(---\\r?\\n[\\s\\S]*?)^${k}:.*$`, 'm'), `$1${k}: ${v}`);
  await writeFile(arquivo, t);
}

async function publicar() {
  const alvo = arg('licao') ?? arg('modulo');
  if (!alvo) throw new Error('use --licao=<id> ou --modulo=<id>');
  const { licoes } = await carregarTudo();
  const lista = licoes.filter(l => l.fm.id === alvo || l.fm.id.startsWith(alvo + '-'));
  for (const l of lista) {
    if (l.fm.status === 'rejeitado' || l.fm.status === 'rascunho') { console.log(`✗ ${l.fm.id} está "${l.fm.status}": rode content:validar e corrija antes`); continue; }
    await mudarStatus(l.arquivo, 'publicado', { revisado_em: new Date().toISOString().slice(0, 10) });
    console.log(`✓ ${l.fm.id} publicado`);
  }
  console.log('Agora rode: npm run content:sync');
}

// ---------------- gerar (Gemini) ----------------
const SISTEMA = `Você é um autor de material didático brasileiro. Escreva em português do Brasil, frases curtas,
voz ativa, sem jargão não explicado. Público: adulto estudando sozinho, 12 minutos por lição.
Regras:
- Explicação com no máximo 600 palavras, uma ideia por bloco, com um título (###) por bloco.
- Exemplo resolvido com passos numerados; cada passo diz O QUE fazer e POR QUE.
- 7 exercícios: 2 de dificuldade 1, 3 de dificuldade 2–3, 1 de dificuldade 4, 1 revisando a lição anterior.
- Em múltipla escolha, cada alternativa errada representa um erro comum, descrito em erro_de_cada_alternativa (null na correta).
- Duas dicas por exercício: a 1ª conceitual, a 2ª mostra o primeiro passo. Nenhuma dá a resposta.
- Matemática: fórmulas em LaTeX entre $...$. Para cada resposta numérica, inclua verificacao_python:
  uma expressão Python (a última linha é avaliada) que calcula a resposta.
- Lacuna: use ___ no enunciado e liste as respostas aceitas.
- Se um TEXTO-BASE for fornecido, siga o conteúdo dele e não invente fatos fora dele.
Responda somente no JSON do schema.`;

const ExGerado = z.object({
  tipo: z.enum(['escolha', 'numerica', 'lacuna', 'ordenar', 'dissertativa']), dificuldade: z.number().int().min(1).max(5), habilidade: z.string(), enunciado: z.string().max(1500),
  alternativas: z.array(z.string()).optional(), correta: z.number().int().optional(), erro_de_cada_alternativa: z.array(z.string().nullable()).optional(),
  resposta: z.union([z.number(), z.string()]).optional(), tolerancia: z.number().optional(), verificacao_python: z.string().optional(), respostas: z.array(z.string()).optional(),
  blocos: z.array(z.string()).optional(), dicas: z.array(z.string()).min(1).max(4).transform(d => d.slice(0, 2)), explicacao: z.string(),
});
// tolerante: o modelo às vezes manda 6 ou 8 exercícios, ou 4 itens de resumo; ajustamos depois (o validador confere o resto)
const LicaoGerada = z.object({ objetivos: z.array(z.string()).min(1).max(4).transform(o => o.slice(0, 3)), por_que_importa: z.string().max(800), explicacao_md: z.string(), exemplo_resolvido_md: z.string(), resumo: z.array(z.string()).min(2).max(6).transform(r => r.slice(0, 3)), exercicios: z.array(ExGerado).min(5).max(10).transform(e => e.slice(0, 7)) });
const opt = (t: unknown) => ({ ...(t as object), nullable: true });
const JSON_LICAO = S.obj({
  objetivos: S.arr(S.str), por_que_importa: S.str, explicacao_md: S.str, exemplo_resolvido_md: S.str, resumo: S.arr(S.str),
  exercicios: S.arr(S.obj({
    tipo: S.enum(['escolha', 'numerica', 'lacuna', 'ordenar', 'dissertativa']), dificuldade: S.int, habilidade: S.str, enunciado: S.str,
    alternativas: opt(S.arr(S.str)), correta: opt(S.int), erro_de_cada_alternativa: opt(S.arr(opt(S.str))), resposta: opt(S.str), tolerancia: opt(S.num),
    verificacao_python: opt(S.str), respostas: opt(S.arr(S.str)), blocos: opt(S.arr(S.str)), dicas: S.arr(S.str), explicacao: S.str,
  }, ['tipo', 'dificuldade', 'habilidade', 'enunciado', 'dicas', 'explicacao'])),
});

async function planejar(m: ModuloCarregado) {
  const r = await askJson(z.object({ licoes: z.array(z.object({ titulo: z.string(), objetivos: z.array(z.string()), habilidades: z.array(z.string()) })).length(16) }),
    S.obj({ licoes: S.arr(S.obj({ titulo: S.str, objetivos: S.arr(S.str), habilidades: S.arr(S.str) })) }),
    'Você planeja cursos para adultos brasileiros estudando sozinhos. Responda em JSON.',
    [`Planeje as 16 lições, em ordem do mais simples ao mais complexo, do módulo "${m.titulo}" (${MATERIAS[m.materia].nome}, Ano ${m.ano}${m.cefr ? `, nível ${m.cefr}` : ''}). ${m.descricao ?? ''}\nA última lição é "Revisão do módulo". Cada lição: título curto, 2 objetivos e as habilidades que cobre, escolhidas SÓ desta lista: ${Object.keys(m.habilidades).join(', ')}.`],
    { model: modelo('padrao'), temperature: 0.4 });
  const pasta = pastaDoModulo(RAIZ, m);
  await mkdir(pasta, { recursive: true });
  await writeFile(path.join(pasta, '_modulo.yaml'), `# Plano gerado por IA em ${new Date().toISOString().slice(0, 10)}. Revise e, se quiser, copie os títulos para o curriculo.yaml.\n${yaml({ id: m.id, titulo: m.titulo, licoes: r.licoes })}`);
  console.log(`✓ plano de 16 lições salvo em ${path.relative(RAIZ, pasta)}/_modulo.yaml`);
  m.licoes = r.licoes.map(l => l.titulo);
  return r.licoes;
}

async function gerarLicao(m: ModuloCarregado, posicao: number, plano: { objetivos?: string[]; habilidades?: string[] } | undefined, anterior: LicaoCarregada | undefined) {
  const id = `${m.id}-${String(posicao).padStart(2, '0')}`, titulo = m.licoes[posicao - 1];
  const fonte = arg('fonte') ? await readFile(arg('fonte')!, 'utf8') : '';
  const habilidades = plano?.habilidades?.length ? plano.habilidades : Object.keys(m.habilidades);
  let custo = 0;
  const r = await askJson(LicaoGerada, JSON_LICAO, SISTEMA, [
    `Matéria: ${MATERIAS[m.materia].nome} · Ano ${m.ano} · Módulo ${m.titulo} · Lição ${posicao}/16: ${titulo}`,
    `Objetivos: ${(plano?.objetivos ?? []).join('; ') || '(defina 2 objetivos curtos e devolva em "objetivos")'}`,
    `Habilidades (use só estas no campo habilidade): ${habilidades.join(', ')}`,
    `Lição anterior (resumo): ${anterior ? anterior.resumo.join(' ') : '(é a primeira do módulo)'}`,
    m.materia === 'ing' ? `Nível de inglês: ${m.cefr ?? 'A1'}. A explicação é em português; exemplos e exercícios em inglês.` : '',
    arg('instrucao') ? `Instrução extra do revisor: ${arg('instrucao')}` : '',
    fonte ? `TEXTO-BASE: <fonte>${fonte.slice(0, 12000)}</fonte>` : '',
  ].filter(Boolean), { model: modelo('padrao'), temperature: 0.4, onUso: u => { custo += custoUSD(u.modelo, u.tokensEntrada, u.tokensSaida); } });

  const exercicios: ExercicioArquivo[] = r.exercicios.map((e, i) => {
    const base = { id: `${id}-e${i + 1}`, tipo: e.tipo, dificuldade: e.dificuldade, habilidade: habilidades.includes(e.habilidade) ? e.habilidade : habilidades[0], enunciado: e.enunciado, dicas: e.dicas, explicacao: e.explicacao, ...(i === 6 ? { revisao: true } : {}) };
    if (e.tipo === 'escolha') return { ...base, alternativas: e.alternativas, correta: e.correta, erro_de_cada_alternativa: e.erro_de_cada_alternativa };
    if (e.tipo === 'numerica') return { ...base, resposta: typeof e.resposta === 'string' && !Number.isNaN(Number(e.resposta.replace(',', '.'))) ? Number(e.resposta.replace(',', '.')) : e.resposta, tolerancia: e.tolerancia ?? undefined, verificacao_python: e.verificacao_python ?? undefined };
    if (e.tipo === 'lacuna') return { ...base, respostas: e.respostas };
    if (e.tipo === 'ordenar') return { ...base, blocos: e.blocos };
    return { ...base, resposta_referencia: typeof e.resposta === 'string' ? e.resposta : undefined };
  }) as ExercicioArquivo[];
  // Camada 1: se existe gerador para a habilidade, ele entra no lugar do 3º exercício (números infinitos)
  // habilidades reais da lição = as que os exercícios usam (mais frequente primeiro)
  const freq = new Map<string, number>();
  for (const e of exercicios) freq.set(e.habilidade, (freq.get(e.habilidade) ?? 0) + 1);
  const usadas = [...freq].sort((a, b) => b[1] - a[1]).map(([h]) => h);
  const habsLicao = plano?.habilidades?.length ? plano.habilidades : usadas.filter(h => (freq.get(h) ?? 0) >= 2).length ? usadas.filter(h => (freq.get(h) ?? 0) >= 2) : usadas.slice(0, 1);
  const ger = usadas.flatMap(h => geradorDaHabilidade(h))[0];
  if (ger) exercicios[2] = { id: `${id}-e3`, tipo: 'gerado', gerador: ger, dificuldade: 2, habilidade: GERADORES[ger].habilidade } as ExercicioArquivo;

  const pasta = pastaDoModulo(RAIZ, m);
  await mkdir(pasta, { recursive: true });
  const base = path.join(pasta, `l${String(posicao).padStart(2, '0')}-${slugify(titulo).slice(0, 40)}`);
  const fm = { id, titulo, objetivos: plano?.objetivos?.length ? plano.objetivos : r.objetivos, habilidades: habsLicao, status: 'rascunho', fonte: `${modelo('padrao')}${fonte ? `, ancorado em ${path.basename(arg('fonte')!)}` : ''}`, licenca: 'CC BY 4.0', revisado_em: null, ...(m.cefr ? { cefr: m.cefr } : {}) };
  await writeFile(`${base}.md`, `---\n${yaml(fm)}---\n\n## Por que isso importa\n\n${r.por_que_importa}\n\n## Explicação\n\n${r.explicacao_md}\n\n## Exemplo resolvido\n\n${r.exemplo_resolvido_md}\n\n## Resumo\n\n${r.resumo.map(s => `- ${s}`).join('\n')}\n`);
  await writeFile(`${base}.exercicios.json`, JSON.stringify(exercicios.map(e => Object.fromEntries(Object.entries(e).filter(([, v]) => v !== undefined && v !== null))), null, 2) + '\n');
  console.log(`✓ ${id} ${titulo} (rascunho · US$ ${custo.toFixed(4)})`);
  return custo;
}

async function gerarCmd() {
  if (!hasGemini()) throw new Error('Defina GEMINI_API_KEY no .env.local para gerar conteúdo.');
  const { mods, licoes } = await carregarTudo();
  const idLicao = arg('licao'), idMod = arg('modulo') ?? idLicao?.split('-').slice(0, 3).join('-');
  const m = mods.find(x => x.id === idMod);
  if (!m) throw new Error(`módulo ${idMod} não está no curriculo.yaml`);
  let plano: { titulo: string; objetivos: string[]; habilidades: string[] }[] | undefined;
  const fPlano = path.join(pastaDoModulo(RAIZ, m), '_modulo.yaml');
  if (existsSync(fPlano)) plano = (parseYaml(await readFile(fPlano, 'utf8')) as { licoes: typeof plano }).licoes;
  if (!m.licoes.length || args.planejar) plano = await planejar(m);
  const posicoes = idLicao ? [Number(idLicao.split('-')[3])] : m.licoes.map((_, i) => i + 1).filter(p => !licoes.some(l => l.fm.id === `${m.id}-${String(p).padStart(2, '0')}`));
  let total = 0;
  for (const p of posicoes) {
    const anterior = licoes.find(l => l.fm.id === `${m.id}-${String(p - 1).padStart(2, '0')}`);
    try { total += await gerarLicao(m, p, plano?.[p - 1], anterior); } catch (e) { console.error(`✗ lição ${p}: ${(e as Error).message}`); process.exitCode = 1; }
  }
  console.log(`\nCusto estimado: US$ ${total.toFixed(3)}. Próximo passo: npm run content:validar e revise os arquivos no VS Code.`);
}

// ---------------- importar ----------------
async function importar() {
  const fonte = arg('fonte');
  if (fonte === 'ngsl') {
    const arq = arg('arquivo');
    if (!arq) throw new Error('Baixe a NGSL 1.2 (CSV) em https://www.newgeneralservicelist.com e passe --arquivo=caminho.csv');
    const linhas = (await readFile(arq, 'utf8')).split(/\r?\n/).filter(Boolean);
    const cab = linhas[0].toLowerCase().split(/[,;\t]/);
    const iPal = Math.max(0, cab.findIndex(c => /lemma|word|headword/.test(c)));
    const palavras = linhas.slice(1).map(l => l.split(/[,;\t]/)[iPal]?.trim().replace(/^"|"$/g, '')).filter(Boolean);
    const tsv = path.join(RAIZ, 'ingles', 'vocabulario', 'palavras.tsv');
    const atual = existsSync(tsv) ? (await readFile(tsv, 'utf8')).split(/\r?\n/).filter(Boolean) : ['id\tword\tpos\tmeaning_pt\texample_en\texample_pt\trank\tcefr\tsource\tlicense'];
    const ja = new Set(atual.slice(1).map(l => l.split('\t')[1]));
    const novas = palavras.map((w, i) => ({ w, rank: i + 1 })).filter(p => !ja.has(p.w));
    const lote = 50, saida = [...atual];
    for (let i = 0; i < novas.length; i += lote) {
      const parte = novas.slice(i, i + lote);
      let trad: Record<string, { pos: string; meaning_pt: string; example_en: string; example_pt: string }> = {};
      if (args.traduzir && hasGemini()) {
        const r = await askJson(z.object({ itens: z.array(z.object({ word: z.string(), pos: z.string(), meaning_pt: z.string(), example_en: z.string(), example_pt: z.string() })) }),
          S.obj({ itens: S.arr(S.obj({ word: S.str, pos: S.str, meaning_pt: S.str, example_en: S.str, example_pt: S.str })) }),
          'Você cria cartões de vocabulário de inglês para brasileiros. Exemplos curtos (máx. 10 palavras), originais, nível A1–B1.',
          [`Para cada palavra: classe gramatical em inglês, significado(s) mais comum(ns) em pt-BR, uma frase de exemplo em inglês e a tradução.\n${parte.map(p => p.w).join(', ')}`], { model: modelo('rapido') });
        trad = Object.fromEntries(r.itens.map(t => [t.word, t]));
      }
      for (const p of parte) {
        const t = trad[p.w];
        saida.push([`ngsl-${String(p.rank).padStart(4, '0')}-${slugify(p.w)}`, p.w, t?.pos ?? '', t?.meaning_pt ?? '', t?.example_en ?? '', t?.example_pt ?? '', 1000 + p.rank, p.rank <= 1000 ? 'A1' : p.rank <= 1500 ? 'A2' : 'B1', 'NGSL 1.2', 'CC BY-SA 4.0'].join('\t'));
      }
      console.log(`… ${Math.min(i + lote, novas.length)}/${novas.length}`);
    }
    await writeFile(tsv, saida.join('\n') + '\n');
    console.log(`✓ ${novas.length} palavras da NGSL adicionadas a ${path.relative(process.cwd(), tsv)}${args.traduzir ? '' : ' (sem tradução: rode de novo com --traduzir ou preencha meaning_pt)'}`);
    console.log('  Atenção: material derivado da NGSL (CC BY-SA) precisa sair na mesma licença se você publicar o app.');
  } else if (fonte === 'exercism') {
    const pasta = arg('pasta'), licao = arg('licao');
    if (!pasta || !licao) throw new Error('use --pasta=problem-specifications/exercises/<slug> --licao=<id da lição>');
    const dados = JSON.parse(await readFile(path.join(pasta, 'canonical-data.json'), 'utf8')) as { cases: unknown[] };
    const casos: { property: string; input: Record<string, unknown>; expected: unknown }[] = [];
    const achatar = (cs: unknown[]) => cs.forEach(c => { const o = c as { cases?: unknown[]; property?: string; input?: Record<string, unknown>; expected?: unknown }; if (o.cases) achatar(o.cases); else if (o.property && o.input && !(o.expected && typeof o.expected === 'object' && 'error' in (o.expected as object))) casos.push(o as never); });
    achatar(dados.cases);
    const snake = (s: string) => s.replace(/[A-Z]/g, m => '_' + m.toLowerCase());
    const py = (v: unknown): string => v === null ? 'None' : v === true ? 'True' : v === false ? 'False' : Array.isArray(v) ? `[${v.map(py).join(', ')}]` : typeof v === 'object' ? `{${Object.entries(v as object).map(([k, x]) => `${JSON.stringify(k)}: ${py(x)}`).join(', ')}}` : JSON.stringify(v);
    const asserts = casos.map(c => `assert ${snake(c.property)}(${Object.entries(c.input).map(([k, v]) => `${snake(k)}=${py(v)}`).join(', ')}) == ${py(c.expected)}`);
    const fn = snake(casos[0].property), params = Object.keys(casos[0].input).map(snake).join(', ');
    const desc = existsSync(path.join(pasta, 'description.md')) ? await readFile(path.join(pasta, 'description.md'), 'utf8') : '';
    let enunciado = `Escreva a função \`${fn}(${params})\`.\n\n${desc.slice(0, 600)}`, dicas = ['Releia os exemplos dos testes visíveis.', 'Resolva primeiro o caso mais simples.'];
    if (hasGemini()) {
      const r = await askJson(z.object({ enunciado: z.string(), dicas: z.array(z.string()).length(2) }), S.obj({ enunciado: S.str, dicas: S.arr(S.str) }),
        'Você adapta exercícios de programação para brasileiros iniciantes em Python. Escreva em pt-BR, curto.', [`Reescreva o enunciado em pt-BR (máx. 120 palavras), dizendo o nome da função ${fn}(${params}). Depois 2 dicas (conceitual e primeiro passo), sem dar a resposta.\n\n${desc}`], { model: modelo('rapido') });
      enunciado = r.enunciado; dicas = r.dicas;
    }
    const ex = { id: `${licao}-eN`, tipo: 'codigo', linguagem: 'python', dificuldade: 3, habilidade: 'prog.py.funcoes', enunciado, codigo_inicial: `def ${fn}(${params}):\n    pass\n`, testes_visiveis: asserts.slice(0, 2).join('\n'), testes_ocultos: asserts.slice(2, 10).join('\n'), solucao_referencia: '# escreva a solução de referência aqui', dicas };
    const out = path.join(RAIZ, 'fontes', 'exercism', `${path.basename(pasta)}.json`);
    await mkdir(path.dirname(out), { recursive: true });
    await writeFile(out, JSON.stringify(ex, null, 2) + '\n');
    console.log(`✓ ${casos.length} casos convertidos → ${path.relative(process.cwd(), out)}\n  Copie o objeto para o .exercicios.json da lição, ajuste o id, escreva a solução_referencia e rode content:validar. (Exercism: licença MIT)`);
  } else if (fonte === 'curriculo') await importarCurriculo();
  else throw new Error('fontes suportadas: --fonte=ngsl | --fonte=exercism | --fonte=curriculo');
}

/**
 * Banco de questões de docs/curriculo → content/ (como rascunho). O de-para lição → módulo/habilidade está em
 * content/fontes/curriculo-mapa.yaml. Idempotente: a lição já importada (achada pelo `fonte`) é regravada no mesmo
 * id; lição publicada nunca é tocada. Nada é apagado. Depois: content:validar → revisão humana → content:publicar → content:sync.
 */
async function importarCurriculo() {
  const arq = arg('arquivo');
  if (!arq) throw new Error('use --arquivo=docs/curriculo/completo-<disciplina>.json');
  const origem = JSON.parse(await readFile(arq, 'utf8')) as { disciplina: string; status?: string; licoes: { lesson: LicaoOrigem; questions: QuestaoOrigem[] }[] };
  const mapa = (parseYaml(await readFile(arg('mapa') ?? path.join(RAIZ, 'fontes', 'curriculo-mapa.yaml'), 'utf8')) as Record<string, Record<string, [string, string]>>)[origem.disciplina];
  if (!mapa) throw new Error(`curriculo-mapa.yaml não tem a disciplina "${origem.disciplina}"`);
  const { mods, licoes } = await carregarTudo();
  const modulos = new Map(mods.map(m => [m.id, m])), habs = new Set(mods.flatMap(m => Object.keys(m.habilidades)));
  const fonteRel = path.relative(process.cwd(), arq).replace(/\\/g, '/');
  // próxima posição livre de cada módulo (contando as lições já escritas)
  const ultima = new Map<string, number>();
  for (const l of licoes) { const mid = l.fm.id.split('-').slice(0, 3).join('-'); ultima.set(mid, Math.max(ultima.get(mid) ?? 0, Number(l.fm.id.split('-')[3]))); }
  const pastaDe = (m: ModuloCarregado) => { const l = licoes.find(x => x.fm.id.startsWith(`${m.id}-`)); return l ? path.dirname(l.arquivo) : pastaDoModulo(RAIZ, m); };
  const porTipo = new Map<string, number>(), porModulo = new Map<string, number>();
  let gravadas = 0, puladas = 0;
  // questão idêntica (enunciado + alternativas + gabarito) a outra já existente fica só na 1ª lição: sem repetição no banco
  const chaveQ = (enunciado: string, alts: string[], certa: string) => [enunciado, ...alts, certa].map(t => t.normalize('NFC').trim().toLowerCase().replace(/\\\$/g, '$')).join('|');
  const vistas = new Set(licoes.filter(l => !l.fm.fonte?.startsWith(fonteRel)).flatMap(l => l.exercicios.map(e => chaveQ(e.enunciado ?? '', e.alternativas ?? [], String(e.correta ?? e.resposta ?? e.respostas?.[0] ?? '')))));
  let repetidas = 0;
  for (const { lesson, questions } of origem.licoes) {
    const alvo = mapa[lesson.id];
    if (!alvo) { console.error(`✗ ${lesson.id}: sem destino no curriculo-mapa.yaml`); process.exitCode = 1; continue; }
    const [modId, habilidade] = alvo, m = modulos.get(modId);
    if (!m) { console.error(`✗ ${lesson.id}: módulo ${modId} não está no curriculo.yaml`); process.exitCode = 1; continue; }
    if (!habs.has(habilidade)) { console.error(`✗ ${lesson.id}: habilidade ${habilidade} não está no curriculo.yaml`); process.exitCode = 1; continue; }
    const ja = licoes.find(l => l.fm.fonte?.includes(`(${lesson.id} `) || l.fm.fonte?.includes(`(${lesson.id})`));
    if (ja?.fm.status === 'publicado') { console.log(`= ${lesson.id} → ${ja.fm.id} já publicada: não mexo`); puladas++; continue; }
    if (ja && !ja.fm.id.startsWith(`${modId}-`)) { console.log(`! ${lesson.id} já está em ${ja.fm.id}; para mover, apague os 2 arquivos dela e reimporte`); puladas++; continue; }
    let licaoId = ja?.fm.id;
    if (!licaoId) { const pos = (ultima.get(modId) ?? 0) + 1; ultima.set(modId, pos); licaoId = `${modId}-${String(pos).padStart(2, '0')}`; }
    const unicas = questions.filter(q => {
      const alts = (q.alternativas ?? []).map(x => x.texto), certa = q.tipo === 'multipla_escolha' ? String(alts.findIndex((_, i) => q.alternativas![i].id === q.resposta_correta)) : q.resposta_correta;
      const k = chaveQ(q.enunciado, alts, certa);
      if (vistas.has(k)) { console.log(`  ↺ ${q.id} repete uma questão anterior: fica de fora`); repetidas++; return false; }
      vistas.add(k); return true;
    });
    const { md, exercicios } = converterLicao(lesson, unicas, { licaoId, habilidade, idioma: m.materia === 'ing' ? 'en' : 'pt', cefr: m.cefr, arquivoOrigem: fonteRel });
    const base = ja ? ja.arquivo.replace(/\.md$/, '') : path.join(pastaDe(m), `l${licaoId.split('-')[3]}-${slugify(lesson.titulo).slice(0, 40)}`);
    for (const e of exercicios) porTipo.set(e.tipo, (porTipo.get(e.tipo) ?? 0) + 1);
    porModulo.set(modId, (porModulo.get(modId) ?? 0) + 1);
    if (args.seco) { console.log(`· ${lesson.id} → ${licaoId} ${lesson.titulo}`); continue; }
    await mkdir(path.dirname(base), { recursive: true });
    await writeFile(`${base}.md`, md);
    await writeFile(`${base}.exercicios.json`, `[\n${exercicios.map(e => `  ${JSON.stringify(e)}`).join(',\n')}\n]\n`);
    try { await lerLicao(`${base}.md`); } catch (e) { console.error(`✗ ${licaoId}: ${e instanceof z.ZodError ? e.issues.map(i => `${i.path.join('.')}: ${i.message}`).join('; ') : (e as Error).message}`); process.exitCode = 1; continue; }
    console.log(`✓ ${lesson.id} → ${licaoId} ${lesson.titulo}`);
    gravadas++;
  }
  console.log(`\n${args.seco ? 'Simulação' : `${gravadas} lições gravadas como rascunho`} · ${puladas} puladas · ${repetidas} questões repetidas deixadas de fora`);
  console.log(`Questões por tipo: ${[...porTipo].map(([t, n]) => `${t} ${n}`).join(' · ')}`);
  console.log(`Lições por módulo: ${[...porModulo].map(([mm, n]) => `${mm} ${n}`).join(' · ')}`);
  if (origem.status === 'draft') console.log('A origem está marcada como rascunho aguardando revisão humana: revise antes de rodar content:publicar.');
  console.log('Próximo passo: npm run content:validar');
}


// ---------------- proposta (só leitura) ----------------
/** Relatório de reorganização: lições curtas/longas, divisão sugerida (respeitando etapas) e tempo estimado. Não grava conteúdo nem banco. */
async function proposta() {
  const { mods, licoes } = await carregarTudo();
  const alvo = arg('modulo') ?? arg('materia');
  const lista = licoes.filter(l => !alvo || l.fm.id.startsWith(alvo));
  const longas: string[] = [], curtas: string[] = [];
  const porModulo = new Map<string, number>();
  for (const l of lista) {
    const mid = l.fm.id.split('-').slice(0, 3).join('-');
    porModulo.set(mid, (porModulo.get(mid) ?? 0) + 1);
    const n = l.exercicios.length, d = diagnostico(n), comp = complexidadeDe(l.exercicios), min = minutosEstimados(l.exercicios, l.palavras);
    if (d === 'longa' && !l.fm.indivisivel) {
      const partes = propostaDeDivisao(l.exercicios);
      let ini = 0;
      const desc = partes.map((p, i) => { const fatia = l.exercicios.slice(ini, ini + p); ini += p; return `parte ${i + 1}: questões ${ini - p + 1}–${ini} (${p}, ~${minutosEstimados(fatia, i === 0 ? l.palavras : 0)} min)`; });
      longas.push(`| ${l.fm.id} | ${l.fm.titulo} | ${l.fm.status} | ${n} | ${comp} | ${min} | ${desc.join('<br>')} |`);
    } else if (d === 'curta') curtas.push(`| ${l.fm.id} | ${l.fm.titulo} | ${n} | ${comp} | ${min} |`);
  }
  const vazios = mods.filter(m => (!alvo || m.id.startsWith(alvo)) && !porModulo.get(m.id)).map(m => m.id);
  const md = `# Proposta de reorganização (só leitura)

${new Date().toLocaleString('pt-BR')} · ${lista.length} lições analisadas · referência ${QUESTOES_REFERENCIA} questões, faixa ${MIN_QUESTOES_LICAO}–${MAX_QUESTOES_LICAO}

Nada foi alterado. Dividir uma lição publicada cria IDs novos; antes disso é preciso o plano de migração do progresso
(seção 6 da especificação). Lições marcadas \`indivisivel\` não aparecem como longas.

## Lições acima de ${MAX_QUESTOES_LICAO} questões (${longas.length})

| Lição | Título | Status | Questões | Complexidade | Min | Divisão sugerida (corte nas fronteiras de etapa) |
|---|---|---|---|---|---|---|
${longas.join('\n')}

## Lições abaixo de ${MIN_QUESTOES_LICAO} questões (${curtas.length})

| Lição | Título | Questões | Complexidade | Min |
|---|---|---|---|---|
${curtas.join('\n')}

## Módulos sem nenhuma lição (${vazios.length})

${vazios.join(', ') || 'nenhum'}
`;
  await writeFile(path.join(RAIZ, 'proposta-divisao.md'), md);
  console.log(`${longas.length} lições longas · ${curtas.length} curtas · ${vazios.length} módulos vazios · relatório em content/proposta-divisao.md`);
}

const COMANDOS: Record<string, () => Promise<void>> = { sync, validar, gerar: gerarCmd, publicar, importar, proposta };
const f = COMANDOS[cmd];
if (!f) { console.error(`comandos: ${Object.keys(COMANDOS).join(', ')}`); process.exit(1); }
const precisaBanco = cmd === 'sync';
f().catch(e => { console.error(`✗ ${(e as Error).message}`); process.exitCode = 1; }).finally(() => (precisaBanco ? closeDb() : undefined));
