// Quality Gate do currículo de 1.000 lições (content/curriculo-1000 e lotes JSON).
// Só mede o que dá para verificar por regra. Precisão conceitual e referências NÃO são verificáveis aqui:
// ficam "nao_verificado" até uma revisão (humana ou IA) registrar `revisao.precisao_ok`. Sem isso, nada é "approved".
// Pesos: precisão 20, pedagogia 20, enunciado 10, distratores 10, feedback 10, dificuldade 10, alinhamento 10, clareza 5, referências 5.

export type Status = 'approved' | 'needs_revision' | 'regenerate' | 'rejected';
export type Criterio = 'precisao' | 'pedagogia' | 'enunciado' | 'distratores' | 'feedback' | 'dificuldade' | 'alinhamento' | 'clareza' | 'referencias';
export const PESOS: Record<Criterio, number> = { precisao: 20, pedagogia: 20, enunciado: 10, distratores: 10, feedback: 10, dificuldade: 10, alinhamento: 10, clareza: 5, referencias: 5 };

export interface Alternativa { id: string; texto: string }
export interface Questao {
  id: string; tipo: string; enunciado: string; alternativas?: Alternativa[];
  resposta_correta: string; respostas_aceitas?: string[]; explicacao?: string;
  analise_distratores?: Record<string, string>; dificuldade?: string; raciocinio_exigido?: string;
  justificativa_alinhamento?: string; tempo_estimado_segundos?: number;
  // campos novos (schema v2)
  habilidade?: string; conceito?: string; nivel_cognitivo?: string; justificativa_dificuldade?: string;
  criterios_correcao?: string[]; versao?: number; substitui?: string;
  revisao?: { precisao_ok?: boolean; referencias_ok?: boolean; por?: string };
}
export interface Licao {
  lesson: { id: string; titulo?: string; objetivo_observavel?: string; conhecimentos_previos?: string[]; contextualizacao?: string; explicacao?: string[];
    exemplo_resolvido?: { passos?: string[] }; pratica_guiada?: { passos_com_pistas?: string[] }; erros_comuns?: string[]; resumo?: string[]; comparacoes?: string[]; aplicacoes?: string[] };
  questions: Questao[];
}
export interface Alerta { id: string; regra: string; critico: boolean; msg: string }
export interface Avaliacao { id: string; nota: number; status: Status; notas: Partial<Record<Criterio, number>>; alertas: Alerta[] }

const norm = (s = '') => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const GENERICO = /erro comum|erro de leitura|alternativa incorreta|resposta errada|incorret[ao]\.?$|distrator/i;
const DIRETO = /reconhecimento direto|um passo|leitura direta/i;

/** Contexto do banco inteiro: textos repetidos em massa denunciam preenchimento genérico. */
export function contextoDoBanco(licoes: Licao[]) {
  const conta = (xs: string[]) => xs.reduce((m, x) => m.set(norm(x), (m.get(norm(x)) ?? 0) + 1), new Map<string, number>());
  const qs = licoes.flatMap(l => l.questions);
  return {
    feedback: conta(qs.flatMap(q => Object.values(q.analise_distratores ?? {}))),
    raciocinio: conta(qs.map(q => q.raciocinio_exigido ?? '')),
    enunciado: conta(qs.map(q => q.enunciado)),
    posicao: conta(qs.filter(q => q.alternativas?.length).map(q => q.resposta_correta)),
    totalME: qs.filter(q => q.alternativas?.length).length,
  };
}
export type Contexto = ReturnType<typeof contextoDoBanco>;

export function avaliarQuestao(q: Questao, l: Licao, ctx: Contexto): Avaliacao {
  const al: Alerta[] = [];
  const add = (regra: string, critico: boolean, msg: string) => al.push({ id: q.id, regra, critico, msg });
  const alts = q.alternativas ?? [];
  const me = alts.length > 0;
  const n: Partial<Record<Criterio, number>> = {};

  // integridade (crítico)
  if (!q.id) add('sem_id', true, 'questão sem id');
  if (!q.enunciado?.trim()) add('enunciado_vazio', true, 'enunciado vazio');
  if (!q.resposta_correta?.toString().trim()) add('sem_gabarito', true, 'sem resposta correta');
  if (me && !alts.some(a => a.id === q.resposta_correta)) add('gabarito_fora', true, 'resposta correta não está entre as alternativas');
  if (me && new Set(alts.map(a => a.texto.normalize('NFC').replace(/\s+/g, ' ').trim())).size !== alts.length) add('alternativas_duplicadas', true, 'alternativas com o mesmo texto (mais de uma correta?)');
  if (me && alts.length < 3) add('poucas_alternativas', true, 'múltipla escolha com menos de 3 alternativas');

  // enunciado
  let enu = 10;
  if ((ctx.enunciado.get(norm(q.enunciado)) ?? 0) > 1) { add('enunciado_duplicado', false, 'enunciado repetido no banco'); enu -= 4; }
  if (me && alts.some(a => norm(q.enunciado).includes(norm(a.texto)) && norm(a.texto).length > 3 && a.id === q.resposta_correta)) { add('pista_no_enunciado', false, 'texto da alternativa correta aparece no enunciado'); enu -= 3; }
  if (/\b(todas|nenhuma) as anteriores\b/i.test(alts.map(a => a.texto).join(' '))) { add('todas_nenhuma', false, '"todas/nenhuma das anteriores"'); enu -= 3; }
  n.enunciado = Math.max(0, enu);

  // distratores
  let dis = 10;
  if (me) {
    const certa = alts.find(a => a.id === q.resposta_correta)?.texto ?? '';
    const tam = alts.map(a => a.texto.length), media = tam.reduce((a, b) => a + b, 0) / tam.length;
    if (certa.length > 1.8 * media && alts.length > 2) { add('correta_mais_longa', false, 'alternativa correta muito mais longa que as outras (pista)'); dis -= 3; }
    const fracao = (ctx.posicao.get(norm(q.resposta_correta)) ?? 0) / Math.max(1, ctx.totalME);
    if (ctx.totalME >= 20 && fracao > 0.4) { add('posicao_previsivel', false, `${Math.round(fracao * 100)}% das respostas corretas do banco estão na mesma letra`); dis -= 4; }
  }
  n.distratores = Math.max(0, dis);

  // feedback por alternativa
  let fb = 10;
  if (me) {
    const erradas = alts.filter(a => a.id !== q.resposta_correta);
    const ad = q.analise_distratores ?? {};
    const faltam = erradas.filter(a => !ad[a.id]?.trim());
    if (faltam.length) { add('feedback_ausente', false, `sem feedback para: ${faltam.map(a => a.id).join(', ')}`); fb -= 4; }
    const textos = erradas.map(a => ad[a.id] ?? '').filter(Boolean);
    const genericos = textos.filter(t => GENERICO.test(t) && t.length < 60 || (ctx.feedback.get(norm(t)) ?? 0) > 3);
    if (genericos.length) { add('feedback_generico', false, `feedback genérico/repetido em ${genericos.length} alternativa(s): "${genericos[0]}"`); fb -= 6; }
    else if (new Set(textos.map(norm)).size < textos.length) { add('feedback_repetido', false, 'mesmo feedback em alternativas diferentes'); fb -= 4; }
  }
  const exp = q.explicacao?.trim() ?? '';
  if (exp.length < 40) { add('explicacao_superficial', false, `explicação curta demais (${exp.length} caracteres)`); fb -= 3; }
  n.feedback = Math.max(0, fb);

  // dificuldade x raciocínio
  let dif = 10;
  const rac = q.raciocinio_exigido?.trim() ?? '';
  if (!rac) { add('sem_raciocinio', false, 'raciocinio_exigido vazio'); dif -= 5; }
  else if ((ctx.raciocinio.get(norm(rac)) ?? 0) > 10) { add('raciocinio_generico', false, `raciocinio_exigido genérico, repetido no banco: "${rac}"`); dif -= 5; }
  if (q.dificuldade === 'dificil' && DIRETO.test(rac)) { add('dificuldade_incompativel', false, 'difícil com raciocínio de reconhecimento direto'); dif -= 4; }
  if (!q.justificativa_dificuldade?.trim()) dif -= 1;
  n.dificuldade = Math.max(0, dif);

  // alinhamento
  let ali = 10;
  const obj = l.lesson.objetivo_observavel ?? '';
  if (!q.habilidade?.trim() && !q.justificativa_alinhamento?.trim()) { add('sem_habilidade', false, 'questão sem habilidade definida'); ali -= 6; }
  else if (obj && norm(q.justificativa_alinhamento) === norm(obj) && !q.habilidade) { add('alinhamento_copiado', false, 'justificativa de alinhamento é cópia do objetivo da lição'); ali -= 5; }
  n.alinhamento = Math.max(0, ali);

  // respostas abertas
  let ped = 10;
  if (!me) {
    if ((q.respostas_aceitas?.length ?? 0) < 2 && !q.criterios_correcao?.length) { add('aberta_restrita', false, 'resposta aberta com uma só forma aceita e sem critérios de correção'); ped -= 3; }
    if (/^\d{4,}$/.test(q.resposta_correta) && !q.respostas_aceitas?.some(r => r.includes('.'))) ped -= 1; // "1000" sem "1.000"
  }
  if (exp.length < 40) ped -= 3;
  n.pedagogia = Math.max(0, ped);
  n.clareza = q.enunciado && q.enunciado.length < 600 ? 10 : 7;

  return fechar(q.id, n, al, q.revisao);
}

export function avaliarLicao(l: Licao, ctx: Contexto) {
  const s = l.lesson, al: Alerta[] = [];
  const falta = (k: string, v: unknown) => { if (!v || (Array.isArray(v) && !v.length)) al.push({ id: s.id, regra: 'secao_ausente', critico: false, msg: `lição sem ${k}` }); };
  falta('objetivo observável', s.objetivo_observavel); falta('conhecimentos prévios', s.conhecimentos_previos); falta('contextualização', s.contextualizacao);
  falta('explicação', s.explicacao); falta('exemplo resolvido', s.exemplo_resolvido?.passos); falta('prática guiada', s.pratica_guiada?.passos_com_pistas);
  falta('erros comuns', s.erros_comuns); falta('resumo', s.resumo); falta('comparações entre conceitos', s.comparacoes); falta('aplicações', s.aplicacoes);
  const palavras = (s.explicacao ?? []).join(' ').split(/\s+/).length;
  if (palavras < 120) al.push({ id: s.id, regra: 'explicacao_superficial', critico: false, msg: `explicação com ${palavras} palavras` });
  const ped = Math.max(0, 10 - al.length * 2);
  const qs = l.questions.map(q => avaliarQuestao(q, l, ctx));
  const difs = new Set(l.questions.map(q => q.dificuldade));
  const lic = fechar(s.id, { pedagogia: ped, dificuldade: difs.size >= 3 ? 10 : 6, clareza: 10, alinhamento: s.objetivo_observavel ? 10 : 0 }, al);
  return { licao: lic, questoes: qs };
}

function fechar(id: string, n: Partial<Record<Criterio, number>>, al: Alerta[], rev?: Questao['revisao']): Avaliacao {
  n.precisao = rev?.precisao_ok === true ? 10 : rev?.precisao_ok === false ? 0 : undefined;
  n.referencias = rev?.referencias_ok === true ? 10 : rev?.referencias_ok === false ? 0 : undefined;
  if (rev?.precisao_ok === false) al.push({ id, regra: 'erro_factual', critico: true, msg: 'revisão apontou erro conceitual' });
  // nota só com critérios medidos, reescalada; o que não foi medido não ganha nota de graça
  const medidos = (Object.keys(PESOS) as Criterio[]).filter(c => n[c] !== undefined);
  const peso = medidos.reduce((a, c) => a + PESOS[c], 0);
  const nota = Math.round((medidos.reduce((a, c) => a + PESOS[c] * (n[c] as number), 0) / Math.max(1, peso)) * 10) / 10;
  return { id, nota, notas: n, alertas: al, status: classificar(nota, al, n.precisao === 10) };
}

/** Falha crítica nunca é compensada pela média. Sem precisão verificada, o teto é needs_revision. */
export function classificar(nota: number, al: Alerta[], precisaoVerificada: boolean): Status {
  if (al.some(a => a.critico && ['gabarito_fora', 'sem_gabarito', 'enunciado_vazio', 'erro_factual'].includes(a.regra))) return 'rejected';
  if (al.some(a => a.critico)) return 'regenerate';
  if (nota < 6) return 'regenerate';
  if (nota >= 9 && precisaoVerificada) return 'approved';
  return 'needs_revision';
}

export function auditarBanco(licoes: Licao[]) {
  const ctx = contextoDoBanco(licoes);
  const ids = new Map<string, number>();
  for (const q of licoes.flatMap(l => l.questions)) ids.set(q.id, (ids.get(q.id) ?? 0) + 1);
  const res = licoes.map(l => avaliarLicao(l, ctx));
  for (const r of res) for (const q of r.questoes) if ((ids.get(q.id) ?? 0) > 1) { q.alertas.push({ id: q.id, regra: 'id_duplicado', critico: true, msg: 'id repetido no banco' }); q.status = 'regenerate'; }
  const qs = res.flatMap(r => r.questoes);
  const porStatus = qs.reduce((m, q) => ({ ...m, [q.status]: (m[q.status] ?? 0) + 1 }), {} as Record<string, number>);
  const porRegra = qs.flatMap(q => q.alertas).reduce((m, a) => ({ ...m, [a.regra]: (m[a.regra] ?? 0) + 1 }), {} as Record<string, number>);
  const media = (xs: number[]) => Math.round((xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length)) * 100) / 100;
  return { licoes: res.length, questoes: qs.length, nota_media_questoes: media(qs.map(q => q.nota)), nota_media_licoes: media(res.map(r => r.licao.nota)), porStatus, porRegra, resultados: res };
}
