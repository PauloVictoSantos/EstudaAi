import { TelaCarregando } from '@/components/skeletons/TelaCarregando';
import { QuestaoTelaSkeleton } from '@/components/skeletons/telas';

export default function Loading() {
  return <TelaCarregando largura={760}><QuestaoTelaSkeleton figura /></TelaCarregando>;
}
