'use client';
// Moldura das subtelas de /config: título grande com "‹ Configurações", esqueleto no formato dos grupos enquanto
// as preferências carregam e erro com "Tentar de novo" se falhar.
import type { ReactNode } from 'react';
import { IosScreen, LargeTitleHeader } from '@/components/ios';
import { ComEsqueleto, GroupSkeleton } from '@/components/skeletons';
import { useConfig, type Prefs } from './contexto';

export function Subtela({ titulo, grupos = [3], acao, children, semPrefs }: {
  titulo: string; grupos?: number[]; acao?: ReactNode; children: (p: Prefs) => ReactNode;
  /** a tela não depende das preferências (mostra já) */
  semPrefs?: boolean;
}) {
  const { p, erro, recarregar } = useConfig();
  return (
    <IosScreen>
      <LargeTitleHeader titulo={titulo} anterior={{ rotulo: 'Configurações', href: '/config' }} acao={p ? acao : undefined} />
      {semPrefs ? children(p as Prefs) : (
        <ComEsqueleto carregando={!p} erro={erro} tentar={recarregar} rotulo={`Carregando ${titulo.toLowerCase()}…`}
          esqueleto={grupos.map((n, i) => <GroupSkeleton key={i} linhas={n} footer />)}>
          {p && children(p)}
        </ComEsqueleto>
      )}
    </IosScreen>
  );
}
