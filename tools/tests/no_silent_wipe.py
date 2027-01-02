# مفيش شغل بيتمسح من غير سؤال: الوكالة، رابط الواتساب، خطة إبداع، ردود المحتوى، «جهّز المشهد»، وتقسيم «التنفيذ»
# بيانات وهمية ومن غير نت. تشغيل: python3 tools/tests/no_silent_wipe.py [مسار النسخة]
import os,sys,asyncio,subprocess,time,json,base64
ROOT=os.path.abspath(sys.argv[1]) if len(sys.argv)>1 else os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from playwright.async_api import async_playwright
srv=subprocess.Popen(['python3','-m','http.server','8861','-d',ROOT],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);B='http://localhost:8861/';R=[]
def ok(n,c,e=''): R.append(bool(c));print(('PASS ' if c else 'FAIL ')+n,str(e)[:500] if not c else '',flush=True)
IMP="""async s=>{const dt=new DataTransfer();dt.items.add(new File([s],'a.json'));const i=document.getElementById('imp');i.files=dt.files;i.dispatchEvent(new Event('change'));await new Promise(r=>setTimeout(r,500));return {n:Object.values(db.clients).map(c=>c.name),cur:C().name,saved:localStorage.agencyOS_v1,t:document.getElementById('toast').textContent}}"""
async def main():
  async with async_playwright() as pw:
    br=await pw.chromium.launch();errs=[]
    async def page(u,acc=True,init=None):
        c=await br.new_context(service_workers='block',viewport={'width':360,'height':780});p=await c.new_page();p.acc=acc;p.dl=[]
        async def H(r):
            q=r.request.url.split('?')[0].split('#')[0]
            if not q.startswith('http://localhost'): return await r.abort()
            if q==B+'director.html':# دوال اللوحة مقفولة جوه الصفحة: منفذ للاختبار بس
                t=open(ROOT+'/director.html',encoding='utf8').read();m='const SHOTS=';assert m in t
                return await r.fulfill(body=t.replace(m,'window.__ev=s=>eval(s);'+m,1),content_type='text/html; charset=utf-8')
            await r.fallback()
        await c.route('**/*',H);p.on('pageerror',lambda e:errs.append(u+': '+str(e)))
        async def D(d):
            p.dl.append(d.message)
            try: await (d.accept('سؤال عن الفروع') if p.acc else d.dismiss())
            except Exception: pass
        p.on('dialog',lambda d:asyncio.ensure_future(D(d)))
        if init: await p.goto(B+'README.md');await p.evaluate(init)
        await p.goto(B+u);await p.wait_for_timeout(1300);return p
    async def sec(n,f):
        try: await f()
        except Exception as e: ok(n+': الاختبار كمّل للآخر',False,e)

    # ---------- الوكالة ----------
    async def agency():
        X='<img src=x onerror="window.__x=1">'
        bad={'clients':{'z':{'name':X,'seg':'constructor','comps':[{'n':'"><img src=x onerror="window.__x=2">'},5],'waste':[['"><img src=x onerror="window.__x=3">',1]],'team':'x','log':[{'m':'"><img src=x onerror="window.__x=4">','rec':X}],'compl':{'0':True},'cPri':'red;"><img src=x onerror="window.__x=5">','fHead':'x\'"><img src=x onerror="window.__x=6">','notes':'ملاحظة'},'y':None},'current':'z'}
        S0="()=>{C().name='عميلي الحقيقي';C().notes='شغل مهم';C().comps=[{n:'منافس'}];save();return localStorage.agencyOS_v1}"
        for n,f in (('مش JSON','{"clients":'),('من غير عملاء','{"a":1}'),('قايمة بدل عملاء','{"clients":[]}'),('كل العملاء تالفين','{"clients":{"a":null,"b":7}}')):
            p=await page('agency.html');s=await p.evaluate(S0);r=await p.evaluate(IMP,f);ok('وكالة، ملف '+n+': مفيش حاجة تتغير',r['saved']==s and r['n']==['عميلي الحقيقي'],r)
        p=await page('agency.html',False);s=await p.evaluate(S0);r=await p.evaluate(IMP,json.dumps(bad));ok('وكالة، إلغاء الاستيراد: مفيش حاجة تتغير',len(p.dl)==1 and r['saved']==s,[p.dl,r])
        p=await page('agency.html');await p.evaluate(S0);r=await p.evaluate(IMP,json.dumps(bad));await p.wait_for_timeout(500)
        ok('وكالة، استيراد: بيضيف وما بيمسحش',sorted(r['n'])==sorted(['عميلي الحقيقي',X]) and 'شغل مهم' in r['saved'] and r['cur']==X,r)
        ok('وكالة، كود جوه بيانات العميل: بيظهر ككلام وما بيشتغلش',not await p.evaluate("window.__x||0") and X in await p.locator('#preview').inner_text(),await p.evaluate("window.__x||0"))
        ok('وكالة، باقي بيانات العميل وصلت',await p.evaluate("C().notes==='ملاحظة'&&C().comps.length===1&&C().compl[0]===true&&C().seg==='other'"))
        await p.reload();await p.wait_for_timeout(900);ok('وكالة، بعد إعادة الفتح: الاتنين موجودين ومفيش كود اشتغل',await p.evaluate("Object.keys(db.clients).length")==2 and not await p.evaluate("window.__x||0"))
        r=await p.evaluate(IMP,await p.evaluate("()=>JSON.stringify(db)"));ok('وكالة، نفس الملف تاني: مفيش تكرار',len(r['n'])==2 and 'موجودين' in r['t'],r)
        r=await p.evaluate("()=>{const d=JSON.parse(JSON.stringify(db)),k=Object.keys(d.clients).find(k=>d.clients[k].name==='عميلي الحقيقي');d.clients[k].notes='نسخة أقدم';return JSON.stringify(d)}");r=await p.evaluate(IMP,r);ok('وكالة، نفس العميل بنسخة مختلفة: الاتنين يفضلوا','شغل مهم' in r['saved'] and 'نسخة أقدم' in r['saved'] and 'عميلي الحقيقي (مستورد)' in r['n'],r)
        # بيانات قديمة ملوثة محفوظة أصلًا على الجهاز
        d=json.dumps({'clients':{'c1':bad['clients']['z']},'current':'c1'});d2=json.loads(d);d2['clients']['c1'].update(seg='',team=[[1,2]]);p=await page('agency.html',True,"()=>localStorage.setItem('agencyOS_v1',%s)"%json.dumps(json.dumps(d2)));await p.wait_for_timeout(500);ok('وكالة، بيانات ملوثة محفوظة من قبل: ما بتشتغلش',not await p.evaluate("window.__x||0"),await p.evaluate("window.__x||0"))
        p=await page('agency.html');s=await p.evaluate(S0);await p.evaluate("()=>{const o=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='agencyOS_v1')throw new DOMException('full','QuotaExceededError');return o.call(this,k,v)}}");r=await p.evaluate(IMP,json.dumps({'clients':{'q':{'name':'جديد'}}}));ok('وكالة، مساحة مليانة: القديم سليم ومفيش «اتضاف»',r['saved']==s and r['n']==['عميلي الحقيقي'] and 'مليانة' in r['t'],r)
        p=await page('agency.html');t=await p.evaluate("()=>{C().name='عيادة النور';C().cPri='#123456';C().fHead='Changa';save();renderAll();return document.getElementById('preview').innerHTML}");ok('وكالة، المعاينة العادية زي ما هي','عيادة النور' in t and ('#123456' in t or 'rgb(18, 52, 86)' in t) and 'Changa' in t,t)
    await sec('وكالة',agency)

    # ---------- رابط الواتساب ----------
    async def wa():
        L=lambda d:'wa.html#c='+base64.b64encode(json.dumps(d).encode()).decode()
        I="()=>localStorage.setItem('hs_wa_pharm',JSON.stringify({name:'صيدليتي',phone:'010',ov:{price:'ردي الخاص'}}))";G="()=>JSON.parse(localStorage.hs_wa_pharm||'{}')"
        p=await page(L({'name':'تانية'}),False,I);g=await p.evaluate(G);ok('واتساب، إلغاء: إعداداتك وردودك زي ما هي',len(p.dl)==1 and g['name']=='صيدليتي' and g['ov']=={'price':'ردي الخاص'},[p.dl,g])
        ok('واتساب، بعد الإلغاء الرابط ما بيسألش تاني',await p.evaluate("location.hash")=='')
        p=await page(L({'name':'تانية','from':'bad','deliv':'x','zz':1,'ov':{'price':'جديد','evil':'x','ask':5}}),True,I);g=await p.evaluate(G);ok('واتساب، موافقة: اتبدلت بالخانات المعروفة بس',g['name']=='تانية' and g['from']=='10:00' and g['deliv'] is True and 'zz' not in g and g['ov']=={'price':'جديد'},g)
        await p.locator('[data-a=undo]').click();await p.wait_for_timeout(300);g=await p.evaluate(G);ok('واتساب، زرار الرجوع بيرجّع القديمة بردودها',g['name']=='صيدليتي' and g['ov']=={'price':'ردي الخاص'},g)
        p=await page(L({'name':'تانية'}));g=await p.evaluate(G);ok('واتساب، موبايل جديد: بتتحمّل من غير سؤال',p.dl==[] and g['name']=='تانية' and not await p.locator('[data-a=undo]').is_visible(),[p.dl,g])
        p=await page('wa.html#c=%%%bad',True,I);g=await p.evaluate(G);ok('واتساب، رابط مكسور: مفيش حاجة تتغير',g['name']=='صيدليتي',g)
        old=await page('wa.html',True,I);u=await old.evaluate("()=>{let t='';navigator.clipboard.writeText=x=>{t=x;return Promise.resolve()};document.querySelector('[data-a=link]').click();return t}");p=await page(u.split('/')[-1]);g=await p.evaluate(G);ok('واتساب، رابط من الزرار: بيوصل كامل',g['name']=='صيدليتي' and g['phone']=='010' and g['ov']=={'price':'ردي الخاص'},[u,g])
    await sec('واتساب',wa)

    # ---------- إبداع ----------
    async def ebda():
        F='## 1. الفكرة\\nفكرة كاملة\\n## 2. السيناريو\\nنص طويل\\n## 3. النبضات\\nنبضة\\n## 4. خريطة التنفيذ\\n1. افتح الأفلام\\n2. المونتاج'
        RD="t=>{document.getElementById('raw').value=t.replace(/\\\\n/g,'\\n');document.getElementById('read').click();const S=JSON.parse(localStorage.hs_ebda3);return {o:S.plan.order,s:S.plan.sec,d:S.done}}"
        async def start(acc):
            p=await page('ebda3.html');await p.evaluate(RD,F);await p.locator('[data-dn="0"]').check();p.acc=acc;return p
        p=await start(False);n=len(p.dl);r=await p.evaluate(RD,'## النبضات\\nبس');ok('إبداع، أول خطة من غير سؤال والإلغاء بيسيب كل حاجة',n==0 and len(p.dl)==1 and len(r['o'])==4 and r['s']['3. النبضات']=='نبضة' and r['d'].get('0'),[p.dl,r])
        p=await start(True);r=await p.evaluate(RD,'## النبضات\\nنبضات جديدة');ok('إبداع، رد ناقص: بيحدّث عنوانه بس',len(r['o'])==4 and r['s']['3. النبضات']=='نبضات جديدة' and r['s']['2. السيناريو']=='نص طويل' and r['d'].get('0'),r)
        r=await p.evaluate(RD,F.replace('نص طويل','نص تاني'));ok('إبداع، رد كامل: بيستبدل بعد سؤال',r['s']['2. السيناريو']=='نص تاني' and r['d']=={} and len(p.dl)==2,[r,p.dl])
        await p.evaluate("()=>document.getElementById('fixUndo').click()");r=await p.evaluate("()=>{const S=JSON.parse(localStorage.hs_ebda3);return [S.plan.sec['2. السيناريو'],S.plan.sec['3. النبضات'],S.done['0']]}");ok('إبداع، «رجّع الخطة القديمة»: بترجع بعلاماتها',r==['نص طويل','نبضات جديدة',True],r)
        n=len(p.dl);cur=await p.evaluate("()=>planTxtOut=JSON.parse(localStorage.hs_ebda3).plan.order.map(k=>'## '+k+'\\n'+JSON.parse(localStorage.hs_ebda3).plan.sec[k]).join('\\n')");r=await p.evaluate(RD,cur);ok('إبداع، نفس الخطة تاني: مفيش سؤال ولا مسح علامات',len(p.dl)==n and r['d'].get('0'),[p.dl,r])
    await sec('إبداع',ebda)

    # ---------- ردود المحتوى ----------
    async def rep():
        p=await page('content.html');r=await p.evaluate("""()=>{const go=(a)=>{const b=document.createElement('button');b.dataset.a=a;document.body.appendChild(b);b.click();b.remove()};rpF=WADEF[0][0];go('rpAdd');const l=REP.get();l[0].text='عندنا فرعين';l.push({cat:RDEF[0][0],title:'رد قديم من غير علامة',text:'مهم'});const k=l.findIndex(x=>x.title===RDEF[0][1]);l[k].text='اتعدّل';REP.set(l);go('rpReset');const o=REP.get();return {mine:o.find(x=>x.title==='سؤال عن الفروع'),old:o.some(x=>x.title==='رد قديم من غير علامة'),back:o.find(x=>x.title===RDEF[0][1]).text===RDEF[0][2],n:o.length,want:WADEF.length+RDEF.length+2}}""")
        ok('ردود، «رجّع الأصلية»: ردودك الجديدة والقديمة تفضل',r['mine'] and r['mine']['text']=='عندنا فرعين' and r['old'],r);ok('ردود، الأصلية رجعت من غير تكرار',r['back'] and r['n']==r['want'],r)
        p.acc=False;r=await p.evaluate("()=>{const a=localStorage.hs_cs_replies,b=document.createElement('button');b.dataset.a='rpReset';document.body.appendChild(b);b.click();return a===localStorage.hs_cs_replies}");ok('ردود، إلغاء: مفيش حاجة تتغير',r)
    await sec('ردود',rep)

    # ---------- جهّز المشهد ----------
    async def board():
        ev=lambda p,c:p.evaluate("c=>__ev(c)",c)
        SET="BD=[[{s:'سالم',t:'',l:'سالم يقوم',say:''}],[{s:'سالم',t:'',l:'سالم يقعد',say:''}]];bSave();SC.shots=[{lines:['سالم يقوم'],say:[],dur:3}];$('scTxt').value='1. سالم يقوم من الكرسي';[localStorage.getItem(BK),JSON.stringify(SC.shots),JSON.stringify(S)]"
        NOW="[localStorage.getItem(BK),JSON.stringify(SC.shots),JSON.stringify(S)]"
        p=await page('director.html',False);a=await ev(p,SET);await ev(p,"$('scGo').click();1");await p.wait_for_timeout(900);b=await ev(p,NOW);ok('لوحة، إلغاء «جهّز المشهد»: الخطوات والتقسيم واللوحة والنص زي ما هم',len(p.dl)==1 and a==b and (await ev(p,"$('scTxt').value")).startswith('1.'),[p.dl,a[:2],b[:2]])
        p=await page('director.html',False);a=await ev(p,SET+".length;SC.shots=[];"+NOW);await ev(p,"$('scGo').click();1");await p.wait_for_timeout(600);b=await ev(p,NOW);ok('لوحة، خطوات من غير تقسيم قديم: بيسأل برضه',len(p.dl)==1 and a[0]==b[0],[p.dl,a[0],b[0]])
        p=await page('director.html');await ev(p,SET.replace('سالم يقوم من الكرسي','كلام مفيهوش أي فعل معروف'));a=(await ev(p,NOW))[0];await ev(p,"$('scTxt').value='...';$('scGo').click();1");await p.wait_for_timeout(1500);b=(await ev(p,NOW))[0];ok('لوحة، التقسيم فشل: الخطوات تفضل',a==b and len(json.loads(b))==2,[a,b])
        p=await page('director.html');await ev(p,SET);await ev(p,"$('scTxt').value='دكتور إتش يقوم. دكتور إتش يقعد.';$('scGo').click();1")
        for _ in range(40):
            await p.wait_for_timeout(300)
            if await ev(p,"!scBusy&&SC.shots.length>0&&!SC.shots[0].lines.includes('سالم يقوم')"): break
        r=await ev(p,"[BD.length,BD[0].length,SC.shots.length,SC.shots[0].lines.join()]");ok('لوحة، موافقة وتقسيم ناجح: القديم اتبدّل',len(p.dl)==1 and r[:2]==[1,0] and r[2]>0 and 'إتش' in r[3],[p.dl,r])
    await sec('لوحة',board)

    # ---------- التنفيذ ----------
    async def execu():
        async def start(acc,txt):
            p=await page('execute.html');await p.evaluate("t=>{$('script').value=t;split();P.shots.forEach((s,i)=>{putFile('m'+s.id,new Blob(['img'+i]));putFile('a'+s.id,new Blob(['voice'+i]));s.audioDur=i+3});save()}",txt);p.acc=acc;return p
        SP="""async t=>{$('script').value=t;split();await new Promise(r=>setTimeout(r,200));const o=[];for(const s of P.shots)o.push([s.n,files['m'+s.id]?await files['m'+s.id].text():'',files['a'+s.id]?await files['a'+s.id].text():'',s.audioDur,!!s.old]);return o}"""
        DB="()=>new Promise(r=>{const q=db.transaction('f').objectStore('f').getAllKeys();q.onsuccess=()=>r(q.result.filter(k=>/^[ma]/.test(k)).length)})"
        T='الجملة الأولى عن فيتامين سي | vitamin |\nالجملة التانية عن النوم | sleep |\n | city night |\n | empty road |'
        p=await start(True,T);r=await p.evaluate(SP,T.replace('الأولى','الأولي').replace('سي ','سي ده '));ok('تنفيذ، تصحيح كلمة: الصورة والتسجيل يفضلوا، والتسجيل عليه تنبيه',p.dl==[] and r[0][1:]==['img0','voice0',3,True] and r[1][1:]==['img1','voice1',4,False],[p.dl,r])
        ok('تنفيذ، التنبيه ظاهر على اللقطة',await p.get_by_text('التسجيل ده على الكلام القديم').count()==1)
        await p.get_by_role('button',name='التسجيل لسه مناسب').click();ok('تنفيذ، «لسه مناسب» بيشيل التنبيه والتسجيل موجود',await p.evaluate("()=>!P.shots[0].old&&!!files['a'+P.shots[0].id]"))
        p=await start(True,T);r=await p.evaluate(SP,' | empty road |\nالجملة التانية عن النوم | sleep |\n | city night |\nالجملة الأولى عن فيتامين سي | vitamin |');ok('تنفيذ، ترتيب جديد مع لقطات صامتة: كل صورة مع لقطتها',[x[1] for x in r]==['img3','img1','img2','img0'] and p.dl==[],[p.dl,r])
        p=await start(False,T);a=await p.evaluate("()=>JSON.stringify(P.shots)");await p.evaluate(SP,'كلام مختلف خالص | x |');b=await p.evaluate("()=>JSON.stringify(P.shots)");ok('تنفيذ، نص جديد وإلغاء: كل اللقطات والملفات زي ما هي',len(p.dl)==1 and a==b and await p.evaluate(DB)==8,[p.dl,b])
        p=await start(True,T);r=await p.evaluate(SP,'الجملة الأولى عن فيتامين سي | vitamin |');ok('تنفيذ، موافقة على شيل لقطات: ملفاتها بس تتمسح',len(p.dl)==1 and 'النوم' in p.dl[0] and 'فيتامين' not in p.dl[0] and r==[['الجملة الأولى عن فيتامين سي','img0','voice0',3,False]] and await p.evaluate(DB)==2,[p.dl,r])
        p=await start(True,T);await p.evaluate("async()=>{const t=document.querySelector('#shots textarea');t.value='الجملة الأولى متعدّلة';t.onchange();await new Promise(r=>setTimeout(r,200))}");ok('تنفيذ، تعديل الكلام جوه اللقطة: التسجيل يفضل وعليه تنبيه',await p.evaluate("()=>!!files['a'+P.shots[0].id]&&P.shots[0].old===1&&P.shots[0].audioDur===3"))
        p=await page('execute.html');await p.evaluate("()=>{$('script').value='واحد | a |\\nاتنين | b |';split()}");r=await p.evaluate(SP,'تلاتة | c |');ok('تنفيذ، لقطات من غير ملفات: مفيش سؤال زيادة',p.dl==[] and len(r)==1,[p.dl,r])
        p=await page('execute.html');r=await p.evaluate(SP,'\n'.join(f'جملة رقم {i} عن موضوع {i%7} | q{i} |' for i in range(150)));t=await p.evaluate("t=>{const a=performance.now();$('script').value=t;split();return performance.now()-a}",'\n'.join(f'جملة رقم {i} عن الموضوع {i%7} | q{i} |' for i in range(150)));ok('تنفيذ، 150 لقطة اتعدلوا كلهم: أقل من 8 ثواني',t<8000,t)
    await sec('تنفيذ',execu)
    ok('مفيش أخطاء JS',not errs,errs);await br.close()
try: asyncio.run(main())
finally: srv.terminate()
print(f'{sum(R)}/{len(R)}');sys.exit(0 if R and all(R) else 1)
