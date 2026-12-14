'use client';
// <Medalha> (GAM-002 §11): medalha evolutiva em SVG. A anatomia segue o DS: símbolo da categoria no centro (nunca
// muda entre tiers), face com gradiente, aro (cor → prata → ouro → ouro e roxo), asas e fita a partir do LV-2,
// asas maiores no LV-4, halo no LV-5, coroa no LV-6 e raios no LV-7. Estados: bloqueada, em progresso, nova,
// evoluindo e desbloqueada.
import { useId } from 'react';
import { Icon } from '@/components/Icon';
import { CATEGORIAS, TIERS, type CategoriaMedalha, type EstadoMedalha } from '@/lib/gamificacao/medalhas';

const PRATA = ['#E9EEF1', '#B9C4CB', '#8C99A1'], OURO = ['#FFE680', '#FFC800', '#E5A800'], ROXO = '#9347C9';

function aro(tier: number, cor: string) {
  if (tier >= 7) return { claro: OURO[0], base: OURO[1], escuro: ROXO };
  if (tier === 6) return { claro: OURO[0], base: OURO[1], escuro: OURO[2] };
  if (tier >= 3) return { claro: PRATA[0], base: PRATA[1], escuro: PRATA[2] };
  return { claro: cor, base: cor, escuro: `color-mix(in srgb, ${cor} 70%, #000)` };
}

export function Medalha({ categoria, tier, estado, tamanho = 84, progresso = 0, nome, rotulo = true }: {
  categoria: CategoriaMedalha; tier: number; estado: EstadoMedalha; tamanho?: number;
  /** 0–1, anel de progresso no estado "progress" */
  progresso?: number; nome?: string; rotulo?: boolean;
}) {
  const uid = useId().replace(/:/g, '');
  const cat = CATEGORIAS[categoria];
  const apagada = estado === 'locked' || estado === 'progress';
  const t = apagada ? 0 : tier;
  const a = apagada ? { claro: '#E5E5E5', base: '#CECECE', escuro: '#AFAFAF' } : aro(t, cat.cor);
  const face = apagada ? '#D9DEE1' : cat.cor;
  const asas = t >= 2, asasGrandes = t >= 4, corAsa = t >= 6 ? OURO : t >= 3 ? PRATA : [cat.cor, cat.cor, cat.cor];
  const r = 30, c = 2 * Math.PI * (r + 6);
  const nomeTier = tier ? `nível ${tier} (${TIERS[tier - 1].nome})` : 'nível 0';
  const textoEstado = { locked: 'bloqueada', progress: 'em progresso', new: 'nova', evolving: 'evoluiu', unlocked: 'desbloqueada' }[estado];

  return (
    <svg width={tamanho} height={tamanho * 1.08} viewBox="0 0 120 130" role="img" aria-label={`Medalha ${nome ?? cat.nome}, ${nomeTier}, ${textoEstado}`}
      className={estado === 'evolving' ? 'medalha-evoluindo' : undefined} style={{ overflow: 'visible', flexShrink: 0 }}>
      <defs>
        <radialGradient id={`f${uid}`} cx="40%" cy="35%" r="75%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={apagada ? 0.5 : 0.55} />
          <stop offset="45%" stopColor={face} />
          <stop offset="100%" stopColor={face} stopOpacity={0.85} />
        </radialGradient>
        <linearGradient id={`a${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={a.claro} /><stop offset="55%" stopColor={a.base} /><stop offset="100%" stopColor={a.escuro} />
        </linearGradient>
      </defs>

      {/* raios (LV-7) e halo (LV-5+) */}
      {t >= 7 && <g opacity={0.9}>{Array.from({ length: 12 }, (_, i) => <path key={i} d="M60 62 L57 8 L63 8 Z" fill={OURO[1]} transform={`rotate(${i * 30} 60 62)`} />)}</g>}
      {t >= 5 && <circle cx="60" cy="62" r="50" fill="none" stroke={t >= 7 ? ROXO : OURO[1]} strokeWidth="3" strokeDasharray="2 6" strokeLinecap="round" opacity={0.8} />}

      {/* fita em V (LV-2+) */}
      {asas && <g>
        <path d="M44 86 L36 124 L48 116 L56 126 L60 92 Z" fill={t >= 7 ? ROXO : cat.cor} />
        <path d="M76 86 L84 124 L72 116 L64 126 L60 92 Z" fill={t >= 7 ? ROXO : `color-mix(in srgb, ${cat.cor} 75%, #000)`} />
      </g>}

      {/* asas (LV-2+; maiores no LV-4+) */}
      {asas && [-1, 1].map(lado => (
        <g key={lado} transform={`translate(60 62) scale(${lado} 1) translate(-60 -62)`}>
          <path d={asasGrandes ? 'M26 50 C8 44 2 58 4 70 C14 66 18 74 14 84 C24 80 28 84 30 76 Z' : 'M28 54 C16 50 12 60 14 68 C20 66 24 72 22 78 C28 74 30 76 31 70 Z'}
            fill={corAsa[1]} stroke={corAsa[2]} strokeWidth="2" strokeLinejoin="round" />
        </g>
      ))}

      {/* aro e face */}
      <circle cx="60" cy="66" r={r + 8} fill={a.escuro} />
      <circle cx="60" cy="62" r={r + 8} fill={`url(#a${uid})`} />
      <circle cx="60" cy="62" r={r} fill={`url(#f${uid})`} />
      {t >= 2 && <circle cx="60" cy="62" r={r - 5} fill="none" stroke="#FFFFFF" strokeOpacity={0.45} strokeWidth="2" />}

      {/* anel de progresso (estado "progress") */}
      {estado === 'progress' && <circle cx="60" cy="62" r={r + 6} fill="none" stroke={cat.cor} strokeWidth="4" strokeLinecap="round"
        strokeDasharray={c} strokeDashoffset={c * (1 - Math.max(0.04, progresso))} transform="rotate(-90 60 62)" />}

      {/* símbolo da categoria (traço branco) */}
      <svg x="42" y="44" width="36" height="36" viewBox="0 0 24 24" style={{ color: '#FFFFFF' }}>
        <Icon name={cat.icone} size={24} style={{ strokeWidth: 2.2, opacity: apagada ? 0.85 : 1 }} />
      </svg>

      {/* coroa (LV-6+) com gema */}
      {t >= 6 && <g>
        <path d="M44 22 L48 8 L55 17 L60 4 L65 17 L72 8 L76 22 Z" fill={OURO[1]} stroke={OURO[2]} strokeWidth="2" strokeLinejoin="round" />
        <circle cx="60" cy="16" r="3.2" fill={t >= 7 ? ROXO : '#FF4B4B'} />
      </g>}

      {/* cadeado (bloqueada) */}
      {estado === 'locked' && <g>
        <circle cx="86" cy="88" r="12" fill="#FFFFFF" stroke="#CECECE" strokeWidth="2" />
        <svg x="78" y="80" width="16" height="16" viewBox="0 0 24 24" style={{ color: '#6B6B6B' }}><Icon name="lock" size={24} style={{ strokeWidth: 2.6 }} /></svg>
      </g>}

      {/* selo LV-n (some abaixo de 56 px) */}
      {rotulo && tamanho >= 56 && t >= 1 && <g>
        <rect x="42" y="96" width="36" height="18" rx="9" fill="#FFFFFF" stroke={a.escuro} strokeWidth="2" />
        <text x="60" y="109" textAnchor="middle" fontSize="11" fontWeight="900" fill="#2E2E2E" fontFamily="Nunito, system-ui, sans-serif">LV-{t}</text>
      </g>}

      {/* nova: etiqueta e faíscas; evoluindo: seta */}
      {estado === 'new' && <g>
        {[[18, 20], [100, 28], [104, 92]].map(([x, y], i) => <path key={i} d={`M${x} ${y - 6} L${x + 2} ${y - 2} L${x + 6} ${y} L${x + 2} ${y + 2} L${x} ${y + 6} L${x - 2} ${y + 2} L${x - 6} ${y} L${x - 2} ${y - 2} Z`} fill={OURO[1]} />)}
        <rect x="74" y="12" width="40" height="18" rx="9" fill="#FF4B4B" />
        <text x="94" y="25" textAnchor="middle" fontSize="11" fontWeight="900" fill="#FFFFFF" fontFamily="Nunito, system-ui, sans-serif">NOVA</text>
      </g>}
      {estado === 'evolving' && <g>
        <circle cx="96" cy="24" r="12" fill={OURO[1]} stroke={OURO[2]} strokeWidth="2" />
        <path d="M96 17 L102 25 L98 25 L98 31 L94 31 L94 25 L90 25 Z" fill="#7A5900" />
      </g>}
    </svg>
  );
}
