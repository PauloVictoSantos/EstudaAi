import { NextResponse } from 'next/server';
import { ObjectId } from '@/lib/db';
import { criarCtx } from '@/lib/gamificacao/motor';
import { diaDaSemana } from '@/lib/gamificacao/regras';
import { enviarPara, pushCols, pushConfigurado, type Notificacao } from '@/lib/push';

// Chamado a cada ~15 min (GitHub Actions, .github/workflows/lembretes.yml) com "Authorization: Bearer CRON_SECRET".
// Para cada aluno com notificações ligadas, no fuso dele:
//  - "lembrete": a partir do horário escolhido em Configurações, se ainda não estudou hoje;
//  - "fogo": às 21h, se tem sequência e ainda não estudou hoje (o fogo apaga à meia-noite… ou na virada do dia).
// Cada tipo vai no máximo 1 vez por dia; dia de folga não recebe nada.
const HORA_FOGO = '21:00';
export const maxDuration = 60;

const hhmm = (agora: Date, fuso: string) => new Intl.DateTimeFormat('en-GB', { timeZone: fuso, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(agora);

export async function GET(req: Request) {
  const segredo = process.env.CRON_SECRET;
  if (!segredo || req.headers.get('authorization') !== `Bearer ${segredo}`) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  if (!pushConfigurado()) return NextResponse.json({ error: 'PUSH_OFF', message: 'VAPID não configurado.' }, { status: 503 });

  const { users, subs, envios } = await pushCols();
  const ids = (await subs.distinct('userId')) as ObjectId[];
  const agora = new Date();
  const resumo = { alunos: ids.length, enviados: 0, pulados: 0 };

  for (const u of await users.find({ _id: { $in: ids } }).toArray()) {
    const x = await criarCtx(u, agora);
    const { c, dia, prefs } = x;
    if (prefs.folga != null && diaDaSemana(dia) === prefs.folga) { resumo.pulados++; continue; }
    const hoje = await c.atividade.findOne({ userId: u._id, dia }, { projection: { conta: 1 } });
    if (hoje?.conta) { resumo.pulados++; continue; }
    const hora = hhmm(agora, prefs.fuso);
    // madrugada antes da virada ainda é "ontem": não manda nada
    if (hora < String(prefs.virada).padStart(2, '0') + ':00') { resumo.pulados++; continue; }
    const st = await c.stats.findOne({ _id: u._id }, { projection: { seq: 1 } });
    const seq = st?.seq ?? 0;

    const fila: [string, Notificacao][] = [];
    if (seq > 0 && hora >= HORA_FOGO) fila.push(['fogo', { titulo: `Seu fogo de ${seq} ${seq === 1 ? 'dia' : 'dias'} está em risco 🔥`, corpo: 'Uma lição rápida hoje mantém a sequência acesa.', url: '/hoje', tag: 'lembrete' }]);
    else if (hora >= prefs.lembrete) fila.push(['lembrete', { titulo: 'Hora de estudar! 📚', corpo: seq > 0 ? `Mantenha seu fogo de ${seq} ${seq === 1 ? 'dia' : 'dias'}: o plano de hoje está pronto.` : 'Seu plano de hoje está pronto. Um pouco todo dia já faz diferença.', url: '/hoje', tag: 'lembrete' }]);

    for (const [tipo, n] of fila) {
      // marca antes de enviar: se duas execuções se cruzarem, só uma envia
      try { await envios.insertOne({ _id: new ObjectId(), userId: u._id, dia, tipo, em: agora }); }
      catch (e) { if ((e as { code?: number }).code === 11000) continue; throw e; }
      if (tipo === 'fogo') await envios.updateOne({ userId: u._id, dia, tipo: 'lembrete' }, { $setOnInsert: { _id: new ObjectId(), em: agora } }, { upsert: true });
      if (await enviarPara(u._id, n)) resumo.enviados++;
    }
  }
  return NextResponse.json(resumo);
}
