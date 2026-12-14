'use client';
// Modo offline da trilha (seção 6.8): pacote de lições no IndexedDB, correção local (o mesmo código do servidor)
// e fila de sessões para sincronizar quando a internet voltar.
import { avaliar, exercicioPublico, palavraPublica, seedDaRodada, type ExercicioPublico, type RespostaAluno } from '@/lib/trilha/publico';
import { bonusCombo, LIMIAR_LICAO, xpExercicio } from '@/lib/gamificacao/regras';
import { etapasDaSessao, resumoDaLicao } from '@/lib/gamificacao/economia';
import { STEPS_PER_LESSON } from '@/lib/trilha/coroas';
import type { ExercicioDoc, PalavraDoc } from '@/lib/trilha/db';
import { MATERIA_IDS, type Materia } from '@/lib/trilha/materias';
import type { BlocoExplicacao } from '@/lib/trilha/explicacao';

export interface LicaoOffline {
  licao: { id: string; moduloId: string; materia: Materia; ano: number; posicao: number; titulo: string; objetivos: string[]; porQueImporta: string; explicacao: string; exemplo: string; resumo: string[]; minutos: number; fonte: string | null; licenca: string | null; blocos?: BlocoExplicacao[] };
  exercicios: ExercicioDoc[];
}
export interface PacoteOffline { versao: number; dia: string; licoes: LicaoOffline[]; palavras: { novas: PalavraDoc[]; revisar: PalavraDoc[] }; baixadoEm?: number }
type ItemRun = { k: 'ex'; exercicioId: string; seedBase: number } | { k: 'palavra'; palavraId: string; nova: boolean };
export interface ExecucaoLocal {
  clienteId: string; tipo: 'licao' | 'vocabulario'; ref: string | null; iniciadaEm: number; itens: ItemRun[];
  respostas: { slot: number; resposta: unknown; dicas: number; em: number; rodada?: number }[]; concluida: boolean; titulo: string;
  /** a lição atingiu os 70% e foi apagada dos downloads (não baixar de novo até sincronizar) */
  licaoConcluida?: boolean;
}

// ---------- IndexedDB ----------
const abrir = () => new Promise<IDBDatabase>((ok, erro) => {
  const r = indexedDB.open('estudaai-trilha', 1);
  r.onupgradeneeded = () => { r.result.createObjectStore('pacote'); r.result.createObjectStore('execucoes', { keyPath: 'clienteId' }); };
  r.onsuccess = () => ok(r.result); r.onerror = () => erro(r.error);
});
async function tx<T>(loja: string, modo: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest | void): Promise<T> {
  const db = await abrir();
  return new Promise((ok, erro) => {
    const t = db.transaction(loja, modo), req = fn(t.objectStore(loja));
    t.oncomplete = () => ok((req ? req.result : undefined) as T); t.onerror = () => erro(t.error);
  });
}
export const lerPacote = () => tx<PacoteOffline | undefined>('pacote', 'readonly', s => s.get('atual'));
export const salvarPacote = (p: PacoteOffline) => tx<void>('pacote', 'readwrite', s => s.put({ ...p, baixadoEm: Date.now() }, 'atual'));
export const listarExecucoes = () => tx<ExecucaoLocal[]>('execucoes', 'readonly', s => s.getAll());
const salvarExecucao = (e: ExecucaoLocal) => tx<void>('execucoes', 'readwrite', s => s.put(e));
const apagarExecucao = (id: string) => tx<void>('execucoes', 'readwrite', s => s.delete(id));
/** Temporada nova: descarta sessões offline que começaram antes do reset (não reaplicam pontos antigos). */
export async function descartarAntesDe(inicioMs: number) {
  for (const e of await listarExecucoes()) if (e.iniciadaEm < inicioMs) await apagarExecucao(e.clienteId);
}

// ---------- baixar e sincronizar ----------
// ---------- downloads (como na Netflix: limite, apagar ao concluir, baixar a próxima) ----------
export type MateriaId = Materia;
export interface ConfigOffline { limite: 4 | 8 | 12 | 20; materias: MateriaId[]; automatico: boolean }
const CONFIG_PADRAO: ConfigOffline = { limite: 8, materias: [...MATERIA_IDS], automatico: true };
export function lerConfig(): ConfigOffline {
  try { return { ...CONFIG_PADRAO, ...JSON.parse(localStorage.getItem('estudaai.offline') ?? '{}') }; } catch { return CONFIG_PADRAO; }
}
export function salvarConfig(c: ConfigOffline) { try { localStorage.setItem('estudaai.offline', JSON.stringify(c)); } catch { /* modo privado */ } }

async function pedirLicoes(limite: number, excluir: string[], materias: MateriaId[]) {
  const q = new URLSearchParams({ limite: String(limite), materias: materias.join(','), excluir: excluir.join(',') });
  const r = await fetch(`/api/offline/trilha?${q}`, { cache: 'no-store' });
  if (!r.ok) throw new Error(r.status === 401 ? 'Entre na sua conta para baixar.' : 'Não consegui baixar. Verifique a internet.');
  return r.json() as Promise<PacoteOffline>;
}
/** Lições concluídas offline que ainda não foram enviadas: não podem voltar para os downloads. */
const concluidasPendentes = async () => (await listarExecucoes()).filter(e => e.licaoConcluida && e.ref).map(e => e.ref!);

/** Completa os downloads até o limite (mantém o que já está baixado). Devolve quantas lições entraram. */
export async function completarDownloads(cfg = lerConfig()): Promise<{ pacote: PacoteOffline; novas: number }> {
  const atual = await lerPacote();
  const mantidas = (atual?.licoes ?? []).filter(l => cfg.materias.includes(l.licao.materia)).slice(0, cfg.limite);
  const falta = cfg.limite - mantidas.length;
  const excluir = [...mantidas.map(l => l.licao.id), ...(await concluidasPendentes())];
  const vindo = falta > 0 || !atual ? await pedirLicoes(Math.max(0, falta), excluir, cfg.materias) : null;
  const pacote: PacoteOffline = { versao: Date.now(), dia: vindo?.dia ?? atual!.dia, licoes: [...mantidas, ...(vindo?.licoes ?? [])], palavras: vindo?.palavras ?? atual!.palavras };
  await salvarPacote(pacote);
  return { pacote: { ...pacote, baixadoEm: Date.now() }, novas: vindo?.licoes.length ?? 0 };
}
/** Compatibilidade: baixa até o limite configurado. */
export const baixarPacote = async () => (await completarDownloads()).pacote;

export async function removerLicao(licaoId: string) {
  const p = await lerPacote();
  if (!p || !p.licoes.some(l => l.licao.id === licaoId)) return false;
  await salvarPacote({ ...p, licoes: p.licoes.filter(l => l.licao.id !== licaoId) });
  return true;
}
export async function apagarDownloads() {
  const p = await lerPacote();
  if (p) await salvarPacote({ ...p, licoes: [], palavras: { novas: [], revisar: [] } });
}
/** Depois de concluir uma lição: apaga dos downloads e, com internet e downloads inteligentes, baixa a próxima. */
export async function aposConcluir(licaoId: string) {
  const removida = await removerLicao(licaoId);
  const cfg = lerConfig();
  if (removida && cfg.automatico && navigator.onLine) completarDownloads(cfg).catch(() => {});
  return removida;
}

let sincronizando: Promise<{ enviadas: number; novidades?: unknown }> | null = null;
/** Envia as sessões feitas offline. Sessões ainda abertas há menos de 6 h ficam para depois (você pode estar no meio delas). */
export function sincronizar() {
  sincronizando ??= (async () => {
    try {
      const todas = await listarExecucoes();
      const prontas = todas.filter(e => e.respostas.length && (e.concluida || Date.now() - e.iniciadaEm > 6 * 3600e3));
      const vazias = todas.filter(e => !e.respostas.length && Date.now() - e.iniciadaEm > 6 * 3600e3);
      for (const v of vazias) await apagarExecucao(v.clienteId);
      if (!prontas.length || !navigator.onLine) return { enviadas: 0 };
      const r = await fetch('/api/offline/trilha', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ execucoes: prontas.map(({ titulo: _t, licaoConcluida: _c, ...e }) => e) }) });
      if (!r.ok) return { enviadas: 0 };
      const d = await r.json() as { resultados: { clienteId: string; status: string }[]; novidades: unknown };
      for (const res of d.resultados) await apagarExecucao(res.clienteId);
      return { enviadas: d.resultados.length, novidades: d.novidades };
    } finally { sincronizando = null; }
  })();
  return sincronizando;
}

// ---------- sessão local ----------
export interface CorrecaoLocal { correto: boolean | null; final: boolean; tentativa: number; xp: number; combo: number; bonusCombo: number; explicacao: string | null; certa: string | null; erroComum: string | null }
export interface MotorSessao {
  offline: boolean;
  /** rodada 2+: a questão voltou na fila depois de um erro */
  /** `o.tempoMs`: tempo até responder, guardado com a resposta (o modo offline ignora) */
  responder: (slot: number, resposta: unknown, dicas: number, rodada?: number, o?: { tempoMs?: number }) => Promise<CorrecaoLocal>;
  /** Exercício a mostrar numa repetição (gerado volta com números novos). */
  itemDaRodada?: (slot: number, rodada: number) => ExercicioPublico | null;
  /** pulados: questões que o aluno pulou (entram no fator de repetição do XP da lição). */
  /** Prévia imediata do fim de lição (online): o mesmo cálculo do servidor, antes de ele responder. */
  previa?: (extra?: { pulados?: number[] }) => (Record<string, unknown> & { xp: number; acertos: number; total: number; precisao: number; minutos: number; tipo: string }) | null;
  concluir: (extra?: { pulados?: number[] }) => Promise<Record<string, unknown> & { xp: number; acertos: number; total: number; precisao: number; minutos: number; tipo: string }>;
}
const uuid = () => (crypto.randomUUID?.() ?? 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = (Math.random() * 16) | 0; return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16); }));
const semente = () => (crypto.getRandomValues(new Uint32Array(1))[0] >>> 1);

/** Monta a sessão de uma lição (ou do vocabulário) a partir do pacote e devolve o motor local que a corrige. */
export function sessaoLocal(p: PacoteOffline, alvo: { licaoId: string } | { vocabulario: true }) {
  let run: ExecucaoLocal, itensPub: ExercicioPublico[];
  const docs = new Map<string, ExercicioDoc>(), pals = new Map<string, PalavraDoc>();
  if ('licaoId' in alvo) {
    const l = p.licoes.find(x => x.licao.id === alvo.licaoId);
    if (!l) throw new Error('Esta lição não está no pacote offline.');
    const itens = l.exercicios.map(e => ({ k: 'ex' as const, exercicioId: e._id, seedBase: semente() }));
    l.exercicios.forEach(e => docs.set(e._id, e));
    run = { clienteId: uuid(), tipo: 'licao', ref: l.licao.id, iniciadaEm: Date.now(), itens, respostas: [], concluida: false, titulo: l.licao.titulo };
    itensPub = itens.map((it, slot) => exercicioPublico(docs.get(it.exercicioId)!, slot, it.seedBase));
  } else {
    const lista = [...p.palavras.novas.slice(0, 8).map(w => ({ w, nova: true })), ...p.palavras.revisar.map(w => ({ w, nova: false }))];
    if (!lista.length) throw new Error('Não há palavras no pacote offline.');
    lista.forEach(({ w }) => pals.set(w._id, w));
    run = { clienteId: uuid(), tipo: 'vocabulario', ref: null, iniciadaEm: Date.now(), itens: lista.map(({ w, nova }) => ({ k: 'palavra', palavraId: w._id, nova })), respostas: [], concluida: false, titulo: 'Vocabulário' };
    itensPub = lista.map(({ w, nova }, slot) => palavraPublica(w, slot, nova));
  }

  const estado = new Map<number, { tentativas: number; final: boolean; correto: boolean | null; dicas: number; xp: number; erros: number }>();
  const licao = run.tipo === 'licao'; // lição: XP por etapa no fim (economia.ts), não por questão
  let combo = 0;
  const motor: MotorSessao = {
    offline: true,
    itemDaRodada(slot, rodada) {
      const item = run.itens[slot];
      if (item.k !== 'ex') return itensPub.find(i => i.slot === slot) ?? null;
      return exercicioPublico(docs.get(item.exercicioId)!, slot, seedDaRodada(item.seedBase, rodada));
    },
    async responder(slot, resposta, dicasVistas, rodada = 1) {
      const item = run.itens[slot], st = estado.get(slot) ?? { tentativas: 0, final: false, correto: null, dicas: 0, xp: 0, erros: 0 };
      if (rodada > 1) {
        // repetição: só corrige (a nota da lição conta a 1ª rodada); acerto vale o XP de "com dica"
        let correto: boolean | null, certa: string | null = null, erroComum: string | null = null, explicacao: string | null = null;
        if (item.k === 'palavra') { const w = pals.get(item.palavraId)!; correto = !!(resposta as { lembrou?: boolean }).lembrou; certa = w.meaningPt; explicacao = `${w.meaningPt}. ${w.examplePt}`; }
        else {
          const av = avaliar(docs.get(item.exercicioId)!, seedDaRodada(item.seedBase, rodada), resposta as RespostaAluno);
          if (!av || (av.precisaIA && av.tipoReal === 'dissertativa')) throw new Error('Resposta inválida para este tipo de exercício.');
          ({ correto, certa, erroComum, explicacao } = av);
        }
        const xp = correto && item.k === 'ex' && !licao ? xpExercicio(1) : 0;
        st.xp += xp; if (correto === false) st.erros++; estado.set(slot, st);
        run.respostas.push({ slot, resposta, dicas: 0, em: Date.now(), rodada });
        await salvarExecucao(run);
        return { correto, final: true, tentativa: st.tentativas + 1, xp, combo, bonusCombo: 0, explicacao, certa, erroComum: correto ? null : erroComum };
      }
      if (st.final) throw new Error('Você já respondeu esta questão.');
      const tentativa = st.tentativas + 1;
      let correto: boolean | null, certa: string | null = null, erroComum: string | null = null, explicacao: string | null = null, final: boolean;
      if (item.k === 'palavra') {
        const w = pals.get(item.palavraId)!;
        correto = !!(resposta as { lembrou?: boolean }).lembrou; final = true; certa = w.meaningPt; explicacao = `${w.meaningPt}. ${w.examplePt}`;
      } else {
        const av = avaliar(docs.get(item.exercicioId)!, item.seedBase, resposta as RespostaAluno);
        if (!av) throw new Error('Resposta inválida para este tipo de exercício.');
        if (av.precisaIA && av.tipoReal === 'dissertativa') throw new Error('Este exercício precisa de internet.'); // lacuna semântica offline: vale a correção exata
        ({ correto, certa, erroComum, explicacao } = av);
        final = true; // errou: mostra a resposta e a questão volta no fim da fila
      }
      const dicas = Math.max(dicasVistas, tentativa - 1);
      if (correto && tentativa === 1 && dicas === 0) combo++; else if (correto !== null) combo = 0;
      const bonus = correto && item.k === 'ex' ? bonusCombo(combo) : 0;
      const xp = correto && item.k === 'ex' && !licao ? xpExercicio(dicas) + bonus : 0;
      estado.set(slot, { tentativas: tentativa, final, correto, dicas, xp, erros: correto === false ? 1 : 0 });
      run.respostas.push({ slot, resposta, dicas: dicasVistas, em: Date.now() });
      await salvarExecucao(run);
      return { correto, final, tentativa, xp, combo, bonusCombo: bonus, explicacao: final || correto ? explicacao : null, certa: final ? certa : null, erroComum };
    },
    async concluir(extra) {
      const finais = [...estado.values()].filter(s => s.final && s.correto !== null);
      const acertos = finais.filter(s => s.correto && s.tentativas <= 2).length, total = finais.length;
      const precisao = total ? acertos / total : 0;
      const concluida = run.tipo === 'vocabulario' || precisao >= LIMIAR_LICAO || total === 0;
      run.concluida = true;
      run.licaoConcluida = run.tipo === 'licao' && concluida && total > 0;
      await salvarExecucao(run);
      // como na Netflix: o que foi concluído sai dos downloads (e a próxima lição entra, se houver internet)
      const removida = run.licaoConcluida && run.ref ? await aposConcluir(run.ref) : false;
      sincronizar().catch(() => {});
      // lição: estimativa pela fórmula (sem saber quantas vezes já foi feita nem o nível); o servidor confirma ao sincronizar
      const pul = new Set(extra?.pulados ?? []);
      const economia = licao && concluida ? resumoDaLicao(etapasDaSessao(run.itens.map((_, slot) => {
        const e = estado.get(slot);
        return { erros: e?.erros ?? 0, ajudas: e?.dicas ?? 0, voltou: pul.has(slot) || e?.correto !== true || (e?.tentativas ?? 0) > 1 };
      }), STEPS_PER_LESSON), 0, 1) : null;
      const xp = [...estado.values()].reduce((s, e) => s + e.xp, 0) + (economia?.xp ?? 0);
      return { tipo: run.tipo, economia, estimado: !!economia, acertos, total, precisao, minutos: Math.max(1, Math.round((Date.now() - run.iniciadaEm) / 6e4)), xp, concluida, limiar: LIMIAR_LICAO, offline: true, removidaDosDownloads: removida };
    },
  };
  return { sessao: { execucaoId: run.clienteId, tipo: run.tipo, itens: itensPub, licao: 'licaoId' in alvo ? { id: alvo.licaoId, titulo: run.titulo } : null }, motor };
}
