# هوية العمل على Drive تجريبي: الرقم هو الأساس والاسم للعرض
# تشغيل: python3 tools/tests/identity_drive.py [مجلد نسخة تانية]
import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.dont_write_bytecode=True;sys.path.insert(0,HERE);ROOT=os.path.abspath(sys.argv[1]) if len(sys.argv)>1 else os.path.dirname(os.path.dirname(HERE))
from fake_drive import *;import subprocess,time
from playwright.async_api import async_playwright
srv=subprocess.Popen(['python3','-m','http.server','8783','-d',ROOT],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);B='http://localhost:8783/';R=[]
def ok(n,c,e=''): R.append(bool(c));print(('PASS ' if c else 'FAIL ')+n,e if not c else '')
D=[Drive()]
def raw(id,name,data,**ap): D[0].F[id]={'id':id,'trashed':False,'born':0,'name':'film - '+name+'.json','modifiedTime':D[0].tm(),'headRevisionId':'r-'+id,'size':'9','data':json.dumps(data),'appProperties':{'hs':'film','name':name,**ap}}
def J(f): return json.loads(f['data'])
SET="""async o=>{const g=CORE._page;if(o.fresh)g.st.reset();Object.assign(g.st.get(),o.set);g.st.save();CORE._wbar();await WF.capture();const P=g.st.get();return {wid:P.wid,sid:(P.shots[0]||{}).sid}}"""
SHOT=[{'desc':'رجل يفتح باب الصيدلية','dur':4}]
async def main():
  async with async_playwright() as pw:
    br=await pw.chromium.launch();errs=[]
    async def dev(w,page='film.html'):
        c=await br.new_context(service_workers='block',viewport={'width':360,'height':740})
        await c.route(lambda u:not u.startswith('http://localhost'),lambda r:D[0](r,w) if 'googleapis.com' in r.request.url and 'drive' in r.request.url else r.abort())
        await c.add_init_script("sessionStorage.setItem('hs_gd_tok',JSON.stringify({tok:'x',exp:Date.now()+36e5}))")
        p=await c.new_page();p.on('pageerror',lambda e:errs.append(str(e)));p.ans='A'
        async def dl(d): await (d.accept(p.ans) if d.type=='prompt' else d.accept())
        p.on('dialog',lambda d:asyncio.ensure_future(dl(d)));await p.goto(B+page);await p.wait_for_timeout(1700);return p
    async def save(p): await p.evaluate("document.querySelector('[data-w=save]').click()");await p.wait_for_timeout(900)
    async def opn(p,id,pick=None):
        await p.evaluate("CORE._leaving=true;localStorage.removeItem('hs_dirty_film')");await p.goto(B+'film.html?open='+id);await p.wait_for_timeout(2000)
        if pick is not None:
            seen=await p.evaluate("!!document.getElementById('wfAdopt')")
            if seen: await p.click(f'#wfAdopt [data-ad="{pick}"]');await p.wait_for_timeout(900)
            return seen
    cur="(()=>{const P=CORE._page.st.get();return {wid:P.wid,name:P.wname,script:P.script,sid:(P.shots[0]||{}).sid}})()"
    a=await dev('A')
    # 1 نفس الاسم ونفس أول لقطة
    w1=await a.evaluate(SET,{'fresh':1,'set':{'wname':'A','script':'السيناريو الأول','shots':SHOT}});await save(a)
    w2=await a.evaluate(SET,{'fresh':1,'set':{'wname':'A','script':'السيناريو التاني','shots':SHOT}});clash=await a.evaluate("!!document.getElementById('gdClash')");await save(a)
    clash=clash or await a.evaluate("!!document.getElementById('gdClash')");L=D[0].live()
    ok('عملين بنفس الاسم ونفس أول لقطة: ملفين على Drive من غير PATCH على الأول',len(L)==2 and [w[1] for w in D[0].writes]==['create','create'] and {J(f)['script'] for f in L}=={'السيناريو الأول','السيناريو التاني'} and not clash,[D[0].writes,clash])
    ok('كل ملف عليه رقم عمله',{f['appProperties'].get('wid') for f in L}=={w1['wid'],w2['wid']} and w1['wid']!=w2['wid'] and w1['sid']!=w2['sid'],[w1,w2])
    if len(L)!=2: raise SystemExit
    id1=next(f['id'] for f in L if J(f)['script']=='السيناريو الأول');id2=next(f['id'] for f in L if f['id']!=id1)
    # استرجاع على جهاز جديد وتعديل كل واحد
    b=await dev('B');out=[]
    for i,w in ((id1,w1),(id2,w2)):
        await opn(b,i);x=await b.evaluate(cur);out.append(x['wid']==w['wid'] and x['sid']==w['sid']);await b.evaluate(SET,{'set':{'script':x['script']+' معدل'}});await save(b)
    L=D[0].live();ok('الجهاز التاني فتح الاتنين مستقلين وعدّل كل واحد لوحده',all(out) and sorted(J(f)['script'] for f in L)==sorted(['السيناريو الأول معدل','السيناريو التاني معدل']),[out,[J(f)['script'] for f in L]])
    ok('الجهاز التاني: سجل ملفات منفصل لكل عمل',await b.evaluate("WF.works().then(l=>l.filter(w=>w.name==='A').length)")==2)
    await b.evaluate("document.querySelector('[data-w=open]').click()");await b.wait_for_timeout(1200);t=await b.inner_text('#wL');ok('القايمة بتفرّق الاسمين المتشابهين برقم',t.count('• رقم ')==2,t)
    # 2 تغيير الاسم = نفس العمل
    d=D[0]=Drive();await a.evaluate(SET,{'fresh':1,'set':{'wname':'قبل','script':'س'}});await save(a);await a.evaluate(SET,{'set':{'wname':'بعد'}});await save(a);L=d.live()
    ok('تغيير الاسم بيحدّث نفس الملف واسمه',len(d.F)==1 and L[0]['appProperties']['name']=='بعد' and J(L[0])['wname']=='بعد' and 'بعد' in L[0]['name'],[L])
    # 3 ملفات قبل 213
    d=D[0]=Drive();raw('old','A',{'wname':'A','script':'قديم','shots':[],'wid':'wold'},dev=await a.evaluate("localStorage.hs_devid"));await a.evaluate(SET,{'fresh':1,'set':{'wname':'A','script':'جديد'}});await save(a)
    ok('ملف قديم بنفس الاسم ورقم مختلف جواه: ما اتلمسش',J(d.F['old'])['script']=='قديم' and len(d.live())==2 and not d.log,[d.writes,d.log])
    await opn(a,'old');x=await a.evaluate(cur);await a.evaluate(SET,{'set':{'script':'قديم معدل'}});m=d.F['old']['modifiedTime'];await save(a)
    ok('القديم اتفتح برقمه، والحفظ كمّل عليه هو بس',x['wid']=='wold' and sorted(J(f)['script'] for f in d.live())==['جديد','قديم معدل'],[x,[J(f)['script'] for f in d.live()]])
    d=D[0]=Drive();raw('o1','C',{'wname':'C','script':'من غير رقم','shots':[]});await a.evaluate(SET,{'fresh':1,'set':{'wname':'C','script':'عمل تاني'}});await save(a);k=await a.evaluate(cur)
    ok('ملف قديم من غير رقم خالص: ما اتلمسش ولا اتأرشف',J(d.F['o1'])['script']=='من غير رقم' and len(d.live())==2 and not d.log,[d.writes,d.log])
    seen=await opn(a,'o1','n');x=await a.evaluate(cur);ok('فتحه: عرض مرشحين، و«مستقل» = رقم جديد',x['script']=='من غير رقم' and x['wid']!=k['wid'] and d.F['o1']['appProperties'].get('wid')==x['wid'],[seen,x,k])
    d=D[0]=Drive();await a.evaluate(SET,{'fresh':1,'set':{'wname':'E','script':'محلي'}});k=await a.evaluate(cur);raw('o2','E',{'wname':'E','script':'قديم E','shots':[]});seen=await opn(a,'o2','');x=await a.evaluate(cur);y=seen and x['script']=='محلي'
    seen=await opn(a,'o2','0');x=await a.evaluate(cur);ok('إلغاء ما بيغيّرش حاجة، واختيار المرشح بيرجّعه لرقمه',y and seen and x['script']=='قديم E' and x['wid']==k['wid'],[y,seen,x,k])
    # نسختين قدام بنفس الرقم (تغيير اسم وحفظ في الإصدارات القديمة)
    d=D[0]=Drive();raw('v1','F',{'wname':'F','script':'ف1','shots':[],'wid':'wf'});raw('v2','F نسخة',{'wname':'F نسخة','script':'ف2','shots':[],'wid':'wf'});ws=[]
    for i in ('v1','v2'):
        await opn(a,i);x=await a.evaluate(cur);ws.append(x['wid']);await a.evaluate(SET,{'set':{'script':x['script']+'+'}});await save(a)
    ok('ملفين قدام بنفس الرقم: اتفرّقوا والاتنين موجودين',len(set(ws))==2 and sorted(J(f)['script'] for f in d.live())==['ف1+','ف2+'],[ws,[J(f)['script'] for f in d.live()]])
    # 3ب نفس النسخة القديمة تتفتح أكتر من مرة من غير حفظ: رقم واحد ثابت
    d=D[0]=Drive();raw('v1','K',{'wname':'K','script':'ك1','shots':SHOT,'wid':'wk'});raw('v2','K نسخة',{'wname':'K نسخة','script':'ك2','shots':SHOT,'wid':'wk'});await opn(a,'v1');ws=[]
    for i in range(3):
        await opn(a,'v2');x=await a.evaluate(cur);ws.append(x['wid'])
        if i==0: await a.evaluate("async()=>{const P=CORE._page.st.get();await WF.capture();await WF.add(new Blob(['x'],{type:'audio/mpeg'}),{w:P.wid,cat:'aud',role:'voice',sid:P.shots[0].sid})}")
        await opn(a,'v1');y=await a.evaluate(cur)
    await opn(a,'v2');n=await a.evaluate("async()=>(await WF.files(CORE._page.st.get().wid)).length");nb=await a.evaluate("WF.works().then(l=>l.filter(w=>w.name==='K نسخة').length)");await opn(b,'v2');x=await b.evaluate(cur)
    ok('فتح النسخة القديمة 3 مرات من غير حفظ: نفس الرقم ونفس الملفات، وعلى جهاز تاني كمان',len(set(ws))==1 and ws[0]!='wk' and y['wid']=='wk' and n==1 and nb==1 and x['wid']==ws[0],[ws,y,n,nb,x])
    d=D[0]=Drive();raw('g1','M',{'wname':'M','script':'أرشيف','shots':[]},was='film');d.F['g1']['appProperties']['hs']='old';ws=[]
    for i in range(2): await opn(a,'g1');ws.append((await a.evaluate(cur))['wid']);await a.evaluate(SET,{'fresh':1,'set':{'wname':'غيره'}})
    ok('ونسخة مؤرشفة من غير رقم: رقمها ثابت وفاضلة في الأرشيف',ws[0]==ws[1] and d.F['g1']['appProperties']['hs']=='old',ws)
    d=D[0]=Drive();raw('v1','N',{'wname':'N','script':'1','shots':[],'wid':'wn'},wid='wn');raw('v2','N2',{'wname':'N2','script':'2','shots':[],'wid':'wn'});await a.evaluate(SET,{'fresh':1,'set':{'wname':'محلي','script':'محلي'}})
    await a.evaluate("sessionStorage.setItem('deny','1')");await a.add_init_script("if(sessionStorage.getItem('deny')){const f=fetch;window.fetch=(u,o)=>o&&o.method==='PATCH'?Promise.reject(new TypeError('net')):f(u,o)}")
    await opn(a,'v2');x=await a.evaluate(cur);await a.evaluate("sessionStorage.removeItem('deny');CORE._leaving=true");await a.reload();await a.wait_for_timeout(1500);ok('تسجيل الرقم فشل: النسخة ما اتفتحتش برقم مؤقت، والحالي زي ما هو',x['script']=='محلي' and not d.F['v2']['appProperties'].get('wid'),x)
    # 4 تعارض جهازين: نسخة تانية = رقم جديد وملفات الجهاز معاها
    d=D[0]=Drive();w=await a.evaluate(SET,{'fresh':1,'set':{'wname':'G','script':'أصل','shots':SHOT}});await a.evaluate("async()=>{const P=CORE._page.st.get();await WF.add(new Blob(['x'],{type:'audio/mpeg'}),{w:P.wid,cat:'aud',role:'voice',sid:P.shots[0].sid})}");await save(a);i=d.live()[0]['id'];await opn(b,i);await b.evaluate(SET,{'set':{'script':'ب'}});await save(b)
    await a.evaluate(SET,{'set':{'script':'أ'}});await save(a);c1=await a.evaluate("!!document.getElementById('gdClash')")
    if c1: await a.click('#gdClash [data-c=copy]');await a.wait_for_timeout(1200)
    x=await a.evaluate(cur);n=await a.evaluate("async w=>[(await WF.files(CORE._page.st.get().wid)).length,(await WF.files(w)).length]",w['wid']);T={J(f)['script']:f['appProperties']['wid'] for f in d.live()}
    ok('نفس العمل اتغيّر من جهازين: بيسأل، والنسخة بتاخد رقم جديد وملفاتها معاها',c1 and T=={'ب':w['wid'],'أ':x['wid']} and x['wid']!=w['wid'] and n==[1,0],[c1,T,x,n])
    await save(a);ok('الحفظ بعدها من غير سؤال وفي ملفها',not await a.evaluate("!!document.getElementById('gdClash')") and len(d.live())==2)
    # 5 نفس اللحظة
    d=D[0]=Drive();w=await a.evaluate(SET,{'fresh':1,'set':{'wname':'H','script':'أصل'}});await save(a);await opn(b,d.live()[0]['id']);gate=asyncio.Event();n=[0]
    async def hk(q,m,u):
        if '/upload/' in u:
            n[0]+=1
            if n[0]>=2: gate.set()
            await gate.wait()
    d.hook=hk
    for p,t in ((a,'أ'),(b,'ب')): await p.evaluate(SET,{'set':{'script':t}})
    await asyncio.gather(save(a),save(b));await a.wait_for_timeout(1500);d.hook=None;S=[await p.evaluate(cur) for p in (a,b)];L=d.live()
    ok('حفظ في نفس اللحظة: الاتنين موجودين بأرقام مختلفة ومطابقة للصفحات',{J(f)['script']:f['appProperties']['wid'] for f in L}=={x['script']:x['wid'] for x in S} and S[0]['wid']!=S[1]['wid'],[S,[f['appProperties'] for f in L]])
    g=[f for f in L if f['appProperties'].get('w0')]
    if g: await opn(b,g[0]['id']);x=await b.evaluate(cur);ok('العمل المتفرّق بيتفتح برقمه الجديد',x['wid']==g[0]['appProperties']['wid'],x)
    # 5ب المساحة مليانة وقت فصل النسخة: ما نغيّرش الرقم قبل ما الملفات تتنقل
    FULL="()=>{window._cu=IDBCursor.prototype.update;IDBCursor.prototype.update=function(){throw new DOMException('q','QuotaExceededError')}}";FREE="()=>{IDBCursor.prototype.update=_cu}"
    FL="async w=>[CORE._page.st.get().wid,(await WF.files(w)).length,(await WF.works()).filter(x=>x.id===w).length,document.getElementById('coreToast').textContent,!!localStorage.getItem('hs_dirty_film')]"
    AUD="async()=>{const P=CORE._page.st.get();await WF.capture();await WF.add(new Blob(['x'],{type:'audio/mpeg'}),{w:P.wid,cat:'aud',role:'voice',sid:P.shots[0].sid})}"
    d=D[0]=Drive();w=await a.evaluate(SET,{'fresh':1,'set':{'wname':'Q','script':'أصل','shots':SHOT}});await a.evaluate(AUD);await save(a);await opn(b,d.live()[0]['id']);await b.evaluate(SET,{'set':{'script':'ب'}});await save(b)
    await a.evaluate(SET,{'set':{'script':'أ'}});await a.evaluate(FULL);nw=len(d.writes);await save(a);await a.click('#gdClash [data-c=copy]');await a.wait_for_timeout(1200);x=await a.evaluate(FL,w['wid'])
    ok('نقل الملفات فشل: الرقم القديم وملفاته زي ما هم، ومفيش حاجة اترفعت، ومفيش «اتحفظ»',x[:3]==[w['wid'],1,1] and len(d.writes)==nw and 'المساحة' in x[3] and '✓' not in x[3] and x[4],[x,d.writes])
    await a.evaluate(FREE);await save(a);await a.click('#gdClash [data-c=copy]');await a.wait_for_timeout(1200);x=await a.evaluate(cur);n=await a.evaluate("async w=>[(await WF.files(CORE._page.st.get().wid)).length,(await WF.files(w)).length]",w['wid'])
    ok('ولما المساحة رجعت: حفظ تاني كمّل الفصل بملفاته',x['wid']!=w['wid'] and n==[1,0] and {J(f)['script']:f['appProperties']['wid'] for f in d.live()}=={'ب':w['wid'],'أ':x['wid']},[x,n])
    await a.reload();await a.wait_for_timeout(1500);y=await a.evaluate(cur);ok('وبعد إعادة الفتح نفس الرقم',y['wid']==x['wid'],[x,y])
    # 5ج النقل نجح وبعده حصل فشل: الملفات والرقم لازم يفضلوا مع بعض بعد إعادة الفتح، من غير فقد ولا تكرار
    ALL="async()=>{await WF.capture();const P=CORE._page.st.get(),F=await WF.allFiles(),W=await WF.works();const m=F.filter(f=>[P.wid,...W.filter(w=>/^Z/.test(w.name)).map(w=>w.id)].includes(f.w));return {wid:P.wid,mine:F.filter(f=>f.w===P.wid).length,all:m.length,blob:!!(await WF.blob((F.find(f=>f.w===P.wid)||{}).id||'x')),works:W.filter(w=>/^Z/.test(w.name)).length,pend:W.filter(w=>w.pend).length,script:P.script}}"
    CASES={
     'قراءة التحقق بعد النقل فشلت':("()=>{const u=IDBCursor.prototype.update,g=IDBIndex.prototype.getAll;let on=0;IDBCursor.prototype.update=function(v){on=1;return u.call(this,v)};IDBIndex.prototype.getAll=function(...x){if(on)throw new DOMException('r','UnknownError');return g.apply(this,x)}}",'new'),
     'العدّ جوه المعاملة فشل':("()=>{const u=IDBCursor.prototype.update,g=IDBIndex.prototype.count;let on=0;IDBCursor.prototype.update=function(v){on=1;return u.call(this,v)};IDBIndex.prototype.count=function(...x){if(on)throw new DOMException('r','UnknownError');return g.apply(this,x)}}",'old'),
     'تثبيت الرقم فشل والرجوع كمان فشل':("()=>{const u=IDBCursor.prototype.update;let n=0;IDBCursor.prototype.update=function(v){if(++n>2)throw new DOMException('q','QuotaExceededError');return u.call(this,v)};const p=CORE.persist;CORE.persist=(k,r)=>{const o=JSON.parse(r);if(n&&o.wid!==W0)return;return p.call(CORE,k,r)}}",'old'),
     'التطبيق اتقفل بعد النقل وقبل تثبيت الرقم':("()=>{const m=WF.move;WF.move=async(...x)=>{await m(...x);window._dead=1;return new Promise(()=>{})}}",'old')}
    for nm,(js,want) in CASES.items():
        d=D[0]=Drive();await a.evaluate("async()=>{for(const w of await WF.works())if(/^Z/.test(w.name))await WF.delWork(w.id)}")
        w=await a.evaluate(SET,{'fresh':1,'set':{'wname':'Z','script':'أصل','shots':SHOT}});await a.evaluate(AUD);await a.evaluate(AUD.replace("'x'","'y'"));await save(a);await opn(b,d.live()[0]['id']);await b.evaluate(SET,{'set':{'script':'ب'}});await save(b)
        await a.evaluate(SET,{'set':{'script':'أ'}});await a.evaluate("w=>{window.W0=w}",w['wid']);await a.evaluate(js);await save(a);await a.click('#gdClash [data-c=copy]');await a.wait_for_timeout(1500)
        await a.evaluate("CORE._leaving=true");await a.reload();await a.wait_for_timeout(2500);x=await a.evaluate(ALL)
        ok(nm+': بعد إعادة الفتح كل الملفات مع الرقم الصح',(x['wid']!=w['wid'])==(want=='new') and x['mine']==2 and x['all']==2 and x['blob'] and x['works']==1 and not x['pend'] and x['script']=='أ',[w['wid'],x])
        await save(a)
        if await a.evaluate("!!document.getElementById('gdClash')"): await a.click('#gdClash [data-c=copy]');await a.wait_for_timeout(1500)
        x=await a.evaluate(ALL);V={J(f)['script']:f['appProperties']['wid'] for f in d.live()};ok(nm+': والحفظ بعدها بيكمّل صح',V.get('أ')==x['wid'] and V.get('ب')==w['wid'] and x['wid']!=w['wid'] and x['mine']==2 and x['all']==2,[x,V])
    for both in (0,1):
        d=D[0]=Drive();w=await a.evaluate(SET,{'fresh':1,'set':{'wname':'R','script':'أصل','shots':SHOT}});await a.evaluate(AUD);await save(a);await opn(b,d.live()[0]['id']);gate=asyncio.Event();n=[0]
        if both: await b.evaluate(AUD)
        d.hook=hk
        for p,t in ((a,'أ'),(b,'ب')): await p.evaluate(SET,{'set':{'script':t}});await p.evaluate(FULL)
        await asyncio.gather(save(a),save(b));await a.wait_for_timeout(1500);d.hook=None;x=await a.evaluate(FL,w['wid']);L=d.live();nm='الجهازين' if both else 'جهاز واحد'
        ok('فشل النقل في حفظ نفس اللحظة ('+nm+'): الشغلين على Drive، والرقم القديم بملفاته، والرسالة بتقول',sorted(J(f)['script'] for f in L)==['أ','ب'] and x[:3]==[w['wid'],1,1] and 'المساحة' in x[3],[x,[(J(f)['script'],f['appProperties']) for f in L]])
        for p in (a,b): await p.evaluate(FREE)
        await a.evaluate(SET,{'set':{'script':'أ2'}});await save(a);c1=await a.evaluate("!!document.getElementById('gdClash')")
        if c1: await a.click('#gdClash [data-c=copy]');await a.wait_for_timeout(1200)
        x=await a.evaluate(cur);n=await a.evaluate("async()=>(await WF.files(CORE._page.st.get().wid)).length");V={J(f)['script']:f['appProperties']['wid'] for f in d.live()}
        ok('والاستكمال ('+nm+'): كل شغل برقم لوحده وملفاته معاه',c1==bool(both) and (x['wid']!=w['wid'])==bool(both) and n==1 and V.get('أ2')==x['wid'] and V.get('ب') not in (None,x['wid']),[c1,x,n,V])
    # 6 تكرار عمل من إبداع
    d=D[0]=Drive();w=await a.evaluate(SET,{'fresh':1,'set':{'wname':'A','ebda':'## 1) السيناريو\nمشهد 1 صيدلية ليل\nسيناريو قديم من خطة إبداع طويل كفاية','cont':'data:image/jpeg;base64,AA','script':'','shots':SHOT,'genre':'horror'}});await save(a);a.ans='A'
    await a.evaluate("()=>{const d=document.getElementById('wMore');if(d)d.open=true}");await a.click('#wbar [data-w="tools"]');await a.click('[data-x="dup"]');await a.wait_for_timeout(1500);P=await a.evaluate("CORE._page.st.get()");await save(a)
    r=await a.evaluate("()=>{let t='';try{t=PR.shots(0)}catch(e){t='ERR '+e.message}return [t,CORE._page.st.get().script]}")
    ok('تكرار عمل إبداع بنفس الاسم: فاضي، والتقسيم ما بيرجّعش سيناريو قديم',not [k for k in ('ebda','cont','script','shots') if P.get(k)] and P['genre']=='horror' and r==['',''],[r,P.get('ebda')])
    ok('والمكرر اتحفظ في ملف لوحده',len(d.live())==2 and [x[1] for x in d.writes]==['create','create'],d.writes)
    # 7 خطط إبداع
    d=D[0]=Drive();e=await dev('A','ebda3.html')
    for t in ('خطة 1','خطة 2'):
        await e.evaluate("()=>{document.getElementById('clr').click()}");await e.fill('#wname','خطة');await e.fill('#idea',t);await e.evaluate("document.getElementById('dSave').click()");await e.wait_for_timeout(900)
    ok('خطتين إبداع بنفس الاسم: ملفين',sorted(J(f)['idea'] for f in d.live())==['خطة 1','خطة 2'],[J(f).get('idea') for f in d.live()])
    ok('مفيش أخطاء JavaScript',not errs,errs[:3]);await br.close()
try: asyncio.run(main())
finally: srv.kill()
print(sum(R),'/',len(R));sys.exit(0 if R and all(R) else 1)
