'use client';
// Modo offline da trilha (seção 6.8): pacote de lições no IndexedDB, correção local (o mesmo código do servidor)
// e fila de sessões para sincronizar quando a internet voltar.
import { avaliar, exercicioPublico, palavraPublica, type ExercicioPublico, type RespostaAluno } from '@/lib/trilha/publico';
import { bonusCombo, LIMIAR_LICAO, XP, xpExercicio } from '@/lib/gamificacao/regras';
import type { ExercicioDoc, PalavraDoc } from '@/lib/trilha/db';

export interface LicaoOffline {
  licao: { id: string; moduloId: string; materia: 'mat' | 'por' | 'prog' | 'ing'; ano: number; posicao: number; titulo: string; objetivos: string[]; porQueImporta: string; explicacao: string; exemplo: string; resumo: string[]; minutos: number; fonte: string | null; licenca: string | null };
  exercicios: ExercicioDoc[];
}
export interface PacoteOffline { versao: number; dia: string; licoes: LicaoOffline[]; palavras: { novas: PalavraDoc[]; revisar: PalavraDoc[] }; baixadoEm?: number }
type ItemRun = { k: 'ex'; exercicioId: string; seedBase: number } | { k: 'palavra'; palavraId: string; nova: boolean };
export interface ExecucaoLocal {
  clienteId: string; tipo: 'licao' | 'vocabulario'; ref: string | null; iniciadaEm: number; itens: ItemRun[];
  respostas: { slot: number; resposta: unknown; dicas: number; em: number }[]; concluida: boolean; titulo: string;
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

// ---------- baixar e sincronizar ----------
export async function baixarPacote(): Promise<PacoteOffline> {
  const r = await fetch('/api/offline/trilha', { cache: 'no-store' });
  if (!r.ok) throw new Error(r.status === 401 ? 'Entre na sua conta para baixar.' : 'Não consegui baixar o pacote. Verifique a internet.');
  const p = await r.json() as PacoteOffline;
  await salvarPacote(p);
  return p;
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
      const r = await fetch('/api/offline/trilha', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ execucoes: prontas.map(({ titulo: _t, ...e }) => e) }) });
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
  responder: (slot: number, resposta: unknown, dicas: number) => Promise<CorrecaoLocal>;
  concluir: () => Promise<Record<string, unknown> & { xp: number; acertos: number; total: number; precisao: number; minutos: number; tipo: string }>;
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

  const estado = new Map<number, { tentativas: number; final: boolean; correto: boolean | null; dicas: number; xp: number }>();
  let combo = 0;
  const motor: MotorSessao = {
    offline: true,
    async responder(slot, resposta, dicasVistas) {
      const item = run.itens[slot], st = estado.get(slot) ?? { tentativas: 0, final: false, correto: null, dicas: 0, xp: 0 };
      if (st.final) throw new Error('Você já respondeu esta questão.');
      const tentativa = st.tentativas + 1;
      let correto: boolean | null, certa: string | null = null, erroComum: string | null = null, explicacao: string | null = null, final: boolean;
      if (item.k === 'palavra') {
        const w = pals.get(item.palavraId)!;
        correto = !!(resposta as { lembrou?: boolean }).lembrou; final = true; certa = w.meaningPt; explicacao = `${w.meaningPt}. ${w.examplePt}`;
      } else {
        const av = avaliar(docs.get(item.exercicioId)!, item.seedBase, resposta as RespostaAluno);
        if (!av) throw new Error('Resposta inválida para este tipo de exercício.');
        if (av.precisaIA) throw new Error('Este exercício precisa de internet.');
        ({ correto, certa, erroComum, explicacao } = av);
        final = correto !== false || tentativa >= 3;
      }
      const dicas = Math.max(dicasVistas, tentativa - 1);
      if (correto && tentativa === 1 && dicas === 0) combo++; else if (correto !== null) combo = 0;
      const bonus = correto && item.k === 'ex' ? bonusCombo(combo) : 0;
      const xp = correto && item.k === 'ex' ? xpExercicio(dicas) + bonus : 0;
      estado.set(slot, { tentativas: tentativa, final, correto, dicas, xp });
      run.respostas.push({ slot, resposta, dicas: dicasVistas, em: Date.now() });
      await salvarExecucao(run);
      return { correto, final, tentativa, xp, combo, bonusCombo: bonus, explicacao: final || correto ? explicacao : null, certa: final ? certa : null, erroComum };
    },
    async concluir() {
      const finais = [...estado.values()].filter(s => s.final && s.correto !== null);
      const acertos = finais.filter(s => s.correto && s.tentativas <= 2).length, total = finais.length;
      const precisao = total ? acertos / total : 0;
      const concluida = run.tipo === 'vocabulario' || precisao >= LIMIAR_LICAO || total === 0;
      run.concluida = true;
      await salvarExecucao(run);
      sincronizar().catch(() => {});
      const xp = [...estado.values()].reduce((s, e) => s + e.xp, 0) + (run.tipo === 'licao' && concluida ? XP.licao : 0);
      return { tipo: run.tipo, acertos, total, precisao, minutos: Math.max(1, Math.round((Date.now() - run.iniciadaEm) / 6e4)), xp, concluida, limiar: LIMIAR_LICAO, offline: true };
    },
  };
  return { sessao: { execucaoId: run.clienteId, tipo: run.tipo, itens: itensPub, licao: 'licaoId' in alvo ? { id: alvo.licaoId, titulo: run.titulo } : null }, motor };
}
