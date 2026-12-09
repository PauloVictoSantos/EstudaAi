'use client';
// Último recurso: erro no próprio layout. Sem CSS do app, então estilos inline e cores fixas do DS.
export default function ErroGeral({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="pt-BR">
      <body style={{ margin: 0, minHeight: '100dvh', display: 'grid', placeItems: 'center', fontFamily: 'Nunito, system-ui, sans-serif', background: '#FFFFFF', color: '#4B4B4B' }}>
        <div role="alert" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, textAlign: 'center', maxWidth: 420, padding: 24 }}>
          <h1 style={{ margin: 0, fontSize: 28, fontWeight: 900, color: '#2E2E2E' }}>O EstudaAI não abriu</h1>
          <p style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Seu progresso está salvo. Recarregue a página para tentar de novo.</p>
          <button type="button" onClick={reset} style={{ height: 52, padding: '0 24px', border: 'none', borderRadius: 12, background: '#58CC02', color: '#1E4000', boxShadow: '0 4px 0 #58A700', fontSize: 16, fontWeight: 800, textTransform: 'uppercase', cursor: 'pointer' }}>Tentar de novo</button>
        </div>
      </body>
    </html>
  );
}
