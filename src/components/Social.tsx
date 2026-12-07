'use client';
import { Icon } from './Icon';
import { EmblemaLiga, LIGAS } from './Liga';

/** Selo da liga (divisão semanal, 1 Bronze … 10 Diamante): o emblema em escudo de Liga.tsx. */
export function Selo({ liga, size = 32, comNome = false }: { liga: string | null; size?: number; comNome?: boolean }) {
  const d = liga ? LIGAS.indexOf(liga as (typeof LIGAS)[number]) + 1 : 0;
  return (
    <span title={liga ? `Liga ${liga}` : 'Sem liga'} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 700, fontSize: 13 }}>
      <EmblemaLiga divisao={d || 1} size={size} bloqueada={!d} />
      {comNome && <span>{liga ?? 'Sem liga'}</span>}
    </span>
  );
}

/** Avatar: a foto (ou a inicial) com a moldura equipada. */
export function Avatar({ nome, moldura, foto, size = 44 }: { nome: string; moldura: string | null; foto?: string | null; size?: number }) {
  return (
    <span style={{ display: 'inline-block', padding: Math.max(2, size / 18), borderRadius: '50%', background: moldura ?? 'var(--line)', flex: 'none', lineHeight: 0 }}>
      {foto
        // eslint-disable-next-line @next/next/no-img-element -- foto servida pela API, já pequena
        ? <img src={foto} alt="" width={size} height={size} loading="lazy" style={{ display: 'block', width: size, height: size, borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--color-surface)', background: 'var(--line)' }} />
        : <span style={{ display: 'grid', placeItems: 'center', width: size, height: size, borderRadius: '50%', background: 'var(--color-accent)', color: '#fff', font: `700 ${Math.round(size * 0.42)}px/1 var(--font-heading)`, border: '2px solid var(--color-surface)' }}>
            {nome.slice(0, 1).toUpperCase()}
          </span>}
    </span>
  );
}

/** Corta a imagem no centro (quadrado) e reduz para 256×256 no próprio aparelho. Devolve uma data URL JPEG. */
export async function prepararFoto(arquivo: File, lado = 256): Promise<string> {
  const url = URL.createObjectURL(arquivo);
  try {
    const img = await new Promise<HTMLImageElement>((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => erro(new Error('Não consegui abrir essa imagem.')); i.src = url; });
    const m = Math.min(img.naturalWidth, img.naturalHeight);
    const cv = document.createElement('canvas'); cv.width = cv.height = lado;
    const g = cv.getContext('2d')!;
    g.fillStyle = '#fff'; g.fillRect(0, 0, lado, lado);
    g.drawImage(img, (img.naturalWidth - m) / 2, (img.naturalHeight - m) / 2, m, m, 0, 0, lado, lado);
    return cv.toDataURL('image/jpeg', 0.85);
  } finally { URL.revokeObjectURL(url); }
}
