import type { Metadata, Viewport } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import { Providers } from '@/components/Providers';
import 'katex/dist/katex.min.css';
import './globals.css';
import './trilha.css';
import './game.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const grotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-grotesk', weight: ['500', '700'] });

export const metadata: Metadata = {
  title: 'EstudaAI',
  description: 'Sua trilha de 5 anos: Matemática, Português, Programação e Inglês, e questões reais do ENEM.',
  manifest: '/manifest.json',
  icons: { icon: '/icon.svg', apple: '/icon-192.png' },
  appleWebApp: { capable: true, title: 'EstudaAI', statusBarStyle: 'default' },
};
// interactiveWidget: o botão principal sobe junto com o teclado virtual (seção 6.2)
export const viewport: Viewport = { themeColor: '#0B0F1A', width: 'device-width', initialScale: 1, interactiveWidget: 'resizes-content', viewportFit: 'cover' };

// Aplica o tema e o tamanho de fonte salvos antes da pintura para não piscar.
const themeScript = `try{var d=document.documentElement;d.dataset.theme=localStorage.getItem('estudaai.theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');var f=localStorage.getItem('estudaai.fonte');if(f)d.style.setProperty('--escala',String(Number(f)/100));var a=localStorage.getItem('estudaai.tema');if(a){d.style.setProperty('--color-accent',a);d.style.setProperty('--g-user',a);d.dataset.corUsuario=''}}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${grotesk.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>
        <Providers>
          <div style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>{children}</div>
        </Providers>
      </body>
    </html>
  );
}
