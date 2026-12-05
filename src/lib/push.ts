import 'server-only';
// Web Push (notificações no celular e no computador, inclusive no app Android).
// Chaves VAPID: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY e VAPID_SUBJECT (mailto:… ou https://…).
import webpush from 'web-push';
import { cols, ObjectId } from '@/lib/db';

export interface PushSubDoc {
  _id: ObjectId; userId: ObjectId; endpoint: string; keys: { p256dh: string; auth: string };
  criadoEm: Date; usadoEm: Date | null; agente: string | null;
}
export interface PushEnvioDoc { _id: ObjectId; userId: ObjectId; dia: string; tipo: string; em: Date }
export interface Notificacao { titulo: string; corpo: string; url?: string; tag?: string }

export const pushConfigurado = () => !!(process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY);
export const chavePublica = () => process.env.VAPID_PUBLIC_KEY ?? null;

let pronto = false;
function configurar() {
  if (pronto) return;
  if (!pushConfigurado()) throw new Error('Notificações não configuradas no servidor (VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY).');
  webpush.setVapidDetails(process.env.VAPID_SUBJECT || 'mailto:contato@estudaai.app', process.env.VAPID_PUBLIC_KEY!, process.env.VAPID_PRIVATE_KEY!);
  pronto = true;
}

let indices: Promise<unknown> | undefined;
export async function pushCols() {
  const c = await cols();
  const d = c.users.db;
  const subs = d.collection<PushSubDoc>('push_inscricoes'), envios = d.collection<PushEnvioDoc>('push_envios');
  indices ??= Promise.all([
    subs.createIndex({ endpoint: 1 }, { unique: true }),
    subs.createIndex({ userId: 1 }),
    envios.createIndex({ userId: 1, dia: 1, tipo: 1 }, { unique: true }),
    envios.createIndex({ em: 1 }, { expireAfterSeconds: 60 * 864e2 }), // guarda 60 dias
  ]).catch(e => { indices = undefined; throw e; });
  await indices;
  return { ...c, subs, envios };
}

/** Envia para todos os aparelhos do aluno. Apaga inscrições que o navegador já cancelou. Devolve quantos receberam. */
export async function enviarPara(userId: ObjectId, n: Notificacao): Promise<number> {
  configurar();
  const { subs } = await pushCols();
  const lista = await subs.find({ userId }).toArray();
  const corpo = JSON.stringify({ titulo: n.titulo, corpo: n.corpo, url: n.url ?? '/hoje', tag: n.tag });
  let ok = 0;
  await Promise.all(lista.map(async s => {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: s.keys }, corpo, { TTL: 6 * 3600, urgency: 'normal' });
      ok++;
      await subs.updateOne({ _id: s._id }, { $set: { usadoEm: new Date() } });
    } catch (e) {
      const st = (e as { statusCode?: number }).statusCode;
      if (st === 404 || st === 410) await subs.deleteOne({ _id: s._id }); // inscrição expirada ou app desinstalado
      else console.error('push falhou', st, (e as Error).message);
    }
  }));
  return ok;
}
