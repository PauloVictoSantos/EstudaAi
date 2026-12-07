// Ícones de estudo: livro, balão, código, prancheta, caneta, capelo, fração, microfone, celular.
import { traco, type DesenhoIcone } from './tipos';

export const livro: DesenhoIcone = c => <>
  <path d="M-16 -12Q-8 -16 0 -11Q8 -16 16 -12V13Q8 9 0 14Q-8 9 -16 13Z" fill={c.corpo} />
  <path d="M0 -11V14" {...traco(c.detalhe, 3)} />
  <path d="M-11 -4H-5M5 -4H11M-11 3H-5M5 3H11" {...traco(c.destaque, 2.8)} />
</>;
export const balao: DesenhoIcone = c => <>
  <path d="M-17 -10Q-17 -16 -11 -16H11Q17 -16 17 -10V5Q17 11 11 11H-2L-10 18V11H-11Q-17 11 -17 5Z" fill={c.corpo} />
  <circle cx={-8} cy={-2.5} r={3} fill={c.detalhe} /><circle cx={0} cy={-2.5} r={3} fill={c.detalhe} /><circle cx={8} cy={-2.5} r={3} fill={c.detalhe} />
</>;
export const codigo: DesenhoIcone = c => <>
  <rect x={-17} y={-14} width={34} height={28} rx={6} fill={c.corpo} />
  <path d="M-6 -5L-11 0L-6 5M6 -5L11 0L6 5" {...traco(c.detalhe)} /><path d="M2 -7L-2 7" {...traco(c.destaque, 3)} />
</>;
export const prancheta: DesenhoIcone = c => <>
  <rect x={-14} y={-14} width={28} height={32} rx={5} fill={c.corpo} />
  <rect x={-7} y={-18} width={14} height={8} rx={3} fill={c.destaque} />
  <path d="M-7 3L-2 8L8 -3" {...traco(c.detalhe, 4)} />
</>;
export const caneta: DesenhoIcone = c => <>
  <path d="M8 -18L17 -9L-6 14L-16 17L-13 7Z" fill={c.corpo} />
  <path d="M4 -14L13 -5" {...traco(c.detalhe, 3.4)} /><path d="M-16 17L-13 7L-6 14Z" fill={c.destaque} />
</>;
export const capelo: DesenhoIcone = c => <>
  <path d="M-10 0V9Q0 15 10 9V0" fill={c.destaque} />
  <path d="M0 -14L19 -5L0 4L-19 -5Z" fill={c.corpo} />
  <path d="M13 -2V10" {...traco(c.detalhe, 3)} /><circle cx={13} cy={12} r={3} fill={c.detalhe} />
</>;
export const fracao: DesenhoIcone = c => <>
  <circle r={17} fill={c.corpo} />
  <path d="M0 0V-17A17 17 0 0 1 14.7 8.5Z" fill={c.destaque} />
  <path d="M0 -17V0L14.7 8.5M0 0L-14.7 8.5" {...traco(c.detalhe, 3)} />
</>;
export const microfone: DesenhoIcone = c => <>
  <rect x={-8} y={-18} width={16} height={24} rx={8} fill={c.corpo} />
  <path d="M-13 0Q-13 12 0 12Q13 12 13 0M0 12V18M-7 18H7" {...traco(c.detalhe, 3.4)} />
  <path d="M-3 -12V-2" {...traco(c.destaque, 3)} />
</>;
export const celular: DesenhoIcone = c => <>
  <rect x={-11} y={-18} width={22} height={36} rx={6} fill={c.corpo} />
  <rect x={-7} y={-12} width={14} height={20} rx={2.5} fill={c.destaque} />
  <circle cx={0} cy={13} r={2.4} fill={c.detalhe} /><path d="M-2 -7L4 -2L-2 3Z" fill={c.detalhe} />
</>;
