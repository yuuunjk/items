/* 우리집 물건수첩 · items v1.1.0
   앱 껍데기만 캐시하고, 화면(navigation)은 항상 네트워크를 먼저 본다.
   → 새 버전을 올리면 다음에 열 때 바로 반영되고, 오프라인에서는 마지막 화면이 열린다.
   v1.1.0 — 사진 자동 입력·매뉴얼·사용법 기록·시트 동기화
   v1.1.0-r2 — 키치 아이콘 교체 + 코발트·로즈·버터 톤 UI
   v1.1.0-r3 — 헤더 로고를 앱 아이콘과 같은 그림으로 + 내부 레이아웃 스티커 톤 + 글씨 크기 +1~1.5px
   v1.1.0-r4 — 매니페스트 orientation 제거: 기기의 회전 잠금(세로 고정/자동 회전) 설정을 따름 */
const CACHE = 'items-v1.1.0-r4';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png?v=3',
  './icon-512.png?v=3',
  './icon-maskable-512.png?v=3',
  './apple-touch-icon.png?v=3'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(ASSETS))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // 폰트 CDN 등은 브라우저 캐시에 맡긴다

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put('./index.html', copy)).catch(() => {});
          return res;
        })
        .catch(() => caches.match('./index.html').then((r) => r || caches.match('./')))
    );
    return;
  }

  e.respondWith(
    caches.match(req).then((hit) => {
      const net = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => hit);
      return hit || net;
    })
  );
});
