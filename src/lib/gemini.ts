// Cliente do Gemini (Google). Usado pela ingestão (leitura de páginas com texto corrompido), pelos scripts de
// conteúdo e pelo app (explicações, correções, tutor, conversa). Sem GEMINI_API_KEY tudo continua sem IA.
// Os modelos ficam em variáveis de ambiente (seção 10.1): troque o nome sem mexer no código.
import { ApiError, GoogleGenAI, type Content, type Part } from "@google/genai";
import type { z } from "zod";

export const hasGemini = () =>
  !!(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY);
export const geminiModel = () => process.env.GEMINI_MODEL || "gemini-2.5-flash";

/** rapido: correções e tutor · padrao: redação, foto, conversa, geração · forte: casos difíceis. */
export type NivelModelo = "rapido" | "padrao" | "forte";
export const modelo = (n: NivelModelo) =>
  process.env[`GEMINI_MODEL_${n.toUpperCase()}`] || geminiModel();

let client: GoogleGenAI | null = null;
export const ai = () =>
  (client ??= new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY,
  }));

/** Texto, ou bytes (imagem, áudio) com o tipo MIME. */
export type Input = string | { image: Buffer | Uint8Array; mime: string };
export interface Uso { modelo: string; tokensEntrada: number; tokensSaida: number; latenciaMs: number; ok: boolean }

export const toParts = (input: Input[]): Part[] =>
  input.map((i) =>
    typeof i === "string"
      ? { text: i }
      : { inlineData: { mimeType: i.mime, data: Buffer.from(i.image).toString("base64") } }
  );

const usoDe = (m: string, t0: number, u: { promptTokenCount?: number; candidatesTokenCount?: number; thoughtsTokenCount?: number } | undefined, ok: boolean): Uso => ({
  modelo: m, latenciaMs: Date.now() - t0, ok,
  tokensEntrada: u?.promptTokenCount ?? 0,
  tokensSaida: (u?.candidatesTokenCount ?? 0) + (u?.thoughtsTokenCount ?? 0),
});

/**
 * Uma chamada com resposta JSON validada pelo schema. Repete em erro do servidor; se o JSON vier inválido,
 * tenta mais uma vez avisando o modelo do erro (seção 10.2).
 */
export async function askJson<T>(
  schema: z.ZodType<T>,
  jsonSchema: Record<string, unknown>,
  system: string,
  input: Input[],
  opts: { temperature?: number; model?: string; onUso?: (u: Uso) => void | Promise<void> } = {}
): Promise<T> {
  const m = opts.model ?? geminiModel();
  const contents: Content[] = [{ role: "user", parts: toParts(input) }];
  let invalidas = 0;
  for (let attempt = 0; ; attempt++) {
    const t0 = Date.now();
    try {
      const res = await ai().models.generateContent({
        model: m,
        contents,
        config: {
          systemInstruction: system,
          responseMimeType: "application/json",
          responseJsonSchema: jsonSchema,
          temperature: opts.temperature ?? 0.2,
        },
      });
      let data: unknown, erro = "";
      try { data = JSON.parse(res.text ?? ""); } catch { erro = "a resposta não é um JSON válido"; }
      const parsed = erro ? null : schema.safeParse(data);
      if (parsed && !parsed.success) erro = parsed.error.issues.slice(0, 3).map(i => `${i.path.join(".")}: ${i.message}`).join("; ");
      await opts.onUso?.(usoDe(m, t0, res.usageMetadata, !erro));
      if (parsed?.success) return parsed.data;
      if (invalidas++ >= 1) throw new Error(`LLM_INVALID_OUTPUT: ${erro}`);
      contents.push({ role: "model", parts: [{ text: res.text ?? "" }] }, { role: "user", parts: [{ text: `Sua resposta não seguiu o schema (${erro}). Responda de novo, somente com o JSON válido.` }] });
    } catch (e) {
      const retryable = e instanceof ApiError && (e.status >= 500 || e.status === 429);
      if (!retryable || attempt >= 3) throw e;
      await new Promise((r) => setTimeout(r, 2000 * 2 ** attempt));
    }
  }
}

/** Resposta em texto, em streaming (conversa em inglês). */
export async function* askStream(system: string, contents: Content[], opts: { temperature?: number; model?: string; onUso?: (u: Uso) => void | Promise<void> } = {}) {
  const m = opts.model ?? geminiModel(), t0 = Date.now();
  const stream = await ai().models.generateContentStream({ model: m, contents, config: { systemInstruction: system, temperature: opts.temperature ?? 0.7 } });
  let ultimo: Parameters<typeof usoDe>[2];
  for await (const chunk of stream) {
    if (chunk.usageMetadata) ultimo = chunk.usageMetadata;
    if (chunk.text) yield chunk.text;
  }
  await opts.onUso?.(usoDe(m, t0, ultimo, true));
}

export const S = {
  str: { type: "string" },
  int: { type: "integer" },
  num: { type: "number" },
  bool: { type: "boolean" },
  obj: (props: Record<string, unknown>, required = Object.keys(props)) => ({
    type: "object",
    properties: props,
    required,
  }),
  arr: (items: unknown) => ({ type: "array", items }),
  enum: (values: string[]) => ({ type: "string", enum: values }),
};
