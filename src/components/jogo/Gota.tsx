'use client';
// Mascote Gota (DS 2 · "Mascote Gota" e "Componente Mascot"): volume translúcido verde, sem membros, expressão no rosto.
// Humores e quando usar (DS): normal; feliz; pensativo; surpreso (descoberta); comemorando (módulo/curso concluído);
// triste (sem energia ou erros seguidos, nunca culpa a pessoa); incentivando (depois de um erro, volta após dias parado);
// explicando; sequencia (marco da ofensiva).
// Agora viva: usa a marionete animada (components/gota) com o humor como expressão de base; respira, pisca e olha em volta.
import { Gota as GotaViva } from '@/components/gota/Gota';

export type HumorGota = 'normal' | 'feliz' | 'pensativo' | 'surpreso' | 'comemorando' | 'triste' | 'incentivando' | 'explicando' | 'sequencia';
const ROTULO: Record<HumorGota, string> = {
  normal: 'neutro', feliz: 'feliz', pensativo: 'pensativo', surpreso: 'surpreso', comemorando: 'comemorando', triste: 'triste',
  incentivando: 'incentivando', explicando: 'explicando', sequencia: 'comemorando a sequência',
};

export function Gota({ humor = 'normal', size = 200, decorativa = false }: { humor?: HumorGota; size?: number; decorativa?: boolean }) {
  return <GotaViva decisao={null} tamanho={size} humorBase={humor} decorativa={decorativa} rotulo={`Gota, ${ROTULO[humor]}`} />;
}
