import { TelaCarregando } from '@/components/skeletons/TelaCarregando';
import { RedacaoSkeleton } from '@/components/skeletons/telas';

export default function Loading() {
  return <TelaCarregando largura={1100}><RedacaoSkeleton /></TelaCarregando>;
}
