# فشل الحفظ والمساحة، والنسخ القديمة، والتبديل بين جهازين
# تشغيل: python3 tools/tests/save.py [مجلد نسخة تانية]
import os,sys,tempfile,shutil
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE);ROOT=os.path.abspath(sys.argv[1]) if len(sys.argv)>1 else os.path.dirname(os.path.dirname(HERE))
TMP=tempfile.mkdtemp();os.makedirs(TMP+'/out')
import asyncio,json,subprocess,time,re,os
from playwright.async_api import async_playwright
srv=subprocess.Popen(['python3','-m','http.server','8775','-d',ROOT],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
B='http://localhost:8775/';R=[]
def ok(n,c,e=''): R.append(bool(c));print(('PASS ' if c else 'FAIL ')+n,e if not c else '')
from fake_drive import Drive
DR=Drive();FILES=DR.F;NET=[True]
async def drive(r):
    if not NET[0]: return await r.abort()
    return await DR(r)
def liv(t): return [f for f in DR.live() if t in f['data']]
async def main():
  async with async_playwright() as pw:
    br=await pw.chromium.launch();errs=[]
    async def dev(sw='block'):
        c=await br.new_context(service_workers=sw,viewport={'width':360,'height':740},accept_downloads=True)
        if sw=='block':
            await c.route(lambda u:not u.startswith('http://localhost'),lambda r:drive(r) if 'googleapis.com' in r.request.url and 'drive' in r.request.url else r.abort())
        pg=await c.new_page();pg.dl=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('dialog',lambda d:(pg.dl.append(d.message),asyncio.ensure_future(d.accept())));return c,pg
    TOK="sessionStorage.setItem('hs_gd_tok',JSON.stringify({tok:'x',exp:Date.now()+36e5}))"
    CAP="window.CORE||0;localStorage.setItem('hs_gdrive_probe','1')"
    async def go(pg,p='film.html',w=1200): await pg.goto(B+p);await pg.wait_for_timeout(w)
    # ---- 1 failed save
    c,pg=await dev();await go(pg);ev=pg.evaluate
    brk="""()=>{window._o=CORE.idb.set;window._s=Storage.prototype.setItem;CORE.idb.set=async(k,v)=>k==='hs_film'?false:_o(k,v);Storage.prototype.setItem=function(k,v){if(k==='hs_film'||k.startsWith('hs_jr~'))throw new DOMException('q','QuotaExceededError');return _s.call(this,k,v)}}"""
    fix="()=>{CORE.idb.set=_o;Storage.prototype.setItem=_s}"
    await ev("()=>{const P=CORE._page.st.get();P.idea='القديم';CORE._page.st.save()}");await pg.wait_for_timeout(300);await ev(brk);await ev("()=>{CORE._page.st.get().idea='الجديد';CORE._page.st.save()}");await pg.wait_for_timeout(400)
    ok('المخزنين فشلوا: النسخة القديمة لسه موجودة',await ev("(localStorage.getItem('hs_film')||'').includes('القديم')"))
    ok('تنبيه ثابت ظاهر',await ev("!!document.getElementById('hsSaveBad')"))
    ok('النسخة الاحتياطية وقتها فيها آخر كلام',await ev("CORE.backupCollect().then(d=>d.keys.hs_film.includes('الجديد'))"))
    await ev(fix);await pg.click('#hsSaveBad [data-sv=r]');await pg.wait_for_timeout(300)
    ok('«جرّب الحفظ» نجح والتنبيه اختفى',await ev("!document.getElementById('hsSaveBad')&&localStorage.getItem('hs_film').includes('الجديد')"))
    # LS full, IDB ok
    await ev("()=>{window._s=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='hs_film')throw new DOMException('q','QuotaExceededError');return _s.call(this,k,v)};CORE._page.st.get().idea='في الكبير';CORE._page.st.save()}");await pg.wait_for_timeout(500);await go(pg)
    ok('المخزن الصغير مليان: رجع من الكبير بعد الفتح',await ev("CORE._page.st.get().idea")=='في الكبير')
    # big project w/ images, closed mid-save
    await ev("""()=>{const P=CORE._page.st.get();const im='data:image/jpeg;base64,'+'A'.repeat(1500000);P.shots=[1,2,3,4,5].map(i=>({dur:3,desc:'لقطة '+i,img:im+i,lyric:''}));CORE._page.st.save()}""");await pg.wait_for_timeout(1200)
    ok('مشروع كبير بصور اتحفظ في الكبير',await ev("localStorage.getItem('hs_film')===null&&CORE.idb.get('hs_film').then(r=>JSON.parse(r.raw).shots.length===5)"))
    await ev("""()=>{const o=CORE.idb.set;CORE.idb.set=(k,v)=>k==='hs_film'?new Promise(()=>{}):o(k,v);CORE._page.st.get().idea='قبل القفل';CORE._page.st.save()}""");await go(pg,'film.html',2000)
    r=await ev("[CORE._page.st.get().idea,CORE._page.st.get().shots.map(s=>s.img.length)]");ok('قفل أثناء الحفظ: آخر كلام رجع والصور سليمة',r[0]=='قبل القفل' and len(r[1])==5 and min(r[1])>1500000,r)
    # ---- 2 backup roundtrip with audio
    await ev("""async()=>{const db=await new Promise(r=>{const q=indexedDB.open('ad-machine-pro-db',1);q.onupgradeneeded=()=>q.result.createObjectStore('media');q.onsuccess=()=>r(q.result)});await new Promise(r=>{const t=db.transaction('media','readwrite'),s=t.objectStore('media');s.put({n:'v.mp3',b:new Uint8Array(3000).map((_,i)=>i%251).buffer},'aud_voice');s.put({n:'big.wav',b:new Uint8Array(5e6).fill(7).buffer},'aud_music');s.put({n:'s.mp3',b:new Uint8Array([9,8,7]).buffer},'fx_1');s.put(new File(['vid'],'a.mp4',{type:'video/mp4'}),'vid_1');s.put('data:image/png;base64,AA','img_1');t.oncomplete=r});db.close()}""")
    js=await ev("CORE.backupCollect().then(d=>JSON.stringify(d)+'\\u0001'+JSON.stringify(d.big.map(b=>[b.k,b.w,b.blob.size])))");body,big=js.split('\u0001')
    ok('ملف صوت كبير بيتعدّ مع الملفات الكبيرة بدل ما يضيع ساكت',json.loads(big)==[['aud_music',1,5000000]],big)
    open(TMP+'/bk.json','w').write(body);await c.close()
    c,pg=await dev();await go(pg,'film.html');ev=pg.evaluate;await ev("()=>{CORE._page.st.get().idea='شغل الجهاز التاني';CORE._page.st.save();CORE._leaving=true}");await pg.wait_for_timeout(400);await go(pg,'index.html?v=tools')
    await pg.evaluate("document.querySelector('#bkIn').closest('details').open=true");await pg.set_input_files('#bkIn',TMP+'/bk.json');await pg.wait_for_timeout(4000);await go(pg,'film.html',1800)
    ok('الاسترجاع رجّع المشروع بصوره',await ev("CORE._page.st.get().idea==='قبل القفل'&&CORE._page.st.get().shots.length===5"))
    GET="k=>new Promise(r=>{const q=indexedDB.open('ad-machine-pro-db',1);q.onsuccess=()=>{const g=q.result.transaction('media').objectStore('media').get(k);g.onsuccess=()=>{const v=g.result;q.result.close();r(v&&v.b instanceof ArrayBuffer?[v.n,v.b.byteLength,new Uint8Array(v.b)[260]]:v instanceof Blob?[v.name,v.size]:v)}}})"
    ok('التعليق والمؤثر والفيديو رجعوا سليمين',await ev(GET,'aud_voice')==['v.mp3',3000,9] and (await ev(GET,'fx_1'))[:2]==['s.mp3',3] and await ev(GET,'vid_1')==['a.mp4',3],await ev(GET,'aud_voice'))
    await ev("()=>{CORE._leaving=true}");await go(pg,'index.html?v=tools');await pg.click('#bkUndo');await pg.wait_for_timeout(2500);await go(pg,'film.html',1500);ok('«ارجع لشغلي قبل الاسترجاع» شغال',await ev("CORE._page.st.get().idea")=='شغل الجهاز التاني')
    # damaged backups
    async def rest(txt):
        await ev("()=>{CORE._leaving=true}");await go(pg,'index.html?v=tools');pg.dl.clear();open(TMP+'/bad.json','w').write(txt);await pg.evaluate("document.querySelector('#bkIn').closest('details').open=true");await pg.set_input_files('#bkIn',TMP+'/bad.json');await pg.wait_for_timeout(2500);m=list(pg.dl);await go(pg,'film.html');return m,await pg.evaluate("CORE._page.st.get().idea")
    m,i=await rest(body[:len(body)//2]);ok('نسخة مقطوعة من النص: مرفوضة والشغل سليم','تالف' in m[0] and i=='شغل الجهاز التاني',[m,i])
    m,i=await rest('{"type":"hisham-studios-backup","keys":{}}');ok('نسخة فاضية: مرفوضة','فاضية' in m[0] and i=='شغل الجهاز التاني',m)
    d=json.loads(body);d['keys']['hs_film']=d['keys']['hs_film'][:5000];m,i=await rest(json.dumps(d));ok('عمل تالف جوه النسخة: بيتقال ويتساب الموجود',any('الأفلام' in x for x in m) and i=='شغل الجهاز التاني',[m[:1],i])
    d=json.loads(body);d['v']=3;d.pop('sums');d.pop('extN');[x.update(v={'n':'v.mp3','b':{}}) or x.pop('ab') for x in d['ext'] if x['k'].startswith('aud_v')];m,i=await rest(json.dumps(d))
    ok('نسخة قديمة (v3): بترجع، والتعليق الموجود ما بيتمسحش',i=='قبل القفل' and any('التعليق' in x for x in m) and (await ev(GET,'aud_voice'))[1]==3000,[m,i]);await c.close()
    # ---- 3 two devices
    a,A=await dev();b,Bp=await dev();FOL="()=>{for(const k of ['hs_gd','hs_gdrive','hs_drive']){};}"
    async def op(pg,idea=None):
        await go(pg);await pg.evaluate("()=>{"+TOK+"}");await pg.reload();await pg.wait_for_timeout(1000)
    await op(A);await op(Bp)
    setw="([n,i])=>{const P=CORE._page.st.get();P.wname=n;P.idea=i;CORE._page.st.save();CORE._wbar()}"
    save="document.querySelector('[data-w=save]').click()"
    await A.evaluate(setw,['فيلم','نسخة أ']);await A.evaluate(save);await A.wait_for_timeout(900);ok('حفظ أول مرة من غير سؤال',len(FILES)==1 and not await A.evaluate("!!document.getElementById('gdClash')"),FILES.keys())
    fid=list(FILES)[0] if FILES else '';await Bp.goto(B+'film.html?open='+fid);await Bp.wait_for_timeout(2200);ok('الجهاز التاني فتحه',await Bp.evaluate("CORE._page.st.get().idea")=='نسخة أ')
    await Bp.evaluate(setw,['فيلم','نسخة ب']);await Bp.evaluate(save);await Bp.wait_for_timeout(900);ok('الجهاز التاني حفظ من غير سؤال، في ملفه هو، والقديم في الأرشيف',len(DR.live())==1 and liv('نسخة ب') and DR.gone(FILES[fid]) and 'نسخة أ' in FILES[fid]['data'] and not await Bp.evaluate("!!document.getElementById('gdClash')"),DR.writes)
    await A.evaluate(setw,['فيلم','نسخة أ معدلة']);await A.evaluate(save);await A.wait_for_timeout(900)
    ok('الأول رجع يحفظ: وقف وسأل، وما كتبش فوق التاني',await A.evaluate("!!document.getElementById('gdClash')") and liv('نسخة ب') and not liv('أ معدلة'));await A.screenshot(path=TMP+'/out/clash.png')
    await A.click('#gdClash [data-c=copy]');await A.wait_for_timeout(900);ok('الاتنين فضلوا، والاسم اتغيّر',len(DR.live())==2 and liv('نسخة ب') and liv('أ معدلة') and (await A.evaluate("CORE._page.st.get().wname")).startswith('فيلم - '),await A.evaluate("CORE._page.st.get().wname"))
    await A.evaluate(save);await A.wait_for_timeout(800);ok('الحفظ اللي بعده من غير سؤال',not await A.evaluate("!!document.getElementById('gdClash')") and len(DR.live())==2 and liv('نسخة ب'))
    NET[0]=False;await A.evaluate(setw,[await A.evaluate("CORE._page.st.get().wname"),'من غير نت']);await A.evaluate(save);await A.wait_for_timeout(900)
    ok('النت قطع: الشغل على الجهاز، وعلامة «ما اتحفظش على Drive» فضلت',await A.evaluate("localStorage.getItem('hs_film').includes('من غير نت')&&!!document.querySelector('#wbDirty').textContent"));NET[0]=True
    await a.close();await b.close()
    # ---- 4 service worker keeps other apps' caches
    c,pg=await dev('allow');await go(pg,'index.html?v=tools');await pg.evaluate("async()=>{for(const n of ['arrange-v1','hakkaa-v9','hs-fonts','hisham-studio-v1'])await (await caches.open(n)).put('x',new Response('1'));(await navigator.serviceWorker.getRegistrations()).forEach(r=>r.unregister())}");await go(pg,'index.html?v=tools',6000)
    k=await pg.evaluate("caches.keys()");ok('التحديث بيمسح نسخ الاستوديو القديمة بس','arrange-v1' in k and 'hakkaa-v9' in k and 'hs-fonts' in k and 'hisham-studio-v1' not in k,k);await c.close()
    ok('مفيش أخطاء JavaScript',not errs,errs[:4]);print(sum(R),'/',len(R));await br.close()
try: asyncio.run(main())
finally: srv.kill();shutil.rmtree(TMP,1)
sys.exit(0 if R and all(R) else 1)
