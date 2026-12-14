// Formato das respostas que o navegador envia (POST /api/trilha/responder). Um só schema para a rota e os testes:
// todo formato de RespostaAluno (publico.ts) precisa estar aqui, senão a correção local acerta e o salvamento falha.
import { z } from 'zod';

const texto = z.string().max(300);
export const RespostaSchema = z.union([
  z.object({ pular: z.literal(true) }),
  z.object({ indice: z.number().int().min(0).max(9) }),
  // escolha com várias respostas certas
  z.object({ indices: z.array(z.number().int().min(0).max(9)).min(1).max(10) }),
  // fala: o texto escolhido + as outras alternativas do reconhecedor e o rigor do aluno (lacuna e numérica usam só `valor`)
  z.object({ valor: texto, alternativas: z.array(texto).max(5).optional(), rigor: z.enum(['tolerante', 'normal', 'rigido']).optional() }),
  z.object({ ordem: z.array(texto).max(20) }),
  z.object({ pares: z.array(texto).max(12) }),
  z.object({ classificacao: z.array(z.tuple([texto, z.number().int().min(0).max(9)])).max(12) }),
  // plano cartesiano: pontos marcados (coordenadas inteiras)
  z.object({ pontos: z.array(z.tuple([z.number().int().min(-20).max(20), z.number().int().min(-20).max(20)])).min(1).max(6) }),
  // gráfico de barras: o valor de cada barra, na ordem dos rótulos
  z.object({ valores: z.array(z.number().min(0).max(1e9)).min(1).max(8) }),
  z.object({ lembrou: z.boolean() }),
  z.object({ codigo: z.string().max(20000), resultado: z.object({ testes: z.array(z.object({ ok: z.boolean() }).passthrough()).max(50), erro: z.unknown(), tempoEsgotado: z.boolean().optional() }).passthrough() }),
  z.object({ texto: z.string().max(5000), imagem: z.object({ base64: z.string().max(6_000_000), mime: z.enum(['image/jpeg', 'image/png', 'image/webp']) }).optional() }),
]);

export const CorpoResponder = z.object({
  execucaoId: z.string(), slot: z.number().int().min(0).max(200), resposta: RespostaSchema,
  dicas: z.number().int().min(0).max(5).default(0), rodada: z.number().int().min(1).max(50).default(1),
  /** tempo até responder, em ms (desempenho e adaptação); limitado a 1 h */
  tempoMs: z.number().int().min(0).max(3_600_000).optional(),
});
