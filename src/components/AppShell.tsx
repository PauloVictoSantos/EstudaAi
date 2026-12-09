'use client';
// Casca responsiva (seção 6.2): barra inferior com 5 abas no celular, trilho de ícones no tablet,
// barra lateral com rótulos no desktop. As telas de foco usam <FocoShell> (sem navegação).
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Icon } from './Icon';
import { spring } from './motion';
import { type EstadoChama } from './Ofensiva';
import { Diamond } from './art/Diamond';
import { ContadorEnergia, type EnergiaStatus } from './jogo/Raio';
import { GameIcon } from './jogo/GameIcon';
import { AvisoOffline } from './Estados';
import { Flame } from './art/Flame';
import { ProgressBar } from './game/ProgressBar';
import { AVISO_TEMPORADA } from '@/lib/gamificacao/economyConfig';

const ABAS = [
  { href: '/hoje', label: 'Hoje', icon: 'house' },
  { href: '/trilha', label: 'Trilha', icon: 'map' },
  { href: '/praticar', label: 'Praticar', icon: 'target' },
  { href: '/revisao', label: 'Revisão', icon: 'rotate-ccw' },
  { href: '/ingles', label: 'Inglês', icon: 'languages' },
  { href: '/perfil', label: 'Perfil', icon: 'user' },
];
const LATERAL = [
  ...ABAS.slice(0, 5),
  { href: '/ranking', label: 'Ranking', icon: 'trophy' },
  // Progresso, Downloads, Conquistas e Loja ficam dentro de Configurações
  { href: '/config', label: 'Configurações', icon: 'settings' },
];
// Modo ENEM: fora da navegação por enquanto (as rotas continuam funcionando).
export const ENEM = [
  { href: '/prova', label: 'Prova', icon: 'target' },
  { href: '/questoes', label: 'Questões', icon: 'circle-help' },
  { href: '/painel', label: 'Painel ENEM', icon: 'dashboard' },
  { href: '/analise', label: 'Análise', icon: 'activity' },
];

export type ModoTema = 'light' | 'dark' | 'sistema';
const doSistema = () => (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
export function useTheme() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light'), [modo, setModo] = useState<ModoTema>('sistema');
  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
    let salvo: string | null = null; try { salvo = localStorage.getItem('estudaai.theme'); } catch { /* modo privado */ }
    setModo(salvo === 'light' || salvo === 'dark' ? salvo : 'sistema');
  }, []);
  // no modo "sistema", acompanha a troca de tema do aparelho
  useEffect(() => {
    if (modo !== 'sistema') return;
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const f = () => { const t = doSistema(); document.documentElement.dataset.theme = t; setTheme(t); };
    mq.addEventListener('change', f); return () => mq.removeEventListener('change', f);
  }, [modo]);
  const escolher = (m: ModoTema) => {
    const t = m === 'sistema' ? doSistema() : m;
    document.documentElement.dataset.theme = t;
    try { if (m === 'sistema') localStorage.removeItem('estudaai.theme'); else localStorage.setItem('estudaai.theme', m); } catch { /* modo privado */ }
    setModo(m); setTheme(t);
  };
  const toggle = () => escolher(theme === 'light' ? 'dark' : 'light');
  return { theme, modo, toggle, escolher };
}
export function ThemeButton() {
  const { theme, toggle } = useTheme();
  return (
    <button className="btn btn-secondary btn-icon" onClick={toggle} aria-label="Alternar modo claro/escuro">
      <motion.span key={theme} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} transition={spring} style={{ display: 'grid' }}>
        <Icon name={theme === 'light' ? 'moon' : 'sun'} />
      </motion.span>
    </button>
  );
}

export function Brand({ compacto = false }: { compacto?: boolean }) {
  return (
    <Link href="/hoje" style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 18, fontWeight: 700, fontFamily: 'var(--font-heading)', color: 'inherit', textDecoration: 'none', minHeight: 44 }}>
      <motion.span whileHover={{ rotate: 12, scale: 1.08 }} transition={spring} style={{ display: 'grid', placeItems: 'center', width: 32, height: 32, borderRadius: 10, background: 'var(--color-accent)', color: '#fff', flex: 'none' }}>
        <Icon name="sparkles" />
      </motion.span>
      {!compacto && <span className="side-label">EstudaAI</span>}
    </Link>
  );
}

// ---------- estado da barra (sequência, cristais, nível) ----------
export interface Status {
  seq: number; cristais: number; protetores: number; corChama: string; nivel: number; titulo: string; pct: number; xpHoje: number; meta: number; tema: string | null; moldura: string | null;
  fonte: number; som: boolean; reduzirAnimacoes: boolean; email: string; chama: EstadoChama; marco: number; temporada: string; temporadaInicioEm: number | null;
  /** Energia (GAM-001); null com a flag ENERGIA_ATIVA desligada. */
  energia?: EnergiaStatus | null;
}
let cache: Status | null = null;
const ouvintes = new Set<(s: Status) => void>();
/** Pede à barra de status para recarregar (depois de ganhar XP, comprar etc.). */
export async function atualizarStatus() {
  try {
    const r = await fetch('/api/status');
    if (!r.ok) return;
    cache = await r.json();
    const d = document.documentElement;
    // a cor do usuário substitui só o AZUL da biblioteca visual (verde, amarelo e vermelho nunca mudam)
    if (cache!.tema) { d.style.setProperty('--color-accent', cache!.tema); d.style.setProperty('--g-user', cache!.tema); d.dataset.corUsuario = ''; }
    else { d.style.removeProperty('--color-accent'); d.style.removeProperty('--g-user'); delete d.dataset.corUsuario; }
    d.style.setProperty('--escala', String(cache!.fonte / 100));
    if (cache!.reduzirAnimacoes) d.dataset.movimento = 'reduzido'; else delete d.dataset.movimento;
    novaTemporada(cache!);
    try { localStorage.setItem('estudaai.som', cache!.som ? '1' : '0'); localStorage.setItem('estudaai.fonte', String(cache!.fonte)); cache!.tema ? localStorage.setItem('estudaai.tema', cache!.tema) : localStorage.removeItem('estudaai.tema'); } catch { /* modo privado */ }
    ouvintes.forEach(f => f(cache!));
  } catch { /* offline */ }
}
/**
 * Temporada nova (reset da pontuação): o aparelho descarta o que guardou de antes do reset — sessões offline
 * ainda não enviadas que começaram antes do início da temporada e os registros locais da ofensiva/congelamento.
 * O servidor também recusa pontos com data anterior (motor.ts: antesDaTemporada).
 */
function novaTemporada(s: Status) {
  try {
    const salva = localStorage.getItem('estudaai.temporada');
    if (salva === s.temporada) return;
    localStorage.setItem('estudaai.temporada', s.temporada);
    if (salva === null) return; // primeiro acesso neste aparelho
    ['estudaai.congelamento.uso', 'estudaai.congelamento.dias'].forEach(k => localStorage.removeItem(k));
    if (s.temporadaInicioEm) import('@/lib/offline-trilha').then(m => m.descartarAntesDe(s.temporadaInicioEm!)).catch(() => {});
  } catch { /* modo privado */ }
}

export function useStatus() {
  const [s, setS] = useState<Status | null>(cache);
  useEffect(() => { ouvintes.add(setS); if (!cache) atualizarStatus(); return () => { ouvintes.delete(setS); }; }, []);
  return s;
}

/** Chama da ofensiva (Ofensiva.tsx): com `estado`, apagada / amarela pulsante (em risco) / laranja viva (garantida). */
export function Chama({ seq, size = 20, estado, marco = 0 }: { seq: number; cor?: string; size?: number; estado?: EstadoChama; marco?: number }) {
  // desenho da biblioteca visual (components/art/Flame); sem `estado` (perfil de outra pessoa) usa só a sequência
  const e = estado ?? (seq > 0 ? 'garantida' : 'apagada');
  const st = e === 'apagada' ? 'off' : e === 'em_risco' ? 'risk' : marco >= 7 ? 'milestone' : 'active';
  const titulo = e === 'apagada' ? 'Ofensiva apagada' : e === 'em_risco' ? 'Ofensiva em risco hoje' : 'Ofensiva garantida hoje';
  return <Flame state={st} milestone={marco} size={Math.round(size * 1.35)} title={titulo} />;
}

export function BarraStatus() {
  const s = useStatus();
  if (!s) return <div style={{ flex: 1 }} />;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontWeight: 800, fontSize: 15 }} className="tnum">
      <Link href="/progresso" title={`Ofensiva de ${s.seq} dias`} style={{ display: 'flex', gap: 4, alignItems: 'center', color: 'inherit', textDecoration: 'none', minHeight: 44 }}><GameIcon tipo="flame" size={22} decorativo estado={s.chama === 'apagada' ? 'vazio' : s.chama === 'em_risco' ? 'ativo' : 'preenchido'} /><span>{s.seq}</span><span className="sr-only"> dias de ofensiva{s.chama === 'em_risco' ? ', em risco hoje' : s.chama === 'garantida' ? ', garantida hoje' : ''}</span></Link>
      {s.energia && <ContadorEnergia e={s.energia} />}
      <Link href="/perfil?aba=loja" title={`${s.cristais} diamantes`} style={{ display: 'flex', gap: 4, alignItems: 'center', color: 'inherit', textDecoration: 'none', minHeight: 44 }}><span data-wallet="diamante" style={{ display: 'flex', gap: 4, alignItems: 'center' }}><Diamond size={22} title="Diamantes" /><span>{s.cristais}</span></span><span className="sr-only"> diamantes</span></Link>
      <Link href="/perfil" title={`Nível ${s.nivel} · ${s.titulo}`} style={{ display: 'flex', gap: 6, alignItems: 'center', color: 'inherit', textDecoration: 'none', minHeight: 44 }}>
        <span>Nv {s.nivel}</span>
        <span style={{ width: 48 }}><ProgressBar value={Math.round(s.pct * 100)} max={100} height={8} mostrarContador={false} label={`Nível ${s.nivel}`} /></span>
      </Link>
    </div>
  );
}

function ativo(path: string, href: string) {
  const base = href.split('?')[0];
  if (href.includes('?')) return false;
  return path === base || path.startsWith(base + '/');
}

export function AppShell({ children, extra }: { children: React.ReactNode; extra?: React.ReactNode }) {
  const path = usePathname();
  const s = useStatus();
  const logout = useCallback(async () => { await fetch('/api/auth/logout', { method: 'POST' }); navigator.serviceWorker?.controller?.postMessage('sair'); location.assign('/login'); }, []);
  const [online, setOnline] = useState(true);
  useEffect(() => {
    // envia o que foi estudado offline assim que houver internet (o módulo só é baixado quando precisa)
    const enviar = () => import('@/lib/offline-trilha').then(m => m.sincronizar()).then(r => { if (r.enviadas) import('./trilha/Celebracoes').then(c => c.celebrar(r.novidades as never)); }).catch(() => {});
    setOnline(navigator.onLine);
    if (navigator.onLine) enviar();
    const on = () => { setOnline(true); enviar(); }, off = () => setOnline(false);
    addEventListener('online', on); addEventListener('offline', off);
    return () => { removeEventListener('online', on); removeEventListener('offline', off); };
  }, []);
  return (
    <div className="shell">
      <aside className="shell-side" aria-label="Navegação" data-noprint="">
        <div style={{ padding: '0 4px 12px' }}><Brand /></div>
        <nav aria-label="Principal" style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {LATERAL.map(l => (
            <Link key={l.href} href={l.href} className="side-link" aria-current={ativo(path, l.href) ? 'page' : undefined} title={l.label}>
              <Icon name={l.icon} size={20} /><span className="side-label">{l.label}</span>
            </Link>
          ))}
        </nav>
        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 16 }}>
          {s && (
            <Link href="/perfil" className="side-link" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 6, padding: '8px 12px', minHeight: 0 }} title={`Nível ${s.nivel}`}>
              <span style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800 }}><span>Nv {s.nivel}</span><span className="side-foot-text text-muted" style={{ fontWeight: 600, fontSize: 12 }}>{s.titulo}</span></span>
              <span className="bar" style={{ height: 6 }}><span style={{ display: 'block', width: `${Math.round(s.pct * 100)}%`, background: 'var(--xp)' }} /></span>
              <span className="side-foot-text text-muted" style={{ fontSize: 12 }}>{Math.round(s.pct * 100)}% para o nível {s.nivel + 1}</span>
            </Link>
          )}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
            <ThemeButton />
            <button className="btn btn-ghost btn-icon" onClick={logout} aria-label="Sair" title="Sair"><Icon name="log-out" size={18} /></button>
          </div>
        </div>
      </aside>
      <div className="shell-main">
        <header className="shell-top" data-noprint="">
          <span className="so-celular" style={{ display: 'contents' }}><BarraStatus /></span>
          <div style={{ flex: 1 }} />
          {extra}
          <span className="so-desktop" style={{ display: 'contents' }}><BarraStatus /></span>
          <span className="so-celular" style={{ display: 'contents' }}><ThemeButton /></span>
        </header>
        <AvisoOffline />
        {AVISO_TEMPORADA.ativo && (
          <p role="status" style={{ margin: '0 16px 8px', padding: '10px 14px', borderRadius: 12, background: 'var(--ice-100)', fontSize: 14 }}>
            <strong>Nova temporada{AVISO_TEMPORADA.data ? ` em ${AVISO_TEMPORADA.data}` : ''}.</strong> {AVISO_TEMPORADA.mensagem}
          </p>
        )}
        {!online && path !== '/offline' && (
          <Link href="/offline" role="status" style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '0 16px 8px', padding: '10px 14px', borderRadius: 12, background: 'var(--warn-100)', color: 'var(--warn)', fontSize: 14, fontWeight: 600, textDecoration: 'none' }}>
            <Icon name="wifi-off" size={16} />Sem internet. Toque para estudar no modo offline →
          </Link>
        )}
        {children}
      </div>
      <nav className="shell-bottom" aria-label="Abas" data-noprint="">
        {ABAS.map(l => (
          <Link key={l.href} href={l.href} aria-current={ativo(path, l.href) ? 'page' : undefined}>
            <Icon name={l.icon} size={22} />{l.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}

/** Tela de foco (lição, exercício, chefão, conversa): esconde a navegação. ✕ sai, pedindo confirmação se houver progresso. */
/** Energia no topo da aula (DS LessonBar): só leitura; some com a flag desligada. */
function EnergiaFoco() {
  const e = useStatus()?.energia;
  if (!e) return null;
  return <span aria-label={`${e.valor} de energia`} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 16, fontWeight: 900, color: 'var(--color-info-text)', flexShrink: 0 }}><GameIcon tipo="bolt" size={24} decorativo estado={e.valor > 0 ? 'preenchido' : 'vazio'} />{e.valor}</span>;
}

export function FocoShell({ children, topo, sair = '/hoje', confirmarSaida = false, rodape }: { children: React.ReactNode; topo?: React.ReactNode; sair?: string; confirmarSaida?: boolean; rodape?: React.ReactNode }) {
  const router = useRouter();
  const fechar = useCallback(() => {
    if (confirmarSaida && !confirm('Sair agora? O que você já respondeu fica salvo.')) return;
    router.push(sair);
  }, [confirmarSaida, router, sair]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape' && !(e.target instanceof HTMLTextAreaElement) && !document.querySelector('[role=dialog]')) fechar(); };
    addEventListener('keydown', k); return () => removeEventListener('keydown', k);
  }, [fechar]);
  return (
    <div className="foco">
      <header className="foco-top">
        <button className="btn btn-ghost btn-icon" onClick={fechar} aria-label="Sair (Esc)" title="Sair (Esc)"><Icon name="x" size={22} /></button>
        <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 12 }}>{topo}</div>
        <EnergiaFoco />
      </header>
      <main className="foco-corpo">{children}</main>
      {rodape && <div className="foco-rodape">{rodape}</div>}
    </div>
  );
}

export async function api<T>(url: string, init?: RequestInit & { json?: unknown }): Promise<T> {
  const res = await fetch(url, { ...init, headers: { ...(init?.json !== undefined ? { 'content-type': 'application/json' } : {}), ...init?.headers }, body: init?.json !== undefined ? JSON.stringify(init.json) : init?.body });
  if (res.status === 401) { location.href = '/login'; throw new Error('UNAUTHORIZED'); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.message || data.error || `HTTP ${res.status}`), { code: data.error, status: res.status, details: data.details });
  return data as T;
}
