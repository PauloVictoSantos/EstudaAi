import { TelaCarregando } from '@/components/skeletons/TelaCarregando';
import { UsuarioSkeleton } from '@/components/skeletons/telas';

export default function Loading() {
  return <TelaCarregando><UsuarioSkeleton /></TelaCarregando>;
}
