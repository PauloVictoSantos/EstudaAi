// Degradê linear curto (de cima-esquerda para baixo-direita por padrão). Os ids vêm de useId: únicos por instância.
export function Grad({ id, de, para, meio, x1 = 0, y1 = 0, x2 = 0.6, y2 = 1 }: { id: string; de: string; para: string; meio?: string; x1?: number; y1?: number; x2?: number; y2?: number }) {
  return (
    <linearGradient id={id} x1={x1} y1={y1} x2={x2} y2={y2}>
      <stop offset="0" stopColor={de} />
      {meio && <stop offset="0.5" stopColor={meio} />}
      <stop offset="1" stopColor={para} />
    </linearGradient>
  );
}

/** Ids únicos para um emblema: `g('moldura')` → "emb-r1-moldura". */
export const ids = (base: string) => (nome: string) => `emb${base.replace(/[^a-zA-Z0-9]/g, '')}-${nome}`;
