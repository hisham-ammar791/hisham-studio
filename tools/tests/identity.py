# هوية العمل: التكرار، والاسم المتشابه، والاعتمادات، والأعمال القديمة من غير رقم
# تشغيل: python3 tools/tests/identity.py [مجلد نسخة تانية]
import os,sys,asyncio,subprocess,time
from playwright.async_api import async_playwright
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(sys.argv[1]) if len(sys.argv)>1 else os.path.dirname(os.path.dirname(HERE))
srv=subprocess.Popen(['python3','-m','http.server','8779','-d',ROOT],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
B='http://localhost:8779/';R=[]
def ok(n,c,e=''): R.append(bool(c));print(('PASS ' if c else 'FAIL ')+n,e if not c else '')
SEED='''async t=>{const g=CORE._page,P=g.st.get();P.wname='A';P[t]='نص العمل الأول طويل كفاية للمقارنة';P.idea='فكرة';P.genre='horror';P.aspect='16:9';
 P.shots=[{desc:'رجل يفتح باب الصيدلية',dur:4,done:true},{desc:'الباب يتقفل وراه بهدوء',dur:4}];P.cast={chars:[],places:[],props:[],frames:[],ver:{c1:'v2'},ov:[{id:'1',who:'chars:x',sc:'',text:'نظارة'},{id:'2',who:'chars:x',sc:'3',text:'جرح'}]};
 P.gates={G0:{d:'x',s:'ok'},G6:{d:'x',h:'h'}};P.g6={rights:1,play:1};P.teamB='رد قديم';P.sug=[{i:0}];P.rv={code:'AAAA',map:[],items:{}};P.logline='لوج';P.ebda='## السيناريو\\nقديم';P.cont='data:image/jpeg;base64,AA';P.contLock=true;P.criticR='نقد';P.wear={c1:'x'};P.dlv={res:'x'};P.anyNew='حقل جديد';g.st.save();await WF.capture();
 await WF.add(new Blob(['a'],{type:'audio/mpeg'}),{w:P.wid,cat:'aud',role:'voice',sid:P.shots[0].sid});return {wid:P.wid,sids:P.shots.map(s=>s.sid)}}'''
INFO='''async()=>{await WF.capture();const P=CORE._page.st.get(),L=await WF.works(),o=[];for(const w of L)o.push({id:w.id,name:w.name,shots:w.shots.length,files:(await WF.files(w.id)).length});return {P:JSON.parse(JSON.stringify(P)),L:o}}'''
async def main():
  async with async_playwright() as pw:
    br=await pw.chromium.launch();errs=[]
    for page,t in (('film','script'),('ad','script'),('song','lyrics'),('doc','script')):
      c=await br.new_context(service_workers='block',viewport={'width':360,'height':740})
      await c.route(lambda u:not u.startswith('http://localhost'),lambda r:r.abort())
      pg=await c.new_page();pg.on('pageerror',lambda e:errs.append(page+': '+str(e)));name=['A']
      async def dlg(d): await d.accept(name[0]) if d.type=='prompt' else await d.accept()
      pg.on('dialog',lambda d:asyncio.ensure_future(dlg(d)))
      await pg.goto(B+page+'.html');await pg.wait_for_function('window.WF&&WF.capture&&CORE._page');await pg.wait_for_timeout(1800)
      A=await pg.evaluate(SEED,t)
      # التكرار من الزرار الحقيقي، وبنفس الاسم كمان
      await pg.evaluate("()=>{const d=document.getElementById('wMore');if(d)d.open=true}");await pg.click('#wbar [data-w="tools"]');await pg.click('[data-x="dup"]')
      try: await pg.wait_for_function("CORE._page.st.get().shots.length===0",timeout=2500)
      except Exception:
        b=pg.locator('[data-k="go"]')
        if await b.count(): await b.click()
        await pg.wait_for_function("CORE._page.st.get().shots.length===0",timeout=5000)
      r=await pg.evaluate(INFO);P=r['P'];W={w['id']:w for w in r['L']}
      ok(page+': المكرر له رقم جديد',P.get('wid') and P['wid']!=A['wid'],P.get('wid'))
      ok(page+': القديم فاضل بلقطاته وملفه',W.get(A['wid'],{}).get('shots')==2 and W[A['wid']]['files']==1,r['L'])
      ok(page+': ملفات المكرر فاضية',W.get(P['wid'],{}).get('files')==0,r['L'])
      ok(page+': الاعتمادات والردود القديمة ما اتنقلتش',not [k for k in ('gates','g6','teamB','sug','rv','logline','ebda','cont','contLock','criticR','wear','dlv','anyNew','idea','script','lyrics','topic') if P.get(k)],P.get('gates'))
      ok(page+': الإعدادات والشخصيات اتنقلت',P['genre']=='horror' and P['aspect']=='16:9' and P['cast'].get('ver')=={'c1':'v2'} and not P['cast'].get('ov'),P.get('cast'))
      # عمل جديد من الأول بنفس الاسم
      r=await pg.evaluate('''async t=>{const g=CORE._page;g.st.reset();const P=g.st.get();P.wname='A';g.st.save();await WF.capture();const w=P.wid;P[t]='كلام مختلف خالص عن العمل الأول';P.shots=[{desc:'رجل يفتح باب الصيدلية',dur:4}];g.st.save();await WF.capture();return {w,w2:P.wid,sid:P.shots[0].sid,n:(await WF.works()).length}}''',t)
      ok(page+': نفس الاسم ونفس أول لقطة = رقم جديد وثابت',r['w']==r['w2'] and r['w'] not in (A['wid'],P['wid']) and r['n']==3 and r['sid'] not in A['sids'],r)
      await pg.evaluate("([t,a])=>{const g=CORE._page;g.st.set({wid:a.wid,wname:'A',[t]:'نص العمل الأول طويل كفاية للمقارنة',shots:[{sid:a.sids[0],desc:'رجل يفتح باب الصيدلية',dur:4},{sid:a.sids[1],desc:'الباب يتقفل وراه بهدوء',dur:4}]})}",[t,A])
      # تغيير الاسم وإعادة الفتح
      await pg.evaluate("async()=>{const g=CORE._page;g.st.get().wname='اسم تاني';g.st.save();await WF.capture()}");await pg.reload();await pg.wait_for_function('window.WF&&WF.capture&&CORE._page');await pg.wait_for_timeout(1800)
      r=await pg.evaluate(INFO);ok(page+': تغيير الاسم وإعادة الفتح يحافظوا على الرقم',r['P']['wid']==A['wid'] and len(r['L'])==3,r['L'])
      await c.close()
    ok('مفيش أخطاء JavaScript',not errs,errs[:3]);await br.close()
try: asyncio.run(main())
finally: srv.kill()
print(sum(R),'/',len(R));sys.exit(0 if R and all(R) else 1)
