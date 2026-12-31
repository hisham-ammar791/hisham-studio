# حفظ متزامن من جهازين وتلاتة على Drive تجريبي
# تشغيل: python3 tools/tests/drive_race.py [مجلد نسخة تانية]
import os,sys,tempfile,shutil
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE);ROOT=os.path.abspath(sys.argv[1]) if len(sys.argv)>1 else os.path.dirname(os.path.dirname(HERE))
TMP=tempfile.mkdtemp();os.makedirs(TMP+'/out')
from fake_drive import *;import subprocess,time
from playwright.async_api import async_playwright
srv=subprocess.Popen(['python3','-m','http.server','8781','-d',sys.argv[1] if len(sys.argv)>1 else ROOT],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);B='http://localhost:8781/';R=[]
def ok(n,c,e=''): R.append(bool(c));print(('PASS ' if c else 'FAIL ')+n,e if not c else '')
D=[Drive()]
async def main():
  async with async_playwright() as pw:
    br=await pw.chromium.launch();errs=[]
    async def dev(w,page='film.html',ctx=None):
        c=ctx or await br.new_context(service_workers='block',viewport={'width':360,'height':740})
        if not ctx:
            await c.route(lambda u:not u.startswith('http://localhost'),lambda r:D[0](r,w) if 'googleapis.com' in r.request.url and 'drive' in r.request.url else r.abort())
            await c.add_init_script("sessionStorage.setItem('hs_gd_tok',JSON.stringify({tok:'x',exp:Date.now()+36e5}))")
        p=await c.new_page();p.dl=[];p.on('pageerror',lambda e:errs.append(str(e)));p.on('dialog',lambda d:(p.dl.append(d.message),asyncio.ensure_future(d.accept())));await p.goto(B+page);await p.wait_for_timeout(900);return p
    SV="([n,t])=>{const o={};return CORE.gdSave('film',n,{wname:n,idea:t},o).then(r=>[r,o.name||CORE.gdName],e=>['ERR',e.message])}"
    OP="async n=>{const x=(await CORE.gdList('film')).find(x=>x.appProperties.name===n);return CORE.gdLoad(x.id)}"
    a=await dev('A');b=await dev('B');c3=await dev('C');P3=[a,b,c3]
    # 1 forced: both checked the list, then both upload together
    d=D[0]=Drive();await a.evaluate(SV,['ع','أصل']);await b.evaluate(OP,'ع');gate=asyncio.Event();n=[0]
    async def hk(w,m,u):
        if '/upload/' in u:
            n[0]+=1
            if n[0]>=2: gate.set()
            await gate.wait()
    d.hook=hk;r=await asyncio.gather(a.evaluate(SV,['ع','شغل أ']),b.evaluate(SV,['ع','شغل ب']));d.hook=None
    t=[json.loads(f['data'])['idea'] for f in d.live()];ok('الجهازين رفعوا في نفس اللحظة بالظبط: الاتنين موجودين','شغل أ' in t and 'شغل ب' in t and len({f['appProperties']['name'] for f in d.live()})==len(d.live()),[r,t])
    ok('مفيش جهاز كتب في ملف جهاز تاني',all(w[1]=='create' or w[0]==own for w in d.writes for own in [next(x[0] for x in d.writes if x[1]=='create' and x[2]==w[2])]),d.writes)
    # 2 upload lands between the other device's check and its move to trash
    d=D[0]=Drive();await a.evaluate(SV,['ع','أصل']);await b.evaluate(OP,'ع');st=[0]
    hold=asyncio.Event();landed=asyncio.Event()
    async def hk2(w,m,u):
        if w=='A' and '/upload/' in u: st.append('A waits');await hold.wait()
        if w=='B' and m=='PATCH' and '/upload/' not in u and not st[0]:
            st[0]=1;k=len(d.writes);hold.set()
            for _ in range(200):
                if len(d.writes)>k: break
                await asyncio.sleep(.01)
            st.append('landed' if len(d.writes)>k else 'no')
    d.hook=hk2;ta=asyncio.ensure_future(a.evaluate(SV,['ع','أ اتأخر']));await asyncio.sleep(.4);r=[await asyncio.wait_for(b.evaluate(SV,['ع','ب']),15),await asyncio.wait_for(ta,15)];d.hook=None;t=[json.loads(f['data'])['idea'] for f in d.live()]
    ok('حفظ وصل بين الفحص والنقل للأرشيف: رجع ومفيش ضياع','أ اتأخر' in t and 'ب' in t,[r,st,t])
    # 2b the connection drops right after the move to trash, and the other device had just saved
    d=D[0]=Drive();await a.evaluate(SV,['ع','أصل']);await b.evaluate(OP,'ع');hold=asyncio.Event();st=[0]
    async def hk3(w,m,u):
        if w=='A' and '/upload/' in u: await hold.wait()
        if w=='B' and m=='PATCH' and '/upload/' not in u and not st[0]:
            st[0]=1;k=len(d.writes);hold.set()
            for _ in range(200):
                if len(d.writes)>k: break
                await asyncio.sleep(.01)
            await b.evaluate("()=>{window._f=window._f||fetch;window.fetch=()=>Promise.reject(new TypeError('net'))}")
    d.hook=hk3;await a.evaluate("()=>{window._f=fetch;window.fetch=async(u,o)=>{const r=await _f(u,o);if(String(u).includes('/upload/'))setTimeout(()=>{window.fetch=()=>Promise.reject(new TypeError('net'))},0);return r}}")
    ta=asyncio.ensure_future(a.evaluate(SV,['ع','أ وصل']));await asyncio.sleep(.4);await asyncio.wait_for(b.evaluate(SV,['ع','ب']),20);await asyncio.wait_for(ta,20);d.hook=None;tr=[json.loads(f['data'])['idea'] for f in d.F.values() if d.gone(f)]
    for q in (a,b): await q.evaluate("()=>{window.fetch=_f}")
    await b.evaluate("CORE.gdList('film').then(()=>1)");t=[json.loads(f['data'])['idea'] for f in d.live()];ok('النت قطع بعد النقل للأرشيف وقبل التأكد: أول ما رجع، شغل الجهاز التاني رجع من الأرشيف','أ وصل' in t and 'ب' in t and 'أ وصل' in tr,[tr,t])
    # 3 random stress, with list lag
    lost=0;rounds=40;splits=0
    for k in range(rounds):
        d=D[0]=Drive();d.lat=lambda u,m:random.random()*.05;await a.evaluate(SV,['ع','أصل']);await asyncio.gather(b.evaluate(OP,'ع'),c3.evaluate(OP,'ع'));d.lag=random.choice([0,0,.05,.3])
        res=[]
        async def two(p,w):
            for i in range(2):
                await asyncio.sleep(random.random()*.04);tx=f'{w}{k}-{i}';h=p.evaluate(SV,[p.nm,tx]);t_=asyncio.ensure_future(h)
                while not t_.done():
                    await asyncio.sleep(.01)
                    try: await p.evaluate("()=>{const b=document.querySelector('#gdClash [data-c=copy]');b&&b.click()}")
                    except Exception: pass
                rr=await t_
                if rr[0] is True: p.nm=rr[1];p.last=tx
                else: res.append(rr)
        for p in P3:p.nm='ع';p.last=None
        await asyncio.gather(*[two(p,w) for p,w in zip(P3,'ABC')]);t=[json.loads(f['data'])['idea'] for f in d.live()]
        miss=[p.last for p in P3 if p.last not in t];lost+=len(miss);splits+=len({p.nm for p in P3})>1
        if miss or res: print('  round',k,miss,res,t)
    ok(f'{rounds} جولة × 3 أجهزة بتوقيت عشوائي وقايمة متأخرة: آخر حفظ لكل جهاز موجود',lost==0,lost);print('  جولات اتفرّق فيها الشغل:',splits)
    # 4 normal hand-over leaves one file; superseded is in trash
    d=D[0]=Drive();await a.evaluate(SV,['س','1']);await b.evaluate(OP,'س');await b.evaluate(SV,['س','2']);await a.evaluate(OP,'س');r=await a.evaluate(SV,['س','3']);await a.evaluate(SV,['س','4'])
    L=d.live();ok('التبديل العادي بين جهازين: ملف واحد من غير أسئلة، والقديم في الأرشيف',len(L)==1 and json.loads(L[0]['data'])['idea']=='4' and r==[True,'س'] and all(d.gone(f) for f in d.F.values() if f['id']!=L[0]['id']),[len(L),r])
    # 5 legacy file from 209 (no dev)
    d=D[0]=Drive();d.F['old']={'id':'old','trashed':False,'born':0,'name':'film - ق.json','modifiedTime':d.tm(),'headRevisionId':'r0','size':'9','data':json.dumps({'wname':'ق','idea':'قديم'}),'appProperties':{'hs':'film','name':'ق'}}
    x=await a.evaluate(OP,'ق');r=await a.evaluate(SV,['ق','جديد']);ok('ملف قديم من 209: بيتفتح وبيتحفظ، والأصل ما اتكتبش فوقه',x['idea']=='قديم' and r==[True,'ق'] and json.loads(d.F['old']['data'])['idea']=='قديم' and len(d.live())==1)
    # 6 two tabs same device
    d=D[0]=Drive();d.lat=lambda u,m:.03;a2=await dev('A','film.html',a.context);r=await asyncio.gather(a.evaluate(SV,['ت','t1']),a2.evaluate(SV,['ت','t2']));ok('نافذتين على نفس الجهاز: بيستنوا بعض، وملف واحد',len(d.F)==1 and all(x[0] is True for x in r),[r,len(d.F)])
    # 7 truncated upload
    d=D[0]=Drive();await a.evaluate(SV,['ن','سليم']);await b.evaluate(OP,'ن');await b.evaluate("()=>{window._f=fetch;window.fetch=async(u,o)=>{const r=await _f(u,o);if(!String(u).includes('/upload/'))return r;const j=await r.json();j.size='3';return new Response(JSON.stringify(j))}}");r=await b.evaluate(SV,['ن','مقطوع']);await b.evaluate("()=>{window.fetch=_f}")
    ok('رفع وصل ناقص: بيتقال، ونسخة الجهاز التاني ما راحتش الأرشيف',r[0]=='ERR' and any(json.loads(f['data'])['idea']=='سليم' for f in d.live()),r)
    # 8 library saved from two devices at once
    d=D[0]=Drive();la=await dev('A','library.html',a.context);lb=await dev('B','library.html',b.context);LB="n=>{CORE.lib.chars=[{id:n,name:n}];CORE.libSave();return CORE.libToDrive().then(r=>r,e=>e.message)}";d.lat=lambda u,m:random.random()*.04
    r=await asyncio.gather(la.evaluate(LB,'ليلى'),lb.evaluate(LB,'سالم'));u=set()
    for f in d.live(): u|={c['id'] for c in json.loads(f['data'])['lib']['chars']}
    ok('المكتبة من جهازين في نفس اللحظة: الشخصيتين موجودين',u=={'ليلى','سالم'},[r,u])
    # 9 the UI path tells the user
    d=D[0]=Drive();S="i=>{const P=CORE._page.st.get();P.wid='w-same';P.wname='واجهة';P.idea=i;CORE._page.st.save();CORE._wbar();document.querySelector('[data-w=save]').click()}";gate=asyncio.Event();n=[0];d.hook=hk;await asyncio.gather(a.evaluate(S,'x'),b.evaluate(S,'y'));await a.wait_for_timeout(1500);d.hook=None
    N=[await p.evaluate("[CORE._page.st.get().wname,document.getElementById('coreToast').textContent]") for p in (a,b)];ok('الصفحة نفسها بتقول وبتغيّر اسم العمل',N[0][0]!=N[1][0] and any('نفس اللحظة' in x[1] for x in N) and len(d.live())==2,N)
    # 10 two unrelated new works that happen to share a name stay separate, no rename and no question
    d=D[0]=Drive();S=S.replace("P.wid='w-same'","P.wid=''");await asyncio.gather(a.evaluate(S,'x'),b.evaluate(S,'y'));await a.wait_for_timeout(1500)
    N=[await p.evaluate("CORE._page.st.get().wname") for p in (a,b)];ok('عملين جداد بنفس الاسم على جهازين: مستقلين من غير تغيير اسم',N==['واجهة']*2 and len({f['appProperties']['wid'] for f in d.live()})==2 and sorted(json.loads(f['data'])['idea'] for f in d.live())==['x','y'],[N,len(d.live())])
    ok('مفيش أخطاء JavaScript',not errs,errs[:3]);print(sum(R),'/',len(R));await br.close()
try: asyncio.run(main())
finally: srv.kill();shutil.rmtree(TMP,1)
sys.exit(0 if R and all(R) else 1)
