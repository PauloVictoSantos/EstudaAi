// Explicação estruturada da lição: o corpo Markdown vira uma lista de blocos tipados que a página
// /licao/[id] desenha (objetivo, seções, exemplos, erros comuns, dicas, resumo, glossário e, nas línguas,
// vocabulário com imagem e áudio, frases, pronúncia e falsos amigos). Função pura: roda no Node e no navegador.
//
// Formato no .md (todas as seções são opcionais; lições antigas continuam funcionando):
//   ## Objetivo                 lista (se faltar, usa `objetivos` do frontmatter)
//   ## Por que isso importa     texto
//   ## Explicação               um bloco por ### (texto livre: tabelas, KaTeX, código, imagens SVG)
//   ## Exemplos resolvidos      um exemplo por ### (ou "## Exemplo resolvido" sem ###)
//   ## Erros comuns             lista
//   ## Dicas                    lista
//   ## Vocabulário              - palavra | tradução | emoji ou /conteudo/arquivo.webp | frase de exemplo | tradução da frase
//   ## Frases de exemplo        - frase | tradução
//   ## Pronúncia                texto
//   ## Falsos amigos            - palavra | parece com | significa de verdade
//   ## Glossário                - **termo**: definição
//   ## Resumo                   lista
// Qualquer outra seção ## vira um bloco de texto com o próprio título.

export interface ImagemBloco { emoji?: string; src?: string; alt: string }
export interface Vocab { palavra: string; traducao: string; imagem?: ImagemBloco; exemplo?: string; exemploPt?: string }

export type BlocoExplicacao =
  | { tipo: 'objetivo'; itens: string[] }
  | { tipo: 'porQueImporta'; md: string }
  | { tipo: 'secao'; titulo: string; md: string }
  | { tipo: 'exemplo'; titulo: string; md: string }
  | { tipo: 'erros'; itens: string[] }
  | { tipo: 'dicas'; itens: string[] }
  | { tipo: 'resumo'; itens: string[] }
  | { tipo: 'glossario'; itens: { termo: string; definicao: string }[] }
  | { tipo: 'vocabulario'; itens: Vocab[] }
  | { tipo: 'frases'; itens: { frase: string; traducao: string }[] }
  | { tipo: 'pronuncia'; md: string }
  | { tipo: 'falsosAmigos'; itens: { palavra: string; parece: string; significa: string }[] }
  | { tipo: 'texto'; titulo: string; md: string };

export type TipoBloco = BlocoExplicacao['tipo'];

/** Título de cada tipo de bloco (navegação por seções). */
export const TITULO_BLOCO: Record<TipoBloco, string> = {
  objetivo: 'Objetivo', porQueImporta: 'Por que isso importa', secao: 'Explicação', exemplo: 'Exemplos resolvidos',
  erros: 'Erros comuns', dicas: 'Dicas', resumo: 'Resumo', glossario: 'Glossário', vocabulario: 'Vocabulário',
  frases: 'Frases de exemplo', pronuncia: 'Pronúncia', falsosAmigos: 'Falsos amigos', texto: '',
};

const chave = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

/** Quebra o corpo em seções "## Título" (ordem do documento). */
function secoesH2(corpo: string): { titulo: string; md: string }[] {
  const out: { titulo: string; md: string }[] = [];
  let atual: { titulo: string; linhas: string[] } | null = null;
  let emCodigo = false;
  for (const linha of corpo.split(/\r?\n/)) {
    if (/^\s*```/.test(linha)) emCodigo = !emCodigo;
    const h = !emCodigo && linha.match(/^##\s+(.+?)\s*$/);
    if (h) { if (atual) out.push({ titulo: atual.titulo, md: atual.linhas.join('\n').trim() }); atual = { titulo: h[1], linhas: [] }; continue; }
    atual?.linhas.push(linha);
  }
  if (atual) out.push({ titulo: atual.titulo, md: atual.linhas.join('\n').trim() });
  return out;
}

/** Quebra uma seção em sub-blocos "### Título". Texto antes do primeiro ### vira um bloco sem título. */
function secoesH3(md: string): { titulo: string; md: string }[] {
  const out: { titulo: string; linhas: string[] }[] = [];
  let emCodigo = false;
  for (const linha of md.split(/\r?\n/)) {
    if (/^\s*```/.test(linha)) emCodigo = !emCodigo;
    const h = !emCodigo && linha.match(/^###\s+(.+?)\s*$/);
    if (h) { out.push({ titulo: h[1], linhas: [] }); continue; }
    if (!out.length) out.push({ titulo: '', linhas: [] });
    out[out.length - 1].linhas.push(linha);
  }
  return out.map(b => ({ titulo: b.titulo, md: b.linhas.join('\n').trim() })).filter(b => b.titulo || b.md);
}

/** Itens de uma lista Markdown ("- " ou "* " ou "1. "); linhas de continuação são juntadas ao item. */
export function itensDeLista(md: string): string[] {
  const itens: string[] = [];
  for (const linha of md.split(/\r?\n/)) {
    const m = linha.match(/^\s*(?:[-*]|\d+[.)])\s+(.*)$/);
    if (m) itens.push(m[1].trim());
    else if (linha.trim() && itens.length) itens[itens.length - 1] += ' ' + linha.trim();
    else if (linha.trim()) itens.push(linha.trim());
  }
  return itens.filter(Boolean);
}

const celulas = (item: string) => item.split('|').map(c => c.trim());
const ehArquivo = (s: string) => /^\/.+\.(webp|svg|png|jpe?g|gif)$/i.test(s);

function vocab(item: string): Vocab | null {
  const [palavra, traducao, img, exemplo, exemploPt] = celulas(item);
  if (!palavra || !traducao) return null;
  const v: Vocab = { palavra: palavra.replace(/\*\*/g, ''), traducao };
  if (img) v.imagem = ehArquivo(img) ? { src: img, alt: `${palavra} (${traducao})` } : { emoji: img, alt: `${palavra} (${traducao})` };
  if (exemplo) v.exemplo = exemplo;
  if (exemploPt) v.exemploPt = exemploPt;
  return v;
}

function glossario(item: string) {
  const m = item.match(/^\*\*(.+?)\*\*\s*[:—–-]\s*(.+)$/) ?? item.match(/^(.+?)\s*:\s*(.+)$/);
  return m ? { termo: m[1].trim(), definicao: m[2].trim() } : null;
}

const naoNulos = <T,>(xs: (T | null)[]) => xs.filter((x): x is T => x != null);

/** Converte o corpo Markdown da lição em blocos tipados. `objetivos` (frontmatter) é usado se não houver "## Objetivo". */
export function blocosDaLicao(corpo: string, objetivos: string[] = []): BlocoExplicacao[] {
  const out: BlocoExplicacao[] = [];
  const secs = secoesH2(corpo);
  if (!secs.some(s => chave(s.titulo).startsWith('objetivo')) && objetivos.length) out.push({ tipo: 'objetivo', itens: objetivos });
  for (const { titulo, md } of secs) {
    const k = chave(titulo);
    if (!md) continue;
    if (k.startsWith('objetivo')) out.push({ tipo: 'objetivo', itens: itensDeLista(md) });
    else if (k === 'por que isso importa') out.push({ tipo: 'porQueImporta', md });
    else if (k === 'explicacao') for (const b of secoesH3(md)) out.push({ tipo: 'secao', titulo: b.titulo, md: b.md });
    else if (k.startsWith('exemplo')) {
      const subs = secoesH3(md);
      const comTitulo = subs.filter(s => s.titulo);
      if (!comTitulo.length) out.push({ tipo: 'exemplo', titulo: 'Exemplo resolvido', md });
      else subs.forEach(s => out.push({ tipo: 'exemplo', titulo: s.titulo || 'Exemplo', md: s.md }));
    }
    else if (k.startsWith('erros comuns')) out.push({ tipo: 'erros', itens: itensDeLista(md) });
    else if (k === 'dicas' || k === 'dica') out.push({ tipo: 'dicas', itens: itensDeLista(md) });
    else if (k === 'resumo') out.push({ tipo: 'resumo', itens: itensDeLista(md) });
    else if (k.startsWith('glossario')) out.push({ tipo: 'glossario', itens: naoNulos(itensDeLista(md).map(glossario)) });
    else if (k.startsWith('vocabulario')) out.push({ tipo: 'vocabulario', itens: naoNulos(itensDeLista(md).map(vocab)) });
    else if (k.startsWith('frases')) out.push({ tipo: 'frases', itens: naoNulos(itensDeLista(md).map(i => { const [frase, traducao] = celulas(i); return frase && traducao ? { frase, traducao } : null; })) });
    else if (k.startsWith('pronuncia')) out.push({ tipo: 'pronuncia', md });
    else if (k.startsWith('falsos amigos')) out.push({ tipo: 'falsosAmigos', itens: naoNulos(itensDeLista(md).map(i => { const [palavra, parece, significa] = celulas(i); return palavra && parece && significa ? { palavra: palavra.replace(/\*\*/g, ''), parece, significa } : null; })) });
    else out.push({ tipo: 'texto', titulo, md });
  }
  return out;
}

/** Blocos de uma lição gravada antes da explicação estruturada (só com os campos antigos). */
export function blocosDeCampos(l: { objetivos: string[]; porQueImporta: string; explicacao: string; exemplo: string; resumo: string[] }): BlocoExplicacao[] {
  const corpo = [
    l.porQueImporta && `## Por que isso importa\n\n${l.porQueImporta}`,
    l.explicacao && `## Explicação\n\n${l.explicacao}`,
    l.exemplo && `## Exemplo resolvido\n\n${l.exemplo}`,
    l.resumo.length && `## Resumo\n\n${l.resumo.map(r => `- ${r}`).join('\n')}`,
  ].filter(Boolean).join('\n\n');
  return blocosDaLicao(corpo, l.objetivos);
}

/** Imagens referenciadas pelos blocos e pelo Markdown (para o validador conferir arquivos e alt). */
export function imagensDosBlocos(blocos: BlocoExplicacao[]): { src: string; alt: string }[] {
  const out: { src: string; alt: string }[] = [];
  for (const b of blocos) {
    if (b.tipo === 'vocabulario') for (const v of b.itens) if (v.imagem?.src) out.push({ src: v.imagem.src, alt: v.imagem.alt });
    if ('md' in b) for (const m of b.md.matchAll(/!\[([^\]]*)\]\(([^)\s]+)[^)]*\)/g)) out.push({ src: m[2], alt: m[1] });
  }
  return out;
}
