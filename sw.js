// Offline cache for استوديو الإخراج الذكي.
// - The app files are stored at install, so the app opens with no internet after the first visit.
// - Pages and scripts open from the stored copy at once (no waiting for the network), then are checked
//   in the background: only changed files are downloaded, and they appear on the next open.
// - Icons, fonts and other files are served from the cache and refreshed in the background.
const CACHE = 'hisham-studio-v352';
const FILES = ['./', 'index.html', 'dashboard.html', 'adm.html', 'adm-art.js', 'adm-pro.js', 'adm-flow.js', 'adm-frames.js', 'adm-smart.js', 'adm-voice.js', 'adm-ask.js', 'adm-export.js', 'adm-music.js', 'vendor/mp4-muxer/mp4-muxer.js', 'fonts/alexandria-arabic.woff2', 'fonts/alexandria-latin.woff2', 'fonts/readex-pro-arabic.woff2', 'fonts/readex-pro-latin.woff2', 'fonts/baloo-bhaijaan-2-arabic.woff2', 'fonts/baloo-bhaijaan-2-latin.woff2', 'hand-pen-v.png', 'director.html', 'three.min.js', 'doll-dict.js', 'refs.html', 'studio-v2.js', 'song-fix.html', 'song.html', 'ad.html', 'film.html', 'film-sync.js', 'film-reply.js', 'film-status.js', 'film-refs.js', 'doc.html', 'execute.html','guide.html', 'montage.html', 'content.html', 'wa.html', 'library.html', 'misc.html', 'ebda3.html', 'workflow.html', 'map.html', 'guides.js', 'mapbtn.js', 'reference.html', 'series.html', 'ideas-lib.js', 'agency.html', 'agency.webmanifest', 'icons/agency-192.png', 'icons/agency-512.png', 'icons/agency-180.png', 'core.js', 'review.js', 'takes.js', 'fest.html', 'files.js', 'pick.js', 'crew.js', 'seam.js', 'places.js', 'maket.js', 'walk.html', 'trail.html', 'trail.js', 'trail-data.js', 'go.js', 'walk.js', 'place3d.js', 'automontage.js', 'files.html', 'copyopt.js', 'roles.js', 'fieldtools.js', 'manifest.webmanifest', 'icons/film-192.png', 'icons/film-512.png', 'icons/film-180.png', 'icons/ad-192.png', 'icons/ad-512.png', 'icons/ad-180.png', 'icons/song-192.png', 'icons/song-512.png', 'icons/song-180.png', 'icons/doc-192.png', 'icons/doc-512.png', 'icons/doc-180.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png',
  'apple-touch-icon.png', 'fonts/cairo-arabic.woff2', 'fonts/cairo-latin.woff2', 'fonts/cairo-latin-ext.woff2', 'fonts/tajawal-ar-400.woff2', 'fonts/tajawal-ar-700.woff2', 'fonts/tajawal-ar-800.woff2', 'fonts/tajawal-ar-900.woff2', 'fonts/almarai-ar-400.woff2', 'fonts/almarai-ar-700.woff2', 'fonts/almarai-ar-800.woff2', 'fonts/changa-ar-400.woff2', 'fonts/changa-ar-700.woff2', 'fonts/changa-ar-800.woff2', 'fonts/el-messiri-ar-400.woff2', 'fonts/el-messiri-ar-700.woff2', 'fonts/lalezar-ar-400.woff2', 'guide.pdf'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'no-cache' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => !k.startsWith('hakkaa-') && k !== CACHE && k !== FONTS_CACHE && k !== 'hs-share' && k !== 'hs-models').map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const FONTS_CACHE = 'hs-fonts';
const offline = () => new Response('غير متصل بالإنترنت', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });

const tag = r => r && (r.headers.get('etag') || r.headers.get('last-modified'));
const changed = (a, b) => !(a && tag(a) && tag(a) === tag(b));
// ملف واحد اتغير: ننزّل الصفحات والسكربتات كلها الأول، وبعدها نبدّلهم مع بعض، فمفيش صفحة جديدة تشتغل مع سكربت قديم
let busy = null;
const refreshAll = () => busy || (busy = (async () => {
  try {
    const cache = await caches.open(CACHE), names = FILES.filter(f => /\.(html|js)$/.test(f));
    const got = await Promise.all(names.map(f => fetch(f, { cache: 'no-cache' })));
    if (got.some(r => !r.ok)) return;
    const body = await Promise.all(got.map(async (r, i) => changed(await cache.match(names[i]), r) ? new Response(await r.blob(), { status: 200, headers: r.headers }) : null));
    await Promise.all(body.map((r, i) => r && cache.put(names[i], r)));
  } catch (x) {} finally { busy = null; }
})());

self.addEventListener('fetch', e => {
  const req = e.request;
  // نص جاي من قائمة «مشاركة» في أندرويد: نخزنه ونفتح استوديو الأفلام ياخده
  if (req.method === 'POST' && new URL(req.url).pathname.endsWith('/share-target')) {
    e.respondWith((async () => {
      try {
        const f = await req.formData();
        const t = String(f.get('text') || f.get('url') || f.get('title') || '');
        if (t) await (await caches.open('hs-share')).put('shared-reply', new Response(t));
      } catch (x) {}
      return Response.redirect('film.html?shared=1', 303);
    })());
    return;
  }
  if (req.method === 'GET' && /^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(req.url)) {
    // Google Fonts: stored after the first download, so the fonts work with no internet later
    e.respondWith(caches.open(FONTS_CACHE).then(async c => {
      const hit = await c.match(req);
      if (hit) return hit;
      try { const res = await fetch(req); if (res && (res.ok || res.type === 'opaque')) c.put(req, res.clone()); return res; }
      catch (x) { return new Response('', { status: 504 }); }
    }));
    return;
  }
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return; // AI, translation & Google go to the network
  const pn = new URL(req.url).pathname;
  if (pn.indexOf('/vendor/mediapipe/') > -1) { // أداة التعرّف على الأجسام: تتخزن عند أول استخدام ومش بتتمسح مع التحديثات
    e.respondWith(caches.open('hs-models').then(async c => {
      const hit = await c.match(req); if (hit) return hit;
      try { const res = await fetch(req); if (res && res.ok) c.put(req, res.clone()); return res; } catch (x) { return offline(); }
    }));
    return;
  }
  const isPage = req.mode === 'navigate' || /\/([\w.-]+\.(?:html|js))?$/.test(pn);
  const pageKey = /\/$/.test(pn) ? 'index.html' : pn.split('/').pop();

  if (isPage) {
    // النسخة المحفوظة بتفتح فورًا، والتحقق من الجديد بيحصل بعدها في الخلفية ويظهر في الفتحة الجاية.
    // طلب بـ no-store/reload (زرار التحديث) بيروح للنت على طول.
    const fromNet = req.cache === 'no-store' || req.cache === 'reload';
    const both = caches.open(CACHE).then(async cache => ({ cache, hit: await cache.match(pageKey) }));
    const net = both.then(({ cache, hit }) => fetch(req.url, { cache: fromNet ? 'reload' : 'no-cache' }).then(async res => {
      if (res && res.ok) {
        if (!hit) await cache.put(pageKey, res.clone());
        else if (changed(hit, res)) e.waitUntil(refreshAll());
      }
      return res;
    }).catch(() => null));
    e.waitUntil(net);
    e.respondWith(both.then(async ({ hit }) => {
      if (hit && !fromNet) return hit;
      return (await net) || hit || offline();
    }));
    return;
  }

  e.respondWith(caches.open(CACHE).then(async cache => {
    const hit = await cache.match(req, { ignoreSearch: true });
    const net = fetch(req).then(res => {
      if (res && res.ok) cache.put(req, res.clone());
      return res;
    }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    return (await net) || offline();
  }));
});
