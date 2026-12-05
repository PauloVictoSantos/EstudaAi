'use client';
// Correção instantânea com internet: o aparelho corrige com o mesmo `avaliar` do servidor (o gabarito vem com a
// sessão) e mostra o resultado na hora. O servidor recebe a resposta em segundo plano, em ordem, e devolve o XP,
// o combo e as conquistas, que aparecem quando chegam. Dissertativa (IA) continua esperando o servidor.
import { avaliar, exercicioPublico, seedDaRodada, type ExercicioPublico, type RespostaAluno } from './publico';
import type { ExercicioDoc } from './db';
import type { CorrecaoLocal, MotorSessao } from '@/lib/offline-trilha';

export interface CorrecaoLocalDados { sementes: number[]; exercicios: ExercicioDoc[] }
type Correcao = CorrecaoLocal & { feedbackIA?: Record<string, unknown>; novidades?: unknown; pendente?: boolean };

export interface SessaoOnline { execucaoId: string; tipo: string; itens: ExercicioPublico[]; correcaoLocal?: CorrecaoLocalDados }

async function post<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  if (res.status === 401) { location.href = '/login'; throw new Error('UNAUTHORIZED'); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.message || data.error || `HTTP ${res.status}`), { code: data.error, status: res.status });
  return data as T;
}
const esperar = (ms: number) => new Promise(r => setTimeout(r, ms));

export function criarMotorOnline(s: SessaoOnline, ev: { aoConfirmar: (slot: number, rodada: number, r: Correcao) => void; aoFalhar: (msg: string) => void }): MotorSessao {
  const docs = new Map((s.correcaoLocal?.exercicios ?? []).map(e => [e._id, e]));
  const sementes = s.correcaoLocal?.sementes ?? [];
  let combo = 0;
  // salva em ordem: o servidor conta tentativas e combo na sequência das respostas
  let cadeia: Promise<unknown> = Promise.resolve();
  const salvar = (slot: number, resposta: unknown, dicas: number, rodada: number) => {
    const p = cadeia.then(async () => {
      for (let i = 0; ; i++) {
        try { return await post<Correcao>('/api/trilha/responder', { execucaoId: s.execucaoId, slot, resposta, dicas, rodada }); }
        catch (e) {
          const err = e as Error & { status?: number };
          if (err.status && err.status < 500 && err.status !== 429) throw err; // erro do pedido: não adianta repetir
          if (i >= 2) throw err;
          await esperar(1000 * 3 ** i);
        }
      }
    });
    cadeia = p.catch(() => {});
    return p;
  };

  return {
    offline: false,
    itemDaRodada(slot, rodada) {
      const base = s.itens.find(i => i.slot === slot);
      const doc = base && docs.get(base.id);
      if (!base || !doc || rodada <= 1 || doc.tipo !== 'gerado') return base ?? null;
      return exercicioPublico(doc, slot, seedDaRodada(sementes[slot], rodada)); // gerado: números novos
    },
    async responder(slot, resposta, dicas, rodada = 1) {
      const item = s.itens.find(i => i.slot === slot);
      const doc = item && docs.get(item.id);
      const av = doc ? avaliar(doc, seedDaRodada(sementes[slot], rodada), resposta as RespostaAluno) : null;
      const local: Correcao | null = item?.tipo === 'cartao' && item.palavra
        ? { correto: !!(resposta as { lembrou?: boolean }).lembrou, final: true, tentativa: 1, xp: 0, combo, bonusCombo: 0, explicacao: `${item.palavra.meaningPt}. ${item.palavra.examplePt}`, certa: item.palavra.meaningPt, erroComum: null }
        : av && !av.precisaIA
          ? { correto: av.correto, final: true, tentativa: 1, xp: 0, combo, bonusCombo: 0, explicacao: av.explicacao, certa: av.certa, erroComum: av.correto ? null : av.erroComum }
          : null;

      if (!local) return salvar(slot, resposta, dicas, rodada) as Promise<Correcao>; // IA ou sem gabarito: espera o servidor

      // combo como no servidor: acertos seguidos de primeira, sem dica (repetição não conta)
      if (rodada === 1) { if (local.correto && dicas === 0) combo++; else if (local.correto !== null) combo = 0; }
      local.combo = combo; local.pendente = true;
      salvar(slot, resposta, dicas, rodada)
        .then(r => { combo = r.combo; ev.aoConfirmar(slot, rodada, { ...r, pendente: false }); })
        .catch(e => ev.aoFalhar(`Sua resposta não foi salva (${(e as Error).message}). Verifique a internet; o resto da sessão continua.`));
      return local;
    },
    async concluir() {
      await cadeia; // espera as respostas que ainda estão sendo salvas
      return post('/api/trilha/concluir', { execucaoId: s.execucaoId });
    },
  };
}
