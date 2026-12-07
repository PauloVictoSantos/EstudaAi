import { TelaCarregando } from '@/components/skeletons/TelaCarregando';
import { PainelSkeleton } from '@/components/skeletons/telas';

export default function Loading() {
  return <TelaCarregando largura={960}><PainelSkeleton /></TelaCarregando>;
}
