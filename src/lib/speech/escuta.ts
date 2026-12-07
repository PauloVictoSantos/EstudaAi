// Uma tentativa de fala: reconhecimento com resultados parciais e várias alternativas, fim após silêncio,
// sem fala em 5 s, máximo de 10 s, reinício silencioso com instância NOVA e fallback no aparelho → nuvem.
// Correções: (1) o fallback local→nuvem agora desliga `processLocally` de verdade; (2) "ouvindo" e `inicioMs`
// vêm do RECONHECEDOR, não do medidor de volume; (3) detecta reconhecedor "surdo" (volume com fala, mas o
// reconhecedor não ouviu) e devolve `surdo` para o chamador se recuperar; (4) modo exclusivo (sem medidor)
// para o Android; (5) remove texto repetido do modo contínuo.
import { speechConfig, type SensMic } from './config';
import { codigoDoErroReconhecimento, type CodigoErroFala } from './microfone';

type Evento = (() => void) | null;
export interface ReconhecedorLike {
  lang: string; continuous: boolean; interimResults: boolean; maxAlternatives: number; processLocally?: boolean;
  start(): void; stop(): void; abort(): void;
  onresult: ((e: { resultIndex?: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  onstart?: Evento; onaudiostart?: Evento; onsoundstart?: Evento; onspeechstart?: Evento; onspeechend?: Evento;
}
type Construtor = (new () => ReconhecedorLike) & { available?: (o: { langs: string[]; processLocally: boolean }) => Promise<string> };

export type EstadoEscuta = 'iniciando' | 'ouvindo' | 'falando' | 'finalizando';
export type AvisoVolume = 'baixo' | 'alto' | null;
export type ResultadoEscuta =
  | { tipo: 'ok'; alternativas: string[]; texto: string; inicioMs: number; resultadoMs: number; local: boolean; reinicios: number }
  | { tipo: 'nada'; inicioMs: number }
  | { tipo: 'surdo' }
  | { tipo: 'cancelado' }
  | { tipo: 'erro'; codigo: CodigoErroFala };

export interface OpcoesEscuta {
  lang: string;
  aoParcial?: (texto: string) => void;
  aoEstado?: (e: EstadoEscuta) => void;
  aoNivel?: (nivel: number, aviso: AvisoVolume) => void;
  /** Para depuração: recebe cada evento com o tempo em ms. */
  aoDebug?: (linha: string) => void;
  criar?: () => ReconhecedorLike | null;
  /** Nível do microfone (RMS 0–1). Sem ele (modo exclusivo) só o reconhecedor decide. */
  nivel?: () => number | null;
  sensMic?: SensMic;
  /** Tentar o reconhecimento no próprio aparelho. */
  local?: boolean;
  /** `false` é mais estável no Android; o reinício silencioso cobre frases longas. */
  continuo?: boolean;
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
/** O local disse "disponível" mas não ouviu: passa a usar só a nuvem neste idioma. */
export const desativarLocal = (lang: string) => { localDisponivel.set(lang, false); };

// Modo exclusivo: solta o getUserMedia/AudioContext antes do reconhecimento (sem medidor de volume).
// Padrão ligado no Android; liga sozinho (e fica salvo) quando o reconhecedor fica surdo.
const CHAVE_EXCL = 'estudaai.fala.exclusivo';
export const ehAndroid = () => typeof navigator !== 'undefined' && /android/i.test(navigator.userAgent);
export function modoExclusivo(): boolean {
  try { const v = localStorage.getItem(CHAVE_EXCL); if (v === '1') return true; if (v === '0') return false; } catch { /* sem armazenamento */ }
  return ehAndroid();
}
export function marcarExclusivo(v = true) { try { localStorage.setItem(CHAVE_EXCL, v ? '1' : '0'); } catch { /* sem armazenamento */ } }

/** "a b a b" (repetição do modo contínuo no Android) vira "a b". */
function semRepeticao(t: string): string {
  const p = t.split(' ');
  if (p.length >= 2 && p.length % 2 === 0) {
    const m = p.length / 2, a = p.slice(0, m).join(' '), b = p.slice(m).join(' ');
    if (a.toLowerCase() === b.toLowerCase()) return a;
  }
  return t;
}

function soltar(rec: ReconhecedorLike | null) {
  if (!rec) return;
  rec.onresult = null; rec.onerror = null; rec.onend = null;
  rec.onstart = null; rec.onaudiostart = null; rec.onsoundstart = null; rec.onspeechstart = null; rec.onspeechend = null;
  try { rec.abort(); } catch { /* já parou */ }
}

export function escutar(op: OpcoesEscuta): { promessa: Promise<ResultadoEscuta>; parar: () => void; cancelar: () => void } {
  const T = speechConfig.tempos, V = speechConfig.vad, agora = op.agora ?? (() => Date.now());
  const criar = op.criar ?? (() => { const C = construtorNavegador(); return C ? new C() : null; });
  const continuo = op.continuo ?? true;
  const limiar = V.limiarFala[op.sensMic ?? 'normal'];
  const t0 = agora();
  const dbg = (e: string, d?: string) => op.aoDebug?.(`${agora() - t0}ms ${e}${d ? ' ' + d : ''}`);

  let local = !!op.local, reinicios = 0, tentouNuvem = false, trocarParaNuvem = false, inicioMs = -1, fimFala = 0;
  let anteriores: string[][] = [], atual: string[][] = [], texto = '';
  let falou = false, ouviu = false, ultimaVoz = 0, ultimoTexto = 0, acum = 0, vozMs = 0, somaNivel = 0, nNivel = 0, quieto = 0;
  let parando = false, acabou = false;
  let intervalo: ReturnType<typeof setInterval> | null = null, espera: ReturnType<typeof setTimeout> | null = null, guarda: ReturnType<typeof setTimeout> | null = null;
  let resolver!: (r: ResultadoEscuta) => void;
  const promessa = new Promise<ResultadoEscuta>(ok => { resolver = ok; });
  let r: ReconhecedorLike | null = null;

  const fechar = (res: ResultadoEscuta) => {
    if (acabou) return;
    acabou = true;
    dbg('fim', res.tipo);
    if (intervalo) clearInterval(intervalo);
    if (espera) clearTimeout(espera);
    if (guarda) clearTimeout(guarda);
    soltar(r);
    resolver(res);
  };
  const alternativas = () => {
    const segs = [...anteriores, ...atual].filter(s => s.length);
    const n = Math.max(1, ...segs.map(s => s.length));
    const lista: string[] = [];
    for (let k = 0; k < n; k++) {
      const t = semRepeticao(segs.map(s => s[k] ?? s[0]).join(' ').replace(/\s+/g, ' ').trim());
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
    parando = true; if (!fimFala) fimFala = agora();
    op.aoEstado?.('finalizando');
    try { r?.stop(); } catch { /* nada */ }
    espera = setTimeout(concluir, T.finalizarMs); // o final costuma chegar em ~200-500 ms; senão usa o parcial
  };
  // "ouvindo" e inicioMs vêm do RECONHECEDOR (antes vinham do medidor, que escondia o problema)
  const marcarInicio = (por: string) => { dbg(por); if (inicioMs < 0) { inicioMs = agora() - t0; op.aoEstado?.('ouvindo'); } };

  const ligar = (rec: ReconhecedorLike) => {
    rec.lang = op.lang; rec.continuous = continuo; rec.interimResults = true; rec.maxAlternatives = speechConfig.maxAlternativas;
    // define SEMPRE (true ou false): antes o fallback para a nuvem deixava `true` na instância
    if ('processLocally' in rec) rec.processLocally = local;
    dbg('config', `lang=${op.lang} local=${local} continuo=${continuo}`);
    rec.onstart = () => marcarInicio('start');
    rec.onaudiostart = () => marcarInicio('audiostart');
    rec.onsoundstart = () => { dbg('soundstart'); ouviu = true; };
    rec.onspeechstart = () => { dbg('speechstart'); ouviu = true; if (!falou) { falou = true; op.aoEstado?.('falando'); } };
    rec.onspeechend = () => { dbg('speechend'); if (!continuo && !fimFala) fimFala = agora(); };
    rec.onresult = e => {
      ouviu = true;
      atual = Array.from(e.results).map(res => Array.from(res).map(a => a.transcript.trim()).filter(Boolean));
      const t = alternativas()[0] ?? '';
      dbg('result', t);
      if (t !== texto) { texto = t; ultimoTexto = agora(); if (t) { if (!falou) op.aoEstado?.('falando'); falou = true; } op.aoParcial?.(t); }
    };
    rec.onerror = e => {
      dbg('error', e.error);
      const c = codigoDoErroReconhecimento(e.error);
      if (c === 'idioma' && local) { local = false; tentouNuvem = true; trocarParaNuvem = true; return; } // o onend reinicia na nuvem
      if (c) fechar({ tipo: 'erro', codigo: c });
    };
    rec.onend = () => {
      dbg('end');
      if (acabou) return;
      if (parando) return concluir();
      if (trocarParaNuvem) { trocarParaNuvem = false; if (reiniciar()) return; }
      // no aparelho terminou sem ouvir nada: tenta de novo na nuvem (uma vez)
      if (local && !tentouNuvem && !texto && !ouviu) { local = false; tentouNuvem = true; if (reiniciar()) return; }
      // sem modo contínuo e já com texto: acabou
      if (!continuo && texto) { parando = true; if (!fimFala) fimFala = agora(); op.aoEstado?.('finalizando'); return concluir(); }
      // parou sozinho no meio: guarda o que ouviu e reinicia sem o aluno perceber
      if (reinicios < T.reinicios && agora() - t0 < T.maxFalaMs) { reinicios++; if (reiniciar()) return; }
      finalizar(); concluir();
    };
  };
  // sempre uma instância NOVA (reaproveitar a antiga falha no Android)
  function reiniciar(): boolean {
    anteriores = [...anteriores, ...atual]; atual = [];
    soltar(r);
    const novo = criar();
    if (!novo) return false;
    r = novo; ligar(novo);
    try { novo.start(); dbg('restart', `local=${local}`); return true; } catch { return false; }
  }

  r = criar();
  if (!r) { queueMicrotask(() => fechar({ tipo: 'erro', codigo: 'sem-suporte' })); return { promessa, parar: () => {}, cancelar: () => {} }; }
  ligar(r);
  op.aoEstado?.('iniciando');
  try { r.start(); dbg('start'); } catch { queueMicrotask(() => fechar({ tipo: 'erro', codigo: 'ocupado' })); }

  let ultimoTick = agora();
  intervalo = setInterval(() => {
    const t = agora(), dt = t - ultimoTick; ultimoTick = t;
    const decorrido = t - t0;
    const nv = op.nivel?.() ?? null;
    let aviso: AvisoVolume = null;
    if (nv != null) {
      if (nv >= limiar) {
        acum += dt; vozMs += dt; ultimaVoz = t; somaNivel += nv; nNivel++;
        if (acum >= V.minFalaMs && !falou) { falou = true; op.aoEstado?.('falando'); }
      } else { acum = Math.max(0, acum - dt / 2); if (nv >= limiar * 0.4) quieto += dt; }
      if (nv >= V.alto) aviso = 'alto';
      else if ((nNivel >= 6 && somaNivel / nNivel < V.baixo) || (!falou && quieto > 1500)) aviso = 'baixo';
      op.aoNivel?.(nv, aviso);
    }
    if (parando) return;
    // reconhecedor surdo: o volume mostra fala, mas ele não ouviu nada (sound/speech/result)
    if (nv != null && !ouviu && vozMs >= T.vozParaSurdoMs && decorrido >= T.surdoMs) return fechar({ tipo: 'surdo' });
    if (decorrido >= T.maxFalaMs) return finalizar();
    if (!falou && decorrido >= T.semFalaMs) { fimFala = t; return concluir(); }
    const ultimaAtividade = Math.max(ultimaVoz, ultimoTexto);
    if (falou && ultimaAtividade && t - ultimaAtividade >= T.silencioFimMs) finalizar();
  }, V.intervaloMs);
  guarda = setTimeout(() => { finalizar(); concluir(); }, T.maxFalaMs + T.timeoutMs);

  return { promessa, parar: () => (falou || texto ? finalizar() : fechar({ tipo: 'nada', inicioMs: Math.max(0, inicioMs) })), cancelar: () => fechar({ tipo: 'cancelado' }) };
}