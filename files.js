/* files.js — ملفات كل عمل: كل صورة وفيديو وصوت بيتحط في مكان عمله ولقطته لوحده من أول يوم */
(function(){
const C=window.CORE,WF=window.WF={};
/* ---------- المخزن: w الأعمال، f بيانات الملفات، b الملفات نفسها ---------- */
let dbp=null;const db=()=>dbp||(dbp=new Promise((ok,no)=>{const q=indexedDB.open('hs_files',1);q.onupgradeneeded=()=>{const d=q.result;d.createObjectStore('w',{keyPath:'id'});d.createObjectStore('f',{keyPath:'id'}).createIndex('w','w');d.createObjectStore('b')};q.onsuccess=()=>{q.result.onversionchange=()=>{q.result.close();dbp=null};ok(q.result)};q.onerror=()=>{dbp=null;no(q.error)}}));
const tx=async(S,m,fn)=>{const d=await db();return new Promise((ok,no)=>{let r;const t=d.transaction(S,m);t.oncomplete=()=>ok(r&&r.result);t.onabort=t.onerror=()=>no(t.error||new Error('abort'));r=fn(t)})};
WF.works=()=>tx(['w'],'readonly',t=>t.objectStore('w').getAll());WF.work=id=>tx(['w'],'readonly',t=>t.objectStore('w').get(id));WF.putWork=w=>tx(['w'],'readwrite',t=>t.objectStore('w').put(w));
WF.files=w=>tx(['f'],'readonly',t=>t.objectStore('f').index('w').getAll(w));WF.allFiles=()=>tx(['f'],'readonly',t=>t.objectStore('f').getAll());WF.blob=id=>tx(['b'],'readonly',t=>t.objectStore('b').get(id));
/* بيقرا آخر نسخة من البيانات ويعدّل فوقها، عشان نافذتين ما يمسحوش شغل بعض */
WF.patch=(id,fn)=>tx(['f'],'readwrite',t=>{const s=t.objectStore('f'),q=s.get(id);q.onsuccess=()=>{if(q.result){fn(q.result);s.put(q.result)}};return q});
WF.del=id=>tx(['f','b'],'readwrite',t=>{t.objectStore('b').delete(id);return t.objectStore('f').delete(id)});
WF.dropBlob=id=>tx(['f','b'],'readwrite',t=>{const s=t.objectStore('f'),q=s.get(id);q.onsuccess=()=>{if(q.result){q.result.gone=1;s.put(q.result);t.objectStore('b').delete(id)}};return q});
WF.putBlob=(id,b)=>tx(['f','b'],'readwrite',t=>{const s=t.objectStore('f'),q=s.get(id);q.onsuccess=()=>{if(q.result){delete q.result.gone;s.put(q.result);t.objectStore('b').put(b,id)}};return q});
WF.delWork=async id=>{const L=await WF.files(id);await tx(['w','f','b'],'readwrite',t=>{L.forEach(x=>{t.objectStore('f').delete(x.id);t.objectStore('b').delete(x.id)});return t.objectStore('w').delete(id)})};
const uid=C.uid;
/* شغل الجهاز ده اتفرّق لعمل مستقل: سجله وملفاته بيتنقلوا للرقم الجديد.
   النقل والتحقق في معاملة واحدة: أي فشل بيلغيها كلها، ولو اتثبتت يبقى النقل تم (مفيش قراءة بعدها تغيّر النتيجة).
   pend = النقل تم والرقم الجديد لسه ما اتثبتش على العمل. لو التطبيق اتقفل في النص، WF.recover بترجّع الملفات */
WF.move=async(a,b,pend)=>{if(a===b)return true;try{await tx(['w','f'],'readwrite',t=>{const w=t.objectStore('w'),f=t.objectStore('f'),x=f.index('w'),no=e=>{C.log('files.move',e);try{t.abort()}catch(z){}},on=(q,fn)=>{q.onsuccess=()=>{try{fn(q.result)}catch(e){no(e)}};return q};let A=0,B=0;
  on(x.count(a),n=>{A=n;on(x.count(b),m=>{B=m;on(w.get(a),o=>{if(!o){if(A)no(new Error('no work'));return}on(w.get(b),p=>{const r=Object.assign({},o,p||{},{id:b});delete r.gd;delete r.pend;delete r.from;if(pend){r.pend=1;r.from=a}w.put(r);w.delete(a);
   on(x.openCursor(IDBKeyRange.only(a)),k=>{if(k){const v=k.value;v.w=b;k.update(v);k.continue();return}
    on(x.count(a),n=>{if(n)return no(new Error('left '+n));on(x.count(b),m=>{if(m!==A+B)no(new Error('count '+m))})})})})})})})});return true}catch(e){C.log('files.move',e);return false}};
const flock=fn=>navigator.locks&&navigator.locks.request?navigator.locks.request('hs-fork',fn):fn();WF.lock=flock;
/* الرقم الجديد اتثبت */WF.settle=async id=>{try{await tx(['w'],'readwrite',t=>{const s=t.objectStore('w'),q=s.get(id);q.onsuccess=()=>{if(q.result&&q.result.pend){delete q.result.pend;delete q.result.from;s.put(q.result)}};return q})}catch(e){C.log('files.settle',e)}};
/* العمل لسه برقمه القديم وملفاته اتنقلت: ترجع له. false = لسه ما رجعتش، نجرّب تاني بعدين */
WF.recover=id=>flock(async()=>{for(const w of await WF.works())if(w.pend&&w.from===id&&!await WF.move(w.id,id))return false;return true});
/* عمل قديم من غير رقم بيتفتح من Drive أو سجل النسخ: بنعرض المرشحين وهو يختار. مفيش مطابقة لوحدها */
WF.adopt=async function(d,ns,taken){const n=String(d.wname||'').trim(),L=(n?await WF.works():[]).filter(w=>w.ns===ns&&w.name===n&&!(taken&&taken.has(w.id)));if(!L.length){d.wid=uid('w');return true}
 const cn=[];for(const w of L)cn.push((await WF.files(w.id)).length);const E=C.esc,o=document.createElement('div');o.id='wfAdopt';o.style.cssText='position:fixed;inset:0;z-index:99998;background:#000c;display:flex;align-items:flex-end';
 o.innerHTML=`<div style="background:#0f172a;border:1px solid #f59e0b;border-radius:16px 16px 0 0;width:100%;max-height:88vh;overflow:auto;padding:14px;color:#fff"><b style="font-size:16px">«${E(n)}» نسخة قديمة من غير رقم</b><div class="m" style="margin:6px 0 10px">على الجهاز عمل بنفس الاسم. هو نفسه؟ لو مش متأكد اختار «عمل مستقل»، ومفيش حاجة هتتمسح.</div>${L.map((w,i)=>`<button class="b" data-ad="${i}" style="width:100%;margin:0 0 8px">هو ده: ${E(new Date(w.t).toLocaleDateString('ar-EG',{dateStyle:'medium'}))} • ${(w.shots||[]).length} لقطة • ${cn[i]} ملف</button>`).join('')}<button class="b g" data-ad="n" style="width:100%;margin:0 0 8px">📄 عمل مستقل</button><button class="b" data-ad="" style="width:100%;margin:0">إلغاء</button></div>`;
 document.body.appendChild(o);const r=await new Promise(ok=>{o.onclick=e=>{const b=e.target.closest('[data-ad]');if(e.target!==o&&!b)return;o.remove();ok(b?b.dataset.ad:'')}});if(r==='')return false;d.wid=r==='n'?uid('w'):L[+r].id;return true};
/* ---------- صورة مصغّرة ---------- */
const small=(el,w,h)=>{try{const k=Math.min(1,260/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(1,w*k);c.height=Math.max(1,h*k);c.getContext('2d').drawImage(el,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.7)}catch(e){return ''}};
const thumb=(b,cat)=>new Promise(ok=>{const u=URL.createObjectURL(b);let done=false;const fin=(th,d)=>{if(done)return;done=true;URL.revokeObjectURL(u);ok({th:th||'',d:d||0})};setTimeout(()=>fin(),9000);
 if(cat==='img'){const i=new Image();i.onload=()=>fin(small(i,i.width,i.height));i.onerror=()=>fin();i.src=u}
 else if(cat==='vid'){const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.onloadedmetadata=()=>{v.currentTime=Math.min(.5,(v.duration||1)/3)};v.onseeked=()=>fin(small(v,v.videoWidth,v.videoHeight),v.duration);v.onerror=()=>fin();v.src=u}
 else{const a=document.createElement('audio');a.preload='metadata';a.onloadedmetadata=()=>fin('',isFinite(a.duration)?a.duration:0);a.onerror=()=>fin();a.src=u}});
/* o = {w,cat,role,sid,label,name,h,priv} */
const lock=new Set();
WF.add=async function(blob,o){const k=[o.w,o.sid||'',o.role,o.label||'',o.h||''].join('|');if(o.h&&lock.has(k))return null;if(o.h)lock.add(k);
 try{const t=await thumb(blob,o.cat),r=Object.assign({id:uid('f'),t:Date.now(),size:blob.size,type:blob.type||'',th:t.th,d:Math.round(t.d*10)/10},o);
 await tx(['f','b'],'readwrite',x=>{x.objectStore('b').put(blob,r.id);return x.objectStore('f').put(r)});return r}
 catch(e){C.log&&C.log('files.add',e);if(e&&e.name==='QuotaExceededError')C.toast('⚠️ مساحة الموبايل مليانة، والملف ما اتحفظش في «ملفات العمل». ارفع القديم على Drive وامسحه من الموبايل',7000);return null}finally{lock.delete(k)}};
WF.catOf=f=>{const t=f.type||'',n=(f.name||'').toLowerCase();return /^video\//.test(t)||/\.(mp4|mov|webm|mkv)$/.test(n)?'vid':/^image\//.test(t)||/\.(jpe?g|png|webp|gif|heic)$/.test(n)?'img':/^audio\//.test(t)||/\.(mp3|wav|m4a|ogg|aac|opus|flac)$/.test(n)?'aud':''};
/* ---------- أسماء الملفات والفولدرات ---------- */
WF.DIRS={vid:'1-الفيديو',img:'2-الصور',aud:'3-الصوت',mus:'4-الموسيقى',txt:'5-النصوص'};
const ROLE={start:'صورة البداية',end:'صورة النهاية',video:'فيديو',extra:'صورة',scene:'صورة مشهد',voice:'صوت',ref:'مرجع',music:'موسيقى'};WF.ROLE=ROLE;
const clean=s=>String(s||'').replace(/[\\/:*?"<>|\u0000-\u001f]+/g,' ').replace(/\s+/g,' ').trim().slice(0,60);WF.clean=clean;
const ext=f=>{const m=/\.([a-z0-9]{2,5})$/i.exec(f.name||'');if(m)return m[1].toLowerCase();const t=(f.type||'').split(/[/;]/)[1]||'bin';return {jpeg:'jpg',quicktime:'mov','x-matroska':'mkv',mpeg:f.cat==='vid'?'mpg':'mp3','x-m4a':'m4a','x-wav':'wav','svg+xml':'svg'}[t]||t};
WF.shotNo=(w,sid)=>{const i=(w.shots||[]).findIndex(s=>s.sid===sid);return i<0?0:i+1};
/* بيرجّع كل ملف باسمه: لقطة-03 - فيديو 2.mp4 */
WF.named=function(w,L){const n={};return [...L].sort((a,b)=>a.t-b.t).map(f=>{const no=f.sid?WF.shotNo(w,f.sid):0,base=(f.sid?(no?'لقطة-'+String(no).padStart(2,'0'):'لقطة محذوفة')+' - ':'')+(ROLE[f.role]||'ملف')+(f.label?' '+clean(f.label):''),dir=WF.DIRS[f.cat],k=dir+base,c=n[k]=(n[k]||0)+1;return Object.assign({no,dir,file:base+(c>1?' '+c:'')+'.'+ext(f),ver:c},f)})};
WF.texts=function(w){const L=[];if((w.script||'').trim())L.push(['السيناريو.txt',w.script]);if((w.shots||[]).length){L.push(['ترتيب اللقطات.txt',w.shots.map((s,i)=>`لقطة ${i+1} | ${s.dur||'?'} ث${s.done?' | ✓ تمت':''}\n${s.desc||''}${s.lyric?'\nالكلام: '+s.lyric:''}`).join('\n\n')]);const p=w.shots.map((s,i)=>s.p?`===== لقطة ${i+1} =====\n${s.p}`:'').filter(Boolean).join('\n\n');if(p)L.push(['أوامر الفيديو.txt',p])}
 return L.map(([n,t])=>({name:n,blob:new Blob(['\ufeff'+t.replace(/\r?\n/g,'\r\n')],{type:'text/plain'}),text:t}))};
const H=(()=>{const seen=new Map();return t=>{let k=seen.get(t);if(k)return k;let a=0x811c9dc5,b=0x1b873593;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=Math.imul(a^c,0x01000193);b=Math.imul(b^c,0x5bd1e995)^(b>>>13)}k=(a>>>0).toString(36)+(b>>>0).toString(36)+t.length.toString(36);if(seen.size>300)seen.clear();seen.set(t,k);return k}})();WF.hash=H;
/* ملف مضغوط من غير ما يحمّل الفيديوهات كلها في الذاكرة */
const T=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;T[n]=c>>>0}
WF.zip=async function(L,onp){const enc=new TextEncoder(),out=[],cen=[];let off=0,k=0;const d=new Date(),tm=(d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1),dt=((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate();
 const rec=(n,f)=>{const a=new Uint8Array(n);f(new DataView(a.buffer));return a};
 for(const x of L){let c=0xffffffff;const r=x.blob.stream().getReader();for(;;){const {done,value}=await r.read();if(done)break;for(let i=0;i<value.length;i++)c=T[(c^value[i])&255]^(c>>>8)}c=(c^0xffffffff)>>>0;
  const nm=enc.encode(x.path),sz=x.blob.size,head=(v,o)=>{v.setUint16(o,20,true);v.setUint16(o+2,0x800,true);v.setUint16(o+6,tm,true);v.setUint16(o+8,dt,true);v.setUint32(o+10,c,true);v.setUint32(o+14,sz,true);v.setUint32(o+18,sz,true);v.setUint16(o+22,nm.length,true)};
  out.push(rec(30,v=>{v.setUint32(0,0x04034b50,true);head(v,4)}),nm,x.blob);cen.push(rec(46,v=>{v.setUint32(0,0x02014b50,true);v.setUint16(4,20,true);head(v,6);v.setUint32(42,off,true)}),nm);off+=30+nm.length+sz;onp&&onp(++k,L.length)}
 const size=cen.reduce((a,p)=>a+p.length,0);return new Blob([...out,...cen,rec(22,v=>{v.setUint32(0,0x06054b50,true);v.setUint16(8,L.length,true);v.setUint16(10,L.length,true);v.setUint32(12,size,true);v.setUint32(16,off,true)})],{type:'application/zip'})};

/* ================= الالتقاط التلقائي جوه الاستوديوهات ================= */
const app=()=>document.getElementById('app'),PG=()=>C._page;if(!C.work||/(files|montage|index|dashboard)\.html|\/$/.test(location.pathname))return;
const has=P=>!!((P.wname||'').trim()||(P.shots||[]).length||['script','idea','lyrics','topic','bName','title'].some(k=>String(P[k]||'').trim().length>2));
let PRX=null;const wp=C.wrapPR;C.wrapPR=function(PR){const r=wp.apply(this,arguments);PRX=PR;return r};
/* رقم ثابت للعمل ولكل لقطة: بيفضل معاهم مهما اتغيّر الاسم أو الترتيب */
async function ids(P,ns){let ch=false;
 if(!P.wid){P.wid=C.uid('w');ch=true}
 const old=await WF.work(P.wid),used=new Set(),now=new Set((P.shots||[]).map(s=>s.sid).filter(Boolean));
 (P.shots||[]).forEach((s,i)=>{if(s.sid&&!used.has(s.sid)){used.add(s.sid);return}const o=!s.sid&&old&&old.shots&&old.shots[i]&&old.shots[i].sid;s.sid=o&&!used.has(o)&&!now.has(o)?o:uid('s');used.add(s.sid);ch=true});return ch}
const who=(P,s)=>{try{const r=C.shotCast(P,s);return {ch:r.chars.map(c=>c.name),pl:r.places.slice(0,1).map(c=>c.base||c.name)}}catch(e){return {}}};
let busy=null,again=null;
WF.idle=async()=>{while(busy)await busy};
async function capture(P,ns){if(!P||!has(P))return;/* نقل ملفات شغال: نستنى رقم العمل يثبت */while(WF.hold)await WF.hold;if(busy){again=[P,ns];return busy}busy=(async()=>{try{
 if(P.wid&&!await WF.recover(P.wid)){C.log('files.recover',new Error(P.wid));return}
 if(await ids(P,ns)&&PG()&&PG().st.get()===P)PG().st.write();
 const old=await WF.work(P.wid)||{id:P.wid,ns,t0:Date.now()},w=Object.assign({},old,{pend:undefined,from:undefined,ns,name:(P.wname||'').trim(),t:Date.now(),aspect:P.aspect||'',script:P.script||P.lyrics||'',shots:(P.shots||[]).map((s,i)=>{let p='';try{p=PRX&&PRX.shotP?String(PRX.shotP(i)):''}catch(e){}return {sid:s.sid,desc:s.desc||'',lyric:s.lyric||'',dur:s.dur,done:!!s.done,ok:s.okVid||'',grp:s.grp||'',last:s.imgMode==='last',cam:[s.cam,s.move].filter(Boolean).join('، '),light:s.light||'',ends:[s.start||'',s.end||''],...who(P,s),p}})});
 const a=Object.assign({},old,{t:0}),b=Object.assign({},w,{t:0});if(JSON.stringify(a)!==JSON.stringify(b))await WF.putWork(w);
 const L=await WF.files(P.wid),hs=new Set(L.map(f=>[f.sid||'',f.role,f.label||'',f.h].join('|')));let n=0;
 /* g = الأصل بجودته لو لسه في الذاكرة. الموجود خفيف؟ الأصل بيحل محله، ولو الخفيف مرفوع على Drive بيتحط جنبه */
 const put=async(d,o)=>{if(typeof d!=='string'||!d.startsWith('data:'))return;o.h=H(d);const g=C.origs&&C.origs.get(d),m=Object.assign({w:P.wid,cat:'img'},o),k=[o.sid||'',o.role,o.label||'',o.h].join('|');
  if(hs.has(k)){if(!g)return;const E=L.filter(f=>f.h===o.h&&f.role===o.role&&(f.sid||'')===(o.sid||'')&&(f.label||'')===(o.label||''));if(!E.length||E.some(f=>f.full&&!f.gone))return;const r=E.find(f=>!f.gd&&!f.gone&&!f.full);
   if(r)try{await WF.putBlob(r.id,g);await WF.patch(r.id,x=>{x.full=1;x.size=g.size;x.type=g.type});r.full=1}catch(e){C.log('files.full',e)}else{const q=await WF.add(g,Object.assign({full:1},m));if(q){L.push(q);n++}}return}
  hs.add(k);const f=C.dataFile(d,'x'),q=f&&(g&&await WF.add(g,Object.assign({full:1},m))||await WF.add(f,m));if(q){L.push(q);n++}};
 for(const s of P.shots||[]){await put(s.img,{sid:s.sid,role:'start'});await put(s.endImg,{sid:s.sid,role:'end'});
  if(s.vrec&&!hs.has([s.sid,'voice','',s.vrec.id].join('|'))){const r=await C.idb.get('vrec:'+s.vrec.id);if(r&&r.blob&&await WF.add(r.blob,{w:P.wid,cat:'aud',role:'voice',sid:s.sid,h:s.vrec.id,priv:1}))n++}}
 /* صورة المشهد في الستوري بورد: هي المرجع اللي بيتبعت مع أمر الكادرات */
 for(const x of (P.sb&&P.sb.scenes)||[])if(x)await put(x.full,{role:'scene'});
 const cast=[];try{(C.castChars?C.castChars(P):[]).forEach(x=>cast.push([x,1]));(C.castPlaces?C.castPlaces(P):[]).forEach(x=>cast.push([x,0]))}catch(e){}
 for(const [x,ch] of cast)if(x&&x.img){await put(x.img,{role:'ref',label:x.name||''});if(ch){const v=await C.idb.get('voice:'+x.id),h=v&&v.blob&&'v'+x.id+v.blob.size;if(h&&!hs.has(['','voice',x.name||'',h].join('|')))if(await WF.add(v.blob,{w:P.wid,cat:'aud',role:'voice',label:x.name||'',name:v.name||'',h,priv:1}))n++}}
 if(n)boxes(true)}catch(e){C.log&&C.log('files.capture',e)}finally{busy=null;const q=again;again=null;if(q)capture(q[0],q[1])}})();return busy}
/* حفظ أصل صورة واحدة في عملها. العمل بيتحدد وقت النداء، فلو اتفتح عمل تاني بعدها الحفظ بيكمّل للأول.
   true اتحفظ واتقرا من المخزن | false ما اتحفظش | null مفيش أصل نحفظه */
WF.keep=async function(P,ns,d,o){const g=C.origs&&C.origs.get(d);if(!g)return null;const name=(P.wname||'').trim();while(WF.hold||busy)await(WF.hold||busy);let end;busy=new Promise(r=>{end=r});
 try{const w=P.wid,h=H(d);if(!await WF.recover(w))return false;if(!await WF.work(w))await WF.putWork({id:w,ns,t0:Date.now(),t:Date.now(),name,aspect:P.aspect||'',script:'',shots:[]});
  const E=(await WF.files(w)).filter(f=>f.h===h&&f.role===o.role&&(f.sid||'')===(o.sid||'')&&(f.label||'')===(o.label||''));let r=E.find(f=>f.full&&!f.gone);
  if(!r){r=E.find(f=>!f.gd&&!f.gone);if(r){await WF.putBlob(r.id,g);await WF.patch(r.id,x=>{x.full=1;x.size=g.size;x.type=g.type})}else r=await WF.add(g,Object.assign({w,cat:'img',h,full:1},o))}
  const b=r&&await WF.blob(r.id);return !!b&&b.size===g.size}catch(e){C.log('files.keep',e);return false}
 finally{busy=null;end();boxes(true);const q=again;again=null;if(q)capture(q[0],q[1])}};
/* الأصل بجودته لصورة محفوظة خفيفة في العمل المفتوح */
WF.orig=async d=>{const w=PG()&&PG().st.get().wid,h=H(d),ok=L=>L.find(x=>x.h===h&&x.full&&!x.gone),f=w&&ok(await WF.files(w))||ok(await WF.allFiles())/* نسخة من العمل: ملفاتها عند الأصل */;return f?WF.blob(f.id):null};
WF.capture=()=>{const g=PG();return g?capture(g.st.get(),g.ns):Promise.resolve()};
let tm=0,seenO=0;const ps=C.persist;C.persist=function(k){const r=ps.apply(this,arguments),g=PG();if(g&&k==='hs_'+g.ns){const P=g.st.get();clearTimeout(tm);tm=setTimeout(()=>capture(P,g.ns),(C.origN||0)>seenO?60/* صورة جديدة: أصلها في الذاكرة بس، فبيتحفظ فورًا */:1200);seenO=C.origN||0}return r};
setTimeout(WF.capture,1500);window.addEventListener('hs-store',()=>setTimeout(WF.capture,800));
/* فيديو اللقطة اللي بيترفع عشان آخر كادر: بيتحفظ كمان في ملفات اللقطة اللي قبلها */
async function drop(files,i){const g=PG();if(!g)return 0;const P=g.st.get();await capture(P,g.ns);if(!P.wid)return 0;const s=P.shots&&P.shots[i];let n=0;
 for(const f of files){const cat=WF.catOf(f);if(!cat){C.toast('⚠️ «'+f.name+'» مش صورة ولا فيديو ولا صوت');continue}if(await WF.add(f,{w:P.wid,cat,sid:s&&s.sid,role:{vid:'video',img:'extra',aud:'voice'}[cat],name:f.name}))n++}boxes(true);return n}
document.addEventListener('change',e=>{const d=e.target.dataset||{},F=[...(e.target.files||[])];if(!F.length)return;
 if(d.vid!==undefined&&+d.vid>0){drop(F.slice(0,1),+d.vid-1)}
 if(d.wfup!==undefined){const i=+d.wfup;drop(F,i).then(async n=>{if(n)C.toast('✓ اتحط '+(n===1?'الملف':n+' ملفات')+' في لقطة '+(i+1));
  /* فيديو جديد واللقطة اللي بعدها من غير صورة: آخر كادر يبقى بدايتها زي زرار الرفع الأصلي */
  const P=PG().st.get(),v=F.find(f=>WF.catOf(f)==='vid'),nx=P.shots[i+1];if(v&&nx&&!nx.img&&nx.imgMode!=='new'&&typeof window.lastFrame==='function'){const at=C.liveShot(nx),x=await window.lastFrame(v),nq=at();if(x&&nq&&!nq.img){nq.img=x;nq.imgMode='last';C.markLast(nq);PG().st.save();C._rerender&&C._rerender();C.toast('✓ آخر كادر بقى بداية لقطة '+(i+2),4000)}}})}},true);
/* ---------- شريط ملفات تحت كل لقطة ---------- */
let cache=null;const IC={vid:'🎞️',aud:'🎙️',mus:'🎵',img:'🖼️'};
async function boxes(fresh){const a=app(),g=PG();if(!a||!g)return;const P=g.st.get(),B=[...a.querySelectorAll('[data-a="done"][data-i],[data-a="doneNext"][data-i]')];if(!B.length)return;
 B.forEach(b=>{const i=+b.dataset.i,sh=b.closest('.shot');if(!sh||!P.shots||!P.shots[i]||sh.querySelector('[data-wfbox]'))return;const d=document.createElement('div');d.dataset.wfbox=i;d.style.cssText='margin-top:10px;padding-top:8px;border-top:1px dashed #334155';if(b.dataset.a==='doneNext')b.before(d);else sh.appendChild(d);fresh=true});
 if(!fresh)return;cache=P.wid?await WF.files(P.wid).catch(()=>[]):[];
 a.querySelectorAll('[data-wfbox]').forEach(d=>{const i=+d.dataset.wfbox,s=P.shots&&P.shots[i];if(!s)return;const L=cache.filter(f=>s.sid&&f.sid===s.sid).sort((x,y)=>y.t-x.t);
  const h=`<div style="display:flex;gap:8px;align-items:center"><b style="font-size:14px;flex:1">📁 ملفات اللقطة ${i+1}</b><span class="m">${L.length||'فاضية'}</span></div>${L.length?`<div style="display:flex;gap:6px;overflow-x:auto;margin-top:6px">${L.slice(0,8).map(f=>`<button class="b" data-wfopen="${s.sid}" style="margin:0;padding:0;width:58px;height:58px;flex:none;overflow:hidden;position:relative" aria-label="${ROLE[f.role]}">${f.th?`<img src="${f.th}" alt="" style="width:100%;height:100%;object-fit:cover">`:`<span style="font-size:22px">${IC[f.cat]}</span>`}${f.cat==='vid'&&f.th?'<span style="position:absolute;left:3px;bottom:0;font-size:13px">🎞️</span>':''}</button>`).join('')}</div>`:''}
  <div style="display:flex;gap:6px;margin-top:6px"><label class="b" style="margin:0;padding:10px;cursor:pointer;flex:1;text-align:center">➕ فيديو أو صورة أو صوت<input type="file" accept="image/*,video/*,audio/*" multiple data-wfup="${i}" hidden></label>${L.length?`<button class="b" data-wfopen="${s.sid}" style="margin:0;padding:10px">افتح</button>`:''}</div>`;if(d._h!==h){d._h=h;d.innerHTML=h}})}
let raf=0;new MutationObserver(()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;boxes();bar()})}).observe(document.documentElement,{childList:true,subtree:true});
function bar(){const b=document.querySelector('#wbar [data-w="check"]');if(!b||document.querySelector('#wbar [data-wfopen]'))return;const x=document.createElement('button');x.className=document.getElementById('wMore')?'b':'b g';x.dataset.wfopen='';x.style.margin='0';x.textContent='📁 ملفات العمل';(document.getElementById('wMore')||b).before(x)}
/* الملفات بتفتح فوق الاستوديو، فمش بتسيب شغلك */
let fr=null;const shut=()=>{if(fr){fr.remove();fr=null;document.body.style.overflow='';boxes(true)}};WF.close=()=>{if(history.state&&history.state.wf)history.back();else shut()};window.addEventListener('popstate',e=>{if(fr&&!(history.state&&history.state.wf)){e.stopImmediatePropagation();shut()}});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-wfopen]');if(!b)return;e.preventDefault();const P=PG().st.get();if(!has(P)){C.toast('اكتب اسم العمل أو فكرته الأول، وملفاته هتتجمع لوحدها',4000);return}b.disabled=true;await WF.capture();b.disabled=false;if(!P.wid||fr)return;
 fr=document.createElement('iframe');fr.src='files.html?w='+P.wid+(b.dataset.wfopen?'&s='+b.dataset.wfopen:'')+'&in=1';fr.title='ملفات العمل';fr.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:90;background:#10141c';document.body.appendChild(fr);document.body.style.overflow='hidden';history.pushState(Object.assign({},history.state,{wf:1}),'')});
/* من صفحة الملفات: خلي الصورة دي بداية أو نهاية لقطة */
WF.cur=()=>PG()&&PG().st.get().wid;
WF.use=async function(fid,sid,end){const at=C.liveShot((PG().st.get().shots||[]).find(x=>x.sid===sid)),b=await WF.blob(fid);if(!at()||!b)return false;const v=await C.shrinkImg(new File([b],'x.jpg',{type:b.type||'image/jpeg'}),1024),s=at();if(!v||!s)return false;PG().st.snap&&PG().st.snap('قبل تغيير صورة لقطة',true);if(end){s.endImg=v;s.fm='end'}else{s.img=v;s.imgMode='new'}PG().st.save();C._rerender&&C._rerender();return true};
})();
