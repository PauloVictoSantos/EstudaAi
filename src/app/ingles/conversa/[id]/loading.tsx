import { TelaCarregando } from '@/components/skeletons/TelaCarregando';
import { ConversaSkeleton } from '@/components/skeletons/telas';

export default function Loading() {
  return <TelaCarregando foco><ConversaSkeleton /></TelaCarregando>;
}
