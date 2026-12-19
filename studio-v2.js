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

  const STAGES = [
    { id: 'idea',          label: 'الفكرة' },
    { id: 'development',   label: 'التطوير' },
    { id: 'script',        label: 'السيناريو' },
    { id: 'storyboard',    label: 'الستوري بورد' },
    { id: 'preproduction', label: 'التحضير' },
    { id: 'production',    label: 'التنفيذ' },
    { id: 'editing',       label: 'المونتاج' },
    { id: 'review',        label: 'المراجعة' },
    { id: 'approved',      label: 'معتمد' },
    { id: 'delivered',     label: 'تم التسليم' },
    { id: 'archived',      label: 'مؤرشف' }
  ];

  const GATES = [
    { id: 'G0', label: 'Brief' },
    { id: 'G1', label: 'الإبداع' },
    { id: 'G2', label: 'النص' },
    { id: 'G3', label: 'الستوري بورد' },
    { id: 'G4', label: 'قفل الأصول' },
    { id: 'G5', label: 'الإنتاج' },
    { id: 'G6', label: 'المونتاج والجودة' },
    { id: 'G7', label: 'التسليم' }
  ];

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

  function inferStage(ns, raw) {
    if (!raw || typeof raw !== 'object') return 'idea';
    const shots = Array.isArray(raw.shots) ? raw.shots : [];
    const done = shots.filter(s => s && s.done).length;
    if (ns === 'montage') {
      if (raw.edl && Array.isArray(raw.edl.clips) && raw.edl.clips.length) return 'review';
      if (Array.isArray(raw.media) && raw.media.length) return 'editing';
      return 'idea';
    }
    if (shots.length > 0) {
      if (done === shots.length) return 'review';
      if (done > 0) return 'production';
      return 'storyboard';
    }
    if (raw.script || raw.lyrics) return 'script';
    if (raw.idea || raw.topic || raw.brief) return 'development';
    return 'idea';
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
        const pid = 'legacy_' + st.ns;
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
          activeStage: meta.activeStage || inferStage(st.ns, raw),
          status: meta.status || (dirty ? 'dirty' : 'active'),
          shotsTotal: shots.length,
          shotsDone: done,
          mediaCount,
          edlClips,
          planCount: Array.isArray(raw.plan) ? raw.plan.length : 0,
          dirty,
          note: meta.note || '',
          gates: Object.assign({}, meta.gates || {}),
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

    toggleGate(projectId, gateId) {
      const map = loadMetaMap();
      const prev = map[projectId] || {};
      const gates = Object.assign({}, prev.gates || {});
      gates[gateId] = !gates[gateId];
      map[projectId] = Object.assign({}, prev, { gates, updatedAt: new Date().toISOString() });
      const res = safeWriteJSON(META_KEY, map);
      if (res.ok) {
        logEvent(projectId, 'GATE_' + (gates[gateId] ? 'APPROVED' : 'REOPENED'), gateId);
      }
      return Object.assign({}, res, { approved: gates[gateId] });
    },

    getEvents(limit) {
      const ev = loadEvents();
      return limit ? ev.slice(0, limit) : ev;
    },

    logEvent
  };

  root.HS2 = {
    SCHEMA_VERSION,
    STUDIOS,
    STAGES,
    GATES,
    SHOT_STATUSES,
    LegacyAdapter,
    ProjectService,
    Diagnostics
  };
})(typeof window !== 'undefined' ? window : globalThis);
