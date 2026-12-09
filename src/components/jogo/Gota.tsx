// Mascote Gota (DS 2 · "Mascote Gota" e "Componente Mascot"): volume translúcido verde, sem membros, expressão no rosto.
// Humores e quando usar (DS): normal; feliz; pensativo; surpreso (descoberta); comemorando (módulo/curso concluído);
// triste (sem energia ou erros seguidos, nunca culpa a pessoa); incentivando (depois de um erro, volta após dias parado);
// explicando; sequencia (marco da ofensiva).
import { useId } from 'react';

export type HumorGota = 'normal' | 'feliz' | 'pensativo' | 'surpreso' | 'comemorando' | 'triste' | 'incentivando' | 'explicando' | 'sequencia';
const ROTULO: Record<HumorGota, string> = {
  normal: 'neutro', feliz: 'feliz', pensativo: 'pensativo', surpreso: 'surpreso', comemorando: 'comemorando', triste: 'triste',
  incentivando: 'incentivando', explicando: 'explicando', sequencia: 'comemorando a sequência',
};
const CORPO = 'M100 208C94 202 38 170 24 136C10 102 18 60 48 38C76 18 124 18 152 38C182 60 190 102 176 136C162 170 106 202 100 208Z';
const TINTA = '#1A1A1A';

function Rosto({ humor }: { humor: HumorGota }) {
  switch (humor) {
    case 'feliz': return (<g fill="none" stroke={TINTA} strokeLinecap="round">
      <path d="M72 88Q82 72 92 88" strokeWidth="6" /><path d="M108 88Q118 72 128 88" strokeWidth="6" /><path d="M90 106Q100 115 110 106" strokeWidth="4" /></g>);
    case 'pensativo': return (<g>
      <ellipse cx="88" cy="76" rx="8" ry="11" fill={TINTA} /><ellipse cx="124" cy="76" rx="8" ry="11" fill={TINTA} />
      <path d="M94 108L108 105" stroke={TINTA} strokeWidth="4" strokeLinecap="round" />
      <circle cx="164" cy="34" r="5" fill="#CBEEFD" stroke="#1CB0F6" strokeWidth="2" /><circle cx="178" cy="16" r="7" fill="#CBEEFD" stroke="#1CB0F6" strokeWidth="2" />
      <circle cx="196" cy="-6" r="10" fill="#CBEEFD" stroke="#1CB0F6" strokeWidth="2" /></g>);
    case 'surpreso': return (<g>
      <ellipse cx="80" cy="80" rx="11" ry="14" fill={TINTA} /><ellipse cx="120" cy="80" rx="11" ry="14" fill={TINTA} /><ellipse cx="100" cy="114" rx="6" ry="8" fill={TINTA} />
      <path d="M100 -2V12M80 2L84 14M120 2L116 14" stroke="#FFC800" strokeWidth="4" strokeLinecap="round" /></g>);
    case 'comemorando': return (<g>
      <path d="M72 88Q82 72 92 88M108 88Q118 72 128 88" fill="none" stroke={TINTA} strokeWidth="6" strokeLinecap="round" />
      <path d="M86 100Q100 124 114 100Z" fill={TINTA} stroke={TINTA} strokeWidth="3" strokeLinejoin="round" />
      <rect x="22" y="20" width="12" height="7" rx="2" fill="#FFC800" transform="rotate(-25 28 23)" /><circle cx="176" cy="26" r="6" fill="#1CB0F6" />
      <rect x="2" y="92" width="11" height="7" rx="2" fill="#CE82FF" transform="rotate(30 7 95)" /><rect x="186" y="88" width="12" height="7" rx="2" fill="#58CC02" transform="rotate(-35 192 91)" />
      <circle cx="48" cy="2" r="5" fill="#FF4B4B" /><circle cx="150" cy="0" r="4" fill="#FFC800" /></g>);
    case 'triste': return (<g>
      <ellipse cx="82" cy="88" rx="8" ry="10" fill={TINTA} /><ellipse cx="118" cy="88" rx="8" ry="10" fill={TINTA} />
      <path d="M70 68L90 74M130 68L110 74M90 116Q100 107 110 116" fill="none" stroke={TINTA} strokeWidth="4" strokeLinecap="round" />
      <path d="M72 104C72 104 66 112 66 116C66 119.5 68.7 122 72 122C75.3 122 78 119.5 78 116C78 112 72 104 72 104Z" fill="#61CBF9" /></g>);
    case 'incentivando': return (<g>
      <ellipse cx="82" cy="82" rx="9" ry="12" fill={TINTA} />
      <path d="M108 86Q118 74 128 86M88 102Q100 115 112 102" fill="none" stroke={TINTA} strokeWidth="5" strokeLinecap="round" />
      <path d="M168 22L172 34L184 38L172 42L168 54L164 42L152 38L164 34Z" fill="#FFC800" /><path d="M186 60L188 66L194 68L188 70L186 76L184 70L178 68L184 66Z" fill="#58CC02" /></g>);
    case 'explicando': return (<g>
      <ellipse cx="76" cy="82" rx="9" ry="12" fill={TINTA} /><ellipse cx="112" cy="82" rx="9" ry="12" fill={TINTA} />
      <path d="M88 104Q96 116 104 104Z" fill={TINTA} stroke={TINTA} strokeWidth="3" strokeLinejoin="round" />
      <circle cx="172" cy="28" r="15" fill="#FFE380" stroke="#E5A800" strokeWidth="3" /><rect x="165" y="44" width="14" height="9" rx="3" fill="#AFAFAF" />
      <path d="M172 -2V4M148 8L153 12M196 8L191 12" stroke="#E5A800" strokeWidth="3" strokeLinecap="round" /></g>);
    case 'sequencia': return (<g>
      <path d="M82 68L86 77L96 78L88.5 84.5L91 94L82 89L73 94L75.5 84.5L68 78L78 77Z" fill="#FFC800" stroke="#B88600" strokeWidth="2" strokeLinejoin="round" />
      <path d="M118 68L122 77L132 78L124.5 84.5L127 94L118 89L109 94L111.5 84.5L104 78L114 77Z" fill="#FFC800" stroke="#B88600" strokeWidth="2" strokeLinejoin="round" />
      <path d="M86 104Q100 124 114 104Z" fill={TINTA} stroke={TINTA} strokeWidth="3" strokeLinejoin="round" />
      <path d="M172 2C172 2 186 13 186 26C186 34.5 179.7 41 172 41C164.3 41 158 34.5 158 26C158 21 160.5 17 163.5 14.5C163.5 19 165.5 21.5 168 21.5C168 13 172 2 172 2Z" fill="#FFC800" stroke="#E5A800" strokeWidth="2" strokeLinejoin="round" />
      <path d="M172 38C168.5 38 166 35.3 166 32C166 28.5 169 26 172 22.5C175 26 178 28.5 178 32C178 35.3 175.5 38 172 38Z" fill="#FFF0B3" /></g>);
    default: return (<g><ellipse cx="82" cy="82" rx="9" ry="12" fill={TINTA} /><ellipse cx="118" cy="82" rx="9" ry="12" fill={TINTA} /></g>);
  }
}

export function Gota({ humor = 'normal', size = 200, decorativa = false }: { humor?: HumorGota; size?: number; decorativa?: boolean }) {
  const id = useId().replace(/:/g, '');
  const b12 = `gb12${id}`, b6 = `gb6${id}`, clip = `gc${id}`;
  return (
    <svg width={size} height={Math.round(size * 1.1)} viewBox="0 0 200 220" style={{ overflow: 'visible', flexShrink: 0 }}
      role={decorativa ? undefined : 'img'} aria-hidden={decorativa || undefined} aria-label={decorativa ? undefined : `Gota, ${ROTULO[humor]}`}>
      <defs>
        <filter id={b12} x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="12" /></filter>
        <filter id={b6} x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="6" /></filter>
        <clipPath id={clip}><path d={CORPO} /></clipPath>
      </defs>
      <ellipse cx="100" cy="214" rx="46" ry="6" fill="#1E4000" opacity="0.22" filter={`url(#${b6})`} />
      <g clipPath={`url(#${clip})`}>
        <rect x="0" y="0" width="200" height="220" fill="#FFFFFF" />
        <ellipse cx="100" cy="118" rx="58" ry="56" fill="#58CC02" opacity="0.6" filter={`url(#${b12})`} />
        <ellipse cx="100" cy="152" rx="40" ry="30" fill="#DDF6C4" opacity="0.95" filter={`url(#${b12})`} />
        <ellipse cx="72" cy="50" rx="26" ry="12" fill="#FFFFFF" opacity="0.95" filter={`url(#${b6})`} />
      </g>
      <path d={CORPO} fill="none" stroke="#BDEE8A" strokeWidth="1.5" opacity="0.7" />
      <Rosto humor={humor} />
    </svg>
  );
}
