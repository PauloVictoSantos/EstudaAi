'use client';
// Treino de um ponto fraco (seção 11.4): 10 exercícios (gerados ou variações) só daquela habilidade.
import { use } from 'react';
import { Icon } from '@/components/Icon';
import { SessaoPagina } from '@/components/trilha/SessaoPagina';

export default function TreinoPage({ params }: { params: Promise<{ habilidade: string }> }) {
  const habilidade = decodeURIComponent(use(params).habilidade);
  const fracos = habilidade === 'fracos'; // treino personalizado: as habilidades fracas, no nível de cada uma
  const m = habilidade.split('.')[0];
  const cor = fracos ? 'var(--color-accent)' : `var(--${m})`;
  return (
    <SessaoPagina tipo="treino" refId={habilidade} sair="/progresso" cor={cor} rotulo="TREINAR (10 EXERCÍCIOS)" tituloFim={() => 'Treino concluído!'}
      intro={
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span style={{ display: 'grid', placeItems: 'center', width: 64, height: 64, borderRadius: 18, background: cor, color: 'var(--texto-sobre-materia)' }}><Icon name="target" size={32} /></span>
          <h1 style={{ margin: 0, fontSize: 28 }}>{fracos ? 'Treino dos pontos fracos' : 'Treino'}</h1>
          <p style={{ margin: 0 }}>{fracos ? 'Exercícios das habilidades em que você mais erra, no nível certo para você agora.' : <>Habilidade <code>{habilidade}</code>.</>} Os exercícios gerados vêm com números novos a cada vez.</p>
        </div>
      } />
  );
}
