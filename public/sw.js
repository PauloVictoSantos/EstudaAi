// Service Worker (seção 6.8 do documento v2).
// - Imagens das questões do ENEM e o Pyodide (CDN): cache-first, são imutáveis.
// - Páginas: stale-while-revalidate (o esqueleto do app abre sem internet).
// - API: sempre pela rede; sem conexão devolve a última resposta guardada de GETs (plano de hoje, lição aberta).
const CACHE = 'estudaai-v4', IMAGES = 'estudaai-img-v1', PYODIDE = 'estudaai-pyodide-v0.27.2', API = 'estudaai-api-v1';
const SHELL = ['/offline', '/hoje', '/trilha', '/revisao', '/ingles', '/perfil', '/progresso', '/manifest.json', '/icon-192.png', '/workers/python.js'];
const MANTER = [CACHE, IMAGES, PYODIDE, API];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(() => {}).then(() => self.skipWaiting())));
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
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request);
    // sem internet e sem cópia desta página: leva para o modo offline (que fica guardado no aparelho)
    const net = fetch(e.request).then(res => { if (res.ok) c.put(e.request, res.clone()); return res; }).catch(() => hit || (e.request.mode === 'navigate' && url.pathname !== '/offline'
      ? paraOffline() : Response.error()));
    return hit || net;
  }));
});

// Web Push (fase 7): mostra o lembrete enviado pelo servidor.
self.addEventListener('push', e => {
  const d = (() => { try { return e.data.json(); } catch { return { titulo: 'EstudaAI', corpo: e.data ? e.data.text() : 'Hora de estudar!' }; } })();
  e.waitUntil(self.registration.showNotification(d.titulo || 'EstudaAI', { body: d.corpo, icon: '/icon-192.png', badge: '/icon-192.png', data: { url: d.url || '/hoje' } }));
});
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.openWindow(e.notification.data?.url || '/hoje')); });
