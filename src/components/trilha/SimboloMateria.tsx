// Símbolo real de cada matéria: bandeira nas línguas (Português = Brasil) e o símbolo da área nas demais
// (π, </>, DNA, átomo, frasco). Bandeiras em SVG porque o Windows não desenha emoji de bandeira.
import { Icon } from '@/components/Icon';
import { MATERIAS, type Materia } from '@/lib/trilha/materias';

export type Bandeira = 'br' | 'us' | 'es' | 'fr';
const BANDEIRA: Partial<Record<Materia, Bandeira>> = { por: 'br', ing: 'us', esp: 'es', fra: 'fr' };
export const bandeiraDe = (m: Materia) => BANDEIRA[m] ?? null;

/** Bandeira redonda (preenche um círculo de `size` px). */
export function BandeiraRedonda({ pais, size }: { pais: Bandeira; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" aria-hidden style={{ display: 'block', borderRadius: '50%', flex: 'none', boxShadow: 'inset 0 0 0 1px rgba(0,0,0,.08)' }}>
      <defs><clipPath id={`bd-${pais}`}><circle cx="30" cy="30" r="30" /></clipPath></defs>
      <g clipPath={`url(#bd-${pais})`}>
        {pais === 'br' && <>
          <rect width="60" height="60" fill="#009C3B" />
          <path d="M30 9 L56 30 L30 51 L4 30 Z" fill="#FFDF00" />
          <circle cx="30" cy="30" r="11.5" fill="#002776" />
          <path d="M18.8 27.5 Q30 24 41.2 31.5" stroke="#fff" strokeWidth="2.2" fill="none" />
        </>}
        {pais === 'us' && <>
          <rect width="60" height="60" fill="#fff" />
          {Array.from({ length: 7 }, (_, i) => <rect key={i} y={i * 60 / 6.5} width="60" height={60 / 13} fill="#B22234" />)}
          <rect width="30" height={60 * 7 / 13} fill="#3C3B6E" />
          {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={5 + (i % 4) * 6.7} cy={5 + Math.floor(i / 4) * 9} r="1.4" fill="#fff" />)}
        </>}
        {pais === 'es' && <>
          <rect width="60" height="60" fill="#AA151B" />
          <rect y="15" width="60" height="30" fill="#F1BF00" />
        </>}
        {pais === 'fr' && <>
          <rect width="20" height="60" fill="#0055A4" />
          <rect x="20" width="20" height="60" fill="#fff" />
          <rect x="40" width="20" height="60" fill="#EF4135" />
        </>}
      </g>
    </svg>
  );
}

/** Símbolo da matéria: bandeira (cobre o selo todo) ou ícone do `size` dado. `selo` = tamanho do círculo, para a bandeira. */
export function SimboloMateria({ m, size, selo }: { m: Materia; size: number; selo?: number }) {
  const b = bandeiraDe(m);
  if (b) return <BandeiraRedonda pais={b} size={selo ?? size} />;
  return <Icon name={MATERIAS[m].icone} size={size} />;
}
