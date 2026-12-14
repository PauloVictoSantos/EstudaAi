'use client';
// Correção instantânea com internet: o aparelho corrige com o mesmo `avaliar` do servidor (o gabarito vem com a
// sessão) e mostra o resultado na hora. O servidor recebe a resposta em segundo plano, em ordem, e devolve o XP,
// o combo e as conquistas, que aparecem quando chegam. Dissertativa (IA) continua esperando o servidor.
import { avaliar, exercicioPublico, seedDaRodada, type ExercicioPublico, type RespostaAluno } from './publico';
import type { ExercicioDoc } from './db';
import type { CorrecaoLocal, MotorSessao } from '@/lib/offline-trilha';
import { etapasDaSessao, nivelPorXp, resumoDaLicao } from '@/lib/gamificacao/economia';
import { LIMIAR_LICAO } from '@/lib/gamificacao/regras';
import { STEPS_PER_LESSON } from './coroas';

export interface CorrecaoLocalDados { sementes: number[]; exercicios: ExercicioDoc[] }
type Correcao = CorrecaoLocal & { feedbackIA?: Record<string, unknown>; novidades?: unknown; pendente?: boolean };

/** Contexto da economia que o servidor manda ao abrir uma lição: para a prévia do fim de lição sair na hora. */
export interface EconomiaSessao { vezesAntes: number; xpTotal: number; nivelInicio: number }
export interface SessaoOnline { execucaoId: string; tipo: string; itens: ExercicioPublico[]; correcaoLocal?: CorrecaoLocalDados; economia?: EconomiaSessao | null }

async function post<T>(url: string, body: unknown, o: { keepalive?: boolean } = {}): Promise<T> {
  // keepalive: o pedido termina mesmo se a pessoa sair da página logo depois (conclusão da lição)
  const res = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), keepalive: o.keepalive });
  if (res.status === 401) { location.href = '/login'; throw new Error('UNAUTHORIZED'); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.message || data.error || `HTTP ${res.status}`), { code: data.error, status: res.status });
  return data as T;
}
const esperar = (ms: number) => new Promise(r => setTimeout(r, ms));
/** Repete pedidos que falharam por rede ou servidor (5xx/429): 3 tentativas, 1 s e 3 s de espera. Erro do pedido (4xx) não repete. */
async function comRepeticao<T>(fazer: () => Promise<T>, pausa = esperar): Promise<T> {
  for (let i = 0; ; i++) {
    try { return await fazer(); }
    catch (e) {
      const err = e as Error & { status?: number };
      if (err.status && err.status < 500 && err.status !== 429) throw err;
      if (i >= 2) throw err;
      await pausa(1000 * 3 ** i);
    }
  }
}

export function criarMotorOnline(s: SessaoOnline, ev: { aoConfirmar: (slot: number, rodada: number, r: Correcao) => void; aoFalhar: (msg: string) => void },
  o: { esperar?: (ms: number) => Promise<unknown> } = {}): MotorSessao {
  const docs = new Map((s.correcaoLocal?.exercicios ?? []).map(e => [e._id, e]));
  const sementes = s.correcaoLocal?.sementes ?? [];
  let combo = 0;
  const inicio = Date.now();
  // por questão: erros (todas as rodadas), dicas na 1ª resposta e se acertou de primeira (para a prévia da economia)
  const placar = new Map<number, { erros: number; ajudas: number; primeira: boolean | null; avaliada: boolean }>();
  const anotar = (slot: number, rodada: number, dicas: number, correto: boolean | null, pulo: boolean) => {
    const p = placar.get(slot) ?? { erros: 0, ajudas: 0, primeira: null, avaliada: false };
    if (correto === false && !pulo) p.erros++;
    if (rodada === 1 && p.primeira === null) { p.primeira = correto === true; p.ajudas = dicas; p.avaliada = !pulo && correto !== null; }
    placar.set(slot, p);
  };
  // salva em ordem: o servidor conta tentativas e combo na sequência das respostas
  let cadeia: Promise<unknown> = Promise.resolve();
  // respostas que não chegaram ao servidor (sem internet): reenviadas antes de concluir, senão a lição
  // não conta como completa no servidor e a pessoa teria de refazê-la
  type Envio = { slot: number; resposta: unknown; dicas: number; rodada: number; tempoMs?: number };
  const naoSalvas: Envio[] = [];
  const enviar = ({ slot, resposta, dicas, rodada, tempoMs }: Envio) =>
    comRepeticao(() => post<Correcao>('/api/trilha/responder', { execucaoId: s.execucaoId, slot, resposta, dicas, rodada, ...(tempoMs != null ? { tempoMs } : {}) }), o.esperar);
  const salvar = (slot: number, resposta: unknown, dicas: number, rodada: number, tempoMs?: number) => {
    const envio: Envio = { slot, resposta, dicas, rodada, tempoMs };
    const p = cadeia.then(() => enviar(envio));
    cadeia = p.catch(e => { if (!(e as { status?: number }).status || (e as { status: number }).status >= 500) naoSalvas.push(envio); });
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
    async responder(slot, resposta, dicas, rodada = 1, extra = {}) {
      const item = s.itens.find(i => i.slot === slot);
      const doc = item && docs.get(item.id);
      const av = doc ? avaliar(doc, seedDaRodada(sementes[slot], rodada), resposta as RespostaAluno) : null;
      const local: Correcao | null = item?.tipo === 'cartao' && item.palavra
        ? { correto: !!(resposta as { lembrou?: boolean }).lembrou, final: true, tentativa: 1, xp: 0, combo, bonusCombo: 0, explicacao: `${item.palavra.meaningPt}. ${item.palavra.examplePt}`, certa: item.palavra.meaningPt, erroComum: null }
        : av && !av.precisaIA
          ? { correto: av.correto, final: true, tentativa: 1, xp: 0, combo, bonusCombo: 0, explicacao: av.explicacao, certa: av.certa, erroComum: av.correto ? null : av.erroComum }
          : null;

      const pulo = !!resposta && typeof resposta === 'object' && 'pular' in resposta;
      if (!local) { // IA ou sem gabarito: espera o servidor
        const r = await (salvar(slot, resposta, dicas, rodada, extra.tempoMs) as Promise<Correcao>);
        anotar(slot, rodada, dicas, r.correto, pulo);
        return r;
      }
      anotar(slot, rodada, dicas, local.correto, pulo);

      // combo como no servidor: acertos seguidos de primeira, sem dica (repetição não conta)
      if (rodada === 1) { if (local.correto && dicas === 0) combo++; else if (local.correto !== null) combo = 0; }
      local.combo = combo; local.pendente = true;
      salvar(slot, resposta, dicas, rodada, extra.tempoMs)
        .then(r => { combo = r.combo; ev.aoConfirmar(slot, rodada, { ...r, pendente: false }); })
        .catch(e => ev.aoFalhar(`Sua resposta não foi salva (${(e as Error).message}). Verifique a internet; o resto da sessão continua.`));
      return local;
    },
    /** Fim de lição na hora, com a mesma fórmula do servidor (economia.ts); o resultado do servidor substitui depois. */
    previa(extra) {
      if (s.tipo !== 'licao' || !s.economia) return null;
      const pul = new Set(extra?.pulados ?? []);
      const questoes = s.itens.map(i => {
        const p = placar.get(i.slot);
        return { erros: p?.erros ?? 0, ajudas: p?.ajudas ?? 0, voltou: pul.has(i.slot) || p?.primeira !== true };
      });
      const antes = nivelPorXp(s.economia.xpTotal);
      const avaliadas = [...placar.values()].filter(p => p.avaliada), acertos = avaliadas.filter(p => p.primeira).length, total = avaliadas.length;
      const precisao = total ? acertos / total : 0;
      const concluida = precisao >= LIMIAR_LICAO || total === 0;
      // XP e diamantes só para lição concluída (degrau do nível em que a lição começou)
      const economia = concluida ? resumoDaLicao(etapasDaSessao(questoes, STEPS_PER_LESSON), s.economia.vezesAntes, s.economia.nivelInicio) : null;
      return {
        tipo: 'licao', previa: true, acertos, total, precisao, minutos: Math.max(1, Math.round((Date.now() - inicio) / 6e4)), xp: economia?.xp ?? 0,
        concluida, limiar: LIMIAR_LICAO, economia,
        nivel: { antes, depois: nivelPorXp(s.economia.xpTotal + (economia?.xp ?? 0)) },
      };
    },
    async concluir(extra) {
      await cadeia; // espera as respostas que ainda estão sendo salvas
      while (naoSalvas.length) {
        const r = naoSalvas[0];
        // 4xx aqui = o servidor já tinha a resposta (só a confirmação se perdeu): segue
        await enviar(r).catch(e => { const st = (e as { status?: number }).status; if (!st || st >= 500) throw e; });
        naoSalvas.shift();
      }
      return comRepeticao(() => post('/api/trilha/concluir', { execucaoId: s.execucaoId, pulados: extra?.pulados ?? [] }, { keepalive: true }), o.esperar);
    },
  };
}
