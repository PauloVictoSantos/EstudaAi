// Ícones de prêmio e aventura: bússola, radar, play, frasco, carimbo, bandeira, medalha, troféu, coroa, espadas, inseto, segredo.
import { traco, type DesenhoIcone } from './tipos';

export const bussola: DesenhoIcone = c => <>
  <circle r={17} fill={c.corpo} /><circle r={12} fill={c.destaque} />
  <path d="M8 -8L2 2L-8 8L-2 -2Z" fill={c.corpo} /><path d="M8 -8L2 2L-2 -2Z" fill={c.detalhe} />
</>;
export const radar: DesenhoIcone = c => <>
  <circle r={17} fill={c.corpo} /><circle r={11} {...traco(c.detalhe, 2.6)} /><circle r={4} fill={c.detalhe} />
  <path d="M0 0L13 -9" {...traco(c.destaque, 3.6)} /><circle cx={-7} cy={6} r={2.4} fill={c.destaque} />
</>;
export const play: DesenhoIcone = c => <>
  <circle r={17} fill={c.corpo} /><circle r={11} fill={c.destaque} /><path d="M-4 -7L8 0L-4 7Z" fill={c.detalhe} stroke={c.detalhe} strokeWidth={2} strokeLinejoin="round" />
</>;
export const frasco: DesenhoIcone = c => <>
  <path d="M-5 -16H5V-7Q16 -2 16 8Q16 18 0 18Q-16 18 -16 8Q-16 -2 -5 -7Z" fill={c.corpo} />
  <path d="M-13 6Q0 1 13 6Q14 16 0 16Q-14 16 -13 6Z" fill={c.destaque} /><rect x={-7} y={-19} width={14} height={5} rx={2} fill={c.detalhe} />
</>;
export const carimbo: DesenhoIcone = c => <>
  <circle cy={-11} r={7} fill={c.corpo} /><rect x={-4} y={-6} width={8} height={9} fill={c.corpo} />
  <path d="M-16 6Q-16 2 -12 2H12Q16 2 16 6V10H-16Z" fill={c.destaque} /><rect x={-14} y={11} width={28} height={6} rx={2} fill={c.detalhe} />
</>;
export const bandeira: DesenhoIcone = c => <>
  <path d="M-12 -16V19" {...traco(c.detalhe, 4)} />
  <path d="M-10 -15Q0 -19 6 -14Q12 -10 17 -13V6Q12 9 6 5Q0 0 -10 4Z" fill={c.corpo} /><circle cx={4} cy={-5} r={3.4} fill={c.destaque} />
</>;
export const medalha: DesenhoIcone = c => <>
  <path d="M-10 -19L-3 -3H3L10 -19H4L0 -9L-4 -19Z" fill={c.destaque} />
  <circle cy={6} r={12} fill={c.corpo} /><path d="M0 -1L2.2 3.8L7.4 4.3L3.5 7.8L4.6 12.9L0 10.2L-4.6 12.9L-3.5 7.8L-7.4 4.3L-2.2 3.8Z" fill={c.detalhe} />
</>;
export const trofeu: DesenhoIcone = c => <>
  <path d="M-13 -12Q-19 -12 -19 -6Q-19 1 -10 3M13 -12Q19 -12 19 -6Q19 1 10 3" {...traco(c.destaque, 3.4)} />
  <path d="M-12 -16H12V-4Q12 8 0 8Q-12 8 -12 -4Z" fill={c.corpo} /><rect x={-3} y={7} width={6} height={6} fill={c.corpo} />
  <rect x={-10} y={12} width={20} height={6} rx={2} fill={c.detalhe} /><path d="M-6 -11V-4" {...traco('#FFFFFF', 2.6)} opacity={0.8} />
</>;
export const coroa: DesenhoIcone = c => <>
  <path d="M-17 -8L-9 0L0 -14L9 0L17 -8L14 12H-14Z" fill={c.corpo} stroke={c.corpo} strokeWidth={2} strokeLinejoin="round" />
  <rect x={-14} y={9} width={28} height={6} rx={2} fill={c.detalhe} /><circle cy={2} r={3} fill={c.destaque} />
</>;
export const espadas: DesenhoIcone = c => <>
  <path d="M-14 -16L12 10M14 -16L-12 10" {...traco(c.corpo, 6)} />
  <path d="M7 15L15 7M-7 15L-15 7" {...traco(c.detalhe, 4.4)} /><circle cx={-15} cy={17} r={2.6} fill={c.destaque} /><circle cx={15} cy={17} r={2.6} fill={c.destaque} />
</>;
export const inseto: DesenhoIcone = c => <>
  <path d="M-15 -6L-8 -2M15 -6L8 -2M-16 6H-9M16 6H9M-14 16L-8 11M14 16L8 11" {...traco(c.detalhe, 3)} />
  <ellipse cy={5} rx={10} ry={13} fill={c.corpo} /><circle cy={-11} r={6} fill={c.detalhe} />
  <path d="M0 -5V17" {...traco(c.destaque, 2.6)} />
</>;
export const segredo: DesenhoIcone = c => <>
  <circle r={17} fill={c.corpo} />
  <path d="M-6 -5Q-6 -11 0 -11Q7 -11 7 -5Q7 -1 1 1V4" {...traco(c.detalhe, 4)} /><circle cy={10} r={2.6} fill={c.detalhe} />
</>;
