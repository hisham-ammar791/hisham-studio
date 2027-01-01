# الأعمال القديمة من غير رقم في «أعمالي»، وفتح عمل من ملف، والأقسام على الرئيسية. بيانات وهمية بس
# تشغيل: python3 tools/tests/old_works.py
import os,sys,json,asyncio,subprocess,time,tempfile
ROOT=os.path.abspath(sys.argv[1]) if len(sys.argv)>1 else os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from playwright.async_api import async_playwright
srv=subprocess.Popen(['python3','-m','http.server','8794','-d',ROOT],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);B='http://localhost:8794/';R=[];T=tempfile.mkdtemp()
def ok(n,c,e=''): R.append(bool(c));print(('PASS ' if c else 'FAIL ')+n,e if not c else '')
def F(name,d):
    p=os.path.join(T,name);open(p,'w',encoding='utf-8').write(d if isinstance(d,str) else json.dumps(d,ensure_ascii=False));return p
CARDS="[...document.querySelectorAll('#wkL .wk2')].map(x=>({w:x.dataset.wid,s:x.dataset.src,n:x.querySelector('.wt b').textContent,t:x.innerText}))"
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
    ok('نسخ نفس العمل كارت واحد، والمختلف بنفس الاسم كارت لوحده',n.count('فيلم قديم')==2,n)
    ok('نسخة قديمة من المفتوح أو من عمل برقم ما اتكررتش',n.count('تجربة')==1 and n.count('برقم')==1,n)
    ok('إعلان قديم ظهر، والصفحات الفاضية لأ','عيادة' in n and len(L)==5,n)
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
    c=await dev();await put(c,{'hs_hist_film':hist});q=await c.context.new_page();await asyncio.gather(c.goto(B+'dashboard.html'),q.goto(B+'dashboard.html'));await c.wait_for_timeout(2200);L=await cards(c);ok('تبويبين مع بعض: مفيش تكرار',sorted(x['n'] for x in L)==sorted(['تجربة','فيلم قديم','فيلم قديم','برقم']),[x['n'] for x in L])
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
    bk={'type':'hisham-studios-backup','v':4,'at':'2026-12-28T07:16:00.000Z','keys':{'hs_ad':json.dumps({'wname':'','bName':'تجربة عيادة','script':'إعلان النسخة','shots':[{'desc':'ل1'},{'desc':'ل2'}],'cast':{'chars':['k7'],'places':[],'props':[],'frames':[]}}),'hs_hist_film':json.dumps(hist),'hs_film':json.dumps(film('الحالي','شغلي الحالي',1)),'hs_lib':json.dumps({'chars':[{'id':'k7','name':'دكتورة'},{'id':'zz','name':'مالهاش علاقة'}],'places':[],'props':[],'frames':[]})},'ext':[]}
    e=await dev();await put(e,{'hs_film':film('الحالي','شغلي الحالي',1,wid='wcur00001')});await cards(e);s0=await e.evaluate(SNAP);e.yes=False;m=await imp(e,F('bk.json',bk));ok('نسخة احتياطية: إلغاء = ولا حاجة اتغيّرت','اتلغى' in m and await e.evaluate(SNAP)==s0,m)
    ok('القايمة فيها الأسماء، ومن غير اللي عندي','تجربة عيادة' in e.msg[-1] and 'فيلم قديم' in e.msg[-1] and 'الحالي' not in e.msg[-1].replace('شغلك الحالي',''),e.msg[-1])
    e.yes=True;m=await imp(e,F('bk.json',bk));L=await e.evaluate(CARDS);n=[x['n'] for x in L];ok('موافقة: الأعمال اتضافت من غير استرجاع، والمفتوح زي ما هو','تجربة عيادة' in n and 'فيلم قديم' in n and n.count('الحالي')==1 and json.loads(await e.evaluate("localStorage.getItem('hs_film')"))['wid']=='wcur00001',(m,n))
    lb=await e.evaluate("CORE.lib.chars.map(x=>x.id)");ok('ومعاها شخصياتها بس',[x for x in lb if not x.startswith('saved_')]==['k7'],lb)
    m=await imp(e,F('bk.json',bk));ok('نفس النسخة تاني: كله موجود','موجودة عندك' in m and len(await e.evaluate(CARDS))==len(L),m)
    # الرئيسية
    await go(e,'index.html');r=await e.evaluate("(()=>{const a=[...document.querySelectorAll('.secs a')].map(x=>{const r=x.getBoundingClientRect();return [r.height,r.bottom,x.scrollWidth<=x.clientWidth+1]});return [a,document.documentElement.scrollWidth<=innerWidth]})()");ok('الأقسام الستة ظاهرة من غير نزول، وحجمها ينفع للمس',len(r[0])==6 and all(x[0]>=44 and x[1]<740 and x[2] for x in r[0]) and r[1],r)
    await e.tap('.secs a[href="film.html"]');await e.wait_for_timeout(900);ok('ضغطة واحدة تفتح الأفلام','film.html' in e.url)
    ok('مفيش أخطاء JS',not errs,errs);await br.close()
try: asyncio.run(main())
finally: srv.terminate()
print(f'{sum(R)}/{len(R)}');sys.exit(0 if all(R) else 1)
