import { TelaCarregando } from '@/components/skeletons/TelaCarregando';
import { InglesSkeleton } from '@/components/skeletons/telas';

export default function Loading() {
  return <TelaCarregando largura={960}><InglesSkeleton /></TelaCarregando>;
}
