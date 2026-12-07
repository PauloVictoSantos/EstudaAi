'use client';
// /config: no celular, a lista de categorias com título grande e busca; no desktop (painel dividido) a lista já
// está na lateral e aqui aparece o Perfil. Links antigos (/config#microfone…) vão para a subtela certa.
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { IosScreen, LargeTitleHeader } from '@/components/ios';
import { ListaCategorias } from '@/components/config/Categorias';
import { TelaPerfil } from '@/components/config/telas/Simples';

const DO_HASH: Record<string, string> = {
  perfil: 'perfil', estudo: 'estudo', plano: 'plano', ingles: 'ingles', lembretes: 'lembretes', notificacoes: 'lembretes',
  aparencia: 'aparencia', voz: 'voz', microfone: 'voz', ia: 'ia', app: 'android', android: 'android', offline: 'offline',
};

export default function ConfigPage() {
  const router = useRouter();
  useEffect(() => {
    const h = location.hash.slice(1);
    if (DO_HASH[h]) router.replace(`/config/${DO_HASH[h]}`);
  }, [router]);
  return (
    <>
      <div className="ios-so-celular" style={{ display: 'contents' }}>
        <IosScreen>
          <LargeTitleHeader titulo="Configurações" />
          <ListaCategorias />
        </IosScreen>
      </div>
      <div className="ios-so-desktop" style={{ display: 'contents' }}><TelaPerfil /></div>
    </>
  );
}
