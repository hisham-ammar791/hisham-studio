# الدخول من أي مرحلة، والمطلوب في الآخر، واللقطة المتغيّرة بس (PR-B). بيانات وهمية
# تشغيل: python3 tools/tests/entry.py
import os,sys,json,asyncio,subprocess,time
ROOT=os.path.abspath(sys.argv[1]) if len(sys.argv)>1 else os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from playwright.async_api import async_playwright
srv=subprocess.Popen(['python3','-m','http.server','8798','-d',ROOT],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);B='http://localhost:8798/';R=[]
def ok(n,c,e=''): R.append(bool(c));print(('PASS ' if c else 'FAIL ')+n,e if not c else '',flush=True)
SH=lambda n,**k:[dict({'sid':'s%d'%i,'dur':4,'desc':'مشهد %d'%i,'cam':'متوسطة','act':'يمشي'},**k) for i in range(n)]
CS=lambda *c:{'chars':list(c),'places':[],'props':[],'frames':[],'ver':{}}
D={'d':'x'};NA={'na':1}
async def main():
  async with async_playwright() as pw:
    br=await pw.chromium.launch();errs=[]
    async def dev(ls=None,u=None):
        c=await br.new_context(service_workers='block',viewport={'width':360,'height':740},has_touch=True);await c.route(lambda u:not u.startswith('http://localhost'),lambda r:r.abort())
        p=await c.new_page();p.on('pageerror',lambda e:errs.append(str(e)));p.on('dialog',lambda d:asyncio.ensure_future(d.accept()))
        await p.goto(B+'fest.html');await p.evaluate("m=>{for(const k in m)localStorage.setItem(k,JSON.stringify(m[k]))}",ls or {})
        if u: await p.goto(B+u);await p.wait_for_timeout(1500)
        return p
    p=await dev(None,'map.html')
    async def ev(ns,**P): f=await p.evaluate("([n,P])=>{const f=CORE.flow.eval(n,P);return f&&{k:f.k,a:f.act,t:f.title,g:f.g,r:f.r,d:f.d,o:f.out}}",[ns,dict({'wid':'w','wname':'ت'},**P)]);return f
    at=lambda f:f['k']+':'+f['a']
    # ---- نقط البداية
    T=[('فكرة بس','film',dict(idea='ف'),'G1:write'),('سيناريو جاهز','film',dict(script='نص'),'G1:okText'),('شخصيات وأماكن بس','film',dict(cast=CS('c1')),'G2:okCast'),
     ('شخصيات معتمدة: المطلوب ملخص المشاهد','film',dict(cast=CS('c1'),gates={'G2':D}),'G1:write'),('Shot List كاملة','film',dict(shots=SH(3)),'G3:okPlan'),
     ('Shot List معتمدة من غير شخصيات: المرجع بس','film',dict(shots=SH(3),gates={'G3':D}),'G2:cast'),('ولو كل لقطة ليها صورتها: على الاختبار','film',dict(shots=SH(3,img='x'),gates={'G3':D}),'G4:test'),
     ('لقطات بفيديوهاتها، حتى لو خاناتها ناقصة','film',dict(shots=[{'sid':'a','desc':'x','okVid':'v1'},{'sid':'b','okVid':'v2'}]),'G6:cut'),('متعلّمة «تمت» من غير ملف وخطتها ناقصة: تتراجع','film',dict(shots=[{'sid':'a','desc':'x','done':True}]),'G3:okPlan'),
     ('نص ولقطات متنفذة كلها: المونتاج، مش اعتماد من الأول','film',dict(script='نص',shots=SH(3,done=True)),'G6:cut'),
     ('بودكاست بنص معتمد: التسجيل، من غير لقطات','doc',dict(form='podcast',topic='ت',script='نص',gates={'G1':D}),'G5:make'),('بودكاست متقسّم لقطات من قبل: زي ما هو','doc',dict(form='podcast',topic='ت',script='نص',shots=SH(2),gates={'G1':D,'G3':D}),'G5:shot'),
     ('تسجيل جاهز: مراجعته','doc',dict(form='podcast',start='media'),'G5:media'),('وبعد المراجعة: الإصلاح والاعتماد','doc',dict(form='podcast',start='media',gates={'G1':NA}),'G5:make'),
     ('أغنية صوت بس','song',dict(lyrics='ك',out='audio',gates={'G1':D}),'G5:make'),('أغنية جاهزة مرفوعة','song',dict(title='أ',out='audio',start='media',gates={'G1':NA}),'G5:make'),('كليب: اللقطات','song',dict(lyrics='ك',clip='story',gates={'G1':D}),'G3:split'),
     ('فيديوهات جاهزة: مراجعة، وبعدها المونتاج','film',dict(start='media'),'G5:media'),('وبعدها','film',dict(start='media',gates={'G1':NA}),'G6:cut'),
     ('المطلوب سيناريو بس','film',dict(script='نص',out='text',gates={'G1':D}),'G6:final'),('المطلوب ستوري بورد بس','film',dict(script='نص',out='board',shots=SH(2),gates={'G1':D,'G2':NA,'G3':D}),'G6:final'),
     ('طريق سريع: من غير أصول ولا اختبار','film',dict(script='نص',quick=1,shots=SH(2),gates={'G1':D,'G3':D}),'G5:shot'),
     ('مونتاج مستقل فاضي','montage',dict(),'G5:media'),('مونتاج بمواد','montage',dict(media=[{'id':'a'}]),'G6:cut'),('مونتاج مترتّب','montage',dict(media=[{'id':'a'}],edl={'clips':[{}]}),'G6:final'),
     ('محتوى فاضي','content',dict(),'G0:idea'),('محتوى بفكرة','content',dict(idea='ف'),'G5:make'),('كاروسيل خلص منه واحد','content',dict(idea='ف',slides=[{'text':'أ','done':True},{'text':'ب'}]),'G5:make'),('كاروسيل خلص','content',dict(idea='ف',slides=[{'text':'أ','done':True}]),'G6:done')]
    for n,ns,P,w in T: f=await ev(ns,**P);ok(n,at(f)==w,(at(f),f['t'],f['g']))
    f=await ev('film',shots=SH(3));ok('اللي اتعدّى مش متسجل «معتمد»، ومعاه سببه',f['g']['G1']=='na' and 'مش شرط' in f['r']['G1'],f)
    f=await ev('film',shots=SH(3),script='كتبت نص بعدها');ok('كتب السيناريو بعدها: بيطلب اعتماده',at(f)=='G1:okText',at(f))
    f=await ev('film',shots=[{'sid':'a','desc':'x'}]);ok('الناقص مكتوب بالتحديد',at(f)=='G3:okPlan' and 'الكاميرا' in f['d']['G3'],f['d'])
    f=await ev('doc',form='podcast',script='نص');ok('سبب استبعاد اللقطات مكتوب',f['g']['G3']=='na' and 'صوت' in f['r']['G3'],f['r'])
    # ---- لقطة واحدة اتغيّرت
    e=await p.evaluate("""S=>{const F=CORE.flow,P={wid:'w',script:'نص',visual:'3d',shots:S,gates:{G1:{d:'x'},G2:{na:1}}},o=[];F.sign('film',P,'G3');P.shots[1].act='يجري';let f=F.eval('film',P);o.push(f.act,f.mv,f.title);P.shots.reverse();f=F.eval('film',P);o.push(f.mv);P.shots.reverse();F.sign('film',P,'G3');o.push(F.eval('film',P).k);P.visual='cine';f=F.eval('film',P);o.push(f.act,f.mv||null);return o}""",SH(3))
    ok('تعديل لقطة بعد الاعتماد: هي بس اللي بتتراجع، وبرقمها مش بترتيبها، وتغيير الستايل كله بيراجع كله',e[0]=='okPlan' and e[1]==[1] and 'لقطة 2' in e[2] and e[3]==[1] and e[4]=='G4' and e[5:]==['okPlan',None],e)
    e=await p.evaluate("""S=>{const F=CORE.flow,P={wid:'w',lyrics:'ك',clip:'story',gates:{}};F.sign('song',P,'G1');P.out='audio';F.sign('song',P,'G5');const a=F.eval('song',P).act;F.sign('song',P,'G6');const b=F.eval('song',P).act;delete P.out;const f=F.eval('song',P);return [a,b,f.k,f.g.G1]}""",[]);ok('أغنية اتسلّمت، وبعدها عايز كليب: بيكمّل من اللقطات، والكلمات لسه معتمدة',e==['final','done','G3','ok'],e)
    # ---- مراجعة Dot على 61cf68c: تسليم منتج مش موجود، واعتماد قديم بعد تغيير المنتج
    await p.evaluate("""()=>{const F=CORE.flow;window.at=(n,P)=>{const f=F.eval(n,P);return f.k+':'+f.act};window.sg=(n,P,...k)=>k.map(x=>!!F.sign(n,P,x))}""")
    e=await p.evaluate("""S=>{const P={shots:S,out:'text'};const a=at('film',P),b=sg('film',P,'G6')[0];return [a,b,at('film',P),sg('film',P,'G1')[0],!!CORE.flow.sign('film',P,'G1',{na:1})]}""",SH(2));ok('المطلوب نص ومفيش نص: بيقف عند النص، والتسليم و«مش مطلوب» مرفوضين',e==['G1:write',False,'G1:write',False,False],e)
    e=await p.evaluate("""()=>{const P={out:'board',start:'media',gates:{G1:{na:1}}};const a=at('film',P);return [a,sg('film',P,'G6')[0],at('film',P),!!CORE.flow.sign('film',P,'G3',{na:1})]}""");ok('المطلوب ستوري بورد ومفيش لقطات: بيقف عند التخطيط',e[0]=='G3:split' and e[1:]==[False,'G3:split',False],e)
    e=await p.evaluate("""()=>{const P={out:'board',start:'media',gates:{G1:{na:1},G3:{na:1},G6:{d:'x'}}};return [at('film',P),at('song',{title:'أ',out:'audio',start:'media',gates:{G1:{na:1},G5:{na:1},G6:{na:1}}}),at('film',{out:'text',idea:'ف',gates:{G1:{na:1},G6:{na:1}}})]}""");ok('«مش مطلوب» مكتوب في البيانات للمنتج نفسه: المحرك ما بياخدش بيه',e==['G3:split','G5:make','G1:write'],e)
    e=await p.evaluate("""()=>{const P={script:'نص',out:'text',gates:{}},o=[sg('film',P,'G1','G6'),at('film',P)];P.script='نص تاني';o.push(at('film',P));sg('film',P,'G1');o.push(at('film',P));sg('film',P,'G6');o.push(at('film',P));return o}""");ok('نص اتعدّل بعد التسليم: اعتماد النص، وبعده التسليم من جديد',e==[[True,True],'G6:done','G1:okText','G6:final','G6:done'],e)
    e=await p.evaluate("""()=>{const P={lyrics:'ك',clip:'story',out:'audio',gates:{}},o=[sg('song',P,'G1','G5','G6'),at('song',P)];delete P.out;P.clip='lyric';o.push(at('song',P),sg('song',P,'G6')[0],P.gates.G1.d?1:0);sg('song',P,'G5');o.push(at('song',P));P.out='audio';o.push(at('song',P));return o}""");ok('أغنية اتسلّمت وبقت كلمات متحركة: التنفيذ من جديد، وبعده التسليم',e==[[True]*3,'G6:done','G5:make',False,1,'G6:final','G5:make'],e)
    e=await p.evaluate("""S=>{const o=[];for(const [n,P,f] of [['ad',{script:'ن',kind:'audio'},P=>{P.kind='poster'}],['ad',{script:'ن',kind:'post'},P=>{P.kind='poster'}],['doc',{script:'ن',form:'podcast'},P=>{P.voice='تاني'}],['film',{script:'ن',out:'board',shots:S,gates:{G2:{na:1}}},P=>{P.shots[0].act='يجري'}]]){P.gates=P.gates||{};sg(n,P,'G1',...(P.shots?['G3']:['G5']),'G6');const a=at(n,P);f(P);o.push([a,at(n,P)])}return o}""",SH(2));ok('تغيير نوع الإعلان أو الصوت أو اللقطات بعد التسليم: المرحلة التابعة بترجع',[x[0] for x in e]==['G6:done']*4 and [x[1] for x in e]==['G5:make','G5:make','G5:make','G3:okPlan'],e)
    e=await p.evaluate("""S=>{const P={wid:'w',script:'نص',visual:'3d',shots:S,gates:{G2:{na:1},G4:{na:1}},g6:{play:1,rights:1,ai:1,pack:1}};const o=[sg('film',P,'G1','G3','G6'),at('film',P)];P.script='نص اتعدّل';sg('film',P,'G1','G3');o.push(at('film',P),P.shots.every(s=>CORE.flow.ok(P,s)));return o}""",SH(2,done=True));ok('فيلم اتسلّم واتعدّل نصه: التسليم بيتراجع، واللقطات لسه معتمدة',e[0]==[True]*3 and e[1]=='G6:done' and e[2].startswith('G6:') and e[2]!='G6:done' and e[3],e)
    # عمل متسلّم بنسخة 222: بيفتح زي ما هو، ومن غير ما يتحسب تعديل، وبعدها محمي
    e=await p.evaluate("""S=>{const mk=()=>{const P={wid:'wl',wname:'قديم',lyrics:'ك',clip:'lyric',shots:[],gates:{}};sg('song',P,'G1','G5','G6');for(const k in P.gates){delete P.gates[k].kv;delete P.gates[k].t}return P};const P=mk(),a=at('song',P),s=CORE.workSig(P);CORE.flow.adopt('song',P);const o=[a,at('song',P),s===CORE.workSig(P),!!P.gates.G6.kv];P.out='audio';o.push(at('song',P));return o}""",[]);ok('عمل متسلّم من قبل 223: زي ما هو، ومش محسوب تعديل، وتغيير المطلوب بيرجّعه',e==['G6:done','G6:done',True,True,'G5:make'],e)
    # تسليم كاذب: كل التركيبات
    e=await p.evaluate("""S=>{const F=CORE.flow,bad=[];let n=0;const pick=(a,i)=>a[i%a.length];for(const ns of ['film','ad','song','doc'])for(const o of ['',...F.OUTS[ns]])for(const tx of ['','ن'])for(const sh of [0,1,2])for(const st of ['','media'])for(const c of [0,1])for(const g of [{},{G1:{na:1}},{G1:{na:1},G2:{na:1},G3:{na:1},G4:{na:1},G5:{na:1}}]){const P={wid:'w',idea:'ف',start:st,shots:sh?S.map(s=>Object.assign({},s,sh===2?{done:true}:{})):[],cast:{chars:c?['c']:[]},gates:JSON.parse(JSON.stringify(g)),g6:{play:1,rights:1,ai:1,pack:1}};P[F.T[ns][0]]=tx;if(o)P.out=o;n++;
      const was=F.eval(ns,P),r=F.sign(ns,P,'G6'),f=F.eval(ns,P),out=F.out(ns,P);if(f.act==='done'||r){if(out==='text'&&!(tx&&f.g.G1==='ok')||out==='board'&&!(sh&&f.g.G3==='ok')||(out==='audio'||out==='still')&&f.g.G5!=='ok'||out==='video'&&sh&&sh!==2)bad.push([ns,o,tx,sh,st,g])}}return [n,bad.length,bad[0]]}""",SH(2));ok('كل تركيبات المطلوب والمدخلات: مفيش تسليم من غير المنتج نفسه ('+str(e[0])+' حالة)',e[1]==0,e)
    # ---- في الصفحة نفسها، ونفس الكلام في كل الأماكن
    q=await dev({'hs_film':{'wid':'w1','wname':'بالشخصيات','form':'short','sec':60,'visual':'3d','step':0,'idea':'','script':'','shots':[],'cast':CS('saved_fahim')}},'film.html')
    async def says(ns='film'):
        o=[await q.inner_text('#flBox .t')]
        for u,s in (('index.html','#last .wn'),('dashboard.html','#wkL .wn'),('map.html#'+ns,'#work .wt'),('trail.html#'+ns,'#now'),('workflow.html','.next b')):
            await q.evaluate("window.CORE&&(CORE._leaving=true)");await q.goto(B+u);await q.wait_for_timeout(1500);o.append(await q.inner_text(s))
        await q.goto(B+ns+'.html');await q.wait_for_timeout(1300);return o
    o=await says();ok('بدأ من الشخصيات: ست أماكن بيقولوا نفس الخطوة',all('راجع الشخصيات والأماكن واعتمدها' in x for x in o),o)
    await q.click('#flBox .go');await q.click('[data-fs=ok]');await q.wait_for_timeout(600);t=await q.inner_text('#flBox .t');ok('بعد اعتمادها: ملخص المشاهد بس','ملخص المشاهد' in t,t)
    await q.click('[data-fl="go:split"]');await q.wait_for_timeout(400);ok('ويقدر يبدأ باللقطات على طول',await q.evaluate("CORE._page.st.get().step")==1)
    q=await dev({'hs_song':{'wid':'w2','wname':'غنوة','title':'غنوة','lyrics':'يا ليل','clip':'story','sec':180,'step':0,'shots':[]}},'song.html');await q.click('#flBox .go');await q.click('[data-fs=ok]');await q.wait_for_timeout(500);await q.click('[data-fl="out:audio"]');await q.wait_for_timeout(500);t=await q.inner_text('#flBox .t');ok('زرار «الأغنية بس»: من غير كليب','الأغنية' in t,t)
    await q.click('[data-fl=more]');await q.wait_for_timeout(200);v=await q.evaluate("[document.getElementById('flOut').value,document.getElementById('stBox').innerText,document.documentElement.scrollWidth<=innerWidth]");ok('التفاصيل: المطلوب وسبب كل مرحلة، من غير تمرير أفقي',v[0]=='audio' and 'مش محتاجها' in v[1] and v[2],v)
    await q.select_option('#flOut','');await q.wait_for_timeout(500);ok('رجّع «فيديو»: اللقطات رجعت مطلوبة','لقطات' in await q.inner_text('#flBox .t'))
    S=SH(3);q=await dev({'hs_film':{'wid':'w3','wname':'ف','form':'short','visual':'3d','sec':12,'step':2,'focus':None,'script':'نص','shots':S,'gates':{'G1':D,'G2':NA}}},'film.html');await q.evaluate("()=>{const P=CORE._page.st.get();CORE.flow.sign('film',P,'G3');P.shots[1].act='يجري بسرعة';CORE._page.st.save();CORE._page.render()}");await q.wait_for_timeout(500);await q.click('#flBox .go');x=await q.inner_text('#flSheet');ok('ورقة المراجعة: اللقطة المتغيّرة بس','يجري بسرعة' in x and 'مشهد 0' not in x and 'معتمد زي ما هو' in x,x)
    await q.evaluate("()=>{const P=CORE._page.st.get();P.step=2;P.focus=1;CORE._page.st.save()}");await q.wait_for_timeout(400);await q.evaluate("CORE._leaving=true");await q.goto(B+'index.html');await q.wait_for_timeout(1500);x=await q.inner_text('#last');ok('الرئيسية: «وقفت عند لقطة 2»','وقفت عند: لقطة 2' in x,x)
    await q.click('#last .wa a.p');await q.wait_for_timeout(2500);x=await q.evaluate("[CORE._page.st.get().wid,CORE._page.st.get().step,CORE._page.st.get().focus]");ok('«استكمل» بيفتح نفس اللقطة',x==['w3',2,1],x)
    ok('مفيش أخطاء JS',not errs,errs);await br.close()
try: asyncio.run(main())
finally: srv.terminate()
print(f'{sum(R)}/{len(R)}');sys.exit(0 if all(R) else 1)
