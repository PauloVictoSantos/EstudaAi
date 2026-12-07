// Coroinha dourada sobre o escudo (LV-7).
export function Coroa({ x, y, fill, contorno }: { x: number; y: number; fill: string; contorno: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-14 6L-16 -8L-7 -1L0 -12L7 -1L16 -8L14 6Z" fill={fill} stroke={contorno} strokeWidth={2} strokeLinejoin="round" />
      <circle cx={0} cy={-12} r={2.6} fill="#FFFFFF" stroke={contorno} strokeWidth={1.2} />
      <circle cx={-16} cy={-8} r={2.2} fill="#FFFFFF" stroke={contorno} strokeWidth={1.2} />
      <circle cx={16} cy={-8} r={2.2} fill="#FFFFFF" stroke={contorno} strokeWidth={1.2} />
    </g>
  );
}
