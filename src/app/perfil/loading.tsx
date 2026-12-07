import { TelaCarregando } from '@/components/skeletons/TelaCarregando';
import { PerfilSkeleton } from '@/components/skeletons/telas';

export default function Loading() {
  return <TelaCarregando largura={960}><PerfilSkeleton /></TelaCarregando>;
}
