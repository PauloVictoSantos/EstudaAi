// Montagem do exercício para a tela e correção pelo sistema. Código puro, usado pelo servidor e pelo modo
// offline no navegador: a correção sem internet é exatamente a mesma do servidor.
import { gerar } from '@/lib/geradores';
import { rng } from '@/lib/geradores/util';
import { compareSpeech } from '@/lib/speech/compare';
import type { Rigor } from '@/lib/speech/config';
import { corrigirClassificar, corrigirLacuna, corrigirMultipla, corrigirNumerica, corrigirOrdenar, corrigirPares } from './correcao';
import { idiomaDe, type Materia } from './materias';
import { corrigirExpressao, corrigirPontos } from './expressao';
import type { ExercicioDoc, PalavraDoc } from './db';
import type { ImagemBloco } from './explicacao';

export interface ExercicioPublico {
  slot: number; id: string; tipo: 'escolha' | 'numerica' | 'lacuna' | 'ordenar' | 'dissertativa' | 'codigo' | 'cartao' | 'falar' | 'pares' | 'classificar' | 'ponto' | 'grafico';
  /** diagrama clicável: retângulo [x, y, w, h] (% da imagem) de cada alternativa, na ordem da tela */
  regioes?: [number, number, number, number][];
  /** gráfico de barras para construir: rótulos (ordem fixa) e escala */
  grafico?: { rotulos: string[]; max: number; passo: number };
  /** lacuna com editor matemático (teclas de símbolos + prévia em LaTeX) */
  formato?: 'expressao';
  /** plano cartesiano: janela, quantos pontos marcar e pontos já desenhados */
  plano?: { min: number; max: number; quantos: number; referencias: [number, number, string][] };
  /** escolha com várias respostas certas: o aluno marca todas (quantas, a tela informa) */
  multipla?: number;
  /** classificar: grupos e itens (embaralhados) que o aluno arrasta ou toca para pôr em cada grupo */
  classificar?: { categorias: string[]; itens: string[] };
  audio?: string; frase?: string; /** fala: outras respostas aceitas além da frase */ aceitas?: string[];
  /** áudio gravado (senão a voz do navegador lê `audio`), imagem do enunciado e imagens das alternativas */
  audioUrl?: string; imagem?: ImagemBloco; imagens?: ImagemBloco[];
  /** associar pares: esquerda na ordem do arquivo, direita embaralhada */
  pares?: { esquerda: string[]; direita: string[] };
  materia: Materia; habilidade: string; dificuldade: number; enunciado: string; alternativas?: string[]; blocos?: string[];
  dicas: string[]; linguagem?: string; codigoInicial?: string; testesVisiveis?: string; testesOcultos?: string; gerado: boolean; revisao: boolean;
  palavra?: { word: string; pos: string; exampleEn: string; meaningPt: string; examplePt: string; nova: boolean };
}

export type RespostaAluno =
  | { indice: number } | { valor: string; alternativas?: string[]; rigor?: Rigor } | { texto: string; imagem?: { base64: string; mime: string } } | { ordem: string[] }
  | { pares: string[] } | { indices: number[] } | { classificacao: [string, number][] } | { pontos: [number, number][] } | { valores: number[] } | { codigo: string; resultado: { testes: { ok: boolean }[]; erro?: unknown; tempoEsgotado?: boolean } } | { lembrou: boolean } | { pular: true };

/** Semente de uma repetição: a 1ª rodada usa a semente original; ao voltar na fila, um exercício gerado traz números novos. */
export const seedDaRodada = (seedBase: number, rodada = 1) => (rodada <= 1 ? seedBase : (seedBase + rodada * 7919) % 2147483647);

export function instanciar(ex: ExercicioDoc, seed: number) {
  if (ex.tipo !== 'gerado') return null;
  return gerar(ex.publico.gerador!, seed, ex.publico.params);
}

export function embaralharBlocos(blocos: string[], seed: number) {
  const r = rng(seed);
  let b = r.shuffle(blocos);
  if (b.every((v, i) => v === blocos[i])) b = [...b.slice(1), b[0]];
  return b;
}

/** Alternativas que citam as outras ("todas as anteriores") perdem o sentido fora da ordem do arquivo. */
const ORDEM_FIXA = /anteriores|\btodas as\b|\bnenhuma das\b|\bambas\b|\bas duas\b/i;

/**
 * Ordem das alternativas na tela (posição na tela → índice no arquivo), para que a resposta certa não fique sempre no
 * mesmo lugar. Sorteada pelo ID da questão, e não pela seed do item: a repetição na fila (outra seed) mostra a mesma
 * tela que o aluno já tem, e servidor, modo offline e navegador corrigem igual. `null` = ordem do arquivo.
 */
export function ordemAlternativas(ex: ExercicioDoc): number[] | null {
  const alts = ex.publico.alternativas;
  if (ex.tipo !== 'escolha' || !alts || alts.length < 2) return null;
  if (alts.length === 2 && alts[0] === 'Verdadeiro' && alts[1] === 'Falso') return null;
  if (alts.some(a => ORDEM_FIXA.test(a))) return null;
  let h = 0x2c1b3c6d;
  for (const ch of ex._id) h = Math.imul(h ^ ch.charCodeAt(0), 0x01000193) >>> 0;
  return rng(h).shuffle(alts.map((_, i) => i));
}

export function exercicioPublico(ex: ExercicioDoc, slot: number, seed: number): ExercicioPublico {
  const g = instanciar(ex, seed);
  const base = { slot, id: ex._id, materia: ex.materia, habilidade: ex.habilidade, dificuldade: ex.dificuldade, gerado: !!g, revisao: ex.revisao };
  if (g) return { ...base, tipo: g.tipo, enunciado: g.enunciado, alternativas: g.alternativas, dicas: g.dicas };
  const ordem = ordemAlternativas(ex), alts = ex.publico.alternativas, imgs = ex.publico.imagens;
  return {
    ...base, tipo: ex.tipo as ExercicioPublico['tipo'], enunciado: ex.publico.enunciado ?? '', alternativas: ordem ? ordem.map(i => alts![i]) : alts,
    blocos: ex.tipo === 'ordenar' ? embaralharBlocos(ex.gabarito.blocos!, seed) : undefined, dicas: ex.publico.dicas,
    audio: ex.publico.audio, frase: ex.publico.frase, aceitas: ex.tipo === 'falar' ? ex.gabarito.respostas : undefined, audioUrl: ex.publico.audio_url, imagem: ex.publico.imagem,
    imagens: ordem && imgs?.length === alts!.length ? ordem.map(i => imgs[i]) : imgs,
    regioes: ex.publico.regioes ? (ordem ? ordem.map(i => ex.publico.regioes![i]) : ex.publico.regioes) : undefined,
    grafico: ex.tipo === 'grafico' ? ex.publico.grafico : undefined,
    formato: ex.publico.formato === 'expressao' ? 'expressao' : undefined,
    plano: ex.tipo === 'ponto' ? { ...(ex.publico.plano ?? { min: -6, max: 6 }), quantos: ex.gabarito.pontos!.length, referencias: ex.publico.referencias ?? [] } : undefined,
    multipla: ex.tipo === 'escolha' && ex.gabarito.corretas ? ex.gabarito.corretas.length : undefined,
    classificar: ex.tipo === 'classificar' ? { categorias: ex.publico.categorias!, itens: embaralharBlocos(ex.gabarito.itens!.map(i => i[0]), seed) } : undefined,
    pares: ex.tipo === 'pares' ? { esquerda: ex.gabarito.pares!.map(p => p[0]), direita: embaralharBlocos(ex.gabarito.pares!.map(p => p[1]), seed) } : undefined,
    linguagem: ex.publico.linguagem, codigoInicial: ex.publico.codigo_inicial, testesVisiveis: ex.publico.testes_visiveis,
    // App pessoal: os testes ocultos rodam no navegador (seção 10.4). Num app multiusuário, rode-os no servidor.
    testesOcultos: ex.publico.testes_ocultos,
  };
}

export function palavraPublica(p: PalavraDoc, slot: number, nova: boolean): ExercicioPublico {
  return { slot, id: p._id, tipo: 'cartao', materia: 'ing', habilidade: 'ing.vocabulario', dificuldade: 1, enunciado: p.word, dicas: [], gerado: false, revisao: !nova,
    palavra: { word: p.word, pos: p.pos, exampleEn: p.exampleEn, meaningPt: p.meaningPt, examplePt: p.examplePt, nova } };
}

/** Chave do cache da correção semântica: minúsculas, sem acento, sem pontuação, espaços únicos. */
export const normalizarSemantica = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

export interface Avaliacao { correto: boolean | null; certa: string | null; erroComum: string | null; explicacao: string | null; tipoReal: string; precisaIA?: boolean }

/** Corrige uma resposta de exercício pelo sistema. Dissertativa (e lacuna semântica que a correção exata recusou) devolve `precisaIA`. `null` = resposta inválida para o tipo. */
export function avaliar(ex: ExercicioDoc, seed: number, resposta: RespostaAluno): Avaliacao | null {
  const g = instanciar(ex, seed);
  const tipoReal = g?.tipo ?? ex.tipo;
  const r: Avaliacao = { correto: false, certa: null, erroComum: null, explicacao: g?.explicacao ?? ex.explicacao, tipoReal };
  if ('pular' in resposta) return { ...r, correto: null };
  if (tipoReal === 'escolha' && !g && ex.gabarito.corretas && 'indices' in resposta) {
    const ordem = ordemAlternativas(ex), alts = ex.publico.alternativas!;
    const marcadas = resposta.indices.map(i => (ordem ? ordem[i] ?? -1 : i));
    r.correto = corrigirMultipla(marcadas, ex.gabarito.corretas);
    r.certa = ex.gabarito.corretas.map(i => alts[i]).join(' · ');
    if (!r.correto) r.erroComum = marcadas.map(i => ex.gabarito.erros?.[i]).find(Boolean) ?? null;
  } else if (tipoReal === 'classificar' && 'classificacao' in resposta) {
    r.correto = corrigirClassificar(resposta.classificacao, ex.gabarito.itens!);
    r.certa = ex.publico.categorias!.map((cat, k) => `${cat}: ${ex.gabarito.itens!.filter(i => i[1] === k).map(i => i[0]).join(', ')}`).join(' · ');
  } else if (tipoReal === 'grafico' && 'valores' in resposta) {
    const certos = ex.gabarito.valores!;
    r.correto = resposta.valores.length === certos.length && certos.every((v, i) => Math.abs(resposta.valores[i] - v) < 1e-9);
    r.certa = ex.publico.grafico!.rotulos.map((t, i) => `${t}: ${certos[i].toLocaleString('pt-BR')}`).join(' · ');
  } else if (tipoReal === 'ponto' && 'pontos' in resposta) {
    r.correto = corrigirPontos(resposta.pontos, ex.gabarito.pontos!);
    r.certa = ex.gabarito.pontos!.map(([x, y]) => `(${x}, ${y})`).join(' · ');
  } else if (tipoReal === 'escolha' && 'indice' in resposta && !ex.gabarito.corretas) {
    const certaIdx = g ? g.correta! : ex.gabarito.correta!;
    const alts = g ? g.alternativas! : ex.publico.alternativas!;
    // o aluno marca a posição na tela; volta para o índice do arquivo
    const ordem = g ? null : ordemAlternativas(ex);
    const marcada = ordem ? ordem[resposta.indice] ?? -1 : resposta.indice;
    r.correto = marcada === certaIdx;
    r.certa = alts[certaIdx];
    if (!r.correto && !g) r.erroComum = ex.gabarito.erros?.[marcada] ?? null;
  } else if (tipoReal === 'numerica' && 'valor' in resposta) {
    const gab = g ? g.resposta! : ex.gabarito.resposta!;
    r.correto = corrigirNumerica(resposta.valor, gab, g?.tolerancia ?? ex.gabarito.tolerancia ?? 0.001);
    r.certa = typeof gab === 'number' ? gab.toLocaleString('pt-BR', { maximumFractionDigits: 4 }) : gab;
  } else if (tipoReal === 'lacuna' && 'valor' in resposta) {
    r.correto = ex.publico.formato === 'expressao' ? corrigirExpressao(resposta.valor, ex.gabarito.respostas!) : corrigirLacuna(resposta.valor, ex.gabarito.respostas!, idiomaDe(ex.materia));
    r.certa = ex.gabarito.respostas![0];
    // semântica: a exata falhou e a resposta não está vazia → o servidor pode pedir o veredito da IA
    if (!r.correto && ex.gabarito.semantica && resposta.valor.trim()) return { ...r, precisaIA: true };
  } else if (tipoReal === 'ordenar' && 'ordem' in resposta) {
    r.correto = corrigirOrdenar(resposta.ordem, ex.gabarito.blocos!);
    r.certa = ex.gabarito.blocos!.join(' → ');
  } else if (tipoReal === 'pares' && 'pares' in resposta) {
    r.correto = corrigirPares(resposta.pares, ex.gabarito.pares!);
    r.certa = ex.gabarito.pares!.map(([a, b]) => `${a} = ${b}`).join(' · ');
  } else if (tipoReal === 'falar' && 'valor' in resposta) {
    const idioma = idiomaDe(ex.materia);
    const aceitas = [ex.publico.frase ?? '', ...(ex.gabarito.respostas ?? [])].filter(Boolean);
    r.correto = aceitas.length > 0 && compareSpeech([resposta.valor, ...('alternativas' in resposta ? resposta.alternativas ?? [] : [])], aceitas,
      { idioma: idioma === 'pt' ? 'en' : idioma, rigor: 'rigor' in resposta ? resposta.rigor : undefined, dificuldade: ex.dificuldade }).accepted;
    r.certa = ex.publico.frase ?? null;
  } else if (tipoReal === 'codigo' && 'codigo' in resposta) {
    const esperado = `${ex.publico.testes_visiveis}\n${ex.publico.testes_ocultos}`.split('\n').filter(l => l.trim() && !l.trim().startsWith('#')).length;
    const t = resposta.resultado.testes;
    r.correto = !resposta.resultado.erro && !resposta.resultado.tempoEsgotado && t.length === esperado && t.every(x => x.ok);
  } else if (tipoReal === 'dissertativa' && 'texto' in resposta) {
    return { ...r, precisaIA: true };
  } else return null;
  return r;
}
