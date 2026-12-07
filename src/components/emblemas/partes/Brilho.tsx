// Estrelinha de 4 pontas (brilho). Sem traço fino: some bem em tamanhos pequenos.
export function Brilho({ x, y, r = 5, cor = '#FFFFFF', opacity = 1, className }: { x: number; y: number; r?: number; cor?: string; opacity?: number; className?: string }) {
  const k = Math.round(r * 2.8) / 10;
  return <path className={className} d={`M${x} ${y - r}Q${x + k} ${y - k} ${x + r} ${y}Q${x + k} ${y + k} ${x} ${y + r}Q${x - k} ${y + k} ${x - r} ${y}Q${x - k} ${y - k} ${x} ${y - r}Z`} fill={cor} opacity={opacity === 1 ? undefined : opacity} />;
}
