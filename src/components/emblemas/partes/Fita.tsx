// Fita curva embaixo do escudo com "LV-N". Em tamanhos pequenos o texto some (o nível está no aria-label).
export function Fita({ nivel, fill, dobra, contorno, texto }: { nivel: number; fill: string; dobra: string; contorno: string; texto: boolean }) {
  return (
    <g>
      <path d="M24 88L34 86V100L24 103L28 95Z" fill={dobra} stroke={contorno} strokeWidth={1.6} strokeLinejoin="round" />
      <path d="M96 88L86 86V100L96 103L92 95Z" fill={dobra} stroke={contorno} strokeWidth={1.6} strokeLinejoin="round" />
      <path d="M30 84Q60 96 90 84V98Q60 110 30 98Z" fill={fill} stroke={contorno} strokeWidth={2} strokeLinejoin="round" />
      {texto && <text x={60} y={101} textAnchor="middle" fontSize={11} fontWeight={900} fill="#FFFFFF" fontFamily="system-ui,sans-serif" letterSpacing={0.6}
        stroke={contorno} strokeWidth={2.2} paintOrder="stroke">LV-{nivel}</text>}
    </g>
  );
}
