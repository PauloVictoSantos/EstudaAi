// Formato do conteúdo em arquivos (seção 4.3) e o carregador usado pelos scripts content:*.
// Só roda no Node (scripts e testes): lê a pasta content/.
import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { parse as parseYaml } from 'yaml';
import { z } from 'zod';
import { GERADORES } from '@/lib/geradores';
import { MATERIAS, materiaPorSlug, type Materia } from './materias';

export const STATUS = ['rascunho', 'validado', 'revisado', 'publicado', 'rejeitado'] as const;
export type Status = (typeof STATUS)[number];
export const TIPOS = ['escolha', 'numerica', 'gerado', 'lacuna', 'ordenar', 'dissertativa', 'codigo', 'falar'] as const;
export type TipoExercicio = (typeof TIPOS)[number];

const ID_LICAO = /^(mat|por|prog|ing)-[1-5]-\d{2}-\d{2}$/;
const ID_EX = /^(mat|por|prog|ing)-[1-5]-\d{2}-\d{2}-e\d+$/;

export const ExercicioArquivo = z.object({
  id: z.string().regex(ID_EX),
  tipo: z.enum(TIPOS),
  dificuldade: z.number().int().min(1).max(5),
  habilidade: z.string().min(3),
  enunciado: z.string().max(1500).optional(),
  // escolha
  alternativas: z.array(z.string().min(1)).min(2).max(6).optional(),
  correta: z.number().int().min(0).optional(),
  erro_de_cada_alternativa: z.array(z.string().nullable()).optional(),
  // numérica
  resposta: z.union([z.number(), z.string()]).optional(),
  tolerancia: z.number().min(0).optional(),
  verificacao_python: z.string().optional(),
  // lacuna
  respostas: z.array(z.string().min(1)).min(1).optional(),
  // ordenar
  blocos: z.array(z.string().min(1)).min(2).optional(),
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
      if (e.correta == null || e.correta >= e.alternativas.length) falta('correta (dentro do intervalo)');
      if (new Set(e.alternativas).size !== e.alternativas.length) ctx.addIssue({ code: 'custom', message: 'alternativas repetidas', path: ['alternativas'] });
      if (e.erro_de_cada_alternativa && e.erro_de_cada_alternativa.length !== e.alternativas.length) ctx.addIssue({ code: 'custom', message: 'erro_de_cada_alternativa com tamanho diferente', path: ['erro_de_cada_alternativa'] });
    }
  }
  if (e.tipo === 'numerica' && e.resposta == null) falta('resposta');
  if (e.tipo === 'lacuna') { if (!e.respostas) falta('respostas'); if (e.enunciado && !e.enunciado.includes('___')) ctx.addIssue({ code: 'custom', message: 'lacuna precisa de ___ no enunciado', path: ['enunciado'] }); }
  if (e.tipo === 'ordenar' && !e.blocos) falta('blocos');
  if (e.tipo === 'falar' && !e.frase) falta('frase');
  if (e.audio && e.tipo !== 'escolha' && e.tipo !== 'lacuna') ctx.addIssue({ code: 'custom', message: 'audio só vale para escolha e lacuna', path: ['audio'] });
  if (e.tipo === 'gerado') { if (!e.gerador) falta('gerador'); else if (!GERADORES[e.gerador]) ctx.addIssue({ code: 'custom', message: `gerador desconhecido: ${e.gerador}`, path: ['gerador'] }); }
  if (e.tipo === 'codigo') for (const k of ['linguagem', 'codigo_inicial', 'testes_visiveis', 'testes_ocultos', 'solucao_referencia'] as const) if (e[k] == null || (k !== 'codigo_inicial' && !e[k])) falta(k);
});
export type ExercicioArquivo = z.infer<typeof ExercicioArquivo>;

export const FrontmatterLicao = z.object({
  id: z.string().regex(ID_LICAO),
  titulo: z.string().min(3),
  objetivos: z.array(z.string()).min(1),
  habilidades: z.array(z.string()).min(1),
  bncc: z.array(z.string()).optional(),
  cefr: z.string().optional(),
  minutos: z.number().int().min(3).max(30).default(12),
  status: z.enum(STATUS),
  fonte: z.string().optional(),
  licenca: z.string().optional(),
  icone: z.string().regex(/^[a-z0-9-]+$/).optional(),
  revisado_em: z.union([z.string(), z.date()]).nullable().optional(),
});

export const ModuloCurriculo = z.object({
  id: z.string().regex(/^(mat|por|prog|ing)-[1-5]-\d{2}$/),
  titulo: z.string(),
  descricao: z.string().optional(),
  bncc: z.array(z.string()).optional(),
  cefr: z.string().optional(),
  cenario: z.string().optional(), // inglês: cenário da conversa do módulo
  projeto: z.string().optional(), // programação: projeto do módulo
  habilidades: z.record(z.string()).default({}),
  licoes: z.array(z.string()).max(16).default([]),
});
export const Curriculo = z.record(z.array(z.object({ ano: z.number().int().min(1).max(5), modulos: z.array(ModuloCurriculo) })));
export type ModuloCurriculo = z.infer<typeof ModuloCurriculo>;

export interface LicaoCarregada {
  arquivo: string; fm: z.infer<typeof FrontmatterLicao>; porQueImporta: string; explicacao: string; exemplo: string; resumo: string[];
  exercicios: ExercicioArquivo[]; hash: string; palavras: number;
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
  return { porQueImporta: pegar('por que isso importa'), explicacao: pegar('explicação', 'explicacao'), exemplo: pegar('exemplo resolvido', 'exemplo'), resumo };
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
  const exercicios = z.array(ExercicioArquivo).parse(JSON.parse(exTexto));
  const hash = createHash('sha256').update(texto).update(exTexto).digest('hex').slice(0, 16);
  return { arquivo, fm, ...s, exercicios, hash, palavras: contarPalavras(s.explicacao) };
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
