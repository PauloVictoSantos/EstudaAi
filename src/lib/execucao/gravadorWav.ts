'use client';
// Grava o microfone direto em WAV mono 16 kHz (formato aceito oficialmente pelo Gemini), sem precisar de ffmpeg
// para converter o WebM do Chrome ou o MP4 do Safari. 90 s ≈ 2,9 MB.
export interface Gravador { parar: () => Promise<Blob>; cancelar: () => void; nivel: () => number }

export async function gravarWav(maxSegundos = 90, aoAcabar?: (b: Blob) => void): Promise<Gravador> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 } });
  const ctx = new AudioContext();
  const fonte = ctx.createMediaStreamSource(stream);
  const proc = ctx.createScriptProcessor(4096, 1, 1);
  const analisador = ctx.createAnalyser(); analisador.fftSize = 256;
  const pedacos: Float32Array[] = [];
  let total = 0, ativo = true;
  const taxa = ctx.sampleRate, limite = maxSegundos * taxa;
  const buf = new Uint8Array(analisador.frequencyBinCount);

  proc.onaudioprocess = e => {
    if (!ativo) return;
    const d = e.inputBuffer.getChannelData(0);
    pedacos.push(new Float32Array(d)); total += d.length;
    if (total >= limite) parar().then(b => aoAcabar?.(b));
  };
  fonte.connect(analisador); fonte.connect(proc); proc.connect(ctx.destination);

  const fechar = () => { ativo = false; proc.disconnect(); fonte.disconnect(); stream.getTracks().forEach(t => t.stop()); ctx.close().catch(() => {}); };
  let promessa: Promise<Blob> | null = null;
  function parar() {
    promessa ??= (async () => { fechar(); return codificar(pedacos, total, taxa, 16000); })();
    return promessa;
  }
  return {
    parar, cancelar: fechar,
    nivel: () => { analisador.getByteTimeDomainData(buf); let m = 0; for (const v of buf) m = Math.max(m, Math.abs(v - 128)); return m / 128; },
  };
}

function codificar(pedacos: Float32Array[], total: number, taxaOrigem: number, taxaDestino: number): Blob {
  const junto = new Float32Array(total);
  let o = 0; for (const p of pedacos) { junto.set(p, o); o += p.length; }
  const k = taxaOrigem / taxaDestino, n = Math.floor(total / k);
  const pcm = new Int16Array(n);
  for (let i = 0; i < n; i++) {
    // média simples da janela: filtro passa-baixa barato antes de reduzir a taxa
    const ini = Math.floor(i * k), fim = Math.min(total, Math.floor((i + 1) * k));
    let s = 0; for (let j = ini; j < fim; j++) s += junto[j];
    const v = Math.max(-1, Math.min(1, s / Math.max(1, fim - ini)));
    pcm[i] = v < 0 ? v * 0x8000 : v * 0x7fff;
  }
  const cab = new DataView(new ArrayBuffer(44));
  const txt = (p: number, s: string) => { for (let i = 0; i < s.length; i++) cab.setUint8(p + i, s.charCodeAt(i)); };
  txt(0, 'RIFF'); cab.setUint32(4, 36 + pcm.byteLength, true); txt(8, 'WAVE'); txt(12, 'fmt ');
  cab.setUint32(16, 16, true); cab.setUint16(20, 1, true); cab.setUint16(22, 1, true); cab.setUint32(24, taxaDestino, true);
  cab.setUint32(28, taxaDestino * 2, true); cab.setUint16(32, 2, true); cab.setUint16(34, 16, true); txt(36, 'data'); cab.setUint32(40, pcm.byteLength, true);
  return new Blob([cab.buffer, pcm.buffer], { type: 'audio/wav' });
}
