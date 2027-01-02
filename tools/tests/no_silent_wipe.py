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
        try: await asyncio.wait_for(f(),150)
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
        # مراجعة Dot على cfcf98a5 (6): نافذتين على نفس الجهاز
        p=await page('agency.html');await p.evaluate(S0);q=await p.context.new_page();q.on('dialog',lambda d:asyncio.ensure_future(d.accept()));await q.goto(B+'agency.html');await q.wait_for_timeout(700)
        await q.evaluate("()=>{window.addEventListener('storage',e=>e.stopImmediatePropagation(),true)}");await p.evaluate("()=>{C().notes='تعديل أحدث من A';save()}");r=await q.evaluate(IMP,json.dumps({'clients':{'q':{'name':'جديد'}}}));ok('وكالة، نافذتين: استيراد من B ما بيمسحش تعديل A','تعديل أحدث من A' in r['saved'] and 'جديد' in r['saved'],r)
        await p.evaluate("()=>{C().notes='تعديل تاني من A';save()}");s=await p.evaluate("localStorage.agencyOS_v1");ok('وكالة، نافذتين: حفظ A بعدها ما بيمسحش العميل المستورد','تعديل تاني من A' in s and 'جديد' in s,s)
        await q.evaluate("()=>{db.current=Object.keys(db.clients).find(k=>db.clients[k].name==='جديد');delClient()}");s=await p.evaluate("localStorage.agencyOS_v1");ok('وكالة، نافذتين: المسح من B بيتمسح هو بس','جديد' not in s and 'تعديل تاني من A' in s,s)
        await p.bring_to_front();await p.evaluate("()=>{window.dispatchEvent(new Event('focus'))}");await p.evaluate("()=>{C().notes='تالت';save()}");s=await p.evaluate("localStorage.agencyOS_v1");ok('وكالة، نافذتين: العميل الممسوح ما بيرجعش من A','جديد' not in s and 'تالت' in s,s)
        # مراجعة Dot على 373827d7 (7): نفس العميل من نافذتين قبل المزامنة
        async def two():
            p=await page('agency.html');await p.evaluate("()=>{C().name='عميل';C().log=[{m:'1',rec:5}];save();newClient();C().name='تاني';save();db.current=Object.keys(db.clients)[0];save();renderAll()}");q=await p.context.new_page();await q.add_init_script("for(const k of ['storage','focus','pageshow'])window.addEventListener(k,e=>e.stopImmediatePropagation(),true);document.addEventListener('visibilitychange',e=>e.stopImmediatePropagation(),true)");await q.goto(B+'agency.html');await q.wait_for_timeout(700);return p,q
        GS="()=>Object.values(JSON.parse(localStorage.agencyOS_v1).clients)"
        ty=lambda p,k,v:p.evaluate("a=>{const e=document.querySelector('[data-k=\"'+a[0]+'\"]');e.value=a[1];e.oninput()}",[k,v])
        p,q=await two();await ty(p,'notes','ملاحظة A');await p.evaluate("()=>{C().log.push({m:'2',rec:7});save()}");await ty(q,'area','عنوان B');await q.evaluate("()=>{C().log.push({m:'3',rec:9});C().log[0].rec=6;save()}");s=(await q.evaluate(GS))[0];ok('وكالة، خانتين في نفس العميل من نافذتين: الاتنين يفضلوا',s.get('notes')=='ملاحظة A' and s.get('area')=='عنوان B' and [(x['m'],x['rec']) for x in s['log']]==[('1',6),('2',7),('3',9)],[s.get('notes'),s.get('area'),s['log']])
        await q.wait_for_timeout(300);ok('وكالة، النافذة التانية بتعرض تعديل الأولى بعد الحفظ',await q.evaluate("()=>{document.activeElement.blur();return document.querySelector('[data-k=notes]').value}")=='ملاحظة A')
        p,q=await two();await p.evaluate("()=>delClient()");await ty(q,'notes','تعديل متأخر');s=await q.evaluate(GS);ok('وكالة، عميل اتمسح من A: حفظ B ما بيرجّعوش',[x['name'] for x in s]==['تاني'],[x['name'] for x in s]);await q.wait_for_timeout(300);ok('وكالة، وB بتنتقل لعميل موجود وتقولك',await q.evaluate("C().name")=='تاني' and 'اتمسح' in await q.evaluate("document.getElementById('toast').textContent"))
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
        # مراجعة Dot على cfcf98a5 (7)
        FULL="()=>{const o=Storage.prototype.setItem;window.__o=o;Storage.prototype.setItem=function(k,v){if(k==='hs_wa_pharm')throw new DOMException('full','QuotaExceededError');return o.call(this,k,v)}}"
        p=await page(L({'name':'B','ov':{'price':'رد B'}}),True,I);ctx=p.context;await p.add_init_script('('+FULL+')()');await p.goto('about:blank');await p.goto(B+L({'name':'C'}));await p.wait_for_timeout(700);nm=await p.evaluate("()=>({nm:document.getElementById('nm').textContent,f:document.getElementById('f_name').value})")
        await p.locator('[data-a=undo]').click();await p.wait_for_timeout(200);x=await p.evaluate("()=>{let t='';navigator.clipboard.writeText=x=>{t=x;return Promise.resolve()};document.querySelector('[data-a=copyall]').click();return [t.includes('رد B'),t.includes('ردي الخاص'),document.querySelector('textarea[data-k=price]').value,document.getElementById('f_name').value]}")
        ok('واتساب، مساحة مليانة: الشاشة والنسخ على B مع بعض','B' in nm['nm'] and nm['f']=='B' and x==[True,False,'رد B','B'],[nm,x])
        p2=await ctx.new_page();p2.on('dialog',lambda d:asyncio.ensure_future(d.accept()));await p2.goto(B+'wa.html');await p2.wait_for_timeout(500);await p2.locator('[data-a=undo]').click();await p2.wait_for_timeout(200);g=await p2.evaluate(G);ok('واتساب، بعد الفشل الرجوع لـA لسه موجود',g['name']=='صيدليتي' and g['ov']=={'price':'ردي الخاص'},g)
        u=await p2.evaluate("()=>{let t='';navigator.clipboard.writeText=x=>{t=x;return Promise.resolve()};document.querySelector('[data-a=link]').click();return JSON.parse(decodeURIComponent(escape(atob(t.split('#c=')[1]))))}");ok('واتساب، الرابط ما فيهوش النسخة القديمة',sorted(u)==sorted(['name','from','to','phone','addr','deliv','dtime','dfee','darea','pay','ov']),u)
        p=await page(L({'name':'ناقص'}),True,I);g=await p.evaluate(G);ok('واتساب، رابط ناقص: الخانات اللي مش فيه تفضل زي ما هي',g['name']=='ناقص' and g['phone']=='010' and g['ov']=={'price':'ردي الخاص'},g)
        I3="()=>localStorage.setItem('hs_wa_pharm',JSON.stringify({name:'صيدليتي',phone:'010',ov:{price:'ردي الخاص',pay:'دفع'}}))";p=await page(L({'from':'99:99','ov':{'price':'جديد'}}),True,I3);g=await p.evaluate(G);ok('واتساب، رابط فيه رد واحد ووقت غلط: باقي الردود والمواعيد تفضل',g['ov']=={'price':'جديد','pay':'دفع'} and g.get('from','10:00')=='10:00',g)
        p=await page(L({'x':1}),True,I);g=await p.evaluate(G);ok('واتساب، رابط مالوش علاقة: مفيش سؤال ولا تغيير',p.dl==[] and g['name']=='صيدليتي',[p.dl,g])
        p=await page('wa.html#c=%%%bad',True,I);g=await p.evaluate(G);ok('واتساب، رابط مكسور: مفيش حاجة تتغير',g['name']=='صيدليتي',g)
        old=await page('wa.html',True,I);u=await old.evaluate("()=>{let t='';navigator.clipboard.writeText=x=>{t=x;return Promise.resolve()};document.querySelector('[data-a=link]').click();return t}");p=await page(u.split('/')[-1]);g=await p.evaluate(G);ok('واتساب، رابط من الزرار: بيوصل كامل',g['name']=='صيدليتي' and g['phone']=='010' and g['ov']=={'price':'ردي الخاص'},[u,g])
    await sec('واتساب',wa)

    # ---------- إبداع ----------
    async def ebda():
        F='## 1. الفكرة\\nفكرة كاملة\\n## 2. السيناريو\\nنص طويل\\n## 3. النبضات\\nنبضة\\n## 4. خريطة التنفيذ\\n1. افتح الأفلام\\n2. المونتاج'
        RD="t=>{document.getElementById('raw').value=t.replace(/\\\\n/g,'\\n');document.getElementById('read').click();const S=JSON.parse(localStorage.hs_ebda3);return {o:S.plan.order,s:S.plan.sec,d:S.done}}"
        async def start(acc):
            p=await page('ebda3.html');await p.evaluate(RD,F);await p.locator('[data-dn="0"]').check();p.acc=acc;return p
        p=await start(False);n=len(p.dl);r=await p.evaluate(RD,'## النبضات\\nبس');ok('إبداع، أول خطة من غير سؤال والإلغاء بيسيب كل حاجة',n==0 and len(p.dl)==1 and len(r['o'])==4 and r['s']['النبضات الزمنية']=='نبضة' and r['d'].get('0'),[p.dl,r])
        p=await start(True);r=await p.evaluate(RD,'## النبضات\\nنبضات جديدة');ok('إبداع، رد ناقص: بيحدّث عنوانه بس',len(r['o'])==4 and r['s']['النبضات الزمنية']=='نبضات جديدة' and r['s']['2. السيناريو']=='نص طويل' and r['d'].get('0'),r)
        r=await p.evaluate(RD,F.replace('نص طويل','نص تاني'));ok('إبداع، رد كامل: بيستبدل بعد سؤال',r['s']['2. السيناريو']=='نص تاني' and r['d']=={} and len(p.dl)==2,[r,p.dl])
        await p.evaluate("()=>document.getElementById('fixUndo').click()");r=await p.evaluate("()=>{const S=JSON.parse(localStorage.hs_ebda3);return [S.plan.sec['2. السيناريو'],S.plan.sec['النبضات الزمنية'],S.done['0']]}");ok('إبداع، «رجّع الخطة القديمة»: بترجع بعلاماتها',r==['نص طويل','نبضات جديدة',True],r)
        n=len(p.dl);cur=await p.evaluate("()=>planTxtOut=JSON.parse(localStorage.hs_ebda3).plan.order.map(k=>'## '+k+'\\n'+JSON.parse(localStorage.hs_ebda3).plan.sec[k]).join('\\n')");r=await p.evaluate(RD,cur);ok('إبداع، نفس الخطة تاني: مفيش سؤال ولا مسح علامات',len(p.dl)==n and r['d'].get('0'),[p.dl,r])
        # مراجعة Dot على cfcf98a5 (3)
        F2='## بطاقة العمل\\nالنوع: فيلم\\n## النبضات الزمنية\\nقديمة\\n## المراجع المطلوبة\\nمراجع\\n## خريطة التنفيذ\\n1. افتح الأفلام'
        async def s2(): 
            p=await page('ebda3.html');await p.evaluate(RD,F2);return p
        p=await s2();r=await p.evaluate(RD,'## النبضات\\nجديدة');ok('إبداع، نفس القسم باسم مختصر: بيتحدّث مكانه',r['o']==['بطاقة العمل','النبضات الزمنية','المراجع المطلوبة','خريطة التنفيذ'] and r['s']['النبضات الزمنية']=='جديدة',r)
        p=await s2();r=await p.evaluate(RD,'## النبضات\\nأول\\n## النبضات\\nتاني');ok('إبداع، عنوان مكرر: الاتنين يتجمعوا من غير خطأ','أول' in r['s']['النبضات الزمنية'] and 'تاني' in r['s']['النبضات الزمنية'] and len(r['o'])==4,r)
        p=await s2();r=await p.evaluate(RD,'## بطاقة العمل\\nالنوع: إعلان\\n## النبضات\\nج\\n## خريطة التنفيذ\\n1. س\\n## ملاحظات الإنتاج\\nجديد');ok('إبداع، ناقص بنفس عدد العناوين: الغايب يفضل والجديد يتضاف',r['s'].get('المراجع المطلوبة')=='مراجع' and r['s'].get('ملاحظات الإنتاج')=='جديد' and len(r['o'])==5 and 'المراجع' in p.dl[-1] and 'ملاحظات الإنتاج' in p.dl[-1],[r,p.dl])
        p=await s2();r=await p.evaluate(RD,'## النبضات\\n\\n## المراجع المطلوبة\\nمراجع 2');ok('إبداع، عنوان فاضي: ما بيمسحش القديم',r['s']['النبضات الزمنية']=='قديمة' and r['s']['المراجع المطلوبة']=='مراجع 2',r)
        p=await s2();n=len(p.dl);r=await p.evaluate(RD,'## النبضات\\n\\n');ok('إبداع، كله فاضي: مفيش تغيير',r['s']['النبضات الزمنية']=='قديمة',r)
        p=await s2();await p.evaluate("()=>{const k=document.getElementById('kindFix');k.value='song';k.onchange()}");a=await p.evaluate("()=>[JSON.parse(localStorage.hs_ebda3).kindFix,document.getElementById('kind').value]");await p.evaluate(RD,F2.replace('قديمة','تانية'));await p.evaluate("()=>document.getElementById('fixUndo').click()");b=await p.evaluate("()=>[JSON.parse(localStorage.hs_ebda3).kindFix,document.getElementById('kind').value]");ok('إبداع، الرجوع بيرجّع النوع اللي اخترته',a==b and a[0]=='song',[a,b])
        # مراجعة Dot على 373827d7 (3 و4)
        GO="()=>{document.getElementById('kindFix').value='film';document.getElementById('kindFix').onchange();try{const o=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='hs_ebda3_go'){window.__go=v;throw 1}return o.call(this,k,v)};document.getElementById('go').click();Storage.prototype.setItem=o}catch(e){}return JSON.parse(window.__go).data}"
        F3='## بطاقة العمل\\nالنوع: فيلم\\n## الفكرة والهوك\\nالفكرة الأصلية\\n## النبضات الزمنية\\nن'
        async def s3(x=F3):
            p=await page('ebda3.html');await p.evaluate(RD,x);return p
        p=await s3();r=await p.evaluate(RD,'## أفكار بديلة للهوك\\nبدائل');ok('إبداع، «أفكار بديلة للهوك» قسم جديد مش بديل للفكرة',r['s']['الفكرة والهوك']=='الفكرة الأصلية' and r['s'].get('أفكار بديلة للهوك')=='بدائل',r)
        p=await s3();r=await p.evaluate(RD,'## بطاقة المشروع\\nالنوع: فيلم\\n## الهوك\\nفكرة تانية\\n## النبضات\\nن2');d=await p.evaluate(GO);ok('إبداع، «الهوك» بيتحفظ باسم القسم المعتمد والفكرة بتوصل للتسليم',r['o']==['بطاقة العمل','الفكرة والهوك','النبضات الزمنية'] and 'فكرة تانية' in d['idea'],[r,d.get('idea')])
        ok('إبداع، السؤال بيقول أنهي اسم اتحسب بدل مين',any('«الهوك» هيتحط مكان «الفكرة والهوك»' in x for x in p.dl),p.dl)
        p=await s3('## الهوك\\nفكرة أولى\\n## النبضات\\nن');d=await p.evaluate(GO);ok('إبداع، أول خطة بأسماء مختصرة: الفكرة بتوصل','فكرة أولى' in d['idea'],d.get('idea'))
        for a1,a2 in (('## الفكرة والهوك\\nفيلم واقعي 30 ثانية','## الفكرة\\nأنيمي 60 ثانية'),('فيلم واقعي 30 ثانية\\n## الفكرة والهوك\\nفكرة','أنيمي 60 ثانية\\n## الفكرة والهوك\\nفكرة جديدة')):
            p=await s3(a1);d0=await p.evaluate(GO);await p.evaluate(RD,a2);d1=await p.evaluate(GO);await p.evaluate("()=>document.getElementById('fixUndo').click()");d2=await p.evaluate(GO);ok('إبداع، الرجوع بيرجّع المدة والشكل الفعليين',(d0['sec'],d1['sec'],d2['sec'])==(30,60,30) and d0.get('visual')==d2.get('visual')!=d1.get('visual') and d0==d2,[[x['sec'],x.get('visual')] for x in (d0,d1,d2)])
        p=await s3();r=await p.evaluate(RD,'## النبضات\\nن جديدة');d=await p.evaluate(GO);ok('إبداع، رد ناقص ما بيغيّرش المدة والنوع','ن جديدة' in d['idea'] and 'الفكرة الأصلية' in d['idea'],d.get('idea'))
        # مراجعة Dot على d6ccbc1a (1): خطط محفوظة من 229، المواصفات فوق العناوين بس
        OLD="()=>{const sec={'الفكرة والهوك':'فكرة قديمة','النبضات الزمنية':'ن'};return {wname:'قديمة',kind:'film',raw:'فيلم صامت واقعي 30 ثانية 16:9\\n## الفكرة والهوك\\nفكرة قديمة\\n## النبضات الزمنية\\nن',plan:{order:Object.keys(sec),sec},done:{}}}"
        chk=lambda d:(d.get('sec'),d.get('aspect'),d.get('lang'),d.get('visual'))==(30,'16:9','silent','real')
        p=await page('ebda3.html');await p.evaluate("o=>{CORE.gdConnect=async()=>true;CORE.gdList=async()=>[{id:'f1',name:'قديمة',modifiedTime:new Date().toISOString(),appProperties:{}}];CORE.gdOld=async()=>[];CORE.gdTwin=()=>String();CORE.gdLoad=async()=>o;CORE.gdClaim=async()=>true}",await p.evaluate(OLD))
        await p.evaluate("()=>document.getElementById('dOpen').click()");await p.wait_for_timeout(600);await p.locator('#dList [data-op]').first.click();await p.wait_for_timeout(600);d=await p.evaluate(GO);ok('إبداع، خطة 229 من Drive: المدة والمقاس والصمت والشكل يوصلوا',chk(d) and 'فكرة قديمة' in d['idea'],d)
        await p.evaluate(RD,'أنيمي 60 ثانية 9:16\\n## الفكرة والهوك\\nجديدة\\n## النبضات\\nن2');await p.evaluate("()=>document.getElementById('fixUndo').click()");d=await p.evaluate(GO);ok('إبداع، خطة 229 من Drive، تعديل ورجوع: المواصفات الأصلية رجعت',chk(d),d)
        p=await page('ebda3.html',True,"()=>localStorage.setItem('hs_ebda3',JSON.stringify(("+OLD+")()))");d=await p.evaluate(GO);ok('إبداع، خطة 229 محفوظة على الجهاز: نفس المواصفات',chk(d),d)
        p=await page('ebda3.html',True,"()=>{const o=("+OLD+")();o.prevPlan='## الفكرة والهوك\\nالأقدم\\n## النبضات\\nن';localStorage.setItem('hs_ebda3',JSON.stringify(o))}");await p.evaluate("()=>document.getElementById('fixUndo').click()");d=await p.evaluate(GO);ok('إبداع، رجوع محفوظ من 229: المواصفات تفضل زي 229',chk(d) and 'الأقدم' in d['idea'],d)
    await sec('إبداع',ebda)

    # ---------- ردود المحتوى ----------
    async def rep():
        p=await page('content.html');r=await p.evaluate("""()=>{const go=(a)=>{const b=document.createElement('button');b.dataset.a=a;document.body.appendChild(b);b.click();b.remove()};rpF=WADEF[0][0];go('rpAdd');const l=REP.get();l[0].text='عندنا فرعين';l.push({cat:RDEF[0][0],title:'رد قديم من غير علامة',text:'مهم'});const k=l.findIndex(x=>x.title===RDEF[0][1]);l[k].text='اتعدّل';REP.set(l);go('rpReset');const o=REP.get();return {mine:o.find(x=>x.title==='سؤال عن الفروع'),old:o.some(x=>x.title==='رد قديم من غير علامة'),back:o.find(x=>x.title===RDEF[0][1]).text===RDEF[0][2],n:o.length,want:WADEF.length+RDEF.length+2}}""")
        ok('ردود، «رجّع الأصلية»: ردودك الجديدة والقديمة تفضل',r['mine'] and r['mine']['text']=='عندنا فرعين' and r['old'],r);ok('ردود، الأصلية رجعت، ونسختك المعدّلة جنبها',r['back'] and r['n']==r['want']+1,r)
        # مراجعة Dot على cfcf98a5 (5): رد شخصي من 229 بنفس عنوان رد أصلي
        r=await p.evaluate("""()=>{const go=a=>{const b=document.createElement('button');b.dataset.a=a;document.body.appendChild(b);b.click();b.remove()};localStorage.removeItem('hs_cs_replies');const l=REP.get();l.unshift({cat:WADEF[0][0],title:WADEF[0][1],text:'ترحيبي أنا'});REP.set(l);go('rpReset');const a=REP.get();go('rpReset');const b=REP.get();return [a.filter(x=>x.text==='ترحيبي أنا').length,a.filter(x=>x.text===WADEF[0][2]).length,a.length===b.length]}""");ok('ردود، رد شخصي قديم بعنوان أصلي: بيفضل، ومن غير تكرار',r==[1,1,True],r)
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
        # مراجعة Dot على cfcf98a5 (4): التقسيم «نجح» بس التجهيز فشل
        p=await page('director.html');a=await ev(p,SET);await ev(p,"$('scTxt').value='لقطة للمكان من الخارج';$('scGo').click();1");await p.wait_for_timeout(800)
        for _ in range(60):
            if await ev(p,"!scBusy&&!runBusy&&!window.__goBusy"): break
            await p.wait_for_timeout(300)
        await p.wait_for_timeout(700);b=await ev(p,NOW);sa,sb=json.loads(a[2]),json.loads(b[2]);ok('لوحة، التجهيز فشل: الخطوات والتقسيم واللوحة رجعوا',a[0]==b[0] and a[1]==b[1] and sa['actors']==sb['actors'] and sa.get('place')==sb.get('place'),[a[:2],b[:2]])
        ok('لوحة، بعد الفشل: بيقولك، وكلامك الجديد لسه مكتوب','رجّع' in await ev(p,"$('scSt').textContent") and 'الخارج' in await ev(p,"$('scTxt').value"),await ev(p,"$('scSt').textContent"))
        await p.reload();await p.wait_for_timeout(1500);ok('لوحة، بعد إعادة الفتح: القديم محفوظ',(await ev(p,"localStorage.getItem(BK)"))==a[0] and 'سالم يقوم' in await ev(p,"JSON.stringify(SC.shots)"))
        for acc in (True,False):
            p=await page('director.html');a=await ev(p,SET);await ev(p,"window.__n=0;{const q0=runDolls;runDolls=async(...x)=>++window.__n>1?false:q0(...x)};1")# اللقطة التانية بتفشل;p.acc=True
            await ev(p,"$('scTxt').value='دكتور إتش يقوم. عمو فهيم يضرب دكتور إتش. دكتور إتش يقعد';$('scGo').click();1")
            for _ in range(40):
                await p.wait_for_timeout(50)
                if p.dl: break
            p.acc=acc
            for _ in range(80):
                await p.wait_for_timeout(300)
                if len(p.dl)>1: break
                if await ev(p,"!scBusy&&!goBusy"): break
            await p.wait_for_timeout(900);b=await ev(p,NOW);ok('لوحة، نص التجهيز نجح، '+('كمّل بالجديد' if acc else 'رجّع القديم'),len(p.dl)==2 and ((b[0]=='[[]]' and 'إتش' in b[1]) if acc else (a[0]==b[0] and a[1]==b[1])),[p.dl,b[:2]])
        p=await page('director.html');await ev(p,"$('scTxt').value='لقطة للمكان من الخارج';$('scGo').click();1");await p.wait_for_timeout(4000);ok('لوحة، مفيش قديم والتجهيز فشل: التقسيم يفضل عشان يتعدّل',p.dl==[] and await ev(p,"SC.shots.length")==1,p.dl)
        # مراجعة Dot على 373827d7 (5 و6)
        MAN="S.actors[0].x=1.7;S.actors[0].rot=33;S.cam.az=40;S.snapA={actors:JSON.parse(JSON.stringify(S.actors)),img:'data:x'};save();JSON.stringify(S)"
        WT="$('scTxt').value='لقطة للمكان من الخارج';$('scGo').click();1"
        p=await page('director.html');a=await ev(p,MAN);await ev(p,WT);await p.wait_for_timeout(4000);b=await ev(p,"JSON.stringify(S)");x,y=json.loads(a),json.loads(b);ok('لوحة مترتبة بإيدك من غير خطوات: بيسأل، والفشل بيرجّعها',len(p.dl)==1 and all(x[k]==y[k] for k in ('actors','cam','snapA')),[p.dl,x['cam'],y['cam'],bool(y['snapA'])])
        p=await page('director.html',False);a=await ev(p,MAN);await ev(p,WT);await p.wait_for_timeout(900);ok('لوحة مترتبة بإيدك، إلغاء: زي ما هي',len(p.dl)==1 and json.loads(a)['snapA']==json.loads(await ev(p,"JSON.stringify(S)"))['snapA'],p.dl)
        p=await page('director.html');a=await ev(p,SET);await ev(p,"scSave();S.actors[0].x=1.3;save();1");await p.wait_for_timeout(500);await ev(p,"{const q0=runDolls;runDolls=()=>new Promise(()=>{})}$('scTxt').value='دكتور إتش يقوم. دكتور إتش يقعد.';$('scGo').click();1");await p.wait_for_timeout(1500)
        ok('لوحة، وسط التجهيز فعلًا',await ev(p,"scBusy")==1);await p.reload();await p.wait_for_timeout(2200);r=await ev(p,"[localStorage.getItem(BK),JSON.stringify(SC.shots),S.actors[0].x,$('scSt').textContent,$('scTxt').value]");ok('لوحة، التطبيق اتقفل وسط التجهيز: القديم بيرجع والكلام الجديد مكتوب',r[0]==a[0] and 'سالم يقوم' in r[1] and r[2]==1.3 and 'اتقفل' in r[3] and 'إتش يقعد' in r[4],r)
        await p.reload();await p.wait_for_timeout(1500);ok('لوحة، والرجوع بيحصل مرة واحدة','اتقفل' not in await ev(p,"$('scSt').textContent") and 'سالم يقوم' in await ev(p,"JSON.stringify(SC.shots)"))
        p=await page('director.html');await ev(p,SET);await ev(p,"$('scTxt').value='دكتور إتش يقوم. دكتور إتش يقعد.';$('scGo').click();1");await p.wait_for_timeout(5000);await p.reload();await p.wait_for_timeout(1500);r=await ev(p,"[localStorage.getItem(BK),JSON.stringify(SC.shots)]");ok('لوحة، نجاح وبعده إعادة فتح: الجديد يفضل',r[0]=='[[]]' and 'إتش' in r[1],r[0])
        # مراجعة Dot على d6ccbc1a (2): تفاصيل مكتوبة بالإيد من غير تحريك حاجة
        p=await page('director.html');await p.wait_for_timeout(1200);ok('لوحة جديدة ما اتلمستش: مفيش سؤال زيادة',await ev(p,"save(),handMade()")==False)
        for n,js in (('تفصيل الوضع الأخير',"$('endX').value='his hand shakes';$('endX').oninput()"),('خطوة حركة',"{const e=document.querySelector('[data-k=react][data-f=x]');e.value='falls slowly';e.oninput()}"),('كلام إضافي',"S.extra='أحمد يبتسم';save()"),('إضاءة',"S.light.side=12;save()"),('رسم بالإيد',"S.sketch.strokes.push({p:[[.1,.1,.5],[.2,.2,.5]]});save()"),('وصف المكان',"S.placeDesc='سطح بيت';save()"),('المدة',"S.dur=9;save()")):
            p=await page('director.html',False);await ev(p,js+";1");a=json.loads(await ev(p,"JSON.stringify(S)"));await ev(p,"$('scTxt').value='دكتور إتش يقوم. دكتور إتش يقعد.';$('scGo').click();1");await p.wait_for_timeout(700);b=json.loads(await ev(p,"JSON.stringify(S)"));ok('لوحة، '+n+' بالإيد بس: بيسأل، والإلغاء بيسيبه',len(p.dl)==1 and all(a[k]==b[k] for k in ('steps','extra','light','placeDesc','dur','actors')),p.dl)
        p=await page('director.html',False);await ev(p,"S.showNames=!S.showNames;S.thirds=!S.thirds;S.sel='a2';S.ratio='16:9';save();1");ok('لوحة، اختيارات العرض والمقاس: مش بتتحسب تعديل',await ev(p,"handMade()")==False)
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
        # مراجعة Dot على cfcf98a5 (1): لقطات متشابهة الكلام
        im=lambda r:[x[1]+'/'+x[2] for x in r]
        p=await start(True,'تمام | pharmacy | دكتور\nتمام | street | عم فهيم');r=await p.evaluate(SP,'تمام | street night | عم فهيم\nتمام | pharmacy interior | دكتور');ok('تنفيذ، كلام متشابه واتعكس مع تعديل البحث: كل ملف مع لقطته',im(r)==['img1/voice1','img0/voice0'] and p.dl==[],[r,p.dl])
        p=await start(True,' | city | دكتور\n | city | عم فهيم');r=await p.evaluate(SP,' | city night | عم فهيم\n | city night | دكتور');ok('تنفيذ، صامتتين بنفس البحث واتعكسوا: كل ملف مع لقطته',im(r)==['img1/voice1','img0/voice0'],r)
        p=await start(True,'تمام | pharmacy | دكتور\nتمام | street | عم فهيم');r=await p.evaluate(SP,'تمام | pharmacy | عم فهيم\nتمام | street | دكتور');ok('تنفيذ، الأدلة متعارضة: ما بيخمنش في السكوت',await p.locator('#pickSh').count()==1 or 'راجع' in await p.evaluate("$('msg').textContent"),await p.evaluate("$('msg').textContent"))
        D3='تمام | a | \nتمام | a | \nتمام | a | '
        p=await start(True,D3);a=await p.evaluate("()=>JSON.stringify(P.shots)");await p.evaluate(SP,'تمام | a | \nتمام | a | ');ok('تنفيذ، لقطة من 3 متطابقين اتشالت: بيسأل ومفيش حاجة اتغيّرت لسه',await p.locator('#pickSh').count()==1 and await p.evaluate("()=>JSON.stringify(P.shots)")==a and await p.evaluate(DB)==6 and p.dl==[],p.dl)
        await p.locator('#pickSh [data-pk=x]').click();ok('تنفيذ، إلغاء الاختيار: كله زي ما هو',await p.evaluate("()=>JSON.stringify(P.shots)")==a and await p.evaluate(DB)==6 and await p.locator('#pickSh').count()==0)
        await p.evaluate("()=>split()");await p.locator('#pickSh [data-pk=ok]').click();ok('تنفيذ، لازم يختار الأول',await p.locator('#pickSh').count()==1 and await p.evaluate(DB)==6)
        ss=p.locator('#pickSh select');await ss.nth(0).select_option(index=3);await ss.nth(1).select_option(index=3);await p.locator('#pickSh [data-pk=ok]').click();ok('تنفيذ، نفس القديمة للقطتين: مرفوض',await p.locator('#pickSh').count()==1)
        await ss.nth(1).select_option(index=1);await p.locator('#pickSh [data-pk=ok]').click();await p.wait_for_timeout(400);r=await p.evaluate("async()=>{const o=[];for(const s of P.shots)o.push(await files['m'+s.id].text());return o}");ok('تنفيذ، اختيارك بيتنفّذ، والباقي بيسأل قبل مسحه',r==['img2','img0'] and len(p.dl)==1 and await p.evaluate(DB)==4,[r,p.dl])
        p=await start(True,' |  | \n |  | ');r=await p.evaluate(SP,' | sea | \n | desert | ');ok('تنفيذ، صامتتين اتكتب لهم كلمات بحث في مكانهم: الملفات مكانها، ومعاها تنبيه',im(r)==['img0/voice0','img1/voice1'] and 'راجع' in await p.evaluate("$('msg').textContent"),[r,await p.evaluate("$('msg').textContent")])
        FZ=await p.evaluate("""()=>{let z=5;const R=n=>{z=(z+0x6D2B79F5)|0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)%n},N=['','تمام','أهلا بك يا دكتور','الجملة عن النوم المبكر','الجملة عن الأكل الصحي'],Q=['','city','street night','pharmacy inside','sea'],X=['','دكتور','عم فهيم','انتبه'],bad=[];let n=0,ask=0,near=0;
          for(let k=0;k<4000;k++){const m=2+R(4),seen=new Set(),old=[];while(old.length<m){const o={n:N[R(5)],q:Q[R(5)],s:X[R(4)]},y=JSON.stringify(o);if(seen.has(y)||!o.n&&!o.q&&!o.s)continue;seen.add(y);old.push(Object.assign({id:'z'+k+'_'+old.length},o))}old.forEach(o=>files['m'+o.id]=1);old.forEach(o=>{o.results=[];o.pick=0});
           const idx=old.map((_,i)=>i);for(let i=m-1;i>0;i--){const j=R(i+1);[idx[i],idx[j]]=[idx[j],idx[i]]}
           /* كل لقطة ممكن تتعدّل كلمة في خانة واحدة، مع ترتيب جديد */
           const rows=idx.map(i=>{const o=old[i],r={n:o.n,q:o.q,s:o.s},f='nqs'[R(3)];if(R(2)&&r[f]&&r[f].includes(' ')){const w=r[f].split(' ');w[R(w.length)]='zz'+R(9);r[f]=w.join(' ')}return r});
           const M=matchShots(rows,old);n++;if(M.amb.length)ask++;if(M.near.length)near++;const A=new Set(M.amb.map(a=>a.i));M.to.forEach((o,i)=>{if(!A.has(i)&&!M.near.includes(i)&&o&&o!==old[idx[i]])bad.push(JSON.stringify([old.map(x=>[x.n,x.q,x.s]),rows,i]))});old.forEach(o=>delete files['m'+o.id])}
          return [n,ask,near,bad.length,bad.slice(0,3)]}""");ok(f'تنفيذ، فحص عشوائي ({FZ[0]} حالة، سأل في {FZ[1]}): مفيش ملف راح للقطة غلط في السكوت',FZ[0]==4000 and FZ[3]==0 and FZ[1]<400,FZ)
        # مراجعة Dot على 373827d7 (1 و2)
        p=await page('execute.html');await p.evaluate("()=>{$('script').value=' | city | بداية\\n | city | نهاية';split();for(const [i,k] of [[0,'La'],[1,'Lb']]){files[k]=new Blob([k]);LIB.push({id:k.slice(1),name:k,type:'image/png'});P.shots[i].lib=k.slice(1)}save()}");await p.evaluate("()=>{$('script').value=' | city | النهاية\\n | city | البداية';split()}");r=await p.evaluate("()=>P.shots.map(s=>s.s+':'+s.lib)");ok('تنفيذ، صور من المكتبة واتعكس الترتيب: كل صورة مع لقطتها',r==['النهاية:b','البداية:a'],r)
        await p.evaluate("()=>{$('script').value=' | city | س\\n | city | ص';split()}");ok('تنفيذ، صور المكتبة من غير دليل: تنبيه','راجع' in await p.evaluate("$('msg').textContent") or await p.locator('#pickSh').count()==1,await p.evaluate("$('msg').textContent"))
        p=await page('execute.html');p.acc=False;await p.evaluate("()=>{$('script').value='جملة | a | ';split();files.La=new Blob(['x']);LIB.push({id:'a',name:'a',type:'image/png'});P.shots[0].lib='a';$('script').value='كلام تاني خالص | z | ';split()}");ok('تنفيذ، شيل لقطة صورتها من المكتبة: بيسأل',len(p.dl)==1 and await p.evaluate("P.shots[0].lib")=='a',p.dl)
        SL="()=>{window.AudioContext=class{decodeAudioData(){return new Promise(r=>window.__dec=()=>r({numberOfChannels:1,length:8,sampleRate:8,duration:1,getChannelData:()=>new Float32Array(8)}))}close(){}}}"
        p=await start(True,'أهلا بك | hi | ');await p.evaluate(SL);r=await p.evaluate("""async()=>{const s=P.shots[0],j=setAudio(s,new Blob(['n']));await new Promise(r=>setTimeout(r,50));const t=document.querySelector('#shots textarea');t.value='أهلا وسهلا';t.onchange();__dec();await j;$('approve').onclick();return [s.old,P.approved,$('msg').textContent]}""");ok('تنفيذ، الكلام اتغيّر وهو بيرفع الصوت: التسجيل بيتعلّم قديم',r[0]==1 and not r[1] and 'التسجيل' in r[2],r)
        r=await p.evaluate("""async()=>{const s=P.shots[0],j=setAudio(s,new Blob(['n']));await new Promise(r=>setTimeout(r,50));__dec();await j;return s.old===undefined}""");ok('تنفيذ، رفع صوت عادي على نفس الكلام: من غير تنبيه',r)
        r=await p.evaluate("""async()=>{const s=P.shots[0],v=files['a'+s.id],j=setAudio(s,new Blob(['n']),s.n,1);await new Promise(r=>setTimeout(r,50));P.shots=[];__dec();await j;return [LIB.filter(x=>/^تسجيل/.test(x.name)).length,$('msg').textContent]}""");ok('تنفيذ، اللقطة اتشالت وهو بيسجل: التسجيل بيتحفظ في المكتبة',r[0]==1 and 'مكتبتي' in r[1],r)
        for what,js in (('الكلام اتغيّر',"const t=document.querySelector('#shots textarea');t.value='نص جديد';t.onchange()"),('الترتيب اتغيّر',"P.shots.reverse();save()"),('مفيش تغيير',"")):
            p=await start(True,'واحد | a | \nاتنين | b | ');r=await p.evaluate("""async js=>{let go,nf=0;window.fetch=()=>new Promise(r=>{const ok=()=>r(new Response(new Blob(['p'])));nf++?ok():go=ok});const s=P.shots[0];delFile('m'+s.id);s.results=[{url:'u',type:'photo'}];window.__z=0;const o=URL.createObjectURL;URL.createObjectURL=b=>{if(b.type==='application/zip')window.__z++;return o(b)};P.approved=true;const j=exportZip();await new Promise(r=>setTimeout(r,80));eval(js);go();await j;return [__z,$('msg').textContent]}""",js);ok('تنفيذ، أثناء تجهيز الملف '+what+(': الملف ما بينزلش' if js else ': الملف بينزل'),r[0]==(0 if js else 1),r)
        # (2): التسجيل القديم ما بيتسلّمش من غير تأكيد
        p=await start(True,'أهلا بك | hi | ');await p.evaluate("()=>{const t=document.querySelector('#shots textarea');t.value='أهلا وسهلا';t.onchange();window.__z=0;const o=URL.createObjectURL;URL.createObjectURL=b=>{if(b.type==='application/zip')window.__z++;return o(b)}}")
        await p.evaluate("()=>$('approve').onclick()");ok('تنفيذ، تسجيل على كلام قديم: الاعتماد بيقف ويقول السبب',not await p.evaluate("P.approved") and 'التسجيل' in await p.evaluate("$('msg').textContent"),await p.evaluate("$('msg').textContent"))
        await p.evaluate("async()=>{P.approved=true;await exportZip()}");ok('تنفيذ، وحتى لو معتمد: التصدير بيقف',await p.evaluate("window.__z")==0 and 'التسجيل' in await p.evaluate("$('msg').textContent"))
        await p.evaluate("()=>{P.approved=false;render()}");await p.get_by_role('button',name='التسجيل لسه مناسب').click();await p.evaluate("async()=>{$('approve').onclick();await exportZip()}");ok('تنفيذ، بعد «لسه مناسب»: الاعتماد والتصدير شغالين',await p.evaluate("P.approved") and await p.evaluate("window.__z")==1,await p.evaluate("$('msg').textContent"))
        p=await page('execute.html');await p.evaluate("()=>{$('script').value='واحد | a |\\nاتنين | b |';split()}");r=await p.evaluate(SP,'تلاتة | c |');ok('تنفيذ، لقطات من غير ملفات: مفيش سؤال زيادة',p.dl==[] and len(r)==1,[p.dl,r])
        p=await page('execute.html');r=await p.evaluate(SP,'\n'.join(f'جملة رقم {i} عن موضوع {i%7} | q{i} |' for i in range(150)));t=await p.evaluate("t=>{const a=performance.now();$('script').value=t;split();return performance.now()-a}",'\n'.join(f'جملة رقم {i} عن الموضوع {i%7} | q{i} |' for i in range(150)));ok('تنفيذ، 150 لقطة اتعدلوا كلهم: أقل من 8 ثواني',t<8000,t)
    await sec('تنفيذ',execu)
    ok('مفيش أخطاء JS',not errs,errs);await br.close()
try: asyncio.run(main())
finally: srv.terminate()
print(f'{sum(R)}/{len(R)}');sys.exit(0 if R and all(R) else 1)
