// Partes do emblema de liga (viewBox 0 0 120 120, centro 60,60): medalhão de metal, pérola, gema facetada,
// cristais laterais, pontas e moldura recortada. Tudo em formas grossas para ler bem a 32 px.

/** Moldura recortada (flor de N pétalas) atrás do centro. */
export function MolduraRecortada({ r, petalas, fill, contorno }: { r: number; petalas: number; fill: string; contorno: string }) {
  const pts: string[] = [];
  for (let i = 0; i < petalas * 2; i++) {
    const a = (Math.PI * i) / petalas - Math.PI / 2, rr = i % 2 ? r * 0.86 : r;
    pts.push(`${(60 + rr * Math.cos(a)).toFixed(1)} ${(60 + rr * Math.sin(a)).toFixed(1)}`);
  }
  return <path d={`M${pts.join('L')}Z`} fill={fill} stroke={contorno} strokeWidth={2.4} strokeLinejoin="round" />;
}

/** Medalhão redondo de metal com aro, miolo e (opcional) diamante facetado no centro. */
export function Medalhao({ aro, miolo, contorno, facetada, gema }: { aro: string; miolo: string; contorno: string; facetada?: boolean; gema: [string, string, string] }) {
  return (
    <g>
      <circle cx={60} cy={60} r={34} fill={aro} stroke={contorno} strokeWidth={2.6} />
      <circle cx={60} cy={60} r={25} fill={miolo} stroke={contorno} strokeWidth={1.8} />
      {facetada
        ? <g stroke={contorno} strokeWidth={1.4} strokeLinejoin="round">
            <path d="M60 42L74 60L60 78L46 60Z" fill={gema[1]} />
            <path d="M60 42L74 60H46Z" fill={gema[0]} />
            <path d="M60 42L66 60L60 78L54 60Z" fill="#FFFFFF" opacity={0.35} />
          </g>
        : <path d="M60 46l4.2 8.6 9.4 1.4-6.8 6.6 1.6 9.4-8.4-4.4-8.4 4.4 1.6-9.4-6.8-6.6 9.4-1.4z" fill={gema[0]} stroke={contorno} strokeWidth={1.6} strokeLinejoin="round" />}
    </g>
  );
}

/** Gema grande: losango facetado ou hexágono facetado, com reflexo branco. */
export function GemaFacetada({ tons, contorno, forma }: { tons: [string, string, string]; contorno: string; forma: 'losango' | 'hex' }) {
  const [c, m, e] = tons;
  if (forma === 'hex') return (
    <g stroke={contorno} strokeWidth={2} strokeLinejoin="round">
      <path d="M60 30L86 45V75L60 90L34 75V45Z" fill={m} />
      <path d="M60 30L86 45L60 52L34 45Z" fill={c} />
      <path d="M34 45L60 52V90L34 75Z" fill={m} />
      <path d="M86 45L60 52V90L86 75Z" fill={e} />
      <path d="M44 44L58 36" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" opacity={0.8} />
    </g>
  );
  return (
    <g stroke={contorno} strokeWidth={2} strokeLinejoin="round">
      <path d="M60 26L88 60L60 94L32 60Z" fill={m} />
      <path d="M60 26L88 60H32Z" fill={c} />
      <path d="M60 26L72 60L60 94L48 60Z" fill="#FFFFFF" opacity={0.25} />
      <path d="M88 60L60 94L72 60Z" fill={e} />
      <path d="M42 56L56 36" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" opacity={0.8} />
    </g>
  );
}

export function Perola({ fill, contorno, acento }: { fill: string; contorno: string; acento?: string }) {
  return (
    <g>
      <circle cx={60} cy={60} r={24} fill={fill} stroke={contorno} strokeWidth={2.2} />
      {acento && <circle cx={60} cy={60} r={24} fill={acento} opacity={0.18} />}
      <ellipse cx={52} cy={50} rx={8} ry={5} fill="#FFFFFF" opacity={0.85} transform="rotate(-30 52 50)" />
    </g>
  );
}

/** Dois cristais pequenos, um de cada lado. */
export function Cristais({ fill, contorno }: { fill: string; contorno: string }) {
  return (
    <g fill={fill} stroke={contorno} strokeWidth={1.8} strokeLinejoin="round">
      <path d="M18 60L26 48L34 60L26 72Z" /><path d="M102 60L94 48L86 60L94 72Z" />
    </g>
  );
}

/** Quatro pontas (cima, baixo, diagonais altas) saindo da moldura. */
export function Pontas({ fill, contorno }: { fill: string; contorno: string }) {
  return (
    <g fill={fill} stroke={contorno} strokeWidth={1.8} strokeLinejoin="round">
      <path d="M60 4L67 20H53Z" /><path d="M60 116L53 100H67Z" />
      <path d="M24 22L38 28L30 36Z" /><path d="M96 22L90 36L82 28Z" />
    </g>
  );
}

/** Escudo largo atrás de tudo (divisões mais altas). */
export function EscudoLiga({ fill, contorno }: { fill: string; contorno: string }) {
  return <path d="M60 10L98 24V62C98 88 80 104 60 112C40 104 22 88 22 62V24Z" fill={fill} stroke={contorno} strokeWidth={2.4} strokeLinejoin="round" />;
}
