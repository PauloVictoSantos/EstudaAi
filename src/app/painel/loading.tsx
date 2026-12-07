import { TelaCarregando } from '@/components/skeletons/TelaCarregando';
import { PainelSkeleton } from '@/components/skeletons/telas';

export default function Loading() {
  return <TelaCarregando largura={1100}><PainelSkeleton /></TelaCarregando>;
}
