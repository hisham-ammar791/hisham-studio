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
    # موافقته على البرومبت: اللي اتغيّر بس بيتسأل عنه تاني
    p=await page('film.html');e=await p.evaluate("()=>{const c=CORE.lib.chars.find(x=>x.id==='a1');const X=CORE.sch,P=CORE._page.st.get();const F=()=>[X.ok(0),X.ok(1)];c.op='';return [PR.shotP(1).includes('DIRECTOR'),F()]}");ok('شخصية من غير ملاحظات: مفيش سطور فاضية',e[0] is False,e)
    ok('مفيش أخطاء JS',not errs,errs);await br.close()
try: asyncio.run(main())
finally: srv.terminate()
print(f'{sum(R)}/{len(R)}');sys.exit(0 if all(R) else 1)
