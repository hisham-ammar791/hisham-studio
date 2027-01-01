# الرئيسية الجديدة: عمل جديد بمساراته، وأعمالي، والاستكمال برقم العمل
# تشغيل: python3 tools/tests/home.py [مجلد نسخة تانية]
import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.dont_write_bytecode=True;sys.path.insert(0,HERE);ROOT=os.path.abspath(sys.argv[1]) if len(sys.argv)>1 else os.path.dirname(os.path.dirname(HERE))
from fake_drive import *;import subprocess,time
from playwright.async_api import async_playwright
srv=subprocess.Popen(['python3','-m','http.server','8784','-d',ROOT],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);B='http://localhost:8784/';R=[]
def ok(n,c,e=''): R.append(bool(c));print(('PASS ' if c else 'FAIL ')+n,e if not c else '')
OLD=['trail.html','map.html','agency.html','ebda3.html','workflow.html','execute.html?from=home','reference.html','series.html','content.html?tab=5','misc.html','library.html','film.html','ad.html','adm.html','director.html','game.html','refs.html','song.html','wa.html','content.html','doc.html','song-fix.html','montage.html','files.html','fest.html','guide.html']
CUR="(()=>{const P=CORE._page.st.get();return JSON.parse(JSON.stringify(P))})()"
CARDS="[...document.querySelectorAll('#wkL .wk2')].map(x=>({w:x.dataset.wid,s:x.dataset.src,t:x.innerText,h:x.querySelector('a.p').getAttribute('href')}))"
async def main():
  async with async_playwright() as pw:
    br=await pw.chromium.launch();errs=[];D=Drive()
    async def dev(tok=True):
        c=await br.new_context(service_workers='block',viewport={'width':360,'height':740},has_touch=True)
        await c.route(lambda u:not u.startswith('http://localhost'),lambda r:D(r,'A') if 'googleapis.com' in r.request.url and 'drive' in r.request.url else r.abort())
        if tok: await c.add_init_script("sessionStorage.setItem('hs_gd_tok',JSON.stringify({tok:'x',exp:Date.now()+36e5}))")
        p=await c.new_page();p.on('pageerror',lambda e:errs.append(str(e)));p.on('dialog',lambda d:asyncio.ensure_future(d.accept()));return p
    async def go(p,u,t=900): await p.evaluate("window.CORE&&(CORE._leaving=true)");await p.goto(B+u);await p.wait_for_timeout(t)
    async def ask(p,k='go'):
        for _ in range(12):
            if await p.locator(f'[data-k="{k}"]').count(): await p.click(f'[data-k="{k}"]');return True
            await p.wait_for_timeout(100)
        return False
    async def new(p,t,fr,name,txt='',sub='',goal='',k='go',js=''):
        await go(p,'index.html');await p.tap('.big');await p.tap(f'#nType [data-k={t}]')
        if sub: await p.tap(f'#nSub [data-k={sub}]')
        await p.tap(f'#nFrom [data-k={fr}]');await p.fill('#nName',name)
        if txt: await p.fill('#nTxt',txt)
        if goal: await p.fill('#nGoal',goal)
        await p.tap('#nGo');await p.wait_for_function("window.CORE&&CORE._page");
        if js: await p.evaluate(js)
        await p.wait_for_timeout(500);await ask(p,k);await p.wait_for_timeout(2000);return await p.evaluate(CUR)
    p=await dev()
    # الرئيسية
    await p.goto(B+'index.html');await p.wait_for_timeout(1200)
    v=await p.evaluate("[...document.querySelectorAll('main a')].filter(a=>a.offsetParent).map(a=>a.getAttribute('href'))");ok('الرئيسية: بداية، الأقسام الستة، أعمالي، المكتبة، الأدوات',v==['#new','film.html','ad.html','song.html','doc.html','content.html','montage.html','dashboard.html','library.html','#tools'],v)
    a=await p.evaluate("[...document.querySelectorAll('a')].map(a=>a.getAttribute('href'))");m=[x for x in OLD if x not in a];ok('كل روابط الرئيسية القديمة موجودة',not m,m)
    i=await p.evaluate("['bkDrive','bkDriveIn','bkOut','bkIn','bkMedia','gptIn','gptSave','roleCard','dash','mapCard','agClient','todayCard'].filter(x=>!document.getElementById(x))");ok('النسخ والإعدادات موجودين',not i,i)
    await p.tap('a[href="#tools"]');await p.wait_for_timeout(300);t1=await p.evaluate("document.querySelector('[data-v=tools]').offsetParent!==null&&document.querySelector('[data-v=home]').hidden");await p.go_back();await p.wait_for_timeout(400);ok('زرار الرجوع بيرجّع من الأدوات للرئيسية',t1 and await p.evaluate("!document.querySelector('[data-v=home]').hidden"))
    await go(p,'index.html#bkCard');ok('رابط النسخة الاحتياطية القديم لسه بيوصل',await p.evaluate("document.getElementById('bkCard').offsetParent!==null"))
    await go(p,'index.html#new');await p.tap('#nGo');await p.wait_for_timeout(200);ok('من غير اسم: رسالة ومفيش انتقال','index' in p.url and 'اسم' in await p.inner_text('#nErr'))
    # المسارات
    f=await new(p,'film','idea','المقعد الفارغ','أب عجوز وكرسي فاضي',goal='قيمة الأهل');ok('فيلم من فكرة: وصل للمحرر ببياناته',f['wname']=='المقعد الفارغ' and f['idea']=='أب عجوز وكرسي فاضي' and f['goal']=='قيمة الأهل' and f['aspect']=='9:16' and f['sec']==60 and f['wid'] and not f['script'],f)
    ok('الهدف داخل في أمر الكتابة','هدف العمل: قيمة الأهل' in await p.evaluate("PR.write()"))
    TX='مشهد 1: ميدو ماسك سنته\n\nمشهد 2: يرميها للشمس  '
    g=await new(p,'ad','text','أمنية ميدو',TX,sub='video');ok('إعلان من نص جاهز: النص زي ما هو ومن غير فكرة',g['script']==TX.strip() and g['kind']=='video' and g['sec']==30 and not g['idea'] and 'film' not in p.url,g)
    await p.evaluate("()=>{const P=CORE._page.st.get();P.script='اتغيّر';CORE._page.st.save()}");await p.tap('[data-w=src0]');await p.wait_for_timeout(300);t=await p.evaluate("[...document.querySelectorAll('textarea')].map(x=>x.value).join('|')");ok('النص الأصلي محفوظ بعد التعديل','يرميها للشمس' in t and (await p.evaluate(CUR))['src0']==TX.strip());
    h=await new(p,'film','text','المقعد الفارغ','مشهد 1 داخلي بيت ليل، كرسي فاضي');ok('عمل تاني بنفس الاسم: رقم جديد',h['wid']!=f['wid'])
    q=await new(p,'ad','media','إعلان من صور');fr=p.frame_locator('iframe[title="ملفات العمل"]');n=await fr.locator('input[type=file][data-add=all]').count();ok('مادة جاهزة: ملفات العمل فتحت وفيها رفع',n==1 and q['start']=='media',n)
    await fr.locator('input[type=file][data-add=all]').set_input_files({'name':'a.mp3','mimeType':'audio/mpeg','buffer':b'xx'});await p.wait_for_timeout(1200)
    # أعمالي
    await go(p,'dashboard.html',1600);L=await p.evaluate(CARDS);by={x['w']:x for x in L};ok('أعمالي: الأربعة ظاهرين مرة واحدة',len(L)==4 and set(by)=={f['wid'],g['wid'],h['wid'],q['wid']},[(x['w'],x['s']) for x in L])
    ok('الاسمين المتشابهين برقمين مختلفين',all('رقم '+w[-4:] in by[w]['t'] for w in (f['wid'],h['wid'])) and 'رقم' not in by[g['wid']]['t'])
    ok('التالي: أول ناقص حقيقي','اكتب السيناريو' in by[f['wid']]['t'] and 'راجع السيناريو' in by[h['wid']]['t'] and 'راجع المواد' in by[q['wid']]['t'] and '1 ملف' in by[q['wid']]['t'],[x['t'] for x in L])
    # استكمال
    async def cont(p,w,k='go'):
        await go(p,'dashboard.html',1500);await p.tap(f'.wk2[data-wid="{w}"] a.p');await p.wait_for_function("window.CORE&&CORE._page");await p.wait_for_timeout(600);x=await ask(p,k);await p.wait_for_timeout(1500);return await p.evaluate(CUR)
    x=await cont(p,f['wid']);y=await cont(p,h['wid']);z=await cont(p,f['wid']);ok('استكمال عملين بنفس الاسم رايح جاي: كل واحد ببياناته',x['wid']==z['wid']==f['wid'] and x['idea']==f['idea'] and not x['script'] and y['wid']==h['wid'] and y['script']==h['script'],[x['wid'],y['wid'],z['wid']])
    x=await cont(p,h['wid'],'x');ok('إلغاء عند التبديل: العمل الحالي زي ما هو',x['wid']==f['wid'],x['wid'])
    await go(p,'film.html?resume=w-unknown',1800);ok('رقم مش موجود: ما بيفتحش عمل مكانه، وبيقول',(await p.evaluate(CUR))['wid']==f['wid'] and 'مش كامل' in await p.inner_text('#coreToast'))
    # سجل النسخ المليان ما يضيّعش عمل
    await p.evaluate("async()=>{const s=CORE._page.st;for(let i=0;i<45;i++){s.get().idea='تعديل '+i;await s.snap('يدوي',true)}}");n=await p.evaluate("CORE._page.st.hist().length");x=await cont(p,h['wid']);ok('45 نسخة من عمل واحد: العمل التاني لسه بيرجع كامل',x['wid']==h['wid'] and x['script']==h['script'] and n<=20,n)
    # فشل
    k=await p.evaluate(CUR);x=await new(p,'film','idea','يفشل',k='go',js="()=>{Storage.prototype.setItem=function(){throw new DOMException('q','QuotaExceededError')};IDBObjectStore.prototype.put=function(){throw new DOMException('q','QuotaExceededError')}}");ok('التخزين مليان: ما بدأش عمل جديد والقديم زي ما هو',x['wid']==k['wid'] and x['script']==k['script'],x['wname']);await p.reload();await p.wait_for_timeout(1200);ok('وبعد إعادة الفتح كمان',(await p.evaluate(CUR))['wid']==k['wid'])
    x=await new(p,'film','idea','يتلغي',k='x');ok('إلغاء البداية: العمل الحالي زي ما هو',x['wid']==k['wid'],x['wname'])
    # المحركات التانية
    s=await new(p,'song','text','غنوة','يا ليل');d=await new(p,'doc','idea','حلقة','الأهرامات');c=await new(p,'content','idea','بوست','نصيحة');mm=await new(p,'montage','media','تجميعة');ok('أغنية ووثائقي ومحتوى ومونتاج بيفتحوا بالبيانات',s['lyrics']=='يا ليل' and d['topic']=='الأهرامات' and c['idea']=='نصيحة' and c['goal']=='aware' and mm['wname']=='تجميعة',[s['lyrics'],d['topic'],c['idea'],mm['wname']])
    # Drive
    await go(p,'film.html',1500);await p.tap('[data-w=save]');await p.wait_for_timeout(1000);cur=await p.evaluate(CUR)
    D.F['d1']={'id':'d1','trashed':False,'born':0,'name':'film - المقعد الفارغ.json','modifiedTime':D.tm(),'headRevisionId':'r','size':'9','data':json.dumps({'wname':'المقعد الفارغ','script':'من Drive','shots':[]}),'appProperties':{'hs':'film','name':'المقعد الفارغ'}}
    await go(p,'dashboard.html',2500);L=await p.evaluate(CARDS);dr=[x for x in L if x['s']=='drive'];me=[x for x in L if x['w']==cur['wid']]
    ok('Drive: نفس العمل كارت واحد، والقديم من غير رقم لوحده',len(me)==1 and '✓ محفوظ على الجهاز وDrive' in me[0]['t'] and len(dr)==1 and 'من غير رقم' in dr[0]['t'] and 'هتظهر لما تفتحه' in dr[0]['t'],[me,dr])
    b=await dev();await b.goto(B+'dashboard.html');await b.wait_for_timeout(2500);L=await b.evaluate(CARDS);ok('جهاز جديد: أعمال Drive ظاهرة من غير ادعاء إنها محمّلة',len(L)==2 and all(x['s']=='drive' and '?open=' in x['h'] for x in L),L)
    await b.tap(f'.wk2[data-wid="{cur["wid"]}"] a.p');await b.wait_for_timeout(2500);x=await b.evaluate(CUR);ok('وبتتفتح برقمها',x['wid']==cur['wid'] and x['script']==cur['script'])
    # وسائط بس
    await go(p,'film.html',1200);await p.evaluate("async()=>{await WF.putWork({id:'wmedia',ns:'film',name:'وسائط',t:Date.now(),script:'نص',shots:[]});const g=CORE._page.st.get()}");await go(p,'dashboard.html',1800);x=[x for x in await p.evaluate(CARDS) if x['w']=='wmedia'];ok('سجل وسائط بس: بيقول النص الكامل مش هنا، وبيفتح الملفات',x and 'النص الكامل مش' in x[0]['t'] and x[0]['h'].startswith('files.html'),x)
    await p.fill('#wkQ','ميدو');n=await p.locator('#wkL .wk2').count();await p.fill('#wkQ','');await p.select_option('#wkT','song');n2=await p.locator('#wkL .wk2').count();ok('البحث والنوع',n==1 and n2==1,[n,n2])
    w=[]
    for u in ('index.html','index.html#new','index.html#tools','dashboard.html'):
        await go(p,u,900)
        if 'tools' in u: await p.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)")
        w.append(await p.evaluate("document.documentElement.scrollWidth-innerWidth"))
    ok('مفيش تمرير أفقي على 360',max(w)<=0,w);ok('مفيش أخطاء JavaScript',not errs,errs[:3]);await br.close()
try: asyncio.run(main())
finally: srv.kill()
print(sum(R),'/',len(R));sys.exit(0 if R and all(R) else 1)
