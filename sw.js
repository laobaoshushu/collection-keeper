/* 已购收藏夹 · Service Worker
   作用：把页面外壳（HTML、图标、清单）缓存到本机，让 iPhone 上的独立窗口能秒开、断网也能查看；
   数据与图片按「网络优先 / 缓存兜底」处理，不做任何写入拦截，同步逻辑仍由页面自己走 GitHub API。 */
const VER = 'v1.2';
const CACHE = 'ck-' + VER;
const SHELL = [
  './index.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png'
];

// 安装：逐个拉取外壳并缓存（cache:'reload' 绕过中间缓存，保证拿到最新 HTML）
self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.all(SHELL.map(async (u) => {
      try {
        const r = await fetch(new Request(u, { cache: 'reload' }));
        if (r && r.ok) await c.put(u, r.clone());
      } catch (_) { /* 单个失败不影响其余 */ }
    }));
    await self.skipWaiting();
  })());
});

// 激活：清掉旧版本缓存，立即接管所有页面
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith('ck-') && k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

// 网络优先：成功则顺手更新缓存，失败则回退缓存
async function netFirst(req, c) {
  try {
    const r = await fetch(req);
    if (r && r.ok) c.put(req, r.clone());
    return r;
  } catch (err) {
    const hit = (await c.match(req)) || (await c.match(req, { ignoreSearch: true }));
    if (hit) return hit;
    throw err;
  }
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (_) { return; }
  if (url.origin !== self.location.origin) return; // jsDelivr 等外部资源不接管

  // 1) 打开页面：网络优先，断网回退到外壳
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      try {
        const r = await fetch(new Request(req.url, { cache: 'reload' }));
        if (r && r.ok) c.put('./index.html', r.clone());
        return r;
      } catch (_) {
        return (await c.match('./index.html')) || (await c.match('./')) || Response.error();
      }
    })());
    return;
  }

  // 2) 数据清单：网络优先（保证拿到最新），失败用上次缓存
  if (/\/data\/[^/]+\.json$/.test(url.pathname)) {
    e.respondWith(caches.open(CACHE).then((c) => netFirst(req, c)));
    return;
  }

  // 3) 商品图：网络优先，失败回退缓存。新图优先从仓库拉取，避免旧缓存长期占位；离线时才用本机缓存图。
  if (url.pathname.includes('/index_img/')) {
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      try {
        const r = await fetch(req);
        if (r && r.ok) c.put(req, r.clone());
        return r;
      } catch (_) {
        const hit = await c.match(req);
        if (hit) return hit;
        throw _;
      }
    })());
    return;
  }

  // 4) 其余同源静态（图标、manifest）：缓存优先
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(req, { ignoreSearch: true });
    if (hit) return hit;
    return netFirst(req, c);
  })());
});
