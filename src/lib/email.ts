import 'server-only';

/**
 * Envia e-mail pela API do Resend (https://resend.com), sem dependência extra.
 * Variáveis: RESEND_API_KEY e EMAIL_FROM (ex.: "EstudaAI <nao-responda@seudominio.com>").
 * Sem RESEND_API_KEY (desenvolvimento), só escreve o e-mail no console do servidor.
 */
export async function enviarEmail(para: string, assunto: string, texto: string, html: string): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    if (process.env.NODE_ENV === 'production') throw new Error('Envio de e-mail não configurado (RESEND_API_KEY).');
    console.log(`\n[e-mail para ${para}] ${assunto}\n${texto}\n`);
    return;
  }
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from: process.env.EMAIL_FROM || 'EstudaAI <onboarding@resend.dev>', to: [para], subject: assunto, text: texto, html }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Falha ao enviar e-mail (${res.status}): ${await res.text().catch(() => '')}`);
}
