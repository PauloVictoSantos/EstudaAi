'use client';
// Erro inesperado numa tela: Gota triste, "Tentar de novo" (refaz a tela) e "Ir para o início".
import { useEffect } from 'react';
import Link from 'next/link';
import { Gota } from '@/components/jogo/Gota';

export default function ErroTela({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <main role="alert" style={{ flex: 1, minHeight: '100dvh', display: 'grid', placeItems: 'center', padding: 24 }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, textAlign: 'center', maxWidth: 420 }}>
        <Gota humor="triste" size={140} decorativa />
        <h1 style={{ margin: 0, fontSize: 28, lineHeight: '36px', fontWeight: 900, color: 'var(--text-heading)' }}>Algo deu errado</h1>
        <p style={{ margin: 0, fontSize: 16, lineHeight: '24px', fontWeight: 600, color: 'var(--text-secondary)' }}>
          Seu progresso está salvo. Tente de novo; se continuar, volte para o início e abra a tela outra vez.
        </p>
        {error.digest && <code style={{ fontSize: 12, color: 'var(--text-disabled)' }}>código {error.digest}</code>}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%', marginTop: 8 }}>
          <button type="button" className="btn btn-primary btn-lg btn-block" onClick={reset}>Tentar de novo</button>
          <Link href="/hoje" className="btn btn-secondary btn-lg btn-block">Ir para o início</Link>
        </div>
      </div>
    </main>
  );
}
