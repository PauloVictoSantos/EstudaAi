// Ícones de constância e tempo: chama, calendário, sol, lua, ciclo, raio.
import { traco, type DesenhoIcone } from './tipos';

export const chama: DesenhoIcone = c => <>
  <path d="M0 -18C6 -9 15 -4 15 6C15 14 8 19 0 19C-8 19 -15 14 -15 6C-15 -2 -9 -6 -7 -12C-4 -7 -3 -5 -1 -4C-1 -9 -2 -14 0 -18Z" fill={c.corpo} />
  <path d="M0 2C4 6 7 8 7 12C7 16 4 18 0 18C-4 18 -7 16 -7 12C-7 8 -3 6 0 2Z" fill={c.destaque} />
</>;
export const calendario: DesenhoIcone = c => <>
  <rect x={-16} y={-13} width={32} height={30} rx={6} fill={c.corpo} />
  <path d="M-16 -7Q-16 -13 -10 -13H10Q16 -13 16 -7V-3H-16Z" fill={c.destaque} />
  <path d="M-8 -17V-9M8 -17V-9" {...traco(c.detalhe, 3.4)} />
  <text y={12} textAnchor="middle" fontSize={13} fontWeight={900} fill={c.detalhe} fontFamily="system-ui,sans-serif">365</text>
</>;
export const sol: DesenhoIcone = c => <>
  {[0, 45, 90, 135, 180, 225, 270, 315].map(a => <rect key={a} x={-2.5} y={-19} width={5} height={8} rx={2.5} fill={c.destaque} transform={`rotate(${a})`} />)}
  <circle r={10} fill={c.corpo} /><path d="M-5 -3Q-3 -7 2 -7" {...traco('#FFFFFF', 2.6)} opacity={0.8} />
</>;
export const lua: DesenhoIcone = c => <>
  <path d="M6 -17A17 17 0 1 0 17 6A13 13 0 0 1 6 -17Z" fill={c.corpo} />
  <circle cx={-6} cy={2} r={3} fill={c.destaque} /><circle cx={2} cy={10} r={2.2} fill={c.destaque} />
</>;
export const ciclo: DesenhoIcone = c => <>
  <path d="M-12 -4A13 13 0 0 1 10 -10" {...traco(c.corpo, 6)} /><path d="M6 -17L14 -10L5 -5Z" fill={c.corpo} />
  <path d="M12 4A13 13 0 0 1 -10 10" {...traco(c.corpo, 6)} /><path d="M-6 17L-14 10L-5 5Z" fill={c.corpo} />
  <circle r={3.4} fill={c.destaque} />
</>;
export const raio: DesenhoIcone = c => <>
  <path d="M4 -19L-13 3H-1L-5 19L13 -4H1Z" fill={c.corpo} stroke={c.corpo} strokeWidth={2} strokeLinejoin="round" />
  <path d="M1 -9L-5 0" {...traco(c.destaque, 2.6)} />
</>;
