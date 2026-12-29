# اكتمال النسخة الاحتياطية وصحتها: الأصوات، والوسائط المتبدّلة، والبصمات، والترقيم، ونسخة الطوارئ، وعلامة الحفظ. محتاج ffmpeg
# تشغيل: python3 tools/tests/backup.py [مجلد نسخة تانية]
import os,sys,json,re
HERE=os.path.dirname(os.path.abspath(__file__));src=open(HERE+'/restore.py').read().replace('8782','8786')
__file__=HERE+'/restore.py';exec(src[:src.index('async def main')])
# Drive تجريبي جوه الصفحة: ملفاته بتفضل بعد التحديث، وبيرجّع القوايم صفحات
FD="""(()=>{const F=window.fetch,op=()=>new Promise(r=>{const q=indexedDB.open('fakedrive',1);q.onupgradeneeded=()=>q.result.createObjectStore('r');q.onsuccess=()=>r(q.result)}),tx=async(m,fn)=>{const d=await op();return new Promise(r=>{const t=d.transaction('r',m),q=fn(t.objectStore('r'));t.oncomplete=()=>{d.close();r(q.result)}})},J=x=>new Response(JSON.stringify(x)),PG=+localStorage.getItem('fake_pg')||1000;
 window.FDB={all:()=>tx('readonly',s=>s.getAll()),get:i=>tx('readonly',s=>s.get(i)),put:o=>tx('readwrite',s=>s.put(o,o.id))};window.UPS=[];let N=Date.now();const pub=o=>({id:o.id,name:o.name,size:String(o.blob.size),modifiedTime:o.t,headRevisionId:o.rev,trashed:false,appProperties:o.p});
 window.fetch=async(u,o)=>{u=String(u);if(!u.includes('googleapis'))return F(u,o);const m=(o&&o.method)||'GET';if(window.FHOOK)await window.FHOOK(m,u);
  if(u.includes('/put/')){const x=JSON.parse(decodeURIComponent(u.split('/put/')[1]));const f={id:x.id,name:x.name,p:x.p,blob:o.body,t:new Date(N++).toISOString(),rev:'r'+N++};await FDB.put(f);UPS.push(x.name);return J(pub(f))}
  if(u.includes('uploadType=resumable')){const b=JSON.parse(o.body);return new Response('{}',{headers:{Location:'https://www.googleapis.com/put/'+encodeURIComponent(JSON.stringify({id:'d'+N++,name:b.name,p:b.appProperties}))}})}
  if(u.includes('/upload/')){const ps=o.body.split('\\r\\n\\r\\n'),meta=JSON.parse(ps[1].split('\\r\\n--')[0]),g=/files\\/([^?]+)\\?/.exec(u),old=g&&await FDB.get(g[1]);const f={id:old?old.id:'d'+N++,name:meta.name,p:Object.assign({},old&&old.p,meta.appProperties),blob:new Blob([ps[2].slice(0,ps[2].lastIndexOf('\\r\\n--'))]),t:new Date(N++).toISOString(),rev:'r'+N++};await FDB.put(f);return J(pub(f))}
  const g=/files\\/([^?]+)/.exec(u);if(g&&g[1]==='fold')return J({id:'fold',trashed:false});if(g&&u.includes('alt=media'))return new Response((await FDB.get(g[1])).blob);if(g){const f=await FDB.get(g[1]);if(m==='PATCH'){const b=JSON.parse(o.body);if(b.name)f.name=b.name;Object.assign(f.p,b.appProperties);await FDB.put(f)}return J(pub(f))}
  const q=new URL(u).searchParams,s=q.get('q')||'';if(s.includes('folder'))return J({files:[{id:'fold'}]});const kv=/key='(\\w+)' and value='([^']*)'/.exec(s),L=(await FDB.all()).filter(f=>f.p&&f.p[kv[1]]===kv[2]).sort((a,b)=>b.t.localeCompare(a.t)),a=+q.get('pageToken')||0,n=Math.min(PG,+q.get('pageSize')||100);return J(Object.assign({files:L.slice(a,a+n).map(pub)},L.length>a+n?{nextPageToken:String(a+n)}:{}))};
 try{sessionStorage.setItem('hs_gd_tok',JSON.stringify({tok:'x',exp:Date.now()+36e5}))}catch(e){}})()"""
H="""async()=>{const X=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',await b.arrayBuffer()))].slice(0,8).join('.'),o={};for(const k of await CORE.idb.keys()){if(!/^(voice:|vrec:|mref:|hs_media_)/.test(k))continue;const r=await CORE.idb.get(k);o[k]=(r.name||'')+'|'+(r.type||'')+'|'+await X(r.blob)}
 try{const d=await new Promise((r,j)=>{const q=indexedDB.open('hs_cs_imgs');q.onupgradeneeded=()=>q.transaction.abort();q.onerror=()=>j();q.onsuccess=()=>r(q.result)});await new Promise(r=>{const g=d.transaction('i').objectStore('i').get('c1');g.onsuccess=async()=>{if(g.result)o.cs=await X(g.result);r()}});d.close()}catch(e){}return o}"""
SEED="""async()=>{const g=(n,t,m)=>fetch('/md/'+n).then(r=>r.arrayBuffer()).then(b=>new File([b,m||''],t,{type:t.endsWith('mp3')?'audio/mpeg':t.endsWith('png')?'image/png':t.endsWith('wav')?'audio/wav':'video/webm'}));await CORE.libReady();
 CORE.lib.chars=[{id:'doctor',name:'دكتور إتش',hasAudio:true},{id:'wafaa',name:'مدام وفاء',hasAudio:true}];CORE.libSave();const S=(k,f)=>CORE.idb.set(k,{blob:f,name:f.name,type:f.type});await S('voice:doctor',await g('v.mp3','doctor.mp3','د'));await S('voice:wafaa',await g('s.mp3','wafaa.mp3','و'));await S('vrec:1',await g('v.mp3','vrec.mp3','ت'));await S('mref:1',await g('a.webm','mref.webm'));
 await S('voice:big',await g('m.wav','big.wav','ك'));await S('hs_media_logo',await g('i.png','logo.png','1'));await S('hs_media_m1',await g('a.webm','clip.webm','1'));localStorage.setItem('hs_montage',JSON.stringify({media:[{id:'m1',name:'clip.webm'}],logo:{name:'logo.png'}}));
 const d=await new Promise(r=>{const q=indexedDB.open('hs_cs_imgs',1);q.onupgradeneeded=()=>q.result.createObjectStore('i');q.onsuccess=()=>r(q.result)});await new Promise(async r=>{const f=await g('i.png','x.png','س');const t=d.transaction('i','readwrite');t.objectStore('i').put(new Blob([f],{type:'image/png'}),'c1');t.oncomplete=r});d.close()}"""
async def main():
  async with async_playwright() as pw:
    br=await pw.chromium.launch();errs=[]
    async def dev(u='library.html',pg=0):
        c=await br.new_context(service_workers='block',viewport={'width':360,'height':740});await c.route(lambda u:not u.startswith('http://localhost'),lambda r:r.abort())
        await c.add_init_script((f"localStorage.setItem('fake_pg','{pg}');" if pg else '')+FD);p=await c.new_page();p.dl=[];p.yes=True;p.on('pageerror',lambda e:errs.append(str(e)));p.on('dialog',lambda d:(p.dl.append(d.message),asyncio.ensure_future(d.accept() if p.yes or not d.message else d.dismiss())));await go(p,u);return c,p
    async def go(p,u='library.html',w=1100):
        if p.url!='about:blank': await p.evaluate("()=>{CORE._leaving=true;localStorage.removeItem('hs_lib_dirty')}")
        await p.goto(B+u);await p.wait_for_timeout(w)
    async def ev(p,js,a=None):
        try: return await (p.evaluate(js,a) if a is not None else p.evaluate(js))
        except Exception as e: return 'EXC '+str(e)[:200]
    LASTB="FDB.all().then(l=>l.filter(f=>f.p&&f.p.hsb).sort((a,b)=>b.t.localeCompare(a.t))[0].id)"
    RD="id=>CORE.backupFromDrive(id,true).then(r=>r,e=>'ERR '+e.message)"
    WIPE="""async()=>{for(const k of await CORE.idb.keys())if(/^(voice:|vrec:|mref:|hs_media_)/.test(k))await CORE.idb.del(k);const d=await new Promise(r=>{const q=indexedDB.open('hs_cs_imgs',1);q.onsuccess=()=>r(q.result)});await new Promise(r=>{const t=d.transaction('i','readwrite');t.objectStore('i').clear();t.oncomplete=r});d.close()}"""
    # 1 every kind of asset: file backup, then Drive backup
    c,p=await dev();await p.evaluate(SEED);h0=await p.evaluate(H);body=await p.evaluate("CORE.backupCollect().then(d=>JSON.stringify(d))");left=await ev(p,"CORE.backupCollect().then(d=>CORE.backupLeft(d).join())")
    await p.evaluate(WIPE);r=await ev(p,"t=>CORE.backupApply(JSON.parse(t)).then(r=>r,e=>'ERR '+e.message)",body);await go(p);h1=await p.evaluate(H);small=[k for k in h0 if k not in('voice:big','hs_media_logo','hs_media_m1')]
    ok('نسخة ملف: صوت دكتور إتش ومدام وفاء وتسجيل اللقطة ومرجع المخرج وصور المحتوى رجعوا بالبايت',all(h1.get(k)==h0[k] for k in small),{k:(h0[k],h1.get(k)) for k in small if h1.get(k)!=h0[k]});ok('وبتقول بالظبط إيه اللي مش جواها (المونتاج والملف الكبير)','مونتاج' in str(left) and 'كبير' in str(left),left)
    await c.close();c,p=await dev();await p.evaluate(SEED);h0=await p.evaluate(H);await p.evaluate("CORE.backupToDrive(true)");b1=await p.evaluate(LASTB);await p.evaluate(WIPE);r=await ev(p,RD,b1);await go(p);h1=await p.evaluate(H);ok('نسخة Drive: كل الأنواع رجعت بالبايت، بالشعار والفيديو وعينة صوت 10 ميجا',h1==h0,{k:(h0[k],h1.get(k)) for k in h0 if h1.get(k)!=h0[k]})
    # 2 logo replaced under the same id
    n0=await p.evaluate("UPS.length=0,CORE.backupToDrive(true).then(()=>UPS.length)");ok('نسخة تانية من غير تغيير: ما رفعتش الوسائط تاني',n0==1,n0)
    await p.evaluate("async()=>{const b=await fetch('/md/i.png').then(r=>r.arrayBuffer());await CORE.idb.set('hs_media_logo',{blob:new File([b,'2'],'logo.png',{type:'image/png'}),name:'logo.png',type:'image/png'})}");h2=await p.evaluate(H);await p.wait_for_timeout(50);await p.evaluate("CORE.backupToDrive(true)");b2=await p.evaluate(LASTB)
    # 3 local copy is the wrong one, same id and same size
    r=await ev(p,RD,b1);await go(p);h=await p.evaluate(H);ok('الموجود على الجهاز شعار تاني بنفس الرقم ونفس الحجم: نزّل الصح',h['hs_media_logo']==h0['hs_media_logo'],[r,h['hs_media_logo'],h0['hs_media_logo']])
    await ev(p,"CORE.preUndo()");await go(p);h=await p.evaluate(H);ok('والتراجع رجّع الشعار اللي كان موجود',h['hs_media_logo']==h2['hs_media_logo'],h['hs_media_logo'])
    await p.evaluate(WIPE);r=await ev(p,RD,b2);await go(p);h=await p.evaluate(H);ok('شعار اتبدّل بنفس الرقم والحجم: النسخة الجديدة فيها الجديد مش القديم',h.get('hs_media_logo')==h2['hs_media_logo'],[r,h.get('hs_media_logo')])
    await p.evaluate("CORE.idb.del('hs_media_m1')");await p.evaluate("CORE.backupToDrive(true)");m=await ev(p,"(CORE._bkLeft||[]).join()");ok('ملف مونتاج ضايع من الجهاز: بيتقال في النسخة','clip.webm' in str(m),m);await c.close()
    # 6 schema
    c,p=await dev();chk="t=>CORE.backupStage(JSON.parse(t)).then(z=>({err:z.err,bad:z.bad,skip:[...z.skip],old:!!z.old}))"
    async def t(f):
        d=json.loads(body)
        try: f(d)
        except Exception as e: return {'err':'','bad':[],'x':'الجزء ده مش موجود في النسخة أصلًا'}
        return await ev(p,chk,json.dumps(d))
    z=await t(lambda d:d.pop('sums'));ok('إصدار 4 من غير بصمات: مرفوض',bool(z['err']),z)
    z=await t(lambda d:d['ext'][0].pop('h'));ok('إصدار 4 وملف واحد من غير بصمة: مرفوض',bool(z['err']),z)
    def arr(d): d['keys']['hs_film']='[1,2]';d['v']=3;d.pop('sums');d.pop('sha',0)
    z=await t(arr);ok('قايمة مكان مشروع: ما تدخلش','الأفلام' in z['bad'],z)
    def gate(d): d['v']=3;d.pop('sums');d.pop('sha',0);d['keys'].update({'hs_gate':'1','hs_restored':'x','hs_gdseen':'{}','hs_gemini_key':'AIza','other_app':'1'})
    d=json.loads(body);gate(d);r=await ev(p,"t=>CORE.backupApply(JSON.parse(t)).then(r=>'OK',e=>'ERR '+e.message)",json.dumps(d));g=await p.evaluate("['hs_gate','hs_gdseen','hs_gemini_key','other_app'].map(k=>localStorage.getItem(k))");ok('مفاتيح القفل والتشغيل والسرية ومفاتيح تطبيقات تانية ما بتترجعش',r=='OK' and g==['0',None,None,None],[r,g]);await go(p)
    z=await t(lambda d:(d.update(v=3),d.pop('sums')));ok('نسخة إصدار 3: ليها طريق لوحدها بتحذير',z.get('old') is True and not z['err'],z)
    def evil(d): d['v']=3;d.pop('sums');d['ext'].append({'n':'hs_db','s':'kv','k':'hs_film','v':{'ts':9e15,'raw':'{}'}})
    z=await t(evil);ok('ملف مدسوس يكتب على مشروع من ورا الفحص: مرفوض',any('مش معروفة' in x for x in z['bad']),z)
    await p.evaluate("()=>localStorage.setItem('hs_gemini_key','SECRET')");s=await p.evaluate("CORE.backupCollect().then(d=>JSON.stringify(d))");ok('مفتاح Gemini مش بيدخل النسخة','SECRET' not in s);await c.close()
    # 4 journal alone
    c,p=await dev('film.html');J="([t,ls])=>{CORE._leaving=true;const k='hs_film';if(ls)localStorage.setItem(k,ls);else localStorage.removeItem(k);localStorage.removeItem('hs_ts~'+k);localStorage.setItem('hs_jr~'+k,JSON.stringify({ts:Date.now()+5000,t}));return CORE.idb.del(k)}"
    await p.evaluate("()=>{window.HSG&&(HSG.frozen=0)}");await p.evaluate(J,[json.dumps({'idea':'أول مشروع','shots':[{'dur':3,'desc':'لقطة','img':''}]},ensure_ascii=False),None]);await p.goto(B+'film.html');await p.wait_for_timeout(1500);x=await p.evaluate("CORE._page.st.get().idea");ok('مشروع لأول مرة وما لحقش غير نسخة الطوارئ: رجع',x=='أول مشروع',x)
    await p.evaluate(J,[json.dumps({'idea':'نص جديد','shots':[{'dur':3,'desc':'لقطة','img':'~img:zzz'}]},ensure_ascii=False),None]);await p.goto(B+'film.html');await p.wait_for_timeout(1500);x=await p.evaluate("[CORE._page.st.get().idea,(CORE._page.st.get().shots||[]).length,(document.getElementById('coreToast')||{}).textContent]");ok('صورة ضاعت: النص رجع، وقال إن فيه صورة ناقصة',x[0]=='نص جديد' and x[1]==1 and 'صورة ما لحقتش' in str(x[2]),x);await c.close()
    # 5 edit during upload
    c,p=await dev('film.html');await p.evaluate("()=>{const P=CORE._page.st.get();P.wname='عمل';P.idea='قبل';CORE._page.st.save();window.FHOOK=(m,u)=>u.includes('/upload/')?new Promise(r=>window._go=r):0;document.querySelector('[data-w=save]').click()}");await p.wait_for_function("!!window._go",timeout=5000);await p.evaluate("()=>{CORE._page.st.get().idea='أثناء الرفع';CORE._page.st.save();window._go()}");await p.wait_for_timeout(1200)
    x=await p.evaluate("[!!localStorage.getItem('hs_dirty_film'),document.getElementById('wbDirty').textContent,document.getElementById('coreToast').textContent]");ok('تعديل أثناء الرفع: علامة «ما اتحفظتش» فضلت، وقال',x[0] and 'ما اتحفظتش' in x[1],x)
    await p.evaluate("()=>{window.FHOOK=null;document.querySelector('[data-w=save]').click()}");await p.wait_for_timeout(1200);x=await p.evaluate("[!!localStorage.getItem('hs_dirty_film'),FDB.all().then(l=>0)]");y=await p.evaluate("FDB.all().then(l=>Promise.all(l.filter(f=>f.p.hs==='film').map(f=>f.blob.text()))).then(t=>t.map(x=>JSON.parse(x).idea))");ok('والحفظ بعدها رفع الجديد وشال العلامة',not x[0] and y==['أثناء الرفع'],[x,y]);await c.close()
    # 8 paging
    c,p=await dev('film.html',50);await p.evaluate("async()=>{for(let i=0;i<230;i++)await FDB.put({id:'w'+i,name:'n'+i,p:{hs:'film',name:'عمل '+i},blob:new Blob(['{}']),t:new Date(1e12+i*1000).toISOString(),rev:'r'+i})}");n=await p.evaluate("CORE.gdList('film').then(l=>l.length)");ok('230 عمل على Drive: القايمة كلها ظهرت',n==230,n);await c.close()
    # 7 nothing is trashed: the superseded copy is still listed and opens
    c,p=await dev('film.html');J2="async d=>FDB.put({id:'z1',name:'film - ع.json',p:{hs:'film',name:'ع',dev:'other'},blob:new Blob([JSON.stringify({wname:'ع',idea:'شغل الجهاز التاني',shots:[]})]),t:new Date().toISOString(),rev:'r1'})";await p.evaluate(J2,1);await p.evaluate("CORE.gdLoad('z1').then(d=>{CORE._page.st.set(d);CORE._page.st.get().idea='شغلي';CORE._page.st.save();CORE._wbar();document.querySelector('[data-w=save]').click()})");await p.wait_for_timeout(1500);await p.click('[data-w=open]');await p.wait_for_selector('#wOpen',timeout=5000);t=await p.evaluate("document.getElementById('wOpen').textContent");await p.screenshot(path=os.environ.get('SHOT',TMP+'/o.png'));await p.click('#wOpen [data-o=z1]');await p.wait_for_timeout(1200);x=await p.evaluate("[CORE._page.st.get().idea,FDB.get('z1').then(f=>0)]");f=await p.evaluate("FDB.get('z1').then(f=>f.p)");ok('النسخة الأقدم من جهاز تاني: ما راحتش السلة، ظاهرة «نسخة أقدم»، وبتتفتح','نسخة أقدم' in t and x[0]=='شغل الجهاز التاني' and f.get('hs')=='old',[t[:200],x,f]);await c.close()
    ok('مفيش أخطاء JavaScript',not errs,errs[:3]);print(sum(R),'/',len(R));await br.close()
try: asyncio.run(main())
finally: srv.kill();shutil.rmtree(TMP,1)
sys.exit(0 if R and all(R) else 1)
