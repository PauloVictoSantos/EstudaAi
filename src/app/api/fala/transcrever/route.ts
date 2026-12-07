// Transcreve a fala do aluno (WAV curto) quando o reconhecimento do navegador não funciona (Android/APK, Firefox,
// iOS, reconhecedor "surdo"). Usa o Gemini só para transcrever: a nota continua sendo do compareSpeech.
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { rota } from '@/lib/api';
import { askJson, hasGemini, modelo } from '@/lib/gemini';

const IDIOMA: Record<string, string> = { en: 'inglês', es: 'espanhol', fr: 'francês' };
const Saida = z.object({ texto: z.string().max(400), alternativas: z.array(z.string().max(400)).max(4) });
const SAIDA_JSON = {
  type: 'object',
  properties: { texto: { type: 'string' }, alternativas: { type: 'array', items: { type: 'string' }, maxItems: 4 } },
  required: ['texto', 'alternativas'],
};

export const POST = rota(async (_x, req) => {
  if (!hasGemini()) return NextResponse.json({ error: 'Transcrição indisponível no servidor.', code: 'SEM_IA' }, { status: 503 });
  const fd = await req.formData().catch(() => null);
  const audio = fd?.get('audio');
  const lang = String(fd?.get('lang') ?? 'en-US');
  if (!(audio instanceof Blob) || audio.size < 1000) return { texto: '', alternativas: [] };
  if (audio.size > 1_500_000) return NextResponse.json({ error: 'Áudio longo demais.' }, { status: 413 });
  const idioma = IDIOMA[lang.slice(0, 2).toLowerCase()] ?? 'inglês';
  const bytes = new Uint8Array(await audio.arrayBuffer());
  const r = await askJson(Saida, SAIDA_JSON,
    `Você transcreve áudios curtos de estudantes brasileiros lendo uma frase em ${idioma}. Escreva exatamente o que foi dito, em ${idioma}, sem corrigir a pronúncia nem completar palavras que não foram ditas. Se não houver fala, devolva texto vazio. Em "alternativas", até 3 outras leituras plausíveis do mesmo áudio (pode ser vazio).`,
    ['Transcreva o áudio.', { image: bytes, mime: 'audio/wav' }],
    { model: modelo('rapido'), temperature: 0 });
  const texto = r.texto.trim();
  return { texto, alternativas: [texto, ...r.alternativas.map(a => a.trim())].filter((a, i, xs) => a && xs.indexOf(a) === i) };
});
