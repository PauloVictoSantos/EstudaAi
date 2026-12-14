// Importa o banco de questões de docs/curriculo (completo-<disciplina>.json) para o formato de content/.
// Função pura (sem disco): recebe a lição de origem e o destino, devolve o .md e o .exercicios.json.
// Usada por `npm run content:importar -- --fonte=curriculo`; testada em importarCurriculo.test.ts.
//
// Tipos de origem → tipos do sistema (nenhum tipo novo):
//   multipla_escolha                     → escolha (vf quando as alternativas são Verdadeiro/Falso)
//   resposta_curta / situacao_problema   → numerica  (gabarito numérico: aceita 3,5 · 3.5 · 7/2)
//                                        → lacuna    (texto curto: correção determinística, com as variantes aceitas)
//                                        → dissertativa (frase livre longa: correção por IA com resposta modelo e critérios)
import { stringify as yaml } from 'yaml';
import { lerNumero } from './correcao';
import type { ExercicioArquivo } from './conteudo';

export interface AlternativaOrigem { id: string; texto: string }
export interface QuestaoOrigem {
  id: string; versao?: number; tipo: 'multipla_escolha' | 'resposta_curta' | 'situacao_problema' | string;
  categoria?: string; habilidade?: string; conceito?: string; nivel_cognitivo?: string; enunciado: string;
  alternativas?: AlternativaOrigem[]; resposta_correta: string; respostas_aceitas?: string[]; criterios_correcao?: string[];
  analise_distratores?: Record<string, string>; explicacao: string; dificuldade: 'facil' | 'media' | 'dificil' | string;
  raciocinio_exigido?: string; justificativa_dificuldade?: string; tempo_estimado_segundos?: number; justificativa_alinhamento?: string;
}
export interface LicaoOrigem {
  id: string; versao?: number; titulo: string; objetivo_observavel: string; conhecimentos_previos?: string[]; contextualizacao?: string;
  explicacao: string[]; exemplos?: string[]; exemplo_resolvido?: { enunciado: string; passos: string[] }; comparacoes?: string[];
  aplicacoes?: string[]; pratica_guiada?: { enunciado: string; passos_com_pistas: string[]; resposta_final?: string };
  erros_comuns?: string[]; resumo?: string[]; referencias?: string[];
}
export interface Destino {
  /** id da lição no sistema, ex.: mat-1-07-01 */
  licaoId: string;
  /** chave de habilidade do curriculo.yaml usada por todas as questões da lição */
  habilidade: string;
  idioma: 'pt' | 'en';
  cefr?: string;
  /** caminho do arquivo de origem, para o campo `fonte` */
  arquivoOrigem: string;
}

/** Escala do sistema (1–5): fácil, média e difícil da origem. */
export const DIFICULDADE: Record<string, number> = { facil: 1, media: 3, dificil: 4 };
/** Questões por etapa: 3 etapas, mínimo 6 em cada (npm run validate-content). */
export const MIN_POR_ETAPA = 6;
/** A partir de quantas palavras uma resposta escrita livre deixa de ser corrigida por igualdade de texto. */
export const PALAVRAS_DISSERTATIVA = 7;
/** Pedidos de transformação têm uma resposta fechada: continuam determinísticos mesmo quando a frase é longa. */
const TRANSFORMACAO = /^(corrija|reescreva|complete|una|junte|transforme|passe|coloque|mude|converta|reorganize|ordene|escreva a frase completa)\b/i;

/** `$` vira `\$`: o Markdown do app usa remark-math, e "R$ 80 + R$ 10" viraria fórmula. Só em texto exibido, nunca no gabarito. */
export const escaparMd = (s: string) => s.replace(/(?<!\\)\$/g, '\\$');
const unicos = (xs: string[]) => [...new Set(xs.map(x => x.trim()).filter(Boolean))];
const palavras = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
const inicial = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Variantes que o aluno digita naturalmente: sinal de menos ASCII e, em matemática, sem espaços (y=2x+1). */
export function variantesAceitas(aceitas: string[], idioma: 'pt' | 'en', matematica: boolean): string[] {
  const out: string[] = [];
  for (const a of aceitas) {
    out.push(a);
    const ascii = a.replace(/−/g, '-');
    out.push(ascii);
    if (matematica) out.push(ascii.replace(/\s+/g, ''), a.replace(/\s+/g, ''));
    if (idioma === 'en') out.push(a.replace(/[’‘]/g, "'"));
  }
  return unicos(out);
}

/** Número do gabarito, se ele for um número (aceita "−9", "3,5", "1.000", "7/2"). */
export function gabaritoNumerico(q: QuestaoOrigem): number | null {
  const n = lerNumero(q.resposta_correta.replace(/−/g, '-'));
  if (n == null) return null;
  // todas as respostas aceitas que são números precisam dar o mesmo valor; senão, não é uma questão numérica simples
  for (const a of q.respostas_aceitas ?? []) {
    const v = lerNumero(a.replace(/−/g, '-'));
    if (v != null && Math.abs(v - n) > 1e-9) return null;
  }
  return n;
}

/** Duas dicas tiradas da própria questão (conceito e raciocínio pedido), sem entregar a resposta. */
function dicasDe(q: QuestaoOrigem): string[] {
  const d = [q.conceito ? `Pense em: ${q.conceito}.` : `Releia o enunciado: ${q.habilidade ?? 'o que ele pede?'}`, q.raciocinio_exigido ? inicial(q.raciocinio_exigido) : 'Resolva uma etapa de cada vez.'];
  return d.map(escaparMd);
}

function metaDe(q: QuestaoOrigem): NonNullable<ExercicioArquivo['meta']> {
  const m: NonNullable<ExercicioArquivo['meta']> = {
    origem: q.versao ? `${q.id}@${q.versao}` : q.id, categoria: q.categoria, conceito: q.conceito, habilidade_descricao: q.habilidade,
    nivel_cognitivo: q.nivel_cognitivo, dificuldade_origem: q.dificuldade, tempo_estimado_segundos: q.tempo_estimado_segundos,
    criterios_correcao: q.criterios_correcao?.length ? q.criterios_correcao : undefined, raciocinio_exigido: q.raciocinio_exigido,
    justificativa_dificuldade: q.justificativa_dificuldade, justificativa_alinhamento: q.justificativa_alinhamento,
  };
  return Object.fromEntries(Object.entries(m).filter(([, v]) => v !== undefined && v !== '')) as typeof m;
}

/** Etapas 1 → 2 → 3 por dificuldade (estável), com pelo menos MIN_POR_ETAPA em cada. */
export function etapas(qs: QuestaoOrigem[]): number[] {
  const ordem = qs.map((q, i) => ({ i, d: DIFICULDADE[q.dificuldade] ?? 3 })).sort((a, b) => a.d - b.d || a.i - b.i);
  const n = qs.length, resto = n - 3 * MIN_POR_ETAPA;
  // fácil ocupa a etapa 1 até onde der (mín. 6, deixando ≥ 6 para cada etapa seguinte); difícil, a etapa 3 do mesmo modo
  const faceis = ordem.filter(o => o.d <= 1).length, dificeis = ordem.filter(o => o.d >= 4).length;
  const t1 = Math.min(Math.max(faceis, MIN_POR_ETAPA), n - 2 * MIN_POR_ETAPA);
  const t3 = Math.min(Math.max(dificeis, MIN_POR_ETAPA), n - t1 - MIN_POR_ETAPA);
  const out = new Array<number>(n);
  ordem.forEach((o, k) => { out[o.i] = resto < 0 ? Math.min(3, Math.floor((k * 3) / n) + 1) : k < t1 ? 1 : k >= n - t3 ? 3 : 2; });
  return out;
}

export function converterQuestao(q: QuestaoOrigem, id: string, etapa: number, d: Destino): ExercicioArquivo {
  const matematica = d.licaoId.startsWith('mat-');
  const base = {
    id, etapa, dificuldade: DIFICULDADE[q.dificuldade] ?? 3, habilidade: d.habilidade,
    dicas: dicasDe(q), explicacao: escaparMd(q.explicacao), meta: metaDe(q),
  };
  if (q.tipo === 'multipla_escolha') {
    const alts = q.alternativas ?? [];
    const correta = alts.findIndex(a => a.id === q.resposta_correta);
    if (correta < 0) throw new Error(`${q.id}: resposta_correta "${q.resposta_correta}" não está nas alternativas`);
    const textos = alts.map(a => a.texto.trim().toLowerCase());
    if (alts.length === 2 && textos.includes('verdadeiro') && textos.includes('falso'))
      return { ...base, tipo: 'vf', enunciado: escaparMd(q.enunciado), resposta: textos[correta] === 'verdadeiro' };
    return {
      ...base, tipo: 'escolha', enunciado: escaparMd(q.enunciado), alternativas: alts.map(a => escaparMd(a.texto)), correta,
      erro_de_cada_alternativa: alts.map((a, i) => (i === correta ? null : q.analise_distratores?.[a.id] ? escaparMd(q.analise_distratores[a.id]) : null)),
    };
  }
  const aceitas = unicos([q.resposta_correta, ...(q.respostas_aceitas ?? [])]);
  const n = gabaritoNumerico(q);
  if (n != null) return { ...base, tipo: 'numerica', enunciado: escaparMd(q.enunciado), resposta: n };
  const livre = palavras(q.resposta_correta) >= PALAVRAS_DISSERTATIVA && !TRANSFORMACAO.test(q.enunciado.trim());
  if (livre) {
    const ref = [`Resposta modelo: ${q.resposta_correta}`, aceitas.length > 1 ? `Também corretas: ${aceitas.slice(1).join(' | ')}` : '', q.criterios_correcao?.length ? `Critérios de correção: ${q.criterios_correcao.join('; ')}` : ''].filter(Boolean).join('\n');
    return { ...base, tipo: 'dissertativa', enunciado: escaparMd(q.enunciado), resposta_referencia: ref };
  }
  const enunciado = escaparMd(q.enunciado);
  return { ...base, tipo: 'lacuna', enunciado: enunciado.includes('___') ? enunciado : `${enunciado}\n\nResposta: ___`, respostas: variantesAceitas(aceitas, d.idioma, matematica) };
}

const lista = (xs: string[] | undefined) => (xs ?? []).filter(Boolean).map(x => `- ${escaparMd(x)}`).join('\n');
const secao = (titulo: string, corpo: string) => (corpo.trim() ? `## ${titulo}\n\n${corpo.trim()}\n\n` : '');

/** Corpo Markdown nas seções que explicacao.ts já desenha; as demais viram blocos de texto com o próprio título. */
export function markdownDaLicao(l: LicaoOrigem): string {
  const ex = l.exemplo_resolvido;
  const pg = l.pratica_guiada;
  return [
    secao('Objetivo', lista([l.objetivo_observavel])),
    secao('Por que isso importa', escaparMd(l.contextualizacao ?? '')),
    secao('Conhecimentos prévios', lista(l.conhecimentos_previos)),
    secao('Explicação', l.explicacao.map(escaparMd).join('\n\n')),
    secao('Na prática', lista(l.exemplos)),
    secao('Comparações', lista(l.comparacoes)),
    secao('Exemplos resolvidos', ex ? `### ${escaparMd(ex.enunciado)}\n\n${ex.passos.map((p, i) => `${i + 1}. ${escaparMd(p)}`).join('\n')}` : ''),
    secao('Prática guiada', pg ? `${escaparMd(pg.enunciado)}\n\n${pg.passos_com_pistas.map(p => `- ${escaparMd(p)}`).join('\n')}${pg.resposta_final ? `\n\n**Resposta:** ${escaparMd(pg.resposta_final)}` : ''}` : ''),
    secao('Onde se usa', lista(l.aplicacoes)),
    secao('Erros comuns', lista(l.erros_comuns)),
    secao('Resumo', lista(l.resumo)),
    secao('Referências', lista(l.referencias)),
  ].join('').trimEnd() + '\n';
}

export function converterLicao(l: LicaoOrigem, qs: QuestaoOrigem[], d: Destino): { md: string; exercicios: ExercicioArquivo[] } {
  const et = etapas(qs);
  const exercicios = qs.map((q, i) => converterQuestao(q, `${d.licaoId}-e${i + 1}`, et[i], d));
  const segundos = qs.reduce((s, q) => s + (q.tempo_estimado_segundos ?? 30), 0);
  const fm = {
    id: d.licaoId, titulo: l.titulo, objetivos: [l.objetivo_observavel], habilidades: [d.habilidade], ...(d.cefr ? { cefr: d.cefr } : {}),
    // leitura (~5 min) + tempo estimado das questões, no intervalo aceito pelo frontmatter
    minutos: Math.min(30, Math.max(5, Math.round(segundos / 60) + 5)),
    status: 'rascunho', fonte: `${d.arquivoOrigem} (${l.id}${l.versao ? ` v${l.versao}` : ''})`, revisado_em: null,
  };
  return { md: `---\n${yaml(fm)}---\n\n${markdownDaLicao(l)}`, exercicios };
}
