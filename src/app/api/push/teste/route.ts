import { NextResponse } from 'next/server';
import { rota } from '@/lib/api';
import { enviarPara, pushConfigurado } from '@/lib/push';

/** Manda uma notificação de teste para os aparelhos do próprio aluno. */
export const POST = rota(async x => {
  if (!pushConfigurado()) return NextResponse.json({ error: 'PUSH_OFF', message: 'Notificações não configuradas no servidor.' }, { status: 503 });
  const n = await enviarPara(x.user._id, { titulo: 'EstudaAI', corpo: 'Tudo certo! É assim que o lembrete vai aparecer. 🔥', url: '/hoje', tag: 'teste' });
  if (!n) return NextResponse.json({ error: 'SEM_APARELHO', message: 'Nenhum aparelho recebeu. Ative as notificações neste aparelho e tente de novo.' }, { status: 404 });
  return { ok: true, aparelhos: n };
});
