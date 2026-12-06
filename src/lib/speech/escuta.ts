// Uma tentativa de fala: reconhecimento contínuo com resultados parciais e várias alternativas, detector de voz
// (fim após silêncio, sem fala em 5 s, máximo de 10 s), reinício silencioso quando o reconhecedor para sozinho e
// reconhecimento no aparelho quando o navegador oferece. As dependências (reconhecedor, nível do microfone, relógio)
// entram por parâmetro: os testes usam um reconhecedor falso.
import { speechConfig, type SensMic } from './config';
import { codigoDoErroReconhecimento, type CodigoErroFala } from './microfone';

export interface ReconhecedorLike {
  lang: string; continuous: boolean; interimResults: boolean; maxAlternatives: number; processLocally?: boolean;
  start(): void; stop(): void; abort(): void;
  onresult: ((e: { resultIndex?: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  onstart?: (() => void) | null;
  onaudiostart?: (() => void) | null;
}
type Construtor = (new () => ReconhecedorLike) & { available?: (o: { langs: string[]; processLocally: boolean }) => Promise<string> };

export type EstadoEscuta = 'iniciando' | 'ouvindo' | 'falando' | 'finalizando';
export type AvisoVolume = 'baixo' | 'alto' | null;
export type ResultadoEscuta =
  | { tipo: 'ok'; alternativas: string[]; texto: string; inicioMs: number; resultadoMs: number; local: boolean; reinicios: number }
  | { tipo: 'nada'; inicioMs: number }
  | { tipo: 'cancelado' }
  | { tipo: 'erro'; codigo: CodigoErroFala };

export interface OpcoesEscuta {
  lang: string;
  aoParcial?: (texto: string) => void;
  aoEstado?: (e: EstadoEscuta) => void;
  aoNivel?: (nivel: number, aviso: AvisoVolume) => void;
  /** Cria o reconhecedor (padrão: o do navegador). `null` = sem suporte. */
  criar?: () => ReconhecedorLike | null;
  /** Nível do microfone (RMS 0–1) ou `null` sem medidor (padrão: nenhum). */
  nivel?: () => number | null;
  sensMic?: SensMic;
  /** Tentar o reconhecimento no próprio aparelho. */
  local?: boolean;
  agora?: () => number;
}

export function construtorNavegador(): Construtor | null {
  if (typeof window === 'undefined') return null;
  const W = window as unknown as { SpeechRecognition?: Construtor; webkitSpeechRecognition?: Construtor };
  return W.SpeechRecognition ?? W.webkitSpeechRecognition ?? null;
}
export const temReconhecimentoFala = () => !!construtorNavegador();

const localDisponivel = new Map<string, boolean>();
/** O navegador reconhece este idioma no próprio aparelho? (consulta uma vez e guarda) */
export async function prepararLocal(lang: string): Promise<boolean> {
  if (localDisponivel.has(lang)) return localDisponivel.get(lang)!;
  const C = construtorNavegador();
  let ok = false;
  try { ok = !!C?.available && (await C.available({ langs: [lang], processLocally: true })) === 'available'; } catch { ok = false; }
  localDisponivel.set(lang, ok);
  return ok;
}
export const usaLocal = (lang: string) => localDisponivel.get(lang) === true;

export function escutar(op: OpcoesEscuta): { promessa: Promise<ResultadoEscuta>; parar: () => void; cancelar: () => void } {
  const T = speechConfig.tempos, V = speechConfig.vad, agora = op.agora ?? (() => Date.now());
  const criar = op.criar ?? (() => { const C = construtorNavegador(); return C ? new C() : null; });
  const limiar = V.limiarFala[op.sensMic ?? 'normal'];
  const t0 = agora();
  let local = !!op.local, reinicios = 0, inicioMs = -1, fimFala = 0;
  let anteriores: string[][] = [], atual: string[][] = [], texto = '';
  let falou = false, ultimaVoz = 0, ultimoTexto = 0, acum = 0, somaNivel = 0, nNivel = 0, quieto = 0;
  let parando = false, acabou = false;
  let intervalo: ReturnType<typeof setInterval> | null = null, espera: ReturnType<typeof setTimeout> | null = null, guarda: ReturnType<typeof setTimeout> | null = null;
  let resolver!: (r: ResultadoEscuta) => void;
  const promessa = new Promise<ResultadoEscuta>(ok => { resolver = ok; });

  let r: ReconhecedorLike | null = null;
  const fechar = (res: ResultadoEscuta) => {
    if (acabou) return;
    acabou = true;
    if (intervalo) clearInterval(intervalo);
    if (espera) clearTimeout(espera);
    if (guarda) clearTimeout(guarda);
    if (r) { r.onresult = null; r.onerror = null; r.onend = null; try { r.abort(); } catch { /* já parou */ } }
    resolver(res);
  };
  const alternativas = () => {
    const segs = [...anteriores, ...atual].filter(s => s.length);
    const n = Math.max(1, ...segs.map(s => s.length));
    const lista: string[] = [];
    for (let k = 0; k < n; k++) {
      const t = segs.map(s => s[k] ?? s[0]).join(' ').replace(/\s+/g, ' ').trim();
      if (t && !lista.includes(t)) lista.push(t);
    }
    return lista;
  };
  const concluir = () => {
    const alts = alternativas();
    if (!alts.length) return fechar({ tipo: 'nada', inicioMs: Math.max(0, inicioMs) });
    fechar({ tipo: 'ok', alternativas: alts, texto: alts[0], inicioMs: Math.max(0, inicioMs), resultadoMs: fimFala ? agora() - fimFala : 0, local, reinicios });
  };
  const finalizar = () => {
    if (parando || acabou) return;
    parando = true; fimFala = agora();
    op.aoEstado?.('finalizando');
    try { r?.stop(); } catch { /* nada */ }
    // o resultado final costuma chegar em ~200-500 ms; se não vier, usa o parcial
    espera = setTimeout(concluir, T.finalizarMs);
  };
  const marcarInicio = () => { if (inicioMs < 0) { inicioMs = agora() - t0; op.aoEstado?.('ouvindo'); } };

  const ligar = (rec: ReconhecedorLike) => {
    rec.lang = op.lang; rec.continuous = true; rec.interimResults = true; rec.maxAlternatives = speechConfig.maxAlternativas;
    if (local && 'processLocally' in rec) rec.processLocally = true;
    rec.onstart = marcarInicio; rec.onaudiostart = marcarInicio;
    rec.onresult = e => {
      atual = Array.from(e.results).map(res => Array.from(res).map(a => a.transcript.trim()).filter(Boolean));
      const t = alternativas()[0] ?? '';
      if (t !== texto) { texto = t; ultimoTexto = agora(); if (t) { if (!falou) op.aoEstado?.('falando'); falou = true; } op.aoParcial?.(t); }
    };
    rec.onerror = e => {
      const c = codigoDoErroReconhecimento(e.error);
      if (c === 'idioma' && local) { local = false; return; } // onend reinicia na nuvem
      if (c) fechar({ tipo: 'erro', codigo: c });
    };
    rec.onend = () => {
      if (acabou) return;
      if (parando) return concluir();
      // parou sozinho no meio: guarda o que ouviu e reinicia sem o aluno perceber
      if (reinicios < T.reinicios && agora() - t0 < T.maxFalaMs) {
        reinicios++;
        anteriores = [...anteriores, ...atual]; atual = [];
        try { rec.start(); return; } catch { /* instância gasta: cria outra */ }
        const novo = criar();
        if (novo) { r = novo; ligar(novo); try { novo.start(); return; } catch { /* desiste */ } }
      }
      finalizar(); concluir();
    };
  };

  r = criar();
  if (!r) { queueMicrotask(() => fechar({ tipo: 'erro', codigo: 'sem-suporte' })); return { promessa, parar: () => {}, cancelar: () => {} }; }
  ligar(r);
  op.aoEstado?.('iniciando');
  try { r.start(); } catch { queueMicrotask(() => fechar({ tipo: 'erro', codigo: 'ocupado' })); }

  let ultimoTick = agora();
  intervalo = setInterval(() => {
    const t = agora(), dt = t - ultimoTick; ultimoTick = t;
    const decorrido = t - t0;
    const nv = op.nivel?.() ?? null;
    let aviso: AvisoVolume = null;
    if (nv != null) {
      if (inicioMs < 0) marcarInicio(); // microfone pré-aquecido: o medidor já está ouvindo
      if (nv >= limiar) {
        acum += dt; ultimaVoz = t; somaNivel += nv; nNivel++;
        if (acum >= V.minFalaMs && !falou) { falou = true; op.aoEstado?.('falando'); }
      } else { acum = Math.max(0, acum - dt / 2); if (nv >= limiar * 0.4) quieto += dt; }
      if (nv >= V.alto) aviso = 'alto';
      else if ((nNivel >= 6 && somaNivel / nNivel < V.baixo) || (!falou && quieto > 1500)) aviso = 'baixo';
      op.aoNivel?.(nv, aviso);
    }
    if (parando) return;
    if (decorrido >= T.maxFalaMs) return finalizar();
    if (!falou && decorrido >= T.semFalaMs) { fimFala = t; return concluir(); }
    const ultimaAtividade = Math.max(ultimaVoz, ultimoTexto);
    if (falou && ultimaAtividade && t - ultimaAtividade >= T.silencioFimMs) finalizar();
  }, V.intervaloMs);
  guarda = setTimeout(() => { finalizar(); concluir(); }, T.maxFalaMs + T.timeoutMs);

  return { promessa, parar: () => (falou || texto ? finalizar() : fechar({ tipo: 'nada', inicioMs: Math.max(0, inicioMs) })), cancelar: () => fechar({ tipo: 'cancelado' }) };
}
