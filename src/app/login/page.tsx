'use client';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Brand, ThemeButton, api } from '@/components/AppShell';
import { Icon } from '@/components/Icon';
import { Gota } from '@/components/jogo/Gota';
import { ease } from '@/components/motion';
import { BoasVindas, CHAVE_BOAS_VINDAS } from '@/components/BoasVindas';

type Modo = 'entrar' | 'criar' | 'esqueci';

const TITULO: Record<Modo, string> = { entrar: 'Entrar', criar: 'Criar conta', esqueci: 'Redefinir senha' };

/** Força da senha em 0–4 (só visual; a regra real é o mínimo de 8 caracteres). */
function forca(pw: string) {
  if (!pw) return 0;
  let n = pw.length >= 8 ? 1 : 0;
  if (pw.length >= 12) n++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) n++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw) || (n >= 2 && /\d/.test(pw))) n++;
  return Math.min(4, n);
}

export default function LoginPage() {
  const [modo, setModo] = useState<Modo>('entrar');
  const [email, setEmail] = useState(''), [pw, setPw] = useState('');
  const [verSenha, setVerSenha] = useState(false);
  const [errs, setErrs] = useState<{ email?: string; pw?: string; form?: string }>({});
  const [busy, setBusy] = useState(false), [enviado, setEnviado] = useState(false);
  // boas-vindas só na primeira visita (null = ainda não sabemos; evita piscar no carregamento)
  const [boasVindas, setBoasVindas] = useState<boolean | null>(null);
  useEffect(() => { try { setBoasVindas(!localStorage.getItem(CHAVE_BOAS_VINDAS)); } catch { setBoasVindas(false); } }, []);
  const fimBoasVindas = (m: 'criar' | 'entrar') => { try { localStorage.setItem(CHAVE_BOAS_VINDAS, '1'); } catch {} setModo(m); setBoasVindas(false); };

  // sem resposta em 25 s, desiste e avisa (em vez de ficar em "Entrando…" para sempre)
  const comPrazo = { signal: AbortSignal.timeout(25_000) };
  const msgErro = (err: unknown) => (err as Error).name === 'TimeoutError' || (err as Error).name === 'AbortError'
    ? 'O servidor demorou para responder. Verifique sua internet e tente de novo.' : (err as Error).message;

  const submit = async (create: boolean) => {
    const e: typeof errs = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) e.email = 'Informe um e-mail válido.';
    if (pw.length < 8) e.pw = 'A senha tem pelo menos 8 caracteres.';
    setErrs(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    try {
      await api<{ hasExam: boolean }>('/api/auth/login', { method: 'POST', json: { email, password: pw, create }, ...comPrazo });
      // navegação completa: o servidor já vê o cookie novo e nenhuma cópia antiga de /hoje é reaproveitada
      location.assign('/hoje');
    } catch (err) { setErrs({ form: msgErro(err) }); setBusy(false); }
  };

  const pedirLink = async () => {
    if (!/^\S+@\S+\.\S+$/.test(email)) { setErrs({ email: 'Informe um e-mail válido.' }); return; }
    setErrs({}); setBusy(true);
    try { await api('/api/auth/esqueci', { method: 'POST', json: { email }, ...comPrazo }); setEnviado(true); }
    catch (err) { setErrs({ form: msgErro(err) }); }
    setBusy(false);
  };
  const trocar = (m: Modo) => { setModo(m); setEnviado(false); setErrs({}); };

  const erro = (m?: string, id?: string) => (
    <AnimatePresence>{m && <motion.p id={id} role="alert" className="field-ajuda" data-tipo="erro" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ margin: 0 }}>{m}</motion.p>}</AnimatePresence>
  );
  const link: React.CSSProperties = { fontWeight: 800, color: 'var(--text-link)', textDecoration: 'none' };

  const f = forca(pw);
  const rotuloForca = pw.length < 8 ? `Mínimo de 8 caracteres (${pw.length}/8)` : ['', 'Senha ok', 'Senha boa', 'Senha forte', 'Senha muito forte'][f];

  if (boasVindas === null) return null;
  if (boasVindas) return (
    <>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--space-4) var(--space-4) 0' }}><Brand /><ThemeButton /></header>
      <BoasVindas onFim={fimBoasVindas} />
    </>
  );

  return (
    <>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--space-4)' }}>
        {modo === 'entrar'
          ? <Brand />
          : <button type="button" className="btn btn-ghost btn-icon" aria-label="Voltar" onClick={() => trocar('entrar')}><Icon name="chevron-left" size={22} /></button>}
        <ThemeButton />
      </header>
      <main style={{ flex: 1, width: '100%', maxWidth: 420, margin: '0 auto', padding: '0 20px 34px', display: 'flex', flexDirection: 'column' }}>
        <AnimatePresence mode="wait">
          <motion.div key={modo} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25, ease }} style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            {modo === 'criar' ? (
              <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginTop: 8 }}>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <h1 style={{ margin: 0, fontSize: 28, lineHeight: '36px', fontWeight: 900 }}>Crie sua conta</h1>
                  <p className="text-muted" style={{ margin: 0, fontSize: 16, lineHeight: '24px' }}>Seu progresso fica salvo em qualquer aparelho.</p>
                </div>
                <Gota humor="incentivando" size={72} decorativa />
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, marginTop: 8, textAlign: 'center' }}>
                <Gota humor={modo === 'esqueci' ? 'pensativo' : 'feliz'} size={80} decorativa />
                <h1 style={{ margin: 0, fontSize: 24, lineHeight: '32px', fontWeight: 900 }}>{modo === 'esqueci' ? 'Esqueceu a senha?' : 'Que bom te ver de novo'}</h1>
                {modo === 'esqueci' && !enviado && <p className="text-muted" style={{ margin: 0, fontSize: 15 }}>Informe o e-mail da sua conta. Vamos enviar um link para você criar uma senha nova.</p>}
              </div>
            )}

            <form noValidate aria-label={TITULO[modo]} onSubmit={e => { e.preventDefault(); if (modo === 'esqueci') pedirLink(); else submit(modo === 'criar'); }}
              style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 24 }}>
              {enviado ? (
                <p role="status" className="card" style={{ margin: 0, padding: 16 }}>Se existir uma conta com <strong>{email}</strong>, enviamos um link para redefinir a senha. Ele vale por 1 hora. Confira também a caixa de spam.</p>
              ) : (
                <div className="field" style={{ gap: 8 }}>
                  <label htmlFor="email">E-mail</label>
                  <input id="email" className="input" type="email" autoComplete="email" placeholder="voce@email.com" value={email} onChange={e => setEmail(e.target.value)} aria-invalid={!!errs.email} aria-describedby="email-err" />
                  {erro(errs.email, 'email-err')}
                </div>
              )}

              {modo !== 'esqueci' && (
                <div className="field" style={{ gap: 8 }}>
                  <label htmlFor="pw">Senha</label>
                  <div style={{ position: 'relative', display: 'flex' }}>
                    <input id="pw" className="input" type={verSenha ? 'text' : 'password'} autoComplete={modo === 'criar' ? 'new-password' : 'current-password'}
                      placeholder={modo === 'criar' ? 'Mínimo de 8 caracteres' : 'Sua senha'} value={pw} onChange={e => setPw(e.target.value)}
                      aria-invalid={!!errs.pw} aria-describedby="pw-err" style={{ paddingRight: 52 }} />
                    <button type="button" aria-label={verSenha ? 'Esconder senha' : 'Mostrar senha'} aria-pressed={verSenha} onClick={() => setVerSenha(v => !v)}
                      style={{ position: 'absolute', right: 4, top: 4, width: 44, height: 44, border: 'none', background: 'transparent', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                      <Icon name={verSenha ? 'eye-off' : 'eye'} size={20} />
                    </button>
                  </div>
                  {modo === 'criar' && pw && (
                    <>
                      <div aria-hidden style={{ display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', gap: 4 }}>
                        {[1, 2, 3, 4].map(i => <span key={i} style={{ height: 6, borderRadius: 999, background: pw.length >= 8 && i <= f ? 'var(--color-primary)' : 'var(--border-default)', transition: 'background .2s' }} />)}
                      </div>
                      <span className="field-ajuda" data-tipo={pw.length >= 8 ? 'ok' : undefined} aria-live="polite">{rotuloForca}</span>
                    </>
                  )}
                  {erro(errs.pw, 'pw-err')}
                  {modo === 'entrar' && (
                    <a href="#" onClick={e => { e.preventDefault(); trocar('esqueci'); }} style={{ ...link, alignSelf: 'flex-end', minHeight: 32, display: 'flex', alignItems: 'center', fontSize: 14 }}>Esqueci minha senha</a>
                  )}
                </div>
              )}

              {erro(errs.form)}
              {!enviado && (
                <motion.button whileTap={{ y: 2 }} className="btn btn-primary btn-lg btn-block" type="submit" disabled={busy}>
                  {modo === 'esqueci' ? (busy ? 'Enviando…' : 'Enviar link') : modo === 'criar' ? (busy ? 'Criando…' : 'Criar conta') : (busy ? 'Entrando…' : 'Entrar')}
                </motion.button>
              )}
            </form>

            <p style={{ margin: 'auto 0 0', paddingTop: 32, textAlign: 'center', fontSize: 15, fontWeight: 600 }}>
              {modo === 'entrar' && <>Novo por aqui? <a href="#" style={link} onClick={e => { e.preventDefault(); trocar('criar'); }}>Criar conta</a></>}
              {modo === 'criar' && <>Já tem conta? <a href="#" style={link} onClick={e => { e.preventDefault(); trocar('entrar'); }}>Entrar</a></>}
              {modo === 'esqueci' && <a href="#" style={link} onClick={e => { e.preventDefault(); trocar('entrar'); }}>Voltar para o login</a>}
            </p>
          </motion.div>
        </AnimatePresence>
      </main>
    </>
  );
}
