'use client';
// Microfone pré-aquecido: um MediaStream aberto e reutilizado durante a lição (começa a gravar sem reabrir o
// aparelho), com AnalyserNode para o nível de volume (RMS) do detector de voz. Solta sozinho depois de 60 s sem uso.
import { speechConfig } from './config';

export type CodigoErroFala = 'permissao' | 'sem-microfone' | 'ocupado' | 'sem-suporte' | 'sem-internet' | 'idioma' | 'desconhecido';

/** Mensagem clara em português e a ação sugerida, para cada erro. */
export const MENSAGEM_ERRO: Record<CodigoErroFala, { titulo: string; acao: string }> = {
  permissao: { titulo: 'O microfone está bloqueado.', acao: 'Toque no cadeado ao lado do endereço do site, permita o Microfone e recarregue a página. No celular: Configurações → Apps → navegador → Permissões → Microfone.' },
  'sem-microfone': { titulo: 'Não encontrei um microfone.', acao: 'Conecte um fone com microfone ou use o celular. Enquanto isso, você pode digitar a resposta.' },
  ocupado: { titulo: 'O microfone está em uso por outro app ou aba.', acao: 'Feche chamadas de vídeo e outras abas que usam o microfone e tente de novo.' },
  'sem-suporte': { titulo: 'Este navegador não reconhece fala.', acao: 'Use o Chrome ou o Edge para falar. Aqui você pode digitar a resposta ou ouvir e repetir sem nota.' },
  'sem-internet': { titulo: 'Sem internet para reconhecer a fala.', acao: 'Verifique a conexão. Você pode digitar a resposta enquanto isso.' },
  idioma: { titulo: 'O reconhecimento deste idioma não está disponível.', acao: 'Digite a resposta ou tente em outro navegador.' },
  desconhecido: { titulo: 'O microfone não respondeu.', acao: 'Tente de novo. Se continuar, teste o microfone em Configurações.' },
};

export class ErroFala extends Error {
  constructor(public codigo: CodigoErroFala) { super(MENSAGEM_ERRO[codigo].titulo); }
}

/** Traduz o erro do getUserMedia (DOMException) para um código. */
export function codigoDoErroMidia(e: unknown): CodigoErroFala {
  const nome = (e as { name?: string })?.name ?? '';
  if (nome === 'NotAllowedError' || nome === 'SecurityError' || nome === 'PermissionDeniedError') return 'permissao';
  if (nome === 'NotFoundError' || nome === 'OverconstrainedError' || nome === 'DevicesNotFoundError') return 'sem-microfone';
  if (nome === 'NotReadableError' || nome === 'TrackStartError' || nome === 'AbortError') return 'ocupado';
  if (e instanceof ErroFala) return e.codigo;
  return 'desconhecido';
}
/** Traduz o erro do SpeechRecognition (campo `error`) para um código; `null` = não é erro de verdade. */
export function codigoDoErroReconhecimento(erro: string): CodigoErroFala | null {
  switch (erro) {
    case 'not-allowed': case 'service-not-allowed': return 'permissao';
    case 'audio-capture': return 'sem-microfone';
    case 'network': return 'sem-internet';
    case 'language-not-supported': return 'idioma';
    case 'no-speech': case 'aborted': return null;
    default: return 'desconhecido';
  }
}

export const temMidia = () => typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;

/** Permissão do microfone sem pedir (`prompt` = ainda não perguntou). */
export async function estadoPermissao(): Promise<'granted' | 'denied' | 'prompt' | 'desconhecido'> {
  try {
    const p = await navigator.permissions?.query({ name: 'microphone' as PermissionName });
    return (p?.state as 'granted' | 'denied' | 'prompt') ?? 'desconhecido';
  } catch { return 'desconhecido'; }
}

const CHAVE_MIC = 'estudaai.fala.microfone';
export const microfoneEscolhido = () => { try { return localStorage.getItem(CHAVE_MIC) || undefined; } catch { return undefined; } };
export const escolherMicrofone = (id: string | null) => { try { if (id) localStorage.setItem(CHAVE_MIC, id); else localStorage.removeItem(CHAVE_MIC); } catch { /* sem armazenamento */ } liberarMicrofone(); };
export async function listarMicrofones(): Promise<{ id: string; nome: string }[]> {
  try { return (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'audioinput').map((d, i) => ({ id: d.deviceId, nome: d.label || `Microfone ${i + 1}` })); }
  catch { return []; }
}

let stream: MediaStream | null = null, ctx: AudioContext | null = null, analyser: AnalyserNode | null = null, buf: Float32Array<ArrayBuffer> | null = null;
let abrindo: Promise<MediaStream> | null = null, timer: ReturnType<typeof setTimeout> | null = null;

function agendarSoltura() {
  if (timer) clearTimeout(timer);
  timer = setTimeout(liberarMicrofone, speechConfig.tempos.inatividadeMs);
}

/** Abre (ou reutiliza) o microfone com cancelamento de eco, redução de ruído e ganho automático. */
export function abrirMicrofone(): Promise<MediaStream> {
  agendarSoltura();
  if (stream && stream.getAudioTracks().some(t => t.readyState === 'live')) return Promise.resolve(stream);
  if (abrindo) return abrindo;
  if (!temMidia()) return Promise.reject(new ErroFala('sem-suporte'));
  const deviceId = microfoneEscolhido();
  const audio: MediaTrackConstraints = { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1, ...(deviceId ? { deviceId: { ideal: deviceId } } : {}) };
  abrindo = navigator.mediaDevices.getUserMedia({ audio })
    .then(s => {
      stream = s;
      try {
        const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        ctx = new AC();
        analyser = ctx.createAnalyser(); analyser.fftSize = 1024;
        ctx.createMediaStreamSource(s).connect(analyser);
        buf = new Float32Array(new ArrayBuffer(analyser.fftSize * 4));
      } catch { ctx = null; analyser = null; }
      s.getAudioTracks().forEach(t => t.addEventListener('ended', () => { if (stream === s) liberarMicrofone(); }));
      return s;
    })
    .catch(e => { throw new ErroFala(codigoDoErroMidia(e)); })
    .finally(() => { abrindo = null; });
  return abrindo;
}

/** Nível de volume agora (RMS de 0 a 1); `null` se não há medidor. */
export function nivelMicrofone(): number | null {
  if (!analyser || !buf) return null;
  if (ctx?.state === 'suspended') ctx.resume().catch(() => {});
  analyser.getFloatTimeDomainData(buf);
  let s = 0;
  for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
  return Math.sqrt(s / buf.length);
}

export const microfoneAberto = () => !!stream;

/** Fecha o microfone (sair da lição ou inatividade). */
export function liberarMicrofone() {
  if (timer) { clearTimeout(timer); timer = null; }
  stream?.getTracks().forEach(t => t.stop());
  ctx?.close().catch(() => {});
  stream = null; ctx = null; analyser = null; buf = null;
}
