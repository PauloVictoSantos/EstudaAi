import { NextResponse } from 'next/server';
import { rota } from '@/lib/api';
import { db } from '@/lib/db';
import { exportarDados } from '@/lib/lgpd/exportar';

/**
 * GET /api/me/exportar (SEC-002 §5, alias de POST /me/data-export): baixa um JSON com todos os dados do aluno.
 * Resposta imediata (a "resposta simplificada" do art. 19); não fica guardada em lugar nenhum.
 */
export const GET = rota(async x => {
  const dados = await exportarDados(await db(), x.user._id, x.agora);
  const nome = `estudaai-meus-dados-${x.agora.toISOString().slice(0, 10)}.json`;
  return new NextResponse(JSON.stringify(dados, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Content-Disposition': `attachment; filename="${nome}"`, 'Cache-Control': 'no-store' },
  });
});
