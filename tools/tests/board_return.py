# الخروج للوحة الإخراج والجولة وBlender والرجوع لنفس العمل ونفس اللقطة. بيانات وهمية، ومن غير نت
# تشغيل: python3 tools/tests/board_return.py
import os,sys,json,asyncio,subprocess,time
ROOT=os.path.abspath(sys.argv[1]) if len(sys.argv)>1 else os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from playwright.async_api import async_playwright
srv=subprocess.Popen(['python3','-m','http.server','8804','-d',ROOT],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);B='http://localhost:8804/';R=[]
def ok(n,c,e=''): R.append(bool(c));print(('PASS ' if c else 'FAIL ')+n,e if not c else '',flush=True)
MK="""async n=>{await CORE.libReady();const P=CORE._page.st.get(),t=CORE.flow.T[CORE._page.ns][0];P[t]='نص '+n;P.wname=n;P.step=2;P.shots=['أ','ب','ج'].map(x=>({dur:4,desc:n+' '+x,cam:'متوسطة من قدام',act:'يمشي',light:'نهار'}));CORE._page.st.save();CORE._page.render();await CORE._page.st.stored();return 1}"""
ST="()=>{const P=CORE._page.st.get();return {n:P.wname,wid:P.wid,step:P.step,f:P.focus,d:P.shots.map(s=>s.desc.slice(-1)+(s.dolls?'*':'')).join(''),q:location.search}}"
RET="""a=>{const h=JSON.parse(localStorage.getItem('hs_dir_handoff'));localStorage.setItem('hs_dir_return',JSON.stringify(Object.assign({back:h.back,ns:h.ns,wid:h.wid,sid:h.sid,lbl:h.lbl,ttl:h.ttl,desc:h.desc,t:Date.now(),i:h.i,a:'',b:'',poseA:'POSE-'+h.desc,mot:'m',mvEn:'',diff:{},vid:null,state:null},a||{})));localStorage.removeItem('hs_dir_handoff');return h.back}"""
async def main():
  async with async_playwright() as pw:
    br=await pw.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);errs=[]
    async def ctx():
        c=await br.new_context(service_workers='block',viewport={'width':390,'height':844});await c.route(lambda u:not u.startswith('http://localhost'),lambda r:r.abort());p=await c.new_page();p.on('pageerror',lambda e:errs.append(str(e)));p.on('dialog',lambda d:asyncio.ensure_future(d.accept()));return p
    async def go(p,u,w=1700): await p.evaluate("()=>{window.CORE&&(CORE._leaving=true)}") if p.url.startswith('http') else None;await p.goto(B+u);await p.wait_for_timeout(w)
    async def back(p):
        for _ in range(100):
            if 'film.html' in p.url: break
            await asyncio.sleep(.3)
        await p.wait_for_timeout(600)
    async def ask(p,k='go',n=30):
        for _ in range(n):
            if await p.locator(f'[data-k="{k}"]').count(): await p.click(f'[data-k="{k}"]');return True
            await p.wait_for_timeout(100)
        return False
    async def dolls(p,i):
        await p.evaluate("i=>{const P=CORE._page.st.get();if('view' in P||typeof goFocus==='function')P.view='list';P.focus=null;P.grid=false;CORE._page.render()}",i);await p.wait_for_timeout(200)
        await p.evaluate("i=>document.querySelector('[data-dolls=\"'+i+'\"]').click()",i);await p.wait_for_url('**/director.html*',timeout=8000);await p.wait_for_timeout(900)
    for ns,n in (('film','الأفلام'),('ad','الإعلانات'),('song','الأغاني'),('doc','الوثائقي')):
        p=await ctx();await go(p,ns+'.html');await p.evaluate(MK,'س');await dolls(p,1)
        h=await p.evaluate("()=>JSON.parse(localStorage.getItem('hs_dir_handoff'))");ok(n+': الخروج معاه رقم العمل واللقطة',h['wid'] and h['sid'] and 'resume='+h['wid'] in h['back'] and h['ns']==ns,h.get('back'))
        # الترتيب اتغيّر في تاب تاني وهو في اللوحة
        q=await p.context.new_page();await q.goto(B+ns+'.html');await q.wait_for_timeout(1500);await q.evaluate("async()=>{const P=CORE._page.st.get();P.shots.reverse();P.shots.unshift({dur:4,desc:'س د',cam:'x',act:'y'});CORE._page.st.save();await CORE._page.st.stored();CORE._leaving=true}");await q.close()
        b=await p.evaluate(RET);await go(p,b,2600);s=await p.evaluate(ST);ok(n+': الترتيب اتغيّر: الوضعية في نفس اللقطة',s['d']=='دجب*أ' and s['step']==2,s)
        v=await p.evaluate("()=>{const e=document.getElementById('focusWrap')||document.getElementById('shot2'),r=e.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0&&!location.search}");ok(n+': واقف على اللقطة، والرابط نضيف',v,s)
        await p.context.close()
    # اللوحة الحقيقية: زرار الرجوع وزرار الإلغاء
    p=await ctx();await go(p,'film.html');await p.evaluate(MK,'س');await dolls(p,2);await p.wait_for_timeout(1500)
    t=await p.locator('#shotTtl').inner_text();await p.evaluate("()=>document.getElementById('backShot').click()");await back(p);await p.wait_for_timeout(2600)
    if await p.locator('#dirAsk').count(): await p.locator('#dirAsk [data-dgo]').click();await p.wait_for_timeout(500)
    s=await p.evaluate(ST);a=await p.evaluate("()=>{const d=CORE._page.st.get().shots[2].dolls;return [!!d.a,!!d.state,localStorage.getItem('hs_dir_return')]}");ok('اللوحة الحقيقية: ✅ بترجّع الصورة والوضعية للقطة 3','لقطة 3' in t and s['d']=='أبج*' and a==[True,True,None],[t[:80],s,a])
    await dolls(p,0);await p.evaluate("()=>document.getElementById('cancelShot').click()");await back(p);await p.wait_for_timeout(2400);s=await p.evaluate(ST);v=await p.evaluate("()=>{const e=document.getElementById('shot0').getBoundingClientRect();return e.top<innerHeight&&e.bottom>0}");ok('إلغاء: يرجع لنفس اللقطة من غير تغيير',s['d']=='أبج*' and v and s['q']=='',s)
    # العمل اتبدّل
    await dolls(p,1);q=await p.context.new_page();await q.goto(B+'film.html');await q.wait_for_timeout(1600)
    await q.evaluate("async()=>{const C=CORE,st=C._page.st;await C.keepOld(st,'اختبار');const P=JSON.parse(JSON.stringify(st.def));P.wid=C.uid('w');P.wname='ص';P.script='تاني';P.step=2;P.shots=['أ','ب','ج'].map(x=>({dur:4,desc:'ص '+x,cam:'c',act:'a'}));await st.put(P);C._leaving=true}");w2=(await q.evaluate(ST))['wid'];await q.close();b=await p.evaluate(RET)
    await go(p,b,600);x=await ask(p,'x');await p.wait_for_timeout(3500);s=await p.evaluate(ST);a=await p.evaluate("async()=>((await CORE.idb.get('dirwait'))||{L:[]}).L.length+(localStorage.getItem('hs_dir_return')?10:0)");ok('إلغاء التبديل: فاضل على العمل المفتوح من غير لمس، والوضعية محفوظة',x and s['n']=='ص' and '*' not in s['d'] and a==1,[x,s,a])
    await go(p,b,600);await ask(p);await p.wait_for_timeout(3600);s=await p.evaluate(ST);ok('فتح عمل تاني وهو في اللوحة: الرجوع بيفتح العمل الأصلي ويحط فيه',s['n']=='س' and s['d']=='أب*ج*',s)
    d=await p.evaluate("async w=>{const r=await CORE.WK.get('film',w);return r&&r.shots.map(x=>!!x.dolls).join()}",w2);ok('العمل التاني محفوظ ومحدش لمسه',d=='false,false,false',d)
    # العمل مش موجود على الجهاز: النتيجة تستنى
    await dolls(p,0);b=await p.evaluate(RET,{'wid':'wGONE','back':'film.html?resume=wGONE&lq=x','sid':'sX'});await go(p,b,4200);s=await p.evaluate(ST);a=await p.evaluate("async()=>[((await CORE.idb.get('dirwait'))||{L:[]}).L.length,localStorage.getItem('hs_dir_return')]");ok('العمل مش على الجهاز: ما بتتحطش في غيره، وبتتحفظ',s['d']=='أب*ج*' and a==[1,None],[s,a])
    await p.evaluate("async()=>{const C=CORE,st=C._page.st;await C.keepOld(st,'اختبار');const P=JSON.parse(JSON.stringify(st.get()));P.wid='wGONE';P.wname='راجع';P.shots.forEach((x,i)=>{delete x.dolls;x.sid=i==2?'sX':'s'+i});await st.put(P);C._page.render()}");await p.wait_for_timeout(2600);s=await p.evaluate(ST);a=await p.evaluate("async()=>(await CORE.idb.get('dirwait')).L.length");ok('أول ما العمل يتفتح: بتتحط في لقطتها وتتشال من الانتظار',s['d']=='أبج*' and a==0,[s,a])
    # اللقطة اتمسحت
    await dolls(p,1);b=await p.evaluate(RET,{'sid':'sDEL','lbl':'2'});await go(p,b,3200);t=await p.locator('.askBtn').inner_text();s=await p.evaluate(ST);ok('اللقطة اتمسحت: بيسأل وما بيحطش في غيرها','اتمسحت' in t and s['d']=='أبج*',[t[:100],s])
    await p.locator('.askBtn [data-ak=later]').click();await p.wait_for_timeout(2200);n=await p.locator('.askBtn').count();await p.reload();await p.wait_for_timeout(3000);m=await p.locator('.askBtn').count();ok('«لبعدين»: يسكت، ويسأل تاني في الفتحة الجاية',n==0 and m==1,[n,m])
    await p.locator('.askBtn select').select_option('0');await p.locator('.askBtn [data-ak=put]').click();await p.wait_for_timeout(1200);s=await p.evaluate(ST);a=await p.evaluate("async()=>(await CORE.idb.get('dirwait')).L.length");ok('اختار لقطة: اتحطت فيها وخلصت',s['d']=='أ*بج*' and a==0,[s,a])
    # اختلاف في الخانات + الترتيب يتغيّر والسؤال مفتوح
    await dolls(p,1);b=await p.evaluate(RET,{'diff':{'light':'ليل'}});await go(p,b,3200);await p.evaluate("()=>{const P=CORE._page.st.get();P.shots.reverse();CORE._page.st.save()}");await p.locator('#dirAsk [data-dgo]').click();await p.wait_for_timeout(600);r=await p.evaluate("()=>CORE._page.st.get().shots.map(s=>s.desc.slice(-1)+s.light).join()");ok('الموافقة على التغييرات بتروح للقطة نفسها',r=='جنهار,بليل,أنهار',r)
    # وضعية أقدم من اللي في اللقطة
    await p.evaluate("async()=>{const P=CORE._page.st.get();P.shots[1].dolls.t=Date.now()+1e6;CORE._page.st.save();await CORE.idb.set('dirwait',{L:[{wid:P.wid,sid:P.shots[1].sid,i:1,t:5,poseA:'قديمة',diff:{}}]})}");await p.reload();await p.wait_for_timeout(3000);c=await p.locator('.askBtn').count();await p.locator('.askBtn [data-ak=""]').click();await p.wait_for_timeout(500);r=await p.evaluate("async()=>[CORE._page.st.get().shots[1].dolls.poseA,(await CORE.idb.get('dirwait')).L.length]");ok('وضعية أقدم: ما بتكتبش فوق الأحدث من غير سؤال',c==1 and r[0]!='قديمة' and r[1]==0,[c,r])
    # رجوع من نسخة قديمة (من غير أرقام ثابتة)
    await p.evaluate("()=>localStorage.setItem('hs_dir_return',JSON.stringify({back:'film.html',i:0,poseA:'OLD',diff:{}}))");await p.reload();await p.wait_for_timeout(2600);r=await p.evaluate("()=>[CORE._page.st.get().shots[0].dolls.poseA,localStorage.getItem('hs_dir_return')]");ok('رجوع متعلّق من النسخة اللي قبلها لسه شغال',r==['OLD',None],r)
    # Blender
    c=await p.evaluate("async()=>{const C=CORE,P=C._page.st.get();for(let i=0;i<3;i++)await C.shotIds(P,i);return P.shots.map((s,i)=>[C.shotCode(P.wid,s.sid),C.blCmd(P,i).includes('مرجع حركة - '+C.shotCode(P.wid,s.sid)+'.mp4')])}");ok('أمر Blender فيه كود اللقطة، والأكواد مختلفة',all(x[1] for x in c) and len({x[0] for x in c})==3,c)
    UP="""async([i,name])=>{const P=CORE._page.st.get();P.shots.forEach(s=>{delete s.bvid});P.view='list';P.focus=null;P.shots.forEach(s=>{s.act='يقفز فوق الترابيزة ويلف وينزل'});const t=document.createElement('input');t.type='file';t.dataset.blup=i;document.body.appendChild(t);const cv=document.createElement('canvas');cv.width=cv.height=32;const x=cv.getContext('2d'),m=new MediaRecorder(cv.captureStream(10)),L=[];m.ondataavailable=e=>L.push(e.data);m.start();for(let k=0;k<8;k++){x.fillStyle=k%2?'red':'blue';x.fillRect(0,0,32,32);await new Promise(r=>setTimeout(r,60))}await new Promise(r=>{m.onstop=r;m.stop()});const d=new DataTransfer();d.items.add(new File(L,name,{type:'video/webm'}));t.files=d.files;t.dispatchEvent(new Event('change',{bubbles:true}))}"""
    BV="()=>CORE._page.st.get().shots.map(s=>s.bvid?1:0).join('')"
    await p.evaluate(UP,[0,'لقطة 1 - مرجع حركة - '+c[0][0]+'.mp4']);await p.wait_for_timeout(1800);ok('رفع فيديو بكود نفس اللقطة: من غير سؤال',await p.evaluate(BV)=='100' and await p.locator('.askBtn').count()==0,await p.evaluate(BV))
    await p.evaluate(UP,[0,'x '+c[2][0]+'.mp4']);await p.wait_for_timeout(900);t=await p.locator('.askBtn').inner_text();await p.locator('.askBtn [data-ak=own]').click();await p.wait_for_timeout(1800);ok('فيديو لقطة 3 اترفع في 1: بيسأل ويحطه في 3','معمول للقطة 3' in t and await p.evaluate(BV)=='001',[t[:90],await p.evaluate(BV)])
    await p.evaluate(UP,[0,'HSZZZZZZZ.mp4']);await p.wait_for_timeout(900);t=await p.locator('.askBtn').inner_text();await p.locator('.askBtn [data-ak=""]').click();await p.wait_for_timeout(900);ok('فيديو من عمل تاني: بيسأل، وإلغاء ما بيحطش','لعمل تاني' in t and await p.evaluate(BV)=='000',t[:90])
    await p.evaluate(UP,[1,'clip.mp4']);await p.wait_for_timeout(1800);ok('فيديو من غير كود: زي ما كان',await p.evaluate(BV)=='010',await p.evaluate(BV))
    # الجولة جوه المكان
    h=await p.evaluate("""async()=>{const C=CORE,P=C._page.st.get();C.lib.places.push({id:'pl1',name:'الصالة',desc:'صالة',img:'',refs:{}});P.cast=P.cast||{};C._page.st.save();await C.walk('pl1',1);return [JSON.parse(localStorage.getItem('hs_walk')).back,P.wid,P.shots[1].sid]}""");ok('الجولة من لقطة: الرجوع لنفس العمل واللقطة','resume='+h[1] in h[0] and 'lq='+h[2] in h[0],h)
    await p.wait_for_timeout(700);await go(p,h[0],2400);v=await p.evaluate("()=>{const e=document.getElementById('focusWrap')||document.getElementById('shot1'),r=e.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0}");ok('وبيقف عليها',v)
    # المساحة الصغيرة مليانة في اللوحة
    await dolls(p,2);await p.wait_for_timeout(1200);await p.evaluate("()=>{const o=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='hs_dir_return')throw new Error('quota');return o.call(this,k,v)};CORE._page;document.getElementById('backShot').click()}");await back(p);await p.wait_for_timeout(3200)
    if await p.locator('#dirAsk').count(): await p.locator('#dirAsk [data-dgo]').click();await p.wait_for_timeout(500)
    a=await p.evaluate("()=>!!(CORE._page.st.get().shots[2].dolls||{}).a");ok('مساحة المتصفح مليانة: النتيجة بترجع من المخزن الكبير',a)
    ok('مفيش أخطاء JS',not errs,errs);await br.close()
try: asyncio.run(main())
finally: srv.terminate()
print(f'{sum(R)}/{len(R)}');sys.exit(0 if all(R) else 1)
