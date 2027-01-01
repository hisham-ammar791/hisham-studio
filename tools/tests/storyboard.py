# الستوري بورد: المشهد مربوط بلقطاته، والاستمرارية واللبس من نفس محرك التوليد، والصور بمعاينة وبجودتها الأصلية. بيانات وهمية ومن غير نت
# تشغيل: python3 tools/tests/storyboard.py
import os,sys,asyncio,subprocess,time,io,struct,zlib
ROOT=os.path.abspath(sys.argv[1]) if len(sys.argv)>1 else os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from playwright.async_api import async_playwright
srv=subprocess.Popen(['python3','-m','http.server','8811','-d',ROOT],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);B='http://localhost:8811/';R=[]
def ok(n,c,e=''): R.append(bool(c));print(('PASS ' if c else 'FAIL ')+n,e if not c else '',flush=True)
def png(w,h,rgb):
    raw=(b'\0'+bytes(rgb)*w)*h;ch=lambda t,d:struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d))
    return b'\x89PNG\r\n\x1a\n'+ch(b'IHDR',struct.pack('>IIBBBBB',w,h,8,2,0,0,0))+ch(b'IDAT',zlib.compress(raw))+ch(b'IEND',b'')
F=lambda n,w=1080,h=1920,c=(200,30,30):{'name':n,'mimeType':'image/png','buffer':png(w,h,c)}
SET="""async sb=>{await CORE.libReady();CORE.lib.chars.push({id:'a1',name:'سالم',look:'راجل طويل',costume:'جلابية بيج',lock:'شنب أبيض، جلابية بيج',op:'عينه الشمال أضيق',dna:'tall man, mole on left cheek',img:'',vers:[{id:'v1',name:'بدلة',desc:'بدلة سودا',img:''}]});
 CORE.lib.places.push({id:'p1',name:'الصالة',desc:'صالة قديمة',img:''},{id:'p2',name:'الشارع',desc:'شارع زحمة',img:''});
 const P=CORE._page.st.get(),t=CORE.flow.T[CORE._page.ns][0];P[t]='نص';P.cast={chars:['a1'],places:['p1','p2'],props:[],frames:[],ver:{a1:'v1'},ov:[]};
 P.shots=[{sid:'s1',sc:1,dur:4,desc:'سالم قاعد في الصالة',cam:'واسعة',act:'سالم يقوم',light:'نهار',fm:'end',endDesc:'سالم واقف',endImg:'data:image/png;base64,ROOM'},{sid:'s2',sc:2,dur:4,desc:'سالم ماشي في الشارع',cam:'واسعة',act:'سالم يمشي',light:'ليل'}];
 if(sb)P.sb=sb;CORE._page.st.save();CORE._page.render();return 1}"""
V="()=>CORE.sb.view(CORE._page.st.get()).map(v=>[v.x.crop||v.x.full||'',v.st])"
I="data:image/png;base64,AAAA"
async def main():
  async with async_playwright() as pw:
    br=await pw.chromium.launch();errs=[]
    async def page(u,sb=None):
        c=await br.new_context(service_workers='block');await c.route(lambda u:not u.startswith('http://localhost'),lambda r:r.abort());p=await c.new_page();p.on('pageerror',lambda e:errs.append(str(e)));p.on('dialog',lambda d:asyncio.ensure_future(d.accept()))
        await p.goto(B+u);await p.wait_for_timeout(1400);await p.evaluate(SET,sb);return p
    js=lambda p,s,a=None:p.evaluate(s,a)
    click=lambda p,a:js(p,"a=>{const b=document.createElement('button');b.dataset.sb=a;document.body.appendChild(b);b.click();b.remove()}",a)
    async def up(p,key,files):
        await js(p,"k=>{const i=document.createElement('input');i.type='file';i.multiple=true;i.id='tUp';i.dataset.sbup=k;document.body.appendChild(i)}",key)
        await p.set_input_files('#tUp',files);await js(p,"()=>document.getElementById('tUp').remove()");await p.wait_for_timeout(900)
    for ns in ('film','ad','song','doc'):
        p=await page(ns+'.html');b=await js(p,"()=>CORE.sb.boardP(CORE._page.st.get())");f=await js(p,"()=>CORE.sb.framesP(CORE._page.st.get(),0)")
        ok(ns+': البدلة المختارة في أمر اللوحة والكادرات، والجلابية اتشالت',all('بدلة سودا' in x and 'جلابية' not in x for x in (b,f)),b)
        ok(ns+': رأيك والثوابت والهوية واصلين',all(w in x for x in (b,f) for w in ('عينه الشمال أضيق','شنب أبيض','IDENTITY (EXACT WORDS): tall man, mole on left cheek')),b)
        ok(ns+': اسم المكان فاضل في أمر اللوحة','الصالة' in b and 'الشارع' in b and 'CHAR1 ماشي' in b,b)
        s=await js(p,"()=>CORE.sb.slots(CORE._page.st.get(),1)");a=await js(p,"()=>CORE.sbFrames(CORE._page.st.get()).map(x=>x.a)")
        ok(ns+': من الصالة للشارع: صورة جديدة، مش نهاية الصالة',s==[{'i':1,'kind':'start'}] and a[1]=='',(s,a))
        v=await js(p,"()=>CORE.videoFiles(CORE._page.st.get(),1).then(r=>r.notes.join())");n=await js(p,"()=>SHOTNEED.need(1)[0].img");ok(ns+': أمر الفيديو والمطلوب للقطة بنفس القرار','CONTINUITY: the start frame' not in v and not n,(v,n))
        await js(p,"()=>{const s=CORE._page.st.get().shots[1];s.sc=1;s.desc='سالم واقف في الصالة'}")
        s=await js(p,"()=>CORE.sb.slots(CORE._page.st.get(),0).map(x=>x.kind)");v=await js(p,"()=>CORE.videoFiles(CORE._page.st.get(),1).then(r=>r.notes.join())");a=await js(p,"()=>CORE.sbFrames(CORE._page.st.get())[1].a")
        ok(ns+': تكملة مباشرة في نفس المشهد بتاخد النهاية',s==['start','end','cont'] and 'CONTINUITY: the start frame' in v and a.endswith('ROOM'),(s,v,a))
        await js(p,"()=>{CORE._page.st.get().shots[1].imgMode='new'}");ok(ns+': «صورة جديدة» بتغلب',(await js(p,"()=>CORE.sb.slots(CORE._page.st.get(),0).map(x=>x.kind)"))==['start','end','start'])
        await js(p,"()=>{const P=CORE._page.st.get();P.shots=Array.from({length:6},(_,i)=>({sid:'q'+i,sc:1,dur:4,desc:'وصف '+'كلام '.repeat(60)+'آخر'+i}))}");b=await js(p,"()=>CORE.sb.boardP(CORE._page.st.get())");ok(ns+': وصف كل اللقطات كامل من غير قص',all('آخر'+str(i) in b for i in range(6)))
    # اختيار اللبس بالقطعة لمشهد واحد (#284)
    p=await page('film.html');await js(p,"()=>{const P=CORE._page.st.get();P.cast.ver={};P.cast.ov=[{id:'o1',who:'chars:a1',sc:'2',text:'',pk:[{g:'جلابية بيج',s:'on',t:'قميص أزرق'}]}]}")
    f=await js(p,"()=>[0,1].map(k=>CORE.sb.framesP(CORE._page.st.get(),k))");ok('لبس مشهد الشارع بالقطعة: في كادراته بس، ومن غير الجلابية في سطر اللبس','Clothes: جلابية بيج' in f[0] and 'قميص أزرق' not in f[0] and 'Clothes: قميص أزرق' in f[1],f)
    await click(p,'ok:0');await p.wait_for_timeout(300);await click(p,'ok:1');await p.wait_for_timeout(300);await js(p,"()=>{CORE._page.st.get().cast.ov[0].pk[0].t='قميص أخضر'}");v=await js(p,V);ok('تغيير القطعة بيرجّع مشهدها بس للمراجعة',[x[1] for x in v]==['ok','old'],v)
    # الترتيب والاعتماد
    p=await page('film.html');await up(p,'board',[F('b.png',1000,900)]);await click(p,'ok:0');await p.wait_for_timeout(500);v=await js(p,V);ok('الاعتماد على مشهد الصالة بس',[x[1] for x in v]==['ok',''],v);room=v[0][0]
    await js(p,"()=>{const P=CORE._page.st.get();P.shots.reverse();CORE._page.st.save();CORE._page.render()}");w=await js(p,V);ok('عكست المشهدين: الصورة والاعتماد راحوا مع الصالة',w[1]==[room,'ok'] and w[0][1]=='',[x[1] for x in w])
    await js(p,"()=>{const s=CORE._page.st.get().shots.find(x=>x.sid==='s1');s.dur=6}");ok('تغيير المدة بس ما بيلغيش الاعتماد',(await js(p,V))[1][1]=='ok')
    await js(p,"()=>{CORE._page.st.get().shots.find(x=>x.sid==='s1').light='ليل'}");ok('تغيير الإضاءة بيرجّعه للمراجعة',(await js(p,V))[1][1]=='old')
    await js(p,"()=>CORE._page.render()");ok('الواجهة بتقول محتاج مراجعة','محتاج مراجعة' in await js(p,"()=>CORE.sbBar(CORE._page.st.get())"))
    await click(p,'ok:1');await p.wait_for_timeout(500);ok('راجعه واعتمده تاني',(await js(p,V))[1][1]=='ok')
    await js(p,"()=>{CORE._page.st.get().wear={a1:'قميص أبيض'}}");ok('تغيير اللبس بيرجّعه للمراجعة',(await js(p,V))[1][1]=='old')
    await js(p,"()=>{CORE._page.st.get().wear={}}");ok('رجّع اللبس: الاعتماد رجع',(await js(p,V))[1][1]=='ok')
    await up(p,'full:1',[F('f.png')]);ok('استبدال صورة المشهد بيلغي اعتمادها هي بس',(await js(p,V))[1][1]=='')
    await p.wait_for_timeout(1800);await p.reload();await p.wait_for_timeout(1500);ok('بعد القفل والفتح: الصورة مع مشهدها',(await js(p,V))[1][0].startswith('data:image/jpeg'))
    # قديم
    p=await page('film.html',{'n':0,'split':'','scenes':[{'crop':I+'1','ok':True},{'crop':I+'2'}]});v=await js(p,V);ok('عمل قديم: الصور فاضلة، والمعتمد بيتعلّم «راجعه»',v==[[I+'1','chk'],[I+'2','']],v)
    q=await js(p,"()=>{const P=CORE._page.st.get(),a=JSON.stringify(P.sb);CORE.sbBar(P);CORE.sbFrames(P);return a===JSON.stringify(P.sb)}");ok('العرض بس ما بيغيّرش العمل',q)
    await click(p,'ok:1');await p.wait_for_timeout(500);v=await js(p,V);ok('اعتماد مشهد في القديم: التاني لسه «راجعه»',v==[[I+'1','chk'],[I+'2','ok']],v)
    await js(p,"()=>{CORE._page.st.get().shots.reverse()}");ok('وبعدها الترتيب ما بيخلطش',(await js(p,V))==[[I+'2','ok'],[I+'1','chk']])
    # معاينة الرفع
    p=await page('film.html');before=await js(p,"()=>JSON.stringify(CORE._page.st.get().shots.map(s=>[s.img||'',s.endImg||'']))")
    await up(p,'frames:0',[F('نهاية.png',c=(10,200,10)),F('بداية.png',c=(10,10,200))]);ok('الرفع الجماعي بيفتح معاينة وما بيحطش حاجة',await p.locator('#sbMap').count()==1 and before==await js(p,"()=>JSON.stringify(CORE._page.st.get().shots.map(s=>[s.img||'',s.endImg||'']))"))
    await p.select_option('[data-mp="0"]','1');await p.click('[data-mpgo]');ok('صورتين لنفس المكان ممنوعة','سيب واحدة' in await p.inner_text('#sbMapE') and await p.locator('#sbMap').count()==1)
    await p.select_option('[data-mp="1"]','0');await p.click('[data-mpgo]');await p.wait_for_timeout(1200)
    col="async k=>{const s=CORE._page.st.get().shots[0],i=new Image();i.src=s[k];await i.decode();const c=document.createElement('canvas');c.width=c.height=1;c.getContext('2d').drawImage(i,0,0,1,1);return [...c.getContext('2d').getImageData(0,0,1,1).data]}"
    a,b=await js(p,col,'img'),await js(p,col,'endImg');ok('كل صورة راحت للمكان اللي اختاره',a[2]>150 and b[1]>150,(a,b))
    # الجودة
    full="async()=>{const s=CORE._page.st.get().shots[0],sz=async f=>{const b=await createImageBitmap(f);return [b.width,b.height]};return {small:await sz(CORE.dataFile(s.img,'a')),big:await sz(await CORE.fullOf(CORE.dataFile(s.img,'a'))),vid:await sz(await CORE.fullOf((await CORE.videoFiles(CORE._page.st.get(),0)).files[0]))}}"
    z=await js(p,full);ok('العمل شايل نسخة خفيفة، واللي بيتبعت الأصل 1080×1920',z=={'small':[576,1024],'big':[1080,1920],'vid':[1080,1920]},z)
    await p.wait_for_timeout(2500);await p.reload();await p.wait_for_timeout(2000);z=await js(p,full);ok('بعد القفل والفتح: الأصل لسه موجود من ملفات العمل',z['big']==[1080,1920],z)
    sent=await js(p,"""async()=>{const P=CORE._page.st.get(),o=CORE.pkgAsk,w=CORE.pkgWeb;let F=null;CORE.pkgAsk=async()=>'web';CORE.pkgWeb=(t,f)=>{F=f};await CORE.sendAnyFiles('x',[CORE.dataFile(P.shots[0].img,'start')]);const b=await createImageBitmap(F[0]);return [b.width,b.height,F[0].name]}""");ok('الإرسال الفعلي بالأصل',sent==[1080,1920,'start.png'],sent)
    await js(p,"async()=>{for(const f of await WF.files(CORE._page.st.get().wid))await WF.del(f.id)}");z=await js(p,full);ok('الأصل اتمسح من ملفات العمل: بيكمّل بالخفيفة',z['big']==[576,1024],z)
    ok('مفيش أخطاء JS',not errs,errs);await br.close()
try: asyncio.run(main())
finally: srv.terminate()
print(f'{sum(R)}/{len(R)}');sys.exit(0 if all(R) else 1)
