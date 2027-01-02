# اختيار اللبس بالقطعة في «تغييرات هنا بس»: زي ما هي / قلعها / لابس بدلها. بيانات وهمية، ومن غير نت
# تشغيل: python3 tools/tests/wear_pick.py
import os,sys,asyncio,subprocess,time
ROOT=os.path.abspath(sys.argv[1]) if len(sys.argv)>1 and sys.argv[1]!="-v" else os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from playwright.async_api import async_playwright
srv=subprocess.Popen(['python3','-m','http.server','8803','-d',ROOT],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);B='http://localhost:8803/';R=[]
def ok(n,c,e=''): R.append(bool(c));print(('PASS ' if c else 'FAIL ')+n,e if not c else '',flush=True)
SET="""async a=>{await CORE.libReady();CORE.lib.chars.push(Object.assign({id:'a1',name:'سالم',img:''},a.c),{id:'a2',name:'منى',look:'قصيرة',costume:'فستان أزرق',img:''});
 const P=CORE._page.st.get(),t=CORE.flow.T[CORE._page.ns][0];P[t]='نص';P.shots=[{sid:'s1',sc:1,dur:4,desc:'سالم واقف',cam:'واسعة من قدام',act:'سالم يرفع إيده',light:'نهار'},{sid:'s2',sc:2,dur:4,desc:'سالم قاعد',cam:'متوسطة من قدام',act:'سالم يرفع إيده',light:'نهار'}];P.cast={chars:['a1','a2'],places:[],props:[],frames:[],ver:{},ov:a.ov||[]};CORE._page.st.save();return 1}"""
L0={'look':'طويل','costume':'قميص أبيض مخطط، بنطلون بني، ساعة يد فضية','lock':'شنب أبيض، قميص أبيض مخطط، نظارة طبية'}
G="""a=>{const c=CORE.lib.chars.find(x=>x.id==='a1');Object.assign(c,{look:'',costume:'',lock:'',op:'',dna:'',img:'',vers:[]},a.c);const P=CORE._page.st.get();P.cast.ver=a.ver||{};P.wear=a.wear?{a1:a.wear}:{};P.cast.ov=a.ov||[];const f=i=>{const l=CORE.sch.video(i).split('\\n'),h=l.find(x=>/^CHAR1 =/.test(x));return {h,c:(h.split('. Clothes: ')[1]||'').split('. Not wearing')[0].split('. The clothes written')[0],n:l.find(x=>/^CHAR1 NEVER/.test(x))||''}};return {a:f(0),b:f(1),w:CORE.sch.warns(P,0).join('\\n'),it:P.cast.ov[0]?CORE.wearItems(P,P.cast.ov[0]):[],ar:CORE.sch.toAr(CORE.sch.video(0)),img:CORE.sch.image(0,'a')}}"""
O=lambda pk=None,text='',sc='',i='o1':dict({'id':i,'who':'chars:a1','sc':sc,'text':text},**({} if pk is None else {'pk':pk}))
async def main():
  async with async_playwright() as pw:
    br=await pw.chromium.launch();errs=[]
    async def page(u,a):
        c=await br.new_context(service_workers='block',viewport={'width':390,'height':844});await c.route(lambda u:not u.startswith('http://localhost'),lambda r:r.abort());p=await c.new_page();p.on('pageerror',lambda e:errs.append(str(e)));p.on('dialog',lambda d:asyncio.ensure_future(d.accept()))
        await p.goto(B+u);await p.wait_for_timeout(1300);await p.evaluate(SET,a);return p
    for ns,n in (('film','الأفلام'),('ad','الإعلانات'),('song','الأغاني'),('doc','الوثائقي')):
        p=await page(ns+'.html',{'c':L0})
        for st in range(8):
            await p.evaluate("i=>{CORE._page.st.get().step=i;CORE._page.render()}",st);await p.wait_for_timeout(120)
            if await p.locator('#ovCard').count(): break
        hid=await p.evaluate("()=>{const r=[];let e=document.querySelector('#ovCard');for(;e;e=e.parentElement){if(e.tagName==='DETAILS'&&!e.open){e.querySelector('summary').click();r.push(e.querySelector('summary').innerText.slice(0,40))}else if(getComputedStyle(e).display==='none')r.push('HIDDEN '+(e.id||e.className)+' '+e.tagName)}return r}");await p.wait_for_timeout(200)
        if '-v' in sys.argv: print(ns,hid)
        await p.locator('[data-ovadd]').click(timeout=4000);await p.wait_for_timeout(250)
        t=await p.locator('#ovCard').inner_text();ok(n+': تغيير جديد بيعرض قطع لبسه',all(x in t for x in ('قميص أبيض مخطط','بنطلون بني','ساعة يد فضية','نظارة طبية')) and 'شنب' not in t,t[:500])
        await p.locator('#ovCard select[aria-label="حالة قميص أبيض مخطط"]').select_option('on');await p.wait_for_timeout(250)
        await p.locator('#ovCard input[data-ovp$="|t"]').first.fill('قميص أزرق')
        await p.locator('#ovCard select[aria-label="حالة نظارة طبية"]').select_option('off');await p.wait_for_timeout(250)
        v=await p.evaluate("()=>PR.shotP(0)+PR.imgP(0)+(CORE.endImgP?CORE.endImgP(0):'')+'##'+CORE.sch.all().map(x=>x.x).join('')");c=[l for l in v.split('\n') if 'CHAR1 = ' in l and 'Clothes' in l]
        ok(n+': الاختيار من الشاشة بيوصل لكل البرومبتات',len(c)>=3 and all('Clothes: قميص أزرق، بنطلون بني، ساعة يد فضية' in l and 'Not wearing here: نظارة طبية' in l and 'أبيض مخطط' not in l for l in c) and 'NEVER CHANGES: شنب أبيض\n' in v,c[:2])
        t=await p.evaluate("()=>{const i=document.querySelector('#ovCard input[data-ovp$=\"|t\"]');return i&&i.value}");ok(n+': المكتوب فاضل في الخانة',t=='قميص أزرق',t)
        w=await p.evaluate("()=>document.documentElement.scrollWidth<=innerWidth+1");ok(n+': مفيش خروج عن عرض الموبايل',w)
        if ns=='film':
            await p.locator('#ovCard').scroll_into_view_if_needed();await p.screenshot(path='/tmp/wear_pick.png')
            await p.wait_for_timeout(700);await p.reload();await p.wait_for_timeout(1300);q=await p.evaluate("()=>CORE._page.st.get().cast.ov[0].pk");ok('بيفضل محفوظ بعد إعادة الفتح',q==[{'g':'قميص أبيض مخطط','s':'on','t':'قميص أزرق'},{'g':'نظارة طبية','s':'off','t':''}],q)
    p=await page('film.html',{'c':L0});g=lambda **k:p.evaluate(G,k)
    e=await g(c=L0,ov=[O([],'بيبص على راجل لابس قميص أزرق بس بنطلون أسود ومن غير نظارة')]);ok('مع الاختيار: الكلام ما بيغيّرش اللبس',e['a']['c'].startswith(L0['costume']) and e['a']['n'].endswith(L0['lock']) and 'بيبص على راجل' in e['a']['h'],e)
    e=await g(c=L0,ov=[O(None,'لابس قميص أزرق')]);ok('تغيير قديم مكتوب كلام: شغال زي ما كان','أبيض مخطط' not in e['a']['c'] and 'لابس قميص أزرق' in e['a']['h'],e)
    e=await g(c=L0,ov=[O([{'x':1,'s':'on','t':'شال أحمر'},{'x':1,'s':'off','t':'الساعة'}])]);ok('قطعة زيادة وقلع قطعة مكتوبة',e['a']['c'].startswith('قميص أبيض مخطط، بنطلون بني') and 'شال أحمر' in e['a']['c'] and 'Not wearing here: الساعة' in e['a']['h'],e)
    e=await g(c=L0,ov=[O([{'g':'قميص أبيض مخطط','s':'on','t':''}])]);ok('«لابس بدلها» من غير كتابة: القطعة تفضل ومعاها تنبيه',e['a']['c'].startswith(L0['costume']) and 'ما كتبتش إيه' in e['w'],e)
    e=await g(c=L0,ov=[O([{'g':'قميص أبيض مخطط','s':'on','t':'قميص أزرق'}],sc='1')]);ok('تغيير في مشهد 1 بس','قميص أزرق' in e['a']['c'] and e['b']['c'].startswith(L0['costume']),e)
    e=await g(c=L0,ov=[O([{'g':'قميص أزرق','s':'on','t':'جاكيت جلد'}],sc='1'),O([{'g':'قميص أبيض مخطط','s':'on','t':'قميص أزرق'}],i='o2')]);ok('تغيير المشهد فوق تغيير العمل كله','جاكيت جلد' in e['a']['c'] and 'قميص' not in e['a']['c'] and 'قميص أزرق' in e['b']['c'] and e['it'][0]=='قميص أزرق',e)
    e=await g(c=dict(L0,costume='بدلة سودا'),ov=[O([{'g':'قميص زيتي','s':'on','t':'قميص أزرق'}])]);ok('لبسه اتغيّر في المكتبة بعد الاختيار: تنبيه','ما بقتش في لبسه' in e['w'] or 'قميص أزرق' in e['a']['c'],e)
    I={'look':'رجل خمسيني أصلع بنضارة دهبي وبالطو أبيض وشنب','img':'data:image/png;base64,AAAA'}
    e=await g(c=I,ov=[O([{'g':'بالطو أبيض','s':'off','t':''}])]);ok('لبس مكتوب في الوصف بس: القطع بتظهر والملامح بتفضل',sorted(e['it'])==sorted(['بالطو أبيض','نضارة دهبي']) and 'أصلع بنضارة دهبي' in e['a']['h'] and 'شنب' in e['a']['h'] and 'Not wearing here: بالطو أبيض' in e['a']['h'] and 'exactly as in the attached reference image' not in e['a']['h'],e)
    e=await g(c={'look':'طويل','img':I['img']},ov=[O([{'x':1,'s':'on','t':'كاب أحمر'}])]);ok('شخصية بصورة من غير لبس مكتوب: باقي لبس الصورة يفضل','as in the attached reference image, with only this change: كاب أحمر' in e['a']['h'] and 'replace the clothes' not in e['a']['h'] and 'زي صورته المرفقة، والتغيير ده بس: كاب أحمر' in e['ar'],e)
    e=await g(c=dict(L0,op='القميص أبيض مخطط دايمًا',dna='شنب أبيض'),ov=[O([{'g':'قميص أبيض مخطط','s':'on','t':'قميص أزرق'}])]);ok('رأيه عكس الاختيار: تنبيه من غير تغيير كلامه','رأيك فيه' in e['w'] and 'القميص أبيض مخطط دايمًا' in await p.evaluate("CORE.sch.video(0)"),e)
    e=await g(c=L0,wear='قميص أخضر',ov=[O([{'g':'قميص أخضر','s':'on','t':'تيشيرت رمادي'}])]);ok('القطع من لبس العمل الفعلي',e['it'][0]=='قميص أخضر' and e['a']['c'].startswith('تيشيرت رمادي') and 'أبيض مخطط' not in e['a']['h']+e['a']['n'],e)
    tx=await p.evaluate("()=>CORE.castTxt(CORE._page.st.get())");ok('باقي الأوامر (التقسيم وغيره) فيها التغيير مكتوب','لابس تيشيرت رمادي بدل قميص أخضر' in tx,tx[:500])
    # اللقطة المعتمدة بترجع للمراجعة لو الاختيار اتغيّر
    r=await p.evaluate("""()=>{const F=CORE.flow,P=CORE._page.st.get();P.cast.ov=[{id:'o1',who:'chars:a1',sc:'',text:'إيده مجروحة',pk:[]}];P.shots.forEach(s=>s.done=true);F.stamp(P);F.refs(P,'film');const k=()=>{F.refs(P,'film');return P.shots.map(s=>F.ok(P,s)).join()};const o=[k()];P.cast.ov[0].pk=[{g:'بنطلون بني',s:'off',t:''}];o.push(k());P.cast.ov[0].pk=[];o.push(k());delete P.cast.ov[0].pk;o.push(k());return o}""");ok('اختيار قطعة بيرجّع اللقطات المعتمدة للمراجعة، والرجوع بيرجّعها',r==['true,true','false,false','true,true','false,false'],r)
    # ---------- مراجعة Dot على 601b2cb ----------
    W='قميص أبيض مخطط';pk=lambda t,g=W:[{'g':g,'s':'on' if t else 'off','t':t}]
    r=await p.evaluate("""a=>{const F=CORE.flow,P=CORE._page.st.get(),c=CORE.lib.chars.find(x=>x.id==='a1');Object.assign(c,a.c);P.wear={};P.cast.ov=a.ov;const fr=()=>P.shots.forEach(s=>{s.done=true;delete s.ap;delete s.tp});fr();F.stamp(P);F.refs(P,'film');fr();F.stamp(P);F.refs(P,'film');const k=()=>{F.refs(P,'film');return [P.shots.map(s=>F.ok(P,s)).join(),...[0,1].map(i=>(CORE.sch.video(i).match(/قميص (أحمر|أزرق)/g)||[]).filter((x,i,l)=>l.indexOf(x)===i).join())]};const o=[k()];P.cast.ov[0].sc='';o.push(k());P.cast.ov[0].sc='1';o.push(k());P.cast.ov.reverse();o.push(k());return o}""",{'c':dict(L0,op='',dna='',img=''),'ov':[O(pk('قميص أحمر'),sc='1'),O(pk('قميص أزرق'),i='o2')]})
    ok('تغيير نطاق الاختيار: اللقطة اللي برومبتها اتغيّر بس ترجع للمراجعة',r[0]==['true,true','قميص أحمر','قميص أزرق'] and r[1]==['false,true','قميص أزرق','قميص أزرق'] and r[2]==r[0] and r[3]==r[0],r)
    N="()=>CORE.sch.gaps(CORE._page.st.get(),0).filter(x=>x.k==='note').length"
    for base,pks,note,want in ((L0,pk('قميص أزرق'),'لابس قميص أحمر',1),(L0,pk('قميص أزرق'),'من غير النظارة',1),(L0,[],'لابس قميص أحمر',1),(L0,pk('قميص أزرق'),'لابس قميص أزرق',0),(L0,pk('','نظارة طبية'),'من غير النظارة',0),(L0,pk('قميص أزرق'),'قلع القميص الأبيض',0),(L0,pk('قميص أزرق'),'إيده مجروحة',0),(L0,pk('قميص أزرق'),'بيبص على راجل لابس قميص أحمر',0),(L0,pk('قميص أزرق'),'لابس نفس النظارة',0)):
        e=await g(c=base,ov=[O(pks,note)]);n=await p.evaluate(N);ok('ملاحظة «'+note+'» مع الاختيار: '+('بتوقف وتسأل' if want else 'عادية'),n==want and ('قميص أحمر' not in e['a']['c']),[n,e['a']])
    e=await g(c=L0,ov=[O(None,'لابس قميص أحمر'),O(pk('قميص أزرق','قميص أحمر'),sc='1',i='o2')]);ok('تغيير قديم كلام عكس اختيار المشهد: بيسأل',await p.evaluate(N)==1,e['a'])
    e=await g(c=L0,ov=[O(None,'لابس قميص أحمر'),O(pk('','نظارة طبية'),sc='1',i='o2')]);ok('تغيير قديم كلام مالوش علاقة بالاختيار: عادي',await p.evaluate(N)==0 and 'أبيض مخطط' not in e['a']['c'],e['a'])
    # البوابة من الشاشة
    await g(c=L0,ov=[O(pk('قميص أزرق'),'إيده مجروحة ولابس قميص أحمر')]);await p.evaluate("()=>{const P=CORE._page.st.get();Object.assign(P.shots[0],{size:'w',ang:'front',pos:{'سالم':'c'},gz:{'سالم':'fwd'},emoT:{'سالم':'هادي'}});window.__d=0;CORE.sch.ask([0],()=>{window.__d=1})}")
    t=await p.locator('#schSh').inner_text();await p.locator('#schSh [data-q=go]').click();await p.wait_for_timeout(200);a=await p.evaluate("()=>[window.__d,!!document.getElementById('schSh')]");ok('البوابة: «كمّل من غير» ما بتعديش الملاحظة المتعارضة','بتطلب لبس غير اللي اخترته' in t and a==[0,True],[t[:300],a])
    await p.locator('#schSh [data-q=ok]').click();await p.wait_for_timeout(300);a=await p.evaluate("()=>[window.__d,!!document.getElementById('schSh')]");ok('حفظ من غير تصليح: بيسأل تاني',a==[0,True],a)
    await p.locator('#schSh textarea').fill('إيده مجروحة');await p.locator('#schSh [data-q=ok]').click();await p.wait_for_timeout(300);a=await p.evaluate("()=>[window.__d,CORE._page.st.get().cast.ov[0].text,CORE.sch.video(0).includes('قميص أحمر')]");ok('بعد التصليح: بيكمّل والبرومبت نضيف',a==[1,'إيده مجروحة',False],a)
    await g(c=L0,ov=[O(pk('قميص أزرق'),'جنبه راجل لابس قميص أحمر')]);await p.evaluate("()=>{window.__d=0;CORE.sch.ask([0],()=>{window.__d=1})}");await p.locator('#schSh select').first.select_option('ok');await p.locator('#schSh [data-q=ok]').click();await p.wait_for_timeout(300);a=await p.evaluate("()=>[window.__d,CORE._page.st.get().cast.ov[0].text]");n=await p.evaluate(N);await p.evaluate("()=>{CORE._page.st.get().cast.ov[0].text+=' وكاب أحمر'}");ok('«مش عن لبسه»: بيعدّي للنص ده بس',a==[1,'جنبه راجل لابس قميص أحمر'] and n==0 and await p.evaluate(N)==1,[a,n])
    # صورة بس: المشهد بيغلب العمل كله
    M={'look':'طويل','costume':'','lock':'','img':I['img']};K=O([{'x':1,'s':'on','t':'كاب أحمر'}],i='o2')
    e=await g(c=M,ov=[K,O(pk('كاب أزرق','كاب أحمر'),sc='1')]);ok('صورة بس + كاب أحمر للعمل، أزرق للمشهد: الأزرق بس',e['a']['c']=='as in the attached reference image, with only this change: كاب أزرق' and 'كاب أحمر' not in await p.evaluate("PR.shotP(0)+PR.imgP(0)") and 'كاب أحمر' in e['b']['c'],e)
    e=await g(c=M,ov=[K,O(pk('','كاب أحمر'),sc='1')]);v=await p.evaluate("PR.shotP(0)+PR.imgP(0)");ok('صورة بس + قلع الكاب في المشهد: مفيش أي ذكر ليه','كاب أحمر' not in v and 'كاب أحمر' in e['b']['c'],e)
    e=await g(c=M,ov=[K,O([{'x':1,'s':'off','t':'الكاب'}],sc='1')]);v=await p.evaluate("PR.shotP(0)+PR.imgP(0)");ok('نفسها بقطعة مكتوبة «الكاب»','كاب أحمر' not in v,e)
    e=await g(c=M,ov=[O([{'x':1,'s':'off','t':'النظارة'}])]);ok('صورة بس + قلع النظارة: مش «مطابق بالظبط»، وباقي لبس الصورة يفضل','exactly as in the attached' not in e['a']['h'] and 'as in the attached reference image. Not wearing here: النظارة' in e['a']['h'] and 'except the clothes written above' in e['img'],e)
    # فحص عشوائي: المحصلة صح، والبصمة بتتغيّر مع أي تغيّر في البرومبت
    FZ=await p.evaluate("""()=>{let z=7;const R=n=>{z=(z+0x6D2B79F5)|0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)%n},B=['قميص أبيض','بنطلون بني','نظارة طبية'],A=['قميص أزرق','قميص أحمر','جاكيت جلد','كاب أخضر'],P=CORE._page.st.get(),c=CORE.lib.chars.find(x=>x.id==='a1'),bad=[],fp=new Map();let n=0;P.wear={};P.cast.ver={};
      const mk=(sc,L,id)=>{const o={id,who:'chars:a1',sc,text:'',pk:[]},k=1+R(2);for(let q=0;q<k;q++){const I=CORE.wearItems(Object.assign({},P,{cast:Object.assign({},P.cast,{ov:L.concat(o)})}),o);if(R(4)===0||!I.length)o.pk.push({x:1,s:'on',t:A[2+R(2)]});else{const g=I[R(I.length)];if(!o.pk.some(x=>x.g===g))o.pk.push(R(2)?{g,s:'off',t:''}:{g,s:'on',t:A[R(4)]})}}return o};
      for(let t=0;t<1500;t++){const pic=R(3)===0;Object.assign(c,{look:'طويل',costume:pic?'':B.join('، '),lock:pic?'':'شنب، '+B.join('، '),op:'',dna:'',img:pic?'data:image/png;base64,AAAA':''});const W=mk('',[],'w'),S=mk('1',[W],'s');P.cast.ov=R(2)?[W,S]:[S,W];n++;
       /* المتوقع: قايمة بتتطبّق عليها العمليات بالترتيب */
       const ap=(L,o)=>{const Z=L.slice();o.pk.forEach(q=>{if(q.x)Z.push(q.t);else{const i=L.indexOf(q.g);if(i>=0)Z[i]=q.s==='off'?'':q.t}});return [...new Set(Z.filter(Boolean))]},E0=pic?[]:B,E1=ap(E0,W),E2=ap(E1,S);
       [[0,E2],[1,E1]].forEach(([i,E])=>{const v=CORE.sch.video(i),l=v.split('\\n'),h=l.find(x=>/^CHAR1 =/.test(x)),cl=(h.split('. Clothes: ')[1]||'').split('. Not wearing')[0].split('. The clothes written')[0].replace(/^as in the attached reference image(, with only this change: )?/,'').replace(/^exactly as in the attached reference image$/,''),no=(h.split('Not wearing here: ')[1]||'').split('. The clothes')[0],got=cl.split('، ').filter(Boolean).sort().join('|'),want=E.slice().sort().join('|');
        if(got!==want)bad.push(JSON.stringify([W.pk,S.pk,P.cast.ov[0].id])+' لقطة '+(i+1)+' => '+got+' والمتوقع '+want);if(E.some(x=>no.split('، ').includes(x)))bad.push('لابس وقالع: '+h);[...A].filter(x=>!E.includes(x)).forEach(x=>{if(v.includes(x))bad.push('قطعة ملغية: '+x+' في '+h)})});
       P.shots.forEach((s,i)=>{s.done=true;delete s.ap;delete s.tp});CORE.flow.stamp(P);CORE.flow.refs(P,'film');P.shots.forEach((s,i)=>{const k=i+'|'+s.rb+'|'+pic,v=CORE.sch.video(i);if(fp.has(k)&&fp.get(k)!==v)bad.push('بصمة واحدة لبرومبتين مختلفين: '+fp.get(k).match(/CHAR1 =.*/)+' // '+v.match(/CHAR1 =.*/));fp.set(k,v)})}
      return [n,fp.size,bad.length,bad.slice(0,8)]}""");ok('فحص عشوائي ('+str(FZ[0])+' حالة، '+str(FZ[1])+' بصمة): محصلة العمل والمشهد والبصمة',FZ[1]>100 and FZ[2]==0,FZ)
    # تغيير الشخصية من الشاشة بيمسح اختياراتها
    p2=await page('film.html',{'c':L0,'ov':[O(pk('قميص أزرق'))]})
    for st in range(8):
        await p2.evaluate("i=>{CORE._page.st.get().step=i;CORE._page.render()}",st);await p2.wait_for_timeout(120)
        if await p2.locator('#ovCard').count(): break
    await p2.evaluate("()=>{for(let e=document.querySelector('#ovCard');e;e=e.parentElement)if(e.tagName==='DETAILS')e.open=true}");await p2.locator('#ovCard select[data-ov^="who:"]').select_option('chars:a2');await p2.wait_for_timeout(300)
    a=await p2.evaluate("()=>CORE._page.st.get().cast.ov[0]");t=await p2.locator('#ovCard').inner_text();ok('تغيير الشخصية بيمسح الاختيارات ويعرض قطع الجديدة',a['pk']==[] and 'فستان أزرق' in t and 'قميص' not in t.split('لبسه هنا')[1],[a,t[:300]])
    # ---------- مراجعة Dot على 3389f10: تغيير قديم كلام مع تغيير بالاختيار ----------
    r=await p.evaluate("""a=>{const F=CORE.flow,P=CORE._page.st.get(),c=CORE.lib.chars.find(x=>x.id==='a1');Object.assign(c,a.c);P.wear={};P.cast.ver={};P.cast.ov=a.ov;const fr=()=>P.shots.forEach(s=>{s.done=true;delete s.ap;delete s.tp});fr();F.stamp(P);F.refs(P,'film');fr();F.stamp(P);F.refs(P,'film');const k=()=>{F.refs(P,'film');return [P.shots.map(s=>F.ok(P,s)).join(),CORE.sch.video(0).split('\\n').find(x=>/^CHAR1 =/.test(x)).split('. Clothes: ')[1].includes('أبيض مخطط')]};const o=[k()];P.cast.ov[0].pk=[];o.push(k());delete P.cast.ov[0].pk;o.push(k());return o}""",{'c':dict(L0,op='',dna='',img=''),'ov':[O(None,'لابس قميص أحمر'),O(pk('','نظارة طبية'),i='o2')]})
    ok('تحويل ملاحظة كلام لاختيار جنب اختيار تاني: اللقطات ترجع للمراجعة، والرجوع بيرجّعها',r==[['true,true',False],['false,false',True],['true,true',False]],r)
    for old in ('إيده مجروحة','لابس قميص أحمر'):
        e=await g(c=L0,ov=[O(None,old),O([],'من غير النظارة',i='o2')]);q=await p.evaluate("()=>CORE.sch.gaps(CORE._page.st.get(),0).filter(x=>x.k==='note').map(x=>x.id)");ok('ملاحظة «'+old+'» قديمة + اختيار فاضي فيه «من غير النظارة»: بيسأل عن الجديدة بس',q==['o2'],[q,e['a']])
    e=await g(c=L0,ov=[O(None,'لابس قميص أحمر'),O([],'شعره مبلول',i='o2')]);ok('قديمة سليمة + اختيار فاضي سليم: مفيش سؤال',await p.evaluate(N)==0,e['a'])
    FZ=await p.evaluate("""()=>{const P=CORE._page.st.get(),c=CORE.lib.chars.find(x=>x.id==='a1'),T=['','إيده مجروحة','لابس قميص أحمر','من غير النظارة','بيبص على قميص أحمر'],K=[null,[],[{g:'نظارة طبية',s:'off',t:''}],[{g:'قميص أبيض',s:'on',t:'قميص أزرق'}]],V=[],bad=[],fp=new Map();let n=0;Object.assign(c,{look:'طويل',costume:'قميص أبيض، بنطلون بني',lock:'شنب، نظارة طبية',op:'',dna:'',img:''});P.wear={};P.cast.ver={};
      for(const t of T)for(const k of K)for(const sc of ['','1'])V.push({who:'chars:a1',sc,text:t,...(k?{pk:k}:{})});const key=()=>P.shots.map(s=>s.rb),ga=()=>P.shots.map(s=>s.ra);
      for(const a of V)for(const b of V){n++;P.cast.ov=[{id:'a',...a},{id:'b',...b}];P.shots.forEach(s=>{s.done=true;delete s.ap;delete s.tp});CORE.flow.stamp(P);CORE.flow.refs(P,'film');const B=key(),A=ga();[0,1].forEach(i=>{const v=CORE.sch.video(i).split('\\n').filter(x=>/^CHAR1/.test(x)).join(' ');for(const [q,z] of [['rb',B[i]],['ra',A[i]]]){const k=q+i+z;if(fp.has(k)&&fp.get(k)!==v)bad.push(q+': '+fp.get(k)+' // '+v);fp.set(k,v)}});
       const L=P.cast.ov.filter(o=>o.pk&&o.text==='من غير النظارة'),off=P.cast.ov.some(o=>o.pk&&o.pk.some(x=>x.s==='off')),old=P.cast.ov.some(o=>!o.pk&&o.text==='من غير النظارة');if(L.length&&!off&&!old){const G=CORE.sch.gaps(P,0).filter(x=>x.k==='note').map(x=>x.id);if(!L.every(o=>G.includes(o.id)))bad.push('بوابة ناقصة: '+JSON.stringify(P.cast.ov))}}
      return [n,bad.length,bad.slice(0,6)]}""");ok('كل خلطات الكلام القديم مع الاختيار ('+str(FZ[0])+'): بصمة لكل برومبت، وبوابة لكل تعارض',FZ[0]==1600 and FZ[1]==0,FZ)
    # تركيبات: كل قطعة بكل حالة
    FZ=await p.evaluate("""()=>{const B=['قميص أبيض','بنطلون بني','نظارة طبية','حذاء أسود','جاكيت كحلي','ساعة يد فضية','عكاز خشب','white shirt','blue jacket'],J=['، ',' و',' / ','؛ '],bad=[];let n=0;const c=CORE.lib.chars.find(x=>x.id==='a1'),P=CORE._page.st.get();P.cast.ver={};P.wear={};
      for(const j of J)for(let a=0;a<B.length;a++)for(let b=0;b<B.length;b++)for(let d=0;d<B.length;d++){if(a===b||b===d||a===d||j===' و'&&/[a-z]/.test(B[a]+B[b]+B[d]))continue;const L=[B[a],B[b],B[d]],base=L.join(j);Object.assign(c,{look:'أنفه معقوف، طويل',costume:base,lock:'شنب أبيض، '+base,op:'',dna:'',img:''});
       for(const s of ['off','on'])for(const g of L){n++;P.cast.ov=[{id:'o1',who:'chars:a1',sc:'',text:'',pk:[{g,s,t:s==='on'?'شال أحمر':''}]}];const it=CORE.wearItems(P,P.cast.ov[0]);if(it.join('|')!==L.join('|')){bad.push('قطع: '+base+' => '+it.join('|'));continue}
        const l=CORE.sch.video(0).split('\\n'),h=l.find(x=>/^CHAR1 =/.test(x)),cl=(h.split('. Clothes: ')[1]||'').split('. Not wearing')[0],nv=l.find(x=>/^CHAR1 NEVER/.test(x))||'';
        if(cl.includes(g)||nv.includes(g)||L.some(x=>x!==g&&(!cl.includes(x)||!nv.includes(x)))||s==='on'&&!cl.includes('شال أحمر')||s==='off'&&!h.includes('Not wearing here: '+g)||!nv.includes('شنب أبيض')||!h.includes('أنفه معقوف، طويل'))bad.push(base+' '+s+' '+g+' => '+cl+' ## '+nv)}}
      return [n,bad.length,bad.slice(0,10)]}""");ok('كل قطعة بكل حالة ('+str(FZ[0])+' تركيبة)',FZ[0]>5000 and FZ[1]==0,FZ)
    ok('مفيش أخطاء JS',not errs,errs);await br.close()
try: asyncio.run(main())
finally: srv.terminate()
print(f'{sum(R)}/{len(R)}');sys.exit(0 if R and all(R) else 1)
