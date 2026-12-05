'use client';
import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Brand, ThemeButton, api } from '@/components/AppShell';
import { Icon } from '@/components/Icon';

function Conteudo() {
  const token = useSearchParams().get('token') || '';
  const [pw, setPw] = useState(''), [pw2, setPw2] = useState('');
  const [erro, setErro] = useState(''), [busy, setBusy] = useState(false);

  const enviar = async () => {
    if (pw.length < 8) return setErro('A nova senha precisa ter pelo menos 8 caracteres.');
    if (pw !== pw2) return setErro('As duas senhas não são iguais.');
    setErro(''); setBusy(true);
    try {
      await api('/api/auth/redefinir', { method: 'POST', json: { token, password: pw }, signal: AbortSignal.timeout(25_000) });
      location.assign('/hoje');
    } catch (e) { setErro((e as Error).name === 'TimeoutError' ? 'O servidor demorou para responder. Tente de novo.' : (e as Error).message); setBusy(false); }
  };

  return (
    <>
      <header style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--space-4)' }}><Brand /><ThemeButton /></header>
      <main style={{ flex: 1, maxWidth: 420, width: '100%', margin: '0 auto', padding: 'var(--space-8) var(--space-4)' }}>
        {!token ? (
          <p role="alert">Link inválido. <a href="/login">Volte ao login</a> e use "Esqueci minha senha" para receber um novo.</p>
        ) : (
          <form noValidate onSubmit={e => { e.preventDefault(); enviar(); }} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <h3 style={{ margin: 0 }}>Criar nova senha</h3>
            <div className="field">
              <label htmlFor="pw">Nova senha</label>
              <input id="pw" className="input" type="password" autoComplete="new-password" value={pw} onChange={e => setPw(e.target.value)} style={{ minHeight: 44 }} />
            </div>
            <div className="field">
              <label htmlFor="pw2">Repita a nova senha</label>
              <input id="pw2" className="input" type="password" autoComplete="new-password" value={pw2} onChange={e => setPw2(e.target.value)} style={{ minHeight: 44 }} />
            </div>
            {erro && <p role="alert" style={{ margin: 0, fontSize: 13, color: 'var(--color-accent-700)' }}>{erro}</p>}
            <button className="btn btn-primary btn-block" type="submit" disabled={busy} style={{ minHeight: 48, justifyContent: 'space-between' }}>
              {busy ? 'Salvando…' : 'Salvar e entrar'} <Icon name="arrow-right" />
            </button>
            <p className="text-muted" style={{ margin: 0, fontSize: 13 }}><a href="/login">Voltar para o login</a></p>
          </form>
        )}
      </main>
    </>
  );
}

export default function RedefinirPage() { return <Suspense><Conteudo /></Suspense>; }
