'use client';
// Configurações no estilo "Ajustes do iOS". Cada subtela é uma rota (/config/estudo…): o "voltar" do navegador e do
// Android funciona e o link abre direto. Celular: a subtela entra empurrando da direita (350 ms) e a anterior anda
// 30% para a esquerda; voltar faz o inverso; arrastar da borda esquerda volta. Desktop (≥768px): painel dividido
// como no iPad, sem transição. Com "Reduzir animações", troca sem movimento. A lista volta na mesma rolagem.
import { Suspense, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutRouterContext } from 'next/dist/shared/lib/app-router-context.shared-runtime';
import { AnimatePresence, motion } from 'motion/react';
import { AppShell } from '@/components/AppShell';
import { IosScreen, LargeTitleHeader, profundidade, registrarNavegacao, voltar } from '@/components/ios';
import { ListaCategorias } from '@/components/config/Categorias';
import { ConfigProvider } from '@/components/config/contexto';
import { Toaster } from '@/components/ui/sonner';
import { useMotionSafe } from '@/lib/ui/motion';

/** Congela a árvore da rota que está saindo, para ela continuar na tela durante a animação. */
function Congelado({ children }: { children: ReactNode }) {
  const ctx = useContext(LayoutRouterContext);
  const congelado = useRef(ctx).current;
  return <LayoutRouterContext.Provider value={congelado}>{children}</LayoutRouterContext.Provider>;
}

const rolagens = new Map<string, number>();
const EASE = [0.2, 0.9, 0.3, 1] as const;
const variantes = {
  entra: (d: number) => ({ x: d > 0 ? '100%' : '-30%', zIndex: d > 0 ? 2 : 1 }),
  fica: { x: '0%', zIndex: 2, transition: { duration: 0.35, ease: EASE } },
  sai: (d: number) => ({ x: d > 0 ? '-30%' : '100%', zIndex: d > 0 ? 1 : 3, transition: { duration: 0.35, ease: EASE } }),
};

function Pilha({ children }: { children: ReactNode }) {
  const path = usePathname(), router = useRouter();
  const { reduzido } = useMotionSafe();
  const [desktop, setDesktop] = useState(false);
  const anterior = useRef(path), direcao = useRef(1);
  if (anterior.current !== path) { direcao.current = profundidade(path) >= profundidade(anterior.current) ? 1 : -1; anterior.current = path; }

  useEffect(() => {
    const mq = matchMedia('(min-width: 768px)'), f = () => setDesktop(mq.matches);
    f(); mq.addEventListener('change', f); return () => mq.removeEventListener('change', f);
  }, []);
  // pilha de navegação + rolagem: guarda a posição de cada tela e devolve ao voltar
  useEffect(() => {
    registrarNavegacao(path, (href, modo) => (modo === 'replace' ? router.replace(href, { scroll: false }) : router.push(href)));
    const y = direcao.current < 0 ? rolagens.get(path) : 0;
    requestAnimationFrame(() => requestAnimationFrame(() => window.scrollTo(0, y ?? 0)));
    let raf = 0;
    const f = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => rolagens.set(path, window.scrollY)); };
    addEventListener('scroll', f, { passive: true });
    return () => removeEventListener('scroll', f);
  }, [path, router]);
  // arrastar da borda esquerda para voltar (só no celular, nas subtelas)
  useEffect(() => {
    if (desktop || profundidade(path) < 2) return;
    let x0 = -1, y0 = 0;
    const ini = (e: TouchEvent) => { const t = e.touches[0]; x0 = t.clientX <= 24 ? t.clientX : -1; y0 = t.clientY; };
    const fim = (e: TouchEvent) => {
      if (x0 < 0) return; const t = e.changedTouches[0];
      if (t.clientX - x0 > 80 && Math.abs(t.clientY - y0) < 60 && !new URLSearchParams(location.search).has('escolher')) voltar('/config');
      x0 = -1;
    };
    addEventListener('touchstart', ini, { passive: true }); addEventListener('touchend', fim, { passive: true });
    return () => { removeEventListener('touchstart', ini); removeEventListener('touchend', fim); };
  }, [desktop, path]);

  if (desktop || reduzido) return <div className="ios-pilha">{children}</div>;
  return (
    <div className="ios-pilha">
      <AnimatePresence initial={false} mode="popLayout" custom={direcao.current}>
        <motion.div key={path} custom={direcao.current} variants={variantes} initial="entra" animate="fica" exit="sai" style={{ boxShadow: '-8px 0 24px rgba(0,0,0,0.06)' }}>
          <Congelado>{children}</Congelado>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default function ConfigLayout({ children }: { children: ReactNode }) {
  return (
    <AppShell>
      <ConfigProvider>
        <div className="ios-split">
          <nav className="ios-split-lado" aria-label="Categorias das configurações">
            <IosScreen>
              <LargeTitleHeader titulo="Configurações" />
              <Suspense><ListaCategorias lateral /></Suspense>
            </IosScreen>
          </nav>
          <div className="ios-split-main" id="ios-picker-alvo" style={{ position: 'relative', display: 'flex', flexDirection: 'column', minHeight: 'calc(100dvh - var(--top-h, 0px))' }}>
            <Suspense><Pilha>{children}</Pilha></Suspense>
          </div>
        </div>
      </ConfigProvider>
      <Toaster position="bottom-center" />
    </AppShell>
  );
}
