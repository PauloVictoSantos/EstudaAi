import { TelaCarregando } from '@/components/skeletons/TelaCarregando';
import { AdminSkeleton } from '@/components/skeletons/telas';

export default function Loading() {
  return <TelaCarregando largura={1100}><AdminSkeleton /></TelaCarregando>;
}
