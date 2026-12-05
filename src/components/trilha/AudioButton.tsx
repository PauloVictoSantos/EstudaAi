'use client';
// Botão de áudio das línguas: ouvir em velocidade normal ou devagar (0,7×). Usa o áudio gravado (`audioUrl`)
// quando existe; senão, a voz do navegador no idioma certo (en-US, es-ES, fr-FR). Nunca toca sozinho.
// Sem voz no aparelho para o idioma: mostra um aviso no lugar de ler com sotaque de outra língua.
import { useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/Icon';
import { ouvir, pararFala, temVozPara, VELOCIDADE_DEVAGAR, VELOCIDADE_NORMAL, vozesProntas } from '@/lib/fala';

const NOME_IDIOMA: Record<string, string> = { en: 'inglês', es: 'espanhol', fr: 'francês', pt: 'português' };

type Estado = 'parado' | 'carregando' | 'normal' | 'devagar';

/** Toca um arquivo de áudio na velocidade pedida; termina quando acaba (ou falha). */
function tocarArquivo(url: string, velocidade: number, ref: React.MutableRefObject<HTMLAudioElement | null>): Promise<boolean> {
  return new Promise(resolve => {
    ref.current?.pause();
    const a = new Audio(url);
    ref.current = a;
    a.playbackRate = velocidade;
    a.onended = () => resolve(true);
    a.onerror = () => resolve(false);
    a.play().catch(() => resolve(false));
  });
}

export function AudioButton({ texto, lang, audioUrl, rotulo = 'Ouvir', compacto = false, devagar = true }: {
  texto: string; lang: string; audioUrl?: string; rotulo?: string; compacto?: boolean; devagar?: boolean;
}) {
  const [estado, setEstado] = useState<Estado>('parado');
  const [semVoz, setSemVoz] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);
  const vivo = useRef(true);
  useEffect(() => () => { vivo.current = false; audio.current?.pause(); }, []);

  const tocar = async (vel: number) => {
    if (estado === 'normal' || estado === 'devagar') { audio.current?.pause(); pararFala(); setEstado('parado'); return; }
    setSemVoz(false);
    setEstado('carregando');
    let ok = false;
    if (audioUrl) ok = await (async () => { const p = tocarArquivo(audioUrl, vel, audio); setEstado(vel < 1 ? 'devagar' : 'normal'); return p; })();
    if (!ok) {
      await vozesProntas();
      if (temVozPara(lang) === false) { if (vivo.current) { setSemVoz(true); setEstado('parado'); } return; }
      if (vivo.current) setEstado(vel < 1 ? 'devagar' : 'normal');
      await ouvir(texto, lang, vel);
    }
    if (vivo.current) setEstado('parado');
  };

  const idioma = NOME_IDIOMA[lang.slice(0, 2)] ?? lang;
  const tamanho = compacto ? 32 : 40;
  const botao = (vel: number, qual: 'normal' | 'devagar') => {
    const ativo = estado === qual, carregando = estado === 'carregando';
    const nome = qual === 'normal' ? `${rotulo}: ${texto}` : `${rotulo} devagar: ${texto}`;
    return (
      <button type="button" className={`btn ${qual === 'normal' ? 'btn-secondary' : 'btn-ghost'}`} onClick={() => tocar(vel)} aria-label={ativo ? 'Parar áudio' : nome} aria-pressed={ativo}
        disabled={carregando} title={qual === 'normal' ? 'Ouvir' : 'Ouvir devagar (0,7×)'}
        style={{ minHeight: tamanho, minWidth: tamanho, paddingInline: compacto ? 6 : 10, gap: 6 }}>
        <Icon name={ativo ? 'square' : qual === 'normal' ? 'volume' : 'turtle'} size={compacto ? 16 : 18} />
        {!compacto && <span>{carregando && qual === 'normal' ? 'Carregando…' : ativo ? 'Parar' : qual === 'normal' ? rotulo : 'Devagar'}</span>}
      </button>
    );
  };

  return (
    <span style={{ display: 'inline-flex', flexDirection: 'column', gap: 4, verticalAlign: 'middle' }}>
      <span style={{ display: 'inline-flex', gap: 4 }}>
        {botao(VELOCIDADE_NORMAL, 'normal')}
        {devagar && botao(VELOCIDADE_DEVAGAR, 'devagar')}
      </span>
      {semVoz && (
        <span role="status" style={{ fontSize: 12, color: 'var(--warn)', maxWidth: 280 }}>
          Este aparelho não tem voz em {idioma}. Instale a voz nas configurações de idioma do sistema ou use o Chrome/Edge.
        </span>
      )}
    </span>
  );
}
