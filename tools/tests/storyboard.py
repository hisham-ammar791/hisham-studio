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
    # ---------- مراجعة Dot على cdb2761 ----------
    toast="()=>(document.getElementById('coreToast')||{}).textContent||''"
    # 1) العمل اتبدّل والصورة بتترفع
    SLOW="()=>{const o=CORE.shrinkImg;window.__go=null;CORE.shrinkImg=async(f,m)=>{const r=await o(f,m);await new Promise(x=>{window.__go=x});return r}}"
    SWAP="()=>{const st=CORE._page.st,P=JSON.parse(JSON.stringify(st.get()));P.wid='wOTHER1';P.wname='تاني';P.sb={n:0,split:'',scenes:[]};P.shots.forEach(s=>{delete s.img;delete s.endImg});st.set(P)}"
    IMGS="()=>{const P=CORE._page.st.get();return [P.wid,((P.sb||{}).scenes||[]).filter(x=>x.full||x.crop).length,P.shots.filter(s=>s.img||s.endImg).length]}"
    for key,nm in (('full:0','صورة المشهد'),('one:0:0','كادر لوحده')):
        p=await page('film.html');await p.wait_for_timeout(1500);await js(p,SLOW);await up(p,key,[F('x.png')]);await js(p,SWAP);await js(p,"()=>window.__go()");await p.wait_for_timeout(700);r=await js(p,IMGS);t=await js(p,toast);ok('العمل اتبدّل و'+nm+' بتترفع: ولا كتابة في العمل التاني، وبيقول',r==['wOTHER1',0,0] and 'اتبدّل' in t,(r,t))
    p=await page('film.html');await p.wait_for_timeout(1500);await js(p,"()=>{const o=createImageBitmap,I=window.Image;window.Image=function(){const im=new I();let h;Object.defineProperty(im,'onload',{set(f){h=f;im.addEventListener('load',async()=>{await new Promise(x=>{window.__go=x});f()})}});return im}}")
    await up(p,'board',[F('b.png',1000,900)]);await js(p,SWAP);await js(p,"()=>window.__go&&window.__go()");await p.wait_for_timeout(700);r=await js(p,IMGS);t=await js(p,toast);ok('العمل اتبدّل واللوحة بتترفع: ولا كتابة في العمل التاني',r==['wOTHER1',0,0] and 'اتبدّل' in t,(r,t))
    for ns in ('film','ad','song','doc'):
        p=await page(ns+'.html');await p.wait_for_timeout(1500);await js(p,SLOW);await js(p,"()=>{const i=document.createElement('input');i.type='file';i.id='tS';i.dataset.img='0';(document.getElementById('app')||document.body).appendChild(i)}");await p.set_input_files('#tS',[F('s.png')]);await p.wait_for_timeout(500);await js(p,SWAP);await js(p,"()=>window.__go&&window.__go()");await p.wait_for_timeout(600);r=await js(p,IMGS);ok(ns+': رفع صورة اللقطة العادي: نفس الحماية',r==['wOTHER1',0,0],r)
    p=await page('film.html');await p.wait_for_timeout(1500);await js(p,SLOW);await up(p,'full:0',[F('x.png')]);await js(p,"()=>{CORE._page.st.get().shots.reverse()}");await js(p,"()=>window.__go()");await p.wait_for_timeout(700);v=await js(p,V);ok('الترتيب اتغيّر والصورة بتترفع: راحت لمشهدها',v[1][0] and not v[0][0],[bool(x[0]) for x in v])
    # 2) لبس كل مشهد في أمر اللوحة
    OV="()=>{const P=CORE._page.st.get();P.cast.ver={};P.cast.ov=[{id:'o1',who:'chars:a1',sc:'2',text:'',pk:[{g:'جلابية بيج',s:'on',t:'قميص أزرق'}]}]}"
    for ns in ('film','ad','song','doc'):
        p=await page(ns+'.html');await js(p,OV);b=await js(p,"()=>CORE.sb.boardP(CORE._page.st.get())");a_,_,z=b.partition('لبس مختلف (السطر');ok(ns+': اللوحة: كل كادر بلبس مشهده','Clothes: جلابية بيج' in a_ and 'Clothes: قميص أزرق' not in a_ and '- كادر 2: ' in z and 'Clothes: قميص أزرق' in z and 'Clothes: جلابية' not in z,b)
    await js(p,"()=>{const P=CORE._page.st.get();P.cast.ov=[]}");b=await js(p,"()=>CORE.sb.boardP(CORE._page.st.get())");ok('من غير فرق في اللبس: مفيش قسم زيادة','لبس مختلف' not in b,b)
    p=await page('film.html');await js(p,OV);await js(p,"()=>{const P=CORE._page.st.get();P.sb={n:1,split:'2',scenes:[]}}");b=await js(p,"()=>[CORE.sb.boardP(CORE._page.st.get()),CORE.sb.framesP(CORE._page.st.get(),0)]");ok('مشهد فيه لبسين: كل لقطة بلبسها في اللوحة والكادرات','لو اخترت لحظة من: «CHAR1 ماشي في الشارع»: CHAR1' in b[0] and '- لقطة 2: CHAR1' in b[1] and 'Clothes: قميص أزرق' in b[1].split('لبس مختلف (السطر')[1],b)
    # 3) الاعتماد مع صورة الشخصية واللبس
    async def appr():
        p=await page('film.html',None);await js(p,"()=>{CORE.lib.chars.find(x=>x.id==='a1').img='data:image/png;base64,ONE';CORE.lib.places.find(x=>x.id==='p1').img='data:image/png;base64,PL1'}");await up(p,'full:0',[F('f.png')]);await click(p,'ok:0');await p.wait_for_timeout(600);return p
    st0=lambda p:js(p,"()=>CORE.sb.view(CORE._page.st.get())[0].st")
    p=await appr();r=[await st0(p)]
    for c,u in (("CORE.lib.chars.find(x=>x.id==='a1').img='data:image/png;base64,TWO'","CORE.lib.chars.find(x=>x.id==='a1').img='data:image/png;base64,ONE'"),("CORE.lib.chars.find(x=>x.id==='a1').vers[0].img='data:image/png;base64,V'","CORE.lib.chars.find(x=>x.id==='a1').vers[0].img=''"),("CORE.lib.chars.find(x=>x.id==='a1').vers[0].desc='بدلة رمادي'","CORE.lib.chars.find(x=>x.id==='a1').vers[0].desc='بدلة سودا'"),("CORE._page.st.get().cast.ver={}","CORE._page.st.get().cast.ver={a1:'v1'}"),("CORE._page.st.get().cast.ov=[{id:'z',who:'chars:a1',sc:'1',text:'لابس كاب'}]","CORE._page.st.get().cast.ov=[]"),("CORE.lib.places.find(x=>x.id==='p1').img='data:image/png;base64,PL2'","CORE.lib.places.find(x=>x.id==='p1').img='data:image/png;base64,PL1'")):
        await js(p,"()=>{"+c+"}");r.append(await st0(p));await js(p,"()=>{"+u+"}");r.append(await st0(p))
    ok('تغيير صورة الشخصية أو النسخة أو لبسها أو لبس المشهد أو صورة المكان: راجعه، وبيرجع لو رجّعته',r==['ok']+['old','ok']*6,r)
    await js(p,"()=>{CORE._page.st.get().cast.ov=[{id:'z',who:'chars:a1',sc:'2',text:'لابس كاب'}]}");ok('لبس مشهد تاني ما بيأثرش على ده',await st0(p)=='ok')
    # 4) عنصر ناقص من المكتبة مؤقتًا
    p=await appr();r=await js(p,"""()=>{const P=CORE._page.st.get(),C=CORE,L=C.lib.chars,a=JSON.stringify(P.cast),q0=CORE.ver.q(P);C.lib.chars=L.filter(x=>x.id!=='a1');CORE._page.render();C.sbBar(P);C.castChars(P);C.selOf(P);C.castTxt(P);C.sb.view(P);const b=JSON.stringify(P.cast),st=C.sb.view(P)[0].st,q1=CORE.ver.q(P),card=C.castCard(P).includes('data-castlost');
     const s=C.selOf(P);L.push({id:'a2',name:'منى',look:'x'});C.lib.chars.push(L[L.length-1]);s.chars.push('a2');const c=[...P.cast.chars],u=C.selOf(P);u.chars=u.chars.filter(x=>x!=='a2');const d=[...P.cast.chars];C.lib.chars=L;return [a===b,q0===q1,st,card,c,d,C.castChars(P).map(x=>x.id),C.sb.view(P)[0].st]}""")
    ok('شخصية ناقصة من المكتبة: فتح العمل ما بيشيلش ربطها، والاعتماد يستنى مراجعة، ولما ترجع كل حاجة ترجع',r==[True,True,'old',True,['a1','a2'],['a1'],['a1'],'ok'],r)
    await js(p,"()=>{CORE._castP=()=>CORE._page.st.get();CORE.lib.chars=CORE.lib.chars.filter(x=>x.id!=='a1');const b=document.createElement('button');b.dataset.castlost='';document.body.appendChild(b);b.click()}");ok('«شيل الربط» بيشيله بإذنه',(await js(p,"()=>CORE._page.st.get().cast.chars"))==[])
    # 5) الأصل من كل مسار رفع، وبيتحفظ فورًا
    BIG="async k=>{const P=CORE._page.st.get(),d=k==='scene'?P.sb.scenes.find(x=>x.full).full:P.shots[0][k],b=await createImageBitmap(await CORE.fullOf(CORE.dataFile(d,'a')));return [b.width,b.height]}"
    for ns in ('film','ad','song','doc'):
        p=await page(ns+'.html');await p.wait_for_timeout(1500);await js(p,"()=>{for(const k of ['img','endimg']){const i=document.createElement('input');i.type='file';i.id='t_'+k;i.dataset[k]='0';document.body.appendChild(i)}}")
        # زرار الصفحة نفسه
        await js(p,"()=>{const a=document.getElementById('app')||document.body;a.appendChild(document.getElementById('t_img'))}")
        await p.set_input_files('#t_img',[F('s.png',c=(1,2,200))]);await p.wait_for_timeout(300)
        await js(p,"()=>{const i=document.createElement('input');i.type='file';i.id='t_endimg';i.dataset.endimg='0';const o=document.getElementById('t_endimg');o&&o.remove();document.body.appendChild(i)}");await p.set_input_files('#t_endimg',[F('e.png',c=(1,200,2))]);await p.wait_for_timeout(300)
        await up(p,'full:0',[F('sc.png',c=(200,200,2))]);await p.wait_for_timeout(300);await js(p,"()=>WF.idle()");await p.reload();await p.wait_for_timeout(1800)
        z=[await js(p,BIG,k) for k in ('img','endImg','scene')];n=await js(p,"()=>CORE.origs.size");ok(ns+': صورة اللقطة والنهاية والمشهد: الأصل 1080×1920 محفوظ بعد القفل والفتح',z==[[1080,1920]]*3 and n==0,(z,n))
    r=await js(p,"async()=>{const w=CORE._page.st.get().wid,L=await WF.files(w);return L.filter(f=>f.cat==='img'&&f.full).map(f=>f.role).sort()}");ok('والملفات ظاهرة في «ملفات العمل» بدورها',r==['end','scene','start'],r)
    # ---------- مراجعة Dot على 815c027 ----------
    # 1) الترتيب اتغيّر وهو مستني WF.capture جوه own()
    HOLD="()=>{const o=WF.capture;WF.capture=async()=>{const r=await o();await new Promise(x=>{window.__cap=x});return r}}"
    for warm in (1,0):
        p=await page('film.html');await p.wait_for_timeout(1500 if warm else 0);await js(p,HOLD)
        if not warm: await js(p,"()=>CORE._page.st.get().shots.forEach(s=>delete s.sid)")
        await up(p,'full:0',[F('x.png')]);await js(p,"()=>{CORE._page.st.get().shots.reverse()}");await js(p,"()=>window.__cap()");await p.wait_for_timeout(900);v=await js(p,V);d=await js(p,"()=>CORE._page.st.get().shots.map(s=>s.desc)");ok('المشاهد اتبدّلت وهو مستني الحفظ: الصورة لمشهدها'+('' if warm else ' (من غير أرقام لقطات)'),v[1][0] and not v[0][0] and 'الصالة' in d[1],[bool(x[0]) for x in v])
    p=await page('film.html');await p.wait_for_timeout(1500);await js(p,HOLD);await up(p,'board',[F('b.png',1000,900)]);await js(p,"()=>{CORE._page.st.get().shots.reverse()}");await js(p,"()=>window.__cap()");await p.wait_for_timeout(900);v=await js(p,V);t=await js(p,toast);ok('المشاهد اتبدّلت واللوحة مستنية: ما بتتحطش وبيقول',not v[0][0] and not v[1][0] and 'اتغيّر' in t,t)
    await js(p,"()=>{window.__cap=null}");await up(p,'frames:0',[F('a.png')]);await js(p,"()=>{CORE._page.st.get().shots.reverse()}");await js(p,"()=>window.__cap()");await p.wait_for_timeout(600);t=await p.inner_text('#sbMap');ok('الكادرات: المعاينة لنفس المشهد بعد التبديل','(مشهد 2)' in t and 'لقطة 2' in t,t)
    await p.click('[data-mpx]');await js(p,"()=>{window.__cap=null;const b=document.createElement('button');b.dataset.sb='ok:0';document.body.appendChild(b);b.click();b.remove()}");await p.wait_for_timeout(400);await js(p,"()=>{CORE._page.st.get().shots.reverse()}");await js(p,"()=>window.__cap()");await p.wait_for_timeout(600);v=await js(p,V);ok('الاعتماد: لنفس المشهد بعد التبديل',[x[1] for x in v]==['','ok'],v)
    # 2) تبديل المكان بين لقطتين في مشهد واحد
    p=await page('film.html');await js(p,"""()=>{const P=CORE._page.st.get();P.shots.forEach(s=>{s.sc=1;s.desc='سالم واقف'});CORE.shotCast=(Q,s)=>({chars:[],places:CORE.lib.places.filter(x=>x.id===(window.__sw?{s1:'p2',s2:'p1'}:{s1:'p1',s2:'p2'})[s.sid])})}""");await click(p,'ok:0');await p.wait_for_timeout(600);r=[await st0(p)];await js(p,"()=>{window.__sw=1}");r.append(await st0(p));await js(p,"()=>{window.__sw=0}");r.append(await st0(p));ok('مرجع المكان اتبدّل بين لقطتين: راجعه',r==['ok','old','ok'],r)
    # 3) تبديل العمل بعد الرفع على طول: أصل A بيتحفظ لـA
    FULL="async w=>(await WF.files(w)).filter(f=>f.full&&f.cat==='img').map(f=>[f.role,f.sid||'',f.size])"
    for ns in ('film','ad','song','doc'):
        for what in ('img','endimg','full:0','one:0:0'):
            p=await page(ns+'.html');await p.wait_for_timeout(1500);w=await js(p,"()=>CORE._page.st.get().wid");await js(p,"""([w,swap])=>{window.__sw=0;const o=CORE.shrinkImg;CORE.shrinkImg=async(f,m)=>{const r=await o(f,m);setTimeout(()=>{(0,eval)('('+swap+')')()},0);return r};
             const a=document.getElementById('app')||document.body,i=document.createElement('input');i.type='file';i.id='tQ';if(w==='img'||w==='endimg')i.dataset[w]='0';else i.dataset.sbup=w;(w==='img'?a:document.body).appendChild(i)}""",[what,SWAP]);f=F('q.png',c=(9,9,9));await p.set_input_files('#tQ',[f]);await p.wait_for_timeout(2500)
            r=await js(p,FULL,w);o=await js(p,FULL,'wOTHER1');cur=await js(p,IMGS);role={'img':'start','endimg':'end','full:0':'scene','one:0:0':'start'}[what];ok(ns+' '+what+': بدّل العمل فورًا بعد الرفع: أصل A محفوظ في A',cur==['wOTHER1',0,0] and r==[[role,'' if role=='scene' else 's1',len(f['buffer'])]] and o==[],(cur,r,o))
    # رسالة النجاح بعد التأكيد بس
    p=await page('film.html');await p.wait_for_timeout(1500);await js(p,"()=>{const o=WF.add;WF.add=async(b,m)=>{if(m.full)await new Promise(x=>{window.__add=x});return o(b,m)}}");await up(p,'full:0',[F('x.png')]);t0=await js(p,toast);await js(p,"()=>window.__add()");await p.wait_for_timeout(700);t1=await js(p,toast);ok('«اتحطت ✓» بعد ما الأصل يتحفظ فعلًا، مش قبله','اتحطت صورة المشهد' not in t0 and 'اتحطت صورة المشهد' in t1,(t0,t1))
    p=await page('film.html');await p.wait_for_timeout(1500);await js(p,"()=>{const o=WF.add;WF.add=async(b,m)=>m.full?null:o(b,m)}");await up(p,'full:0',[F('x.png')]);await p.wait_for_timeout(500);t=await js(p,toast);ok('الأصل ما اتحفظش: بيقول، ومن غير ✓','الأصل ما اتحفظش' in t and '✓' not in t,t)
    ok('مفيش أخطاء JS',not errs,errs);await br.close()
try: asyncio.run(main())
finally: srv.terminate()
print(f'{sum(R)}/{len(R)}');sys.exit(0 if R and all(R) else 1)
