// Service Worker (seção 6.8 do documento v2).
// - Imagens das questões do ENEM e o Pyodide (CDN): cache-first, são imutáveis.
// - Páginas: rede primeiro; o cache só é usado sem internet (o esqueleto do app abre offline).
//   Nunca guarda redirecionamentos (ex.: /hoje → /login antes do login) nem os dados de navegação do Next (?_rsc=),
//   senão uma cópia velha "manda para o login" e o app fica preso em "Entrando…".
// - API: sempre pela rede; sem conexão devolve a última resposta guardada de GETs (plano de hoje, lição aberta).
const CACHE = 'estudaai-v5', IMAGES = 'estudaai-img-v1', PYODIDE = 'estudaai-pyodide-v0.27.2', API = 'estudaai-api-v1';
const SHELL = ['/offline', '/hoje', '/trilha', '/revisao', '/ingles', '/perfil', '/progresso', '/manifest.json', '/icon-192.png', '/workers/python.js'];
const MANTER = [CACHE, IMAGES, PYODIDE, API];

// guarda o esqueleto um a um, pulando o que redireciona (sem login, /hoje responde com a página de login)
const guardarShell = c => Promise.all(SHELL.map(u => fetch(u, { credentials: 'include' }).then(res => { if (res.ok && !res.redirected) return c.put(u, res); }).catch(() => {})));
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(guardarShell).catch(() => {}).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => !MANTER.includes(k)).map(k => caches.delete(k)))).then(() => self.clients.claim())));

const paraOffline = () => new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Offline</title><script>location.replace("/offline")</script><p style="font-family:sans-serif;padding:24px">Sem internet. <a href="/offline">Abrir o modo offline</a></p>', { headers: { 'content-type': 'text/html; charset=utf-8' } });
const cacheFirst = (nome, req) => caches.open(nome).then(async c => (await c.match(req)) || fetch(req).then(res => { if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res; }));

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (url.hostname === 'cdn.jsdelivr.net' && url.pathname.includes('/pyodide/')) { e.respondWith(cacheFirst(PYODIDE, e.request)); return; }
  if (url.origin !== location.origin) return;
  if (url.pathname.startsWith('/api/images/')) { e.respondWith(cacheFirst(IMAGES, e.request)); return; }
  if (url.pathname.startsWith('/api/')) {
    // GETs úteis offline: guarda a última resposta boa
    const guardar = /^\/api\/(hoje|status|trilha|revisao|ingles|perfil|progresso)(\/|$|\?)/.test(url.pathname + url.search);
    e.respondWith(fetch(e.request).then(res => { if (guardar && res.ok) caches.open(API).then(c => c.put(e.request, res.clone())); return res; })
      .catch(() => caches.match(e.request).then(r => r || new Response('{"error":"OFFLINE","message":"Sem conexão. Recursos de IA precisam de internet."}', { status: 503, headers: { 'content-type': 'application/json' } }))));
    return;
  }
  // navegação do Next no cliente (RSC): sempre pela rede, nunca do cache
  if (e.request.headers.get('RSC') || url.searchParams.has('_rsc')) return;
  e.respondWith(caches.open(CACHE).then(c => fetch(e.request)
    .then(res => { if (res.ok && !res.redirected && !/^\/(login|redefinir)/.test(url.pathname)) c.put(e.request, res.clone()); return res; })
    // sem internet: cópia guardada desta página ou o modo offline (que fica guardado no aparelho)
    .catch(async () => (await c.match(e.request)) || (e.request.mode === 'navigate' && url.pathname !== '/offline' ? paraOffline() : Response.error()))));
});

// Ao sair da conta: apaga respostas guardadas da API (são do usuário anterior).
self.addEventListener('message', e => { if (e.data === 'sair') e.waitUntil(caches.delete(API)); });

// Web Push: mostra o lembrete enviado pelo servidor (/api/cron/lembretes).
self.addEventListener('push', e => {
  const d = (() => { try { return e.data.json(); } catch { return { titulo: 'EstudaAI', corpo: e.data ? e.data.text() : 'Hora de estudar!' }; } })();
  e.waitUntil(self.registration.showNotification(d.titulo || 'EstudaAI', {
    body: d.corpo, icon: '/icon-192.png', badge: '/icon-192.png', data: { url: d.url || '/hoje' },
    ...(d.tag ? { tag: d.tag, renotify: true } : {}),
  }));
});
// Toque na notificação: reaproveita uma janela do app aberta; senão abre uma nova.
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || '/hoje', self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => {
    const w = ws.find(c => c.url.startsWith(self.location.origin));
    return w ? w.focus().then(f => (f || w).navigate(url)).catch(() => self.clients.openWindow(url)) : self.clients.openWindow(url);
  }));
});
