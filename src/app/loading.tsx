import { TelaCarregando } from '@/components/skeletons/TelaCarregando';
import { HojeSkeleton } from '@/components/skeletons/telas';

export default function Loading() {
  return <TelaCarregando><HojeSkeleton /></TelaCarregando>;
}
