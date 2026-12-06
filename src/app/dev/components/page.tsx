'use client';
// Pré-visualização da biblioteca visual (/dev/components): cada asset em 24, 48 e 96 px, em todos os estados, nos
// temas escuro e claro, com "Reproduzir animação" por item e o interruptor "Reduzir movimento".
import { useState } from 'react';
import { C } from '@/lib/ui/tokens';
import { MotionSafeProvider } from '@/lib/ui/motion';
import { Achievement, ACHIEVEMENTS, AvatarFrame, Chest, Coin, Diamond, Flame, FRAME_NOME, FRAME_VARIANTS, LeagueBadge, leaguesConfig, Seal, SEAL_TITULO, SEAL_VARIANTS } from '@/components/art';
import { ConfettiBurst, LessonNode, LevelUpOverlay, MonthlyChallenge, ProfileHeader, ProgressBar, ProgressRing, QuestCard, StatCard, StatGrid, StreakFlame, StreakSeal, SubjectChip, Wallet, type StreakState } from '@/components/game';

const TAMANHOS = [24, 48, 96];

function Item({ nome, children, tamanhos = TAMANHOS, extra }: { nome: string; children: (size: number, play: number) => React.ReactNode; tamanhos?: number[]; extra?: React.ReactNode }) {
  const [play, setPlay] = useState(0);
  return (
    <figure className="tw:m-0 tw:flex tw:flex-col tw:items-center tw:gap-2 tw:rounded-2xl tw:p-3 tw:bg-surface" style={{ border: `1px solid ${C.line}`, minWidth: 150 }}>
      <div className="tw:flex tw:items-end tw:gap-3">{tamanhos.map(s => <span key={s} style={{ display: 'grid', placeItems: 'center' }}>{children(s, play)}</span>)}</div>
      <figcaption className="tw:text-sm tw:text-muted tw:text-center">{nome}</figcaption>
      <div className="tw:flex tw:gap-2 tw:flex-wrap tw:justify-center">
        <button type="button" onClick={() => setPlay(p => p + 1)} className="tw:min-h-11 tw:rounded-full tw:px-3 tw:text-xs tw:font-semibold tw:cursor-pointer tw:bg-surface2 tw:text-ink" style={{ border: `1px solid ${C.line}` }}>Reproduzir animação</button>
        {extra}
      </div>
    </figure>
  );
}

function Secao({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="tw:flex tw:flex-col tw:gap-3">
      <h2 className="tw:m-0 tw:text-lg tw:font-bold tw:text-ink">{titulo}</h2>
      <div className="tw:flex tw:flex-wrap tw:gap-3">{children}</div>
    </section>
  );
}

function Botao({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return <button type="button" onClick={onClick} className="tw:min-h-11 tw:rounded-full tw:px-3 tw:text-xs tw:font-semibold tw:cursor-pointer tw:border-0" style={{ background: C.blue500, color: C.white }}>{children}</button>;
}

function SeloCongelavel({ size, play }: { size: number; play: number }) {
  const [gelo, setGelo] = useState(true);
  return <span onClick={() => setGelo(g => !g)} style={{ cursor: 'pointer' }} title="Toque para congelar/descongelar"><Seal key={play} variant={gelo ? 'frozen' : 'streak'} size={size} /></span>;
}

function Biblioteca() {
  const [abertos, setAbertos] = useState<Record<string, boolean>>({});
  const [barra, setBarra] = useState(1);
  const [ligaEvento, setLigaEvento] = useState<'promote' | 'demote' | undefined>();
  const [nivel, setNivel] = useState(false);
  const [confete, setConfete] = useState(0);
  const [streak, setStreak] = useState<StreakState>('active');
  const [carteira, setCarteira] = useState({ moeda: 120, diamante: 45 });
  return (
    <div className="tw:flex tw:flex-col tw:gap-8">
      <div className="tw:flex tw:gap-4 tw:items-center tw:flex-wrap">
        <Wallet tipo="moeda" valor={carteira.moeda} /><Wallet tipo="diamante" valor={carteira.diamante} />
        <span className="tw:text-xs tw:text-muted">(alvos do voo de prêmios)</span>
      </div>

      <Secao titulo="Selos">
        {SEAL_VARIANTS.map(v => <Item key={v} nome={SEAL_TITULO[v]}>{(s, p) => v === 'frozen' ? <SeloCongelavel size={s} play={p} /> : <Seal variant={v} size={s} play={p} />}</Item>)}
        <Item nome="Bloqueado (toque)">{s => <Seal variant="perfect" locked size={s} />}</Item>
      </Secao>

      <Secao titulo="Conquistas">
        {ACHIEVEMENTS.map(a => <Item key={a.id} nome={a.nome}>{(s, p) => <Achievement simbolo={a.simbolo} raridade={a.raridade} corSimbolo={a.corSimbolo} size={s} play={p} title={a.nome} />}</Item>)}
        <Item nome="Bloqueada">{s => <Achievement state="locked" size={s} />}</Item>
        <Item nome="Em progresso (60%)">{(s, p) => <Achievement key={p} state="progress" progresso={0.6} simbolo="target" size={s} />}</Item>
      </Secao>

      <Secao titulo="Molduras de avatar">
        {FRAME_VARIANTS.map(v => <Item key={v} nome={FRAME_NOME[v]} tamanhos={[48, 96, 128]}>{(s, p) => <AvatarFrame key={p} variant={v} size={s}><svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden><rect width="64" height="64" fill={C.surface2} /><circle cx="32" cy="25" r="11" fill={C.locked} /><path d="M12 58a20 18 0 0 1 40 0Z" fill={C.locked} /></svg></AvatarFrame>}</Item>)}
      </Secao>

      <Secao titulo="Ligas, da 1 à 10">
        {leaguesConfig.map(l => <Item key={l.tier} nome={`${l.tier} ${l.nome}`}>{(s, p) => <LeagueBadge tier={l.tier} size={s} play={p} event={ligaEvento} />}</Item>)}
        <Item nome="Bloqueada">{s => <LeagueBadge tier={7} locked size={s} />}</Item>
        <div className="tw:flex tw:gap-2 tw:items-center">
          <Botao onClick={() => setLigaEvento('promote')}>Promoção</Botao><Botao onClick={() => setLigaEvento('demote')}>Rebaixamento</Botao><Botao onClick={() => setLigaEvento(undefined)}>Normal</Botao>
        </div>
      </Secao>

      <Secao titulo="Moeda, diamante e fogo">
        <Item nome="Moeda">{(s, p) => <Coin size={s} play={p} />}</Item>
        <Item nome="Diamante">{(s, p) => <Diamond size={s} play={p} />}</Item>
        {(['off', 'risk', 'active'] as const).map(st => <Item key={st} nome={`Fogo: ${st}`}>{s => <Flame size={s} state={st} />}</Item>)}
        {[7, 30, 100, 365].map(m => <Item key={m} nome={`Fogo: marco ${m}`}>{s => <Flame size={s} state="milestone" milestone={m} />}</Item>)}
        <Item nome="StreakFlame" tamanhos={[24, 40]} extra={<>{(['active', 'risk', 'frozen', 'off'] as const).map(e => <Botao key={e} onClick={() => setStreak(e)}>{e}</Botao>)}</>}>
          {s => <StreakFlame estado={streak} dias={12} size={s} />}
        </Item>
        <Item nome="StreakSeal" tamanhos={[48, 96]}>{s => <StreakSeal estado={streak} dias={30} size={s} />}</Item>
      </Secao>

      <Secao titulo="Baús">
        {(['common', 'rare', 'epic'] as const).map(r => (
          <Item key={r} nome={`${r} ${abertos[r] ? '(aberto)' : '(pronto)'}`} extra={<Botao onClick={() => setAbertos(a => ({ ...a, [r]: !a[r] }))}>{abertos[r] ? 'Fechar' : 'Abrir'}</Botao>}>
            {s => <Chest size={s} rarity={r} open={!!abertos[r]} ready />}
          </Item>
        ))}
        {(['common', 'rare', 'epic'] as const).map(r => <Item key={`f${r}`} nome={`${r} fechado`}>{s => <Chest size={s} rarity={r} />}</Item>)}
      </Secao>

      <Secao titulo="Trilha">
        <div className="tw:flex tw:flex-wrap tw:gap-6 tw:items-start">
          <LessonNode state="completed" coroas={3} label="Concluída" />
          <LessonNode state="current" etapas={1} label="Atual, 1 de 3" />
          <LessonNode state="available" label="Disponível" />
          <LessonNode state="locked" label="Bloqueada" />
        </div>
        <Item nome="ProgressRing 0–3" tamanhos={[48, 72]} extra={<Botao onClick={() => setBarra(b => (b + 1) % 4)}>+1 etapa</Botao>}>{s => <ProgressRing done={barra % 4} size={s} />}</Item>
      </Secao>

      <Secao titulo="Barras de progresso">
        <div className="tw:flex tw:flex-col tw:gap-3 tw:w-full tw:max-w-md">
          <ProgressBar value={0} max={20} label="vazia" />
          <ProgressBar value={1} max={20} label="um" />
          <ProgressBar value={10} max={20} label="metade" />
          <ProgressBar value={20} max={20} label="cheia" />
          <ProgressBar value={barra * 5} max={15} label="interativa" />
        </div>
      </Secao>

      <Secao titulo="Missões">
        <div className="tw:flex tw:flex-col tw:gap-3 tw:w-full tw:max-w-md">
          <QuestCard titulo="Conclua 3 lições" atual={1} meta={3} />
          <QuestCard titulo="Estenda sua ofensiva" atual={1} meta={1} recompensa="diamante" quantia={5}
            onClaim={() => { setTimeout(() => setCarteira(c => ({ ...c, diamante: c.diamante + 5 })), 900); }} />
          <QuestCard titulo="Acerte 20 questões" atual={20} meta={20} claimed />
          <MonthlyChallenge titulo="Desafio de dezembro" atual={18} meta={30} fim={new Date(Date.now() + 2 * 86400000)} />
          <MonthlyChallenge titulo="Desafio longo" atual={5} meta={30} fim={new Date(Date.now() + 20 * 86400000)} />
        </div>
      </Secao>

      <Secao titulo="Cards de resultado">
        <div className="tw:w-full tw:max-w-xl">
          <StatGrid key={confete}>
            <StatCard kind="xp" valor={15} /><StatCard kind="accuracy" valor={75} /><StatCard kind="speed" valor={99} />
          </StatGrid>
        </div>
        <div className="tw:relative tw:flex tw:gap-2">
          <Botao onClick={() => setConfete(c => c + 1)}>Confete + recontar</Botao>
          <Botao onClick={() => setNivel(true)}>Subida de nível</Botao>
          {confete > 0 && <ConfettiBurst play={confete} />}
        </div>
        <LevelUpOverlay nivel={12} aberto={nivel} onClose={() => setNivel(false)} />
      </Secao>

      <Secao titulo="Matérias e perfil">
        <div className="tw:flex tw:flex-wrap tw:gap-2"><SubjectChip materia="mat" ativo /><SubjectChip materia="por" /><SubjectChip materia="ing" /><SubjectChip materia="bio" /></div>
        <div className="tw:w-full tw:max-w-sm"><ProfileHeader nome="Estudante" moldura="legendary" ofensiva={12} xpTotal={1540} divisao={4} nota={720} amigos={[]} /></div>
      </Secao>
    </div>
  );
}

export default function DevComponentes() {
  const [reduzir, setReduzir] = useState(false);
  const [lado, setLado] = useState<'ambos' | 'dark' | 'light'>('ambos');
  const temas = lado === 'ambos' ? (['dark', 'light'] as const) : [lado];
  return (
    <MotionSafeProvider reduzir={reduzir}>
      <main className="tw:flex tw:flex-col tw:gap-4 tw:p-4" style={{ background: C.bg, minHeight: '100dvh' }} data-theme="dark">
        <header className="tw:flex tw:flex-wrap tw:items-center tw:gap-4">
          <h1 className="tw:m-0 tw:text-2xl tw:font-extrabold tw:text-ink">Biblioteca visual</h1>
          <label className="tw:flex tw:items-center tw:gap-2 tw:min-h-11 tw:text-sm tw:text-ink tw:cursor-pointer">
            <input type="checkbox" checked={reduzir} onChange={e => setReduzir(e.target.checked)} style={{ width: 20, height: 20 }} /> Reduzir movimento
          </label>
          <div role="radiogroup" aria-label="Tema" className="tw:flex tw:gap-2">
            {(['ambos', 'dark', 'light'] as const).map(t => (
              <button key={t} type="button" role="radio" aria-checked={lado === t} onClick={() => setLado(t)}
                className="tw:min-h-11 tw:rounded-full tw:px-4 tw:text-sm tw:font-semibold tw:cursor-pointer"
                style={{ background: lado === t ? C.blue500 : C.surface, color: lado === t ? C.white : C.text, border: `1px solid ${C.line}` }}>
                {t === 'ambos' ? 'Escuro e claro' : t === 'dark' ? 'Escuro' : 'Claro'}
              </button>
            ))}
          </div>
        </header>
        <div className={`tw:grid tw:gap-4 ${temas.length > 1 ? 'tw:xl:grid-cols-2' : ''}`}>
          {temas.map(t => (
            <div key={t} data-theme={t} className="tw:rounded-3xl tw:p-4" style={{ background: C.bg, border: `1px solid ${C.line}` }}>
              <p className="tw:mt-0 tw:text-sm tw:text-muted">Tema {t === 'dark' ? 'escuro' : 'claro'}</p>
              <Biblioteca />
            </div>
          ))}
        </div>
      </main>
    </MotionSafeProvider>
  );
}
