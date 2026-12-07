'use client';
// Troca de rota dentro de /config: o layout (lista lateral, barra) fica; só o conteúdo vira esqueleto.
import { IosScreen } from '@/components/ios';
import { Carregando, GroupSkeleton } from '@/components/skeletons';

export default function Loading() {
  return <IosScreen><Carregando><div style={{ height: 96 }} /><GroupSkeleton linhas={3} footer /><GroupSkeleton linhas={2} footer /></Carregando></IosScreen>;
}
