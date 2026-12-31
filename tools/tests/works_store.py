# مخزن الأعمال الدايم، ومونتاج كل عمل، وحالة Drive الصادقة، والاستكمال المؤكد (مراجعة Dot على PR 278)
# تشغيل: python3 tools/tests/works_store.py [مجلد نسخة تانية]
import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.dont_write_bytecode=True;sys.path.insert(0,HERE);ROOT=os.path.abspath(sys.argv[1]) if len(sys.argv)>1 else os.path.dirname(os.path.dirname(HERE))
from fake_drive import *;import subprocess,time
from playwright.async_api import async_playwright
srv=subprocess.Popen(['python3','-m','http.server','8785','-d',ROOT],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);B='http://localhost:8785/';R=[]
def ok(n,c,e=''): R.append(bool(c));print(('PASS ' if c else 'FAIL ')+n,e if not c else '')
CUR="JSON.parse(JSON.stringify(CORE._page.st.get()))"
CARDS="[...document.querySelectorAll('#wkL .wk2')].map(x=>({w:x.dataset.wid,s:x.dataset.src,t:x.innerText,h:x.querySelector('a.p').getAttribute('href'),m:[...x.querySelectorAll('[data-mont]')].map(a=>a.dataset.mont)}))"
async def main():
  async with async_playwright() as pw:
    br=await pw.chromium.launch();errs=[];D=Drive()
    async def dev():
        c=await br.new_context(service_workers='block',viewport={'width':360,'height':740},has_touch=True)
        await c.route(lambda u:not u.startswith('http://localhost'),lambda r:D(r,'A') if 'googleapis.com' in r.request.url and 'drive' in r.request.url else r.abort())
        await c.add_init_script("sessionStorage.setItem('hs_gd_tok',JSON.stringify({tok:'x',exp:Date.now()+36e5}))")
        p=await c.new_page();p.msg=[];p.on('pageerror',lambda e:errs.append(str(e)));p.on('dialog',lambda d:(p.msg.append(d.message),asyncio.ensure_future(d.accept())));return p
    async def go(p,u,t=1100): await p.evaluate("window.CORE&&(CORE._leaving=true)");await p.goto(B+u);await p.wait_for_timeout(t)
    async def ask(p,k='go',n=14):
        for _ in range(n):
            if await p.locator(f'[data-k="{k}"]').count(): await p.click(f'[data-k="{k}"]');return True
            await p.wait_for_timeout(100)
        return False
    async def cards(p): await go(p,'dashboard.html',2000);return {x['w']:x for x in await p.evaluate(CARDS) if x['s']!='drive'}
    async def resume(p,w,ns='film',t=1200): await go(p,f'{ns}.html?resume={w}',700);await ask(p);await p.wait_for_timeout(t);return await p.evaluate(CUR)
    NEW="""async o=>{const s=CORE._page.st;if(!await CORE.keepOld(s,'قبل عمل جديد'))return null;s.reset();Object.assign(s.get(),{wid:CORE.uid('w')},o);s.save();CORE._wbar();if(window.WF&&WF.capture)await WF.capture();return JSON.parse(JSON.stringify(s.get()))}"""
    IMG="(()=>{const c=document.createElement('canvas');c.width=c.height=40;const x=c.getContext('2d');x.fillStyle='COL';x.fillRect(0,0,40,40);return c.toDataURL('image/png')})()"
    p=await dev();await p.goto(B+'film.html');await p.wait_for_timeout(1500)
    # ===== 1 مونتاج كل عمل
    W=[]
    for n,col in (('فيلم A','red'),('فيلم B','blue')):
        im=await p.evaluate(IMG.replace('COL',col));W.append(await p.evaluate(NEW,{'wname':n,'script':'سيناريو '+n,'shots':[{'desc':'لقطة أولى '+n,'dur':3,'img':im},{'desc':'لقطة تانية '+n,'dur':4,'img':im}]}))
    A,Bw=W;M={}
    for w,cut in ((A,1.11),(Bw,2.22)):
        await go(p,'montage.html?work='+w['wid'],900);await ask(p,n=6);await p.wait_for_timeout(3500);await p.evaluate("c=>{const s=CORE._page.st;s.get().edl.clips[0].out=c;s.get().bpm=c*10;s.save()}",cut);await p.wait_for_timeout(300);M[w['wid']]=await p.evaluate(CUR)
    ok('مونتاج A ومونتاج B برقمين، وكل واحد عارف عمله الأصلي',M[A['wid']]['wid']!=M[Bw['wid']]['wid'] and all(M[w['wid']]['fromWork']==w['wid'] and M[w['wid']]['wid'] for w in W),[(m.get('wid'),m.get('fromWork')) for m in M.values()])
    L=await cards(p);ok('كل كارت عليه مونتاجه هو، ومفيش مونتاج ظاهر كعمل تاني',L[A['wid']]['m']==[M[A['wid']]['wid']] and L[Bw['wid']]['m']==[M[Bw['wid']]['wid']] and not any(m['wid'] in L for m in M.values()),L)
    good=[]
    for w,cut in ((A,1.11),(Bw,2.22),(A,1.11)):
        await go(p,'dashboard.html',1800);await p.tap(f'.wk2[data-wid="{w["wid"]}"] [data-mont]');await p.wait_for_function("window.CORE&&CORE._page");await p.wait_for_timeout(500);await ask(p,n=6);await p.wait_for_timeout(1300);x=await p.evaluate(CUR);good.append((x['wid']==M[w['wid']]['wid'],x['fromWork']==w['wid'],x['edl']['clips'][0]['out']==cut,w['wname'] in x['story'],x['wname']))
    ok('التنقل A ← B ← A من الكروت: النسخة الصحيحة بتعديلاتها',all(all(x[:4]) for x in good),good)
    await go(p,'montage.html?work='+Bw['wid'],700);await ask(p,n=6);await p.wait_for_timeout(2500);x=await p.evaluate(CUR);ok('زرار «مونتاج» من جوه الفيلم: بيفتح المحفوظ من غير بناء من جديد',x['wid']==M[Bw['wid']]['wid'] and x['edl']['clips'][0]['out']==2.22 and abs(x['bpm']-22.2)<.01,[x['wid'],x['edl']['clips'][0]])
    await go(p,f"montage.html?resume={M[A['wid']]['wid']}&of={Bw['wid']}",1800);x=await p.evaluate(CUR);ok('رابط مونتاج A على إنه بتاع B: اترفض',x['wid']==M[Bw['wid']]['wid'] and 'مش بتاع' in await p.inner_text('#coreToast'),x['wid'])
    # شعار لكل مونتاج
    async def logo(col): await p.evaluate("async d=>{const f=CORE.dataFile(d,'l');await setLogoT(f)}",await p.evaluate(IMG.replace('COL',col)))
    has=await p.evaluate("typeof setLogo==='function'")
    if has:
        S="async d=>{await setLogo(CORE.dataFile(d,'l'));CORE._page.st.save();return CORE._page.st.get().logo.id}"
        l2=await p.evaluate(S,await p.evaluate(IMG.replace('COL','green')));await go(p,f"montage.html?resume={M[A['wid']]['wid']}&of={A['wid']}",700);await ask(p,n=6);await p.wait_for_timeout(1200);l1=await p.evaluate(S,await p.evaluate(IMG.replace('COL','yellow')));z=await p.evaluate("async i=>!!((await CORE.idb.get('hs_media_'+i))||{}).blob",l2);ok('شعار كل مونتاج بملفه',l1!=l2 and l1 and z,[l1,l2,z])
    # ===== 2 حالة Drive
    await go(p,'film.html',1200);s=await p.evaluate(NEW,{'wname':'حالة','script':'نص أول'});t=[]
    async def st(): return (await cards(p))[s['wid']]['t']
    t.append(await st());await go(p,'film.html');await p.tap('[data-w=save]');await p.wait_for_timeout(1300);t.append(await st())
    ok('قبل الرفع: على الجهاز بس. بعد الرفع: ✓ Drive','وDrive' not in t[0] and '✓ محفوظ على الجهاز وDrive' in t[1],t)
    await p.evaluate("w=>{const P=JSON.parse(localStorage.hs_film);P.script='اتغيّر من غير علامة';CORE.persist('hs_film',JSON.stringify(P));localStorage.removeItem('hs_dirty_film')}",s['wid']);x=await st();ok('محتوى اتغيّر ومفيش علامة dirty: بيظهر على الجهاز بس','وDrive' not in x,x)
    await go(p,'film.html');await p.evaluate("()=>{const s=CORE._page.st;s.get().script='نص أول';s.save()}");await p.wait_for_timeout(200);x=await st();ok('رجع لنفس المحتوى المرفوع: ✓',"وDrive" in x,x)
    await p.evaluate("()=>localStorage.setItem('hs_handoff',JSON.stringify({ns:'film',at:Date.now(),from:'المحتوى السريع',set:{idea:'فكرة منقولة',wname:'منقولة'}}))");await go(p,'film.html',900);await ask(p,n=6);await p.wait_for_timeout(1200);h=await p.evaluate(CUR);L=await cards(p);ok('فكرة منقولة من المحتوى السريع: محلية بس، وتنبيه «ما اتحفظتش» ظاهر',h['idea']=='فكرة منقولة' and 'وDrive' not in L[h['wid']]['t'] and await p.evaluate("!!localStorage.hs_dirty_film") and 'وDrive' in L[s['wid']]['t'],[L[h['wid']]['t'],L[s['wid']]['t']])
    fid=next(f['id'] for f in D.live() if f['appProperties'].get('wid')==s['wid']);q=await dev();await q.goto(B+'film.html?open='+fid);await q.wait_for_timeout(3200);L=await cards(q);x1=L[s['wid']]['t'];await go(q,'film.html');await q.evaluate("()=>{const s=CORE._page.st;s.get().script+=' زيادة';s.save()}");L=await cards(q);ok('جهاز تاني فتحه من Drive: ✓، وبعد التعديل: على الجهاز بس','وDrive' in x1 and 'وDrive' not in L[s['wid']]['t'],[x1,L[s['wid']]['t']])
    async def cut(p): await p.evaluate("()=>{window._f=fetch;window.fetch=(u,o)=>o&&/PATCH|POST/.test(o.method)?Promise.reject(new TypeError('net')):_f(u,o)}")
    await go(q,'film.html');await cut(q);await q.tap('[data-w=save]');await q.wait_for_timeout(1200);L=await cards(q);ok('الرفع فشل: لسه على الجهاز بس','وDrive' not in L[s['wid']]['t'],L[s['wid']]['t'])
    # ===== 3 15 عمل و45 تعديل
    r=await dev();await r.goto(B+'film.html');await r.wait_for_timeout(1500);im=await r.evaluate(IMG.replace('COL','red'));X=[]
    for i in range(15): X.append(await r.evaluate(NEW,{'wname':'عمل','script':f'سيناريو رقم {i} كامل','cast':{'chars':[f'c{i}'],'places':[],'props':[],'frames':[],'ver':{f'c{i}':'v1'}},'shots':[{'desc':f'لقطة {i}','dur':3,'img':im+'#'+str(i)}]}))
    n=await r.evaluate("async()=>{const s=CORE._page.st;for(let i=0;i<45;i++){s.get().idea='تعديل '+i;s.save();await s.snap('يدوي',true)}return s.hist().length}");await r.reload();await r.wait_for_timeout(1200);L=await cards(r);ok('15 عمل و45 تعديل: كلهم ظاهرين كاملين، وسجل النسخ لسه محدود',len(L)==15 and all(L[x['wid']]['s'] in ('open','saved') for x in X) and n==20,[len(L),n,[(x['w'],x['s'],x['t']) for x in L.values() if x['w'] not in {q['wid'] for q in X}]])
    bad=[]
    for i in (0,7,3,14,1,11):
        x=await resume(r,X[i]['wid']);
        if not(x['wid']==X[i]['wid'] and x['script']==X[i]['script'] and x['shots'][0]['img']==im+'#'+str(i) and x['shots'][0]['desc']==f'لقطة {i}' and x['wname']=='عمل'): bad.append([i,x['wid'],x['script']])
    g=await r.evaluate("async L=>{const o=[];for(const w of L){const c=CORE._page.st.get(),P=c.wid===w.wid?c:await CORE.WK.get('film',w.wid);if(!P||P.script!==w.script||P.cast.ver['c'+w.i]!=='v1'&&P.cast.chars.length)o.push(w.i)}return o}",[{'wid':x['wid'],'script':x['script'],'i':i} for i,x in enumerate(X)]);ok('كل عمل بيرجع بنصه وصوره ومراجعه بعد إعادة الفتح',not bad and not g,[bad,g])
    bk=await r.evaluate("CORE.backupCollect().then(d=>JSON.stringify(d))");v=await dev();await v.goto(B+'index.html?v=tools');await v.wait_for_timeout(1200);m=await v.evaluate("async t=>{const d=JSON.parse(t),Z=await CORE.backupStage(d),r=await CORE.backupApply(d,null,Z);return [Z.bad,r.bad]}",bk);await v.reload();await v.wait_for_timeout(1200);L=await cards(v);x=await resume(v,X[5]['wid']);ok('النسخة الاحتياطية فيها الـ15 عمل، وبترجع على جهاز جديد',m==[[],[]] and len(L)==15 and x['script']==X[5]['script'] and x['shots'][0]['img']==im+'#5',[m,len(L),x['script']])
    # الترقية من سجل النسخ القديم
    u=await dev();await u.goto(B+'film.html');await u.wait_for_timeout(1200);await u.evaluate("async()=>{const mk=(w,s)=>JSON.stringify({wid:w,wname:'قديم',script:s,shots:[]});await CORE.idb.set('hs_hist_film',{ts:1,raw:JSON.stringify({v:2,imgs:{},list:[{ts:30,why:'x',t:mk('wo1','أحدث')},{ts:20,why:'x',t:mk('wo1','أقدم')},{ts:10,why:'x',t:mk('wo2','تاني')}]})});localStorage.removeItem('hs_wseed')}");await u.goto(B+'film.html');await u.wait_for_timeout(1800);z=await u.evaluate("Promise.all([CORE.WK.get('film','wo1'),CORE.WK.get('film','wo2')]).then(l=>l.map(x=>x&&x.script))");ok('أعمال سجل النسخ القديم اتنقلت للمخزن الدايم بأحدث نسخة',z==['أحدث','تاني'],z)
    # المخزن الكبير واقف
    y=await dev();await y.goto(B+'film.html');await y.wait_for_timeout(1300);await y.evaluate(NEW,{'wname':'صغير','script':'نص صغير'});a=await y.evaluate(CUR);await y.evaluate("()=>{CORE.idb.set=CORE.idb.setAll=()=>Promise.resolve(false)}");b2=await y.evaluate(NEW,{'wname':'تاني','script':'x'});z=await y.evaluate("w=>CORE.WK.get('film',w)",a['wid']);ok('IndexedDB واقف وفيه مكان في التخزين الصغير: العمل محفوظ كامل',bool(b2) and z and z['script']=='نص صغير',z)
    await y.evaluate("()=>{const o=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(/^hs_work_/.test(k))throw new DOMException('q','QuotaExceededError');return o.call(this,k,v)}}");y.msg.clear();c3=await y.evaluate(NEW,{'wname':'تالت'});x=await y.evaluate(CUR);ok('والاتنين مليانين: التبديل وقف، وعرض نسخة ملف، والحالي زي ما هو',c3 is None and x['wid']==b2['wid'] and any('ما بدّلتش' in m for m in y.msg),[c3,x['wname'],y.msg])
    # فشل تحديث النسخة اللي في التخزين الصغير: القديمة ما تتمسحش
    y=await dev();await y.goto(B+'film.html');await y.wait_for_timeout(1300);z=await y.evaluate('''async()=>{const ss=CORE.idb.setAll,s=CORE.idb.set,W=CORE.WK,mk=t=>{const n=window._n=(window._n||0)+1;return {wid:'wls',wname:'محلي',script:t,shots:[],_v:{h:['t',n],m:{t:n}}}},o=Storage.prototype.setItem,out={};
      IDBObjectStore.prototype._p=IDBObjectStore.prototype.put;const idb=on=>{IDBObjectStore.prototype.put=function(v,k){if(!on&&/^hs_w/.test(k))throw new DOMException('q','QuotaExceededError');return this._p(v,k)}},ls=(rx)=>{Storage.prototype.setItem=function(k,v){if(rx&&rx.test(k))throw new DOMException('q','QuotaExceededError');return o.call(this,k,v)}};
      idb(false);out.a=await W.put('film',mk('النص القديم'),1000);ls(/^hs_work_/);out.b=await W.put('film',mk('نص جديد'),2000);out.after=(await W.get('film','wls')||{}).script;out.ts=localStorage.getItem('hs_ts~hs_work_film_wls');
      ls(/^hs_ts~hs_work/);out.c=await W.put('film',mk('نص جديد'),3000);out.after2=(await W.get('film','wls')||{}).script;ls();out.d=await W.put('film',mk('نص جديد'),4000);out.after3=(await W.get('film','wls')||{}).script;
      idb(true);out.e=await W.put('film',mk('نص أحدث'),5000);out.after4=(await W.get('film','wls')||{}).script;out.left=localStorage.getItem('hs_work_film_wls');idb(false);out.f=await W.put('film',mk('محلي بعد الكبير'),6000);out.after5=(await W.get('film','wls')||{}).script;return out}''')
    ok('فشل تحديث النسخة المحلية: القديمة فاضلة بختم وقتها، وبيتقال إنه فشل',z['a'] is True and z['b'] is False and z['after']=='النص القديم' and z['ts']=='1000' and z['c'] is False and z['after2']=='النص القديم',z)
    ok('ولما المساحة ترجع: الجديد بيتحفظ، والأحدث هو اللي بيتقري بين المخزنين',z['d'] and z['after3']=='نص جديد' and z['e'] and z['after4']=='نص أحدث' and z['left'] is None and z['f'] and z['after5']=='محلي بعد الكبير',z)
    # فشل كتابة الملخص لوحده
    y=await dev();await y.goto(B+'film.html');await y.wait_for_timeout(1300);z=await y.evaluate('''async()=>{const W=CORE.WK,mk=t=>{const n=window._n=(window._n||0)+1;return {wid:'wmeta',wname:'ملخص',script:t,shots:[],_v:{h:['t',n],m:{t:n}}}},P=mk('النص القديم');await W.put('film',P,Date.now()-9000);CORE.sigSet('wmeta',CORE.workSig(P));const s=CORE.idb.set;CORE.idb.set=(k,v)=>/^hs_wm_/.test(k)?Promise.resolve(false):s(k,v);
      const p=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(v,k){if(/^hs_wm_/.test(k))throw new DOMException('q','QuotaExceededError');return p.call(this,v,k)};const ok=await W.put('film',mk('النص الجديد'),Date.now());return [ok,(await W.get('film','wmeta')).script,(await W.list()).map(x=>x.P.script)]}''')
    await go(y,'dashboard.html',300);await y.wait_for_timeout(1700);t=await y.evaluate("(document.querySelector('[data-wid=wmeta]')||{}).innerText||''");L=await y.evaluate("CORE.WK.list().then(l=>l.map(x=>[x.P.script,x.sig===CORE.sigs()[x.wid]]))")
    ok('فشل كتابة الملخص لوحده: «أعمالي» بتعرض النص الجديد، ومفيش ✓ Drive قديمة',z[0] is True and z[1]=='النص الجديد' and z[2]==['النص الجديد'] and L==[['النص الجديد',False]] and 'وDrive' not in t and 'على الجهاز' in t,[z,L,t])
    z=await y.evaluate('''async()=>{const W=CORE.WK,mk=t=>{const n=window._n=(window._n||0)+1;return {wid:'wrace',wname:'سباق',script:t,shots:[],_v:{h:['t',n],m:{t:n}}}};await W.put('film',mk('1'),1000);await CORE.idb.del('hs_wm_film_wrace');const g=CORE.idb.get;let once=1;CORE.idb.get=async k=>{const r=await g(k);if(once&&k==='hs_work_film_wrace'){once=0;await W.put('film',mk('2'),2000)}return r};await W.list();CORE.idb.get=g;return (await W.list()).find(x=>x.wid==='wrace').P.script}''')
    ok('حفظ حصل أثناء بناء الملخص: الملخص القديم ما بيكتبش فوق الجديد',z=='2',z)
    # مسح بإيده بس
    n0=len(await cards(r));w=X[2]['wid'];await r.tap(f'[data-wdel="{w}"]');await r.wait_for_timeout(900);n1=await r.locator('#wkL .wk2[data-src=saved],#wkL .wk2[data-src=open]').count();ok('المسح بإيدك بس، وبتحذير إنه مش مؤكد على Drive',n1==n0-1 and any('مش مؤكدة على Drive' in m for m in r.msg),[n0,n1,r.msg[-1:]])
    # ===== 4 فشل تثبيت العمل المستعاد
    FAIL="()=>{const i=CORE.idb.set,o=Storage.prototype.setItem;CORE.idb.set=(k,v)=>k==='hs_film'?Promise.resolve(false):i(k,v);Storage.prototype.setItem=function(k,v){if(k==='hs_film')throw new DOMException('q','QuotaExceededError');return o.call(this,k,v)}}"
    a=await resume(r,X[8]['wid']);await r.evaluate(FAIL);z=asyncio.ensure_future(r.evaluate("w=>CORE.resume(w,'')",X[9]['wid']));await ask(r);z=await z;await r.wait_for_timeout(300);x=await r.evaluate(CUR);t=await r.inner_text('#coreToast');await r.evaluate("CORE._leaving=true");await r.reload();await r.wait_for_timeout(1300);k=await r.evaluate(CUR)
    ok('الاستكمال فشل في الكتابة: مفيش رسالة نجاح، والحالي هو هو قبل وبعد إعادة التحميل',z is False and x['wid']==k['wid']==a['wid'] and x['script']==k['script']==a['script'] and 'ما اتفتحش' in t,[z,x['wid'],k['wid'],a['wid'],t])
    await r.evaluate("async()=>{const s=CORE._page.st;await s.snap('نقطة',true);s.get().script='بعد النقطة';s.save()}");await r.evaluate(FAIL);z=await r.evaluate("async()=>{const s=CORE._page.st;return await s.restore(s.hist().find(h=>h.why==='نقطة').ts)}");x=await r.evaluate(CUR);await r.evaluate("CORE._leaving=true");await r.reload();await r.wait_for_timeout(1300);k=await r.evaluate(CUR);ok('سجل النسخ: الاسترجاع الفاشل بيقول فشل، ومفيش خلط',z is False and x['script']==k['script']=='بعد النقطة',[z,x['script'],k['script']])
    await r.evaluate(FAIL);await r.evaluate("()=>{const d=document.getElementById('wMore');if(d)d.open=true}");await r.tap('[data-w=open]');await ask(r);await r.wait_for_selector('#wOpen');await r.fill('#wQ','');await r.tap(f'#wOpen [data-o="{fid}"]');await r.wait_for_timeout(2000);x=await r.evaluate(CUR);t=await r.inner_text('#coreToast');ok('فتح من Drive وفشلت الكتابة: نفس الكلام',x['wid']==a['wid'] and 'ما اتفتحش' in t,[x['wid'],t])
    ok('مفيش أخطاء JavaScript',not errs,errs[:3]);await br.close()
try: asyncio.run(main())
finally: srv.kill()
print(sum(R),'/',len(R));sys.exit(0 if R and all(R) else 1)
