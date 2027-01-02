# البرومبت والمرفقات من قرار واحد: لبس كل لقطة، البداية والنهاية، حدود المنصة، لغة الحوار (تدقيق Dot على 227). بيانات وهمية ومن غير نت
# تشغيل: python3 tools/tests/prompt_conflicts.py [مجلد نسخة تانية]
import os,sys,asyncio,subprocess,time
ROOT=os.path.abspath(sys.argv[1]) if len(sys.argv)>1 else os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from playwright.async_api import async_playwright
srv=subprocess.Popen(['python3','-m','http.server','8841','-d',ROOT],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);B='http://localhost:8841/';R=[]
def ok(n,c,e=''): R.append(bool(c));print(('PASS ' if c else 'FAIL ')+n,str(e)[:1500] if not c else '',flush=True)
SET="""async()=>{await CORE.libReady();const I=x=>'data:image/jpeg;base64,'+btoa(x.repeat(1500));window.I=I;const C=CORE;
 C.lib.chars.push({id:'a1',name:'سالم',look:'راجل طويل',costume:'قميص أبيض',img:I('s')},{id:'a2',name:'منى',look:'ست قصيرة',costume:'فستان أخضر',img:I('m')});C.lib.places.push({id:'p1',name:'الصالة',desc:'صالة قديمة',img:I('h')},{id:'p2',name:'الشارع',desc:'شارع زحمة',img:I('r')});
 const P=C._page.st.get();P[C.flow.T[C._page.ns][0]]='نص';P.lang='eg';P.cast={chars:['a1','a2'],places:['p1','p2'],props:[],frames:[],ver:{},ov:[{id:'o',who:'chars:a1',sc:'2',text:'',pk:[{g:'قميص أبيض',s:'on',t:'قميص أزرق'}]}]};
 P.shots=[{sid:'s1',sc:1,dur:4,desc:'سالم قاعد في الصالة مع منى',cam:'واسعة',act:'سالم يقوم',light:'نهار',props:'كوباية'},{sid:'s2',sc:2,dur:4,desc:'سالم ماشي في الشارع',cam:'واسعة',act:'سالم يمشي',light:'ليل',props:'شنطة'}];
 const L=C.myPlats();L.push({id:'zz',name:'ZZ',max:5,lang:'en',start:true,end:true,refs:2,neg:'line',notes:''},{id:'ns',name:'NS',max:10,lang:'en',start:false,end:true,refs:2,neg:'line',notes:''},{id:'ne',name:'NE',max:10,lang:'en',start:true,end:false,refs:1,neg:'line',notes:''});localStorage.setItem('hs_vplats',JSON.stringify(L));
 window.T=v=>C.setTarget('v',v);T('kling');window.pr=i=>PR.shotP(i);window.vf=async i=>{const r=await C.videoFiles(P,i);return {f:r.files.map(f=>f.name),n:r.notes.join('\\n')}};C._page.st.save();C._page.render();return 1}"""
async def main():
  async with async_playwright() as pw:
    br=await pw.chromium.launch();errs=[]
    async def page(ns):
        c=await br.new_context(service_workers='block');await c.route(lambda u:not u.startswith('http://localhost'),lambda r:r.abort());p=await c.new_page();p.on('pageerror',lambda e:errs.append(str(e)));p.on('dialog',lambda d:asyncio.ensure_future(d.accept()));await p.goto(B+ns+'.html');await p.wait_for_timeout(1300);await p.evaluate(SET);return p
    J=lambda p,s,a=None:p.evaluate(s,a)
    for ns in ('film','ad','song','doc'):
        p=await page(ns)
        # 1) الأمر المجمّع
        x=await J(p,"()=>CORE.sch.all().map(a=>a.x)");t=x[0];head,a,b=t.split('SHOT 1 (')[0],t.split('SHOT 1 (')[1].split('SHOT 2 (')[0],t.split('SHOT 2 (')[1].split('[RULES]')[0]
        ok(ns+': المجمّع: كل لقطة بلبسها، والراس ما بيثبّتش لبس','أبيض' not in head and 'أزرق' not in head and 'Clothes: قميص أبيض' in a and 'أزرق' not in a and 'Clothes: قميص أزرق' in b and 'Clothes: قميص أبيض' not in b,t)
        ok(ns+': المجمّع: الشخصيات والمكان والأغراض والإضاءة جوه لقطتهم','PLACE IN THIS SHOT: الصالة' in a and 'PLACE IN THIS SHOT: الشارع' in b and 'PEOPLE IN THIS SHOT: CHAR1, CHAR2' in a and 'PEOPLE IN THIS SHOT: CHAR1\n' in b and 'كوباية' in a and 'شنطة' in b and 'LIGHT IN THIS SHOT: نهار' in a and 'شنطة' not in head,t)
        ok(ns+': القواعد ما بتعكسش التغيير','Inside each shot: same faces' in t and 'clothes changing inside a shot' in t and 'from the first frame to the last' not in t,t[-900:])
        ok(ns+': الشخصية اللي لبسها ثابت في الراس مرة واحدة',head.count('فستان أخضر')==1 and 'فستان' not in a,head)
        await J(p,"()=>{const P=CORE._page.st.get();P.cast.ov=[];P.shots[1]=Object.assign({},P.shots[0],{sid:'s2'})}");t=(await J(p,"()=>CORE.sch.all().map(a=>a.x)"))[0];ok(ns+': لقطتين زي بعض: الراس زي ما كان، ومن غير سطور زيادة','Clothes: قميص أبيض' in t.split('SHOT 1 (')[0] and 'IN THIS SHOT' not in t and 'from the first frame to the last' in t,t)
        # 3) اللبس مع المرجع
        p=await page(ns)
        for v in ('sd25','toolshus','zz'):
            await J(p,"v=>T(v)",v);r1,r2=await J(p,"()=>vf(0)"),await J(p,"()=>vf(1)");t=await J(p,"()=>pr(1)")
            ok(ns+' '+v+': اللبس المتغيّر: المرجع للوش بس، واللبس زي المكتوب','Do NOT copy its clothes' in r2['n'] and 'سالم only: same face, hair and clothes.' not in r2['n'] and 'Keep every character identical to' not in t,(r2,t[-300:]))
            ok(ns+' '+v+': اللبس زي الصورة: المرجع زي ما هو','Do NOT copy' not in r1['n'] and 'EXCEPTION' not in r1['n'],r1)
        # 4) مصدر البداية
        await J(p,"()=>{T('kling');const s=CORE._page.st.get().shots[1];s.img=I('o');s.imgMode='last'}");L='last frame of the previous shot';AR='آخر كادر من اللقطة السابقة'
        r=await J(p,"async()=>{const P=CORE._page.st.get();return [pr(1),(await vf(1)).f,window.imgBadge(1),(CORE.startSrc?CORE.startSrc(P,1).k:'')]}");ok(ns+': صورة خاصة مع «آخر كادر»: البرومبت والمرفق والمؤشر متفقين',L not in r[0] and AR not in r[0] and 'exact first frame of this shot' in r[0] and r[1][0].startswith('start-shot2') and 'صورة بداية خاصة' in r[2] and r[3]=='own',r)
        await J(p,"()=>{const s=CORE._page.st.get().shots[1];CORE.markLast&&CORE.markLast(s)}");r=await J(p,"()=>[pr(1),window.imgBadge(1)]");ok(ns+': آخر كادر متسحب فعلًا: بيقول كده',L in r[0] and 'آخر كادر' in r[1],r)
        r=await J(p,"()=>{const s=CORE._page.st.get().shots[1];s.img=I('q');return pr(1)}");ok(ns+': بدّلها بصورة تانية: رجعت خاصة',L not in r,r[:200])
        r=await J(p,"async()=>{const P=CORE._page.st.get(),s=P.shots[1];delete s.img;s.imgMode='last';const a=pr(1),b=window.imgBadge(1);P.shots[0].fm='end';P.shots[0].endImg=I('e');return [a,b,(CORE.startSrc?CORE.startSrc(P,1).k:''),(await vf(1)).n]}");ok(ns+': من غير صورة ومستنية آخر كادر، وبعدها نهاية اللي قبلها',L in r[0] and 'خد آخر كادر' in r[1] and r[2]=='prev' and 'approved end frame' in r[3],r)
        r=await J(p,"async()=>{const P=CORE._page.st.get(),s=P.shots[1];T('ns');const a=pr(1),b=await vf(1);s.contLock=1;s.img=I('o');const c=pr(1),d=await vf(1);return [a,b.n,b.f.join(),c,d.f.join()]}");ok(ns+': منصة من غير صورة بداية: مفيش «مرفقة» ومفيش ملف بداية',all('attached first image' not in x and 'attached frame' not in x and 'صورة البداية المرفقة' not in x for x in (r[0],r[3])) and 'start frame' not in r[1] and 'start-shot' not in r[2]+r[4] and 'end of the previous shot' in r[0],r)
        # 2) النهاية من اللي بعدها
        p=await page(ns);await J(p,"()=>{T('zz');CORE._page.st.get().shots[1].img=I('o')}");r=await J(p,"()=>vf(0)");ok(ns+': مشهد تاني: بدايته مش نهاية دي',not any('end' in f for f in r['f']) and 'END FRAME' not in r['n'],r)
        await J(p,"()=>{const P=CORE._page.st.get(),s=P.shots[1];s.sc=1;s.desc='سالم ماشي في الصالة';P.cast.ov=[]}");r=await J(p,"()=>vf(0)");ok(ns+': تكملة في نفس المشهد: بدايتها نهاية دي','end-shot1.jpg' in r['f'],r)
        await J(p,"()=>{CORE._page.st.get().shots[1].imgMode='new'}");r=await J(p,"()=>vf(0)");ok(ns+': نفس المشهد بقطع لصورة جديدة: لأ','end-shot1.jpg' not in r['f'],r)
        # 5) حدود المنصة
        r=await J(p,"async()=>{const P=CORE._page.st.get(),s=P.shots[0];P.shots[1].sc=2;T('zz');const a=CORE.sch.all().map(x=>x.x.match(/([\\d.]+) seconds in total/)[1]);s.dur=12;const g=CORE.sch.gaps(P,0).filter(x=>x.k==='dur');return [a,g.length&&g[0].stop,g.length&&g[0].mx,pr(0)]}");ok(ns+': المجمّع على حد 5 ث: كل جزء في الحد',r[0]==['4','4'],r[0]);ok(ns+': لقطة 12 ث على 5: بيوقف ويسأل، ومفيش «اختصر الحركة»',r[1]==1 and r[2]==5 and 'القصوى' not in r[3] and 'اختصر' not in r[3],r[1:])
        r=await J(p,"()=>{const P=CORE._page.st.get(),s=P.shots[0],q=()=>CORE.sch.gaps(P,0).filter(x=>x.k==='dur').length,o=[];T('any');o.push(q());T('sd25');o.push(q());T('kling');o.push(q());s.durOk='kling|12';o.push(q());s.dur=13;o.push(q());s.crew={on:1};o.push(CORE.sch.gaps(P,0).map(x=>x.k).join());s.crew=null;return o}");ok(ns+': الحد حسب المنصة، و«سيبها» للمدة دي بس، ولقطة الطاقم كمان',r==[0,0,1,0,1,'dur'],r)
        r=await J(p,"async()=>{const P=CORE._page.st.get(),s=P.shots[0];s.dur=4;s.fm='end';s.endImg=I('e');s.endDesc='سالم واقف';T('ne');const a=await vf(0),t=pr(0),w=CORE.sch.warns(P,0).join('|');T('zz');const b=await vf(0),t2=pr(0);return [a.f,t,w,b.f,t2]}");ok(ns+': منصة من غير صورة نهاية: ما بتتبعتش وما بتتقالش «مرفقة»، وبينبّه',not any('end' in f for f in r[0]) and 'صورة النهاية المرفقة' not in r[1] and 'سالم واقف' in r[1].replace('CHAR1','سالم') and 'مش بتاخد صورة نهاية' in r[2] and 'end-shot1.jpg' in r[3] and 'صورة النهاية المرفقة' in r[4],r)
        ok(ns+': المراجع الزيادة عن حد المنصة بيتقال عليها','بتاخد 1 صورة مرجع' in r[2] and 'منى' in r[2],r[2])
        # 6) لغة الحوار
        if ns!='song':
            r=await J(p,"""()=>{const P=CORE._page.st.get(),s=P.shots[0],C=CORE,c=C.lib.chars,o=[];s.fm='';s.endImg='';T('sd25');const go=(l,lang)=>{s.lyric=l;P.lang=lang||'eg';const t=pr(0);o.push([(t.match(/^DIALOGUE.*$/m)||[''])[0],(t.match(/ If there is spoken.*?\\.| The spoken words.*?\\./)||[''])[0],t])};
             go('سالم: إزيك');go('سالم: Hello my friend');go('سالم: كيف حالك','fusha');c.find(x=>x.id==='a1').dialect='shami';go('سالم: كيفك');go('سالم: كيفك\\nمنى: إزيك');c.find(x=>x.id==='a1').dialect='';go('الراوي: كان يا ما كان','mix');go('الراوي: كان يا ما كان\\nسالم: إزيك');return o}""")
            ok(ns+': مصري: السطر زي ما كان بالحرف',r[0][0]=='DIALOGUE (Egyptian Arabic, spoken exactly as written, only the named speaker moves their lips):' and r[0][1]==' If there is spoken dialogue, it is Egyptian Arabic, spoken exactly as written, with matching lip movement.',r[0][:2])
            ok(ns+': جملة إنجليزي: مش مصري، والكلام بالحرف','Egyptian' not in r[1][0]+r[1][1] and 'says: "Hello my friend"' in r[1][2],r[1][:2]);ok(ns+': فصحى من إعدادات العمل','Modern Standard' in r[2][0] and 'Modern Standard' in r[2][1],r[2][:2]);ok(ns+': لهجة الشخصية بتغلب','Levantine' in r[3][0],r[3][:2])
            ok(ns+': لهجتين: كل جملة بلغتها','CHAR1 (Levantine Arabic) says: "' in r[4][2] and 'CHAR2 (Egyptian Arabic) says: "' in r[4][2],r[4][:2]);ok(ns+': راوي بس: محدش بيحرك بقه','off-screen narrator in Modern Standard' in r[5][1] and 'nobody on screen' in r[5][1],r[5][:2]);ok(ns+': راوي ومتكلم مع بعض','for the visible speaker only' in r[6][1],r[6][:2])
            r=await J(p,"()=>{const P=CORE._page.st.get();P.shots[0].lyric='سالم: Hello my friend';return CORE.sch.toAr(PR.shotP(0))}");ok(ns+': المراجعة بالعربي','الحوار (بلغته المكتوبة):' in r and 'DIALOGUE' not in r,r)
        b=await J(p,"()=>CORE.sb.boardP(CORE._page.st.get())");ok(ns+': اللوحة: الإضاءة لكل كادر لوحده','نفس العالم والإضاءة' not in b and 'الإضاءة: نهار' in b and 'الإضاءة: ليل' in b,b[-500:])
    # البوابة بالضغط الحقيقي
    p=await page('film');await J(p,"()=>{const P=CORE._page.st.get(),s=P.shots[0];T('zz');Object.assign(s,{dur:12,size:'wide',ang:'eye'});window.__n=0;const b=document.createElement('button');b.dataset.schall='1';b.id='tB';b.textContent='x';b.style.cssText='position:fixed;top:0;left:0;z-index:99999;width:60px;height:40px';document.body.appendChild(b)}")
    await p.click('#tB');await p.wait_for_timeout(400);t=await p.evaluate("()=>document.body.innerText");n0='مدة اللقطة 12 ث' in t;await p.click('[data-q=go]');await p.wait_for_timeout(200);n1=await p.locator('[data-q=go]').count();await J(p,"()=>{const q=[...document.querySelectorAll('select')].find(s=>[...s.options].some(o=>o.value==='fit'));q.value='fit'}");await p.click('[data-q=ok]');await p.wait_for_timeout(400);d=await J(p,"()=>CORE._page.st.get().shots[0].dur");ok('البوابة: بيسأل، و«كمّل» ما بتعديش، و«خلّيها 5» بتتطبق',n0 and n1==1 and d==5,(n0,n1,d))
    ok('مفيش أخطاء JS',not errs,errs);await br.close()
try: asyncio.run(main())
finally: srv.terminate()
print(f'{sum(R)}/{len(R)}');sys.exit(0 if all(R) else 1)
