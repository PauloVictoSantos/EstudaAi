import Link from 'next/link';
import { Gota } from '@/components/jogo/Gota';

// Página não encontrada (404): Gota pensativa e caminhos de volta.
export default function NaoEncontrada() {
  return (
    <main style={{ flex: 1, minHeight: '100dvh', display: 'grid', placeItems: 'center', padding: 24 }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, textAlign: 'center', maxWidth: 420 }}>
        <Gota humor="pensativo" size={140} decorativa />
        <span style={{ fontSize: 13, fontWeight: 900, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Erro 404</span>
        <h1 style={{ margin: 0, fontSize: 28, lineHeight: '36px', fontWeight: 900, color: 'var(--text-heading)' }}>Essa página não existe</h1>
        <p style={{ margin: 0, fontSize: 16, lineHeight: '24px', fontWeight: 600, color: 'var(--text-secondary)' }}>O link pode estar errado ou a página mudou de lugar.</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%', marginTop: 8 }}>
          <Link href="/hoje" className="btn btn-primary btn-lg btn-block">Ir para o início</Link>
          <Link href="/trilha" className="btn btn-secondary btn-lg btn-block">Abrir a trilha</Link>
        </div>
      </div>
    </main>
  );
}
