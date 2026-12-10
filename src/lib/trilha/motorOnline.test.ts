// Motor online: a conclusão não pode se perder por falha de rede (respostas reenviadas, conclusão repetida e keepalive).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { criarMotorOnline, type SessaoOnline } from './motorOnline';

const sessao: SessaoOnline = { execucaoId: 'e1', tipo: 'licao', itens: [{ slot: 0 }, { slot: 1 }] as unknown as SessaoOnline['itens'] };
const ok = (corpo: unknown) => new Response(JSON.stringify(corpo), { status: 200 });
const semRede = () => Promise.reject(new TypeError('Failed to fetch'));
const corpoDe = (init?: RequestInit) => JSON.parse(String(init?.body));

afterEach(() => { vi.unstubAllGlobals(); });

describe('motor online: salvar a conclusão', () => {
  it('resposta que não chegou (sem internet) é reenviada antes de concluir; a conclusão vai com keepalive', async () => {
    const chamadas: { url: string; init?: RequestInit }[] = [];
    let quedas = 3; // a 1ª resposta falha nas 3 tentativas
    vi.stubGlobal('fetch', vi.fn((url: string, init?: RequestInit) => {
      chamadas.push({ url, init });
      if (url.endsWith('/responder') && corpoDe(init).slot === 0 && quedas-- > 0) return semRede();
      return Promise.resolve(ok(url.endsWith('/concluir') ? { concluida: true, xp: 10, acertos: 2, total: 2, precisao: 1, minutos: 1, tipo: 'licao' } : { correto: true, final: true, combo: 1 }));
    }));
    const falhas: string[] = [];
    const m = criarMotorOnline(sessao, { aoConfirmar: () => {}, aoFalhar: msg => falhas.push(msg) }, { esperar: () => Promise.resolve() });
    await m.responder(0, { indice: 0 }, 0, 1).catch(() => {});
    await m.responder(1, { indice: 0 }, 0, 1).catch(() => {});
    const r = await m.concluir({ pulados: [] });
    expect(r).toMatchObject({ concluida: true });
    const ordem = chamadas.map(c => c.url.endsWith('/concluir') ? 'concluir' : `responder:${corpoDe(c.init).slot}`);
    // a resposta 0 chegou (4ª tentativa) antes da conclusão
    expect(ordem.lastIndexOf('responder:0')).toBeLessThan(ordem.indexOf('concluir'));
    expect(chamadas.find(c => c.url.endsWith('/concluir'))!.init!.keepalive).toBe(true);
  });

  it('a conclusão é repetida se a rede cair, e não repete em erro do pedido (4xx)', async () => {
    let quedas = 2;
    const f = vi.fn((url: string) => url.endsWith('/concluir') && quedas-- > 0 ? semRede() : Promise.resolve(ok({ concluida: true })));
    vi.stubGlobal('fetch', f);
    const m = criarMotorOnline(sessao, { aoConfirmar: () => {}, aoFalhar: () => {} }, { esperar: () => Promise.resolve() });
    await expect(m.concluir()).resolves.toMatchObject({ concluida: true });
    expect(f).toHaveBeenCalledTimes(3);

    const g = vi.fn(() => Promise.resolve(new Response(JSON.stringify({ error: 'NOT_FOUND', message: 'x' }), { status: 404 })));
    vi.stubGlobal('fetch', g);
    const m2 = criarMotorOnline(sessao, { aoConfirmar: () => {}, aoFalhar: () => {} }, { esperar: () => Promise.resolve() });
    await expect(m2.concluir()).rejects.toMatchObject({ status: 404 });
    expect(g).toHaveBeenCalledTimes(1);
  });
});
