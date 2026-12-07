// Vitrine dos emblemas (só fora de produção): todas as conquistas acesas/apagadas e as 10 divisões, em todos os tamanhos.
import { notFound } from 'next/navigation';
import { Vitrine } from './Vitrine';

export default function Page() {
  if (process.env.NODE_ENV === 'production') notFound();
  return <Vitrine />;
}
