/* 태극당 광주공장 · 설비 수리이력 — 오프라인 캐시 서비스워커
   index.html 은 단일 파일이라 앱 화면 전체가 캐시 하나로 열린다.
   기록은 localStorage, 사진은 업로드 큐(localStorage)에 남으므로
   인터넷이 끊겨도 조회·작성·인쇄가 모두 된다. */
const CACHE = 'tgd-repair-v2.6.1-20261212';
const SHELL = ['./index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('tgd-repair-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;                 /* Code.gs 저장·사진 업로드는 그대로 네트워크로 */
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;  /* 구글 시트 호출은 캐시하지 않는다 */
  if (url.pathname.endsWith('/index.html') || url.pathname.endsWith('/')) {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
    );
    return;
  }
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req)));
});
