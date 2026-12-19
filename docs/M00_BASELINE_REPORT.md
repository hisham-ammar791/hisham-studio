# HISHAM STUDIO 2.0 — Milestone 00 Baseline Report

- **Date:** 2026-12-19
- **Baseline Source:** `hisham-studio-full.zip` (pristine untouched copy retained outside repo updates)
- **CORE Version:** `html-pro55`
- **Service Worker Cache:** `hisham-studio-v238`
- **Static Check (`python3 tools/check.py`):** `OK: no problems found`

## IndexedDB Databases Found (5)
- `ez_state`
- `hs_cs_imgs`
- `hs_db`
- `studio_charimg`
- `vss`

## Legacy LocalStorage Key Prefixes & Keys (66)
- Studio project stores: `hs_film`, `hs_ad`, `hs_song`, `hs_doc`, `hs_montage`, `hs_content`, `hs_ebda3`, `hs_series`, `hs_misc`
- Shared library & assets: `hs_lib`, `hs_libRoles`, `hs_lib_dirty`, `hs_lib_imp`, `hs_lib_mod`, `hs_lib_sync`, `hs_lib_works_extra`, `studio_charlib_v1`, `hs_cs_assets`, `hs_cs_brands`, `hs_cs_lib`
- Backup & sync state: `hs_lastbk`, `hs_dirty_`, `hs_folder_dirty`, `hs_hist_`, `hs_gd_tok`, `hs_saved_v1`
- Workflow & state: `hs_map_step`, `hs_map_`, `hs_gate_`, `hs_workflow`, `hs_handoff`, `hs_lastpage`, `hs_roleNames`, `hs_roleOn`, `hs_qualOn`, `hs_lessons`, `hs_hooks`, `hs_refvid`, `hs_target`, `hs_trc`, `hs_vplats`, `hs_wa_pharm`
- AI local settings: `hs_gemkey`, `hs_gemmodel`, `hs_gemnothink`, `hs_gemspeed`
- External/legacy modules: `agencyOS_v1`, `studio5s_v2`, `studio5s_v2_key`, `vss-draft`, `vss-handoff`, `vss-key`, `vss-key-pb`, `vss-lib`

## Rollback Plan
1. Keep `hisham-studio-full.zip` untouched as the fallback release.
2. Milestone 01 adds **only** `studio-v2.js`, `dashboard.html`, `docs/M00_BASELINE_REPORT.md`, a single entry card in `index.html`, and registers the new files in `sw.js` (`hisham-studio-v239`).
3. No existing studio HTML file or `core.js` function is modified or deleted.
4. No existing `hs_*` storage key is migrated, overwritten, or deleted; v2 metadata is stored separately under `hs_v2_meta` and `hs_v2_events`.
