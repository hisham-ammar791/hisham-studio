/* HISHAM STUDIO 2.0 — Milestone 01 Foundation Layer (studio-v2.js)
 * Non-destructive, read-only adapter over legacy hs_* studio storage.
 * Never mutates or deletes legacy studio data.
 * Stores optional v2 metadata & activity log separately under hs_v2_meta / hs_v2_events.
 */
(function (root) {
  'use strict';

  const SCHEMA_VERSION = '2.0-m1';
  const META_KEY = 'hs_v2_meta';
  const EVENTS_KEY = 'hs_v2_events';
  const MAX_EVENTS = 120;

  const STUDIOS = [
    { ns: 'film',    icon: '🎬', name: 'أفلام ومسلسلات',   url: 'film.html',    color: '#38bdf8' },
    { ns: 'ad',      icon: '📣', name: 'إعلانات',          url: 'ad.html',      color: '#f59e0b' },
    { ns: 'song',    icon: '🎼', name: 'أغاني وكليب',      url: 'song.html',    color: '#ec4899' },
    { ns: 'doc',     icon: '🎙️', name: 'برامج ووثائقي',    url: 'doc.html',     color: '#10b981' },
    { ns: 'montage', icon: '🎞️', name: 'استوديو المونتاج', url: 'montage.html', color: '#a78bfa' },
    { ns: 'content', icon: '⚡', name: 'محتوى سريع',       url: 'content.html', color: '#facc15' },
    { ns: 'ebda3',   icon: '✨', name: 'إبداع',            url: 'ebda3.html',   color: '#c084fc' },
    { ns: 'series',  icon: '🔗', name: 'سلسلة',            url: 'series.html',  color: '#2dd4bf' }
  ];

  /* نفس مراحل المحرك الموحد (CORE.flow): مفيش تعريف تاني */
  const GATES = ((root.CORE && root.CORE.flow && root.CORE.flow.G) || []).map(([id, label]) => ({ id, label }));

  const SHOT_STATUSES = [
    'planned', 'prompt_ready', 'generating', 'generated', 'selected', 'editing', 'approved', 'rejected'
  ];

  function safeReadJSON(key, fallback) {
    try {
      const raw = root.localStorage ? root.localStorage.getItem(key) : null;
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function safeWriteJSON(key, value) {
    try {
      if (!root.localStorage) return { ok: false, code: 'NO_STORAGE', message: 'التخزين المحلي غير متاح.' };
      root.localStorage.setItem(key, JSON.stringify(value));
      return { ok: true };
    } catch (e) {
      return { ok: false, code: 'STORAGE_WRITE_FAILED', message: 'تعذر الحفظ المحلي — قد تكون المساحة ممتلئة.', details: String(e && e.message || e) };
    }
  }

  function getTitle(ns, raw, fallback) {
    if (!raw || typeof raw !== 'object') return fallback;
    return String(raw.wname || raw.title || raw.bName || raw.topic || raw.idea || fallback).trim().slice(0, 80) || fallback;
  }

  function hasMeaningfulData(ns, raw) {
    if (!raw || typeof raw !== 'object') return false;
    if (ns === 'montage') {
      return Boolean((Array.isArray(raw.media) && raw.media.length) || raw.wname || raw.brief || (raw.edl && raw.edl.clips && raw.edl.clips.length));
    }
    const shots = Array.isArray(raw.shots) ? raw.shots : [];
    return Boolean(raw.wname || raw.idea || raw.script || raw.lyrics || raw.topic || raw.bName || raw.title || shots.length || (Array.isArray(raw.plan) && raw.plan.length));
  }

  function loadMetaMap() {
    const m = safeReadJSON(META_KEY, {});
    return (m && typeof m === 'object') ? m : {};
  }

  function loadEvents() {
    const ev = safeReadJSON(EVENTS_KEY, []);
    return Array.isArray(ev) ? ev : [];
  }

  function logEvent(projectId, action, details) {
    const list = loadEvents();
    list.unshift({
      id: 'ev_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      projectId: projectId || 'global',
      action: String(action || 'UPDATE'),
      details: String(details || ''),
      timestamp: new Date().toISOString()
    });
    if (list.length > MAX_EVENTS) list.length = MAX_EVENTS;
    return safeWriteJSON(EVENTS_KEY, list);
  }

  async function readLegacyRaw(ns) {
    let raw = safeReadJSON('hs_' + ns, null);
    if (!raw && root.CORE && typeof root.CORE.restoreBig === 'function') {
      try {
        const big = await root.CORE.restoreBig('hs_' + ns);
        if (big) raw = JSON.parse(big);
      } catch (e) {}
    }
    return raw;
  }

  const LegacyAdapter = {
    async readAllProjects() {
      const metaMap = loadMetaMap();
      const projects = [];
      for (const st of STUDIOS) {
        const raw = await readLegacyRaw(st.ns);
        if (!hasMeaningfulData(st.ns, raw)) continue;
        const shots = Array.isArray(raw.shots) ? raw.shots : [];
        const done = shots.filter(s => s && s.done).length;
        const mediaCount = Array.isArray(raw.media) ? raw.media.length : 0;
        const edlClips = (raw.edl && Array.isArray(raw.edl.clips)) ? raw.edl.clips.length : 0;
        const pid = 'legacy_' + st.ns, flow = root.CORE.flow.eval(st.ns, raw);
        const meta = metaMap[pid] || {};
        const dirty = Boolean(root.localStorage && root.localStorage.getItem('hs_dirty_' + st.ns));
        projects.push({
          id: pid,
          schemaVersion: SCHEMA_VERSION,
          sourceKey: 'hs_' + st.ns,
          readOnlySource: true,
          type: st.ns,
          studioName: st.name,
          studioIcon: st.icon,
          studioColor: st.color,
          studioUrl: st.url,
          title: meta.titleOverride || getTitle(st.ns, raw, 'بدون اسم — ' + st.name),
          activeStage: flow ? flow.k : '',
          stageName: flow ? root.CORE.flow.label(flow) : 'افتح العمل للمراجعة',
          next: flow ? flow.title : '',
          status: meta.status || (dirty ? 'dirty' : 'active'),
          shotsTotal: shots.length,
          shotsDone: done,
          mediaCount,
          edlClips,
          planCount: Array.isArray(raw.plan) ? raw.plan.length : 0,
          dirty,
          note: meta.note || '',
          gates: flow ? flow.g : {},
          updatedAt: meta.updatedAt || null
        });
      }
      return projects;
    },

    readLibrarySummary() {
      // المكتبة الحقيقية تُحمَّل في CORE.lib (قد تكون محفوظة في IndexedDB لحجمها)، فنقرأ منها أولًا
      const lib = (root.CORE && root.CORE.lib) || safeReadJSON('hs_lib', null) || {};
      const arrLen = v => (Array.isArray(v) ? v.length : 0);
      const chars = arrLen(lib.chars);
      const locs = arrLen(lib.places);
      const props = arrLen(lib.props);
      const frames = arrLen(lib.frames);
      return { characters: chars, locations: locs, props, frames, references: frames, total: chars + locs + props + frames };
    }
  };

  const Diagnostics = {
    getHealth(projects) {
      const list = Array.isArray(projects) ? projects : [];
      let lastBk = 0;
      try { lastBk = Number(root.localStorage && root.localStorage.getItem('hs_lastbk') || 0); } catch (e) {}
      const daysSinceBk = lastBk ? Math.floor((Date.now() - lastBk) / 86400000) : null;
      const dirtyCount = list.filter(p => p.dirty).length;
      let usedKeys = 0;
      try { usedKeys = root.localStorage ? root.localStorage.length : 0; } catch (e) {}
      return {
        storageOk: Boolean(root.localStorage),
        usedKeys,
        lastBackupTs: lastBk || null,
        daysSinceBackup: daysSinceBk,
        backupStatus: !lastBk ? 'missing' : daysSinceBk >= 3 ? 'stale' : 'ok',
        dirtyCount,
        library: LegacyAdapter.readLibrarySummary()
      };
    }
  };

  const ProjectService = {
    async list(filters) {
      const all = await LegacyAdapter.readAllProjects();
      const f = filters || {};
      const q = String(f.query || '').trim().toLowerCase();
      return all.filter(p => {
        if (f.type && f.type !== 'all' && p.type !== f.type) return false;
        if (f.stage && f.stage !== 'all' && p.activeStage !== f.stage) return false;
        if (q && !(p.title.toLowerCase().includes(q) || p.studioName.toLowerCase().includes(q) || (p.note || '').toLowerCase().includes(q))) return false;
        return true;
      });
    },

    async get(projectId) {
      const all = await LegacyAdapter.readAllProjects();
      return all.find(p => p.id === projectId) || null;
    },

    updateMeta(projectId, patch) {
      const map = loadMetaMap();
      const prev = map[projectId] || {};
      map[projectId] = Object.assign({}, prev, patch, { updatedAt: new Date().toISOString() });
      const res = safeWriteJSON(META_KEY, map);
      if (res.ok) {
        const keys = Object.keys(patch || {}).join(', ');
        logEvent(projectId, 'META_UPDATED', 'تم تحديث: ' + keys);
      }
      return res;
    },

    getEvents(limit) {
      const ev = loadEvents();
      return limit ? ev.slice(0, limit) : ev;
    },

    logEvent
  };

  /* ================= أعمالي: قراءة بس، والهوية هي wid (مش القسم ولا الاسم) =================
     المصادر بالترتيب: العمل المفتوح في كل قسم، ومخزن الأعمال (CORE.WK: نسخة كاملة من كل عمل)، وملفات الأعمال (وسائط)، وDrive.
     مفيش مرحلة بتتكتب من غير دليل. */
  const arr = v => (Array.isArray(v) ? v : []);
  const str = v => String(v == null ? '' : v).trim();
  const TEXT = { film: ['script', 'السيناريو'], ad: ['script', 'النص'], song: ['lyrics', 'الكلمات'], doc: ['script', 'النص'] };

  function facts(ns, P) {
    const S = arr(P.shots), T = TEXT[ns];
    return { text: T ? !!str(P[T[0]]) : null, shots: S.length, ok: P.flow && P.flow.okN != null ? P.flow.okN : S.filter(s => root.CORE.flow.ok(P, s)).length, clips: P.edl ? arr(P.edl.clips).length : 0, media: arr(P.media).length };
  }
  /* الخطوة الجاية من المحرك الموحد. الملخص المحفوظ شايل نتيجته جاهزة لأنه مقصوص */
  const flowOf = (ns, P) => (P.flow && P.flow.v ? (P.flow.k ? P.flow : null) : root.CORE.flow.eval(ns, P));
  const make = (ns, P, src, t) => {
    const f = facts(ns, P), flow = flowOf(ns, P);
    return { flow, ns, wid: str(P.wid), name: getTitle(ns, P, ''), src, t: +t || 0, f, next: flow ? flow.title : 'افتح العمل للمراجعة', line: (str(P.script || P.lyrics || P.idea || P.topic).split('\n').find(x => x.trim()) || '').trim().slice(0, 70), files: 0, from: str(P.fromWork), at: P.step === 2 && P.focus != null ? +P.focus : null, atN: P.step === 2 && P.focus != null ? root.CORE.flow.lbl(P, +P.focus) : '' };
  };

  const Works = {
    async list(drive) {
      const C = root.CORE, M = new Map(), loose = [], sig = C.sigs ? C.sigs() : {};
      for (const st of STUDIOS) {
        const ns = st.ns, K = 'hs_' + ns;
        let raw = null, idb = null;
        try { raw = (await C.restoreBig(K)) || root.localStorage.getItem(K); idb = await C.idb.get(K); } catch (e) {}
        let P = null; try { P = JSON.parse(raw || 'null'); } catch (e) {}
        if (P && hasMeaningfulData(ns, P)) {
          let t = 0; try { t = +root.localStorage.getItem('hs_ts~' + K) || 0; } catch (e) {}
          const w = make(ns, P, 'open', Math.max(t, idb && idb.ts || 0));
          w.synced = !!w.wid && !!sig[w.wid] && sig[w.wid] === C.workSig(P); /* بالمحتوى الفعلي، مش بوجود البصمة */
          if (w.wid) M.set(w.wid, w); else loose.push(w);
        }
      }
      /* مخزن الأعمال: نسخة كاملة من كل عمل اتساب */
      await C.WK.seed();
      for (const x of await C.WK.list()) { if (M.has(x.wid)) continue; const w = make(x.ns, x.P, 'saved', x.ts); w.synced = !!sig[x.wid] && sig[x.wid] === x.sig; M.set(x.wid, w); }
      /* نسخ قديمة من غير رقم: كل واحدة لوحدها، وبتتعرض تحت اللي بنفس الاسم من غير دمج */
      const olds = [];
      for (const st of STUDIOS) for (const x of await C.WK.olds(st.ns)) { if (M.has(x.wid)) continue; let P = null; try { P = JSON.parse(x.t); } catch (e) { continue; }
        P.wid = x.wid; const w = make(st.ns, P, 'saved', x.ts), tx = str(P.script || P.lyrics || P.idea || P.topic).replace(/\s+/g, ' '); w.old = 1; w.tail = tx.length > 70 ? '…' + tx.slice(-60) : ''; olds.push(w); }
      /* ملفات الأعمال: عددها، والأعمال اللي مالهاش نص كامل على الجهاز */
      const ids = new Set();
      if (root.WF && WF.works) try {
        const [W, F] = await Promise.all([WF.works(), WF.allFiles()]), n = {}; F.forEach(f => ids.add('wf:' + f.id));
        F.forEach(f => { n[f.w] = (n[f.w] || 0) + 1; });
        W.forEach(w => { if (w.pend && M.has(w.from)) return; const x = M.get(w.id); if (x) { x.files = n[w.id] || 0; return; }
          const q = make(w.ns, { wid: w.id, wname: w.name, script: w.script, shots: w.shots }, 'media', w.t); q.files = n[w.id] || 0; q.flow = null; q.next = 'افتحه من Drive عشان تكمّل'; if (q.name || q.files) M.set(w.id, q); });
      } catch (e) { C.log && C.log('works.files', e); }
      /* Drive: بالرقم بس. القديم من غير رقم بيظهر لوحده ومش بيتدمج بالاسم */
      arr(drive).forEach(x => { const ap = x.appProperties || {}, id = ap.wid, t = Date.parse(x.modifiedTime) || 0, w = id && M.get(id);
        if (w && w.ns === x.ns) { w.drive = x.id; w.newer = !!(C.gdStale && C.gdStale(x)); if (w.src === 'media') w.next = 'افتحه من Drive وكمّل'; return; }
        const q = { ns: x.ns, wid: id || '', name: str(ap.name), src: 'drive', t, drive: x.id, f: {}, files: 0, line: '', next: 'بياناته هتظهر لما تفتحه', noid: !id }; if (id) M.set(id, q); else loose.push(q); });
      /* المونتاج خطوة في عمله، مش عمل تاني */
      const all = [...M.values(), ...loose], out = all.filter(w => { const p = w.ns === 'montage' && w.from && M.get(w.from); if (p) (p.montages = p.montages || []).push(w); return !p; });
      /* ملفات ما جتش مع عمل اتضاف من ملف أو نسخة: بتتشال من الحساب أول ما ترجع على الجهاز */
      let ms = {}; try { ms = JSON.parse(root.localStorage.getItem('hs_wmiss') || '{}') || {}; } catch (e) {}
      if (Object.keys(ms).length) { (await C.idb.keys()).forEach(k => ids.add(k)); out.forEach(w => { const l = arr(ms[w.wid]).filter(x => !ids.has(x[0])); if (l.length) w.miss = l.map(x => str(x[1])); }); }
      out.sort((a, b) => b.t - a.t);
      for (const w of olds.sort((a, b) => b.t - a.t)) { const h = out.find(x => x.ns === w.ns && x.name === w.name); if (h) (h.olds = h.olds || []).push(w); else out.push(w); }
      return out.sort((a, b) => b.t - a.t);
    },
    twin: (w, L) => !!w.name && L.some(x => x !== w && x.ns === w.ns && x.name === w.name),
    href(w) {
      const p = w.ns + '.html';
      if (w.src === 'open') return w.wid ? p + '?resume=' + encodeURIComponent(w.wid) : p;
      if (w.src === 'saved') return p + '?resume=' + encodeURIComponent(w.wid);
      return w.drive ? p + '?open=' + encodeURIComponent(w.drive) : 'files.html?w=' + encodeURIComponent(w.wid);
    },
    state(w) {
      if (w.src === 'drive') return ['☁️ على Drive بس', ''];
      if (w.src === 'media') return [w.drive ? '☁️ النص على Drive والملفات على الجهاز' : '⚠️ ملفاته بس على الجهاز، والنص الكامل مش هنا', w.drive ? '' : 'warn'];
      if (w.newer) return ['⚠️ فيه نسخة أحدث على Drive', 'warn'];
      return w.synced ? ['✓ محفوظ على الجهاز وDrive', 'ok'] : ['📱 محفوظ على الجهاز', ''];
    },
    card(w, L, del) {
      const E = root.CORE.esc, st = STUDIOS.find(s => s.ns === w.ns) || STUDIOS[0], tw = Works.twin(w, L), [s, c] = Works.state(w), f = w.f || {}, k = [];
      if (f.shots) k.push(f.shots + ' لقطة' + (f.ok ? '، معتمد ' + f.ok : ''));
      if (w.files) k.push(w.files + ' ملف');
      const only = w.src === 'media' && !w.drive;
      return `<article class="wk2" data-wid="${E(w.wid)}" data-src="${w.src}"><div class="wh"><span class="wi">${st.icon}</span><div class="wt"><b>${E(w.name || 'بدون اسم')}</b><span>${E(st.name)}${tw && w.wid ? ` • رقم <bdi>${E(w.wid.slice(-4))}</bdi>` : ''}${w.noid ? ' • نسخة قديمة من غير رقم' : ''}${k.length ? ' • ' + k.join(' • ') : ''}</span></div></div>
${tw && w.line ? `<div class="wl">«${E(w.line)}»</div>` : ''}${Works.stop(w) ? `<div class="ws">📍 وقفت عند: ${E(Works.stop(w))}</div>` : ''}<div class="wn">${w.flow && !only && w.src !== 'drive' && w.src !== 'media' ? `<span class="wg">${E(root.CORE.flow.label(w.flow))}</span> ` : ''}${only ? 'النص الكامل مش على الجهاز ده' : 'التالي: ' + E(w.next)}</div><div class="ws ${c}">${s}${w.t ? ' • ' + new Date(w.t).toLocaleString('ar-EG', { dateStyle: 'short', timeStyle: 'short' }) : ''}</div>
<div class="wa"><a class="p" href="${E(Works.href(w))}">${only ? '📁 ملفاته' : w.src === 'drive' || w.src === 'media' ? '☁️ افتح' : '▶️ استكمل'}</a>${w.files && !only ? `<a href="files.html?w=${encodeURIComponent(w.wid)}">📁 ملفاته</a>` : ''}${w.newer && w.drive ? `<a href="${w.ns}.html?open=${encodeURIComponent(w.drive)}">☁️ نسخة Drive</a>` : ''}${(w.montages || []).map((m, i, A) => `<a data-mont="${E(m.wid)}" href="${m.wid ? 'montage.html?resume=' + encodeURIComponent(m.wid) + '&of=' + encodeURIComponent(w.wid) : 'montage.html'}">🎞️ مونتاجه${A.length > 1 ? ' <bdi>' + E(m.wid.slice(-4)) + '</bdi>' : ''}</a>`).join('')}</div>${del && w.src === 'saved' ? `<button type="button" class="wx" data-wdel="${E(w.wid)}">🗑️ شيله من الجهاز</button>` : ''}${w.miss ? `<div class="ws warn">📁 ناقص ${w.miss.length} ملف مش على الجهاز ده: ${E(w.miss.slice(0, 3).join('، '))}${w.miss.length > 3 ? '…' : ''}</div>` : ''}${del && w.olds ? `<details class="ov"${w.olds.length < 4 ? ' open' : ''}><summary>🕘 ${w.olds.length === 1 ? 'نسخة قديمة مختلفة' : w.olds.length + ' نسخ قديمة مختلفة'} بنفس الاسم. ممكن تلاقي فيها عمل تاني</summary>${w.olds.map(o => `<div class="or" data-wid="${E(o.wid)}"><div>${new Date(o.t).toLocaleString('ar-EG', { dateStyle: 'short', timeStyle: 'short' })}${o.f.shots ? ' • ' + o.f.shots + ' لقطة' : ''}${o.line ? `<br>«${E(o.line)}»` : ''}${o.tail ? `<br>آخرها: «${E(o.tail)}»` : ''}</div><a href="${E(Works.href(o))}">افتحها</a></div>`).join('')}</details>` : ''}</article>`;
    },
    /* «إنت وقفت هنا»: آخر مكان كان مفتوح في العمل، ومن غيره آخر مرحلة اعتمدها */
    stop(w) {
      const f = w.flow, F = root.CORE.flow; if (!f || w.src === 'drive' || w.src === 'media') return '';
      if (w.at != null && w.f.shots > w.at) return 'لقطة ' + w.atN;
      const k = F.T[w.ns] && f.g ? F.G.map(x => x[0]).filter(k => k !== 'G0' && f.g[k] === 'ok').pop() : '';
      return k ? 'خلصت ' + (k === 'G1' ? F.T[w.ns][1] : (F.G.find(x => x[0] === k) || [])[1]) : '';
    },
    async drive() {
      const C = root.CORE, all = await Promise.all(STUDIOS.map(s => C.gdList(s.ns).then(l => l.map(x => Object.assign(x, { ns: s.ns })))));
      return all.flat();
    }
  };

  root.HS2 = {
    Works,
    SCHEMA_VERSION,
    STUDIOS,
    GATES,
    SHOT_STATUSES,
    LegacyAdapter,
    ProjectService,
    Diagnostics
  };
})(typeof window !== 'undefined' ? window : globalThis);
