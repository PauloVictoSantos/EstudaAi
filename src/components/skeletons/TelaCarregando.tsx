'use client';
// Moldura do loading.tsx de cada rota: a navegação real (AppShell, ou FocoShell nas telas de foco) com o
// esqueleto do conteúdo, para a troca de rota nunca parecer travada nem mostrar tela em branco.
import type { ReactNode } from 'react';
import { AppShell, FocoShell } from '@/components/AppShell';
import { Carregando } from './index';

export function TelaCarregando({ children, largura = 720, foco = false, rotulo }: { children: ReactNode; largura?: number; foco?: boolean; rotulo?: string }) {
  const corpo = <Carregando rotulo={rotulo}>{children}</Carregando>;
  if (foco) return <FocoShell>{corpo}</FocoShell>;
  return <AppShell><main className="page" style={{ maxWidth: largura, width: '100%' }}>{corpo}</main></AppShell>;
}
