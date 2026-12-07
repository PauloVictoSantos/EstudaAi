import { TelaCarregando } from '@/components/skeletons/TelaCarregando';
import { ProvaSkeleton } from '@/components/skeletons/telas';

export default function Loading() {
  return <TelaCarregando><ProvaSkeleton /></TelaCarregando>;
}
