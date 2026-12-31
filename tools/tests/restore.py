# استرجاع وتراجع كامل بالوسائط، وتلف Base64، وانقطاع في النص. محتاج ffmpeg
# تشغيل: python3 tools/tests/restore.py [مجلد نسخة تانية]
import os,sys,tempfile,shutil
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE);ROOT=os.path.abspath(sys.argv[1]) if len(sys.argv)>1 else os.path.dirname(os.path.dirname(HERE))
TMP=tempfile.mkdtemp();os.makedirs(TMP+'/out')
import asyncio,json,subprocess,time
from playwright.async_api import async_playwright
os.makedirs(TMP+'/srv');os.symlink(ROOT,TMP+'/srv/app');MD=TMP+'/srv/md';os.makedirs(MD)
for a in ('-f lavfi -i sine=f=440:d=2 v.mp3','-f lavfi -i sine=f=220:d=60 -ar 44100 -ac 2 m.wav','-f lavfi -i sine=f=900:d=0.4 s.mp3','-f lavfi -i testsrc=s=720x1280:d=2:r=10 -c:v libvpx -b:v 1M a.webm','-f lavfi -i testsrc=s=1080x1920:d=1 -frames:v 1 i.png'): subprocess.run(['ffmpeg','-loglevel','error','-y']+a.split(),cwd=MD,check=True)
srv=subprocess.Popen(['python3','-m','http.server','8782','-d',TMP+'/srv'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);B='http://localhost:8782/app/';R=[]
def ok(n,c,e=''): R.append(bool(c));print(('PASS ' if c else 'FAIL ')+n,str(e)[:700] if not c else '')
FILL="""async tag=>{const g=n=>fetch('/md/'+n).then(r=>r.blob()),ab=n=>g(n).then(b=>b.arrayBuffer());const st=CORE._page.st,P=st.get();const png=await new Promise(async r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(await g('i.png'))});
 P.wname='عمل '+tag;P.idea=tag;P.shots=[1,2,3].map(i=>({dur:3,desc:tag+i,lyric:'',img:png}));st.save();localStorage.setItem('hs_misc',JSON.stringify({t:tag}));
 const db=await new Promise(r=>{const q=indexedDB.open('ad-machine-pro-db',1);q.onupgradeneeded=()=>q.result.createObjectStore('media');q.onsuccess=()=>r(q.result)});const tail=s=>new TextEncoder().encode(s),add=async n=>{const a=new Uint8Array(await ab(n)),t=tail(tag),o=new Uint8Array(a.length+t.length);o.set(a);o.set(t,a.length);return o.buffer};
 const V=[[{n:tag+'.mp3',b:await add('v.mp3')},'aud_voice'],[{n:tag+'.wav',b:await add('m.wav')},'aud_music'],[{n:'s',b:await add('s.mp3')},'fx_1'],[new File([await add('a.webm')],tag+'.webm',{type:'video/webm'}),'vid_1'],[png,'img_1'],[{n:'x',b:await add('s.mp3')},'fx_only_'+tag]];
 await new Promise(r=>{const t=db.transaction('media','readwrite'),s=t.objectStore('media');V.forEach(([v,k])=>s.put(v,k));t.oncomplete=r});db.close();await CORE.idb.set('hs_media_m1'+tag,{blob:await g('a.webm'),name:'m',type:'video/webm'});P.x=1;await new Promise(r=>setTimeout(r,1500))}"""
SNAP="""async()=>{const H=async v=>{const b=v instanceof Blob?await v.arrayBuffer():v instanceof ArrayBuffer?v:new TextEncoder().encode(typeof v==='string'?v:JSON.stringify(v)).buffer;return [...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].slice(0,6).join('.')},o={};
 for(const k of Object.keys(localStorage).sort())if(/^(hs_|vss|agency)/.test(k)&&!/restored|devid|gate|gdtrash|gdseen|gdtry|trc|wseed|hs_hist/.test(k))o['L:'+k]=await H(localStorage.getItem(k));
 for(const k of await CORE.idb.keys())if(!/hist/.test(k)){const r=await CORE.idb.get(k);o['I:'+k]=r.blob?await H(r.blob):r.ts+'|'+await H(r.raw)}
 const db=await new Promise(r=>{const q=indexedDB.open('ad-machine-pro-db',1);q.onsuccess=()=>r(q.result)});const E=await new Promise(r=>{const a=[],q=db.transaction('media').objectStore('media').openCursor();q.onsuccess=()=>{const c=q.result;c?(a.push([c.key,c.value]),c.continue()):r(a)}});db.close();for(const [k,v] of E)o['E:'+k]=v&&v.b?v.n+'|'+await H(v.b):(v.name||'')+'|'+(v.type||'')+'|'+await H(v);return o}"""
FAKE="""()=>{const up=window._up=window._up||{};let n=0;const F=window.fetch;window.fetch=async(u,o)=>{u=String(u);if(!u.includes('googleapis'))return F(u,o);const J=x=>new Response(JSON.stringify(x));if(o&&o.method==='POST'&&u.includes('resumable')){const id='u'+(++n);window._last=id;return new Response('{}',{headers:{Location:'https://www.googleapis.com/put/'+id}})}if(u.includes('/put/')){const i=u.split('/').pop();up[i]=o.body;return J({id:i})}if(u.includes('alt=media')){const b=up[/files\\/(\\w+)/.exec(u)[1]];return b?new Response(b):new Response('',{status:404})}if(u.includes('q='))return J({files:[]});return J({id:'fold',trashed:false})};CORE.gdConnect=async()=>true}"""
KDB="const D=await new Promise(r=>{const q=indexedDB.open('fakeup',1);q.onupgradeneeded=()=>q.result.createObjectStore('r');q.onsuccess=()=>r(q.result)});"
KEEP="async()=>{"+KDB+"await new Promise(r=>{const t=D.transaction('r','readwrite');t.objectStore('r').put({u:_up,l:_last},1);t.oncomplete=r});D.close()}"
BACK="async()=>{"+KDB+"const v=await new Promise(r=>{const q=D.transaction('r').objectStore('r').get(1);q.onsuccess=()=>r(q.result)});D.close();window._up=v.u;window._last=v.l}"
def diff(a,b): return {k:(a.get(k),b.get(k)) for k in set(a)|set(b) if a.get(k)!=b.get(k)}
async def main():
  async with async_playwright() as pw:
    br=await pw.chromium.launch();errs=[]
    async def dev():
        c=await br.new_context(service_workers='block',viewport={'width':360,'height':740});await c.route(lambda u:not u.startswith('http://localhost'),lambda r:r.abort());p=await c.new_page();p.dl=[];p.yes=True;p.on('pageerror',lambda e:errs.append(str(e)));p.on('dialog',lambda d:(p.dl.append(d.message),asyncio.ensure_future(d.accept() if p.yes or not d.message else d.dismiss())));return c,p
    async def go(p,u='index.html?v=tools',w=1200):
        await p.evaluate("()=>{if(window.CORE)CORE._leaving=true}") if p.url!='about:blank' else None
        await p.goto(B+u);await p.wait_for_timeout(w)
    # source device makes backup "new"
    c,p=await dev();await go(p,'film.html');await p.evaluate(FILL,'نسخة');src=await p.evaluate(SNAP);body=await p.evaluate("CORE.backupCollect().then(d=>JSON.stringify(d))");await c.close();J=json.loads(body)
    # target device with its own work
    c,p=await dev();await go(p,'film.html');await p.evaluate(FILL,'حالي');await go(p,'film.html',4000);await go(p);base=await p.evaluate(SNAP)
    async def rest(o): return await p.evaluate("t=>CORE.backupApply(JSON.parse(t)).then(r=>r,e=>'ERR '+e.message)",o if isinstance(o,str) else json.dumps(o))
    r=await rest(body);await go(p);now=await p.evaluate(SNAP);g=lambda s,k:s.get(k)
    ok('الاسترجاع: التعليق والمؤثر والفيديو والصورة والأعمال بقوا بتوع النسخة بالبايت',all(now[k]==src[k] for k in ('E:aud_voice','E:fx_1','E:vid_1','E:img_1','E:fx_only_نسخة','L:hs_misc')) and not r['bad'] and not r['warn'],r)
    await p.click('#bkUndo');await p.wait_for_timeout(3500);await go(p);u=await p.evaluate(SNAP);ok('التراجع: كل حاجة رجعت بالبايت، بالصوت والموسيقى والفيديو والمؤثرات',diff(base,u)=={},diff(base,u));ok('واللي الاسترجاع ضافه اتشال','E:fx_only_نسخة' not in u and 'E:fx_only_حالي' in u);ok('زرار التراجع اختفى',await p.evaluate("!document.getElementById('bkUndo')"))
    # fail mid-write
    for at in (0,2,4):
        await p.evaluate("""n=>{window._p=window._p||IDBObjectStore.prototype.put;let i=0;IDBObjectStore.prototype.put=function(v,k){if(this.name==='media'&&!window._undoing&&i++>=n){window._undoing=1;throw new DOMException('full','QuotaExceededError')}return _p.call(this,v,k)}}""",at);r=await rest(body);await p.evaluate("()=>{IDBObjectStore.prototype.put=_p;window._undoing=0}");await go(p);u=await p.evaluate(SNAP);ok(f'المساحة خلصت بعد {at} ملف: رجوع تلقائي كامل',isinstance(r,str) and 'رجعت زي ما كانت' in r and diff(base,u)=={},[r,diff(base,u)])
    r=await p.evaluate("""async t=>{const o=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(v,k){if(this.name==='r'&&/:3$/.test(k))throw new DOMException('full','QuotaExceededError');return o.call(this,v,k)};const r=await CORE.backupApply(JSON.parse(t)).then(r=>r,e=>'ERR '+e.message);IDBObjectStore.prototype.put=o;return r}""",body);await go(p);ok('مفيش مساحة لنسخة التراجع: ما بيلمسش حاجة','ما لمستش' in str(r) and diff(base,await p.evaluate(SNAP))=={},r)
    # killed mid restore
    await p.evaluate("""t=>{const o=IDBObjectStore.prototype.put;let i=0;IDBObjectStore.prototype.put=function(v,k){if(this.name==='media'&&i++>=2){window._stuck=1;while(false);throw new Error('x')}return o.call(this,v,k)};if(window.HSG)HSG.undoIn=()=>new Promise(()=>{});CORE.preUndo=()=>new Promise(()=>{});CORE.backupApply(JSON.parse(t))}""",body);await p.wait_for_function("window._stuck");mid=await p.evaluate(SNAP);await go(p,'film.html',4000);await go(p);u=await p.evaluate(SNAP)
    ok('التطبيق اتقفل في نص الاسترجاع: كان متلخبط فعلًا، وأول ما اتفتح رجع كامل لوحده',diff(base,mid)!={} and diff(base,u)=={},[len(diff(base,mid)),diff(base,u)])
    # base64 damage
    def cp(): return json.loads(body)
    def it(o,k): return next(x for x in o['ext'] if x['k']==k)
    def noh(o):
        o['v']=3;o.pop('sums');o.pop('sha',0);[x.pop('h') for x in o['ext']]
    async def dmg(name,f,label,key):
        o=cp();f(o);await p.evaluate("()=>{window._w=0;const o=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(...a){window._w++;return o.apply(this,a)}}");z=await p.evaluate("t=>CORE.backupStage(JSON.parse(t)).then(z=>[z.err,z.bad,window._w])",json.dumps(o))
        r=await rest(o);await go(p);u=await p.evaluate(SNAP);ok(name,label in z[1] and z[2]==0 and label in r['bad'] and u[key]==base[key],[z,r if isinstance(r,str) else r['bad']]);await p.evaluate("()=>CORE.preUndo()");await go(p);assert diff(base,await p.evaluate(SNAP))=={}
    def f1(o): x=it(o,'aud_voice')['v']['b'];x['__ab']=x['__ab'][:200]+'@@!!'+x['__ab'][204:];noh(o)
    def f2(o): x=it(o,'vid_1');x['b64']=x['b64'][:len(x['b64'])//2+1];noh(o)
    def f3(o): x=it(o,'fx_1')['v']['b'];x['__ab']=x['__ab'][:40]+('A' if x['__ab'][40]!='A' else 'B')+x['__ab'][41:]
    def f4(o): it(o,'aud_voice')['v']['b']['__ab']='QUJD'*500;noh(o)
    def f5(o): it(o,'img_1')['v']='data:image/png;base64,'+'QUJD'*500;noh(o)
    def f6(o): it(o,'aud_voice')['v']['b']={}
    await dmg('Base64 فيه حروف غلط (تعليق): اتمسك قبل أي كتابة، والموجود فضل',f1,'التعليق الصوتي','E:aud_voice')
    await dmg('Base64 مقطوع (فيديو)',f2,'فيديو «نسخة.webm»','E:vid_1')
    await dmg('حرف واحد اتغيّر (مؤثر): البصمة مسكته',f3,'مؤثر صوتي','E:fx_1')
    await dmg('Base64 سليم بس مش صوت (نسخة من غير بصمة): فك الترميز مسكه',f4,'التعليق الصوتي','E:aud_voice')
    await dmg('صورة مش صورة',f5,'صورة في الماكينة','E:img_1')
    await dmg('تعليق فاضي (نسخة 209)',f6,'التعليق الصوتي','E:aud_voice')
    # UI: refuse at the warning → untouched
    o=cp();f2(o);open(TMP+'/bad.json','w').write(json.dumps(o));p.yes=False;p.dl.clear();await p.evaluate("document.querySelector('#bkIn').closest('details').open=true");await p.set_input_files('#bkIn',TMP+'/bad.json');await p.wait_for_timeout(2500);p.yes=True;ok('الصفحة: اسم التالف بيظهر قبل الموافقة، والإلغاء ما بيلمسش حاجة',any('فيديو' in x for x in p.dl) and diff(base,await p.evaluate(SNAP))=={},p.dl)
    # intact by checksum but not openable here: told before the confirm, cancel leaves all as is
    o=cp();v=it(o,'vid_1');v['b64']='QUJD'*3000
    x=await p.evaluate("t=>{const x=JSON.parse(t);let h=2166136261;return CORE.backupStage(x).then(z=>[z.bad,z.warn])}",json.dumps(o));v2=await p.evaluate("async()=>{const db=await new Promise(r=>{const q=indexedDB.open('ad-machine-pro-db',1);q.onsuccess=()=>r(q.result)});await new Promise(r=>{const t=db.transaction('media','readwrite');t.objectStore('media').put(new File(['مش فيديو'],'x.mov',{type:'video/quicktime'}),'vid_1');t.oncomplete=r});db.close();return CORE.backupCollect().then(d=>JSON.stringify(d))}")
    b1=await p.evaluate(SNAP);open(TMP+'/bad.json','w').write(v2);p.yes=False;p.dl.clear();await go(p);await p.evaluate("document.querySelector('#bkIn').closest('details').open=true");await p.set_input_files('#bkIn',TMP+'/bad.json');await p.wait_for_timeout(2500);p.yes=True;ok('ملف سليم بالبصمة بس مش بيتفتح هنا: بيتقال قبل الموافقة، والإلغاء ما بيلمسش حاجة',any('مش بيتفتح' in x and 'x.mov' in x for x in p.dl) and diff(b1,await p.evaluate(SNAP))=={},p.dl)
    # Drive: big music + damaged/missing file
    await c.close();c,p=await dev();await go(p,'film.html');await p.evaluate(FILL,'درايف');s0=await p.evaluate(SNAP);await p.evaluate(FAKE);await p.evaluate("CORE.backupToDrive(true)");await p.evaluate(KEEP);await p.evaluate(FILL,'بعدها');b2=await p.evaluate(SNAP)
    big=await p.evaluate("Object.entries(_up).filter(([k,b])=>k!==_last&&b.size>4e6).map(([k,b])=>[k,b.size])");r=await p.evaluate("CORE.backupFromDrive(_last,true).then(r=>r,e=>'ERR '+e.message)");s1=await p.evaluate(SNAP);ok('نسخة Drive بموسيقى 10 ميجا: رجعت بالبايت',big and s1['E:aud_music']==s0['E:aud_music'] and not r['bad'],[big,r]);await go(p);await p.evaluate("CORE.preUndo()");await go(p);await p.evaluate(BACK);await p.evaluate(FAKE);ok('والتراجع رجّع الموسيقى الأحدث',{k:v for k,v in diff(b2,await p.evaluate(SNAP)).items() if 'map_' not in k}=={},diff(b2,await p.evaluate(SNAP)));b2=await p.evaluate(SNAP)
    p.dl.clear();p.yes=False;r=await p.evaluate("([k])=>{const b=_up[k];_up[k]=new Blob([b.slice(0,5000),new Uint8Array(1),b.slice(5001)]);return CORE.backupFromDrive(_last,true).then(r=>r,e=>'ERR '+e.message)}",big[0]);p.yes=True;ok('ملف Drive اتغيّر فيه بايت: اتمسك قبل أي تعديل','وقفت' in str(r) and any('الموسيقى' in x for x in p.dl) and diff(b2,await p.evaluate(SNAP))=={},[r,p.dl])
    p.dl.clear();r=await p.evaluate("([k])=>{delete _up[k];return CORE.backupFromDrive(_last,true).then(r=>r,e=>'ERR '+e.message)}",big[0]);ok('ملف ناقص من Drive: بيتقال، والموسيقى الموجودة فضلت',any('ما نزلش' in x for x in p.dl) and (await p.evaluate(SNAP))['E:aud_music']==b2['E:aud_music'],[r,p.dl])
    ok('مفيش أخطاء JavaScript',not errs,errs[:3]);print(sum(R),'/',len(R));await br.close()
try: asyncio.run(main())
finally: srv.kill();shutil.rmtree(TMP,1)
sys.exit(0 if R and all(R) else 1)
