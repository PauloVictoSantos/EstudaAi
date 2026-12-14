'use client';
// Estatísticas detalhadas (DS · 14), abertas a partir do Progresso.
import Link from 'next/link';
import { AppShell } from '@/components/AppShell';
import { Icon } from '@/components/Icon';
import { PainelProgresso } from '@/components/trilha/PainelProgresso';

export default function EstatisticasPage() {
  return (
    <AppShell>
      <div style={{ width: '100%', maxWidth: 720, margin: '0 auto', padding: '0 var(--space-4)', height: 56, display: 'flex', alignItems: 'center', gap: 4 }}>
        <Link href="/progresso" className="btn btn-ghost btn-icon" aria-label="Voltar para Progresso" style={{ marginLeft: -10 }}><Icon name="chevron-left" size={22} /></Link>
        <h1 style={{ margin: 0, fontSize: 22, lineHeight: '28px', fontWeight: 900, color: 'var(--text-heading)' }}>Estatísticas</h1>
      </div>
      <PainelProgresso />
    </AppShell>
  );
}
