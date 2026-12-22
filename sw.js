// リズムトレクエスト — Service Worker（版55・版70で修正）
// 目的は「アプリとして入れられるようにする」ことだけ。
// ・ページ（index.html）は必ずネットから最新を取る。電波がないときだけ、前に取ったページを出す
// ・音・絵・フォントには手を出さない（ブラウザのふつうの読み込みのまま）→ 直した版がすぐ届く・端末の容量を食わない
const CACHE = 'tsg-quest-v1';
self.addEventListener('install', (e) => { self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith('tsg-quest-') && k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || req.mode !== 'navigate') return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(req);
      // 版70：控えるのはアプリのページ（HTML）だけ。動画や絵を直接開いたときに、控えが入れかわらないように
      if (res && res.status === 200 && (res.headers.get('Content-Type') || '').includes('text/html')) cache.put('./', res.clone());
      return res;
    } catch (err) {
      return (await cache.match('./')) || Response.error();
    }
  })());
});
