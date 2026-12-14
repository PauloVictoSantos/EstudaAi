import type { Metadata, Viewport } from 'next';
import { JetBrains_Mono, Nunito } from 'next/font/google';
import { Providers } from '@/components/Providers';
import 'katex/dist/katex.min.css';
import './ds-tokens.css';
import './globals.css';
import './trilha.css';
import './game.css';

// Fontes do DS (Tipografia): Nunito para a interface, JetBrains Mono para matemática, código e números alinhados.
const nunito = Nunito({ subsets: ['latin'], variable: '--font-nunito', weight: ['500', '600', '700', '800', '900'] });
const jetbrains = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains', weight: ['500', '700'] });

export const metadata: Metadata = {
  title: 'EstudaAI',
  description: 'Sua trilha de estudos: Matemática, Português, Programação e Inglês, e questões reais do ENEM.',
  manifest: '/manifest.json',
  icons: { icon: '/icon.svg', apple: '/icon-192.png' },
  appleWebApp: { capable: true, title: 'EstudaAI', statusBarStyle: 'default' },
};
// interactiveWidget: o botão principal sobe junto com o teclado virtual (seção 6.2)
export const viewport: Viewport = { themeColor: '#0B0F1A', width: 'device-width', initialScale: 1, interactiveWidget: 'resizes-content' };

// Aplica o tema e o tamanho de fonte salvos antes da pintura para não piscar.
const themeScript = `try{var d=document.documentElement;d.dataset.theme=localStorage.getItem('estudaai.theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');var f=localStorage.getItem('estudaai.fonte');if(f)d.style.setProperty('--escala',String(Number(f)/100));var a=localStorage.getItem('estudaai.tema');if(a){d.style.setProperty('--color-accent',a);d.style.setProperty('--g-user',a);d.dataset.corUsuario=''}}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${nunito.variable} ${jetbrains.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>
        <Providers>
          <div style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>{children}</div>
        </Providers>
      </body>
    </html>
  );
}
