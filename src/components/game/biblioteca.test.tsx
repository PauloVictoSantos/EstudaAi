// @vitest-environment jsdom
// Biblioteca visual: cada componente renderiza em todos os estados; Seal troca frozen → streak ao descongelar;
// ProgressBar com 0, 1, metade e cheia; QuestCard paga a recompensa uma única vez; movimento reduzido desliga loops.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { useRef } from 'react';
import { MotionSafeProvider, useLoop, useMotionSafe } from '@/lib/ui/motion';
import { feedback } from '@/lib/feedback';
import { Achievement, ACHIEVEMENTS, AvatarFrame, Chest, Coin, Diamond, Flame, FRAME_VARIANTS, LeagueBadge, leaguesConfig, Seal, SEAL_VARIANTS } from '@/components/art';
import { LessonNode, MonthlyChallenge, ProgressBar, ProgressRing, QuestCard, StatCard, StatGrid, StreakFlame, StreakSeal, diasRestantes, marcoDe, sealDoEstado } from '@/components/game';

beforeAll(() => {
  // jsdom não tem IntersectionObserver nem matchMedia: o elemento "está na tela" e o sistema não pede movimento reduzido
  class IO {
    constructor(private cb: IntersectionObserverCallback) {}
    observe(el: Element) { this.cb([{ isIntersecting: true, target: el, intersectionRatio: 1 } as IntersectionObserverEntry], this as unknown as IntersectionObserver); }
    unobserve() {} disconnect() {} takeRecords() { return []; }
  }
  vi.stubGlobal('IntersectionObserver', IO);
  vi.stubGlobal('matchMedia', (q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false }));
  window.matchMedia = globalThis.matchMedia as typeof window.matchMedia;
  // sem áudio no teste; a vibração vira um espião
  Object.defineProperty(navigator, 'vibrate', { value: vi.fn(), configurable: true });
  localStorage.setItem('estudaai.som', '0');
});
afterEach(cleanup);

const reduzido = (ui: React.ReactNode) => <MotionSafeProvider reduzir>{ui}</MotionSafeProvider>;

describe('assets SVG renderizam em todos os estados', () => {
  it('moeda, diamante, fogo e baús', () => {
    render(<>
      <Coin /><Diamond />
      {(['off', 'risk', 'active', 'milestone'] as const).map(s => <Flame key={s} state={s} milestone={30} />)}
      {(['common', 'rare', 'epic'] as const).flatMap(r => [<Chest key={r} rarity={r} />, <Chest key={`${r}o`} rarity={r} open />, <Chest key={`${r}p`} rarity={r} ready />])}
    </>);
    expect(screen.getByRole('img', { name: 'Moeda' })).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Diamante' })).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Ofensiva apagada' })).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Marco de 30 dias' })).toBeTruthy();
    expect(screen.getAllByRole('img', { name: /^Baú/ })).toHaveLength(9);
    expect(screen.getByRole('img', { name: 'Baú épico aberto' }).querySelector('[data-part="lid"]')).toBeTruthy();
  });

  it('todos os selos, inclusive bloqueado', () => {
    render(<>{SEAL_VARIANTS.map(v => <Seal key={v} variant={v} />)}<Seal variant="weekend" locked /></>);
    for (const v of SEAL_VARIANTS) expect(document.querySelector(`svg[data-variant="${v}"]`)).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Fim de semana (bloqueado)' })).toBeTruthy();
    expect(SEAL_VARIANTS).toHaveLength(17);
  });

  it('as 12 conquistas, bloqueada e em progresso', () => {
    render(<>
      {ACHIEVEMENTS.map(a => <Achievement key={a.id} simbolo={a.simbolo} raridade={a.raridade} title={a.nome} />)}
      <Achievement state="locked" /><Achievement state="progress" progresso={0.5} />
    </>);
    expect(ACHIEVEMENTS).toHaveLength(12);
    for (const a of ACHIEVEMENTS) expect(screen.getByRole('img', { name: a.nome })).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Conquista bloqueada' })).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Conquista 50%' })).toBeTruthy();
  });

  it('as 9 molduras e as 10 ligas (e a bloqueada)', () => {
    render(<>
      {FRAME_VARIANTS.map(v => <AvatarFrame key={v} variant={v} />)}
      {leaguesConfig.map(l => <LeagueBadge key={l.tier} tier={l.tier} />)}<LeagueBadge tier={3} locked />
    </>);
    expect(screen.getAllByRole('img', { name: /^Moldura/ })).toHaveLength(FRAME_VARIANTS.length);
    for (const l of leaguesConfig) expect(screen.getByRole('img', { name: `Liga ${l.nome}` })).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Liga Ouro (bloqueada)' })).toBeTruthy();
  });
});

describe('Seal: congelar e descongelar', () => {
  it('troca frozen → streak ao descongelar (movimento reduzido: na hora)', () => {
    const { rerender, container } = render(reduzido(<Seal variant="frozen" />));
    expect(container.querySelector('[data-part="ice"]')).toBeTruthy();
    rerender(reduzido(<Seal variant="streak" />));
    expect(container.querySelector('[data-part="ice"]')).toBeNull();
    expect(container.querySelector('svg')!.getAttribute('data-variant')).toBe('streak');
  });

  it('com animação, o gelo cai e some', async () => {
    const { rerender, container } = render(<Seal variant="frozen" />);
    rerender(<Seal variant="streak" />);
    expect(container.querySelector('svg')!.getAttribute('data-variant')).toBe('streak');
    await waitFor(() => expect(container.querySelector('[data-part="ice"]')).toBeNull(), { timeout: 3000 });
  });

  it('StreakSeal escolhe o selo pelo estado e toca o gelo na troca', () => {
    expect(sealDoEstado('frozen', 40)).toBe('frozen');
    expect(sealDoEstado('active', 40)).toBe('streak-30');
    expect(sealDoEstado('active', 2)).toBe('streak');
    expect(marcoDe(365)).toBe(365);
    const eventos: string[] = [];
    const off = feedback.on(e => eventos.push(e));
    const { rerender } = render(reduzido(<StreakSeal estado="active" dias={5} />));
    rerender(reduzido(<StreakSeal estado="frozen" dias={5} />));
    rerender(reduzido(<StreakSeal estado="active" dias={5} />));
    off();
    expect(eventos).toEqual(['congelar', 'descongelar']);
  });
});

describe('ProgressBar', () => {
  const caso = (value: number) => {
    cleanup();
    render(<ProgressBar value={value} max={20} label="barra" />);
    return screen.getByRole('progressbar', { name: 'barra' });
  };
  it('0: sem bolinha, contador 0 / 20', () => {
    const b = caso(0);
    expect(b.getAttribute('aria-valuenow')).toBe('0');
    expect(b.querySelector('[data-part="ponto"]')).toBeNull();
    expect(screen.getByText('0 / 20')).toBeTruthy();
  });
  it('1: mostra ao menos uma bolinha', () => {
    expect(caso(1).querySelector('[data-part="ponto"]')).toBeTruthy();
  });
  it('metade: em andamento', () => {
    const b = caso(10);
    expect(b.getAttribute('data-cheia')).toBeNull();
    expect(screen.getByText('10 / 20')).toBeTruthy();
  });
  it('cheia: marcada como completa (verde)', () => {
    const b = caso(20);
    expect(b.getAttribute('data-cheia')).toBe('true');
  });
  it('valores fora da faixa são limitados', () => {
    expect(caso(35).getAttribute('aria-valuenow')).toBe('20');
  });
});

describe('QuestCard', () => {
  it('paga a recompensa uma única vez, mesmo com toque duplo', () => {
    const pagar = vi.fn();
    render(<QuestCard titulo="Missão" atual={3} meta={3} onClaim={pagar} />);
    const b = screen.getByRole('button', { name: /toque para resgatar/ });
    expect(b.getAttribute('data-state')).toBe('ready');
    fireEvent.click(b); fireEvent.click(b); fireEvent.click(b);
    expect(pagar).toHaveBeenCalledTimes(1);
    expect(b.getAttribute('data-state')).toBe('claimed');
  });
  it('em andamento ou já resgatada não paga', () => {
    const pagar = vi.fn();
    render(<><QuestCard titulo="A" atual={1} meta={3} onClaim={pagar} /><QuestCard titulo="B" atual={3} meta={3} claimed onClaim={pagar} /></>);
    for (const b of screen.getAllByRole('button')) fireEvent.click(b);
    expect(pagar).not.toHaveBeenCalled();
  });
});

describe('trilha, cards e desafio', () => {
  it('LessonNode nos 4 estados; bloqueado avisa e não abre', () => {
    const abrir = vi.fn();
    render(<>
      <LessonNode state="completed" coroas={3} label="L1" onPress={abrir} />
      <LessonNode state="current" etapas={2} label="L2" onPress={abrir} />
      <LessonNode state="available" label="L3" onPress={abrir} />
      <LessonNode state="locked" label="L4" onPress={abrir} />
    </>);
    fireEvent.click(screen.getByRole('button', { name: 'L4 (bloqueada)' }));
    expect(abrir).not.toHaveBeenCalled();
    expect(screen.getByRole('status').textContent).toBe('Conclua a lição anterior');
    fireEvent.click(screen.getByRole('button', { name: 'L2' }));
    expect(abrir).toHaveBeenCalledTimes(1);
    expect(screen.getByLabelText('3 coroas')).toBeTruthy();
    expect(screen.getByRole('img', { name: '2 de 3 etapas' })).toBeTruthy();
  });

  it('ProgressRing pinta só os segmentos feitos', () => {
    const { container } = render(<ProgressRing done={2} />);
    expect(container.querySelectorAll('[data-seg="cheio"]')).toHaveLength(2);
  });

  it('StatCard: rótulo acessível com o valor formatado', () => {
    render(reduzido(<StatGrid><StatCard kind="xp" valor={15} /><StatCard kind="accuracy" valor={75} /><StatCard kind="speed" valor={99} /></StatGrid>));
    expect(screen.getByRole('group', { name: 'XP total: 15' })).toBeTruthy();
    expect(screen.getByRole('group', { name: 'Precisão: 75%' })).toBeTruthy();
    expect(screen.getByRole('group', { name: 'Velocidade: 1:39' })).toBeTruthy();
  });

  it('MonthlyChallenge conta os dias', () => {
    const agora = new Date('2026-12-06T12:00:00Z');
    expect(diasRestantes(new Date('2026-12-08T12:00:00Z'), agora)).toBe(2);
    render(<MonthlyChallenge titulo="Dezembro" atual={5} meta={30} fim={new Date('2026-12-08T12:00:00Z')} agora={agora} />);
    expect(screen.getByText('Faltam 2 dias')).toBeTruthy();
  });

  it('StreakFlame descreve o estado sem depender da cor', () => {
    render(<><StreakFlame estado="risk" dias={4} /><StreakFlame estado="frozen" dias={9} /></>);
    expect(screen.getByLabelText('Ofensiva de 4 dias, em risco hoje')).toBeTruthy();
    expect(screen.getByLabelText('Ofensiva de 9 dias, congelada')).toBeTruthy();
  });
});

describe('movimento reduzido', () => {
  it('desliga loops, shake e partículas', () => {
    const { result } = renderHook(() => useMotionSafe(), { wrapper: ({ children }) => <MotionSafeProvider reduzir>{children}</MotionSafeProvider> });
    expect(result.current).toMatchObject({ reduzido: true, loop: false, shake: false, particulas: false, flicker: false });
  });
  it('useLoop: liga com movimento normal e desliga com reduzido', () => {
    const usar = () => { const ref = useRef<HTMLDivElement>(document.createElement('div')); return useLoop(ref); };
    const normal = renderHook(usar);
    expect(normal.result.current).toBe(true);
    const red = renderHook(usar, { wrapper: ({ children }) => <MotionSafeProvider reduzir>{children}</MotionSafeProvider> });
    expect(red.result.current).toBe(false);
  });
  it('a preferência "Reduzir animações" do app também conta', () => {
    document.documentElement.dataset.movimento = 'reduzido';
    const { result } = renderHook(() => useMotionSafe());
    expect(result.current.loop).toBe(false);
    delete document.documentElement.dataset.movimento;
  });
});

describe('feedback', () => {
  it('trigger avisa os ganchos e vibra', () => {
    const visto = vi.fn();
    const off = feedback.on(visto);
    act(() => { feedback.trigger('erro'); });
    off();
    feedback.trigger('acerto');
    expect(visto).toHaveBeenCalledTimes(1);
    expect(visto).toHaveBeenCalledWith('erro');
    expect(navigator.vibrate).toHaveBeenCalledWith([40, 60, 40]);
  });
});
