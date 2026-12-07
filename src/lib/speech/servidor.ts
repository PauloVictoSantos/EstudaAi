'use client';
// Reconhecimento por servidor: grava o áudio (PCM, 16 kHz, WAV), detecta o fim da fala por silêncio e envia para
// /api/fala/transcrever. Não usa o SpeechRecognition do navegador, então funciona onde ele falha (Android/APK,
// Firefox, iOS). Devolve o mesmo formato do `escutar`, então entra direto no fluxo do Falar.
import { speechConfig, type SensMic } from './config';
import { codigoDoErroMidia } from './microfone';
import type { AvisoVolume, EstadoEscuta, ResultadoEscuta } from './escuta';

const CHAVE = 'estudaai.fala.servidor';
export const modoServidor = () => { try { return localStorage.getItem(CHAVE) === '1'; } catch { return false; } };
export const marcarServidor = (v = true) => { try { localStorage.setItem(CHAVE, v ? '1' : '0'); } catch { /* sem armazenamento */ } };

type ACtor = typeof AudioContext;
const contextoDeAudio = (): ACtor | undefined =>
  typeof window === 'undefined' ? undefined : (window.AudioContext ?? (window as unknown as { webkitAudioContext?: ACtor }).webkitAudioContext);
export const temGravador = () => typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && !!contextoDeAudio();

const ALVO = 16000;

/** Reduz a taxa de amostragem fazendo a média de cada janela (suficiente para voz). */
function baixar(amostras: Float32Array, de: number): Float32Array {
  if (de <= ALVO) return amostras;
  const razao = de / ALVO, n = Math.floor(amostras.length / razao), saida = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const ini = Math.floor(i * razao), fim = Math.min(amostras.length, Math.floor((i + 1) * razao));
    let s = 0;
    for (let j = ini; j < fim; j++) s += amostras[j];
    saida[i] = s / Math.max(1, fim - ini);
  }
  return saida;
}

/** Codifica PCM mono de 16 bits em WAV (formato aceito pelo Gemini e por qualquer navegador). */
function emWav(amostras: Float32Array, taxa: number): Blob {
  const buf = new ArrayBuffer(44 + amostras.length * 2), v = new DataView(buf);
  const txt = (o: number, s: string) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  txt(0, 'RIFF'); v.setUint32(4, 36 + amostras.length * 2, true); txt(8, 'WAVE'); txt(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, taxa, true); v.setUint32(28, taxa * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  txt(36, 'data'); v.setUint32(40, amostras.length * 2, true);
  for (let i = 0; i < amostras.length; i++) { const x = Math.max(-1, Math.min(1, amostras[i])); v.setInt16(44 + i * 2, x < 0 ? x * 0x8000 : x * 0x7fff, true); }
  return new Blob([buf], { type: 'audio/wav' });
}

export interface OpcoesServidor {
  lang: string; sensMic?: SensMic;
  aoEstado?: (e: EstadoEscuta) => void;
  aoNivel?: (nivel: number, aviso: AvisoVolume) => void;
  aoParcial?: (texto: string) => void;
  aoDebug?: (linha: string) => void;
}

export function escutarServidor(op: OpcoesServidor): { promessa: Promise<ResultadoEscuta>; parar: () => void; cancelar: () => void } {
  const T = speechConfig.tempos, V = speechConfig.vad, limiar = V.limiarFala[op.sensMic ?? 'normal'];
  const t0 = Date.now(), dbg = (e: string) => op.aoDebug?.(`${Date.now() - t0}ms servidor ${e}`);
  let pedirParar = false, cancelado = false;

  const promessa = (async (): Promise<ResultadoEscuta> => {
    let stream: MediaStream | null = null, ctx: AudioContext | null = null;
    try {
      op.aoEstado?.('iniciando');
      try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } }); }
      catch (e) { return { tipo: 'erro', codigo: codigoDoErroMidia(e) }; }
      const AC = contextoDeAudio();
      if (!AC) return { tipo: 'erro', codigo: 'sem-suporte' };
      ctx = new AC();
      await ctx.resume();
      const fonte = ctx.createMediaStreamSource(stream);
      const analisador = ctx.createAnalyser(); analisador.fftSize = 1024;
      const proc = ctx.createScriptProcessor(4096, 1, 1);
      const mudo = ctx.createGain(); mudo.gain.value = 0; // o processador precisa estar ligado ao destino, sem tocar som
      fonte.connect(analisador); fonte.connect(proc); proc.connect(mudo); mudo.connect(ctx.destination);
      const pedacos: Float32Array[] = []; let gravando = true, total = 0;
      proc.onaudioprocess = e => { if (!gravando) return; const c = e.inputBuffer.getChannelData(0); pedacos.push(new Float32Array(c)); total += c.length; };
      const taxaOriginal = ctx.sampleRate;
      op.aoEstado?.('ouvindo'); dbg(`gravando a ${taxaOriginal} Hz`);

      const leitura = new Float32Array(analisador.fftSize);
      let falou = false, acum = 0, ultimaVoz = 0, soma = 0, n = 0;
      const inicio = Date.now();
      await new Promise<void>(fim => {
        const id = setInterval(() => {
          const t = Date.now(), dec = t - inicio;
          analisador.getFloatTimeDomainData(leitura);
          let s = 0;
          for (let i = 0; i < leitura.length; i++) s += leitura[i] * leitura[i];
          const rms = Math.sqrt(s / leitura.length);
          if (rms >= limiar) {
            acum += V.intervaloMs; ultimaVoz = t; soma += rms; n++;
            if (acum >= V.minFalaMs && !falou) { falou = true; op.aoEstado?.('falando'); }
          } else acum = Math.max(0, acum - V.intervaloMs / 2);
          const aviso: AvisoVolume = rms >= V.alto ? 'alto' : (n >= 6 && soma / n < V.baixo) ? 'baixo' : null;
          op.aoNivel?.(rms, aviso);
          if (cancelado || pedirParar || dec >= T.maxFalaMs || (!falou && dec >= T.semFalaMs) || (falou && t - ultimaVoz >= T.silencioFimMs)) { clearInterval(id); fim(); }
        }, V.intervaloMs);
      });
      gravando = false; proc.disconnect();
      if (cancelado) return { tipo: 'cancelado' };
      if (!falou) return { tipo: 'nada', inicioMs: 0 };

      op.aoEstado?.('finalizando');
      const tudo = new Float32Array(total); let o = 0;
      for (const p of pedacos) { tudo.set(p, o); o += p.length; }
      const arquivo = emWav(baixar(tudo, taxaOriginal), taxaOriginal <= ALVO ? taxaOriginal : ALVO);
      const fd = new FormData(); fd.append('audio', arquivo, 'fala.wav'); fd.append('lang', op.lang);
      const tEnvio = Date.now(); dbg(`enviando ${arquivo.size} bytes`);
      const ctl = new AbortController(), limite = setTimeout(() => ctl.abort(), 12_000);
      let resp: Response;
      try { resp = await fetch('/api/fala/transcrever', { method: 'POST', body: fd, signal: ctl.signal }); }
      catch { return { tipo: 'erro', codigo: 'sem-internet' }; }
      finally { clearTimeout(limite); }
      if (!resp.ok) { dbg(`http ${resp.status}`); return { tipo: 'erro', codigo: 'desconhecido' }; }
      const j = (await resp.json()) as { texto?: string; alternativas?: string[] };
      const alts = (j.alternativas ?? (j.texto ? [j.texto] : [])).map(x => x.trim()).filter(Boolean);
      dbg(`texto: ${alts[0] ?? '(vazio)'}`);
      if (!alts.length) return { tipo: 'nada', inicioMs: 0 };
      op.aoParcial?.(alts[0]);
      return { tipo: 'ok', alternativas: alts, texto: alts[0], inicioMs: 0, resultadoMs: Date.now() - tEnvio, local: false, reinicios: 0 };
    } finally {
      stream?.getTracks().forEach(t => t.stop());
      ctx?.close().catch(() => {});
    }
  })();

  return { promessa, parar: () => { pedirParar = true; }, cancelar: () => { cancelado = true; } };
}