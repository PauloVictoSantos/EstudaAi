import { TelaCarregando } from '@/components/skeletons/TelaCarregando';
import { TrilhaSkeleton } from '@/components/skeletons/telas';

export default function Loading() {
  return <TelaCarregando largura={1100}><TrilhaSkeleton /></TelaCarregando>;
}
