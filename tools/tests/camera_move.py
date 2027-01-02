# حركة الكاميرا المكتوبة بالعربي أو الإنجليزي بتوصل للبرومبت صح، أو بتطلع تنبيه. عمرها ما تبقى «ثابتة» في السكات. بيانات وهمية ومن غير نت
# وكمان: قواعد ثابتة للبرومبت على كل المنصات وكل الاستوديوهات (تعارض، خانات ناقصة، نص ضايع)
# تشغيل: python3 tools/tests/camera_move.py [مجلد نسخة تانية]
import os,sys,asyncio,subprocess,time
ROOT=os.path.abspath(sys.argv[1]) if len(sys.argv)>1 else os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from playwright.async_api import async_playwright
srv=subprocess.Popen(['python3','-m','http.server','8847','-d',ROOT],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);B='http://localhost:8847/';R=[]
def ok(n,c,e=''): R.append(bool(c));print(('PASS ' if c else 'FAIL ')+n,str(e)[:900] if not c else '',flush=True)
SET="""async()=>{await CORE.libReady();const C=CORE,P=C._page.st.get();C.lib.chars.push({id:'a1',name:'سالم',look:'راجل طويل',costume:'قميص أبيض',img:''},{id:'a2',name:'منى',look:'ست قصيرة',costume:'فستان أخضر',img:''});
 P[C.flow.T[C._page.ns][0]]='نص';P.lang='eg';P.cast={chars:['a1','a2'],places:[],props:[],frames:[],ver:{},ov:[]};
 P.shots=[{sid:'s1',dur:6,desc:'سالم واقف ومنى جنبه',cam:'متوسطة من قدام',act:'سالم يرفع العلبة',light:'نهار',lyric:'سالم: المضاد ده بيموت الفيروس'},{sid:'s2',dur:6,desc:'منى واقفة',cam:'متوسطة من قدام',act:'منى تفتح الباب',light:'نهار'}];
 window.go=(cam,move,dm,size)=>{const s=P.shots[0];s.size=size||'';s.cam='متوسطة من قدام'+(cam?'، '+cam:'');s.move=move||'';s.dmove=dm||'';const t=PR.shotP(0),g=k=>(t.match(new RegExp('^'+k+': (.*)$','m'))||['',''])[1];const acts=((t.split('ACTION (one at a time, in this order):\\n')[1]||'').match(/^(?:\\d+\\. .*\\n?)+/)||[''])[0].trim();return{t,acts,mv:g('MOVE'),note:g('CAMERA NOTE'),size:g('SIZE'),w:C.sch.warns(P,0).join(' | '),ar:C.sch.toAr(t)}};C._page.st.save();return 1}"""
PUSH,PULL,L,RR,TU,TD,TR,OR,CR,HA,ST='push','pull','panL','panR','tiltU','tiltD','track','orbit','crane','hand','static'
SLOW,FAST=' This one move only, slow and even',' This one move only, fast but controlled';EN={}
def mv_is(line,key,fast=False):
    """سطر MOVE كله بالحرف: حركة واحدة معروفة + سرعتها، ومفيش حركة تانية جنبها"""
    if key==ST: return line in ('static camera, no pan, tilt, zoom or shake',EN[ST])
    e=EN[key]
    if key=='crash': return line==e+'. This one move only'
    if fast:
        for a in ('slow, steady ','slow smooth ','slow '):
            if e.startswith(a): e='fast '+e[len(a):];break
    return line==e+'.'+(FAST if fast else SLOW)
ACT='CHAR1 يرفع العلبة'
def acts_are(r,*more): return r['acts'].split('\n')==[f'{i+1}. {a}.' for i,a in enumerate((ACT,)+more)]
SAY=[('الكاميرا تتقدم ببطء',PUSH),('الكاميرا بتتقدم',PUSH),('الكاميرا بتقرب ببطء',PUSH),('الكاميرا هتقرّب عليه',PUSH),('زووم على وشه',PUSH),('زوم إن',PUSH),('الكاميرا تقترب من العلبة',PUSH),('الكاميرا تتحرك للأمام',PUSH),('dolly in slowly',PUSH),('slow push in',PUSH),('zoom in',PUSH),
 ('الكاميرا ترجع لورا',PULL),('الكاميرا تتراجع',PULL),('الكاميرا تبتعد ببطء',PULL),('زووم أوت',PULL),('zoom out',PULL),('dolly out',PULL),
 ('بان يمين',RR),('بان لليمين',RR),('بان من اليمين للشمال',L),('بان يسار',L),('الكاميرا تلف يمين',RR),('الكاميرا تتحرك من الشمال لليمين',RR),('pan left',L),('pan from left to right',RR),
 ('تلت لفوق',TU),('تلت من فوق لتحت',TD),('tilt up',TU),
 ('الكاميرا تتبع سالم',TR),('الكاميرا تتحرك مع سالم',TR),('الكاميرا تمشي ورا سالم',TR),('camera follows سالم',TR),
 ('دوران حول الشخصية',OR),('حركة دوران حول الشخصية',OR),('الكاميرا تلف حوالين سالم',OR),('الكاميرا بتدور حواليه',OR),('orbit around him',OR),
 ('الكاميرا ترتفع لفوق',CR),('كرين لفوق',CR),('الكاميرا محمولة',HA),('handheld',HA),
 ('كاميرا ثابتة',ST),('من غير زووم',ST),('الكاميرا من غير حركة',ST),('static camera',ST),('ثابتة ثم تقرّب',PUSH)]
RAW=['الكاميرا تنزل لتحت','بان','الكاميرا مش ثابتة','الكاميرا تطير فوق المكان']
N=(ST,False)
DOT=[('منى تقرب من الباب',N,['CHAR2 تقرب من الباب']),('البنت تلف حوالين نفسها',N,['البنت تلف حوالين نفسها']),('البنت بتقرب من الباب',N,['البنت بتقرب من الباب']),
 ('منى تفتح الباب والكاميرا تلف شمال',(L,False),['CHAR2 تفتح الباب']),('الكاميرا تلف شمال ومنى تفتح الباب',(L,False),['CHAR2 تفتح الباب']),('الكاميرا تلف شمال والبنت تقرب من الباب',(L,False),['البنت تقرب من الباب']),('الكاميرا ثابتة وسالم يتحرك ناحيتها',N,['CHAR1 يتحرك ناحيتها']),
 ('من غير ما الكاميرا تتحرك',N,[]),('الكاميرا من غير ما تعمل بان',N,[]),('الكاميرا ثابتة تمامًا ومش بتقرب',N,[]),('الكاميرا مش بتقرب',N,[]),('الكاميرا ما بتتحركش',N,[]),('الكاميرا مبتقربش',N,[]),('camera does not move',N,[]),
 ('الكاميرا من غير هزة تتقدم ببطء',(PUSH,False),[]),('الكاميرا بتتحرك لليمين من غير زووم',(RR,False),[]),('الكاميرا تعمل بان من اليمين للشمال',(L,False),[]),('الكاميرا خلف الباب',N,[]),('الكاميرا ثابتة من فوق لتحت',N,[]),
 ('تقريب خاطف على العلبة',('crash',False),[]),('الكاميرا بتبعد عن الشباك بسرعة',(PULL,True),[]),('الكاميرا بتقرب بسرعة وبعد كده تلف شمال',(PUSH,True),[]),('الكاميرا تتقدم ثم تلت لفوق',(PUSH,False),[]),('الكاميرا تتقدم ثم تنزل لتحت',(PUSH,False),[]),('الكاميرا ورا سالم بتتبعه',(TR,False),[])]
# مراجعة Dot التانية على 44b7834
DOT+=[(t,N,[]) for t in ('الكاميرا ماتعملش زووم','الكاميرا ما تعملش زووم','الكاميرا ما تعملش بان يمين','الكاميرا ما بتعملش زووم ولا بان','الكاميرا مش بتعمل زووم','مش عايز زووم','اللقطة مفيهاش زووم','الكاميرا ماتقربش من منى','الكاميرا ما بتلفش يمين','الكاميرا مش محتاجة تتحرك','camera does not zoom or pan')]
DOT+=[('الكاميرا ما تعملش زووم وتلف يمين',(RR,False),[]),('الكاميرا مش بتلف شمال وبتقرب من الباب',(PUSH,False),[])]
SIZED=[('منى تفتح الباب والكاميرا تلف شمال',L,['CHAR2 تفتح الباب']),('الكاميرا تلف شمال ومنى تفتح الباب',L,['CHAR2 تفتح الباب']),('منى تفتح الباب',ST,['CHAR2 تفتح الباب']),('سالم بيرفع العلبة لفوق والكاميرا تقرب',PUSH,[])]
CONT=[('الكاميرا تقرب ببطء وتثبت على وشه',PUSH,'تثبت على وشه'),('الكاميرا تبتعد ببطء وتكشف المكان',PULL,'تكشف المكان'),('الكاميرا تبتعد ببطء ثم تكشف المكان',PULL,'تكشف المكان'),('الكاميرا ثابتة وتركز على العلبة',ST,'تركز على العلبة')]
TARGET=[('الكاميرا تقرب من العلبة ثم تلف شمال',PUSH,'العلبة','شمال',('تقرّب','بان')),('الكاميرا تقرب من منى وتلف حوالين سالم',PUSH,'CHAR2','CHAR1',('تقرّب','لفّة')),('الكاميرا تقرب من منى ثم تقرب من سالم',PUSH,'CHAR2','CHAR1',('من منى','من سالم')),('الكاميرا تتبع سالم وبعدين تتبع منى',TR,'CHAR1','CHAR2',('سالم','منى'))]
NOTCAM=['لفة قماش على الترابيزة','باب دوار في الخلفية','تلت رجالة داخلين','موبايل محمول في إيده']
TWO=[('الكاميرا تتقدم ثم تلت لفوق',('تقرّب','تلت')),('الكاميرا تتقدم ثم تنزل لتحت',('تقرّب','تنزل لتحت')),('الكاميرا بتقرب بسرعة وبعد كده تلف شمال',('تقرّب سريع','بان'))]
LIST=[('من غير ما الكاميرا تتحرك',PUSH),('الكاميرا ثابتة',OR),('الكاميرا تتحرك موازية للحيطة',ST),('الكاميرا تلف يمين ثم تتقدم',PUSH),('الكاميرا مش بتقرب',PUSH),('الكاميرا تنزل لتحت',PUSH)]
async def main():
  async with async_playwright() as pw:
    br=await pw.chromium.launch();errs=[]
    async def page(ns):
        c=await br.new_context(service_workers='block');await c.route(lambda u:not u.startswith('http://localhost'),lambda r:r.abort());p=await c.new_page();p.on('pageerror',lambda e:errs.append(str(e)));p.on('dialog',lambda d:asyncio.ensure_future(d.accept()));await p.goto(B+ns+'.html');await p.wait_for_timeout(1300);await p.evaluate(SET);return p
    go=lambda p,*a:p.evaluate("a=>go(...a)",list(a))
    for ns in ('film','ad','song','doc'):
        p=await page(ns);EN.update(await p.evaluate("()=>Object.fromEntries(CORE.DMOVES.map(d=>[d[0],d[2]]))"))
        for t,want in SAY if ns=='film' else SAY[::5]:
            for f,a in (('الكاميرا',(t,'')),('الحركة',('',t))):
                r=await go(p,*a);ok(f'{ns}: خانة «{f}»: «{t}»',mv_is(r['mv'],want) and acts_are(r),[r['mv'],r['acts'],r['note'],r['w']])
        for t in RAW:
            for a in ((t,''),('',t)):
                r=await go(p,*a);ok(f'{ns}: «{t}» بتتكتب زي ما هي ومعاها تنبيه',r['mv']==t+'. This one camera move only' and acts_are(r) and ('مش في القايمة' in r['w'] or 'من غير اتجاه' in r['w']),[r['mv'],r['w']])
        # مش حركة كاميرا
        for t in ('الكاميرا خلفه','خلفية مموهة','من الجانب','سالم يقرب من الباب','سالم يلف'):
            r=await go(p,t,'');ok(f'{ns}: «{t}» مش حركة كاميرا، ومن غير تنبيه كداب',mv_is(r['mv'],ST) and not r['w'],[r['mv'],r['w']])
        r=await go(p,'','سالم يقرب من الباب');ok(ns+': حركة الشخصية ما تبقاش حركة كاميرا، وفعلها موجود',mv_is(r['mv'],ST) and acts_are(r,'CHAR1 يقرب من الباب'),[r['mv'],r['acts']])
        # مراجعة Dot على c6d0d42: (الجملة، الحركة، الأفعال الزيادة، خانة «الكاميرا» كمان؟)، والمطلوب السطر كله والأفعال كلها
        for t,want,more in DOT if ns=='film' else DOT[::4]:
            for f,a in (('الكاميرا',(t,'')),('الحركة',('',t))):
                r=await go(p,*a);m=[] if f=='الكاميرا' and more and not more[0].startswith('CHAR') else more
                ok(f'{ns}: خانة «{f}»: «{t}»',mv_is(r['mv'],want[0],want[1]) and acts_are(r,*m) and (m==more or more[0] in r['note']),[r['mv'],r['acts'],r['note'],r['w']])
        for t in NOTCAM:
            for a in ((t,''),('',t)):
                r=await go(p,*a);ok(f'{ns}: «{t}» غرض مش كاميرا، ومن غير تنبيه كداب',mv_is(r['mv'],ST) and not r['w'] and (not a[0] or t in r['note']),[r['mv'],r['note'],r['w']])
        for a in (('الكاميرا تدور حوالين نفسها',''),('','الكاميرا تدور حوالين نفسها')):
            r=await go(p,*a);ok(ns+': لف الكاميرا حوالين نفسها: زي ما هي وتنبيه',r['mv']=='الكاميرا تدور حوالين نفسها. This one camera move only' and 'مش في القايمة' in r['w'],[r['mv'],r['w']])
        for t,want,more in SIZED:
            for a in ((t,''),('',t)):
                r=await go(p,*a,'','m');ok(f'{ns}: حجم متختار من القايمة: «{t}»: الفعل ما بيضيعش ولا بيتكرر',mv_is(r['mv'],want) and acts_are(r,*more),[r['mv'],r['acts'],r['w']])
        # مراجعة Dot التالتة على d7cf002
        for t,want,note in CONT:
            for a in ((t,''),('',t)):
                for z in ('','m'):
                    r=await go(p,*a,'',z);ok(f'{ns}: «{t}» (حجم «{z}»): التكملة تبع الكاميرا، مش فعل للشخصية',mv_is(r['mv'],want) and acts_are(r) and note in r['note'],[r['mv'],r['acts'],r['note'],r['w']])
        for a1,a2 in (('سالم يرفع إيده اليمين','سالم يرفع إيده الشمال'),('سالم يفتح الباب الأول','سالم يفتح الباب التاني'),('سالم يقوم','سالم يقعد')):
            for z in ('','m'):
                r=await p.evaluate("a=>{const s=CORE._page.st.get().shots[0],o=s.act;s.act=a[0];const r=go('',a[1],'',a[2]);s.act=o;return r}",[a1,a2,z]);ok(f'{ns}: «{a1}» و«{a2}» (حجم «{z}»): فعلين مش تكرار',r['acts'].split('\n')==['1. '+a1.replace('سالم','CHAR1')+'.','2. '+a2.replace('سالم','CHAR1')+'.'],r['acts'])
        r=await go(p,'','الكاميرا ثابتة وتفتح منى الباب','','m');ok(ns+': فاعل جديد بعد الكاميرا: فعل للشخصية','تفتح' in r['acts'] and 'CHAR2' in r['acts'] and mv_is(r['mv'],ST),[r['mv'],r['acts'],r['note']])
        r=await p.evaluate("()=>{const s=CORE._page.st.get().shots[0],o=s.act;s.act='منى تفتح الباب، سالم يقوم';const r=go('','منى تفتح الباب','','m');s.act=o;return r}");ok(ns+': نفس الفعل في الخانتين: مرة واحدة',r['acts'].count('تفتح الباب')==1,r['acts'])
        # تعديل الأفعال من شاشة المراجعة: حركة الكاميرا بتفضل، والفعل القديم ما بيرجعش
        r=await p.evaluate("()=>{const s=CORE._page.st.get().shots[0],o=s.act;go('','الكاميرا تقرب ببطء وتثبت على وشه ومنى تفتح الباب','','m');CORE.sch.review([0],()=>{});document.querySelector('#schSh [data-ea]').value='سالم يقعد';document.querySelector('#schSh [data-rv=save]').click();const t=PR.shotP(0),q=document.getElementById('schSh');q&&q.remove();const r={act:s.act,move:s.move,t};s.act=o;return r}");ok(ns+': تعديل الأفعال من المراجعة بيسيب حركة الكاميرا بس',r['act']=='سالم يقعد' and 'تقرب' in r['move'] and 'تثبت' in r['move'] and 'تفتح' not in r['t'],r)
        for t,want,tg,no,names in TARGET:
            for a in ((t,''),('',t)):
                for dm in ('',want):
                    r=await go(p,*a,dm);ok(f'{ns}: «{t}» ({dm or "مكتوب"}): هدف الأولى باقي، والتانية في التنبيه بس',mv_is(r['mv'],want) and tg in r['note'] and no not in r['note'] and all(n in r['w'] for n in names),[r['mv'],r['note'],r['w']])
        r=await go(p,'الكاميرا ما تعملش زووم','',PUSH);ok(ns+': القايمة تقريب والمكتوب منفي: تنبيه','ماشي بالقايمة' in r['w'],r['w'])
        r=await go(p,'بان يمين وبعدين بان يمين','');ok(ns+': نفس الحركة مرتين: مرة واحدة من غير تنبيه',mv_is(r['mv'],RR) and not r['w'],[r['mv'],r['w']])
        for t,names in TWO:
            for a in ((t,''),('',t)):
                r=await go(p,*a);ok(f'{ns}: «{t}»: الأولى بس، والتانية في التنبيه','أكتر من حركة' in r['w'] and all(n in r['w'] for n in names) and not any(n in r['mv'] for n in ('تنزل','tilt')) ,[r['mv'],r['w']])
        for t,dm in LIST:
            for a in ((t,''),('',t)):
                r=await go(p,*a,dm);ok(f'{ns}: القايمة «{dm}» والمكتوب «{t}»: القايمة وتنبيه',(r['mv']==EN[dm] if dm==ST else mv_is(r['mv'],dm)) and 'ماشي بالقايمة' in r['w'] and not r['note'],[r['mv'],r['note'],r['w']])
        r=await go(p,'البنت بتقرب من الباب','');ok(ns+': حركة حد مش متسجل: بيتقال له','مش الكاميرا' in r['w'] and 'البنت' in r['note'],[r['note'],r['w']])
        r=await go(p,'بان من الباب لسالم','');ok(ns+': التنبيه بالاسم مش بالكود','سالم' in r['w'] and 'CHAR' not in r['w'],r['w'])
        r=await go(p,'الكاميرا بتتبع سالم لليمين','');ok(ns+': اتجاه التتبع ما بيضيعش','لليمين' in r['note'],[r['mv'],r['note']])
        # الهدف والسرعة والحركتين والقايمة
        r=await go(p,'زووم على وشه','');ok(ns+': هدف الزووم بيوصل','على وشه' in r['note'],r)
        r=await go(p,'الكاميرا بتقرّب بسرعة','');ok(ns+': السرعة ما بتتقلبش بطيئة',mv_is(r['mv'],PUSH,True) and 'slow' not in r['mv'] and 'slow' not in r['ar'],[r['mv'],r['ar'][:400]])
        r=await go(p,'تقرّب وتلف حوالين الشخصية','');ok(ns+': حركتين: الأولى بس، ومعاها تنبيه',mv_is(r['mv'],PUSH) and 'أكتر من حركة' in r['w'] and 'تلف' not in r['note'],[r['mv'],r['note'],r['w']])
        r=await go(p,'زووم على وشه','','orbit');ok(ns+': القايمة بتغلب المكتوب، ومعاها تنبيه',mv_is(r['mv'],OR) and 'ماشي بالقايمة' in r['w'] and 'زووم' not in r['note'],[r['mv'],r['note'],r['w']])
        r=await go(p,'زووم على وشه','','push');ok(ns+': القايمة زي المكتوب: من غير تنبيه',mv_is(r['mv'],PUSH) and not r['w'],[r['mv'],r['w']])
        r=await go(p,'تقريب بطيء','');ok(ns+': «تقريب» ما بيغيّرش حجم اللقطة','medium shot' in r['size'],r['size'])
        r=await go(p,'','');ok(ns+': مفيش حركة مكتوبة: ثابتة من غير تنبيه',mv_is(r['mv'],ST) and not r['w'],[r['mv'],r['w']])
        r=await go(p,'','بتقرّب على وشه');ok(ns+': كلام مش واضح هو عن مين: يا يوصل يا يتنبه له','على وشه' in r['w'] or 'على وشه' in r['t'],[r['mv'],r['w']])
        # كل اختيارات القايمة بتوصل بالنص
        x=await p.evaluate("()=>CORE.DMOVES.filter(d=>d[0]).filter(d=>!go('','',d[0]).mv.startsWith(d[2])).map(d=>d[1])");ok(ns+': كل اختيارات «حركة الكاميرا» بتوصل',not x,x)
        x=await p.evaluate("()=>CORE.DMOVES.filter(d=>d[0]&&d[0]!=='static'&&d[0]!=='top'&&d[0]!=='pov').filter(d=>!go(d[1],'').mv.startsWith(d[2])).map(d=>d[1]+' => '+go(d[1],'').mv)");ok(ns+': كتابة اسم الاختيار زي اختياره',not x,x)
        # قواعد ثابتة على كل المنصات
        x=await p.evaluate("""()=>{const bad=[],C=CORE;go('زووم على وشه','');C.allV().forEach(v=>{C.setTarget('v',v[0]);for(const i of [0,1]){const t=PR.shotP(i),b=t.split('[RULES]')[0],say=/ (says|sings): "/.test(b),n=v[1]+' لقطة '+(i+1)+': ';
          if(/undefined|NaN|\\[object/.test(t))bad.push(n+'كلام برمجة');if(say&&/mouths stay closed/.test(b))bad.push(n+'حوار والبق مقفول');if(!i&&!b.includes('المضاد ده بيموت الفيروس'))bad.push(n+'الحوار ضاع');if(!i&&/static camera/.test(b))bad.push(n+'ثابتة');if(C.DMOVES.filter(d=>d[0]&&b.includes(d[2])).length>1)bad.push(n+'حركتين كاميرا');if(!i&&!/1\\. CHAR1 يرفع العلبة\\./.test(b))bad.push(n+'الفعل ضاع');
          if((b.match(/^MOVE: /mg)||[]).length!==1)bad.push(n+'حركة الكاميرا مش مرة واحدة');if(!/ACTION/.test(b))bad.push(n+'مفيش أفعال');if(!/6 sec/.test(b)&&!/0-6s/.test(b))bad.push(n+'المدة ضاعت')}});C.setTarget('v','flow');return bad}""");ok(ns+': قواعد البرومبت سليمة على كل المنصات',not x,x)
    ok('مفيش أخطاء في الصفحات',not errs,errs)
    await br.close()
try: asyncio.run(main())
finally: srv.terminate()
print(sum(R),'/',len(R));sys.exit(0 if len(R)>700 and all(R) else 1)
