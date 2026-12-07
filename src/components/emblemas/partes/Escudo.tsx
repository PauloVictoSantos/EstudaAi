// Escudo de bordas chanfradas: moldura clara (brilho no canto superior esquerdo), miolo saturado com losangos
// translúcidos e, a partir do LV-5, cravos na moldura.
export const ESCUDO = 'M30 22L42 12H78L90 22V62C90 82 76 94 60 104C44 94 30 82 30 62Z';
export const MIOLO = 'M37 26L46 19H74L83 26V61C83 77 72 87 60 95C48 87 37 77 37 61Z';

export function Escudo({ moldura, miolo, contorno, padrao, ornamento }: { moldura: string; miolo: string; contorno: string; padrao: string; ornamento: boolean }) {
  return (
    <g>
      <path d={ESCUDO} fill={moldura} stroke={contorno} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M34 24L43 16H70" fill="none" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" opacity={0.55} />
      <path d={MIOLO} fill={miolo} stroke={contorno} strokeWidth={1.4} strokeLinejoin="round" />
      <path d={MIOLO} fill={padrao} />
      {ornamento && [[34, 40], [86, 40], [60, 15]].map(([cx, cy]) => <circle key={cx} cx={cx} cy={cy} r={2.6} fill="#FFFFFF" stroke={contorno} strokeWidth={1.2} />)}
    </g>
  );
}

/** Padrão de losangos translúcidos (pequeno: sem linhas finas). */
export function PadraoLosangos({ id }: { id: string }) {
  return (
    <pattern id={id} width={12} height={12} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width={6} height={6} fill="#FFFFFF" opacity={0.09} />
    </pattern>
  );
}
