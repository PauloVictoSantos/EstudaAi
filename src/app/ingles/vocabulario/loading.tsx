import { TelaCarregando } from '@/components/skeletons/TelaCarregando';
import { RankingSkeleton } from '@/components/skeletons/telas';

export default function Loading() {
  return <TelaCarregando><RankingSkeleton /></TelaCarregando>;
}
