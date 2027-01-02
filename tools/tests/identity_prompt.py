# رأي هشام والثوابت ووصف الهوية ونسخة اللبس بيوصلوا لبرومبت الفيديو والصورة النهائي. بيانات وهمية، ومن غير نت
# تشغيل: python3 tools/tests/identity_prompt.py
import os,sys,json,asyncio,subprocess,time
ROOT=os.path.abspath(sys.argv[1]) if len(sys.argv)>1 else os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from playwright.async_api import async_playwright
srv=subprocess.Popen(['python3','-m','http.server','8802','-d',ROOT],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);B='http://localhost:8802/';R=[]
def ok(n,c,e=''): R.append(bool(c));print(('PASS ' if c else 'FAIL ')+n,e if not c else '',flush=True)
SET="""async K=>{await CORE.libReady();CORE.lib.chars.push({id:'a1',name:'سالم',look:'راجل طويل',costume:'جلابية بيج',lock:'شنب أبيض، جلابية بيج',lockFit:'جلابية بيج',op:'عينه الشمال أضيق',dna:'tall man, white mustache, mole on left cheek',img:K.img||'',vers:[{id:'v1',name:'بدلة الفرح',desc:'بدلة سودا وكرافتة حمرا',img:''}]},{id:'a2',name:'منى',look:'بنت قصيرة',costume:'فستان أزرق',img:''});
 const P=CORE._page.st.get(),t=CORE.flow.T[CORE._page.ns][0];P[t]='نص';P.shots=[{sid:'s1',dur:4,desc:'سالم واقف في الصالة',cam:'واسعة من قدام',act:'سالم يرفع إيده',light:'نهار'},{sid:'s2',dur:4,desc:'منى بتفتح الباب',cam:'متوسطة من قدام',act:'منى تفتح الباب',light:'نهار'}];P.cast={chars:['a1','a2'],places:[],props:[],frames:[],ver:{},ov:[]};CORE._page.st.save();return 1}"""
OUT="()=>({v0:PR.shotP(0),i0:PR.imgP(0),e0:CORE.endImgP?CORE.endImgP(0):'',v1:PR.shotP(1),all:CORE.sch.all?CORE.sch.all().map(x=>x.x).join('\\n'):''})"
async def main():
  async with async_playwright() as pw:
    br=await pw.chromium.launch();errs=[]
    async def page(u,K={}):
        c=await br.new_context(service_workers='block');await c.route(lambda u:not u.startswith('http://localhost'),lambda r:r.abort());p=await c.new_page();p.on('pageerror',lambda e:errs.append(str(e)));p.on('dialog',lambda d:asyncio.ensure_future(d.accept()))
        await p.goto(B+u);await p.wait_for_timeout(1400);await p.evaluate(SET,K);return p
    for ns,n in (('film','الأفلام'),('ad','الإعلانات'),('song','الأغاني'),('doc','الوثائقي')):
        for im in ('','data:image/png;base64,AAAA'):
            p=await page(ns+'.html',{'img':im});o=await p.evaluate(OUT);W=['عينه الشمال أضيق','شنب أبيض','tall man, white mustache, mole on left cheek']
            ok(n+(' (بصورة)' if im else '')+': رأيك والثوابت والهوية في الفيديو وصورة البداية والنهاية والبرومبت الواحد',all(w in o[k] for w in W for k in ('v0','i0','e0','all')),{k:[w in o[k] for w in W] for k in ('v0','i0','e0','all')})
            ok(n+': لقطة منى مفيهاش سطور سالم',not any(w in o['v1'] for w in W) and 'فستان أزرق' in o['v1'],o['v1'][:300])
    p=await page('film.html');o=await p.evaluate(OUT);ok('كل حاجة في سطر لوحدها، مرة واحدة',o['v0'].count('عينه الشمال أضيق')==1 and '\nCHAR1 DIRECTOR NOTE (TOP PRIORITY, WINS OVER EVERYTHING): عينه الشمال أضيق\n' in o['v0'] and '\nCHAR1 NEVER CHANGES: شنب أبيض، جلابية بيج\n' in o['v0'],o['v0'][:700])
    await p.evaluate("()=>{CORE._page.st.get().cast.ver={a1:'v1'}}");o=await p.evaluate(OUT);ok('نسخة اللبس المختارة هي اللي بتتكتب، واللبس الأصلي المقفول ما بيناقضهاش','Clothes: بدلة سودا وكرافتة حمرا' in o['v0'] and 'جلابية' not in o['v0'] and 'شنب أبيض' in o['v0'] and 'بدلة سودا' in o['i0'],o['v0'][:700])
    await p.evaluate("()=>{CORE._page.st.get().wear={a1:'قميص أبيض'}}");o=await p.evaluate(OUT);ok('اللبس اللي كتبه للعمل ده بيغلب النسخة','Clothes: قميص أبيض' in o['v0'] and 'بدلة سودا' not in o['v0'],o['v0'][:500])
    ar=await p.evaluate("CORE.sch.toAr(PR.shotP(0))");ok('المراجعة بالعربي بتعرضهم باسم الشخصية','سالم ⚠️ رأيك (أولوية أولى): عينه الشمال أضيق' in ar and 'سالم 🔒 ثوابت: شنب أبيض' in ar and '🧬 وصف الهوية: tall man' in ar and 'CHAR1' not in ar,ar[:600])
    # الترجمة: اسم الخانة والهوية الإنجليزي بالحرف
    await p.unroute_all() if hasattr(p,'unroute_all') else None
    await p.context.route(lambda u:'translate.googleapis' in u,lambda r:r.fulfill(status=200,content_type='application/json',body=json.dumps([[['TRANSLATED']]])))
    en=await p.evaluate("CORE.toEn(PR.shotP(0)).then(r=>r.text)");ok('بعد الترجمة: أسماء الخانات سليمة ووصف الهوية ما اتغيّرش حرف','CHAR1 DIRECTOR NOTE (TOP PRIORITY, WINS OVER EVERYTHING): TRANSLATED' in en and 'CHAR1 NEVER CHANGES: TRANSLATED' in en and 'CHAR1 IDENTITY (EXACT WORDS): tall man, white mustache, mole on left cheek' in en,en[:900])
    # مراجعة Dot على 38d3ebf
    CH="""a=>{const c=CORE.lib.chars.find(x=>x.id==='a1');Object.assign(c,{op:'',dna:'',lock:'',lockFit:'',costume:'',look:''},a.c);const P=CORE._page.st.get();P.cast.ver=a.ver||{};P.cast.ov=a.ov?[{who:'chars:a1',text:a.ov}]:[];P.wear=a.wear?{a1:a.wear}:{};const l=CORE.sch.video(0).split('\\n').filter(x=>/^CHAR1 (=|NEVER|DIR|IDEN)/.test(x));return {l:l.join('\\n'),w:CORE.sch.warns(P,0).join('\\n'),img:CORE.sch.image(0,'a')}}"""
    for im in ('','data:image/png;base64,AAAA'):
        p=await page('film.html',{'img':im});g=lambda **k:p.evaluate(CH,k);z=' (بصورة)' if im else ''
        e=await g(c={'look':'راجل طويل لابس جلابية بيج وشنبه أبيض'},ver={'a1':'v1'});ok('نسخة بدلة: الجلابية بتتشال من الوصف والملامح بتفضل، ويتقال له'+z,'جلابية' not in e['l'] and 'راجل طويل' in e['l'] and 'شنبه أبيض' in e['l'] and 'لابس' not in e['l'] and 'Clothes: بدلة سودا' in e['l'] and 'شلت من وصفه «جلابية بيج»' in e['w'],e)
        e=await g(c={'look':'رجل خمسيني أصلع بنضارة دهبي وبالطو أبيض وشنب كثيف'},ver={'a1':'v1'});ok('نضارة وبالطو في جملة واحدة: البالطو بس اللي يتشال'+z,'بنضارة دهبي' in e['l'] and 'شنب كثيف' in e['l'] and 'بالطو' not in e['l'],e)
        L={'look':'راجل طويل','costume':'جلابية بيج','lock':'شنب أبيض، جلابية بيج، نضارة دهبي','lockFit':'جلابية بيج، نضارة دهبي'}
        for o in ('يمسك هاتفًا','ماسك جاكيت في إيده','إيده مجروحة'):
            e=await g(c=L,ov=o);ok('تغيير مش لبس «'+o+'»: الثوابت كلها فاضلة'+z,'NEVER CHANGES: شنب أبيض، جلابية بيج، نضارة دهبي' in e['l'] and 'Clothes: جلابية بيج' in e['l'] and not e['w'].count('شلت'),e)
        e=await g(c=L,ver={'a1':'v1'});ok('نسخة بدلة: النضارة والشنب يفضلوا ثوابت'+z,'NEVER CHANGES: شنب أبيض، نضارة دهبي' in e['l'] and 'جلابية' not in e['l'],e)
        e=await g(c=L,ov='من غير النضارة');ok('تغيير النضارة بس: الجلابية تفضل مقفولة'+z,'NEVER CHANGES: شنب أبيض، جلابية بيج' in e['l'] and 'Clothes: جلابية بيج' in e['l'] and 'نضارة دهبي' not in e['l'],e)
        e=await g(c=L,ov='لابس قميص أزرق');ok('تغيير بقميص: الجلابية تتشال والنضارة تفضل'+z,'جلابية' not in e['l'] and 'NEVER CHANGES: شنب أبيض، نضارة دهبي' in e['l'] and 'قميص أزرق' in e['l'] and 'exactly as in the attached reference image' not in e['l'],e)
        e=await g(c=L,wear='نضارة شمس سودا');ok('لبس العمل إكسسوار بس: اللبس الأصلي يفضل'+z,'Clothes: نضارة شمس سودا، جلابية بيج' in e['l'] and 'NEVER CHANGES: شنب أبيض، جلابية بيج' in e['l'],e)
        e=await g(c=dict(L,op='الجلابية تبان قديمة',dna='old man, beige galabeya'),ver={'a1':'v1'});ok('رأيه ووصف الهوية ما بيتغيّروش، والتعارض بيظهر له'+z,'الجلابية تبان قديمة' in e['l'] and 'old man, beige galabeya' in e['l'] and 'رأيك فيه' in e['w'] and 'وصف الهوية فيه' in e['w'],e)
        if im: ok('الصورة باللبس القديم: البرومبت بيقول اللبس المكتوب يغلب','replace the clothes in the reference image' in e['l'] and 'except the clothes written above' in e['img'],e)
        e=await g(c={'look':'شنب وشعر أبيض، وشه مدوّر وسيم','lock':'شال الهم بدري، وردي الخدود'},ver={'a1':'v1'});ok('كلام شبه اللبس ما بيتلمسش'+z,'شنب وشعر أبيض، وشه مدوّر وسيم' in e['l'] and 'شال الهم بدري، وردي الخدود' in e['l'],e)
    for look,want,bad in (('لابسة فستان أزرق طويل، عينيها واسعة','سالم: عينيها واسعة.','طويل'),('جلابية بيج طويل القامة','سالم: طويل القامة.','بيج'),('old man in a beige suit, white beard','سالم: old man, white beard.','beige'),('راجل وقور، في جيبه ساعة','سالم: راجل وقور، في جيبه ساعة.','جلابية'),('صيدلي شاب بالبالطو الأبيض ونظارة','سالم: صيدلي شاب ونظارة.','بالطو')):
        e=await g(c={'look':look},ver={'a1':'v1'});ok('وصف «'+look+'»',want in e['l'] and bad not in e['l'],e)
    # مراجعة Dot على e3d4665
    for look,want,bad in (('راجل طويل لابس جلابية بيج أنفه معقوف','سالم: راجل طويل أنفه معقوف.','جلابية'),('جلابية بيج مع شفتين رفيعتين','سالم: مع شفتين رفيعتين.','جلابية'),('جلابية بيج بني العينين','سالم: بني العينين.','جلابية'),('لابس جلابية بيج طويل','سالم: طويل.','جلابية'),('رجل wearing a beige suit.','سالم: رجل.','beige'),('old man, beige suit!','سالم: old man.','beige'),('راجل وقور، لابس الجلابية.','سالم: راجل وقور.','جلابية'),('رجل (لابس جلابية بيج)','سالم: رجل.','جلابية'),('a man with a hooked nose wearing a suit','سالم: a man with a hooked nose.','suit')):
        e=await g(c={'look':look},ver={'a1':'v1'});ok('وصف «'+look+'»',want in e['l'] and bad not in e['l'],e)
    FZ=await p.evaluate("""()=>{const G=['جلابية بيج','لابس جلابية بيج','بالطو أبيض','بجلابية بيج واسعة','لابس قميص أزرق غامق وبنطلون جينز','wearing a beige suit','in a long black coat','جلابيته البيج'],F=['أنفه معقوف','شفتين رفيعتين','مع شفتين رفيعتين','حواجبه كثيفة','ودنه كبيرة','ندبة في خده','بني العينين','أبيض الشعر','أسمر البشرة','كتافه عريضة','وشنبه أبيض','خمسيني بشوش','hooked nose','long grey beard','blue eyes','قصير القامة','سنته مكسورة','وجهه نحيل','فكّه بارز','صوابعه طويلة'],J=[' ','، ','. ',' / ','؛ '],bad=[];let n=0;const c=CORE.lib.chars.find(x=>x.id==='a1');Object.assign(c,{costume:'',lock:'',op:'',dna:''});const P=CORE._page.st.get();P.cast.ver={a1:'v1'};P.cast.ov=[];P.wear={};
     for(const g of G)for(const f of F)for(const j of J)for(const t of [g+j+f,f+j+g,f+j+g+j+'طويل القامة']){n++;c.look=t;const l=CORE.sch.video(0).split('\\n').find(x=>/^CHAR1 =/.test(x)).split('. Clothes:')[0];if(!f.replace(/^و/,'').split(' ').every(w=>l.includes(w))||/جلابي|بالطو|قميص|بنطلون|suit|coat/.test(l))bad.push(t+' => '+l)}return [n,bad.length,bad.slice(0,12)]}""");ok('كل تركيبات الملامح مع اللبس ('+str(FZ[0])+'): ولا وصف ملامح ضاع ولا لبس قديم فضل',FZ[0]>2000 and FZ[1]==0,FZ)
    e=await g(c={'look':'لابس جلابية بيج أنفه معقوف'},ver={'a1':'v1'});ok('الكلام اللي مش متأكد منه بيفضل ومعاه تنبيه','سيبت «أنفه معقوف»' in e['w'],e['w'])
    L={'look':'طويل','costume':'جلابية بيج','lock':'شنب أبيض، جلابية بيج، نظارة طبية'}
    for o in ('ينظر إلى قميص أزرق','يحمل حقيبة ونظارة','باصص على بدلة سودا','بيكلم راجل لابس قميص أزرق','لابس خاتم وبيبص على قميص أزرق','لسه لابس الجلابية والنظارة','من غير ما يقلع النظارة','مش هيقلع النظارة','النظارة في جيبه','يرمي الجلابية على الكرسي','واقف جنب جاكيت وبنطلون','قميصه على الكنبة'):
        e=await g(c=L,ov=o);ok('مش تغيير لبس: «'+o+'»','NEVER CHANGES: شنب أبيض، جلابية بيج، نظارة طبية' in e['l'] and 'Clothes: جلابية بيج' in e['l'],e)
    for o,gone,stay in (('لابس قميص أزرق وبنطلون أسود','جلابية بيج','نظارة طبية'),('قميص أزرق','جلابية بيج','نظارة طبية'),('بيضحك ولابس قميص أزرق','جلابية بيج','نظارة طبية'),('قلع النظارة','نظارة طبية','جلابية بيج'),('بدون نظارة','نظارة طبية','جلابية بيج'),('مش لابس النظارة','نظارة طبية','جلابية بيج'),('واقف من غير نظارته','نظارة طبية','جلابية بيج'),('غيّر الجلابية','جلابية بيج','نظارة طبية'),('لابس قميص أزرق وماسك النظارة','جلابية بيج','نظارة طبية')):
        e=await g(c=L,ov=o);k=[x for x in e['l'].split('\n') if 'NEVER' in x][0];ok('تغيير لبس صريح: «'+o+'»',gone not in k and stay in k and 'شنب أبيض' in k,e)
    L={'look':'طويل','costume':'قميص أبيض، بنطلون بني، حذاء أسود'}
    e=await g(c=L,wear='قميص أزرق');ok('قميص جديد: البنطلون والحذاء يفضلوا','Clothes: قميص أزرق، بنطلون بني، حذاء أسود' in e['l'] and 'قميص أبيض' not in e['l'] and 'كمّلت لبسه' in e['w'],e)
    e=await g(c=dict(L,costume='قميص أبيض وبنطلون بني وحذاء أسود'),wear='بدلة سودا');ok('بدلة جديدة: الحذاء بس يفضل','Clothes: بدلة سودا، حذاء أسود' in e['l'] and 'بنطلون' not in e['l'] and 'قميص' not in e['l'],e)
    e=await g(c=L,ov='لابس قميص أزرق');ok('تغيير القميص في المشهد: البنطلون والحذاء يفضلوا','Clothes: بنطلون بني، حذاء أسود' in e['l'] and 'قميص أبيض' not in e['l'],e)
    # مراجعة Dot على fff8a4c
    for im in ('','data:image/png;base64,AAAA'):
      L={'look':'طويل','costume':'قميص أبيض مخطط، بنطلون بني، ساعة يد فضية','lock':'شنب أبيض، قميص أبيض مخطط، بنطلون بني، نظارة طبية','img':im}
      for o in ('لابس نفس القميص','لابس القميص زي ما هو','لابس القميص نفسه','بنفس القميص','لابس نفس القميص والبنطلون','لابس القميص والبنطلون زي ما هما','القميص زي ما هو','نفس القميص الأبيض المخطط','لابس القميص كما هو','لابس القميص من غير تغيير','لابس القميص الأبيض','لابس القميص','لابس قميصه','لابس قميصه المخطط','لابس القميص مفتوح','wearing the same shirt','يرتدي ذات القميص','لابس نفس النظارة','ما يغيرش القميص','لابس القميص الأصلي','لابس القميص الأبيض المخطط بدون أي تغيير'):
        e=await g(c=L,ov=o);ok('تثبيت مش تغيير: «'+o+'»'+(' (بصورة)' if im else ''),'NEVER CHANGES: '+L['lock'] in e['l'] and 'Clothes: '+L['costume'] in e['l'] and 'شلت' not in e['w'],e)
    for o,gone,stay in (('لابس القميص الأزرق','قميص أبيض','بنطلون بني'),('لابس قميص أزرق','قميص أبيض','بنطلون بني'),('قلع نفس القميص','قميص أبيض','بنطلون بني'),('مش لابس القميص','قميص أبيض','بنطلون بني'),('من غير القميص','قميص أبيض','بنطلون بني'),('لابس نفس القميص ومن غير النظارة','نظارة','قميص أبيض مخطط'),('لابس نفس القميص وبنطلون أسود','بنطلون بني','نظارة طبية'),('قلع القميص','قميص أبيض','نظارة طبية'),('لابس نفس القميص والبنطلون الأسود','بنطلون بني','قميص أبيض مخطط'),('لابس القميص زي ما هو وقلع النظارة','نظارة','قميص أبيض مخطط')):
        e=await g(c=L,ov=o);k=[x for x in e['l'].split('\n') if 'NEVER' in x][0];ok('تغيير فعلي: «'+o+'»',gone not in k and stay in k and 'ساعة يد فضية' in e['l'],e)
    for base,w,want in (('قميص أبيض، حذاء أسود، ساعة يد فضية','قميص أزرق','قميص أزرق، حذاء أسود، ساعة يد فضية'),('قميص أبيض مع ساعة يد فضية','قميص أزرق','قميص أزرق، مع ساعة يد فضية'),('ساعة يد فضية، شنطة جلد','بدلة سودا','بدلة سودا، ساعة يد فضية، شنطة جلد'),('قميص أبيض، مخطط، سماعة','قميص أزرق','قميص أزرق، سماعة'),('جلابية بيج وعكاز خشب','بدلة سودا','بدلة سودا، وعكاز خشب')):
        e=await g(c={'look':'طويل','costume':base},wear=w);ok('القطعة المجهولة بتفضل: «'+base+'» + «'+w+'»','Clothes: '+want in e['l'] and 'كمّلت لبسه' in e['w'],e)
    e=await g(c={'look':'طويل','costume':'قميص أبيض، ساعة يد'},wear='زي غطس');ok('لبس كامل باسم مش معروف: بيبدّل، ومعاه تنبيه','Clothes: زي غطس' in e['l'] and 'بدّلت لبسه كله' in e['w'],e)
    # مراجعة Dot على eceb95e: اللبس الفعلي لكل قطعة لوحدها، والتثبيت للقطع المقصودة بس
    nv=lambda e:([x for x in e['l'].split('\n') if 'NEVER' in x] or [''])[0]
    cz=lambda e:(e['l'].split('\n')[0].split('. Clothes: ')+[''])[1]
    L={'look':'طويل','costume':'قميص أبيض مخطط','lock':'قميص أبيض مخطط'}
    for o in ('لابس القميص الأبيض','لابس نفس القميص الأبيض','لابس القميص الأصلي'):
        e=await g(c=L,wear='قميص أزرق',ov=o);ok('لبس العمل أزرق + «'+o+'»: مفيش أزرق مفروض',not cz(e) and not nv(e),e)
    for o in ('لابس القميص','لابس نفس القميص','لابس القميص الأزرق','القميص زي ما هو'):
        e=await g(c=L,wear='قميص أزرق',ov=o);ok('لبس العمل أزرق + «'+o+'»: الأزرق يفضل',cz(e).startswith('قميص أزرق'),e)
    for base in ('قميص أبيض مع جاكيت أزرق','جاكيت أزرق وقميص أبيض','قميص أبيض وجاكيت أزرق','قميص أبيض شنطة أزرق'):
        e=await g(c={'look':'طويل','costume':base,'lock':base},ov='لابس قميص أزرق');ok('لون قطعة تانية مش لون القميص: «'+base+'»','قميص أبيض' not in cz(e)+nv(e) and ('جاكيت أزرق' in cz(e) or 'شنطة' in cz(e)),e)
    e=await g(c={'look':'طويل','costume':'white shirt, blue jacket','lock':'white shirt'},ov='wearing a blue shirt');ok('نفس الحالة بالإنجليزي','white' not in cz(e)+nv(e) and 'blue jacket' in cz(e),e)
    e=await g(c={'look':'طويل','costume':'white shirt','lock':'white shirt'},ov='wearing the white shirt');ok('نفس القميص بالإنجليزي بيفضل','white shirt' in cz(e) and 'white shirt' in nv(e),e)
    for base,w,o,yes,no in (('بدلة كحلي وقميص أبيض','','لابس القميص الأبيض من غير البدلة','قميص أبيض','بدلة'),('بدلة كحلي وقميص أبيض','','قلع البدلة','قميص أبيض','بدلة'),('جلابية بيج','قميص أزرق','لابس الجلابية','','قميص أزرق'),('جلابية بيج','قميص أزرق','لابس الجلابية البيج','','قميص أزرق'),('قميص أبيض وبالطو أسود','','لابس بدلة رمادي ونفس القميص','قميص أبيض','بالطو'),('قميص نص كم أبيض','','لابس القميص الأبيض','قميص نص كم أبيض','بدلة'),('قميص أبيض، بنطلون بني، نظارة طبية','','لابس قميص أزرق، والنظارة والبنطلون زي ما هما','بنطلون بني، نظارة طبية','قميص أبيض')):
        e=await g(c={'look':'طويل','costume':base,'lock':base},wear=w,ov=o);ok('«'+base+'» + «'+o+'»',yes in cz(e) and no not in cz(e)+nv(e),e)
    L={'look':'طويل','costume':'قميص أبيض، بنطلون بني، نظارة طبية','lock':'قميص أبيض، بنطلون بني، نظارة طبية'}
    e=await g(c=L,ov='بيبص على راجل لابس قميص أزرق بس بنطلون أسود');ok('لبس راجل تاني مش لبسه (مراجعة Dot على 326c7b3)',cz(e).startswith(L['costume']) and nv(e).endswith(L['lock']),e)
    for o in ('لابس نفس النظارة بس قميص أزرق','لابس نفس النظارة لكن قميص أزرق','نفس اللبس بس القميص لونه أزرق','قميص أزرق بس'):
        e=await g(c=L,ov=o);ok('«'+o+'»: القميص الأبيض بس اللي يتشال',cz(e).startswith('بنطلون بني، نظارة طبية') and nv(e).endswith('بنطلون بني، نظارة طبية'),e)
    FZ=await p.evaluate("""()=>{const I=[['القميص','قميص أبيض','قميص أزرق','top'],['البنطلون','بنطلون بني','بنطلون أسود','bottom'],['النظارة','نظارة طبية','نظارة سودا','glass'],['الحذاء','حذاء بني','حذاء أسود','shoes'],['الجاكيت','جاكيت كحلي','جاكيت أحمر','outer']],SB=['، و',' و','. و'],bad=[];let n=0;const base=I.map(x=>x[1]).join('، '),c=CORE.lib.chars.find(x=>x.id==='a1');Object.assign(c,{look:'طويل',costume:base,lock:base,op:'',dna:'',img:''});const P=CORE._page.st.get();P.cast.ver={};P.wear={};
      const run=(t,ch)=>{n++;P.cast.ov=[{who:'chars:a1',text:t}];const l=CORE.sch.video(0).split('\\n'),a=l.find(x=>/^CHAR1 =/.test(x)).split('. Clothes:')[1]||'',b=l.find(x=>/^CHAR1 NEVER/.test(x))||'';for(const x of I){const gone=ch.includes(x);if(a.includes(x[1])===gone||b.includes(x[1])===gone)bad.push(t+' => '+x[1]+(gone?' فضل':' ضاع'))}};
      for(const a of I)for(const b of I)if(b!==a)for(const s of SB){for(const v of ['لابس '+a[2],'قلع '+a[0],'من غير '+a[0],'مش لابس '+a[0]]){run(v+s+b[0]+' زي ما هو',[a]);run('لابس نفس '+b[0]+s+v,[a]);run(b[0]+' زي ما هو'+s+v,[a]);for(const d of I)if(d!==a&&d!==b){run(v+s+b[0]+' و'+d[0]+' زي ما هما',[a]);run(b[0]+' و'+d[0]+' زي ما هما'+s+v,[a])}}
        for(const k of [' بس ',' لكن ','، بس ',' ولكن ']){for(const v of ['لابس نفس '+b[0],'نفس '+b[0],b[0]+' زي ما هو','لابس '+b[0]+' زي ما هو','نفس اللبس','كل لبسه زي ما هو'])for(const z of [a[2],'لابس '+a[2],a[0]+' '+a[2].split(' ')[1],'من غير '+a[0]])run(v+k+z,[a]);run('لابس '+a[2]+k+b[0]+' زي ما هو',[a]);run('قلع '+a[0]+k+b[0]+' زي ما هو',[a]);run('من غير '+a[0]+k+b[2],[a,b]);run('بيبص على '+a[2]+k+b[2],[]);run('ماسك '+a[0]+k+'واقف',[])}
        for(const k of [' بس ',' لكن ','، بس ',' ولكن '])for(const o of ['بيبص على راجل لابس ','بيكلم واحد لابس نفس ','واقف جنب راجل لابس ','بيبص على ','بيبص على راجل من غير ','ينظر إلى رجل يرتدي '])run(o+a[2]+k+b[2],[]);
        for(const k of [' بس ',' لكن '])run('بيبص على راجل لابس نفس اللبس'+k+b[2],[]);
        for(const d of I)if(d!==a&&d!==b)run('لابس '+a[2]+' و'+b[2]+s+d[0]+' زي ما هو',[a,b])}
      P.cast.ov=[];return [n,bad.length,bad.slice(0,12)]}""");ok('تغيير قطعة مع تثبيت غيرها ('+str(FZ[0])+' تركيبة): كل قطعة بحكمها لوحدها',FZ[0]>1000 and FZ[1]==0,FZ)
    await p.unroute_all();await p.context.route(lambda u:'translate.googleapis' in u,lambda r:r.fulfill(status=200,content_type='application/json',body=json.dumps([[['TRANSLATED']]])))
    e=await g(c={'look':'طويل','dna':'brown eyes, شامة يسار الوجه'});t=await p.evaluate("CORE.toEn(CORE.sch.video(0)).then(r=>r.text)");ok('وصف هوية مختلط: بيتبعت بالحرف من غير ترجمة، ومعاه تنبيه','CHAR1 IDENTITY (EXACT WORDS): brown eyes, شامة يسار الوجه' in t and 'فيه كلام عربي' in e['w'],[t[:500],e['w']])
    # موافقته على البرومبت: اللي اتغيّر بس بيتسأل عنه تاني
    p=await page('film.html');e=await p.evaluate("()=>{const c=CORE.lib.chars.find(x=>x.id==='a1');const X=CORE.sch,P=CORE._page.st.get();const F=()=>[X.ok(0),X.ok(1)];c.op='';return [PR.shotP(1).includes('DIRECTOR'),F()]}");ok('شخصية من غير ملاحظات: مفيش سطور فاضية',e[0] is False,e)
    ok('مفيش أخطاء JS',not errs,errs);await br.close()
try: asyncio.run(main())
finally: srv.terminate()
print(f'{sum(R)}/{len(R)}');sys.exit(0 if R and all(R) else 1)
