# الأعمال القديمة من غير رقم في «أعمالي»، وفتح عمل من ملف، والأقسام على الرئيسية. بيانات وهمية بس
# تشغيل: python3 tools/tests/old_works.py
import os,sys,json,asyncio,subprocess,time,tempfile
ROOT=os.path.abspath(sys.argv[1]) if len(sys.argv)>1 else os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from playwright.async_api import async_playwright
srv=subprocess.Popen(['python3','-m','http.server','8794','-d',ROOT],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);B='http://localhost:8794/';R=[];T=tempfile.mkdtemp()
def ok(n,c,e=''): R.append(bool(c));print(('PASS ' if c else 'FAIL ')+n,e if not c else '')
def F(name,d):
    p=os.path.join(T,name);open(p,'w',encoding='utf-8').write(d if isinstance(d,str) else json.dumps(d,ensure_ascii=False));return p
CARDS="[...document.querySelectorAll('#wkL .wk2')].map(x=>({w:x.dataset.wid,s:x.dataset.src,n:x.querySelector('.wt b').textContent,t:x.innerText,o:[...x.querySelectorAll('.or')].map(y=>({w:y.dataset.wid,t:y.innerText,h:y.querySelector('a').getAttribute('href')})),op:!!x.querySelector('.ov[open]')}))"
IMG='data:image/png;base64,'+'A'*2000
def film(n,s,k=2,**o): return dict({'wname':n,'script':s,'form':'short','shots':[{'desc':f'{n} لقطة {i}','dur':3,'img':IMG} for i in range(k)],'cast':{'chars':['c1'],'places':[],'props':[],'frames':[],'ver':{}}},**o)
SNAP="""async()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^hs_(film|ad|hist_|work_)/.test(k))o['l:'+k]=localStorage.getItem(k)}for(const k of await CORE.idb.keys())if(/^hs_(film|ad|hist_|work_)/.test(k))o['i:'+k]=JSON.stringify(await CORE.idb.get(k));return o}"""
async def main():
  async with async_playwright() as pw:
    br=await pw.chromium.launch();errs=[]
    async def dev():
        c=await br.new_context(service_workers='block',viewport={'width':360,'height':740},has_touch=True);await c.route(lambda u:not u.startswith('http://localhost'),lambda r:r.abort())
        p=await c.new_page();p.msg=[];p.yes=True;p.on('pageerror',lambda e:errs.append(str(e)))
        p.on('dialog',lambda d:(p.msg.append(d.message),asyncio.ensure_future(d.accept() if p.yes or d.type=='beforeunload' else d.dismiss())));return p
    async def go(p,u,t=1500): await p.evaluate("window.CORE&&(CORE._leaving=true)") if p.url.startswith('http') else None;await p.goto(B+u);await p.wait_for_timeout(t)
    async def cards(p,t=1800): await go(p,'dashboard.html',t);return await p.evaluate(CARDS)
    async def put(p,ls): await p.goto(B+'guide.html');await p.evaluate("o=>{for(const k in o)localStorage.setItem(k,o[k])}",{k:(v if isinstance(v,str) else json.dumps(v,ensure_ascii=False)) for k,v in ls.items()})
    async def imp(p,f): await p.set_input_files('#wfI',f);await p.wait_for_function("!/⏳/.test(document.getElementById('wkM').textContent)");await p.wait_for_timeout(300);return await p.inner_text('#wkM')
    H=lambda ts,P,why='عند الفتح':{'ts':ts,'why':why,'raw':json.dumps(P,ensure_ascii=False)}
    N=int(time.time()*1000)
    hist=[H(N-1000,film('تجربة','نص التجربة',1)),H(N-2000,film('فيلم قديم','نص أحدث نسخة',5)),H(N-3000,film('فيلم قديم','نص أقدم نسخة',5)),H(N-3500,{'genre':'comedy','sec':60,'shots':[],'wname':''}),H(N-4000,film('فيلم قديم','قصة تانية خالص',0,shots=[{'desc':'مختلفة','dur':2}])),H(N-5000,film('برقم','نص برقم',1,wid='whasid001')),H(N-6000,film('برقم','نص برقم',1))]
    p=await dev();await put(p,{'hs_film':film('تجربة','نص التجربة',1,wid='wopen0001'),'hs_hist_film':hist,'hs_hist_ad':[H(N-9000,{'wname':'','bName':'عيادة','script':'إعلان قديم','shots':[{'desc':'أ'}]})],'hs_hist_song':[H(N-9500,{'step':1,'title':'','idea':'','genre':'drama','clip':'story','lyrics':'','shots':[]})]})
    L=await cards(p);n=[x['n'] for x in L]
    ok('القديم من غير رقم ظهر بأحدث نسخة وبكل لقطاته',any(x['n']=='فيلم قديم' and '5 لقطة' in x['t'] for x in L),n)
    K=next(x for x in L if x['n']=='فيلم قديم');ok('كل نسخة مختلفة بنفس الاسم ظاهرة تحت الكارت ومفتوحة للمراجعة، مش متدمجة',n.count('فيلم قديم')==1 and len(K['o'])==2 and K['op'] and any('أقدم' in o['t'] for o in K['o']) and any('قصة تانية' in o['t'] for o in K['o']),K)
    ok('نسخة مطابقة بالكامل للمفتوح أو لعمل برقم ما اتكررتش',n.count('تجربة')==1 and n.count('برقم')==1,n)
    ok('إعلان قديم ظهر، والصفحات الفاضية لأ','عيادة' in n and len(L)==4,n)
    hs="async()=>{const r=await CORE.idb.get('hs_hist_film');return localStorage.getItem('hs_hist_film')||r&&r.raw}"
    ok('سجل النسخ ما اتلمسش',json.loads(await p.evaluate(hs))==hist)
    L2=await cards(p);ok('فتح تاني: نفس الكروت بنفس الأرقام',sorted(x['w'] for x in L)==sorted(x['w'] for x in L2))
    w=next(x['w'] for x in L if x['n']=='فيلم قديم' and '5 لقطة' in x['t']);await go(p,f'film.html?resume={w}',900)
    for _ in range(12):
        if await p.locator('[data-k="go"]').count(): await p.click('[data-k="go"]');break
        await p.wait_for_timeout(100)
    await p.wait_for_timeout(1500);P=await p.evaluate("JSON.parse(JSON.stringify(CORE._page.st.get()))");ok('«استكمل» فتح العمل القديم بنصه وصوره',P['wid']==w and P['script']=='نص أحدث نسخة' and len(P['shots'])==5 and P['shots'][4]['img']==IMG,P.get('wname'))
    L=await cards(p);ok('والعمل اللي كان مفتوح لسه موجود',any(x['w']=='wopen0001' for x in L),[x['n'] for x in L])
    await p.click(next(f'[data-wdel="{x["w"]}"]' for x in L if x['n']=='عيادة'));await p.wait_for_timeout(500);L=await cards(p);ok('اللي شاله بإيده ما يرجعش لوحده',not any(x['n']=='عيادة' for x in L))
    # تبويبين بيبنوا في نفس اللحظة
    c=await dev();await put(c,{'hs_hist_film':hist});q=await c.context.new_page();await asyncio.gather(c.goto(B+'dashboard.html'),q.goto(B+'dashboard.html'));await c.wait_for_timeout(2200);L=await cards(c);ok('تبويبين مع بعض: مفيش تكرار',sorted(x['n'] for x in L)==sorted(['تجربة','فيلم قديم','برقم']) and [len(x['o']) for x in L if x['n']=='فيلم قديم']==[2],[x['n'] for x in L])
    # فتح عمل من ملف
    d=await dev();await put(d,{'hs_film':film('الحالي','شغلي الحالي',1,wid='wcur00001'),'hs_lib':{'chars':[{'id':'c1','name':'نسختي أنا'}],'places':[],'props':[],'frames':[]}});await cards(d)
    fx=film('المقعد التجريبي','سيناريو كامل',15,wid='wfile0001',_lib={'chars':[{'id':'c1','name':'اسم من الملف'},{'id':'c9','name':'جديدة'}],'places':[],'props':[],'frames':[]});m=await imp(d,F('film - المقعد التجريبي (1).json',fx));L=await d.evaluate(CARDS)
    ok('ملف من إيميل تاني: اتضاف بكل لقطاته','✓' in m and any(x['w']=='wfile0001' and '15 لقطة' in x['t'] for x in L),(m,L))
    ok('المفتوح زي ما هو',json.loads(await d.evaluate("localStorage.getItem('hs_film')"))['script']=='شغلي الحالي')
    lb=await d.evaluate("CORE.lib.chars.map(x=>x.id+x.name)");ok('المكتبة: الناقص اتضاف، والموجود ما اتغيّرش',[x for x in lb if not x.startswith('saved_')]==['c1نسختي أنا','c9جديدة'],lb)
    s0=await d.evaluate(SNAP);m=await imp(d,F('film - المقعد التجريبي (1).json',fx));ok('نفس الملف تاني: موجود، ومفيش تكرار','موجود عندك' in m and await d.evaluate(SNAP)==s0,m)
    f2=dict(fx,script='سيناريو مختلف');m=await imp(d,F('film - المقعد التجريبي.json',f2));L=await d.evaluate(CARDS);o=await d.evaluate("CORE.WK.get('film','wfile0001')");ok('نفس الرقم بمحتوى مختلف: عمل جنبه، والأصلي ما اتكتبش فوقه','من ملف' in m and o['script']=='سيناريو كامل' and len(L)==3,(m,len(L)))
    m=await imp(d,F('work.json',{'wname':'','lyrics':'كلام أغنية','title':'أغنية','shots':[]}));L=await d.evaluate(CARDS);ok('ملف اسمه متغيّر ومن غير رقم: راح لقسمه',any(x['n'] in('work','أغنية') and 'أغاني' in x['t'] for x in L),(m,[x['n'] for x in L]))
    s0=await d.evaluate(SNAP);bad=[]
    for nm,x,w in (('a.json','{نص','تالف'),('b.json',[1],'مش ملف عمل'),('film - c.json',{'wname':'x','shots':['<img>']},'مش ملف عمل'),('film - d.json',{'wname':'x','wid':'"><b>','script':'s'},'مش ملف عمل'),('e.json',{'type':'hisham-library','lib':{}},'ملف مكتبة'),('film - f.json',{'shots':[]},'فاضي')):
        m=await imp(d,F(nm,x));(w in m and '⚠️' in m) or bad.append((nm,m))
    ok('ملفات غلط أو تالفة: رسالة واضحة ومفيش حاجة اتغيّرت',not bad and await d.evaluate(SNAP)==s0,bad)
    await d.evaluate("()=>{const o=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(v,k){if(/^hs_w/.test(k))throw new DOMException('q','QuotaExceededError');return o.call(this,v,k)};const s=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(/^hs_work_/.test(k))throw new DOMException('q','QuotaExceededError');return s.call(this,k,v)}}")
    m=await imp(d,F('film - تاني.json',film('تاني','نص',1)));ok('المساحة مليانة: بيقول ما اتضافش','ما اتضافش' in m,m)
    # من نسخة احتياطية
    bk={'type':'hisham-studios-backup','v':4,'at':'2026-12-28T07:16:00.000Z','man':{'workFiles':3},'keys':{'hs_ad':json.dumps({'wname':'','bName':'تجربة عيادة','script':'إعلان النسخة','shots':[{'desc':'ل1'},{'desc':'ل2'}],'cast':{'chars':['k7'],'places':[],'props':[],'frames':[]}}),'hs_hist_film':json.dumps(hist),'hs_film':json.dumps(film('الحالي','شغلي الحالي',1,wid='wcur00001')),'hs_work_film_wdiff0001':json.dumps(film('مختلف','بداية واحدة للعملين وبعدها نهاية النسخة الاحتياطية',3,wid='wdiff0001')),
      'hs_montage':json.dumps({'wname':'مونتاجي','wid':'wmont0001','media':[{'id':'zz1','name':'clip1.mp4'},{'id':'zz2','name':'clip2.mp4'}]}),'hs_lib':json.dumps({'chars':[{'id':'k7','name':'دكتورة'},{'id':'zz','name':'مالهاش علاقة'}],'places':[],'props':[],'frames':[]})},'ext':[]}
    async def bimp(p,f,go=True,pick=None):
        await p.set_input_files('#wfI',f);await p.wait_for_function("document.getElementById('wfPick')||!/⏳/.test(document.getElementById('wkM').textContent)");t=''
        if await p.locator('#wfPick').count():
            t=await p.evaluate("[...document.querySelectorAll('#wfPick label')].map(x=>({t:x.innerText,on:x.querySelector('input').checked}))");p.sheet=await p.inner_text('#wfPick')
            for k in pick or []: await p.locator('#wfPick label',has=p.locator('b',has_text=k)).locator('input').check()
            await p.click('#wfPick [data-k="'+('go' if go else 'x')+'"]');await p.wait_for_function("!/⏳/.test(document.getElementById('wkM').textContent)")
        await p.wait_for_timeout(400);return await p.inner_text('#wkM'),t
    e=await dev();LD=film('مختلف','بداية واحدة للعملين وبعدها نهاية الجهاز',3,wid='wdiff0001');await put(e,{'hs_film':film('الحالي','شغلي الحالي',1,wid='wcur00001')});await cards(e);await e.evaluate("P=>CORE.WK.put('film',P)",LD);await cards(e)
    s0=await e.evaluate(SNAP);m,t=await bimp(e,F('bk.json',bk),False);ok('نسخة احتياطية: إلغاء = ولا حاجة اتغيّرت','اتلغى' in m and await e.evaluate(SNAP)==s0,m)
    row=lambda k:next((x for x in t if x['t'].startswith(k)),None);ok('القايمة فيها الأسماء، ومن غير المطابق اللي عندي',row('تجربة عيادة') and row('فيلم قديم') and not row('الحالي'),t)
    x=row('مختلف');ok('نفس الرقم بمحتوى مختلف: ظهر بمقارنة، ومش متعلّم لوحده',x and not x['on'] and 'محتوى مختلف' in x['t'] and 'نهاية الجهاز' in x['t'] and 'نهاية النسخة' in x['t'],x)
    ok('النسخ المختلفة بنفس الاسم كلها معروضة',sum(x['t'].startswith('فيلم قديم') for x in t)==3 and sum(x['on'] for x in t if x['t'].startswith('فيلم قديم'))==1,[x['t'][:40] for x in t])
    x=row('مونتاجي');ok('الفيديوهات اللي مش هتيجي مكتوبة باسمها، وملفات الأعمال متذكورة','clip1.mp4' in x['t'] and '3 ملف' in e.sheet,x)
    m,t=await bimp(e,F('bk.json',bk),True,['مختلف']);L=await e.evaluate(CARDS);n=[x['n'] for x in L];a=await e.evaluate("CORE.WK.get('film','wdiff0001')")
    ok('اختار المختلف: اتضاف جنبه، واللي على الجهاز زي ما هو','مختلف (من النسخة)' in n and 'مختلف' in n and a['script']==LD['script'],(m,n))
    ok('الأعمال اتضافت من غير استرجاع، والمفتوح زي ما هو','تجربة عيادة' in n and 'فيلم قديم' in n and n.count('الحالي')==1 and json.loads(await e.evaluate("localStorage.getItem('hs_film')"))['wid']=='wcur00001',(m,n))
    x=next(x for x in L if x['n']=='مونتاجي');ok('الكارت بيقول الملفات الناقصة، والرسالة كمان','ناقص 2 ملف' in x['t'] and 'ما جوش' in m,(x['t'],m))
    await e.evaluate("()=>CORE.idb.set('hs_media_zz1',{blob:new Blob(['x'])})");L=await cards(e);x=next(x for x in L if x['n']=='مونتاجي');ok('ملف رجع على الجهاز: الناقص اتحدّث لوحده','ناقص 1 ملف' in x['t'],x['t'])
    lb=await e.evaluate("CORE.lib.chars.map(x=>x.id)");ok('ومعاها شخصياتها بس',[x for x in lb if not x.startswith('saved_')]==['k7'],lb)
    s0=await e.evaluate(SNAP);m,t=await bimp(e,F('bk.json',bk),False);ok('نفس النسخة تاني: اللي اتضاف ما بيتعرضش تاني',not any(x['t'].startswith(('تجربة عيادة','مختلف','مونتاجي')) for x in t or []),t)
    # مراجعة Dot على 221: نفس الاسم وأول 60 حرف، ونهايتين مختلفتين
    z=await dev();pre='كان فيه راجل عجوز قاعد لوحده على السفرة مستني ولاده ييجوا يتغدوا معاه يوم الجمعة ';await put(z,{'hs_hist_film':[H(N-1000,{'wname':'العمل','script':pre+'وفي الآخر جم','shots':[]}),H(N-2000,{'wname':'العمل','script':pre+'وفي الآخر ما جوش','shots':[]})]});L=await cards(z)
    T=L[0]['t'];ok('عملين بنفس الاسم والبداية ونهايتين: الاتنين ظاهرين بنهايتهم',len(L)==1 and len(L[0]['o'])==1 and L[0]['op'] and 'ما جوش' in T,T)
    await go(z,L[0]['o'][0]['h'],1800);P=await z.evaluate("JSON.parse(JSON.stringify(CORE._page.st.get()))");ok('والتاني بيتفتح بنصه كامل',P['script']==pre+'وفي الآخر ما جوش',P['script'][-20:])
    await z.evaluate("()=>{const s=CORE._page.st;s.get().script+=' وعدّلته';s.save()}");await z.wait_for_timeout(400);L=await cards(z);al=[L[0]['w']]+[o['w'] for o in L[0]['o']]+[x['w'] for x in L[1:]];ok('اتعدّل: لسه عملين، من غير نسخة زيادة',len(al)==2 and len(set(al))==2,[x['t'] for x in L])
    # 30 نسخة بعدها في السجل: القديم ما يضيعش
    await go(z,'film.html');await z.evaluate("async()=>{const s=CORE._page.st;for(let i=0;i<30;i++){s.get().idea='ف'+i;s.save();await s.snap('يدوي',true)}}");L=await cards(z);tt=' '.join(x['t'] for x in L);ok('السجل اتملى: النسخة القديمة لسه موجودة',sum(1+len(x['o']) for x in L)==2,tt)
    b2=await z.evaluate("CORE.backupCollect().then(d=>JSON.stringify(d))");y=await dev();await y.goto(B+'index.html?v=tools');await y.wait_for_timeout(1000);r2=await y.evaluate("async t=>{const d=JSON.parse(t),Z=await CORE.backupStage(d),r=await CORE.backupApply(d,null,Z);return [Z.bad,r.bad]}",b2);L=await cards(y);ok('النسخ القديمة بتدخل النسخة الاحتياطية وبترجع منها',r2==[[],[]] and sum(1+len(x['o']) for x in L)==2,(r2,[x['t'] for x in L]))
    # كتابة النسخ القديمة فشلت
    q=await dev();await put(q,{'hs_hist_film':hist});await q.add_init_script("{const o=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(v,k){if(/^hs_oldw_/.test(k)&&!sessionStorage.okk)throw new DOMException('q','QuotaExceededError');return o.call(this,v,k)}}");L=await cards(q);a=sum(len(x['o']) for x in L if x['n']=='فيلم قديم');await q.evaluate("sessionStorage.okk=1");L=await cards(q);ok('المساحة مليانة: القديم ظاهر برضه، وبيتكتب أول ما المساحة تفضى',a==2 and sum(len(x['o']) for x in L if x['n']=='فيلم قديم')==2 and await q.evaluate("CORE.idb.get('hs_oldw_film').then(r=>!!r)"),a)
    # موبايل كان على 221
    u=await dev();await put(u,{'hs_hist_film':hist});await u.goto(B+'library.html');await u.wait_for_timeout(900);await u.evaluate("async P=>{P.wid='wo221';await CORE.WK.put('film',P);localStorage.setItem('hs_wseed','0');localStorage.setItem('hs_wseed2','0')}",film('فيلم قديم','نص أحدث نسخة',5));L=await cards(u);x=[x for x in L if x['n']=='فيلم قديم'];ok('ترقية من 221: اللي كان مستخبي ظهر، واللي ظهر ما اتكررش',len(x)==1 and x[0]['w']=='wo221' and len(x[0]['o'])==2,[(x['n'],len(x['o'])) for x in L])
    # نسخة متضافة واتعدّلت، ونفس الملف تاني
    v=await dev();await put(v,{'hs_film':film('م','الأصل',1,wid='wsame0001')});await cards(v);f3=F('film - م.json',film('م','من الملف',1,wid='wsame0001'));m=await imp(v,f3);w=next(x['w'] for x in await v.evaluate(CARDS) if 'من ملف' in x['n']);await go(v,f'film.html?resume={w}',900)
    for _ in range(12):
        if await v.locator('[data-k="go"]').count(): await v.click('[data-k="go"]');break
        await v.wait_for_timeout(100)
    await v.wait_for_timeout(1500);await v.evaluate("()=>{const s=CORE._page.st;s.get().script='عدّلته بعد الإضافة';s.save()}");await v.wait_for_timeout(400);await cards(v);m=await imp(v,f3);o=json.loads(await v.evaluate("localStorage.getItem('hs_film')"));ok('نسخة اتضافت واتعدّلت، ونفس الملف تاني: تعديله محفوظ ومفيش «موجود» غلط',o['script']=='عدّلته بعد الإضافة' and 'موجود عندك بالفعل' not in m and len(await v.evaluate(CARDS))==3,m)
    # الرئيسية
    await go(e,'index.html');r=await e.evaluate("(()=>{const a=[...document.querySelectorAll('.secs a')].map(x=>{const r=x.getBoundingClientRect();return [r.height,r.bottom,x.scrollWidth<=x.clientWidth+1]});return [a,document.documentElement.scrollWidth<=innerWidth]})()");ok('الأقسام الستة ظاهرة من غير نزول، وحجمها ينفع للمس',len(r[0])==6 and all(x[0]>=44 and x[1]<740 and x[2] for x in r[0]) and r[1],r)
    await e.tap('.secs a[href="film.html"]');await e.wait_for_timeout(900);ok('ضغطة واحدة تفتح الأفلام','film.html' in e.url)
    ok('مفيش أخطاء JS',not errs,errs);await br.close()
try: asyncio.run(main())
finally: srv.terminate()
print(f'{sum(R)}/{len(R)}');sys.exit(0 if R and all(R) else 1)
