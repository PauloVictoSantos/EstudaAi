// Regras estruturais do conteúdo (npm run validate-content). Função pura: recebe o que foi lido de content/
// e uma forma de checar arquivos, e devolve os problemas e o resumo por trilha/módulo. Testada em validarConteudo.test.ts.
import { STEPS_PER_LESSON } from './coroas';
import { MATERIA_IDS, MATERIAS, MODULES_PER_TRACK, type Materia } from './materias';
import { imagensDosBlocos } from './explicacao';
import type { LicaoCarregada, ModuloCarregado } from './conteudo';

/** Cada etapa precisa de pelo menos uma questão; a quantidade da lição segue a faixa de tamanhoLicao.ts (5 a 12, só aviso). */
export const MIN_QUESTOES_POR_ETAPA = 1;

export interface ProblemaConteudo { onde: string; msg: string }
export interface LinhaStatus { trilha: Materia; modulo: string; titulo: string; licoes: number; questoes: number; status: 'completo' | 'incompleto' | 'vazio' }

export interface EntradaValidacao {
  mods: ModuloCarregado[];
  licoes: LicaoCarregada[];
  /** O arquivo existe em public/ (caminho como aparece no conteúdo, ex.: /conteudo/esp/manzana.webp)? */
  existe: (src: string) => boolean;
  /** Caminhos citados no CREDITS.md. */
  creditos: Set<string>;
  /** Só estas trilhas / este módulo (o resto é ignorado). */
  trilhas?: Materia[]; modulo?: string;
}

/** Módulos de cada trilha que precisam estar completos: os MODULES_PER_TRACK primeiros do ano 1 (módulos opcionais não contam). */
export function modulosAlvo(mods: ModuloCarregado[], trilha: Materia) {
  return mods.filter(m => m.materia === trilha && m.ano === 1 && !m.opcional).sort((a, b) => a.posicao - b.posicao).slice(0, MODULES_PER_TRACK);
}

export function validarConteudo(e: EntradaValidacao): { problemas: ProblemaConteudo[]; linhas: LinhaStatus[] } {
  const problemas: ProblemaConteudo[] = [];
  const add = (onde: string, msg: string) => problemas.push({ onde, msg });
  const trilhas = e.trilhas?.length ? e.trilhas : MATERIA_IDS;

  // ids repetidos: sempre no conteúdo todo (um id repetido em outra trilha também quebra o banco)
  const idsLicao = new Map<string, string>(), idsEx = new Map<string, string>();
  for (const l of e.licoes) {
    if (idsLicao.has(l.fm.id)) add(l.fm.id, `id de lição repetido (${idsLicao.get(l.fm.id)} e ${l.arquivo})`);
    idsLicao.set(l.fm.id, l.arquivo);
    for (const x of l.exercicios) {
      if (idsEx.has(x.id)) add(x.id, `id de questão repetido (também em ${idsEx.get(x.id)})`);
      idsEx.set(x.id, l.fm.id);
    }
  }

  const linhas: LinhaStatus[] = [];
  for (const t of trilhas) {
    const alvo = modulosAlvo(e.mods, t).filter(m => !e.modulo || m.id === e.modulo);
    let completos = 0;
    for (const m of alvo) {
      const doModulo = e.licoes.filter(l => l.fm.id.startsWith(`${m.id}-`)).sort((a, b) => a.fm.id.localeCompare(b.fm.id));
      const antes = problemas.length;
      for (const l of doModulo) validarLicaoEstrutura(l, e, add);
      // sem número mínimo nem máximo de lições: o módulo tem as lições que o conteúdo pede (vazio só aparece no status)
      const questoes = doModulo.reduce((s, l) => s + l.exercicios.length, 0);
      const ok = problemas.length === antes;
      if (ok) completos++;
      linhas.push({ trilha: t, modulo: m.id, titulo: m.titulo, licoes: doModulo.length, questoes, status: ok ? 'completo' : doModulo.length ? 'incompleto' : 'vazio' });
    }
    if (!e.modulo && completos < MODULES_PER_TRACK) add(t, `trilha ${MATERIAS[t].nome} com ${completos} módulos completos (mínimo ${MODULES_PER_TRACK})`);
  }
  return { problemas, linhas };
}

function validarLicaoEstrutura(l: LicaoCarregada, e: EntradaValidacao, add: (onde: string, msg: string) => void) {
  const id = l.fm.id;
  // etapas: toda questão diz a sua etapa (1, 2 ou 3), as 3 existem e cada uma tem o mínimo de questões
  const porEtapa = new Map<number, number>();
  for (const x of l.exercicios) {
    if (!x.etapa) add(x.id, 'questão sem "etapa" (1, 2 ou 3)');
    else porEtapa.set(x.etapa, (porEtapa.get(x.etapa) ?? 0) + 1);
  }
  const etapas = [...porEtapa.keys()].filter(k => k >= 1 && k <= STEPS_PER_LESSON);
  if (etapas.length !== STEPS_PER_LESSON) add(id, `lição com ${etapas.length} etapas (precisa de exatamente ${STEPS_PER_LESSON})`);
  for (let k = 1; k <= STEPS_PER_LESSON; k++) {
    const n = porEtapa.get(k) ?? 0;
    if (n && n < MIN_QUESTOES_POR_ETAPA) add(id, `etapa ${k} com ${n} questões (mínimo ${MIN_QUESTOES_POR_ETAPA})`);
  }
  // cada questão: resposta certa válida, explicação e dica
  for (const x of l.exercicios) {
    if (x.tipo === 'gerado') continue;
    if (!x.explicacao && x.tipo !== 'codigo') add(x.id, 'questão sem explicação');
    if (!x.dicas?.length && x.tipo !== 'falar' && x.tipo !== 'dissertativa') add(x.id, 'questão sem dica');
    const erro = respostaInvalida(x);
    if (erro) add(x.id, erro);
  }
  // mídia: arquivo existe, tem alt e está no CREDITS.md
  const imagens = [
    ...imagensDosBlocos(l.blocos),
    ...l.exercicios.flatMap(x => [x.imagem, ...(x.imagens ?? [])].filter(Boolean).map(i => ({ src: i!.src ?? '', alt: i!.alt }))),
  ];
  for (const i of imagens) {
    if (!i.alt || i.alt.trim().length < 3) add(id, `imagem sem texto alternativo${i.src ? `: ${i.src}` : ''}`);
    if (i.src) midia(i.src, id, e, add);
  }
  for (const x of l.exercicios) if (x.audio_url) midia(x.audio_url, x.id, e, add);
}

function midia(src: string, onde: string, e: EntradaValidacao, add: (onde: string, msg: string) => void) {
  if (/^https?:\/\//.test(src)) { add(onde, `mídia externa (hotlink) não é permitida: ${src}`); return; }
  if (!e.existe(src)) add(onde, `arquivo de mídia não encontrado: public${src}`);
  if (!e.creditos.has(src)) add(onde, `mídia sem entrada no CREDITS.md: ${src}`);
}

/** A resposta certa existe e está entre as opções? `null` = ok. */
export function respostaInvalida(x: LicaoCarregada['exercicios'][number]): string | null {
  switch (x.tipo) {
    case 'escolha':
      if (!x.alternativas?.length) return 'escolha sem alternativas';
      if (x.corretas) return x.corretas.every(i => i >= 0 && i < x.alternativas!.length) ? null : 'uma das respostas certas não está entre as alternativas';
      if (x.correta == null || x.correta < 0 || x.correta >= x.alternativas.length) return 'a resposta certa não está entre as alternativas';
      return null;
    case 'numerica':
      return x.resposta == null || !Number.isFinite(Number(String(x.resposta).replace(',', '.'))) ? 'numérica sem resposta numérica' : null;
    case 'lacuna':
      return x.respostas?.some(r => r.trim()) ? null : 'lacuna sem resposta aceita';
    case 'ordenar':
      return (x.blocos?.length ?? 0) >= 2 ? null : 'ordenar sem blocos';
    case 'grafico':
      return (x.barras?.length ?? 0) >= 1 && x.escala ? null : 'gráfico sem barras ou escala';
    case 'ponto':
      return (x.pontos?.length ?? 0) >= 1 ? null : 'ponto sem pontos';
    case 'classificar':
      return (x.itens?.length ?? 0) >= 2 && (x.categorias?.length ?? 0) >= 2 ? null : 'classificar sem itens ou categorias';
    case 'pares':
      return (x.pares?.length ?? 0) >= 2 ? null : 'pares sem pares';
    case 'falar':
      return x.frase ? null : 'falar sem frase';
    case 'codigo':
      return x.solucao_referencia ? null : 'código sem solução de referência';
    default:
      return null;
  }
}

/** Tabela em Markdown para o CONTENT_STATUS.md. */
export function tabelaStatus(linhas: LinhaStatus[]): string {
  const cab = '| Trilha | Módulo | Título | Lições | Questões | Status |\n| --- | --- | --- | ---: | ---: | --- |';
  const corpo = linhas.map(l => `| ${MATERIAS[l.trilha].nome} | ${l.modulo} | ${l.titulo} | ${l.licoes} | ${l.questoes} | ${l.status === 'completo' ? '✅ completo' : l.status === 'incompleto' ? '🟡 incompleto' : '⬜ vazio'} |`);
  return [cab, ...corpo].join('\n');
}
