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
        e=await g(c=L,wear='نضارة شمس سودا');ok('لبس العمل إكسسوار بس: اللبس الأصلي يفضل'+z,'Clothes: جلابية بيج، نضارة شمس سودا' in e['l'] and 'NEVER CHANGES: شنب أبيض، جلابية بيج' in e['l'],e)
        e=await g(c=dict(L,op='الجلابية تبان قديمة',dna='old man, beige galabeya'),ver={'a1':'v1'});ok('رأيه ووصف الهوية ما بيتغيّروش، والتعارض بيظهر له'+z,'الجلابية تبان قديمة' in e['l'] and 'old man, beige galabeya' in e['l'] and 'رأيك فيه' in e['w'] and 'وصف الهوية فيه' in e['w'],e)
        if im: ok('الصورة باللبس القديم: البرومبت بيقول اللبس المكتوب يغلب','replace the clothes in the reference image' in e['l'] and 'except the clothes written above' in e['img'],e)
        e=await g(c={'look':'شنب وشعر أبيض، وشه مدوّر وسيم','lock':'شال الهم بدري، وردي الخدود'},ver={'a1':'v1'});ok('كلام شبه اللبس ما بيتلمسش'+z,'شنب وشعر أبيض، وشه مدوّر وسيم' in e['l'] and 'شال الهم بدري، وردي الخدود' in e['l'],e)
    for look,want,bad in (('لابسة فستان أزرق طويل، عينيها واسعة','سالم: عينيها واسعة.','طويل'),('جلابية بيج طويل القامة','سالم: طويل القامة.','بيج'),('old man in a beige suit, white beard','سالم: old man, white beard.','beige'),('راجل وقور، في جيبه ساعة','سالم: راجل وقور، في جيبه ساعة.','جلابية'),('صيدلي شاب بالبالطو الأبيض ونظارة','سالم: صيدلي شاب ونظارة.','بالطو')):
        e=await g(c={'look':look},ver={'a1':'v1'});ok('وصف «'+look+'»',want in e['l'] and bad not in e['l'],e)
    await p.unroute_all();await p.context.route(lambda u:'translate.googleapis' in u,lambda r:r.fulfill(status=200,content_type='application/json',body=json.dumps([[['TRANSLATED']]])))
    e=await g(c={'look':'طويل','dna':'brown eyes, شامة يسار الوجه'});t=await p.evaluate("CORE.toEn(CORE.sch.video(0)).then(r=>r.text)");ok('وصف هوية مختلط: بيتبعت بالحرف من غير ترجمة، ومعاه تنبيه','CHAR1 IDENTITY (EXACT WORDS): brown eyes, شامة يسار الوجه' in t and 'فيه كلام عربي' in e['w'],[t[:500],e['w']])
    # موافقته على البرومبت: اللي اتغيّر بس بيتسأل عنه تاني
    p=await page('film.html');e=await p.evaluate("()=>{const c=CORE.lib.chars.find(x=>x.id==='a1');const X=CORE.sch,P=CORE._page.st.get();const F=()=>[X.ok(0),X.ok(1)];c.op='';return [PR.shotP(1).includes('DIRECTOR'),F()]}");ok('شخصية من غير ملاحظات: مفيش سطور فاضية',e[0] is False,e)
    ok('مفيش أخطاء JS',not errs,errs);await br.close()
try: asyncio.run(main())
finally: srv.terminate()
print(f'{sum(R)}/{len(R)}');sys.exit(0 if all(R) else 1)
