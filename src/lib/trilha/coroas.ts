// Etapas e coroas por lição (estilo Duolingo) e o desbloqueio sequencial da trilha.
// Lógica pura: usada pelo servidor (estadoTrilha, responder, concluir), pelo LessonNode e pelos testes; não importa o banco.

/**
 * Etapas por lição; o anel do nó tem um segmento por etapa.
 * 1 = abriu a lição (teoria); 2 = respondeu metade dos exercícios; 3 = concluiu com nota mínima.
 */
export const STEPS_PER_LESSON = 3;
/** Escala usada antes (5 etapas): o progresso salvo nela é convertido por migrarEtapas. */
export const ETAPAS_ESCALA_ANTIGA = 5;
/** Nível interno da lição (quantas vezes foi concluída, até 5). Não aparece na tela; libera a próxima com ≥1. */
export const MAX_COROAS = 5;

/** O que o progresso salvo precisa ter para calcular coroas/etapas (docs antigos não têm os campos novos). */
export interface ProgressoCoroas {
  status?: 'em_andamento' | 'concluida'; coroas?: number | null; etapas?: number | null;
  /** Em que escala `etapas` foi salvo: STEPS_PER_LESSON; ausente = escala antiga (0–5). */
  etapasEscala?: number | null;
}

/** Coroas da lição. Migração: quem concluiu antes das coroas existirem começa com 1. */
export function coroasDe(p?: ProgressoCoroas | null): number {
  if (!p) return 0;
  const c = p.coroas ?? (p.status === 'concluida' ? 1 : 0);
  return Math.max(0, Math.min(MAX_COROAS, Math.floor(c)));
}

/** Converte etapas da escala antiga (0–5) para a atual (0–3): proporcional, arredondando para baixo. */
export function migrarEtapas(etapas: number | null | undefined, escala?: number | null): number {
  const e = Math.max(0, Math.floor(etapas ?? 0));
  const conv = escala === STEPS_PER_LESSON ? e : Math.floor((e * STEPS_PER_LESSON) / ETAPAS_ESCALA_ANTIGA);
  return Math.min(STEPS_PER_LESSON, conv);
}

/** Etapas feitas (0–3). Lição concluída tem todas; em andamento, no máximo 2 (a última é a conclusão). */
export function etapasDe(p?: ProgressoCoroas | null): number {
  if (!p) return 0;
  if (coroasDe(p) >= 1) return STEPS_PER_LESSON;
  return Math.min(STEPS_PER_LESSON - 1, migrarEtapas(p.etapas, p.etapasEscala));
}

/**
 * Etapa alcançada numa passagem pela lição (antes de concluir): 1 ao abrir; cada fração de
 * 1/(STEPS_PER_LESSON − 1) dos exercícios respondida (1ª rodada) soma 1, sem passar de STEPS_PER_LESSON − 1.
 * Com 3 etapas: metade dos exercícios respondida = etapa 2. A última etapa só vem com a conclusão aprovada.
 */
export function etapaDaExecucao(respondidas: number, total: number): number {
  if (total <= 0) return 1;
  const fr = Math.max(0, Math.min(1, respondidas / total));
  return Math.min(STEPS_PER_LESSON - 1, 1 + Math.floor(fr * (STEPS_PER_LESSON - 1)));
}

/** Concluir uma passagem: aprovada (≥ limiar) completa as etapas e soma 1 ao nível (até 5); reprovada não muda nada. */
export function aplicarConclusao(p: ProgressoCoroas | null | undefined, aprovada: boolean): { coroas: number; etapas: number; subiu: boolean } {
  const antes = coroasDe(p);
  if (!aprovada) return { coroas: antes, etapas: etapasDe(p), subiu: false };
  const coroas = Math.min(MAX_COROAS, antes + 1);
  return { coroas, etapas: STEPS_PER_LESSON, subiu: coroas > antes };
}

/** Quantos segmentos do anel aparecem cheios: lição concluída fica com o anel completo. */
export function segmentosCheios(coroas: number, etapas: number): number {
  return coroas >= 1 ? STEPS_PER_LESSON : Math.max(0, Math.min(STEPS_PER_LESSON - 1, Math.floor(etapas)));
}

// ---------- desbloqueio ----------
export type EstadoNo = 'bloqueada' | 'disponivel' | 'concluida' | 'dominada' | 'em_producao';
export interface EntradaNo { publicada: boolean; coroas: number }

/**
 * Estado de cada lição de um módulo, em ordem. Regras:
 * - módulo não liberado: tudo bloqueado (o que já tem coroa continua aparecendo como feito);
 * - a 1ª lição publicada do módulo está sempre aberta;
 * - as outras abrem quando a lição publicada anterior tem pelo menos 1 coroa;
 * - lição ainda não escrita (em produção) não trava a seguinte;
 * - modo livre (escolha do aluno nas configurações) abre todas;
 * - "atual" é a primeira lição aberta ainda sem coroa.
 */
export function estadosDoModulo(licoes: EntradaNo[], o: { liberado: boolean; livre: boolean }): { status: EstadoNo; atual: boolean }[] {
  let anteriorOk = true, achouAtual = false;
  return licoes.map(l => {
    if (!l.publicada) return { status: 'em_producao' as const, atual: false };
    const aberta = o.liberado && (o.livre || anteriorOk);
    anteriorOk = l.coroas >= 1;
    if (l.coroas >= 1) return { status: l.coroas >= MAX_COROAS ? 'dominada' as const : 'concluida' as const, atual: false };
    if (!aberta) return { status: 'bloqueada' as const, atual: false };
    const atual = !achouAtual;
    achouAtual = true;
    return { status: 'disponivel' as const, atual };
  });
}

// ---------- ícone da lição ----------
// Nomes de src/components/Icon.tsx. O conteúdo pode fixar um com "icone:" no frontmatter; senão, palavra-chave do título.
type Regra = [RegExp, string];
const COMUM: Regra[] = [
  [/revis/i, 'rotate-ccw'],
  [/problema|situa[çc]/i, 'puzzle'],
];
const REGRAS: Record<string, Regra[]> = { mat: [
  [/fra[çc]/i, 'chart-pie'],
  [/porcent|percent|juros/i, 'percent'],
  [/geometr|[âa]ngulo|tri[âa]ngulo|pol[íi]gono|figura/i, 'triangle'],
  [/medida|per[íi]metro|[áa]rea|volume|comprimento/i, 'ruler'],
  [/equa[çc]|inc[óo]gnita|[áa]lgebra|express[õo]es alg/i, 'equal'],
  [/fun[çc][ãa]o|fun[çc][õo]es|gr[áa]fico/i, 'chart-line'],
  [/estat[íi]stic|probabil|m[ée]dia|tabela/i, 'chart-column'],
  [/pot[êe]ncia|raiz|radic/i, 'radical'],
  [/divis|m[úu]ltiplo|divisor|primo|mmc|mdc/i, 'divide'],
  [/multiplica/i, 'x'],
  [/adi[çc]|soma|subtra/i, 'plus'],
  [/c[áa]lculo|estimativ|arredond|n[úu]mero|decimal|valor posicional|opera[çc]/i, 'calculator'],
], prog: [
  [/vari[áa]ve/i, 'variable'],
  [/condi|if\b|decis/i, 'git-branch'],
  [/la[çc]o|repeti|loop|while|for\b/i, 'repeat'],
  [/lista|array|vetor|cole[çc]/i, 'list'],
  [/fun[çc]|m[ée]todo/i, 'braces'],
  [/dado|banco|sql/i, 'database'],
  [/objeto|classe/i, 'box'],
  [/bin[áa]ri|bit\b|byte/i, 'binary'],
  [/algoritmo|l[óo]gica|pseudoc/i, 'brain'],
  [/print|sa[íi]da|entrada|input|terminal/i, 'terminal'],
  [/sequ[êe]ncia|instru[çc]/i, 'list-checks'],
  [/erro|bug|depura/i, 'bug'],
  [/c[óo]digo|programa|python|javascript/i, 'code'],
], ing: [
  [/tempo verbal|present|past|future|tense/i, 'clock'],
  [/verb|to be|can\b|must|should/i, 'zap'],
  [/n[úu]mero|number|hora|time|date|dia/i, 'calendar'],
  [/sauda|greeting|hello|apresent|introduc/i, 'message-circle'],
  [/fam[íi]lia|family|pessoa|people/i, 'users'],
  [/comida|food|restaurant|meal/i, 'utensils'],
  [/viag|travel|trip|airport/i, 'plane'],
  [/compra|shopping|loja|store/i, 'shopping-cart'],
  [/listen|ouvir|escuta|pron[úu]ncia/i, 'ear'],
  [/vocabul|palavra|word/i, 'book-text'],
], por: [
  [/ortograf|acentua|grafia|spelling|\bs{1,2}\b|\bsc\b|h inicial|x e ch|g e j/i, 'spell-check'],
  [/letra|som|d[íi]grafo|encontro|s[íi]laba|vogal|fonema/i, 'type'],
  [/pontua[çc]|v[íi]rgula|crase/i, 'quote'],
  [/reda[çc]|texto disser|argument|escrita|produ[çc][ãa]o de texto/i, 'pen-line'],
  [/poema|poesia|literatura|cr[ôo]nica|conto|narrativ/i, 'feather'],
  [/interpreta|leitura|g[êe]nero/i, 'book-open'],
  [/frase|ora[çc]|sintax|sujeito|predicado|per[íi]odo/i, 'text'],
  [/substantiv|adjetiv|pronome|artigo|adv[ée]rbio|classe gramatical|verbo/i, 'text'],
] };
// sem palavra-chave: varia pela posição, para o caminho não ficar com o mesmo ícone em sequência
const PADRAO: Record<string, string[]> = {
  mat: ['sigma', 'calculator', 'equal', 'divide', 'chart-line'],
  por: ['book-open', 'pen-line', 'type', 'quote', 'feather'],
  prog: ['code', 'terminal', 'braces', 'brain', 'binary'],
  ing: ['languages', 'message-circle', 'book-text', 'ear', 'headphones'],
};

export function iconeDaLicao(titulo: string, materia: string, fixado?: string | null, posicao = 1): string {
  if (fixado) return fixado;
  for (const [re, ic] of [...COMUM, ...(REGRAS[materia] ?? [])]) if (re.test(titulo)) return ic;
  const lista = PADRAO[materia] ?? ['star'];
  return lista[(Math.max(1, posicao) - 1) % lista.length];
}
