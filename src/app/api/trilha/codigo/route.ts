import { z } from 'zod';
import { corpo, rota } from '@/lib/api';
import { revisarCodigo } from '@/lib/ia/trilha';
import { ErroTrilha } from '@/lib/trilha/servidor';

const Body = z.object({
  exercicioId: z.string().max(50),
  codigo: z.string().max(20000),
  tentativa: z.number().int().min(1).max(20),
  resultado: z.object({ saida: z.string().max(20000).default(''), erro: z.unknown(), testes: z.array(z.object({ teste: z.string(), ok: z.boolean(), msg: z.string().optional() })).max(50), tempoEsgotado: z.boolean().optional() }),
});

/** Revisão do Gemini depois de rodar os testes no navegador (seção 10.4). */
export const POST = rota(async (x, req) => {
  const b = await corpo(req, Body);
  const ex = await x.c.exercicios.findOne({ _id: b.exercicioId, tipo: 'codigo' });
  if (!ex) throw new ErroTrilha('NOT_FOUND', 'Exercício não encontrado.', 404);
  const visiveis = new Set((ex.publico.testes_visiveis ?? '').split('\n').map(s => s.trim()));
  // testes ocultos aparecem para a IA só como "teste oculto n" para ela não vazar o gabarito
  const res = b.resultado.testes.map((t, i) => `${t.ok ? '✓' : '✗'} ${visiveis.has(t.teste.trim()) ? t.teste : `teste oculto ${i + 1}`}${t.msg ? ` → ${t.msg}` : ''}`).join('\n');
  const erro = b.resultado.erro ? `\nErro ao executar: ${JSON.stringify(b.resultado.erro)}` : '';
  const passou = !b.resultado.erro && b.resultado.testes.length > 0 && b.resultado.testes.every(t => t.ok);
  return revisarCodigo({ userId: x.user._id, enunciado: ex.publico.enunciado ?? '', codigo: b.codigo, resultado: res + erro + (b.resultado.tempoEsgotado ? '\nTempo esgotado (5 s): provável laço infinito.' : '') + `\nSaída:\n${b.resultado.saida.slice(0, 1500)}`, tentativa: b.tentativa, passou });
});
