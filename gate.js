/* gate.js — بوابة البيانات: أول سكربت في كل صفحة.
   وقت الاسترجاع أو التراجع، نافذة واحدة بس هي اللي تكتب، وباقي النوافذ تحفظ اللي عندها وتقف لحد ما تخلص.
   - كل نافذة مفتوحة ماسكة قفل مشترك (hs-data). الاسترجاع بياخده لوحده، فمش بيبدأ غير لما الباقي يقف فعلًا.
   - hs_gate='1' معناها عملية بدأت وما خلصتش: أي صفحة تتفتح بتقف من أول سطر، وتكمّل التراجع قبل أي حفظ.
   - hs_restored = رقم جيل البيانات. نافذة بجيل قديم ما بتكتبش. */
(function(){
const w=window,NM='hs-data',SP=Storage.prototype,rS=SP.setItem,rR=SP.removeItem,rT=w.IDBDatabase&&IDBDatabase.prototype.transaction;
let ls=null;try{ls=w.localStorage}catch(e){}
const get=k=>{try{return ls.getItem(k)}catch(e){return null}},set=(k,v)=>rS.call(ls,k,v),del=k=>rR.call(ls,k),sleep=ms=>new Promise(r=>setTimeout(r,ms));
const L=w.navigator.locks&&navigator.locks.request?navigator.locks:null,GEN=get('hs_restored');
/* own: في متصفح من غير أقفال، بنتأكد إننا لسه أصحاب الملكية قبل كل كتابة */let own=null,lost=false;const LOST=()=>{lost=true;const e=new Error('الموبايل وقف الصفحة ونافذة تانية كمّلت مكانها. الصفحة هتتحدّث');e.lost=1;return e};
const G=w.HSG={frozen:0,busy:0,gen:GEN,get,set:(k,v)=>{if(lost)throw LOST();set(k,v)},del:k=>{if(lost)throw LOST();del(k)},dirty:()=>false};
const held=new Map(),live=new Set();
/* ---------- وإحنا واقفين: مفيش كتابة. اللي اتطلب بيستنى، ويتكتب لو كمّلنا عادي ---------- */
if(ls&&rT){
 SP.setItem=function(k,v){if(G.frozen&&this===ls){held.set(String(k),String(v));return}return rS.call(this,k,v)};
 SP.removeItem=function(k){if(G.frozen&&this===ls){held.set(String(k),null);return}return rR.call(this,k)};
 IDBDatabase.prototype.transaction=function(s,m){if(m!=='readwrite')return rT.apply(this,arguments);if(G.frozen)throw new DOMException('الحفظ واقف لحد ما الاسترجاع يخلص','InvalidStateError');const t=rT.apply(this,arguments),d=()=>live.delete(t);live.add(t);t.addEventListener('complete',d);t.addEventListener('abort',d);return t};
}
const idle=()=>Promise.race([Promise.all([...live].map(t=>new Promise(r=>{if(!live.has(t))return r();t.addEventListener('complete',r);t.addEventListener('abort',r)}))),sleep(8000)]);
const thaw=()=>{G.frozen=0;cover('');for(const [k,v] of held)try{v===null?del(k):set(k,v)}catch(e){console.warn('[hs] gate',k,e)}held.clear()};
const reload=()=>{G.leaving=1;if(w.CORE)CORE._leaving=true;location.reload()};
w.addEventListener('beforeunload',e=>{if(G.leaving)e.stopImmediatePropagation()});
/* ---------- ستارة: بتمنع الكتابة وتقول إيه اللي بيحصل ---------- */
function cover(msg,btns){let o=document.getElementById('hsGate');if(!msg){if(o)o.remove();return}
 if(!document.body){document.addEventListener('DOMContentLoaded',()=>{if(G.frozen)cover(msg,btns)},{once:true});return}
 if(!o){o=document.createElement('div');o.id='hsGate';o.setAttribute('role','alert');o.style.cssText='position:fixed;inset:0;z-index:2147483000;background:#020617e6;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:20px;text-align:center;font:700 16px/1.8 inherit;direction:rtl';document.body.appendChild(o)}
 o.textContent='';const t=document.createElement('div');t.style.maxWidth='32em';t.textContent=msg;o.appendChild(t);
 for(const [n,f] of btns||[]){const b=document.createElement('button');b.type='button';b.textContent=n;b.style.cssText='padding:12px 18px;border-radius:12px;border:1px solid #f59e0b;background:#1e293b;color:#fff;font:inherit;width:min(100%,20em)';b.onclick=async()=>{b.disabled=true;try{await f()}finally{b.disabled=false}};o.appendChild(b)}
 try{if(document.activeElement&&document.activeElement!==document.body&&!o.contains(document.activeElement))document.activeElement.blur()}catch(e){}}
/* ---------- رسايل بين النوافذ. للإبلاغ بس، والأمان على القفل ---------- */
const bc=w.BroadcastChannel?new BroadcastChannel('hs-gate'):null,say=m=>{if(bc)bc.postMessage(m);else try{set('hs_gatemsg',m+'|'+Math.random())}catch(e){}};
let onDirty=null,onHere=null;const hear=m=>{if(m==='prepare')quiet();else if(m==='dirty'){if(onDirty)onDirty()}else if(m==='who'){if(!G.busy)say('here')}else if(m==='here'&&onHere)onHere()};
if(bc)bc.onmessage=e=>hear(e.data);else w.addEventListener('storage',e=>{if(e.key==='hs_gatemsg'&&e.newValue)hear(e.newValue.split('|')[0])});
/* ---------- القفل المشترك ---------- */
let rel=null,want=false;
const hold=()=>{want=true;return L?new Promise(ok=>{L.request(NM,{mode:'shared'},()=>{ok();return want?new Promise(r=>rel=r):0}).catch(ok)}):Promise.resolve()},letgo=()=>{want=false;if(rel){rel();rel=null}};
/* نحفظ اللي على الشاشة، ونستنى أي حفظ شغال، وبعدها نقف */
const drain=async()=>{await sleep(document.hidden?100:800);w.dispatchEvent(new Event('hs-quiet'));await sleep(60);await idle();G.frozen=1;await idle()};
async function quiet(){if(G.busy||G.frozen||G._q)return;G._q=1;cover('⏳ نافذة تانية بترجّع نسخة محفوظة. ثواني والصفحة هتكمّل لوحدها.');
 try{await drain();if(G.dirty()){thaw();say('dirty');return}
  if(!L){thaw();return}
  letgo();await hold();if(get('hs_gate')==='1'){letgo();await settle()}
  if(get('hs_restored')!==GEN)return reload();thaw()}catch(e){stuck(e)}finally{G._q=0}}
/* ---------- مخزن التراجع: لوحده، ومش بيدخل في النسخ الاحتياطية ---------- */
const U=G.U=(()=>{const op=async m=>{if(m==='readwrite'&&own)await own();return new Promise((r,j)=>{const q=indexedDB.open('hs_undo',1);q.onupgradeneeded=()=>q.result.createObjectStore('r');q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)})},tx=async(m,fn)=>{const d=await op(m);try{return await new Promise((r,j)=>{const t=rT.call(d,'r',m),q=fn(t.objectStore('r'));t.oncomplete=()=>r(q&&q.result);t.onerror=t.onabort=()=>j(t.error||new Error('undo'))})}finally{d.close()}};
 return{get:k=>tx('readonly',s=>s.get(k)),put:(k,v)=>tx('readwrite',s=>s.put(v,k)),keys:()=>tx('readonly',s=>s.getAllKeys()),
 /* من غير g: امسح الكل مرة واحدة. لو على مراحل واتقطع، البيان يفضل من غير بياناته */
 drop:async g=>g===undefined?tx('readwrite',s=>s.clear()):tx('readwrite',s=>{const q=s.openKeyCursor();q.onsuccess=()=>{const c=q.result;if(!c)return;if(c.key!=='meta'&&!String(c.key).startsWith(g+':'))s.delete(c.key);c.continue()}}),
 stamp:async st=>{const m=await U.get('meta');if(m){m.st=st;await U.put('meta',m)}}}})();
/* فتح مخزن: مش موجود = null، وأي عطل تاني = خطأ. عمر العطل ما يتحسب «فاضي» */
const open=(n,s,make)=>new Promise((r,j)=>{let no=false;const q=indexedDB.open(n,make?1:undefined);q.onupgradeneeded=()=>{if(make)q.result.createObjectStore(s);else{no=true;q.transaction.abort()}};q.onerror=()=>no?r(null):j(q.error);q.onblocked=()=>j(new Error('blocked '+n));q.onsuccess=()=>{const d=q.result;if(d.objectStoreNames.contains(s))r(d);else{d.close();r(null)}}});
const ext=G.ext=async(n,s,mode,fn)=>{if(mode==='readwrite'&&own)await own();return ext0(n,s,mode,fn)},ext0=async(n,s,mode,fn)=>{const d=await open(n,s,mode==='readwrite');if(!d)return;try{return await new Promise((r,j)=>{const t=rT.call(d,s,mode),q=fn(t.objectStore(s));t.oncomplete=()=>r(q&&q.result);t.onerror=t.onabort=()=>j(t.error||new Error('ext'))})}finally{d.close()}};
const at=o=>o.idb?['hs_db','kv',o.idb]:[o.n,o.s,o.k],stampGen=()=>set('hs_restored',Date.now()+'-'+Math.random().toString(36).slice(2,8));
/* رجوع بالحرف: القديم بيرجع مكانه، واللي الاسترجاع ضافه بيتشال. لو اتقطع بيتعاد من الأول من غير ضرر.
   بيتنادى من جوه القفل بس */
async function undoIn(){const m=await U.get('meta');if(!m)return null;await U.stamp('undo');G.frozen=1;
 for(const o of m.L)if(o.at<0){const [n,s,k]=at(o);await ext(n,s,'readwrite',q=>q.delete(k))}
 for(const o of m.L)if(o.at>=0){const [n,s,k]=at(o),v=await U.get(m.g+':'+o.at);if(v===undefined)throw new Error('نسخة التراجع ناقصة');await ext(n,s,'readwrite',q=>q.put(v,k))}
 const x=await U.get(m.g+':ls');if(own)await own();for(const k in x)G.del(k);for(const k in x)if(x[k]!=null)G.set(k,x[k]);
 stampGen();await U.drop();return{ok:m.L.filter(o=>!o.idb||o.at>=0).length,bad:[]}}
G.undoIn=undoIn;G.stampGen=stampGen;
/* ---------- نافذة واحدة بس ---------- */
/* متصفح من غير أقفال: ملكية بمعاملة في المخزن، وبنرفض لو فيه أي نافذة تانية مفتوحة */
async function lease(fn){const id=Math.random().toString(36).slice(2),LS=['hs_undo_lease','r','readwrite'];let got=false;
 for(let i=0;i<12&&!got;i++){await ext0(...LS,s=>{const q=s.get('l');q.onsuccess=()=>{const v=q.result;if(!v||Date.now()-v.t>8000){s.put({id,t:Date.now()},'l');got=true}}});if(!got)await sleep(1000)}
 if(!got)throw new Error('فيه نافذة تانية شغالة على نفس العملية. استنى لحد ما تخلص');
 /* نفس المعاملة بتتأكد من صاحب الملكية وتجددها. لو راحت لغيرنا بنقف */
 const keep=async()=>{let mine=false;await ext0(...LS,s=>{const q=s.get('l');q.onsuccess=()=>{if(q.result&&q.result.id===id){mine=true;s.put({id,t:Date.now()},'l')}}});if(!mine||lost)throw LOST()};
 own=keep;const t=setInterval(()=>keep().catch(()=>{}),2000);
 try{return await fn()}finally{clearInterval(t);own=null;if(!lost)await ext0(...LS,s=>{const q=s.get('l');q.onsuccess=()=>{if(q.result&&q.result.id===id)s.delete('l')}}).catch(()=>{})}}
/* عملية بدأت وما خلصتش: نكمّل التراجع الأول */
const mid=async()=>{const m=await U.get('meta');return!!m&&(m.st==='run'||m.st==='undo')},exc=async p=>{const q=await L.query(),f=x=>x.name===NM&&x.mode==='exclusive';return q.held.some(f)||!!p&&q.pending.some(f)};
/* نفتح البوابة من غير قفل: بس لو مفيش حد شغال ومفيش حاجة ناقصة */
const openGate=async p=>{if(L&&!await exc(p)&&!await mid()){set('hs_gate','0');return true}return false};
async function settle(){let back=false;const go=async()=>{if(get('hs_gate')!=='1')return;if(await mid()){await undoIn();back=true}set('hs_gate','0')};
 if(!L)await lease(go);else if(!await openGate(1)){const ac=new AbortController(),t=setTimeout(()=>ac.abort(),20000);
  try{await L.request(NM,{mode:'exclusive',signal:ac.signal},()=>{clearTimeout(t);return go()})}catch(e){if(e.name!=='AbortError')throw e;if(!await openGate())throw new Error('فيه نافذة تانية للاستوديو مش بترد. اقفلها')}finally{clearTimeout(t)}}
 if(back)try{sessionStorage.setItem('hs_undone','1')}catch(e){}return back}
const BUSY='فيه استرجاع أو تراجع شغال. استنى لحد ما يخلص';
G.alone=async function(fn){if(G.busy||G.frozen||G._q)throw new Error(BUSY);G.busy=1;let done=false,bad=null,inside=false;
 cover('⏳ بحفظ اللي على الشاشة وبجهّز…');
 const body=async()=>{inside=true;try{if(get('hs_restored')!==GEN){bad='old';throw new Error('نافذة تانية رجّعت نسخة أو تراجعت قبلك. الصفحة هتتحدّث')}
   set('hs_gate','1');await drain();if(own)await own();if(G.dirty())throw new Error('فيه تعديل في الصفحة دي ما اتحفظش (المساحة مليانة). خد منه نسخة ملف أو احفظه الأول. ما لمستش أي حاجة');cover('⏳ شغال… ما تقفلش الصفحة');if(await mid())try{await undoIn();bad='old'}catch(e){if(!e.lost)e.stuck=1;throw e}
   if(bad)throw new Error('كان فيه استرجاع مقطوع، ورجّعت شغلك زي ما كان. جرّب تاني');
   const r=await fn();done=r!==null;set('hs_gate','0');return r}catch(e){if(e&&e.lost){bad='old';throw e}if(!(e&&e.stuck))set('hs_gate','0');throw e}};
 try{
  try{set('hs_gate','1')}catch(e){throw new Error('مفيش مساحة أبدأ العملية. ما لمستش أي حاجة')}
  if(!L){let other=false;onHere=()=>other=true;say('who');await sleep(1200);onHere=null;if(other){bad='tabs';throw new Error('فيه نافذة تانية للاستوديو مفتوحة. اقفلها وجرّب تاني. ما لمستش أي حاجة')}return await lease(body)}
  const ac=new AbortController(),t=setTimeout(()=>ac.abort(),15000);let why='فيه نافذة تانية للاستوديو مفتوحة ومش بترد. اقفلها وجرّب تاني. ما لمستش أي حاجة';
  onDirty=()=>{why='فيه نافذة تانية فيها تعديل ما اتحفظش. افتحها واحفظه أو خد منه نسخة، وبعدين جرّب تاني. ما لمستش أي حاجة';ac.abort()};
  letgo();const p=L.request(NM,{mode:'exclusive',signal:ac.signal},()=>{clearTimeout(t);onDirty=null;return body()});say('prepare');
  try{return await p}catch(e){if(e&&e.name==='AbortError'){throw new Error(why)}throw e}finally{clearTimeout(t);onDirty=null}
 }catch(e){if(e&&e.stuck&&!e.lost){stuck(e);throw e}if(!inside)try{if(L)await openGate();else set('hs_gate','0')}catch(x){}if(bad==='old')setTimeout(reload,1500);throw e}
 finally{G.busy=0;if(done)cover('');else if(!G.stuck&&bad!=='old'){thaw();hold()}}};
/* ---------- التراجع نفسه فشل: ما نسيبش الصفحة ساكتة ---------- */
function stuck(e){G.stuck=1;G.frozen=1;console.warn('[hs] rollback',e);
 cover('⚠️ الرجوع لشغلك القديم ما كملش ('+(e&&e.message||'')+'). نسخة الإنقاذ محفوظة كاملة على الجهاز، ومش هتتمسح. فضّي مساحة ودوس «جرّب تاني»، أو نزّل نسخة الإنقاذ ملف.',[
  ['🔁 جرّب تاني',async()=>{try{await settle();reload()}catch(x){stuck(x)}}],
  ['⬇️ نزّل نسخة الإنقاذ',async()=>{try{await rescue()}catch(x){alert('⚠️ النسخة ما نزلتش: '+x.message)}}]])}
const b64=b=>new Promise((r,j)=>{const f=new FileReader();f.onload=()=>r(String(f.result).split(',')[1]||'');f.onerror=()=>j(f.error);f.readAsDataURL(b)});
const nest=v=>v instanceof ArrayBuffer||v instanceof Blob||!!v&&typeof v==='object'&&Object.values(v).some(nest),enc=async v=>{if(v instanceof ArrayBuffer)return{__ab:await b64(new Blob([v]))};if(v instanceof Blob)return{__blob:await b64(v),type:v.type,name:v.name||''};if(!v||typeof v!=='object')return v;if(Array.isArray(v))return Promise.all(v.map(enc));const o={};for(const k in v)o[k]=await enc(v[k]);return o};
/* نسخة الإنقاذ بنفس شكل النسخة الاحتياطية العادية، فبترجع من نفس الزرار */
G.rescueData=async function(){const m=await U.get('meta');if(!m)throw new Error('مفيش نسخة إنقاذ');const d={type:'hisham-studios-backup',v:3,at:new Date(m.ts).toISOString(),device:'نسخة إنقاذ',keys:{},ext:[],skipped:0},x=await U.get(m.g+':ls')||{};
 for(const k in x)if(x[k]!=null&&!/^hs_(ts~|jr~|adm_ts$)/.test(k))d.keys[k]=x[k];
 for(const o of m.L){if(o.at<0)continue;const v=await U.get(m.g+':'+o.at);if(o.idb){if(v&&typeof v.raw==='string'){if(!(o.idb in d.keys)||v.ts>+(x['hs_ts~'+o.idb]||0))d.keys[o.idb]=v.raw}else d.skipped++;continue}
  if(v instanceof Blob)d.ext.push({n:o.n,s:o.s,k:o.k,type:v.type,name:v.name||'',b64:await b64(v)});else{const e=await enc(v);d.ext.push(Object.assign({n:o.n,s:o.s,k:o.k,v:e},nest(v)?{ab:1}:{}))}}return d};
async function rescue(){const d=await G.rescueData(),a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify(d)],{type:'application/json'}));a.href=u;a.download='استوديو-نسخة-إنقاذ-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);if(d.skipped)alert('النسخة فيها كل الشغل ما عدا '+d.skipped+' ملف مونتاج كبير، ولسه محفوظ على الجهاز.')}
/* نافذة بجيل قديم (كانت نايمة وقت الاسترجاع): ما تكتبش، وتتفتح من جديد */
G.stale=()=>{if(G.frozen||G.busy||get('hs_restored')===GEN)return false;G.frozen=1;reload();return true};
w.addEventListener('storage',e=>{if(e.key==='hs_restored'&&!G._q)G.stale()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!G._q)G.stale()});
w.addEventListener('pagehide',e=>{if(e.persisted)letgo()});w.addEventListener('pageshow',e=>{if(e.persisted){if(get('hs_gate')==='1'){G.frozen=1;reload()}else if(!G.stale())hold()}});
/* ---------- بداية الصفحة ---------- */
if(!ls||!rT)G.ready=Promise.resolve();
else if(get('hs_gate')==='1'){G.frozen=1;cover('⏳ بكمّل عملية استرجاع سابقة…');G.ready=(async()=>{try{await hold();letgo();await settle();reload()}catch(e){stuck(e)}return new Promise(()=>{})})()}
else{/* مكان محجوز من بدري، عشان نقدر نقفل البوابة حتى لو المساحة مليانة */if(get('hs_gate')===null)try{set('hs_gate','0')}catch(e){}G.ready=Promise.resolve();hold()}
})();
