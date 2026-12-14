// Formato do conteúdo em arquivos (seção 4.3) e o carregador usado pelos scripts content:*.
// Só roda no Node (scripts e testes): lê a pasta content/.
import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { parse as parseYaml } from 'yaml';
import { z } from 'zod';
import { GERADORES } from '@/lib/geradores';
import { MATERIAS, materiaPorSlug, RE_MATERIA, type Materia } from './materias';
import { blocosDaLicao, type BlocoExplicacao } from './explicacao';
import { minutosEstimados } from './tamanhoLicao';

/** Muda quando o formato gravado no banco muda: força o content:sync a regravar todas as lições. */
const VERSAO_FORMATO = 'f2';

export const STATUS = ['rascunho', 'validado', 'revisado', 'publicado', 'rejeitado'] as const;
export type Status = (typeof STATUS)[number];
/** Tipos guardados no banco e corrigidos pelo sistema. */
export const TIPOS = ['escolha', 'numerica', 'gerado', 'lacuna', 'ordenar', 'dissertativa', 'codigo', 'falar', 'pares', 'classificar', 'ponto', 'grafico'] as const;
export type TipoExercicio = (typeof TIPOS)[number];
/**
 * Tipos aceitos nos arquivos: os do banco + atalhos que viram um deles ao carregar.
 * vf (verdadeiro ou falso) → escolha com "Verdadeiro"/"Falso"; ditado (ouvir e digitar) → lacuna com áudio;
 * diagrama (regiões clicáveis numa imagem) → escolha com `regioes` (uma por alternativa);
 * comparar (A ? B) → escolha com "A > B" / "A = B" / "A < B"; corrigir (texto com erro) → lacuna com a versão correta.
 * "Ouvir e escolher" = escolha com `audio`; "escolha com imagem" = escolha com `imagem` e/ou `imagens`.
 */
export const TIPOS_ARQUIVO = [...TIPOS, 'vf', 'ditado', 'comparar', 'corrigir', 'diagrama'] as const;

const ID_LICAO = new RegExp(`^(${RE_MATERIA})-[1-5]-\\d{2}-\\d{2}$`);
const ID_EX = new RegExp(`^(${RE_MATERIA})-[1-5]-\\d{2}-\\d{2}-e\\d+$`);
const Imagem = z.object({ src: z.string().min(1).optional(), emoji: z.string().min(1).max(16).optional(), alt: z.string().min(3) })
  .refine(i => i.src || i.emoji, 'imagem precisa de src (arquivo em public/) ou emoji');

export const ExercicioArquivo = z.object({
  id: z.string().regex(ID_EX),
  tipo: z.enum(TIPOS_ARQUIVO),
  /** etapa da lição (1 reconhecimento, 2 prática, 3 desafio); sem ela, a lição é dividida em terços */
  etapa: z.number().int().min(1).max(3).optional(),
  dificuldade: z.number().int().min(1).max(5),
  habilidade: z.string().min(3),
  enunciado: z.string().max(1500).optional(),
  // escolha
  alternativas: z.array(z.string().min(1)).min(2).max(6).optional(),
  correta: z.number().int().min(0).optional(),
  /** escolha com mais de uma resposta certa (o aluno marca todas): substitui `correta` */
  corretas: z.array(z.number().int().min(0)).min(2).optional(),
  erro_de_cada_alternativa: z.array(z.string().nullable()).optional(),
  // numérica
  resposta: z.union([z.number(), z.string(), z.boolean()]).optional(), // numérica; vf: true/false; ditado: o texto
  // escolha com imagem: imagem do enunciado e/ou uma imagem por alternativa
  imagem: Imagem.optional(),
  imagens: z.array(Imagem).optional(),
  // associar pares: [esquerda, direita]
  pares: z.array(z.tuple([z.string().min(1), z.string().min(1)])).min(2).max(6).optional(),
  // áudio gravado opcional (senão, a voz do navegador lê `audio`)
  audio_url: z.string().optional(),
  tolerancia: z.number().min(0).optional(),
  verificacao_python: z.string().optional(),
  // lacuna
  respostas: z.array(z.string().min(1)).min(1).optional(),
  // ordenar
  blocos: z.array(z.string().min(1)).min(2).optional(),
  // classificar (arrastar para grupos): categorias e [item, índice da categoria]
  categorias: z.array(z.string().min(1)).min(2).max(4).optional(),
  itens: z.array(z.tuple([z.string().min(1), z.number().int().min(0)])).min(2).max(12).optional(),
  // comparar: os dois termos; `resposta` é '>', '<' ou '='
  a: z.string().min(1).optional(),
  b: z.string().min(1).optional(),
  // lacuna/corrigir com editor matemático: x² = x^2, 2·x = 2x, √(2) = sqrt(2) (expressao.ts)
  formato: z.enum(['texto', 'expressao']).optional(),
  // lacuna/corrigir com resposta livre curta: se a correção exata falhar, a IA julga o sentido (online; offline vale a exata)
  semantica: z.boolean().optional(),
  // ponto (plano cartesiano): os pontos certos (inteiros), a janela do plano e pontos de referência já desenhados
  pontos: z.array(z.tuple([z.number().int(), z.number().int()])).min(1).max(6).optional(),
  plano: z.object({ min: z.number().int().min(-20).max(0), max: z.number().int().min(1).max(20) }).optional(),
  referencias: z.array(z.tuple([z.number().int(), z.number().int(), z.string().max(12)])).max(6).optional(),
  // diagrama clicável: rótulo e retângulo [x, y, largura, altura] em % da imagem, por região (na ordem de `alternativas`)
  regioes: z.array(z.object({ rotulo: z.string().min(1).max(60), area: z.tuple([z.number().min(0).max(100), z.number().min(0).max(100), z.number().min(1).max(100), z.number().min(1).max(100)]) })).min(2).max(10).optional(),
  // gráfico de barras para construir: rótulo e valor certo de cada barra, escala do eixo
  barras: z.array(z.tuple([z.string().min(1).max(30), z.number()])).min(1).max(8).optional(),
  escala: z.object({ max: z.number().positive(), passo: z.number().positive() }).optional(),
  // corrigir: o texto com o erro (a versão certa vai em `respostas`)
  texto: z.string().min(1).max(600).optional(),
  // gerado
  gerador: z.string().optional(),
  params: z.record(z.unknown()).optional(),
  // dissertativa
  resposta_referencia: z.string().optional(),
  // código
  linguagem: z.enum(['python', 'javascript']).optional(),
  codigo_inicial: z.string().optional(),
  testes_visiveis: z.string().optional(),
  testes_ocultos: z.string().optional(),
  solucao_referencia: z.string().optional(),
  // inglês: texto lido em voz alta (listening) em escolha/lacuna; frase que o aluno deve falar (tipo falar)
  audio: z.string().max(600).optional(),
  frase: z.string().max(300).optional(),
  dicas: z.array(z.string()).max(3).optional(),
  explicacao: z.string().optional(),
  revisao: z.boolean().optional(), // revisa a lição anterior
  /** metadados pedagógicos da origem (banco de questões importado): não afetam a correção */
  meta: z.object({
    origem: z.string().optional(), categoria: z.string().optional(), conceito: z.string().optional(), habilidade_descricao: z.string().optional(),
    nivel_cognitivo: z.string().optional(), dificuldade_origem: z.string().optional(), tempo_estimado_segundos: z.number().int().positive().optional(),
    criterios_correcao: z.array(z.string()).optional(), raciocinio_exigido: z.string().optional(), justificativa_dificuldade: z.string().optional(),
    justificativa_alinhamento: z.string().optional(),
  }).optional(),
}).superRefine((e, ctx) => {
  const falta = (campo: string) => ctx.addIssue({ code: 'custom', message: `${e.tipo} precisa de "${campo}"`, path: [campo] });
  if (e.tipo !== 'gerado') {
    if (!e.enunciado) falta('enunciado');
    if (!e.explicacao && e.tipo !== 'codigo') falta('explicacao');
    if ((e.dicas?.length ?? 0) < 2 && e.tipo !== 'dissertativa' && e.tipo !== 'falar') falta('dicas (2)');
  }
  if (e.tipo === 'escolha') {
    if (!e.alternativas) falta('alternativas');
    else {
      if (e.corretas) {
        if (e.correta != null) ctx.addIssue({ code: 'custom', message: 'use correta OU corretas', path: ['corretas'] });
        if (new Set(e.corretas).size !== e.corretas.length || e.corretas.some(i => i >= e.alternativas!.length) || e.corretas.length >= e.alternativas.length) ctx.addIssue({ code: 'custom', message: 'corretas: índices distintos, dentro do intervalo e com pelo menos 1 errada', path: ['corretas'] });
      } else if (e.correta == null || e.correta >= e.alternativas.length) falta('correta (dentro do intervalo)');
      if (new Set(e.alternativas).size !== e.alternativas.length) ctx.addIssue({ code: 'custom', message: 'alternativas repetidas', path: ['alternativas'] });
      if (e.erro_de_cada_alternativa && e.erro_de_cada_alternativa.length !== e.alternativas.length) ctx.addIssue({ code: 'custom', message: 'erro_de_cada_alternativa com tamanho diferente', path: ['erro_de_cada_alternativa'] });
    }
  }
  if (e.tipo === 'numerica' && e.resposta == null) falta('resposta');
  if (e.tipo === 'lacuna') { if (!e.respostas) falta('respostas'); if (e.enunciado && !e.enunciado.includes('___')) ctx.addIssue({ code: 'custom', message: 'lacuna precisa de ___ no enunciado', path: ['enunciado'] }); }
  if (e.tipo === 'ordenar' && !e.blocos) falta('blocos');
  if (e.tipo === 'falar' && !e.frase) falta('frase');
  if (e.audio && !['escolha', 'lacuna', 'ditado', 'vf'].includes(e.tipo)) ctx.addIssue({ code: 'custom', message: 'audio só vale para escolha, lacuna, ditado e vf', path: ['audio'] });
  if (e.tipo === 'vf' && typeof e.resposta !== 'boolean') falta('resposta (true ou false)');
  if (e.tipo === 'ditado') { if (!e.audio && !e.audio_url) falta('audio'); if (typeof e.resposta !== 'string' && !e.respostas) falta('resposta (o texto ouvido)'); }
  if (e.tipo === 'classificar') {
    if (!e.categorias) falta('categorias');
    if (!e.itens) falta('itens');
    if (e.categorias && e.itens) {
      if (e.itens.some(([, c]) => c >= e.categorias!.length)) ctx.addIssue({ code: 'custom', message: 'item com categoria fora do intervalo', path: ['itens'] });
      if (new Set(e.itens.map(i => i[0])).size !== e.itens.length) ctx.addIssue({ code: 'custom', message: 'itens repetidos', path: ['itens'] });
      if (new Set(e.itens.map(i => i[1])).size < 2) ctx.addIssue({ code: 'custom', message: 'os itens precisam cair em pelo menos 2 categorias', path: ['itens'] });
    }
  }
  if (e.semantica && ((e.tipo !== 'lacuna' && e.tipo !== 'corrigir') || e.formato === 'expressao')) ctx.addIssue({ code: 'custom', message: 'semantica só vale para lacuna e corrigir de texto', path: ['semantica'] });
  if (e.formato === 'expressao' && e.tipo !== 'lacuna' && e.tipo !== 'corrigir') ctx.addIssue({ code: 'custom', message: 'formato "expressao" só vale para lacuna e corrigir', path: ['formato'] });
  if (e.tipo === 'diagrama') {
    if (!e.regioes) falta('regioes');
    if (!e.imagem?.src) falta('imagem (com src: o diagrama)');
    if (e.correta == null && !e.corretas) falta('correta ou corretas');
    if (e.regioes && e.regioes.some(r => r.area[0] + r.area[2] > 100 || r.area[1] + r.area[3] > 100)) ctx.addIssue({ code: 'custom', message: 'região passa da borda da imagem', path: ['regioes'] });
    if (e.regioes && new Set(e.regioes.map(r => r.rotulo)).size !== e.regioes.length) ctx.addIssue({ code: 'custom', message: 'rótulos de região repetidos', path: ['regioes'] });
    if (e.regioes && [e.correta, ...(e.corretas ?? [])].some(i => i != null && i >= e.regioes!.length)) ctx.addIssue({ code: 'custom', message: 'correta fora das regiões', path: ['correta'] });
  }
  if (e.tipo === 'grafico') {
    if (!e.barras) falta('barras');
    if (!e.escala) falta('escala');
    if (e.barras && e.escala) {
      const { max, passo } = e.escala;
      if (e.barras.some(([, v]) => v < 0 || v > max || Math.abs(v / passo - Math.round(v / passo)) > 1e-9)) ctx.addIssue({ code: 'custom', message: 'valor de barra fora da escala ou fora do passo', path: ['barras'] });
      if (max / passo > 50) ctx.addIssue({ code: 'custom', message: 'escala com mais de 50 passos', path: ['escala'] });
    }
  }
  if (e.tipo === 'ponto') {
    if (!e.pontos) falta('pontos');
    else {
      const { min, max } = e.plano ?? { min: -6, max: 6 };
      if (e.pontos.some(([x, y]) => x < min || x > max || y < min || y > max)) ctx.addIssue({ code: 'custom', message: `ponto fora do plano (${min} a ${max})`, path: ['pontos'] });
      if (new Set(e.pontos.map(p => p.join(','))).size !== e.pontos.length) ctx.addIssue({ code: 'custom', message: 'pontos repetidos', path: ['pontos'] });
    }
  }
  if (e.tipo === 'comparar') { if (!e.a) falta('a'); if (!e.b) falta('b'); if (!['>', '<', '='].includes(String(e.resposta))) falta("resposta ('>', '<' ou '=')"); }
  if (e.tipo === 'corrigir') { if (!e.texto) falta('texto'); if (!e.respostas) falta('respostas (a versão correta)'); }
  if (e.tipo === 'pares') {
    if (!e.pares) falta('pares');
    else for (const lado of [0, 1] as const) if (new Set(e.pares.map(p => p[lado])).size !== e.pares.length) ctx.addIssue({ code: 'custom', message: 'pares com itens repetidos', path: ['pares'] });
  }
  if (e.imagens && e.alternativas && e.imagens.length !== e.alternativas.length) ctx.addIssue({ code: 'custom', message: 'imagens: uma por alternativa', path: ['imagens'] });
  if (e.tipo === 'gerado') { if (!e.gerador) falta('gerador'); else if (!GERADORES[e.gerador]) ctx.addIssue({ code: 'custom', message: `gerador desconhecido: ${e.gerador}`, path: ['gerador'] }); }
  if (e.tipo === 'codigo') for (const k of ['linguagem', 'codigo_inicial', 'testes_visiveis', 'testes_ocultos', 'solucao_referencia'] as const) if (e[k] == null || (k !== 'codigo_inicial' && !e[k])) falta(k);
});
export type ExercicioArquivo = z.infer<typeof ExercicioArquivo>;

/** Converte os atalhos de arquivo (vf, ditado) no tipo guardado no banco. */
export function normalizarExercicio(e: ExercicioArquivo): ExercicioArquivo & { tipo: TipoExercicio } {
  if (e.tipo === 'vf') return { ...e, tipo: 'escolha', alternativas: ['Verdadeiro', 'Falso'], correta: e.resposta === true ? 0 : 1, resposta: undefined };
  if (e.tipo === 'diagrama') return { ...e, tipo: 'escolha', alternativas: e.regioes!.map(r => r.rotulo) };
  if (e.tipo === 'comparar') {
    const alts = ['>', '=', '<'].map(r => `${e.a} ${r} ${e.b}`);
    return { ...e, tipo: 'escolha', alternativas: alts, correta: ['>', '=', '<'].indexOf(String(e.resposta)), resposta: undefined, a: undefined, b: undefined };
  }
  if (e.tipo === 'corrigir')
    return { ...e, tipo: 'lacuna', enunciado: `${e.enunciado ?? 'Encontre e corrija o erro:'}\n\n> ${e.texto}\n\nVersão correta: ___`, texto: undefined };
  if (e.tipo === 'ditado') {
    const texto = typeof e.resposta === 'string' ? e.resposta : e.respostas![0];
    return { ...e, tipo: 'lacuna', enunciado: e.enunciado?.includes('___') ? e.enunciado : `${e.enunciado ?? 'Ouça e escreva o que ouviu:'} ___`, respostas: [...new Set([texto, ...(e.respostas ?? [])])], resposta: undefined };
  }
  return e as ExercicioArquivo & { tipo: TipoExercicio };
}

export const FrontmatterLicao = z.object({
  id: z.string().regex(ID_LICAO),
  titulo: z.string().min(3),
  objetivos: z.array(z.string()).min(1),
  habilidades: z.array(z.string()).min(1),
  bncc: z.array(z.string()).optional(),
  cefr: z.string().optional(),
  /** opcional: sem ele, o tempo é estimado pelas questões e pela teoria (tamanhoLicao.ts) */
  minutos: z.number().int().min(3).max(60).optional(),
  status: z.enum(STATUS),
  fonte: z.string().optional(),
  licenca: z.string().optional(),
  icone: z.string().regex(/^[a-z0-9-]+$/).optional(),
  /** conteúdo que não pode ser separado: fica numa lição só, mesmo acima de 12 questões */
  indivisivel: z.boolean().optional(),
  revisado_em: z.union([z.string(), z.date()]).nullable().optional(),
});

export const ModuloCurriculo = z.object({
  id: z.string().regex(new RegExp(`^(${RE_MATERIA})-[1-5]-\\d{2}$`)),
  titulo: z.string(),
  descricao: z.string().optional(),
  bncc: z.array(z.string()).optional(),
  cefr: z.string().optional(),
  cenario: z.string().optional(), // inglês: cenário da conversa do módulo
  projeto: z.string().optional(), // programação: projeto do módulo
  /** módulo de base/reforço: sempre liberado, não trava o seguinte e só aparece com lição publicada */
  opcional: z.boolean().optional(),
  habilidades: z.record(z.string()).default({}),
  licoes: z.array(z.string()).default([]), // sem teto: o módulo cresce com o conteúdo
});
export const Curriculo = z.record(z.array(z.object({ ano: z.number().int().min(1).max(5), modulos: z.array(ModuloCurriculo) })));
export type ModuloCurriculo = z.infer<typeof ModuloCurriculo>;

export interface LicaoCarregada {
  arquivo: string; fm: z.infer<typeof FrontmatterLicao> & { minutos: number }; porQueImporta: string; explicacao: string; exemplo: string; resumo: string[];
  /** explicação estruturada (objetivo, seções, exemplos, erros comuns, glossário, vocabulário…): ver explicacao.ts */
  blocos: BlocoExplicacao[];
  exercicios: (ExercicioArquivo & { tipo: TipoExercicio })[]; hash: string; palavras: number;
}
export interface ModuloCarregado extends ModuloCurriculo { materia: Materia; ano: number; posicao: number }

export const RAIZ = path.resolve(process.env.CONTENT_DIR || 'content');

export async function lerCurriculo(raiz = RAIZ): Promise<ModuloCarregado[]> {
  const bruto = Curriculo.parse(parseYaml(await readFile(path.join(raiz, 'curriculo.yaml'), 'utf8')));
  const out: ModuloCarregado[] = [];
  for (const [slug, anos] of Object.entries(bruto)) {
    const materia = materiaPorSlug(slug);
    if (!materia) throw new Error(`curriculo.yaml: matéria desconhecida "${slug}" (use ${Object.values(MATERIAS).map(m => m.slug).join(', ')})`);
    for (const a of anos) a.modulos.forEach(m => out.push({ ...m, materia, ano: a.ano, posicao: Number(m.id.split('-')[2]) }));
  }
  return out;
}

/** Separa o frontmatter YAML do corpo Markdown. */
export function separarFrontmatter(texto: string) {
  const m = texto.replace(/^﻿/, '').match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) throw new Error('arquivo sem frontmatter (--- ... ---)');
  return { dados: parseYaml(m[1]) as unknown, corpo: m[2] };
}

/** Quebra o corpo nas seções ## Por que isso importa / Explicação / Exemplo resolvido / Resumo. */
export function secoes(corpo: string) {
  const partes: Record<string, string> = {};
  let atual = '_';
  for (const linha of corpo.split(/\r?\n/)) {
    const h = linha.match(/^##\s+(.+?)\s*$/);
    if (h) { atual = h[1].toLowerCase(); partes[atual] = ''; continue; }
    partes[atual] = (partes[atual] ?? '') + linha + '\n';
  }
  const pegar = (...nomes: string[]) => (nomes.map(n => partes[n]).find(Boolean) ?? '').trim();
  const resumo = pegar('resumo').split('\n').map(l => l.replace(/^\s*[-*]\s+/, '').trim()).filter(Boolean);
  return { porQueImporta: pegar('por que isso importa'), explicacao: pegar('explicação', 'explicacao'), exemplo: pegar('exemplos resolvidos', 'exemplo resolvido', 'exemplos', 'exemplo'), resumo };
}

export const contarPalavras = (md: string) => md.replace(/```[\s\S]*?```/g, ' ').replace(/\$[^$]*\$/g, ' x ').split(/\s+/).filter(w => /\p{L}|\d/u.test(w)).length;

export async function lerLicao(arquivo: string): Promise<LicaoCarregada> {
  const texto = await readFile(arquivo, 'utf8');
  const { dados, corpo } = separarFrontmatter(texto);
  const fm = FrontmatterLicao.parse(dados);
  const s = secoes(corpo);
  const arqEx = arquivo.replace(/\.md$/, '.exercicios.json');
  let exTexto = '[]';
  try { exTexto = await readFile(arqEx, 'utf8'); } catch { /* lição sem exercícios ainda */ }
  const brutos = z.array(ExercicioArquivo).parse(JSON.parse(exTexto));
  // etapa 1 → 2 → 3 (estável): a ordem define as etapas da economia e do anel
  const exercicios = brutos.map((e, i) => ({ e, i })).sort((a, b) => (a.e.etapa ?? 0) - (b.e.etapa ?? 0) || a.i - b.i).map(({ e }) => normalizarExercicio(e));
  const hash = createHash('sha256').update(VERSAO_FORMATO).update(texto).update(exTexto).digest('hex').slice(0, 16);
  const blocos = blocosDaLicao(corpo, fm.objetivos);
  const palavras = contarPalavras(s.explicacao);
  return { arquivo, fm: { ...fm, minutos: fm.minutos ?? minutosEstimados(exercicios, palavras) }, ...s, blocos, exercicios, hash, palavras };
}

export async function listarArquivosDeLicao(raiz = RAIZ): Promise<string[]> {
  const out: string[] = [];
  async function andar(dir: string) {
    for (const e of await readdir(dir, { withFileTypes: true }).catch(() => [])) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) { if (e.name !== 'fontes' && e.name !== 'vocabulario') await andar(p); }
      else if (/^l\d{2}-.+\.md$/.test(e.name)) out.push(p);
    }
  }
  await andar(raiz);
  return out.sort();
}

export const pastaDoModulo = (raiz: string, m: { materia: Materia; ano: number; id: string; titulo: string }) =>
  path.join(raiz, MATERIAS[m.materia].slug, `ano-${m.ano}`, `m${m.id.split('-')[2]}-${slugify(m.titulo).slice(0, 40)}`);
export const slugify = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
