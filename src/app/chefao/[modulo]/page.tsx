'use client';
// Chefão do módulo (seção 5.8): 15 questões, ★ 11 · ★★ 13 · ★★★ 15. Errar não tira nada de você.
import { use, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { api } from '@/components/AppShell';
import { Icon } from '@/components/Icon';
import { SessaoPagina } from '@/components/trilha/SessaoPagina';

interface Mod { id: string; titulo: string; chefao: { status: string; estrelas: number } }

export default function ChefaoPage({ params }: { params: Promise<{ modulo: string }> }) {
  const { modulo } = use(params);
  const m = modulo.split('-')[0];
  const cor = `var(--${m})`;
  const [md, setMd] = useState<Mod | null>(null);
  useEffect(() => { api<{ materias: Record<string, Mod[]> }>(`/api/trilha?m=${m}`).then(d => setMd(d.materias[m]?.find(x => x.id === modulo) ?? null)).catch(() => {}); }, [m, modulo]);
  const intro = (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 14, paddingTop: 12 }}>
      <motion.span initial={{ scale: 0.6, rotate: -10 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 200, damping: 10 }}
        style={{ display: 'grid', placeItems: 'center', width: 120, height: 120, borderRadius: 32, background: cor, color: 'var(--texto-sobre-materia)', boxShadow: `0 10px 0 color-mix(in srgb, ${cor} 55%, #000)` }}>
        <Icon name="swords" size={60} />
      </motion.span>
      <h1 style={{ margin: 0, fontSize: 28 }}>Chefão · {md?.titulo ?? '…'}</h1>
      <p style={{ margin: 0, maxWidth: 440 }}>15 questões: 10 deste módulo e 5 de módulos anteriores. A vida do chefão cai a cada acerto.</p>
      <div style={{ display: 'flex', gap: 16, fontSize: 14 }}>
        {[[1, 11], [2, 13], [3, 15]].map(([e, n]) => <span key={e} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}><span style={{ color: 'var(--xp)' }}>{'★'.repeat(e)}</span><strong>{n} acertos</strong></span>)}
      </div>
      <p className="text-muted" style={{ margin: 0, fontSize: 13 }}>Precisa de pelo menos 1 estrela para abrir o próximo módulo. Sem estrela, você ganha uma revisão de reforço e tenta de novo amanhã.</p>
      {md && md.chefao.estrelas > 0 && <p style={{ margin: 0 }}>Seu recorde: <span style={{ color: 'var(--xp)' }}>{'★'.repeat(md.chefao.estrelas)}</span></p>}
    </div>
  );
  return <SessaoPagina tipo="chefao" refId={modulo} sair={`/trilha?m=${m}`} cor={cor} intro={intro} rotulo="ENFRENTAR O CHEFÃO" titulo={md?.titulo}
    tituloFim={r => (Number(r.estrelas) === 3 ? 'Chefão perfeito!' : Number(r.estrelas) > 0 ? 'Chefão vencido!' : 'Ele resistiu desta vez')} />;
}
