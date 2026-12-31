# نوافذ متعددة، وقفل الاسترجاع والتراجع، وترتيب الحفظ، ونسخة الطوارئ، وفشل التراجع. محتاج ffmpeg
# تشغيل: python3 tools/tests/tabs.py [مجلد نسخة تانية]
import os,sys,json,re
HERE=os.path.dirname(os.path.abspath(__file__));src=open(HERE+'/restore.py').read().replace('8782','8784')
__file__=HERE+'/restore.py';exec(src[:src.index('async def main')])
SAVE="i=>{const P=CORE._page.st.get();P.idea=i;CORE._page.st.save()}";IDEA="CORE._page.st.get().idea"
READ="""async()=>{const r=await new Promise((o,j)=>{const q=indexedDB.open('hs_db',1);q.onsuccess=()=>{const g=q.result.transaction('kv').objectStore('kv').get('hs_film');g.onsuccess=()=>{q.result.close();o(g.result)}}});const l=localStorage.getItem('hs_film');return[l&&JSON.parse(l).idea,r&&JSON.parse(r.raw).idea]}"""
APPLY="t=>CORE.backupApply(JSON.parse(t)).then(r=>'OK',e=>'ERR '+e.message)";UNDO="CORE.preUndo().then(r=>r?'OK':'NONE',e=>'ERR '+e.message)"
HANG="()=>{if(window.HSG)HSG.undoIn=()=>new Promise(()=>{});CORE.preUndo=()=>new Promise(()=>{});const o=IDBObjectStore.prototype.put;let i=0;IDBObjectStore.prototype.put=function(v,k){if(this.name==='media'&&i++>=2){window._stuck=1;throw new Error('x')}return o.call(this,v,k)}}"
def core(d): return {k:v for k,v in d.items() if not re.search('map_|hist|~|lib_mod|I:hs_lib|hs_gate|gdtrash',k)}
def same(a,b): return diff(core(a),core(b))=={}
async def main():
  async with async_playwright() as pw:
    br=await pw.chromium.launch();errs=[]
    async def ctx(init=''):
        c=await br.new_context(service_workers='block',viewport={'width':360,'height':740});await c.route(lambda u:not u.startswith('http://localhost'),lambda r:r.abort())
        if init: await c.add_init_script(init)
        return c
    async def tab(c,u='index.html?v=tools',w=1200):
        p=await c.new_page();p.on('pageerror',lambda e:errs.append(str(e)));p.on('dialog',lambda d:asyncio.ensure_future(d.accept()));await p.goto(B+u);await p.wait_for_timeout(w);return p
    async def ev(p,js,a=None,t=40):
        try: return await asyncio.wait_for(p.evaluate(js,a) if a is not None else p.evaluate(js),t)
        except asyncio.TimeoutError: return 'TIMEOUT'
        except Exception as e: return 'EXC '+str(e)[:120]
    c=await ctx();p=await tab(c,'film.html');await p.evaluate(FILL,'نسخة');body=await p.evaluate("CORE.backupCollect().then(d=>JSON.stringify(d))");new=await p.evaluate(SNAP);await c.close()
    async def fresh(init=''):
        c=await ctx(init);p=await tab(c,'film.html');await p.evaluate(FILL,'حالي');await p.evaluate("()=>{CORE._leaving=true}");await p.goto(B+'film.html');await p.wait_for_timeout(1500);return c,p,await p.evaluate(SNAP)
    async def look(c): p=await tab(c);s=await p.evaluate(SNAP);await p.close();return s
    # 1 autosave in window A during a restore in window B
    c,a,base=await fresh();b=await tab(c)
    await a.evaluate("()=>{let n=0;window._iv=setInterval(()=>{const P=CORE._page.st.get();P.idea='كتابة '+(++n);CORE._page.st.save()},15)}");await a.wait_for_timeout(200);r=await ev(b,APPLY,body);await b.wait_for_timeout(2500);x=await b.evaluate(READ)
    ok('حفظ تلقائي في نافذة تانية أثناء الاسترجاع: ما كتبش فوق المسترجع',r=='OK' and x[0]=='نسخة' and x[1] in('نسخة',None),[r,x]);ok('والنافذة التانية اتحدّثت بالمسترجع',await ev(a,IDEA)=='نسخة',await ev(a,IDEA))
    await b.reload();await b.wait_for_timeout(900);r=await ev(b,UNDO);x=await b.evaluate(READ);ok('والتراجع رجّع آخر حاجة اتكتبت في النافذة التانية قبل الاسترجاع',r=='OK' and str(x[0]).startswith('كتابة'),[r,x]);await c.close()
    # 2 window asleep during restore
    c,a,base=await fresh();b=await tab(c);cd=await c.new_cdp_session(a);await cd.send('Page.enable');await a.evaluate('()=>{window._old=1}');await cd.send('Page.setWebLifecycleState',{'state':'frozen'});r=await ev(b,APPLY,body);await b.wait_for_timeout(300);mid=await b.evaluate(READ);await cd.send('Page.setWebLifecycleState',{'state':'active'});w0=await ev(a,"()=>{if(!window._old)return 'reloaded';const P=CORE._page.st.get();P.idea='قديم من النايمة';CORE._page.st.save();return 'old page saved'}",None,5);await b.wait_for_timeout(2500);x=await b.evaluate(READ);s=await look(c)
    ok('نافذة نايمة: يا الاسترجاع رفض من غير ما يلمس حاجة، يا اكتمل ومحدش كتب فوقه',(r=='OK' and x[0]=='نسخة') or (r.startswith('ERR') and mid[0]=='حالي' and s['E:aud_voice']==base['E:aud_voice']),[r,mid,x]);print('   ',r,w0);await c.close()
    # 3 double undo: same window, then two windows
    for two in (0,1):
        c,a,base=await fresh();b=await tab(c);d=await tab(c) if two else b;await ev(b,APPLY,body);
        for q in {b,d}: await q.goto(B+'index.html?v=tools');await q.wait_for_timeout(900)
        R2=await asyncio.gather(ev(b,UNDO),ev(d,UNDO));s=await look(c);ok('تراجع مرتين في نفس اللحظة'+(' من نافذتين' if two else ' (ضغط مزدوج)')+': واحد بس اتنفذ والشغل كامل',R2.count('OK')==1 and same(base,s),[R2,diff(core(base),core(s))]);await c.close()
    # 4 restore and undo at once, several rounds
    good=True;log=[]
    for i in range(4):
        c,a,base=await fresh();b=await tab(c);await ev(b,APPLY,body);await b.goto(B+'index.html?v=tools');d=await tab(c);b2=json.loads(body);R2=await asyncio.gather(ev(b,UNDO),ev(d,APPLY,body)) if i%2 else await asyncio.gather(ev(d,APPLY,body),ev(b,UNDO));s=await look(c);k=['E:aud_voice','E:fx_1','E:vid_1','L:hs_misc','L:hs_film'];isb=[s.get(q)==base.get(q) for q in k];log.append([R2,isb]);good&=len(set(isb))==1 and 'TIMEOUT' not in R2;await c.close()
    ok('استرجاع وتراجع مع بعض من نافذتين (4 جولات): الشغل كله من نسخة واحدة، مش خليط',good,log)
    # 5 the restoring window is closed half-way, another one is open
    c,a,base=await fresh();b=await tab(c);await b.evaluate(HANG);await b.evaluate("t=>{CORE.backupApply(JSON.parse(t))}",body);await b.wait_for_function("window._stuck");await b.close();await a.wait_for_timeout(5000);s=await look(c);ok('النافذة اتقفلت في نص الاسترجاع والتانية مفتوحة: رجع كل حاجة',same(base,s),diff(core(base),core(s)))
    await ev(a,SAVE,'بعد الرجوع');await a.wait_for_timeout(500);ok('والحفظ شغال بعدها',(await a.evaluate(READ))[0]=='بعد الرجوع',await a.evaluate(READ));await c.close()
    # 6 rollback itself fails
    c,a,base=await fresh();await a.close();b=await tab(c)
    await b.evaluate("()=>{window._p=IDBObjectStore.prototype.put;let i=0;IDBObjectStore.prototype.put=function(v,k){if(this.name==='media'&&i++>=2)throw new DOMException('full','QuotaExceededError');return _p.call(this,v,k)}}");r=await ev(b,APPLY,body);t=await b.evaluate("(document.getElementById('hsGate')||{}).textContent||''")
    ok('التراجع نفسه فشل: ما قالش إنه نجح، وفيه تنبيه ثابت بزرارين',r.startswith('ERR') and 'زي ما كانت' not in r and 'جرّب تاني' in t and 'الإنقاذ' in t,[r,t]);r2=await ev(b,APPLY,body,8);ok('ومحدش يقدر يبدأ استرجاع جديد فوق نسخة الإنقاذ',str(r2).startswith('ERR'),r2)
    resc=await ev(b,"HSG.rescueData().then(d=>JSON.stringify(d))");ok('ونسخة الإنقاذ بتنزل كاملة','حالي.mp3' in str(resc) and 'حالي.webm' in str(resc),str(resc)[:200])
    await b.close();q=await tab(c,'wa.html',4000);s=await look(c);ok('اتقفل واتفتح على صفحة من غير core.js: كمّل التراجع كامل',same(base,s),diff(core(base),core(s)));await c.close()
    c,a,base=await fresh();await a.close();b=await tab(c);await b.evaluate(HANG);await b.evaluate("t=>{CORE.backupApply(JSON.parse(t))}",body);await b.wait_for_function("window._stuck");await b.close();q=await tab(c,'adm.html',6000);s=await look(c);k=['E:aud_voice','E:aud_music','L:hs_film','L:hs_misc'];ok('استرجاع مقطوع واتفتح على الماكينة: كمّل التراجع قبل الحفظ التلقائي (الماكينة بتنضّف ملفاتها غير المستخدمة لوحدها، زي الأول)',all(s.get(x)==base[x] for x in k),{x:(base[x],s.get(x)) for x in k})
    await c.close()
    c=await ctx();p=await tab(c);r=await ev(p,APPLY,resc if str(resc).startswith('{') else '{}');s=await look(c) if r=='OK' else {};ok('ملف الإنقاذ بيرجع على جهاز تاني بالبايت',r=='OK' and all(s.get(k)==base[k] for k in('E:aud_voice','E:fx_1','E:vid_1','L:hs_misc')),r);await c.close()
    c,a,base=await fresh();await a.close();b=await tab(c);await b.evaluate("()=>{window._p=IDBObjectStore.prototype.put;let i=0;IDBObjectStore.prototype.put=function(v,k){if(!window._ok&&this.name==='media'&&i++>=2)throw new DOMException('full','QuotaExceededError');return _p.call(this,v,k)}}");await ev(b,APPLY,body);await b.evaluate("()=>{window._ok=1}")
    try: await b.click('#hsGate button',timeout=3000)
    except Exception: pass
    await b.wait_for_timeout(3000);s=await look(c);ok('زرار «جرّب تاني» كمّل التراجع',same(base,s) and not await b.evaluate("!!document.getElementById('hsGate')"),diff(core(base),core(s)));await c.close()
    # 6b the ad machine is open with an edit still waiting for its save timer
    c,a,base=await fresh();await a.close();m=await tab(c,'adm.html',5000);b=await tab(c);await m.evaluate("()=>{P.brand.name='آخر لحظة';save()}");r=await ev(b,APPLY,body);await b.goto(B+'index.html?v=tools');await b.wait_for_timeout(900);r2=await ev(b,UNDO);x=await b.evaluate("(localStorage.getItem('hs_adm')||'').includes('آخر لحظة')");ok('الماكينة مفتوحة وفيها تعديل لسه ما اتكتبش: دخل نسخة التراجع ورجع',[r,r2,x]==['OK','OK',True],[r,r2,x]);await c.close()
    # 7 unsaved edit in another window
    c,a,base=await fresh();await a.evaluate("()=>{CORE.idb.set=async()=>false;const o=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='hs_film')throw new DOMException('q','QuotaExceededError');return o.call(this,k,v)};CORE._page.st.get().idea='لسه ما اتحفظش';CORE._page.st.save()}");b=await tab(c);r=await ev(b,APPLY,body);x=await b.evaluate(READ);ok('نافذة تانية فيها تعديل ما اتحفظش: الاسترجاع وقف وقال',r.startswith('ERR') and 'ما اتحفظش' in r and x[0]=='حالي' and await ev(a,IDEA)=='لسه ما اتحفظش',[r,x]);await c.close()
    # 8 browser without Web Locks: refuse, touch nothing
    NL="Object.defineProperty(Navigator.prototype,'locks',{get:()=>undefined})";c,a,base=await fresh(NL);await a.close();b=await tab(c);r=await ev(b,APPLY,body);r2=await ev(b,UNDO);ok('متصفح من غير أقفال: الاسترجاع والتراجع مرفوضين حتى لو نافذة واحدة، ومفيش حاجة اتلمست',r.startswith('ERR') and 'قديم' in r and r2.startswith('ERR') and same(base,await look(c)),[r,r2])
    d=await tab(c,'film.html');await ev(d,SAVE,'شغل عادي');await d.wait_for_timeout(500);ok('والحفظ العادي عليه شغال',(await d.evaluate(READ))[0]=='شغل عادي');await c.close()
    # 9 the phone stops the restoring window in the middle for 20 s; another window tries to restore and undo
    c,a,base=await fresh();await a.close();b=await tab(c);await b.evaluate("()=>{const o=HSG.ext;let i=0;HSG.ext=async(...x)=>{if(x[2]==='readwrite'&&x[1]==='media'&&++i===2){window._stop=1;await new Promise(r=>window._go=r)}return o(...x)}}");job=asyncio.ensure_future(ev(b,APPLY,body,70));await b.wait_for_function("!!window._stop");d=await c.new_page();d.on('dialog',lambda q:asyncio.ensure_future(q.accept()));await d.goto(B+'index.html?v=tools')
    t=[]
    for _ in range(20): t.append(await d.evaluate("[HSG.frozen,CORE.persist('hs_misc2','x'),localStorage.getItem('hs_gate')]"));await d.wait_for_timeout(1000)
    r2=await ev(d,APPLY,body,5);r3=await ev(d,UNDO,None,5);wrote=await d.evaluate("localStorage.getItem('hs_misc2')");await b.evaluate("()=>{window._go()}");r=await job;await b.wait_for_timeout(500);s=await look(c)
    ok('النافذة اللي بتسترجع وقفت 20 ثانية في النص: القفل فضل معاها، والتانية ما كتبتش ولا استرجعت ولا تراجعت',all(x[0]==1 and x[1]=='frozen' and x[2]=='1' for x in t) and str(r2).startswith('ERR') and str(r3).startswith('ERR') and wrote is None,[t[:2],r2,r3,wrote]);ok('ولما رجعت كمّلت، والشغل كله من النسخة',r=='OK' and all(s.get(q)==new.get(q) for q in('E:aud_voice','E:fx_1','E:vid_1','L:hs_misc')),[r]);await c.close()
    # 10 the restoring window itself has an edit it cannot save
    c,a,base=await fresh();await a.evaluate("()=>{CORE.idb.set=async()=>false;const o=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='hs_film')throw new DOMException('q','QuotaExceededError');return o.call(this,k,v)};CORE._page.st.get().idea='تعديل هنا';CORE._page.st.save()}");r=await ev(a,APPLY,body);ok('النافذة اللي بتسترجع فيها تعديل ما اتحفظش: رفضت تبدأ',str(r).startswith('ERR') and 'ما اتحفظش' in r and await ev(a,IDEA)=='تعديل هنا',r);await c.close()
    # ---- save order
    NOLS="()=>{const o=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='hs_film')throw new DOMException('q','QuotaExceededError');return o.call(this,k,v)}}"
    c=await ctx();p=await tab(c,'film.html');await p.evaluate(NOLS);await p.evaluate("()=>{const T=Date.now();Date.now=()=>T;let n=0;CORE.idb.set=(k,v)=>k!=='hs_film'?Promise.resolve(true):new Promise(r=>++n===1?setTimeout(()=>r(true),400):setTimeout(()=>r(false),100))}");await p.evaluate(SAVE,'الأول');await p.evaluate(SAVE,'التاني');await p.wait_for_timeout(800)
    ok('حفظتين في نفس اللحظة، القديم خلص بعد ما الأحدث فشل: الأحدث لسه في الذاكرة والتنبيه ظاهر',await p.evaluate("!!document.getElementById('hsSaveBad')&&!!CORE.fly.get('hs_film')&&CORE.fly.get('hs_film').raw.includes('التاني')"));await c.close()
    c=await ctx();p=await tab(c,'film.html');await p.evaluate(NOLS);await p.evaluate("()=>{for(let i=1;i<=40;i++){CORE._page.st.get().idea='ح'+i;CORE._page.st.save()}CORE._leaving=true}");await p.wait_for_timeout(900);await p.goto(B+'film.html');await p.wait_for_timeout(1500);ok('40 حفظة ورا بعض: آخر واحدة هي اللي رجعت',await p.evaluate(IDEA)=='ح40',await p.evaluate(IDEA))
    await p.evaluate(SAVE,'قبل تغيير الساعة');await p.wait_for_timeout(300);await p.evaluate("()=>{const o=Date.now;Date.now=()=>o()-864e5}");await p.evaluate(NOLS);await p.evaluate(SAVE,'بعد تغيير الساعة');await p.wait_for_timeout(500);await p.evaluate("()=>{CORE._leaving=true}");await p.goto(B+'film.html');await p.wait_for_timeout(1500);ok('ساعة الجهاز رجعت يوم لورا: آخر تعديل هو اللي رجع',await p.evaluate(IDEA)=='بعد تغيير الساعة',await p.evaluate(IDEA));await c.close()
    # emergency copy must not delete a newer local copy
    c=await ctx();p=await tab(c,'film.html');await p.evaluate(SAVE,'v1');await p.wait_for_timeout(400);await p.evaluate("()=>{const g=CORE.idb.set;CORE.idb.set=async(k,v)=>k==='hs_film'?false:g(k,v);const P=CORE._page.st.get();P.shots=[{dur:3,desc:'x',img:'data:image/png;base64,'+'QUJD'.repeat(900)}];P.idea='v2';CORE._page.st.save()}");await p.wait_for_timeout(300)
    await p.evaluate("()=>{const o=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='hs_film'&&v.includes('v3')||k==='hs_jr~hs_film'&&localStorage.getItem('hs_film')!=null)throw new DOMException('q','QuotaExceededError');return o.call(this,k,v)};CORE._page.st.get().idea='v3';CORE._page.st.save()}");await p.wait_for_timeout(300);await p.evaluate("()=>{CORE._leaving=true}");await p.goto(B+'film.html');await p.wait_for_timeout(1500);r=await p.evaluate("[CORE._page.st.get().idea,((CORE._page.st.get().shots||[])[0]||{}).img?1:0]");ok('المخزن الكبير عنده نسخة أقدم من المحلية: نسخة الطوارئ ما مسحتش المحلية',r[0]in('v2','v3') and r[1]==1,r);await c.close()
    c=await ctx();p=await tab(c,'film.html');await p.evaluate(NOLS);await p.evaluate("()=>{const o=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(v,k){const q=o.call(this,v,k),t=this.transaction;if(k==='hs_film')q.onsuccess=()=>t.abort();return q}}");await p.evaluate(SAVE,'x');await p.wait_for_timeout(600);ok('المساحة خلصت لحظة تأكيد الكتابة: التنبيه بيظهر',await p.evaluate("!!document.getElementById('hsSaveBad')"));await c.close()
    ok('مفيش أخطاء JavaScript',not errs,errs[:3]);print(sum(R),'/',len(R));await br.close()
try: asyncio.run(main())
finally: srv.kill();shutil.rmtree(TMP,1)
sys.exit(0 if R and all(R) else 1)
