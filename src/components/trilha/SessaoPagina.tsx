'use client';
// Página de sessão genérica: introdução → Player → resumo. Usada por revisão, chefão, treino e vocabulário.
import { useState } from 'react';
import Link from 'next/link';
import { api, AppShell, atualizarStatus, FocoShell } from '@/components/AppShell';
import { AvisoSemEnergia } from '@/components/jogo/Raio';
import { Icon } from '@/components/Icon';
import { Player, type Resultado, type Sessao } from './Player';
import { Resumo } from './Resumo';

export function SessaoPagina({ tipo, refId, diaRuim, sair, cor, intro, tituloFim, rotulo = 'COMEÇAR', titulo, casca = false, podeComecar = true }: {
  tipo: Sessao['tipo']; refId?: string | null; diaRuim?: boolean; sair: string; cor: string; intro: React.ReactNode;
  tituloFim: (r: Resultado) => string; rotulo?: string; titulo?: string;
  /** introdução dentro da casca com navegação (abas como Revisão); a sessão em si é sempre tela de foco */
  casca?: boolean; podeComecar?: boolean;
}) {
  const [s, setS] = useState<Sessao | null>(null), [r, setR] = useState<Resultado | null>(null);
  const [erro, setErro] = useState(''), [carregando, setCarregando] = useState(false);
  const [semEnergia, setSemEnergia] = useState<{ mensagem: string; proximaRecarga: string | null } | null>(null);
  const comecar = async () => {
    setCarregando(true); setErro('');
    try { setS(await api<Sessao>('/api/trilha/execucao', { method: 'POST', json: { tipo, ref: refId ?? null, diaRuim } })); atualizarStatus(); }
    catch (e) {
      const x = e as Error & { code?: string; details?: { proximaRecarga?: string | null } };
      if (x.code === 'ENERGIA_INSUFICIENTE') { setSemEnergia({ mensagem: x.message, proximaRecarga: x.details?.proximaRecarga ?? null }); atualizarStatus(); }
      else setErro(x.message);
    }
    setCarregando(false);
  };
  if (r) return (
    <FocoShell sair="/hoje">
      <Resumo r={r} cor={cor} titulo={tituloFim(r)} subtitulo={titulo} acoes={<>
        <Link href="/hoje" className="btn-principal" style={{ ['--cor' as string]: cor }}>CONTINUAR O PLANO</Link>
        <button className="btn btn-secondary" style={{ minHeight: 48, justifyContent: 'center' }} onClick={() => { setR(null); setS(null); }}><Icon name="rotate-ccw" size={16} />De novo</button>
      </>} />
    </FocoShell>
  );
  if (semEnergia) return <FocoShell sair={sair}><AvisoSemEnergia mensagem={semEnergia.mensagem} proximaRecarga={semEnergia.proximaRecarga} voltar={sair} /></FocoShell>;
  if (s) return <Player sessao={s} sair={sair} titulo={titulo} onFim={x => { setR(x); scrollTo(0, 0); }} />;
  const botao = podeComecar && <button className="btn-principal" style={{ ['--cor' as string]: cor }} onClick={comecar} disabled={carregando} autoFocus>{carregando ? 'Preparando…' : rotulo}</button>;
  if (casca) return (
    <AppShell>
      <main className="page" style={{ maxWidth: 720, width: '100%', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {intro}{botao}
        {erro && <p role="alert" style={{ margin: 0, padding: '10px 14px', borderRadius: 12, background: 'var(--warn-100)', color: 'var(--warn)' }}>{erro}</p>}
      </main>
    </AppShell>
  );
  return (
    <FocoShell sair={sair} rodape={botao || undefined}>
      {intro}
      {erro && <p role="alert" style={{ margin: 0, padding: '10px 14px', borderRadius: 12, background: 'var(--warn-100)', color: 'var(--warn)' }}>{erro}</p>}
    </FocoShell>
  );
}
