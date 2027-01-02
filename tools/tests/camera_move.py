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
 window.go=(cam,move,dm)=>{const s=P.shots[0];s.cam='متوسطة من قدام'+(cam?'، '+cam:'');s.move=move||'';s.dmove=dm||'';const t=PR.shotP(0),g=k=>(t.match(new RegExp('^'+k+': (.*)$','m'))||['',''])[1];return{t,mv:g('MOVE'),note:g('CAMERA NOTE'),size:g('SIZE'),w:C.sch.warns(P,0).join(' | '),ar:C.sch.toAr(t)}};C._page.st.save();return 1}"""
PUSH,PULL,L,RR,TU,TD,TR,OR,CR,HA,ST='push-in','pull-out','pan to the left','pan to the right','tilt up','tilt down','tracking shot','orbit','crane up','handheld','static camera'
SAY=[('الكاميرا تتقدم ببطء',PUSH),('الكاميرا بتتقدم',PUSH),('الكاميرا بتقرب ببطء',PUSH),('الكاميرا هتقرّب عليه',PUSH),('زووم على وشه',PUSH),('زوم إن',PUSH),('الكاميرا تقترب من العلبة',PUSH),('الكاميرا تتحرك للأمام',PUSH),('dolly in slowly',PUSH),('slow push in',PUSH),('zoom in',PUSH),
 ('الكاميرا ترجع لورا',PULL),('الكاميرا تتراجع',PULL),('الكاميرا تبتعد ببطء',PULL),('زووم أوت',PULL),('zoom out',PULL),('dolly out',PULL),
 ('بان يمين',RR),('بان لليمين',RR),('بان من اليمين للشمال',L),('بان يسار',L),('الكاميرا تلف يمين',RR),('الكاميرا تتحرك من الشمال لليمين',RR),('pan left',L),('pan from left to right',RR),
 ('تلت لفوق',TU),('تلت من فوق لتحت',TD),('tilt up',TU),
 ('الكاميرا تتبع سالم',TR),('الكاميرا تتحرك مع سالم',TR),('الكاميرا تمشي ورا سالم',TR),('camera follows سالم',TR),
 ('دوران حول الشخصية',OR),('حركة دوران حول الشخصية',OR),('الكاميرا تلف حوالين سالم',OR),('الكاميرا بتدور حواليه',OR),('orbit around him',OR),
 ('الكاميرا ترتفع لفوق',CR),('كرين لفوق',CR),('الكاميرا محمولة',HA),('handheld',HA),
 ('كاميرا ثابتة',ST),('من غير زووم',ST),('الكاميرا من غير حركة',ST),('static camera',ST),('ثابتة ثم تقرّب',PUSH)]
RAW=['الكاميرا تنزل لتحت','بان','الكاميرا مش ثابتة','الكاميرا تطير فوق المكان']
async def main():
  async with async_playwright() as pw:
    br=await pw.chromium.launch();errs=[]
    async def page(ns):
        c=await br.new_context(service_workers='block');await c.route(lambda u:not u.startswith('http://localhost'),lambda r:r.abort());p=await c.new_page();p.on('pageerror',lambda e:errs.append(str(e)));p.on('dialog',lambda d:asyncio.ensure_future(d.accept()));await p.goto(B+ns+'.html');await p.wait_for_timeout(1300);await p.evaluate(SET);return p
    go=lambda p,*a:p.evaluate("a=>go(...a)",list(a))
    for ns in ('film','ad','song','doc'):
        p=await page(ns)
        for t,want in SAY if ns=='film' else SAY[::5]:
            for f,a in (('الكاميرا',(t,'')),('الحركة',('',t))):
                r=await go(p,*a);ok(f'{ns}: خانة «{f}»: «{t}»',want in r['mv'] and (want==ST or ST not in r['t']) and not ('ثابتة' not in t and want!=ST and 'static' in r['t'].split('[RULES]')[0]),[r['mv'],r['note'],r['w']])
        for t in RAW:
            for a in ((t,''),('',t)):
                r=await go(p,*a);ok(f'{ns}: «{t}» بتتكتب زي ما هي ومعاها تنبيه',t in r['mv'] and ST not in r['t'] and ('مش في القايمة' in r['w'] or 'من غير اتجاه' in r['w']),[r['mv'],r['w']])
        # مش حركة كاميرا
        for t in ('الكاميرا خلفه','خلفية مموهة','من الجانب','سالم يقرب من الباب','سالم يلف'):
            r=await go(p,t,'');ok(f'{ns}: «{t}» مش حركة كاميرا',ST in r['mv'] and not r['w'].count('حركة الكاميرا'),[r['mv'],r['w']])
        r=await go(p,'','سالم يقرب من الباب');ok(ns+': حركة الشخصية ما تبقاش حركة كاميرا',ST in r['mv'],r['mv'])
        # الهدف والسرعة والحركتين والقايمة
        r=await go(p,'زووم على وشه','');ok(ns+': هدف الزووم بيوصل','على وشه' in r['note'],r)
        r=await go(p,'الكاميرا بتقرّب بسرعة','');ok(ns+': السرعة ما بتتقلبش بطيئة','fast push-in' in r['mv'] and 'slow' not in r['mv'] and 'slow' not in r['ar'],[r['mv'],r['ar'][:400]])
        r=await go(p,'تقرّب وتلف حوالين الشخصية','');ok(ns+': حركتين: الأولى بس، ومعاها تنبيه',PUSH in r['mv'] and 'أكتر من حركة' in r['w'] and 'تلف' not in r['note'],[r['mv'],r['note'],r['w']])
        r=await go(p,'زووم على وشه','','orbit');ok(ns+': القايمة بتغلب المكتوب، ومعاها تنبيه',OR in r['mv'] and 'ماشي بالقايمة' in r['w'] and 'زووم' not in r['note'],[r['mv'],r['note'],r['w']])
        r=await go(p,'زووم على وشه','','push');ok(ns+': القايمة زي المكتوب: من غير تنبيه',PUSH in r['mv'] and 'القايمة' not in r['w'],[r['mv'],r['w']])
        r=await go(p,'تقريب بطيء','');ok(ns+': «تقريب» ما بيغيّرش حجم اللقطة','medium shot' in r['size'],r['size'])
        r=await go(p,'','');ok(ns+': مفيش حركة مكتوبة: ثابتة من غير تنبيه',ST in r['mv'] and 'حركة' not in r['w'],[r['mv'],r['w']])
        r=await go(p,'','بتقرّب على وشه');ok(ns+': كلام مش واضح هو عن مين: يا يوصل يا يتنبه له',ST not in r['mv'] or 'على وشه' in r['w'] or 'على وشه' in r['t'],[r['mv'],r['w']])
        # كل اختيارات القايمة بتوصل بالنص
        x=await p.evaluate("()=>CORE.DMOVES.filter(d=>d[0]).filter(d=>!go('','',d[0]).mv.startsWith(d[2])).map(d=>d[1])");ok(ns+': كل اختيارات «حركة الكاميرا» بتوصل',not x,x)
        x=await p.evaluate("()=>CORE.DMOVES.filter(d=>d[0]&&d[0]!=='static'&&d[0]!=='top'&&d[0]!=='pov').filter(d=>!go(d[1],'').mv.startsWith(d[2])).map(d=>d[1]+' => '+go(d[1],'').mv)");ok(ns+': كتابة اسم الاختيار زي اختياره',not x,x)
        # قواعد ثابتة على كل المنصات
        x=await p.evaluate("""()=>{const bad=[],C=CORE;go('زووم على وشه','');C.allV().forEach(v=>{C.setTarget('v',v[0]);for(const i of [0,1]){const t=PR.shotP(i),b=t.split('[RULES]')[0],say=/ (says|sings): "/.test(b),n=v[1]+' لقطة '+(i+1)+': ';
          if(/undefined|NaN|\\[object/.test(t))bad.push(n+'كلام برمجة');if(say&&/mouths stay closed/.test(b))bad.push(n+'حوار والبق مقفول');if(!i&&!b.includes('المضاد ده بيموت الفيروس'))bad.push(n+'الحوار ضاع');if(!i&&/static camera/.test(b))bad.push(n+'ثابتة');
          if((b.match(/^MOVE: /mg)||[]).length!==1)bad.push(n+'حركة الكاميرا مش مرة واحدة');if(!/ACTION/.test(b))bad.push(n+'مفيش أفعال');if(!/6 sec/.test(b)&&!/0-6s/.test(b))bad.push(n+'المدة ضاعت')}});C.setTarget('v','flow');return bad}""");ok(ns+': قواعد البرومبت سليمة على كل المنصات',not x,x)
    ok('مفيش أخطاء في الصفحات',not errs,errs)
    await br.close()
try: asyncio.run(main())
finally: srv.terminate()
print(sum(R),'/',len(R));sys.exit(0 if all(R) else 1)
