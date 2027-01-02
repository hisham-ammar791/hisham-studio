# محرك الخطوات الموحد: نفس المرحلة والخطوة الجاية في كل الصفحات، والاعتماد مربوط بالمحتوى، والربط برقم العمل
# تشغيل: python3 tools/tests/workflow.py [مجلد نسخة تانية]
import os,sys,asyncio,json
HERE=os.path.dirname(os.path.abspath(__file__));sys.dont_write_bytecode=True;ROOT=os.path.abspath(sys.argv[1]) if len(sys.argv)>1 else os.path.dirname(os.path.dirname(HERE))
import subprocess,time
from playwright.async_api import async_playwright
srv=subprocess.Popen(['python3','-m','http.server','8787','-d',ROOT],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);B='http://localhost:8787/';R=[]
def ok(n,c,e=''): R.append(bool(c));print(('PASS ' if c else 'FAIL ')+n,e if not c else '',flush=True)
SH=lambda n,d=0:[{'sid':'s%d'%i,'dur':4,'desc':'مشهد %d'%i,'cam':'متوسطة','act':'يمشي','move':'','light':'نهار','lyric':'','look':'','img':'','done':i<d} for i in range(n)]
async def main():
  async with async_playwright() as pw:
    br=await pw.chromium.launch();errs=[]
    async def dev(set=None):
        c=await br.new_context(service_workers='block',viewport={'width':360,'height':740},has_touch=True);await c.route(lambda u:not u.startswith('http://localhost'),lambda r:r.abort())
        p=await c.new_page();p.on('pageerror',lambda e:errs.append(str(e)));p.on('dialog',lambda d:asyncio.ensure_future(d.accept()))
        if set:
            await p.goto(B+'fest.html');await p.evaluate("m=>{for(const k in m)localStorage.setItem(k,typeof m[k]==='string'?m[k]:JSON.stringify(m[k]))}",set)
        return p
    async def go(p,u,t=1500):
        try: await p.evaluate("window.CORE&&(CORE._leaving=true)")
        except Exception: pass
        await p.goto(B+u);await p.wait_for_timeout(t)
    async def says(p,ns='film'):
        o={}
        await go(p,'index.html');o['الرئيسية']=await p.inner_text('#last .wn');await go(p,'index.html?v=tools',900);o['بطاقة الخريطة']=await p.text_content('#mapNow')
        await go(p,'dashboard.html');o['أعمالي']=await p.inner_text('#wkL .wn')
        await go(p,ns+'.html');o['العمل']=await p.inner_text('#flBox .t')
        await go(p,'map.html#'+ns);o['خريطة القسم']=await p.inner_text('#work .wt');await go(p,'map.html');o['خريطة الإنتاج']=await p.inner_text('#work .wt')
        await go(p,'trail.html#'+ns);o['خطوة بخطوة']=await p.inner_text('#now');await go(p,'workflow.html');o['المتابعة']=await p.inner_text('.next b');return o
    same=lambda o,t:all(t in v for v in o.values())
    F=lambda **k:dict({'wid':'w1','wname':'تجربة','step':0,'form':'short','sec':60,'aspect':'9:16','visual':'3d','idea':'','script':'','shots':[]},**k)
    ev=lambda p,P,ns='film':p.evaluate("([n,P])=>{const f=CORE.flow.eval(n,P);return f&&[f.k,f.act,f.g]}",[ns,P])
    # 1) سيناريو Dot: نص جاهز مش معتمد
    p=await dev({'hs_film':F(script='مشهد 1: شارع هادي. راجل واقف قدام محل مقفول.')})
    o=await says(p);ok('نص جاهز: التمن أماكن بيقولوا نفس الخطوة (راجع السيناريو واعتمده)',same(o,'راجع السيناريو واعتمده'),o)
    await go(p,'map.html#film');n=await p.evaluate("[document.querySelector('.st.now .t').textContent,localStorage.getItem('hs_map_step'),localStorage.getItem('hs_map_film')]");ok('الخريطة واقفة على «راجع السيناريو»، ومفيش خطوة عامة متسجلة',n==['راجع السيناريو',None,None],n)
    await p.click('.st >> nth=8');n=await p.evaluate("[document.querySelector('.st.now .t').textContent,localStorage.getItem('hs_map_film')]");ok('التنقل في الخريطة فرجة بس، ومكانك ما بيتغيرش',n==['راجع السيناريو',None],n)
    # الشاشة: الخطوة الحالية بس
    await go(p,'film.html');v=await p.evaluate("[...document.querySelectorAll('#app > .c, #app > #castCard')].filter(x=>x.offsetParent).map(x=>(x.querySelector('h3')||{}).textContent||'')")
    ok('الأفلام: خانة الخطوة الحالية بس هي الظاهرة',len(v)==1 and 'السيناريو' in v[0],v)
    n=await p.evaluate("[document.querySelectorAll('#flBox .b.g').length,document.documentElement.scrollWidth<=innerWidth,[...document.querySelectorAll('button,select,textarea,input')].filter(e=>e.checkVisibility()).length]");ok('زرار أخضر واحد في الكارت، ومفيش تمرير أفقي',n[0]==1 and n[1],n);print('   عناصر ظاهرة في الصفحة:',n[2])
    v=await p.evaluate("['agentAll','ideas','write','team','aud','lang','roles','form'].filter(a=>!document.querySelector('#app [data-a^=\"'+a+'\"]')).concat(['open','new','check','tools'].filter(a=>!document.querySelector('#wbar [data-w='+a+']')))");ok('كل الأدوات القديمة لسه موجودة تحت القوايم المطوية',v==[],v)
    # 2) التقسيم قبل الاعتماد بيسأل
    await p.click('#nav [data-i="1"]');await p.wait_for_timeout(200);await p.evaluate("window._c=0;CORE.copy=CORE.send=t=>{window._c++;return true};0")
    await p.click('#app [data-a^="shots:0"]');q=await p.inner_text('#flSheet');c=await p.evaluate('_c');ok('التقسيم قبل الاعتماد بيقف ويسأل','لسه مش معتمد' in q and c==0,[q,c])
    await p.click('[data-fs=draft]');await p.wait_for_timeout(200);g=await p.evaluate("[_c,(CORE._page.st.get().gates||{}).G1||null]");ok('«كمسودة» بينسخ الأمر من غير ما يعتمد',g==[1,None],g)
    # 3) الاعتماد
    await p.click('#flBox .go');await p.click('[data-fs=ok]');await p.wait_for_timeout(700);o=await says(p);ok('بعد الاعتماد: كله على «اختار الشخصيات والأماكن»',same(o,'اختار الشخصيات والأماكن'),o)
    await go(p,'film.html');await p.click('[data-fl="na:G2"]');await p.wait_for_timeout(700);o=await says(p);ok('«مش محتاج»: كله على «قسّم السيناريو لقطات»',same(o,'قسّم السيناريو لقطات'),o)
    # 4) تعديل بعد الاعتماد
    await go(p,'film.html');await p.click('#nav [data-i="0"]');await p.wait_for_timeout(200);await p.evaluate("()=>{const e=document.querySelector('[data-f=script]');e.value+=' وبعدين مشي.';e.dispatchEvent(new Event('input',{bubbles:true}))}");await p.wait_for_timeout(900)
    t=await p.inner_text('#flBox .y');o=await says(p);ok('تعديل السيناريو بيرجّعه «محتاج مراجعة» في كل الصفحات',same(o,'واعتمده تاني') and 'اتغيّر' in t,[o,t])
    # 5) المحرك
    e=await ev(p,F(shots=SH(4,2)));ok('لقطات من غير سيناريو: مراجعة اللقطات على طول، والسيناريو مش شرط (ومش متسجل إنه معتمد)',e[:2]==['G3','okPlan'] and e[2]['G1']=='na' and not e[2]['G1']=='ok',e)
    A={'G1':{'d':'x'},'G2':{'na':1}}
    e=await ev(p,F(script='نص',shots=SH(4),gates=A));ok('اللقطات محتاجة اعتماد الخطة قبل الاختبار',e[:2]==['G3','okPlan'],e)
    A2=dict(A,G3={'d':'x'});e=await ev(p,F(script='نص',shots=SH(4),gates=A2));ok('بعد الخطة: لقطة الاختبار',e[:2]==['G4','test'],e)
    S=SH(4);S[2]['test']=True;S[2]['takes']=[{'ok':1}];e=await ev(p,F(script='نص',shots=S,gates=A2));ok('اختبار ناجح: التنفيذ',e[:2]==['G5','shot'],e)
    e=await ev(p,F(script='نص',shots=SH(4,4),gates=A2));ok('كل اللقطات خلصت: لسه المونتاج والتسليم، مش «كله تمام»',e[:2]==['G6','cut'],e)
    e=await ev(p,{'kind':'poster','script':'نص','gates':{'G1':{'d':'x'}}},'ad');ok('بوستر: من غير لقطات ولا اختبار',e[1]=='make' and e[2]['G3']==e[2]['G4']=='na',e)
    e=await ev(p,{'kind':'video','script':'نص','shots':SH(3),'gates':{'G1':{'d':'x'},'G3':{'d':'x'}}},'ad');ok('إعلان فيديو: الاختبار والأصول ما بيقفلوش الطريق',e[:2]==['G5','shot'],e)
    e=await ev(p,{'lyrics':'كلمات','clip':'story','gates':{'G1':{'d':'x'},'G3':{'na':1}}},'song');ok('أغنية صوتية: من غير لقطات بتوصل للتسليم',e[:2]==['G6','final'],e)
    e=await ev(p,{'topic':'مومياء'},'doc');ok('وثائقي: البحث قبل النص',e[1]=='research',e)
    e=await p.evaluate("""S=>{const P={wid:'w',script:'نص',visual:'3d',shots:S,gates:{G1:{d:'x'},G2:{na:1}}},F=CORE.flow;F.sign('film',P,'G3');const o=[F.state('film',P,'G3')];P.shots[0].img='x';P.shots[0].done=true;o.push(F.state('film',P,'G3'));P.shots[1].act='يجري';o.push(F.state('film',P,'G3'));return o}""",SH(3));ok('صورة أو «تمت» ما بتلغيش اعتماد الخطة، وتغيير الفعل بيلغيه',e==['ok','ok','old'],e)
    # 6) طبي بشرط
    q=await dev({'hs_ad':{'wid':'wa','wname':'إعلان','kind':'video','script':'الدواء ده بيعالج الصداع','shots':[],'step':0}});await go(q,'ad.html');await q.click('#flBox .go');a=await q.locator('[name=flMed]').count();await q.click('[data-fs=ok]');b=await q.inner_text('#flErr');g=await q.evaluate("CORE._page.st.get().gates||null");await q.check('[name=flMed][value=ok]');await q.click('[data-fs=ok]');await q.wait_for_timeout(300);d=await q.evaluate("CORE._page.st.get().gates.G1.med");ok('نص طبي: ما بيتعتمدش قبل مراجعة المعلومة',a==2 and 'المعلومة الطبية' in b and not g and d=='ok',[a,b,g,d])
    q=await dev({'hs_film':F(script='راجل ماشي في الشارع.')});await go(q,'film.html');await q.click('#flBox .go');ok('نص عادي: مفيش سؤال طبي',await q.locator('[name=flMed]').count()==0)
    # 7) اعتمادات قديمة من مدير الفريق ومن حكّاء
    q=await dev({'hs_film':F(script='نص',shots=SH(3),gates={'G0':{'d':'2026-12-01'},'G1':{'d':'2026-12-01'},'G2':{'d':'2026-12-01'},'G3':{'d':'2026-12-02','h':'zzz'}})});await go(q,'film.html');g=await q.evaluate("CORE._page.st.get().gates");ok('اعتماد حكّاء بيتربط بالنص، واعتماد قديم مش مطابق بيرجع للمراجعة',bool(g['G1'].get('v')) and g['G3'].get('s')=='old',g)
    # 8) شغل قديم متنفذ
    q=await dev({'hs_film':F(script='نص',shots=SH(3,2))});await go(q,'film.html');await q.click('[data-fl=bulk]');await q.click('[data-fs=ok]');await q.wait_for_timeout(300);g=await q.evaluate("Object.keys(CORE._page.st.get().gates)");ok('شغل قديم: اعتماد اللي خلص مرة واحدة',set(g)=={'G1','G3'},g)
    # 9) المتابعة بالرقم
    W={'eps':[{'id':'e1','name':'تجربة','ns':'film','stages':{'review':True},'shots':[1,2,0],'note':'ملاحظة مهمة','auto':{'idea':True}},{'id':'e2','name':'حلقة ورقية','stages':{},'shots':[],'note':''}],'cur':'e1'}
    q=await dev({'hs_film':F(script='نص',shots=SH(3)),'hs_workflow':W});await go(q,'workflow.html',2000);s=json.loads(await q.evaluate("localStorage.getItem('hs_workflow')"));e=s['eps'][0];ok('متابعة قديمة واضحة: اتربطت بالرقم، والعلامات بقت برقم اللقطة، والملاحظة موجودة',e.get('wid')=='w1' and e.get('marks')=={'s0':1,'s1':2} and await q.input_value('#note')=='ملاحظة مهمة',s)
    x=SH(3);x.reverse();await q.evaluate("P=>localStorage.setItem('hs_film',JSON.stringify(P))",F(script='نص',shots=x));await q.evaluate("CORE.idb.del('hs_film')");await go(q,'workflow.html',2000);n=await q.evaluate("[...document.querySelectorAll('.shot span')].map(x=>x.textContent)");ok('تغيير ترتيب اللقطات: العلامة ماشية مع لقطتها',n==['⚪','🔵','🟡'],n)
    ok('نسخة من المتابعة القديمة محفوظة',await q.evaluate("!!localStorage.getItem('hs_workflow_old')"))
    await q.select_option('#ep','e2');await q.wait_for_timeout(300);n=await q.evaluate("[document.querySelectorAll('[data-s]').length,!!document.querySelector('[data-s=med]')]");ok('متابعة يدوية: المراجعة الطبية بس لو العمل طبي',n==[8,False],n)
    # عملين بنفس الاسم
    q=await dev({'hs_film':F(script='نص الأول',shots=SH(2)),'hs_workflow':W});await go(q,'film.html');await q.evaluate("P=>CORE.WK.put('film',P,Date.now()-5000)",F(wid='w2',script='نص التاني',shots=SH(3)));await go(q,'workflow.html',2000);await q.select_option('#ep','w:w1');await q.wait_for_timeout(400);s=json.loads(await q.evaluate("localStorage.getItem('hs_workflow')||'{}'"));t=await q.inner_text('#body');n=await q.inner_text('#ep')
    ok('عملين بنفس الاسم: المتابعة القديمة مش بتتربط لوحدها، وبيسألك، والرقم ظاهر',not any(e.get('wid') for e in s['eps']) and 'اربط متابعة' in t and n.count('رقم')==2,[s,t[:200],n])
    # 10) عمل محفوظ ملخصه مقصوص: نفس الحكم
    long='كلام طويل. '*200;await go(q,'film.html');r=await q.evaluate("""async t=>{const P={wid:'wl',wname:'طويل',script:t,visual:'3d',shots:[],gates:{G2:{na:1}}};CORE.flow.sign('film',P,'G1');await CORE.WK.put('film',P,Date.now());const w=(await CORE.WK.list()).find(x=>x.wid==='wl');return [w.P.flow.act,CORE.flow.eval('film',P).act,w.P.script.length]}""",long);ok('العمل المحفوظ: حكمه من النص الكامل مش الملخص المقصوص',r==['split','split',300],r)
    # 11) ناتج قديم بعد تغيير مدخلاته (مراجعة Dot على 6f949f1)
    MK="""()=>{const F=CORE.flow,sh=(i,x)=>Object.assign({sid:'s'+i,dur:4,desc:'مشهد '+i,cam:'متوسطة',act:'يمشي',done:true},x||{});
      window.full=()=>{const P={wid:'wz',wname:'كامل',script:'نص',visual:'3d',cast:{chars:['c1'],places:[]},shots:[sh(0,{test:true}),sh(1),sh(2)],g6:{play:1,rights:1,ai:1,pack:1}};['G1','G2','G3','G4','G5','G6'].forEach(k=>F.sign('film',P,k));return P};window.at=P=>{const f=F.eval('film',P);return f.k+':'+f.act}}"""
    q=await dev();await go(q,'map.html');await q.evaluate(MK)
    e=await q.evaluate("()=>{const F=CORE.flow,P=full(),o=[at(P)];P.shots[1].act='يجري';o.push(at(P));F.sign('film',P,'G3');o.push(at(P));o.push(F.eval('film',P).shot);F.sign('film',P,'G6');o.push(at(P));return o}");ok('تغيير فعل لقطة متنفذة: اعتماد الخطة لوحده ما بيرجّعش «متسلّم»',e[0]=='G6:done' and e[1]=='G3:okPlan' and e[2]=='G5:stale' and e[3]==1 and e[4]!='G6:done',e)
    e=await q.evaluate("()=>{const F=CORE.flow,P=full();P.shots[0].act='يجري';F.sign('film',P,'G3');return at(P)}");ok('تغيير لقطة الاختبار: الاختبار نفسه محتاج مراجعة',e=='G4:stale',e)
    e=await q.evaluate("()=>{const F=CORE.flow,P=full();P.cast.chars=['c2'];const o=[at(P)];F.sign('film',P,'G2');o.push(at(P));return o}");ok('استبدال شخصية: اعتماد الأصول لوحده ما بيرجّعش «متسلّم»',e[0]=='G2:okCast' and e[1].endswith(':stale'),e)
    e=await q.evaluate("()=>{const F=CORE.flow,P=full();P.shots[1].act='يجري';F.sign('film',P,'G3');const a=P.shots.map(s=>F.ok(P,s));F.keep(P,1);const o=[at(P)];Object.assign(P.g6,{play:1,pack:1});F.sign('film',P,'G6');o.push(at(P));return [a,o]}");ok('اللقطات اللي ما اتلمستش فاضلة معتمدة، وبعد مراجعة المتأثرة: المونتاج والتسليم من جديد، وبعدهم متسلّم',e==[[True,False,True],['G6:cut','G6:done']],e)
    e=await q.evaluate("()=>{const F=CORE.flow,P=full();P.shots[1].okVid='v1';F.stamp(P);P.shots[1].act='يجري';F.redo(P,1);const s=P.shots[1],o=[s.done,s.okVid||'',s.prevVid];P.shots[1].done=true;F.stamp(P);o.push(F.ok(P,s));return o}");ok('«تنفيذ تاني»: العلامة بتتشال، ورقم النسخة القديمة محفوظ، والتنفيذ الجديد بيتعتمد',e==[False,'','v1',True],e)
    e=await q.evaluate("()=>{const F=CORE.flow,P=full();P.shots[1].act='يجري';P.shots[1].act='يمشي';return at(P)}");ok('الرجوع لنفس النص: كل الاعتمادات بترجع',e=='G6:done',e)
    e=await q.evaluate("()=>{const F=CORE.flow,P=full();P.shots[1].img='data:image/jpeg;base64,'+'A'.repeat(5000);return at(P)}");ok('تغيير صورة البداية بيرجّع اللقطة للمراجعة',e=='G5:stale',e)
    # في الصفحة نفسها، مع المكتبة: المتأثر بس
    LB={'chars':[{'id':'c1','name':'ميدو','look':'طفل بشعر أسود','img':''},{'id':'c2','name':'سارة','look':'بنت بفستان أحمر','img':''}],'places':[],'props':[],'frames':[]}
    X=[dict(s,desc=d) for s,d in zip(SH(3,3),['ميدو بيمشي في الشارع','سارة بتفتح الباب','سارة واقفة في الشارع'])]
    D=F(script='نص',shots=X,step=2,cast={'chars':['c1','c2'],'places':[],'props':[],'frames':[]})
    q=await dev({'hs_film':D});LK=await q.evaluate("Object.keys(localStorage).join()");await go(q,'film.html');await q.evaluate("async L=>{await CORE.libReady();CORE.lib.chars.push(...L.chars);CORE.libSave()}",LB);await q.evaluate("P=>CORE._page.st.put(P)",D);await q.wait_for_timeout(700)
    await q.evaluate("()=>{const P=CORE._page.st.get();['G1','G2','G3'].forEach(k=>CORE.flow.sign('film',P,k));CORE._page.st.save()}");await q.wait_for_timeout(700)
    await q.evaluate("()=>{const c=CORE.lib.chars.find(x=>x.id==='c1');c.look='طفل بشعر أحمر وجاكت أزرق';CORE.libSave()}");await q.wait_for_timeout(1200)
    e=await q.evaluate("()=>{const P=CORE._page.st.get();return P.shots.map(s=>CORE.flow.ok(P,s))}");ok('تغيير شكل ميدو في المكتبة: لقطته بس محتاجة مراجعة',e==[False,True,True],e)
    o=await says(q);ok('وكل الصفحات بتقول نفس اللقطة',same(o,'لقطة 1'),o)
    await go(q,'film.html');await q.click('[data-fl=keep]');await q.wait_for_timeout(600);e=await q.evaluate("()=>{const P=CORE._page.st.get();return P.shots.map(s=>CORE.flow.ok(P,s))}");ok('«شفت الناتج ولسه صالح» بيعتمدها من جديد',e==[True]*3,e)
    # لصق رد تقسيم جديد فوق لقطات متنفذة
    e=await q.evaluate("()=>{const P=CORE._page.st.get(),o=P.shots[1],x={sid:'n',dur:4,desc:'سارة بتجري',cam:'واسعة',act:'تجري',done:o.done,ap:o.ap};P.shots[1]=x;CORE._page.st.save();return CORE.flow.ok(P,x)}");ok('لقطة جديدة ورثت «تمت» من القديمة: محتاجة مراجعة',e is False,e)
    # عمل قديم من غير بصمات: ما يقولش اتعدّل من مجرد الفتح
    q=await dev({'hs_film':F(script='نص',shots=SH(3,3))});await go(q,'film.html');e=await q.evaluate("P=>{const a=CORE._page.st.get();return [CORE.workSig(a)===CORE.workSig(Object.assign({},CORE._page.st.def,P)),a.shots.every(s=>CORE.flow.ok(a,s))]}",F(script='نص',shots=SH(3,3)));ok('عمل قديم: الفتح بيسجّل البصمة من غير ما يعتبره تعديل على Drive',e==[True,True],e)
    await q.evaluate("()=>{const P=CORE._page.st.get();P.shots[0].act='يجري';CORE._page.st.save()}");e=await q.evaluate("()=>{const P=CORE._page.st.get();return P.shots.map(s=>CORE.flow.ok(P,s))}");ok('وأول تعديل فيه بعد الفتح بيتمسك',e==[False,True,True],e)
    # 12) خانات إلزامية
    q=await dev();await go(q,'map.html');await q.evaluate(MK)
    e=await q.evaluate("()=>{const F=CORE.flow,P=full();P.gates={};P.shots.push({sid:'e',dur:4,done:true});['G1','G2'].forEach(k=>F.sign('film',P,k));const r=F.sign('film',P,'G3');const o=[!!r,at(P)];P.gates.G3={d:'x'};o.push(at(P));P.gates.G6={d:'x'};o.push(at(P));return o}");ok('لقطة فاضية: المحرك نفسه بيرفض اعتماد G3 حتى لو الاعتماد مكتوب في البيانات',e==[False,'G3:okPlan','G3:okPlan','G3:okPlan'],e)
    e=await q.evaluate("()=>{const F=CORE.flow,P=full(),s=P.shots[1];s.cam='';s.act='';const o=[!!F.sign('film',P,'G3')];s.nap={cam:1,act:1};o.push(!!F.sign('film',P,'G3'));s.desc='';s.nap.desc=1;o.push(!!F.sign('film',P,'G3'));return o}");ok('«مش منطبق» بيتسجل للكاميرا والفعل، والمشهد إلزامي دايمًا',e==[False,True,False],e)
    e=await q.evaluate("()=>{const F=CORE.flow,P=full();delete P.gates.G6;P.g6={play:1};return [!!F.sign('film',P,'G6'),at(P)]}");ok('التسليم ما بيتعتمدش وقايمته ناقصة',e[0] is False and e[1].startswith('G6:') and e[1]!='G6:done',e)
    e=await q.evaluate("()=>{const F=CORE.flow,P=full();P.gates.G3={na:1};P.shots[0].act='';return at(P)}");ok('«من غير لقطات» ما بيعدّيش عمل فيه لقطات',e=='G3:okPlan',e)
    Y=SH(2);Y[1].update(cam='',act='');q=await dev({'hs_film':F(script='نص',shots=Y,step=2,gates={'G1':{'d':'x'},'G2':{'na':1}})});await go(q,'film.html');await q.click('#flBox .go');n=await q.locator('#flSheet [data-fs=ok]').count();tx=await q.inner_text('#flSheet')
    await q.click('[data-fs="nap:1:cam"]');await q.click('[data-fs="nap:1:act"]');m=await q.locator('#flSheet [data-fs=ok]').count();await q.click('#flSheet [data-fs=ok]');await q.wait_for_timeout(400);e=await q.evaluate("CORE.flow.state('film',CORE._page.st.get(),'G3')");ok('ورقة الخطة: مفيش زرار اعتماد مع ناقص، وبيظهر بعد التوثيق',n==0 and 'الكاميرا' in tx and m==1 and e=='ok',[n,tx[:200],m,e])
    await q.evaluate("()=>{const P=CORE._page.st.get();P.shots[1].desc='';CORE._page.st.save();CORE._page.render()}");await q.click('[data-tm="ok:G3"]') if await q.locator('[data-tm="ok:G3"]').count() else None;await q.wait_for_timeout(300);e=await q.evaluate("CORE.flow.state('film',CORE._page.st.get(),'G3')");ok('زرار مدير الفريق كمان ما بيعدّيش الناقص',e!='ok',e)
    # 13) خانات كل مرحلة
    VIS="()=>[...document.querySelectorAll('#app .c h3')].filter(x=>x.checkVisibility()).map(x=>x.textContent.replace(/\\s+/g,' ').trim())"
    q=await dev({'hs_film':F(script='مشهد 1: شارع. راجل ماشي.')});await go(q,'film.html');a=await q.evaluate(VIS)
    await q.click('#flBox .go');await q.click('[data-fs=ok]');await q.wait_for_timeout(500);b=await q.evaluate(VIS);await q.click('#flBox .go');await q.wait_for_timeout(500);c=await q.evaluate(VIS)
    ok('G1 السيناريو بس، وG2 الأصول بس، قبل الضغط على «اختار» وبعده',len(a)==1 and 'السيناريو' in a[0] and len(b)==1 and 'الشخصيات' in b[0] and c==b,[a,b,c])
    await q.click('[data-fl="na:G2"]');await q.wait_for_timeout(500);d=await q.evaluate("[CORE._page.st.get().step,!!document.querySelector('#app [data-a^=\"shots:0\"]')&&document.querySelector('#app [data-a^=\"shots:0\"]').checkVisibility()]");ok('بعد G2: التخطيط بيفتح لوحده',d==[1,True],d)
    for r in range(3):
        await q.click('#nav [data-i="0"]');await q.wait_for_timeout(150);await q.click('#nav [data-i="1"]');await q.wait_for_timeout(150)
    await q.evaluate("()=>{const P=CORE._page.st.get();delete P.gates.G2;P.step=0;CORE._page.st.save();CORE._page.render()}");await q.wait_for_timeout(300);e=await q.evaluate(VIS)
    await q.click('#flx-s0 > summary');await q.wait_for_timeout(200);g=await q.evaluate(VIS);await q.evaluate("()=>{const P=CORE._page.st.get();delete P.gates.G1;CORE._page.st.save();CORE._page.render()}");await q.wait_for_timeout(300);h=await q.evaluate(VIS);n=await q.evaluate("document.querySelectorAll('.flx .flx .flx').length")
    ok('الرجوع والتكرار ما بيرجّعوش الزحمة، حتى لو فتحت «باقي الخانات» في مرحلة قبلها',e==b and len(g)>3 and h==a and n==0,[e,len(g),h,n])
    # 14) عملين بنفس الاسم في تبويبين: كل خريطة بتاعة عملها (مراجعة Dot على ccc3534)
    q=await dev({'hs_film':F(wid='wA',script='نص العمل الأول',gates={'G1':{'d':'x'}})});await go(q,'film.html');await q.evaluate("CORE.keepOld(CORE._page.st,'x')")
    z=await q.context.new_page();z.on('dialog',lambda d:asyncio.ensure_future(d.accept()));z.on('pageerror',lambda e:errs.append(str(e)))
    await z.goto(B+'film.html');await z.wait_for_timeout(1200);await z.evaluate("P=>CORE._page.st.put(P)",F(wid='wB',idea='فكرة العمل التاني'));await z.evaluate("CORE._page.render()");await z.wait_for_timeout(500)
    st0=await q.evaluate("JSON.parse(localStorage.getItem('hs_film')).wid")
    async def mp(p):
        await p.bring_to_front();await p.click('#mapBtn');await p.wait_for_url('**/map.html**');await p.wait_for_timeout(1300);return [await p.inner_text('#work .wt'),await p.get_attribute('#work a','href'),await p.evaluate("[...document.querySelectorAll('#here a')].map(a=>a.getAttribute('href')).join()")]
    a1=await mp(q);b1=await mp(z);ok('تبويبين: كل خريطة بمرحلة عملها ورقمه، وزرار «افتح الصفحة» كمان',st0=='wB' and a1[0]=='اختار الشخصيات والأماكن' and 'wA' in a1[1] and 'wA' in a1[2] and b1[0]=='اكتب السيناريو' and 'wB' in b1[1] and 'wB' in b1[2],[st0,a1,b1])
    await q.click('.pk[data-k=production]');await q.wait_for_timeout(700);x=await q.inner_text('#work .wt');await q.click('.pk[data-k=film]');await q.wait_for_timeout(700);await q.reload();await q.wait_for_timeout(1200);y=await q.inner_text('#work .wt');ok('التنقل بين الخرايط وإعادة التحميل: لسه نفس العمل',x==y==a1[0],[x,y])
    async def back(p,how):
        if how=='link': await p.click('#work a')
        else: await p.go_back()
        await p.wait_for_url('**/film.html**');await p.wait_for_timeout(1600)
        if await p.locator('text=كمّل من غير حفظ').count(): await p.click('text=كمّل من غير حفظ');await p.wait_for_timeout(1500)
        return await p.evaluate("[CORE._page.st.get().wid,CORE._page.st.get().script,CORE._page.st.get().idea]")
    x=await back(q,'link');y=await back(z,'link');ok('الرجوع من الخريطة: كل تبويب لعمله بنصه',x==['wA','نص العمل الأول',''] and y==['wB','','فكرة العمل التاني'],[x,y])
    await mp(q);x=await back(q,'hist');ok('زرار الرجوع في المتصفح: نفس العمل',x[0]=='wA',x)
    # تعديل في تبويب والتخزين المشترك مع التاني
    await z.evaluate("()=>{CORE._page.st.save()}");await z.wait_for_timeout(500);await q.evaluate("()=>{CORE._page.st.get().script='نص العمل الأول معدّل'}");x=await mp(q);w=await q.evaluate("CORE.WK.get('film','wA').then(p=>p.script)");ok('آخر تعديل في التبويب بيوصل للخريطة',x[0]=='راجع السيناريو واعتمده تاني' and w=='نص العمل الأول معدّل',[x,w])
    await go(q,'map.html');x=await q.inner_text('#work');ok('الخريطة العامة مستقلة: آخر عمل، من غير رقم في الرابط','«تجربة»' in x and '?w=' not in q.url,x)
    await go(q,'map.html?ns=film&w=wZZ#film');x=await q.inner_text('#work');y=await q.evaluate("[!!document.querySelector('.st.now'),[...document.querySelectorAll('#work a,#here a')].map(a=>a.getAttribute('href')).join()]");ok('عمل مش موجود: تنبيه، ومفيش عمل تاني مكانه','مش موجود' in x and not y[0] and 'resume' not in y[1] and 'film.html' not in y[1],[x,y])
    q=await dev({'hs_film':F(wid='wB',script='نص')});await go(q,'ad.html');await q.click('#mapBtn');await q.wait_for_timeout(1300);x=await q.inner_text('#work');ok('قسم من غير عمل: الخريطة ما بتعرضش عمل من قسم تاني','«' not in x,x)
    await go(q,'trail.html#film');h=await q.evaluate("[...document.querySelectorAll('#m a')].map(a=>a.getAttribute('href')).filter(h=>/^film\\.html/.test(h))");ok('«خطوة بخطوة»: كل روابط الفيلم فيها رقم العمل',len(h)>5 and all('resume=wB' in u for u in h),h[:4])
    await q.click('#m a[href^="film.html"]');await q.wait_for_url('**/film.html**');await q.wait_for_timeout(3000);x=await q.evaluate("[CORE._page.st.get().wid,window.GOT]");ok('ولسه بتوصّل للزرار وتعلّم عليه',x==['wB',1],x)
    # 15) نفس العمل في تبويبين (مراجعة Dot على b6759c0)
    async def two(P,sync=True):
        # sync=False: التبويب القديم ما بياخدش أي إشارة من التاني (أصعب حالة)
        q=await dev({'hs_film':P});await go(q,'film.html');z=await q.context.new_page();z.on('dialog',lambda d:asyncio.ensure_future(d.accept()));z.on('pageerror',lambda e:errs.append(str(e)))
        if not sync: await z.add_init_script("for(const t of ['storage','focus','visibilitychange'])for(const o of [window,document])o.addEventListener(t,e=>e.stopImmediatePropagation(),true)")
        await z.goto(B+'film.html');await z.wait_for_timeout(1300);return q,z
    SC="t=>{const e=document.querySelector('[data-f=script]');e.value=t;e.dispatchEvent(new Event('input',{bubbles:true}))}"
    SEE="async()=>{const a=JSON.parse(localStorage.getItem('hs_film')||'null'),b=await CORE.WK.get('film','w1');return {open:a&&a.wid+'|'+a.script,arc:b&&b.script,g:Object.keys((b||{}).gates||{})}}"
    for S in (True,False):
        q,z=await two(F(idea='فكرة'),S);nm=' (من غير إشارة بين التبويبين)' if not S else ''
        await q.bring_to_front();await q.evaluate(SC,'السيناريو الجديد');await q.wait_for_timeout(900);await q.click('#flBox .go');await q.click('[data-fs=ok]');await q.wait_for_timeout(500);a=await mp(q)
        b=await mp(z);s=await z.evaluate(SEE);ok('خريطة التبويب القديم ما بتخفيش السيناريو الأحدث ولا اعتماده'+nm,a[0]==b[0]=='اختار الشخصيات والأماكن' and s=={'open':'w1|السيناريو الجديد','arc':'السيناريو الجديد','g':['G1']},[a[0],b[0],s])
        q,z=await two(F(idea='فكرة'),S);await q.evaluate(SC,'نص أحدث');await q.wait_for_timeout(900);await z.bring_to_front();await z.evaluate("()=>{CORE._page.st.get().step=1;CORE._page.st.save()}");await z.wait_for_timeout(1200);s=await z.evaluate(SEE);x=await z.evaluate("CORE._page.st.get().script")
        ok('التنقل في التبويب القديم ما بيكتبش فوق الأحدث، وبيتحدّث لوحده'+nm,s['open']=='w1|نص أحدث' and x=='نص أحدث',[s,x])
    # تعديلين مختلفين: الاتنين يفضلوا
    for pick in ('both','other'):
        q,z=await two(F(idea='فكرة'),False);await q.evaluate(SC,'تعديل الأول');await q.wait_for_timeout(900);await z.evaluate("()=>{CORE._page.st.get().script='تعديل التاني';CORE._page.st.save()}");await z.wait_for_timeout(1200);s=await z.evaluate(SEE);n=await z.locator('#hsClash').count()
        ok('تعديلين مختلفين: ما بيكتبش فوق بعض، وبيسألك ('+pick+')',s['open']=='w1|تعديل الأول' and n==1,[s,n]);await z.click('#hsClash [data-c='+pick+']');await z.wait_for_timeout(1500);w=await z.evaluate("async()=>{const o=[];for(const x of await CORE.WK.list())o.push(x.wid+'|'+x.P.script);const P=CORE._page.st.get();return {arc:o,cur:[P.wid,P.script,P.wname],hist:CORE._page.st.hist().some(h=>h.raw.includes('تعديل التاني'))}}")
        if pick=='both': ok('«احتفظ بالاتنين»: عمل منفصل برقم جديد، والأول زي ما هو',w['cur'][0]!='w1' and w['cur'][1]=='تعديل التاني' and 'w1|تعديل الأول' in w['arc'],w)
        else: ok('«افتح التانية»: بتتفتح، واللي هنا في سجل النسخ',w['cur'][:2]==['w1','تعديل الأول'] and w['hist'],w)
    # المخزن نفسه
    q=await dev({'hs_film':F(script='أصل')});await go(q,'film.html')
    e=await q.evaluate("""async()=>{const W=CORE.WK,P=CORE._page.st.get();CORE._page.st.save();const old=JSON.parse(JSON.stringify(P));P.script='أحدث';CORE._page.st.save();const o=[await W.put('film',P)];o.push(await W.put('film',old,Date.now()+9e6),(await W.get('film','w1')).script);const c=JSON.parse(JSON.stringify(old));c.script='متفرع';c._v={h:['zz',1],m:{zz:1}};o.push(await W.put('film',c),(await W.get('film','w1')).script);return o}""");ok('المخزن بيرفض القديم حتى لو ختمه أحدث، وبيرفض المتفرع',e==[True,'older','أحدث','clash','أحدث'],e)
    # الرجوع لنسخة قديمة بإيده قرار، مش تعارض
    e=await q.evaluate("""async()=>{const st=CORE._page.st;await st.snap('أ',true);const ts=st.hist()[0].ts;st.get().script='بعدها';st.save();await CORE.WK.put('film',st.get());await st.restore(ts);await new Promise(r=>setTimeout(r,400));const a=st.get().script,b=await CORE.WK.put('film',st.get());return [a,b,(await CORE.WK.get('film','w1')).script,!!document.getElementById('hsClash')]}""");ok('استرجاع نسخة من السجل بيتحفظ عادي',e==['أحدث',True,'أحدث',False],e)
    e=await q.evaluate("P=>{const a=JSON.parse(JSON.stringify(P));return [CORE.workSig(a)===CORE.workSig(Object.assign({},a,{_v:{h:['x',9],m:{x:9}}})),CORE.hasWork({_v:{h:['x',1],m:{x:1}}},CORE._page.st.def)]}",F(script='x'));ok('رقم الإصدار مش محتوى: ما بيغيّرش حالة Drive ولا بيعمل عمل من فاضي',e==[True,False],e)
    # 16) بصمة المحتوى الكامل (مراجعة Dot على 6496077)
    q=await dev({'hs_film':F(script='س'*8000)});await go(q,'film.html')
    e=await q.evaluate("""async()=>{const st=CORE._page.st,W=CORE.WK,bad=[];await W.put('film',st.get());for(const i of [0,80,81,1234,3999,4001,7777,7999]){const old=JSON.parse(JSON.stringify(st.get())),P=st.get();P.script=P.script.slice(0,i)+String.fromCharCode(0x641+i%7)+P.script.slice(i+1);st.save();const a=await W.put('film',P),b=await W.put('film',old,Date.now()+9e9),c=(await W.get('film','w1')).script===P.script;if(a!==true||b!=='older'||!c)bad.push([i,a,b,c])}return bad}""");ok('حرف واحد في أي مكان من نص 8000 حرف: إصدار جديد، والقديمة بتترفض مهما كان وقتها',e==[],e)
    e=await q.evaluate("""async()=>{const st=CORE._page.st,P=st.get();P.shots=[{sid:'a',dur:4,desc:'م',img:'data:image/jpeg;base64,'+'A'.repeat(90000)}];st.save();const o=JSON.parse(JSON.stringify(P));P.shots[0].img=P.shots[0].img.slice(0,50077)+'B'+P.shots[0].img.slice(50078);st.save();const r=[await CORE.WK.put('film',P),await CORE.WK.put('film',o),CORE.ver.q(P)===CORE.ver.q(o)];P.shots[0].done=true;st.save();P.shots[0].img=P.shots[0].img.slice(0,60011)+'C'+P.shots[0].img.slice(60012);r.push(CORE.flow.ok(P,P.shots[0]));return r}""");ok('ونفس الكلام في الصور: بصمة كاملة، مش عينات',e==[True,'older',False,False],e)
    e=await q.evaluate("""async()=>{const W=CORE.WK,P=CORE._page.st.get();await W.put('film',P);const c=JSON.parse(JSON.stringify(P));c.script='اتغيّر من غير إصدار';const a=await W.put('film',c),n=t=>({wid:'wn',wname:'x',script:t,shots:[]});return [a,(await W.get('film','w1')).script===P.script,await W.put('film',n('1')),await W.put('film',n('2'),Date.now()+9e9),(await W.get('film','wn')).script]}""");ok('نفس الإصدار ومحتوى مختلف (أو من غير إصدار): مفيش كتابة صامتة',e==['clash',True,True,'clash','1'],e)
    # 17) التخزين فشل وقت التعارض
    BAD="()=>{const p=IDBObjectStore.prototype.put,s=Storage.prototype.setItem;IDBObjectStore.prototype.put=function(){throw new DOMException('q','QuotaExceededError')};Storage.prototype.setItem=function(k,v){if(String(v).length>200)throw new DOMException('q','QuotaExceededError');return s.call(this,k,v)};window._heal=()=>{IDBObjectStore.prototype.put=p;Storage.prototype.setItem=s}}"
    q,z=await two(F(idea='فكرة'),False);await q.evaluate(SC,'تعديل الأول');await q.wait_for_timeout(900);await z.evaluate(BAD);await z.evaluate("()=>{CORE._page.st.get().script='تعديل التاني';CORE._page.st.save()}");await z.wait_for_timeout(1500)
    s=await z.evaluate(SEE);x=await z.evaluate("[CORE._page.st.get().script,CORE._page.st.get().wid]");t=await z.inner_text('#hsClash') if await z.locator('#hsClash').count() else '';n=[await z.locator('#hsClash [data-c=%s]'%c).count() for c in ('both','other','file','retry')]
    ok('تعارض والمساحة مليانة: مفيش «محفوظين» كاذبة ولا تبديل، وفيه تنزيل نسخة',x==['تعديل التاني','w1'] and s['open']=='w1|تعديل الأول' and 'محفوظين' not in t and n==[0,0,1,1],[x,s,t,n])
    if n[2]:
        async with z.expect_download(timeout=15000) as d: await z.click('#hsClash [data-c=file]')
        raw=open(await (await d.value).path(),encoding='utf-8').read();q2=await dev();await go(q2,'index.html?v=tools');r=await q2.evaluate("async t=>{await CORE.backupApply(JSON.parse(t));return (await CORE.WK.list()).map(x=>x.P.script)}",raw);r+=await q2.evaluate("(async()=>JSON.parse((await CORE.restoreBig('hs_film'))||localStorage.getItem('hs_film')).script)()");r=str(r)+raw[:0]
        ok('والملف فيه النسختين، وبيرجع على جهاز تاني','تعديل التاني' in r and (await q2.evaluate("(async()=>JSON.parse((await CORE.restoreBig('hs_film'))||localStorage.getItem('hs_film')).script)()"))=='تعديل الأول',r)
        await z.click('#hsClash [data-c=stay]');await z.wait_for_timeout(300);await z.evaluate("()=>{CORE._page.st.get().step=1;CORE._page.st.save()}");await z.wait_for_timeout(700);b=[await z.locator('#hsClash').count(),await z.locator('#hsHeld').count(),(await z.evaluate(SEE))['open'],await z.evaluate("CORE._page.st.get().script")];ok('«خليني هنا»: شريط ثابت بيقول مش محفوظ، ومفيش كتابة فوق التانية',b==[0,1,'w1|تعديل الأول','تعديل التاني'],b)
        await z.evaluate("_heal()");await z.click('#hsHeld button');await z.wait_for_selector('#hsClash [data-c=both]');await z.click('#hsClash [data-c=both]');await z.wait_for_timeout(1500);w=await z.evaluate("async()=>[(await CORE.WK.list()).map(x=>x.P.script).sort(),CORE._page.st.get().script,!!document.getElementById('hsHeld')]");ok('والمساحة رجعت: الحل بيكمّل والنسختين موجودين','تعديل الأول' in w[0] and 'تعديل التاني' in w[0] and w[1]=='تعديل التاني' and not w[2],w)
    for pick in ('both','other'):
        q,z=await two(F(idea='فكرة'),False);await q.evaluate(SC,'تعديل الأول');await q.wait_for_timeout(900);await z.evaluate("()=>{CORE._page.st.get().script='تعديل التاني';CORE._page.st.save()}");await z.wait_for_selector('#hsClash');await z.evaluate(BAD);await z.click('#hsClash [data-c=%s]'%pick);await z.wait_for_timeout(1500);x=await z.evaluate("[CORE._page.st.get().script,CORE._page.st.get().wid]");s=await z.evaluate(SEE);t=await z.evaluate("(document.getElementById('coreToast')||{}).textContent||''");h=await z.evaluate("async()=>((await CORE.idb.get('hs_hist_film'))||{}).raw||''")
        ok('التخزين فشل بعد الاختيار ('+pick+'): النسختين موجودين على الجهاز، ومفيش نجاح كاذب',s['open']=='w1|تعديل الأول' and 'تعديل التاني' in h and '✅' not in t and (x==['تعديل التاني','w1'] if pick=='both' else x==['تعديل الأول','w1']),[x,s,t,len(h)])
    # سجل النسخ مشترك: تبويب ما يمسحش نسخ التاني
    q,z=await two(F(idea='فكرة'),False);await z.evaluate("async()=>{CORE._page.st.get().script='من التاني';await CORE._page.st.snap('ب',true)}");await q.evaluate("async()=>{CORE._page.st.get().script='من الأول';await CORE._page.st.snap('أ',true)}");await go(z,'film.html');e=await z.evaluate("CORE._page.st.histReady.then(()=>CORE._page.st.hist().map(h=>JSON.parse(h.raw).script))");ok('سجل النسخ: نسخ التبويبين فاضلة','من التاني' in e and 'من الأول' in e,e)
    ok('مفيش أخطاء JavaScript',not errs,errs[:4]);await br.close()
try: asyncio.run(main())
finally: srv.kill()
print(sum(R),'/',len(R));sys.exit(0 if R and all(R) else 1)
