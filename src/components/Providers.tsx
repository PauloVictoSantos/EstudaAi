'use client';
import { useEffect } from 'react';
import { MotionConfig } from 'motion/react';
import { Celebracoes } from './trilha/Celebracoes';

export function Providers({ children }: { children: React.ReactNode }) {
  // PWA: o service worker guarda o esqueleto do app, as imagens das questões e o Pyodide (seção 6.8)
  useEffect(() => { navigator.serviceWorker?.register('/sw.js').catch(() => {}); }, []);
  return (
    <MotionConfig reducedMotion="user">
      {children}
      <Celebracoes />
    </MotionConfig>
  );
}
