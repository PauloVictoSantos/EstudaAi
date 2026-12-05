'use client';
// Liga/desliga as notificações (Web Push) NESTE aparelho: pede permissão, inscreve no navegador e avisa o servidor.
import { useCallback, useEffect, useState } from 'react';
import { api } from './AppShell';
import { Icon } from './Icon';

type Estado = 'carregando' | 'sem-suporte' | 'sem-servidor' | 'bloqueado' | 'desligado' | 'ligado';

const chaveBytes = (b64: string) => {
  const s = atob((b64 + '='.repeat((4 - (b64.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(s, c => c.charCodeAt(0));
};
async function registro() {
  return (await navigator.serviceWorker.getRegistration()) ?? navigator.serviceWorker.register('/sw.js');
}

export function Notificacoes() {
  const [estado, setEstado] = useState<Estado>('carregando'), [chave, setChave] = useState<string | null>(null);
  const [msg, setMsg] = useState(''), [busy, setBusy] = useState(false);

  const ler = useCallback(async () => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator) || !('PushManager' in window) || typeof Notification === 'undefined') return setEstado('sem-suporte');
    try {
      const { chave } = await api<{ chave: string | null }>('/api/push');
      setChave(chave);
      if (!chave) return setEstado('sem-servidor');
      if (Notification.permission === 'denied') return setEstado('bloqueado');
      const sub = await (await registro()).pushManager.getSubscription();
      setEstado(sub && Notification.permission === 'granted' ? 'ligado' : 'desligado');
      // reenvia a inscrição (o navegador pode tê-la renovado)
      if (sub && Notification.permission === 'granted') api('/api/push', { method: 'POST', json: sub.toJSON() }).catch(() => {});
    } catch { setEstado('sem-suporte'); }
  }, []);
  useEffect(() => { ler(); }, [ler]);

  const ligar = async () => {
    if (!chave) return;
    setBusy(true); setMsg('');
    try {
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') { setEstado(perm === 'denied' ? 'bloqueado' : 'desligado'); setBusy(false); return; }
      const reg = await registro();
      await navigator.serviceWorker.ready;
      const sub = (await reg.pushManager.getSubscription()) ?? await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: chaveBytes(chave) });
      await api('/api/push', { method: 'POST', json: sub.toJSON() });
      setEstado('ligado'); setMsg('Notificações ligadas neste aparelho.');
    } catch (e) { setMsg(`Não deu para ligar: ${(e as Error).message}`); }
    setBusy(false);
  };
  const desligar = async () => {
    setBusy(true); setMsg('');
    try {
      const sub = await (await registro()).pushManager.getSubscription();
      if (sub) { await api('/api/push', { method: 'DELETE', json: { endpoint: sub.endpoint } }); await sub.unsubscribe(); }
      setEstado('desligado'); setMsg('Notificações desligadas neste aparelho.');
    } catch (e) { setMsg((e as Error).message); }
    setBusy(false);
  };
  const testar = async () => {
    setBusy(true); setMsg('');
    try { await api('/api/push/teste', { method: 'POST' }); setMsg('Enviada! Deve aparecer em alguns segundos.'); }
    catch (e) { setMsg((e as Error).message); }
    setBusy(false);
  };

  const texto: Record<Estado, string> = {
    carregando: 'Verificando…',
    'sem-suporte': 'Este navegador não recebe notificações. No iPhone, adicione o app à tela inicial e abra por lá.',
    'sem-servidor': 'As notificações ainda não foram configuradas no servidor.',
    bloqueado: 'Bloqueadas. Libere nas configurações do aparelho (Apps → EstudaAI → Notificações) ou do navegador.',
    desligado: 'Desligadas neste aparelho.',
    ligado: 'Ligadas neste aparelho.',
  };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <span className="text-muted" style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
        <Icon name={estado === 'ligado' ? 'circle-check' : 'info'} size={14} style={{ color: estado === 'ligado' ? 'var(--ok-forte)' : undefined }} />{texto[estado]}
      </span>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {estado === 'desligado' && <button className="btn btn-primary" onClick={ligar} disabled={busy}><Icon name="zap" size={14} />Ativar notificações</button>}
        {estado === 'ligado' && <>
          <button className="btn btn-secondary" onClick={testar} disabled={busy}><Icon name="send" size={14} />Enviar teste</button>
          <button className="btn btn-secondary" onClick={desligar} disabled={busy}>Desligar</button>
        </>}
      </div>
      {msg && <span role="status" style={{ fontSize: 13 }}>{msg}</span>}
    </div>
  );
}
