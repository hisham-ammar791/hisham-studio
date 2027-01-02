// Offline cache for استوديو الإخراج الذكي.
// - The app files are stored at install, so the app opens with no internet after the first visit.
// - Everything opens from the stored copy with no network requests. A new version = a new sw.js:
//   only files whose content hash (SUMS) changed are downloaded, then the whole set switches together.
// - After ANY change to a listed file run: python3 tools/stamp.py  (tools/check.py fails otherwise)
const CACHE = 'hisham-studio-v413';
const FILES = ['./', 'index.html','home.js','flow-ui.js','work-file.js', 'gate.js', 'exact.js', 'dashboard.html', 'adm.html', 'adm-art.js', 'adm-pro.js', 'adm-flow.js', 'adm-frames.js', 'adm-smart.js', 'adm-voice.js', 'adm-ask.js', 'adm-export.js', 'adm-safe.js', 'adm-types.js', 'adm-dot.js', 'adtypes.js', 'adm-music.js', 'vendor/mp4-muxer/mp4-muxer.js', 'fonts/alexandria-arabic.woff2', 'fonts/alexandria-latin.woff2', 'fonts/readex-pro-arabic.woff2', 'fonts/readex-pro-latin.woff2', 'fonts/baloo-bhaijaan-2-arabic.woff2', 'fonts/baloo-bhaijaan-2-latin.woff2', 'hand-pen-v.png', 'director.html', 'three.min.js', 'doll-dict.js', 'refs.html', 'studio-v2.js', 'song-fix.html', 'song.html', 'ad.html', 'film.html', 'film-sync.js', 'film-reply.js', 'film-status.js', 'film-refs.js', 'doc.html', 'execute.html','guide.html', 'montage.html', 'content.html', 'wa.html', 'library.html', 'misc.html', 'ebda3.html', 'workflow.html', 'map.html', 'guides.js', 'mapbtn.js', 'reference.html', 'series.html', 'ideas-lib.js', 'agency.html', 'agency.webmanifest', 'icons/agency-192.png', 'icons/agency-512.png', 'icons/agency-180.png', 'core.js', 'review.js', 'takes.js', 'fest.html', 'files.js', 'pick.js', 'scheme.js', 'team.js', 'crew.js', 'seam.js', 'places.js', 'maket.js', 'walk.html', 'game.html', 'game/app.js', 'game/engine.js', 'game/verbs.js', 'game/props.js', 'game/places.js', 'game/addons.js', 'game/model.glb', 'trail.html', 'trail.js', 'trail-data.js', 'go.js', 'walk.js', 'place3d.js', 'automontage.js', 'files.html', 'copyopt.js', 'roles.js', 'fieldtools.js', 'manifest.webmanifest', 'icons/film-192.png', 'icons/film-512.png', 'icons/film-180.png', 'icons/ad-192.png', 'icons/ad-512.png', 'icons/ad-180.png', 'icons/song-192.png', 'icons/song-512.png', 'icons/song-180.png', 'icons/doc-192.png', 'icons/doc-512.png', 'icons/doc-180.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png',
  'apple-touch-icon.png', 'fonts/cairo-arabic.woff2', 'fonts/cairo-latin.woff2', 'fonts/cairo-latin-ext.woff2', 'fonts/tajawal-ar-400.woff2', 'fonts/tajawal-ar-700.woff2', 'fonts/tajawal-ar-800.woff2', 'fonts/tajawal-ar-900.woff2', 'fonts/almarai-ar-400.woff2', 'fonts/almarai-ar-700.woff2', 'fonts/almarai-ar-800.woff2', 'fonts/changa-ar-400.woff2', 'fonts/changa-ar-700.woff2', 'fonts/changa-ar-800.woff2', 'fonts/el-messiri-ar-400.woff2', 'fonts/el-messiri-ar-700.woff2', 'fonts/lalezar-ar-400.woff2', 'guide.pdf'];

// بصمة محتوى كل ملف (بيكتبها tools/stamp.py). النسخة الجديدة بتنزّل الملفات اللي بصمتها اتغيرت بس، والباقي بيتنسخ من النسخة اللي على الموبايل.
const SUMS = {'./':'bb835f20610b','index.html':'bb835f20610b','home.js':'abc338540eca','flow-ui.js':'eff1d08ce92a','work-file.js':'28f91c71fc02','gate.js':'592f235370b0','exact.js':'d4c63bd17a92','dashboard.html':'a51cfe268b03','adm.html':'64cfc1a89ef8','adm-art.js':'9861ca75c0d5','adm-pro.js':'ec0f059df96c','adm-flow.js':'90bc2903a567','adm-frames.js':'887629264a3e','adm-smart.js':'0489194aa44c','adm-voice.js':'51e5a34c7806','adm-ask.js':'824398b82558','adm-export.js':'331c3db19ae1','adm-safe.js':'a4c06d065bde','adm-types.js':'ef1bfe4a3488','adm-dot.js':'5f010aa67810','adtypes.js':'53830dfa8f95','adm-music.js':'16675c9a7806','vendor/mp4-muxer/mp4-muxer.js':'cc4d30bd20b9','fonts/alexandria-arabic.woff2':'e8d8ca61d4da','fonts/alexandria-latin.woff2':'98ccec0bc3c4','fonts/readex-pro-arabic.woff2':'b5815b71c48e','fonts/readex-pro-latin.woff2':'7074eeb987a2','fonts/baloo-bhaijaan-2-arabic.woff2':'643bd83b53ec','fonts/baloo-bhaijaan-2-latin.woff2':'332a4fc624d7','hand-pen-v.png':'54437c5af876','director.html':'d1bcd042f3ff','three.min.js':'8a5f7249903b','doll-dict.js':'db92e966d7e3','refs.html':'74c2fb6f9800','studio-v2.js':'31a5fcc55af3','song-fix.html':'3de90a790bdb','song.html':'887f121a3123','ad.html':'791e50c892ff','film.html':'00267e260a1b','film-sync.js':'62c3c69a8bfb','film-reply.js':'525166b70058','film-status.js':'c50fcfafb086','film-refs.js':'c36ab85563f5','doc.html':'fe6311290d45','execute.html':'0ce4e1463aba','guide.html':'8f095e720eb4','montage.html':'a533008584e8','content.html':'39603c5a3078','wa.html':'499c3f69b282','library.html':'eee7f02bbde7','misc.html':'e1a46492c4bc','ebda3.html':'b011841c311f','workflow.html':'3b5af813785f','map.html':'dba7239a2538','guides.js':'73f3f2792e1f','mapbtn.js':'daa4f00bb278','reference.html':'4c5b6dc2168e','series.html':'dd51cbebde20','ideas-lib.js':'2c6cbd010c3b','agency.html':'8003a47db30c','agency.webmanifest':'19725614e67d','icons/agency-192.png':'444c2c95f2d9','icons/agency-512.png':'6b67987fc587','icons/agency-180.png':'13ce9f10adfd','core.js':'6cac8ed5de20','review.js':'9d35236ada47','takes.js':'74ed3b997b4f','fest.html':'a185dc7b2f8d','files.js':'5b4155d632f9','pick.js':'d59079dcd6a1','scheme.js':'b42a8a3841c4','team.js':'f76e9eeca079','crew.js':'7bc891523b1f','seam.js':'a600a2cf2328','places.js':'a38f1976955e','maket.js':'161af3f9f647','walk.html':'d562ff6da36b','game.html':'86e75e282c46','game/app.js':'5d0934907695','game/engine.js':'ab44a423d5c6','game/verbs.js':'122e84226c58','game/props.js':'3a7ebcd488cb','game/places.js':'6f5c201e1ce5','game/addons.js':'0103cf231dd1','game/model.glb':'666cf05ab46d','trail.html':'efb038fa185c','trail.js':'ea3330caa839','trail-data.js':'eca04d75a65d','go.js':'9eeaf4879494','walk.js':'f9d009a029a3','place3d.js':'83afcbe2db41','automontage.js':'38f8250b5731','files.html':'99b916abf2aa','copyopt.js':'26fd312adc8e','roles.js':'a77aed67b742','fieldtools.js':'3911b968c57e','manifest.webmanifest':'bbd0087e6846','icons/film-192.png':'8b6c37076633','icons/film-512.png':'dd50357f6a3e','icons/film-180.png':'ba8844ae5b29','icons/ad-192.png':'e361c75917bd','icons/ad-512.png':'ca2c94707dc8','icons/ad-180.png':'39229597fe40','icons/song-192.png':'e992001d649a','icons/song-512.png':'fa46c9212a54','icons/song-180.png':'1ce9b3d11437','icons/doc-192.png':'5068b2f66f27','icons/doc-512.png':'7a972fd59109','icons/doc-180.png':'7a64790e7cf8','icon-192.png':'c121f4828023','icon-512.png':'9b89bd314cd5','icon-maskable-512.png':'e046cbc60ad2','apple-touch-icon.png':'2a0cf154cb14','fonts/cairo-arabic.woff2':'748022f50c42','fonts/cairo-latin.woff2':'82c13cbd1352','fonts/cairo-latin-ext.woff2':'da6ada83c3a8','fonts/tajawal-ar-400.woff2':'6c9081fd00db','fonts/tajawal-ar-700.woff2':'fa5e72326681','fonts/tajawal-ar-800.woff2':'5fa525682b48','fonts/tajawal-ar-900.woff2':'4d7f3fca4a75','fonts/almarai-ar-400.woff2':'530903c9168c','fonts/almarai-ar-700.woff2':'006fba6fe32a','fonts/almarai-ar-800.woff2':'7acac6ae3ea4','fonts/changa-ar-400.woff2':'94f8d19e8934','fonts/changa-ar-700.woff2':'4b3ade5ae457','fonts/changa-ar-800.woff2':'6ba974c014d9','fonts/el-messiri-ar-400.woff2':'1132f86f15bd','fonts/el-messiri-ar-700.woff2':'c4e333be8a1c','fonts/lalezar-ar-400.woff2':'661cc9e7a858','guide.pdf':'78179f1ede34'};

const sum = async buf => [...new Uint8Array(await crypto.subtle.digest('SHA-256', buf))].slice(0, 6).map(x => x.toString(16).padStart(2, '0')).join('');
const HK = 'x-hs-sum';
// بنخزن البصمة مع الملف، فمقارنة النسخة الجاية تبقى فورية
const keep = async (cache, f, buf, type, s) => cache.put(f, new Response(buf, { status: 200, headers: { 'Content-Type': type || 'application/octet-stream', [HK]: s } }));
async function getFile(f, want) {
  for (const o of [{ u: f, c: 'no-cache' }, { u: f + '?v=' + want, c: 'reload' }]) {
    const r = await fetch(o.u, { cache: o.c });
    if (!r.ok) throw new Error(f + ' ' + r.status);
    const buf = await r.arrayBuffer();
    if (await sum(buf) === want) return { buf, type: r.headers.get('content-type') };
  }
  throw new Error('السيرفر لسه بيوزّع النسخة: ' + f); // التحديث بيتعاد لوحده في الفتحة الجاية، والنسخة القديمة شغالة
}
async function install() {
  const cache = await caches.open(CACHE);
  const olds = await Promise.all((await caches.keys()).filter(k => k.startsWith('hisham-studio-') && k !== CACHE).map(k => caches.open(k)));
  const todo = [];
  for (const f of FILES) {
    const want = SUMS[f];
    let done = false;
    for (const c of [cache, ...olds]) {
      const hit = await c.match(f);
      if (!hit) continue;
      let s = hit.headers.get(HK), buf = null;
      if (!s) { buf = await hit.clone().arrayBuffer(); s = await sum(buf); }
      if (s !== want) continue;
      if (c !== cache || buf) await keep(cache, f, buf || await hit.arrayBuffer(), hit.headers.get('content-type'), s);
      done = true; break;
    }
    if (!done) todo.push(f);
  }
  const work = async () => { let f; while ((f = todo.shift())) { const g = await getFile(f, SUMS[f]); await keep(cache, f, g.buf, g.type, SUMS[f]); } };
  await Promise.all([1, 2, 3, 4, 5, 6].map(work));
}
self.addEventListener('install', e => { e.waitUntil(install().then(() => self.skipWaiting())); });

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('hisham-studio-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const FONTS_CACHE = 'hs-fonts';
const offline = () => new Response('غير متصل بالإنترنت', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });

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
  const base = new URL(self.registration.scope).pathname; // المسار كامل بالفولدر (game/app.js) مش اسم الملف بس
  const pageKey = /\/$/.test(pn) ? 'index.html' : pn.startsWith(base) ? pn.slice(base.length) : pn.split('/').pop();

  // النسخة المحفوظة بتفتح فورًا ومن غير أي طلب للنت. المتصفح بيتأكد من sw.js لوحده، ولو اتغير بننزّل الجديد ونبدّل كله مع بعض.
  // طلب بـ no-store/reload (فحص رقم النسخة) بيروح للنت على طول.
  if (isPage) {
    e.respondWith((async () => {
      const fromNet = req.cache === 'no-store' || req.cache === 'reload';
      const hit = await (await caches.open(CACHE)).match(pageKey);
      if (hit && !fromNet) return hit;
      const net = await fetch(req.url, { cache: fromNet ? 'reload' : 'no-cache' }).catch(() => null);
      return net || hit || offline();
    })());
    return;
  }

  e.respondWith(caches.open(CACHE).then(async cache => {
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit && hit.headers.get(HK)) return hit; // ملف من ملفات النسخة: مش محتاج مراجعة من النت
    const net = fetch(req).then(res => {
      if (res && res.ok) cache.put(req, res.clone());
      return res;
    }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    return (await net) || offline();
  }));
});
