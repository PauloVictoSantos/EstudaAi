import { diaIA } from '@/lib/ia';
import { rota } from '@/lib/api';
import { corrigirAudio } from '@/lib/ia/trilha';
import { avaliarConquistas, concederXP, incrementar, marcarDia, novidades } from '@/lib/gamificacao/motor';
import { XP } from '@/lib/gamificacao/regras';
import { ErroTrilha } from '@/lib/trilha/servidor';

const ACEITOS = ['audio/wav', 'audio/x-wav', 'audio/mpeg', 'audio/mp3', 'audio/ogg', 'audio/aac', 'audio/flac', 'audio/webm'];

/** Áudio para correção (seção 10.5): até 90 s, máx. 10 MB. O arquivo não é guardado: só o retorno. */
export const POST = rota(async (x, req) => {
  const form = await req.formData().catch(() => null);
  const arq = form?.get('audio');
  const tarefa = String(form?.get('tarefa') ?? 'Talk about yourself for one minute.').slice(0, 300);
  if (!(arq instanceof Blob)) throw new ErroTrilha('INVALID_INPUT', 'Envie o áudio.');
  if (arq.size > 10 * 1024 * 1024) throw new ErroTrilha('INVALID_INPUT', 'Áudio grande demais (máx. 10 MB).');
  const mime = arq.type.split(';')[0] || 'audio/wav';
  if (!ACEITOS.includes(mime)) throw new ErroTrilha('INVALID_INPUT', `Formato de áudio não aceito: ${mime}`);
  const buf = Buffer.from(await arq.arrayBuffer());
  const r = await corrigirAudio({ userId: x.user._id, audio: buf, mime: mime === 'audio/x-wav' ? 'audio/wav' : mime, tarefa, nivel: x.prefs.nivelIngles });
  const nov = novidades();
  const xp = await concederXP(x, { quantia: XP.audio, motivo: 'audio', fonteTipo: 'audio', fonteId: `${x.dia}:${await x.c.chamadasIA.countDocuments({ userId: x.user._id, recurso: 'audio', dia: diaIA(x.agora) })}`, materia: 'ing' }, nov);
  await incrementar(x, 'audios');
  await marcarDia(x, { ingles: true, minutos: 3 }, nov);
  await avaliarConquistas(x, 'conversa', nov);
  return { correcao: r, xp, novidades: nov };
});
