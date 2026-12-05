import { rota } from '@/lib/api';
import { usoIA } from '@/lib/ia';

/** Contador de uso de IA do aluno hoje (por recurso) e se a IA está disponível. */
export const GET = rota(async x => usoIA(x.user._id));
