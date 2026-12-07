'use client';
// Linhas de notificações no estilo iOS. A lógica (permissão, inscrição Web Push, teste, desligar) é a mesma de
// components/Notificacoes.tsx, que agora expõe o hook useNotificacoes.
import { ButtonRow, Row } from '@/components/ios';
import { useNotificacoes } from '@/components/Notificacoes';
import { useConfig } from './contexto';

export function BotaoNotificacoes() {
  const { setNotificacoes } = useConfig();
  const n = useNotificacoes(v => setNotificacoes(v));
  return (
    <>
      <Row rotulo="Notificações" valor={n.selo} />
      {n.estado === 'desligado' && <ButtonRow onClick={n.ligar} disabled={n.busy}>Ativar notificações</ButtonRow>}
      {n.estado === 'ligado' && <>
        <ButtonRow onClick={n.testar} disabled={n.busy}>Enviar teste</ButtonRow>
        <ButtonRow onClick={n.desligar} disabled={n.busy} perigo>Desligar neste aparelho</ButtonRow>
      </>}
      {n.ajuda && <div className="ios-row" style={{ fontSize: '0.875rem', color: 'var(--ios-text-2)', padding: '11px 16px' }}>{n.ajuda}</div>}
      {n.msg && <div className="ios-row" role="status" style={{ fontSize: '0.875rem', padding: '11px 16px' }}>{n.msg}</div>}
    </>
  );
}
