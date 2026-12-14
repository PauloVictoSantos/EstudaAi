// Catálogo único de modelos de questão e a configuração por disciplina.
// Um MODELO é a experiência pedagógica ("comparar", "ditado", "balancear equação"); o TIPO é o formato guardado no
// banco e corrigido pelo sistema (conteudo.ts: TIPOS). Vários modelos reusam o mesmo tipo e o mesmo componente com
// configuração diferente: não existe componente por disciplina. Este arquivo é a fonte para autores, validador e roadmap.
import { TIPOS_ARQUIVO } from './conteudo';
import type { Materia } from './materias';

export type Fase = 1 | 2 | 3;
/** pronto: o autor já escreve no .exercicios.json · laboratorio: existe fora da fila de questões (labs/telas próprias) · planejado: ainda não */
export type StatusModelo = 'pronto' | 'laboratorio' | 'planejado';
/** como a resposta é corrigida (seção 5 do pedido): a IA nunca substitui uma correção determinística */
export type Correcao = 'deterministica' | 'numerica' | 'normalizada' | 'ia-rubrica' | 'fala' | 'execucao';

export interface Modelo {
  nome: string; fase: Fase; status: StatusModelo; correcao: Correcao;
  /** tipo do arquivo que o autor usa (vf, ditado, comparar e corrigir viram um tipo do banco ao carregar) */
  tipo?: (typeof TIPOS_ARQUIVO)[number];
  /** como escrever: o campo extra que diferencia o modelo do tipo puro */
  como?: string;
}

export const MODELOS = {
  // ---------- Fase 1: essenciais ----------
  'multipla-escolha': { nome: 'Múltipla escolha', fase: 1, status: 'pronto', correcao: 'deterministica', tipo: 'escolha', como: 'correta (uma) ou corretas (várias)' },
  numerica: { nome: 'Resposta numérica', fase: 1, status: 'pronto', correcao: 'numerica', tipo: 'numerica', como: 'tolerancia configurável; aceita 3,5 · 3.5 · 7/2' },
  'resposta-escrita': { nome: 'Resposta escrita curta', fase: 1, status: 'pronto', correcao: 'normalizada', tipo: 'lacuna', como: 'respostas: todas as formas aceitas' },
  lacuna: { nome: 'Preencher lacunas', fase: 1, status: 'pronto', correcao: 'normalizada', tipo: 'lacuna' },
  vf: { nome: 'Verdadeiro ou falso', fase: 1, status: 'pronto', correcao: 'deterministica', tipo: 'vf' },
  associacao: { nome: 'Associação de elementos', fase: 1, status: 'pronto', correcao: 'deterministica', tipo: 'pares' },
  ordenacao: { nome: 'Ordenação', fase: 1, status: 'pronto', correcao: 'deterministica', tipo: 'ordenar' },
  comparacao: { nome: 'Comparação (A ? B)', fase: 1, status: 'pronto', correcao: 'deterministica', tipo: 'comparar', como: 'a, b e resposta ">", "<" ou "="' },
  classificacao: { nome: 'Arrastar e soltar / classificação', fase: 1, status: 'pronto', correcao: 'deterministica', tipo: 'classificar', como: 'categorias + itens [texto, categoria]' },
  'correcao-de-erros': { nome: 'Correção de erros', fase: 1, status: 'pronto', correcao: 'normalizada', tipo: 'corrigir', como: 'texto com o erro + respostas (versão correta)' },
  'situacao-problema': { nome: 'Situação-problema', fase: 1, status: 'pronto', correcao: 'numerica', tipo: 'numerica', como: 'enunciado contextualizado; também escolha ou lacuna' },
  'leitura-interpretacao': { nome: 'Leitura e interpretação', fase: 1, status: 'pronto', correcao: 'deterministica', tipo: 'escolha', como: 'texto-base no enunciado (Markdown)' },
  'identificacao-visual': { nome: 'Identificação visual', fase: 1, status: 'pronto', correcao: 'deterministica', tipo: 'escolha', como: 'imagem e/ou imagens (uma por alternativa)' },
  gerado: { nome: 'Números sorteados (gerador)', fase: 1, status: 'pronto', correcao: 'numerica', tipo: 'gerado' },
  dissertativa: { nome: 'Resposta dissertativa', fase: 1, status: 'pronto', correcao: 'ia-rubrica', tipo: 'dissertativa', como: 'resposta_referencia com resposta modelo e critérios' },
  // ---------- Fase 2: avançados ----------
  audio: { nome: 'Escutar e selecionar', fase: 2, status: 'pronto', correcao: 'deterministica', tipo: 'escolha', como: 'audio (texto lido) ou audio_url' },
  ditado: { nome: 'Escutar e escrever (ditado)', fase: 2, status: 'pronto', correcao: 'normalizada', tipo: 'ditado' },
  fala: { nome: 'Pronúncia / repetir frase', fase: 2, status: 'pronto', correcao: 'fala', tipo: 'falar' },
  codigo: { nome: 'Editor de código com testes', fase: 2, status: 'pronto', correcao: 'execucao', tipo: 'codigo' },
  'prever-saida': { nome: 'Prever a saída do programa', fase: 2, status: 'pronto', correcao: 'normalizada', tipo: 'lacuna', como: 'código no enunciado; respostas = a saída' },
  'ordenar-codigo': { nome: 'Ordenar linhas de código', fase: 2, status: 'pronto', correcao: 'deterministica', tipo: 'ordenar' },
  'editor-matematico': { nome: 'Editor matemático', fase: 2, status: 'pronto', correcao: 'normalizada', tipo: 'lacuna', como: 'formato: "expressao" (x² = x^2, 2·x = 2x, √(2) = sqrt(2))' },
  'grafico-interativo': { nome: 'Construção de gráfico de barras', fase: 2, status: 'pronto', correcao: 'deterministica', tipo: 'grafico', como: 'barras [[rótulo, valor]] + escala {max, passo}' },
  'diagrama-clicavel': { nome: 'Diagrama clicável', fase: 2, status: 'pronto', correcao: 'deterministica', tipo: 'diagrama', como: 'imagem.src + regioes [{rotulo, area [x, y, w, h] em %}] + correta/corretas' },
  'plano-cartesiano': { nome: 'Pontos no plano cartesiano', fase: 2, status: 'pronto', correcao: 'deterministica', tipo: 'ponto', como: 'pontos [[x, y]], plano {min, max}, referencias [[x, y, rótulo]]' },
  blocos: { nome: 'Blocos estilo Scratch', fase: 2, status: 'planejado', correcao: 'execucao' },
  terminal: { nome: 'Terminal interativo', fase: 2, status: 'planejado', correcao: 'execucao' },
  // ---------- Fase 3: inteligentes ----------
  conversa: { nome: 'Conversação com IA', fase: 3, status: 'laboratorio', correcao: 'ia-rubrica' },
  'redacao': { nome: 'Produção textual (redação)', fase: 3, status: 'laboratorio', correcao: 'ia-rubrica' },
  'correcao-semantica': { nome: 'Correção pelo sentido (lacuna semântica)', fase: 3, status: 'pronto', correcao: 'ia-rubrica', tipo: 'lacuna', como: 'semantica: true; a exata vem antes; IA só se recusar, com cache por resposta; offline vale a exata' },
  'pronuncia': { nome: 'Avaliação de pronúncia (palavra a palavra)', fase: 3, status: 'pronto', correcao: 'fala', tipo: 'falar', como: 'automática em toda questão de falar; sem IA' },
  simulacao: { nome: 'Simulações e laboratórios virtuais', fase: 3, status: 'planejado', correcao: 'deterministica' },
  'balancear-equacao': { nome: 'Balancear equação química', fase: 3, status: 'planejado', correcao: 'deterministica' },
  'estrutura-molecular': { nome: 'Montar estruturas moleculares', fase: 3, status: 'planejado', correcao: 'deterministica' },
} as const satisfies Record<string, Modelo>;

export type ModeloId = keyof typeof MODELOS;

// numérica entra em todas: contar sílabas (Português), números ouvidos (línguas), saída de um cálculo (Programação)
const BASE: ModeloId[] = ['multipla-escolha', 'vf', 'lacuna', 'resposta-escrita', 'numerica', 'associacao', 'ordenacao', 'classificacao', 'correcao-de-erros', 'leitura-interpretacao', 'dissertativa'];
const LINGUA: ModeloId[] = [...BASE, 'identificacao-visual', 'audio', 'ditado', 'fala', 'conversa', 'redacao'];
const CIENCIA: ModeloId[] = [...BASE, 'editor-matematico', 'comparacao', 'situacao-problema', 'identificacao-visual', 'grafico-interativo', 'diagrama-clicavel', 'simulacao'];

/** Modelos que fazem sentido em cada disciplina (ordem = prioridade de uso). */
export const MODELOS_POR_MATERIA: Record<Materia, ModeloId[]> = {
  por: [...BASE, 'comparacao', 'ditado', 'redacao'],
  mat: [...BASE, 'gerado', 'comparacao', 'situacao-problema', 'identificacao-visual', 'editor-matematico', 'grafico-interativo', 'plano-cartesiano'],
  ing: LINGUA, esp: LINGUA, fra: LINGUA, ple: LINGUA,
  fis: [...CIENCIA, 'plano-cartesiano'],
  qui: [...CIENCIA, 'balancear-equacao', 'estrutura-molecular'],
  bio: CIENCIA,
  prog: [...BASE, 'codigo', 'prever-saida', 'ordenar-codigo', 'comparacao', 'blocos', 'terminal'],
};

/** Modelos que o autor já pode usar no arquivo para a disciplina. */
export const modelosProntos = (m: Materia) => MODELOS_POR_MATERIA[m].filter(id => MODELOS[id].status === 'pronto');

/** O tipo de arquivo cabe na disciplina? (aviso do validador: ex.: "falar" em Matemática) */
export function tipoCabeNaMateria(tipo: string, m: Materia): boolean {
  return MODELOS_POR_MATERIA[m].some(id => (MODELOS[id] as Modelo).tipo === tipo);
}
