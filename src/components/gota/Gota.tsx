// Marionete da Gota: só executa a Decisao do diretor (lib/gota.ts). Motor SVG em camadas portado do
// laboratório de movimentos da Etapa A; a versão final troca corpo e rosto por gota.riv (Rive) mantendo esta interface.
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import type { Decisao, Humor } from '@/lib/gota';
import { OCIOSOS_CALMOS } from '@/lib/gota';
import { criarMotor, type MotorGota } from './motor';

const E = criarMotor();
const GOTA = 'M100 208C94 202 38 170 24 136C10 102 18 60 48 38C76 18 124 18 152 38C182 60 190 102 176 136C162 170 106 202 100 208Z';
const ESTRELA = 'M0 -14L4 -5L14 -4L6.5 2.5L9 12L0 7L-9 12L-6.5 2.5L-14 -4L-4 -5Z';

function humorParaMood(h: Humor): string {
  if ((h.sono ?? 0) > 0.5) return 'dormindo';
  if ((h.tristeza ?? 0) > 0.4) return 'triste';
  if ((h.estrela ?? 0) > 0.5) return 'sequencia';
  if ((h.surpresa ?? 0) > 0.5) return 'surpreso';
  if ((h.foco ?? 0) > 0.5) return 'pensativo';
  if ((h.alegria ?? 0) > 0.85) return 'comemorando';
  if ((h.alegria ?? 0) > 0.5) return 'feliz';
  return 'normal';
}

function reduzido() {
  if (typeof window === 'undefined') return false;
  return document.documentElement.dataset.movimento === 'reduzido' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

const CHAVE_VOO = 'estudaai.gotaVoo';
type Partida = { x: number; y: number; w: number; t: number };

/** Lê (e consome) a posição de onde a Gota saiu na tela anterior, se a troca foi agora há pouco. */
function lerPartida(): Partida | null {
  try {
    const v = sessionStorage.getItem(CHAVE_VOO);
    sessionStorage.removeItem(CHAVE_VOO);
    const p = v ? (JSON.parse(v) as Partida) : null;
    return p && Date.now() - p.t < 4000 ? p : null;
  } catch { return null; }
}

export function Gota({ decisao, tamanho = 64, olharX = 0, falando = false, rotulo = 'Gota, a mascote', humorBase = 'normal', decorativa = false }: { decisao: Decisao | null; tamanho?: number; olharX?: number; falando?: boolean; rotulo?: string; humorBase?: string; decorativa?: boolean }) {
  const raiz = useRef<HTMLSpanElement>(null);
  const els = useRef<Record<string, unknown>>({ parts: [] as unknown[] });
  const motor = useRef<MotorGota | null>(null);
  const F = E.face(E.moodF('normal'), 0, 0, 0);
  const r = (n: string) => (el: unknown) => { els.current[n] = el; };

  useEffect(() => {
    // Voo entre telas (camada Motion): se a Gota saiu de outra tela agora, nasce lá e voa até aqui.
    const red = reduzido();
    const p = red ? null : lerPartida();
    const meu = raiz.current?.getBoundingClientRect();
    const ini = p && meu && meu.width ? { x: p.x - meu.left, y: p.y - meu.top, s: p.w / meu.width } : { x: 0, y: 0, s: 1 };
    const m = E.make(els.current, { size: tamanho, w: tamanho, h: Math.round(tamanho * 1.1), mood: humorBase, idle: true, breath: true, reduced: red, idleSet: OCIOSOS_CALMOS, idleK: 0.7, ...ini });
    motor.current = m; m.kick();
    if (ini.x || ini.y) m.play('deslocar', { tx: 0, ty: 0, ts: 1, variant: 0, dur: 900, then: [{ name: 'quiqueLeve' }] });

    // Ao tocar num link interno, guarda de onde a Gota parte para a próxima tela.
    const aoClicar = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[href^="/"], [data-gota-voo]');
      const r = raiz.current?.getBoundingClientRect();
      if (!a || !r || !r.width || r.bottom < 0 || r.top > window.innerHeight) return;
      try { sessionStorage.setItem(CHAVE_VOO, JSON.stringify({ x: r.left, y: r.top, w: r.width, t: Date.now() })); } catch { /* sem storage */ }
      m.play('quique', { variant: 1 });
    };
    document.addEventListener('click', aoClicar, true);
    return () => { document.removeEventListener('click', aoClicar, true); m.stop(); };
  }, [tamanho]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (!decisao) motor.current?.setMood(humorBase); }, [humorBase, decisao]);

  useEffect(() => {
    const m = motor.current; if (!m || !decisao) return;
    m.reduced = reduzido();
    m.setMood(humorParaMood(decisao.humor));
    if (decisao.clipe === 'ocioso') return;
    const opts: Record<string, unknown> = { variant: decisao.variacao, k: Math.max(0.4, decisao.intensidade) };
    if (decisao.clipe === 'vooSair') opts.then = [{ name: 'vooEntrar' }];
    if (decisao.clipe === 'orbitar') { opts.cx = 0; opts.cy = -tamanho * 0.9; opts.rx = tamanho * 0.9; }
    m.play(decisao.clipe, opts);
  }, [decisao, tamanho]);

  useEffect(() => { motor.current?.lookAt(olharX ? olharX / 4 : null, 0); }, [olharX]);
  useEffect(() => { motor.current?.setTalking(falando); }, [falando]);

  const st = { position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' } as const;
  return (
    <span ref={raiz} role={decorativa ? undefined : 'img'} aria-hidden={decorativa || undefined} aria-label={decorativa ? undefined : rotulo} className="gota" style={{ display: 'inline-block', width: tamanho, height: Math.round(tamanho * 1.1), position: 'relative', flexShrink: 0 }}>
      <span ref={r('shadow')} aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none', transformOrigin: '50% 55%' }}>
        <svg viewBox="0 0 200 220" style={st}><ellipse cx="100" cy="214" rx="46" ry="6" fill="#1E4000" opacity="0.18" /></svg>
      </span>
      <span aria-hidden style={{ position: 'absolute', left: 0, top: 0, width: 0, height: 0, overflow: 'visible', pointerEvents: 'none', zIndex: 2 }}>
        {Array.from({ length: 26 }, (_, i) => <span key={i} ref={(el) => { (els.current.parts as unknown[])[i] = el; }} style={{ position: 'absolute', left: 0, top: 0, opacity: 0, lineHeight: 1, willChange: 'transform' }} />)}
      </span>
      <span ref={r('loc')} style={{ position: 'absolute', inset: 0, transformOrigin: '50% 55%' }}>
        <span ref={r('sq')} style={{ position: 'absolute', inset: 0, transformOrigin: '50% 96%' }}>
          <svg viewBox="0 0 200 220" style={st} aria-hidden>
            <defs>
              <filter id="gotaB12" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="12" /></filter>
              <filter id="gotaB6" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="6" /></filter>
              <clipPath id="gotaClip"><path d={GOTA} /></clipPath>
            </defs>
            <g clipPath="url(#gotaClip)">
              <rect width="200" height="220" fill="#FFFFFF" />
              <ellipse cx="100" cy="118" rx="58" ry="56" fill="#58CC02" opacity="0.6" filter="url(#gotaB12)" />
              <ellipse cx="100" cy="152" rx="40" ry="30" fill="#DDF6C4" opacity="0.95" filter="url(#gotaB12)" />
              <ellipse cx="72" cy="50" rx="26" ry="12" fill="#FFFFFF" opacity="0.95" filter="url(#gotaB6)" />
            </g>
            <path d={GOTA} fill="none" stroke="#BDEE8A" strokeWidth="1.5" opacity="0.7" />
          </svg>
          <svg ref={r('faceG')} viewBox="0 0 200 220" style={st} aria-hidden>
            <ellipse ref={r('chL')} cx="64" cy="102" rx="10" ry="5.5" fill="#FF8FA3" opacity={F.chL.opacity} />
            <ellipse ref={r('chR')} cx="136" cy="102" rx="10" ry="5.5" fill="#FF8FA3" opacity={F.chR.opacity} />
            {(['L', 'R'] as const).map((s) => (
              <g key={s} ref={r('gE' + s)} transform={String(F['gE' + s].transform)}>
                <ellipse ref={r('b' + s)} rx={F['b' + s].rx} ry={F['b' + s].ry} opacity={F['b' + s].opacity} fill="#1A1A1A" />
                <path ref={r('h' + s)} d="M-10 6Q0 -11 10 6" fill="none" stroke="#1A1A1A" strokeWidth="6" strokeLinecap="round" opacity={0} />
                <path ref={r('c' + s)} d="M-9 1Q0 8 9 1" fill="none" stroke="#1A1A1A" strokeWidth="4" strokeLinecap="round" opacity={0} />
                <path ref={r('w' + s)} d={s === 'L' ? 'M-8 -7L7 0L-8 7' : 'M8 -7L-7 0L8 7'} fill="none" stroke="#1A1A1A" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" opacity={0} />
                <path ref={r('s' + s)} d={ESTRELA} fill="#FFC800" stroke="#B88600" strokeWidth="2" strokeLinejoin="round" opacity={0} />
              </g>
            ))}
            <path ref={r('brL')} d={String(F.brL.d)} opacity={0} fill="none" stroke="#1A1A1A" strokeWidth="4.5" strokeLinecap="round" />
            <path ref={r('brR')} d={String(F.brR.d)} opacity={0} fill="none" stroke="#1A1A1A" strokeWidth="4.5" strokeLinecap="round" />
            <path ref={r('mo')} d={String(F.mo.d)} fill="#1A1A1A" stroke="#1A1A1A" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <path ref={r('tear')} d="M72 104C72 104 66 112 66 116C66 119.5 68.7 122 72 122C75.3 122 78 119.5 78 116C78 112 72 104 72 104Z" fill="#61CBF9" opacity={0} />
            <path ref={r('sweat')} d="M146 46C146 46 140 54 140 58C140 61.5 142.7 64 146 64C149.3 64 152 61.5 152 58C152 54 146 46 146 46Z" fill="#CBEEFD" stroke="#1CB0F6" strokeWidth="2" opacity={0} />
            <g ref={r('thought')} opacity={0}><circle cx="164" cy="34" r="5" fill="#CBEEFD" stroke="#1CB0F6" strokeWidth="2" /><circle cx="178" cy="16" r="7" fill="#CBEEFD" stroke="#1CB0F6" strokeWidth="2" /><circle cx="196" cy="-6" r="10" fill="#CBEEFD" stroke="#1CB0F6" strokeWidth="2" /></g>
            <g ref={r('surpLines')} opacity={0}><path d="M100 -2V12M80 2L84 14M120 2L116 14" stroke="#FFC800" strokeWidth="4" strokeLinecap="round" /></g>
            <g ref={r('confetti')} opacity={0}><rect x="22" y="20" width="12" height="7" rx="2" fill="#FFC800" transform="rotate(-25 28 23)" /><circle cx="176" cy="26" r="6" fill="#1CB0F6" /><rect x="2" y="92" width="11" height="7" rx="2" fill="#CE82FF" transform="rotate(30 7 95)" /><rect x="186" y="88" width="12" height="7" rx="2" fill="#58CC02" transform="rotate(-35 192 91)" /><circle cx="48" cy="2" r="5" fill="#FF4B4B" /><circle cx="150" cy="0" r="4" fill="#FFC800" /></g>
            <g ref={r('spark')} opacity={0}><path d="M168 22L172 34L184 38L172 42L168 54L164 42L152 38L164 34Z" fill="#FFC800" /><path d="M186 60L188 66L194 68L188 70L186 76L184 70L178 68L184 66Z" fill="#58CC02" /></g>
            <g ref={r('bulb')} opacity={0}><circle cx="172" cy="28" r="15" fill="#FFE380" stroke="#E5A800" strokeWidth="3" /><rect x="165" y="44" width="14" height="9" rx="3" fill="#AFAFAF" /><path d="M172 -2V4M148 8L153 12M196 8L191 12" stroke="#E5A800" strokeWidth="3" strokeLinecap="round" /></g>
            <g ref={r('flame')} opacity={0}><path d="M172 2C172 2 186 13 186 26C186 34.5 179.7 41 172 41C164.3 41 158 34.5 158 26C158 21 160.5 17 163.5 14.5C163.5 19 165.5 21.5 168 21.5C168 13 172 2 172 2Z" fill="#FFC800" stroke="#E5A800" strokeWidth="2" strokeLinejoin="round" /><path d="M172 38C168.5 38 166 35.3 166 32C166 28.5 169 26 172 22.5C175 26 178 28.5 178 32C178 35.3 175.5 38 172 38Z" fill="#FFF0B3" /></g>
          </svg>
        </span>
      </span>
    </span>
  );
}

/** Gota com balão de fala (estado falando/ajudando). O balão fecha sozinho; nunca bloqueia o Continuar. */
export function GotaComFala({ decisao, tamanho = 56, lado = 'direita' }: { decisao: Decisao | null; tamanho?: number; lado?: 'direita' | 'esquerda' }) {
  const [fala, setFala] = useState<string | null>(null);
  useEffect(() => {
    if (!decisao?.fala) return;
    setFala(decisao.fala);
    const t = setTimeout(() => setFala(null), 3200);
    return () => clearTimeout(t);
  }, [decisao]);
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, flexDirection: lado === 'direita' ? 'row' : 'row-reverse', pointerEvents: 'none' }}>
      <Gota decisao={decisao} tamanho={tamanho} falando={!!fala} />
      <AnimatePresence>
        {fala && <motion.span role="status" aria-live="polite" className="gota-balao" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>{fala}</motion.span>}
      </AnimatePresence>
    </span>
  );
}
