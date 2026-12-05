import { NextResponse } from 'next/server';
import { z } from 'zod';
import { corpo, rota } from '@/lib/api';
import { Binary } from '@/lib/db';
import { codigoDe, fotoUrl, social } from '@/lib/social';

const MAX_BYTES = 300 * 1024;
const Foto = z.object({ imagem: z.string().max(500_000) });
// confere a assinatura do arquivo, não só o que o cliente diz
const tipo = (b: Buffer) =>
  b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff ? 'image/jpeg'
  : b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) ? 'image/png'
  : b.subarray(0, 4).toString('latin1') === 'RIFF' && b.subarray(8, 12).toString('latin1') === 'WEBP' ? 'image/webp'
  : null;

/** Envia a foto de perfil (data URL já cortada e reduzida no aparelho). */
export const POST = rota(async (x, req) => {
  const { imagem } = await corpo(req, Foto);
  const m = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(imagem);
  const bytes = m ? Buffer.from(m[2], 'base64') : null;
  const mime = bytes ? tipo(bytes) : null;
  if (!bytes || !mime) return NextResponse.json({ error: 'INVALID_IMAGE', message: 'Envie uma imagem JPG, PNG ou WebP.' }, { status: 400 });
  if (bytes.length > MAX_BYTES) return NextResponse.json({ error: 'TOO_BIG', message: 'A foto ficou grande demais. Tente outra.' }, { status: 413 });
  const { users, avatares } = await social();
  const em = new Date();
  await avatares.updateOne({ _id: x.user._id }, { $set: { mime, data: new Binary(bytes), em } }, { upsert: true });
  await users.updateOne({ _id: x.user._id }, { $set: { fotoEm: em } });
  return { ok: true, foto: fotoUrl(await codigoDe(x.user), { ...x.user, fotoEm: em }) };
});

/** Remove a foto de perfil. */
export const DELETE = rota(async x => {
  const { users, avatares } = await social();
  await avatares.deleteOne({ _id: x.user._id });
  await users.updateOne({ _id: x.user._id }, { $set: { fotoEm: null } });
  return { ok: true };
});
