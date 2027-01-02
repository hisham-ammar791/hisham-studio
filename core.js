/* core.js — القلب المشترك للاستوديوهات الجديدة (صغير وآمن: ما بيلمسش الاستوديو القديم) */
(function(){
const CORE=window.CORE={},G=window.HSG;Object.defineProperty(CORE,'_frozen',{get:()=>G.frozen,set:v=>{G.frozen=v}});/* بيخلص لما أي استرجاع مقطوع يتعالج */CORE.storageReady=G.ready;CORE.VER='html-pro228';
CORE.FIGHTRULE='لو فيه معركة أو خناقة أو مطاردة: كل لقطة فيها من 2 لـ4 ثواني، فعل واحد، شخصين متحركين بالكتير، والقطع قبل التلامس.';
const $=CORE.$=id=>document.getElementById(id);
CORE.esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
CORE.toast=function(m,ms){let t=$('coreToast');if(!t){t=document.createElement('div');t.id='coreToast';t.style.cssText='pointer-events:none;position:fixed;left:50%;bottom:70px;transform:translateX(-50%);background:#0f172a;border:1px solid #38bdf8;color:#fff;padding:9px 14px;border-radius:12px;z-index:99;font-size:14px;max-width:90vw;text-align:center';document.body.appendChild(t)}
 t.textContent=m;t.style.display='block';clearTimeout(t._t);t._t=setTimeout(()=>t.style.display='none',ms||2200)};

/* سجل أخطاء خفيف: بيحتفظ بآخر 50 خطأ في الذاكرة (CORE.errs) وبيطبعها في الكونسول، من غير أي واجهة */
CORE.errs=[];CORE.log=function(ctx,e){try{const m=String(e&&e.message||e||'');CORE.errs.push({t:Date.now(),ctx:ctx,m:m});if(CORE.errs.length>50)CORE.errs.shift();console.warn('[hs]',ctx,m)}catch(x){}};
/* ---------- مخزن كبير (IndexedDB) احتياطي للمشروع والمكتبة والصور ---------- */
CORE.idb=(function(){let dbp=null;const db=()=>dbp||(dbp=new Promise((r,j)=>{try{const q=indexedDB.open('hs_db',1);q.onupgradeneeded=()=>{q.result.createObjectStore('kv')};q.onsuccess=()=>{q.result.onclose=()=>{dbp=null};r(q.result)};q.onerror=()=>j(q.error)}catch(e){j(e)}}).catch(e=>{dbp=null;throw e}));
 const tx=(m,f)=>db().then(d=>new Promise((r,j)=>{const t=d.transaction('kv',m),s=t.objectStore('kv'),q=f(s);t.oncomplete=()=>r(q&&q.result);/* المساحة بتخلص وقت التأكيد كمان، وده abort مش error */t.onerror=t.onabort=()=>j(t.error||new Error('abort'))}));
 return {get:k=>tx('readonly',s=>s.get(k)).catch(e=>{CORE.log('idb.get '+k,e);return undefined}),set:(k,v)=>tx('readwrite',s=>s.put(v,k)).then(()=>true,e=>{CORE.log('idb.set '+k,e);return false}),/* كذا كتابة في معاملة واحدة: يا كلها يا ولا واحدة. قيمة undefined = امسح *//* لو اتبعت g: بيكتب بس لو g لسه بنفس الوقت ts، ولو حد سبقه بيرجّع 'moved' */setAll:(L,g,ts)=>{let mv=false;const go=s=>{try{for(const [k,v] of L)v===undefined?s.delete(k):s.put(v,k)}catch(e){s.transaction.abort();throw e}};return tx('readwrite',s=>{if(!g)return void go(s);const q=s.get(g);q.onsuccess=()=>{if((q.result?q.result.ts:undefined)!==ts){mv=true;return}try{go(s)}catch(e){CORE.log('idb.setAll',e)}}}).then(()=>mv?'moved':true,e=>{CORE.log('idb.setAll '+L[0][0],e);return false})},/* اكتب k بس لو g لسه بنفس الوقت ts */setIf:(k,v,g,ts)=>tx('readwrite',s=>{const q=s.get(g);q.onsuccess=()=>{if(q.result&&q.result.ts===ts)try{s.put(v,k)}catch(e){CORE.log('idb.setIf '+k,e)}}}).then(()=>true,e=>{CORE.log('idb.setIf '+k,e);return false}),del:k=>tx('readwrite',s=>s.delete(k)).catch(e=>{CORE.log('idb.del '+k,e)}),keys:()=>tx('readonly',s=>s.getAllKeys()).catch(e=>{CORE.log('idb.keys',e);return []})}})();
/* وانت بتكتب: الحفظ بيستنى وقفة صغيرة بدل ما يعيد كتابة العمل كله بصوره مع كل حرف. أي ضغطة أو خروج بيحفظ فورًا */
CORE.typed=(function(){const Q=new Map(),run=k=>{const q=Q.get(k);if(!q)return;Q.delete(k);clearTimeout(q.t);q.f()},all=()=>{for(const k of [...Q.keys()])run(k)};
 window.addEventListener('click',all,true);window.addEventListener('hs-quiet',all);const bye=()=>{all();CORE.journal()};window.addEventListener('pagehide',bye);window.addEventListener('beforeunload',bye);document.addEventListener('visibilitychange',()=>{if(document.hidden)bye()});
 const f=(k,fn)=>{const ev=window.event,o=Q.get(k);if(!ev||ev.type!=='input'){if(o){clearTimeout(o.t);Q.delete(k)}fn();return}
  if(o)clearTimeout(o.t);const s=o?o.s:Date.now();Q.set(k,{f:fn,s,t:setTimeout(run,Math.max(0,Math.min(600,s+3000-Date.now())),k)})};
 f.flush=all;f.wait=()=>Q.size;return f})();
/* هل العمل لسه زي الفاضي؟ بيقف عند أول فرق بدل ما ينسخ الصور كلها */
CORE.sameAs=(a,b)=>{for(const k of new Set([...Object.keys(a),...Object.keys(b)])){if(k==='step'||k==='_v')continue;const x=a[k],y=b[k];if(x===y)continue;if(x==null||y==null||typeof x!=='object'||typeof y!=='object')return false;if(Array.isArray(x)&&Array.isArray(y)&&x.length!==y.length)return false;if(JSON.stringify(x)!==JSON.stringify(y))return false}return true};
CORE.lsTs=k=>+(localStorage.getItem('hs_ts~'+k)||0);
/* الخروج ممكن يقطع كتابة العمل الكبير قبل ما تكمل: نسيب نسخة صغيرة من الكلام (الصور برمز) تتقري في الفتحة الجاية */
CORE.jrDone=(k,ts)=>{try{const n='hs_jr~'+k,j=JSON.parse(localStorage.getItem(n)||'null');if(j&&j.ts<=ts)localStorage.removeItem(n)}catch(e){}};
CORE.fly=new Map();CORE.journal=()=>{for(const [k,y] of CORE.fly){const j=JSON.stringify({ts:y.ts,t:CORE.histPack.pack(y.raw,{})});try{localStorage.setItem('hs_jr~'+k,j)}catch(e){/* مفيش مكان: نفضّي النسخة القديمة بس لو المخزن الكبير مأكد إن عنده زيها أو أحدث، ولو ما نفعش نرجّعها */
 const o=CORE.bigOk.has(k)&&CORE.bigOk.get(k)>=CORE.lsTs(k)?localStorage.getItem(k):null;if(o!=null)try{localStorage.removeItem(k);localStorage.setItem('hs_jr~'+k,j);continue}catch(x){try{localStorage.removeItem('hs_jr~'+k);localStorage.setItem(k,o)}catch(z){}}CORE.log('journal '+k,e)}}};
/* بيكتب في localStorage، ونسخة دايمًا في المخزن الكبير؛ لو localStorage اتملا بيكمل على الكبير بس */
/* رقم إصدار اللي مكتوب في k دلوقتي. صالح بس لو ختمه هو ختم المحتوى نفسه */
CORE.ovSet=(k,ts,P)=>{try{if(P)localStorage.setItem('hs_ov~'+k,JSON.stringify({ts,g:localStorage.getItem('hs_restored')||'0',wid:P.wid||'',v:P._v||null,q:P._q}))}catch(e){}};
CORE.ovOf=k=>{try{const o=JSON.parse(localStorage.getItem('hs_ov~'+k)||'null');return o&&o.ts===CORE.lsTs(k)&&o.g===(localStorage.getItem('hs_restored')||'0')?o:null}catch(e){return null}};
CORE.persist=function(k,raw,onFull,P){if(P)P={wid:P.wid,_v:P._v&&JSON.parse(JSON.stringify(P._v)),_q:P._q||CORE.ver.q(P)};if(CORE._frozen||G.stale())return 'frozen';/* وقت بيزيد دايمًا: حفظتين في نفس اللحظة أو ساعة الجهاز رجعت لورا ما يلخبطوش مين الأحدث */const ts=Math.max(Date.now(),CORE.lsTs(k)+1,(CORE.bigOk.get(k)||0)+1,((CORE.fly.get(k)||{}).ts||0)+1),op={ts,raw};const w=CORE.idb.set(k,{ts,raw});
 const fit=raw.length<5300000;/* أكبر من كده مستحيل يدخل المخزن الصغير، فمفيش داعي نجرّب */
 if(fit)try{localStorage.setItem(k,raw);CORE.fly.delete(k);localStorage.setItem('hs_ts~'+k,ts);CORE.ovSet(k,ts,P);CORE.saveBar(k,false);return 'ls'}catch(e){}
 if(fit&&onFull){try{onFull();localStorage.setItem(k,raw);CORE.fly.delete(k);localStorage.setItem('hs_ts~'+k,ts);CORE.ovSet(k,ts,P);CORE.saveBar(k,false);return 'ls'}catch(e){}}
 /* النسخة القديمة بتفضل مكانها لحد ما المخزن الكبير يأكد الكتابة. ختم الوقت القديم بيفضل كمان، فالأحدث هو اللي بيتقري */
 CORE.fly.set(k,op);
 w.then(ok=>{const mine=CORE.fly.get(k)===op;if(ok){CORE.bigOk.set(k,Math.max(ts,CORE.bigOk.get(k)||0));if(mine){CORE.fly.delete(k);try{localStorage.removeItem(k);localStorage.setItem('hs_ts~'+k,ts);CORE.ovSet(k,ts,P)}catch(e){CORE.log('persist ts '+k,e)}}CORE.jrDone(k,ts)}
  if(!mine)return;CORE.saveBar(k,!ok);if(ok&&!CORE._bigNote){CORE._bigNote=1;CORE.toast('📦 الشغل كبير: اتحفظ في المخزن الكبير على الموبايل ✓',4000)}});return 'idb'};
/* تنبيه ثابت لحد ما الحفظ ينجح، مش رسالة بتختفي */
/* آخر نسخة المخزن الكبير أكدها لكل عمل (وقتها) */CORE.bigOk=new Map();G.dirty=()=>CORE.fly.size>0;const SBAD=new Set();CORE.saveBar=function(k,bad){if(bad)SBAD.add(k);else if(!SBAD.delete(k))return;let b=document.getElementById('hsSaveBad');if(!SBAD.size){if(b)b.remove();return}if(b||!document.body)return;
 b=document.createElement('div');b.id='hsSaveBad';b.setAttribute('role','alert');b.style.cssText='position:fixed;top:0;left:0;right:0;z-index:99999;background:#b91c1c;color:#fff;padding:10px;font-weight:700;font-size:14px;text-align:center;font-family:inherit';b.innerHTML='<div>⚠️ آخر تعديل ما اتحفظش: مساحة الجهاز مليانة. آخر نسخة محفوظة لسه موجودة. خد نسخة ملف قبل ما تقفل الصفحة.</div><button type="button" class="b" data-sv="f">⬇️ نسخة ملف</button><button type="button" class="b" data-sv="r">🔁 جرّب الحفظ</button>';
 b.onclick=async e=>{const a=e.target.dataset&&e.target.dataset.sv;if(a==='r')for(const q of [...SBAD]){const y=CORE.fly.get(q);if(y)CORE.persist(q,y.raw);else CORE.saveBar(q,false)}else if(a==='f'){try{const d=await CORE.backupCollect(1);CORE.backupDown(d)}catch(x){CORE.toast('⚠️ النسخة ما اتعملتش: '+x.message,6000)}}};document.body.appendChild(b)};
/* لو النسخة في المخزن الكبير أحدث من localStorage بيرجعها */
CORE.restoreBig=async function(k){let j=null;try{j=JSON.parse(localStorage.getItem('hs_jr~'+k)||'null')}catch(e){}/* قبل قراءة المخزن الكبير، عشان الاتنين ما يعدوش بعض */
 let r=await CORE.idb.get(k);if(r&&!r.raw)r=null;const rt=r?+r.ts||0:0;if(r)CORE.bigOk.set(k,Math.max(rt,CORE.bigOk.get(k)||0));
 const ls=localStorage.getItem(k);
 /* النسخة الصغيرة بتتمسح بس بعد ما المخزن الكبير يبقى زيها أو أحدث */
 if(r&&j&&!(j.ts>rt))CORE.jrDone(k,rt);
 /* نسخة الطوارئ بترجع لوحدها، حتى لو مفيش نسخة قبلها. صورها بتتجمع من النسختين الموجودين، واللي ما لحقتش تتحفظ بنقول عليها */
 if(j&&typeof j.t==='string'&&j.ts>rt&&(ls==null||j.ts>CORE.lsTs(k))){const im={};if(ls)CORE.histPack.pack(ls,im);if(r)CORE.histPack.pack(r.raw,im);const miss=new Set([...j.t.matchAll(/"~img:([a-z0-9]+)"/g)].map(m=>m[1]).filter(x=>!im[x])).size;
  let raw=null;try{raw=CORE.histPack.open(j.t,im);JSON.parse(raw)}catch(e){CORE.log('journal open '+k,e);raw=null}
  if(raw){CORE.idb.set(k,{ts:j.ts,raw}).then(ok=>{if(ok){CORE.bigOk.set(k,Math.max(j.ts,CORE.bigOk.get(k)||0));CORE.jrDone(k,j.ts)}});if(miss){CORE.partial=(CORE.partial||0)+miss;CORE.toast('⚠️ رجّعت آخر كلام كتبته قبل ما الصفحة تتقفل، بس '+miss+' صورة ما لحقتش تتحفظ. ضيفها تاني',15000)}return raw}}
 if(!r||ls!=null&&rt<=CORE.lsTs(k))return null;return r.raw};

/* ---------- نسخ ومشاركة ---------- */
CORE.copy=async function(txt,msg){let ok=false;try{await navigator.clipboard.writeText(txt);ok=true}catch(e){}
 if(!ok){try{const a=document.createElement('textarea');a.value=txt;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();ok=document.execCommand('copy');a.remove()}catch(e){}}
 if(ok)CORE.toast(msg||'تم النسخ ✓');else CORE.showText(txt);return ok};
CORE.showText=function(t){let o=$('coreTxt');if(!o){o=document.createElement('div');o.id='coreTxt';o.style.cssText='position:fixed;inset:0;z-index:100;background:#000d;display:flex;flex-direction:column;padding:14px;gap:8px';
 o.innerHTML='<div style="color:#fff">النسخ التلقائي اتمنع. اضغط مطوّلًا على النص واختار «تحديد الكل» ثم «نسخ»</div><textarea id="coreTxtA" style="flex:1;direction:ltr;font-size:13px"></textarea><button class="b g" onclick="this.parentNode.style.display=\'none\'">تم</button>';document.body.appendChild(o)}
 o.style.display='flex';$('coreTxtA').value=t;$('coreTxtA').focus();$('coreTxtA').select()};
/* 💬 مشروع ChatGPT: الرابط على الجهاز بس (خارج النسخ الاحتياطية). من غير رابط، السلوك زي ما هو */
CORE.GPTK='hs_gptproj';
CORE.gptValid=u=>{u=String(u||'').trim();return /^https:\/\/(chatgpt\.com|chat\.openai\.com)\/\S+$/i.test(u)?u:''};
CORE.gptProj=u=>{u=CORE.gptValid(u);try{return /^\/g\/g-p-[A-Za-z0-9]+(-[^\/]*)?(\/project)?\/?$/.test(new URL(u).pathname)?u:''}catch(e){return''}};
CORE.gptUrl=()=>{try{return CORE.gptProj(localStorage.getItem(CORE.GPTK))}catch(e){return''}};
CORE.gptGo=u=>{try{const w=window.open(u,'_blank');if(w){try{w.opener=null}catch(e){}return true}}catch(e){}return false};
/* 🎓 أعمال معلّم الاستوديو: لكل عمل معرف واسم ورابط محادثته. بتدخل في النسخ الاحتياطية */
CORE.GPTW='hs_gptworks';
CORE.gptNorm=n=>String(n||'').replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,' ').trim().toLowerCase();
CORE.gptWorks=()=>{try{const a=JSON.parse(localStorage.getItem(CORE.GPTW)||'[]');return Array.isArray(a)?a.filter(w=>w&&w.id&&w.name):[]}catch(e){return[]}};
CORE.gptFind=n=>CORE.gptWorks().find(w=>CORE.gptNorm(w.name)===CORE.gptNorm(n));
CORE.gptCid=u=>{try{const m=new URL(CORE.gptValid(u)).pathname.match(/^(?:\/g\/[^\/]+)?\/c\/([A-Za-z0-9-]+)\/?$/);return m?m[1]:''}catch(e){return''}};
CORE.gptChat=u=>CORE.gptCid(u)?CORE.gptValid(u):'';
/* معرف المشروع جوه الرابط: g-p-xxxx (من غير الاسم اللي بعده) */
CORE.gptPid=u=>{const m=String(u||'').match(/^https:\/\/[^\/?#]+\/g\/(g-p-[A-Za-z0-9]+)/i);return m?m[1].toLowerCase():''};
CORE.gptOld=(u,proj)=>{const a=proj||CORE.gptPid(u),b=CORE.gptPid(CORE.gptUrl());return !!(a&&b&&a!==b)};
/* سجل سليم = قايمة، ولكل عمل معرف واسم غير مكررين، ورابط محادثة أو فاضي. غير كده null */
CORE.gptList=raw=>{try{const a=JSON.parse(raw),I=new Set(),N=new Set();if(!Array.isArray(a))return null;
 for(const w of a){if(!w||typeof w.id!=='string'||!w.id||typeof w.name!=='string'||!CORE.gptNorm(w.name)||typeof w.url!=='string'||w.url&&!CORE.gptChat(w.url)||I.has(w.id)||N.has(CORE.gptNorm(w.name)))return null;I.add(w.id);N.add(CORE.gptNorm(w.name))}return a}catch(e){return null}};
/* الاسترجاع بيضيف على الموجود: أعمال الجهاز وروابطها ما تتمسحش، والمختلف بيتقال باسمه */
CORE.gptMerge=raw=>{const L=CORE.gptWorks(),kept=[];for(const w of CORE.gptList(raw)||[]){const x=L.find(y=>CORE.gptNorm(y.name)===CORE.gptNorm(w.name));
 if(!x){let id=w.id,n=1;while(L.some(y=>y.id===id))id=w.id+'-r'+n++;L.push(Object.assign({},w,{id}))}else if(!x.url){x.url=w.url;x.proj=w.proj}else if(w.url&&w.url!==x.url)kept.push(x.name)}return{v:JSON.stringify(L),kept}};
/* null = ما اتحفظش */
CORE.gptSaveWork=(name,url)=>{const L=CORE.gptWorks(),k=CORE.gptNorm(name);let w=L.find(x=>CORE.gptNorm(x.name)===k);
 if(!w){w={id:'gw'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),name:String(name).replace(/\s+/g,' ').trim(),url:''};L.push(w)}
 if(url){w.url=url;w.proj=CORE.gptPid(CORE.gptUrl())}try{const old=localStorage.getItem(CORE.GPTW);if(old&&!CORE.gptList(old))localStorage.setItem(CORE.GPTW+'_bad',old);localStorage.setItem(CORE.GPTW,JSON.stringify(L))}catch(e){return null}return w};
CORE.gptSheet=function(txt,files,other,mark){mark=mark||(()=>{});const main=CORE.gptUrl();let o=$('gptSheet');if(o)o.remove();o=document.createElement('div');o.id='gptSheet';o.style.cssText='position:fixed;inset:0;z-index:99;background:#000b;display:flex;align-items:flex-end';
 const b='display:block;width:100%;box-sizing:border-box;margin-top:8px;padding:12px;border-radius:12px;border:1px solid #38bdf8;background:#0c4a6e;color:#fff;font-weight:700;font-family:inherit;font-size:15px;text-align:center;text-decoration:none',i='display:block;width:100%;box-sizing:border-box;margin-top:8px;padding:11px;border-radius:10px;border:1px solid #334155;background:#0b1220;color:#fff;font-size:15px',n=files.length,kinds=Object.entries(files.reduce((m,f)=>{const k=/^image/.test(f.type)?'صور':/^video/.test(f.type)?'فيديو':/^audio/.test(f.type)?'صوت':'ملفات';m[k]=(m[k]||0)+1;return m},{})).map(x=>x[1]+' '+x[0]).join('، ');
 o.innerHTML=`<div style="background:#0f172a;border:1px solid #10b981;border-radius:16px 16px 0 0;width:100%;max-height:90vh;overflow:auto;padding:14px;color:#fff"><b>🎓 معلّم الاستوديو</b>
 <input data-w list="gptList" autocomplete="off" placeholder="اسم العمل" aria-label="اسم العمل" style="${i}"><datalist id="gptList"></datalist>
 <div data-st style="font-size:13px;color:#94a3b8;margin-top:6px"></div>
 <input data-u type="url" dir="ltr" placeholder="رابط محادثة العمل (بعد ما تنشئها)" aria-label="رابط محادثة العمل" style="${i};display:none">
 <button data-g="keep" style="${b};display:none">🔗 احفظ رابط المحادثة</button><button data-g="edit" style="${b};display:none">✏️ غيّر رابط المحادثة</button>
 ${n?`<div style="font-size:13px;color:#fcd34d;margin-top:8px">📎 ${n} مرفق (${kinds}). مش بيترفعوا لوحدهم: احفظهم، وبعدين ارفعهم في المحادثة بالترتيب.</div>`:''}
 ${n?`<button data-g="save" style="${b}">💾 ① احفظ ${n} مرفق</button>`:''}<button data-g="send" style="${b};border:0;background:#10b981;color:#04130d">${n?'② ':''}📤 إرسال إلى معلّم الاستوديو</button><a data-g="link" target="_blank" rel="noopener" style="${b};display:none">افتح المحادثة</a>${txt?`<button data-g="copy" style="${b}">📋 انسخ الأمر تاني</button>`:''}<button data-g="other" style="${b}">📤 تطبيق تاني</button><button data-g="x" style="${b};border-color:#334155;background:#1e293b">إغلاق</button></div>`;
 const q=s=>o.querySelector(s),W=q('[data-w]'),U=q('[data-u]'),E=q('[data-g="edit"]'),S=q('[data-st]'),A=q('a');
 const K=q('[data-g="keep"]');let busy=0;
 CORE.gptWorks().forEach(w=>{const p=document.createElement('option');p.value=w.name;q('datalist').appendChild(p)});
 const show=()=>{const name=W.value.trim(),w=name&&CORE.gptFind(name);A.style.display='none';U.value='';
  const old=!!(w&&w.url&&CORE.gptOld(w.url,w.proj)),live=!!(w&&w.url)&&!old;U.style.display=K.style.display=name&&!live?'block':'none';E.style.display=live?'block':'none';
  S.textContent=!name?'اكتب اسم العمل':w?(old?'⚠️ محادثة «'+w.name+'» من مشروع تاني: هيتفتح المشروع الحالي، والصق رابط محادثته الجديدة':w.url?'✅ «'+w.name+'»: هتتفتح محادثته':'«'+w.name+'» من غير محادثة: هيتفتح المشروع')+(w.name!==name?' (نفس العمل المحفوظ)':''):'🆕 عمل جديد: هيتفتح المشروع، اعمل فيه محادثة والصق رابطها هنا'};
 W.oninput=show;show();
 const keep=()=>{const name=W.value.trim();if(!name){CORE.toast('اكتب اسم العمل الأول');W.focus();return null}
  const raw=U.value.trim(),u=raw&&CORE.gptChat(raw);if(raw&&!u){CORE.toast('⚠️ ده مش رابط محادثة. لازم يكون فيه /c/',5000);return null}
  if(u){if(CORE.gptOld(u)){CORE.toast('⚠️ المحادثة دي من مشروع تاني غير المسجل في الإعدادات',5000);return null}
   const d=CORE.gptWorks().find(x=>x.url&&CORE.gptCid(x.url)===CORE.gptCid(u)&&CORE.gptNorm(x.name)!==CORE.gptNorm(name));
   if(d&&!confirm('⚠️ المحادثة دي مربوطة بالفعل بـ «'+d.name+'».\nتربطها بـ «'+name+'» كمان؟'))return null;
   if(CORE.gptPid(main)&&!CORE.gptPid(u)&&!confirm('⚠️ الرابط ده مش باين إنه جوه مشروع معلّم الاستوديو.\nتحفظه برضه؟'))return null}
  const w=CORE.gptSaveWork(name,u);if(w)return w;
  return confirm('⚠️ العمل ما اتحفظش (مساحة الموبايل مليانة غالبًا).\nتكمّل المرة دي من غير حفظ؟')?Object.assign({},CORE.gptFind(name),{name,unsaved:1},u?{url:u,proj:CORE.gptPid(main)}:{url:(CORE.gptFind(name)||{}).url||''}):null};
 o.onclick=async e=>{const t=e.target.closest('[data-g]');if(!t){if(e.target===o)o.remove();return}const k=t.dataset.g;
  if(k==='link')return;
  if(k==='x')return o.remove();
  if(k==='other'){o.remove();return other()}
  if(k==='copy'){if(await CORE.copy(txt,'اتنسخ الأمر ✓'))mark(W.value.trim());return}
  if(k==='edit'){U.value=CORE.gptFind(W.value).url;U.style.display=K.style.display='block';E.style.display='none';U.focus();return}
  if(k==='keep'){if(!U.value.trim())return CORE.toast('الصق رابط المحادثة الأول');const w=keep();if(w&&!w.unsaved){CORE.toast('✓ رابط المحادثة اتحفظ');show()}return}
  if(busy)return;busy=1;t.disabled=true;try{
  if(k==='save'){let c=0;for(const f of files){const h=URL.createObjectURL(f),a=document.createElement('a');a.href=h;a.download=String(++c).padStart(2,'0')+'-'+f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(h),60000);await new Promise(r=>setTimeout(r,450))}CORE.toast('اتحفظ '+c+' مرفق في التنزيلات ✓',4000);return}
  const w=keep();if(!w)return;const live=w.url&&!CORE.gptOld(w.url,w.proj),u=live?w.url:main;A.href=u;A.textContent=live?'افتح محادثة «'+w.name+'»':'افتح المشروع';
  const ok=txt?await CORE.copy(txt,'اتنسخ الأمر ✓'):true;if(ok)mark(w.name);
  if(ok&&CORE.gptGo(u)){if(live&&!n)o.remove();else{show();A.href=u;A.style.display='block'}return}
  A.style.display='block'}finally{busy=0;t.disabled=false}};
 document.body.appendChild(o);W.focus()};
/* البوابة: كل أمر رايح لـ ChatGPT بيعدّي من هنا. من غير رابط مشروع السلوك القديم.
   sendAny و sendAnyFiles للي رايح لتطبيق تاني (فيديو، Claude، Grok…) */
CORE.sendMark=()=>()=>{};
CORE.toGPT=async function(txt,files,other){files=(files||[]).filter(Boolean);
 const mark=CORE.sendMark(txt);other=other||(()=>files.length?CORE.sendAnyFiles(txt,files):CORE.sendAny(txt,mark));
 if(!CORE.gptUrl())return other();CORE.gptSheet(txt,files,other,mark)};
CORE.send=txt=>CORE.toGPT(txt);
/* مشاركة: الأمر الطويل بيتنسخ الأول وتفتح قايمة المشاركة بنص قصير (زي الاستوديو القديم) */
CORE.sendAny=async function(txt,copied){const ok=await CORE.copy(txt,'اتنسخ الأمر ✓ الصقه في التطبيق');if(ok&&copied)copied();
 /* لو قايمة التطبيقات ما فتحتش (رفض أو قفلت لوحدها في لحظتها) نطلّع زرار تاني بدل السكوت */
 if(!navigator.share)return;let t0=Date.now();
 try{const d=txt.length<=15000?{text:txt}:{text:'الصق الأمر هنا (اتنسخ)'},w=navigator.share(d),q=document.getElementById('copyOpt');if(q)t0=0;await w}catch(e){if(CORE.shareDead(e,t0))CORE.shareRetry(txt,[])}};
CORE.shareDead=(e,t0)=>!e||e.name!=='AbortError'||(t0>0&&Date.now()-t0<250);
/* 🎨 ألوان الهوية للديكور واليافطات بس، مش للبس الناس */
CORE.IDRULE='قاعدة ألوان الهوية (صارمة): ألوان البراند للديكور واليافطات وعناصر التصميم فقط. ممنوع تدخل في لبس أي شخص (ملابس، طرحة، بالطو، سكراب، إكسسوار). اللبس طبيعي بألوانه في المرجع أو الوصف. Brand colors apply ONLY to decor, signage and graphic elements, NEVER to anyone\'s clothing.';
/* 📐 المقاس ثابت: الأداة ما تاخدش شكل الصور المرفقة */
/* 🧑 الكاركتر شيت (وش كبير + جسم من قدام وضهر) هو المرجع: شخص واحد يترسم مرة واحدة */
CORE.SHEETNOTE='CHARACTER SHEET RULE (strict): an attached character reference may be a sheet that shows ONE person three times (one very large face, plus the full body from the front and from the back). It is a single person: draw them only ONCE. Take the facial features from the large face, and the clothes and body from the full-body views (use the back view when the character is seen from behind). Never copy the sheet layout, its grey background or the repeated figures.';
CORE.hasSheet=()=>{try{return((CORE.lib&&CORE.lib.chars)||[]).some(x=>x.sheet&&x.img)}catch(e){return false}};
CORE.FRAME=(a,bare)=>{a=String(a||'9:16').match(/\d+:\d+/);a=a?a[0]:'9:16';const M={'9:16':'VERTICAL portrait, 1080x1920, much taller than wide','16:9':'HORIZONTAL landscape, 1920x1080, much wider than tall','1:1':'SQUARE, 1080x1080','4:5':'VERTICAL portrait, 1080x1350, taller than wide'};
 return 'FRAME FORMAT (strict): aspect ratio '+a+(M[a]?', '+M[a]:'')+'. Every image and video must use exactly this shape, never another one, even if the attached reference images have a different shape: extend the scene to fill the frame, do not stretch, rotate or add borders. المقاس '+a+' ثابت ولا يتغير.'+(!bare&&CORE.hasSheet()?'\n'+CORE.SHEETNOTE:'')};
/* 📐 مقاس صور المكتبة على حسب اختيار هشام (فاضي = تلقائي حسب النوع) */
CORE.libAR=def=>{let v='';try{v=localStorage.getItem('hs_libAspect')||''}catch(e){}return v||def};
CORE.libARsel=()=>'<label class="l">📐 مقاس صور المكتبة</label><select data-libar>'+[['','تلقائي حسب النوع'],['9:16','9:16 طولي'],['16:9','16:9 عرضي'],['1:1','1:1 مربع'],['4:5','4:5 بوست']].map(a=>'<option value="'+a[0]+'"'+(a[0]===CORE.libAR('')?' selected':'')+'>'+a[1]+'</option>').join('')+'</select>';
document.addEventListener('change',e=>{const t=e.target;if(t&&t.matches&&t.matches('select[data-libar]')){try{localStorage.setItem('hs_libAspect',t.value)}catch(x){}}},true);
CORE.shareImage=async function(dataUrl,name){try{const r=await fetch(dataUrl),b=await r.blob(),f=new File([b],name||'frame.jpg',{type:b.type||'image/jpeg'});
 if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return true}}catch(e){if(e&&e.name==='AbortError')return true}
 CORE.toast('المشاركة مش مدعومة هنا. اضغط مطوّلًا على الصورة واحفظها');return false};

/* ---------- قراءة شخصيات وأماكن الاستوديو القديم (قراءة فقط) ---------- */
CORE.oldStudio=async function(){let a=null,b=null;try{a=JSON.parse(localStorage.getItem('studio5s_v2')||'null')}catch(e){}
 try{b=await new Promise(r=>{const q=indexedDB.open('ez_state',1);q.onupgradeneeded=()=>q.result.createObjectStore('s');q.onsuccess=()=>{try{const g=q.result.transaction('s').objectStore('s').get('cur');g.onsuccess=()=>r(g.result);g.onerror=()=>r(null)}catch(e){r(null)}};q.onerror=()=>r(null)});b=b&&JSON.parse(b)}catch(e){b=null}
 const S=(b&&(!a||(b._ts||0)>(a._ts||0)))?b:a;return {chars:(S&&S.chars||[]).filter(c=>c&&c.name),places:(S&&S.places)||[],props:(S&&S.props)||[]}};

/* ---------- تخزين مشروع الاستوديو + سجل نسخ ---------- */
/* نطلب من المتصفح ما يمسحش بيانات الاستوديو لما مساحة الموبايل تقل */
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persisted().then(y=>y||navigator.storage.persist()).catch(()=>{})}catch(e){}

/* ---------- سجل النسخ: الكلام لكل نسخة، والصورة الواحدة محفوظة مرة واحدة مهما اتكررت ---------- */
CORE.HISTN=20;
/* رقم العمل من نص نسخة محفوظة، من غير ما نفكّها كلها */CORE.widIn=t=>(/"wid":"([A-Za-z0-9_-]+)"/.exec(t)||[])[1]||'';
/* بصمة المحتوى الفعلي: من غير حالة العرض ولا الخانات الفاضية. بتتسجل بعد رفع ناجح أو فتح موثوق من Drive بس، وبتتقارن بالمحتوى كل مرة */
CORE.workSig=(P,name,quick)=>{const V={_v:1,step:1,focus:1,view:1,sendMode:1,grid:1,sendIdx:1,wid:1,wname:1},no=v=>v==null||v===''||v===false||typeof v==='object'&&!(v instanceof Date)&&!Object.keys(v).length,cl=v=>{if(quick&&typeof v==='string'&&v.length>4000&&v.startsWith('data:'))return CORE.ver.im(v);if(!v||typeof v!=='object')return v;if(Array.isArray(v))return v.map(x=>{const y=cl(x);return y===undefined?null:y});const o={};for(const k of Object.keys(v).sort()){if(k==='sid'||k==='rid'||k==='ra'||k==='rb'||k==='km'||(k==='ap'||k==='tp')&&v[k]&&v[k].l)continue;/* بصمات اتعملت من مجرد الفتح مش تعديل */const y=cl(v[k]);if(!no(y))o[k]=y}return o};
 const o={};for(const k in P)if(!V[k])o[k]=P[k];const t=JSON.stringify(cl(o));let a=0x811c9dc5,b=0x1b873593;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=Math.imul(a^c,0x01000193);b=Math.imul(b^c,0x5bd1e995)^(b>>>13)}return (a>>>0).toString(36)+(b>>>0).toString(36)+t.length.toString(36)+'|'+String(name===undefined?P.wname||'':name).trim()};
CORE.sigs=()=>{try{return JSON.parse(localStorage.getItem('hs_dsig')||'{}')||{}}catch(e){return{}}};
CORE.sigSet=(wid,sig)=>{if(!wid||!sig)return;const m=CORE.sigs();delete m[wid];m[wid]=sig;const k=Object.keys(m);k.slice(0,Math.max(0,k.length-300)).forEach(x=>delete m[x]);try{localStorage.setItem('hs_dsig',JSON.stringify(m))}catch(e){}};
/* قايمة سماح: اللي مش مكتوب هنا ما بيتنقلش (السيناريو واللقطات والخطة وآخر كادر والاعتمادات والردود والرقم) */
CORE.KEEP=['out','quick','form','series','bible','eps','genre','lang','satire','voice','customVoice','visual','customVisual','aspect','sec','parts','charIds','singer','singerId','place','host','els','clip','model','realTiming',
 'kind','adType','useInspo','bName','bCat','bAudience','bOffer','bIdentity','brands','brandSel','health','platform',
 'pName','niche','nicheCustom','brandHint','brandOut','audience','offer','identity','iCount','iGoal','hook','emo','goal','fSec','cKind','cMode','compCol','useLogo','useRefs','cN','cAspect','cText','cIdent','rStyle','rSec','rVoice','pTime','country','pDays','pPerWeek','pMix','occOff',
 'tcolor','agentExport','logo','quality','tpl','font','subFont','subStyle','pace','grade','subs'];CORE.XKEEP=['cast','lock','music'];
/* فيه شغل حقيقي؟ أي محتوى مش إعدادات ولا خانات الصفحة بتملاها لوحدها */
/* ---------- رقم إصدار المحتوى ----------
   P._v = {h:[تبويب, رقم] آخر تعديل، m:{تبويب: آخر رقم منه جوه النسخة دي}}. بيزيد لما المحتوى نفسه يتغيّر، مش مع التنقل.
   نسخة «شايلة» تعديل التانية = أحدث منها. كل واحدة فيها تعديل مش عند التانية = تعارض، وما ينفعش واحدة تمسح التانية */
CORE.ver=(function(){const TAB='t'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);let n=0;
 /* بصمة النص كله حرف حرف. الصور بصمتها الكاملة بتتحسب مرة وتتحفظ في الذاكرة */const im=v=>CORE.histPack.id(v),q=P=>CORE.workSig(P,undefined,1),
  hd=P=>P&&P._v&&P._v.h||null,has=(P,h)=>!h||!!(P&&P._v&&P._v.m&&P._v.m[h[0]]>=h[1]);
 const trim=m=>{const k=Object.keys(m);k.slice(0,Math.max(0,k.length-40)).forEach(x=>delete m[x]);return m};
 return {im,q,hd,/* a بالنسبة لـb: same | newer | older | clash */cmp(a,b){const x=has(a,hd(b)),y=has(b,hd(a));if(x!==y)return x?'newer':'older';/* نفس رقم الإصدار ومحتوى مختلف = تعارض، مش نفس النسخة */const k=o=>o._q||q(o);return k(a)===k(b)?'same':'clash'},
  bump(P){const v=P._v&&P._v.m?P._v:{m:{}},m=Object.assign({},v.m);delete m[TAB];m[TAB]=++n;P._v={h:[TAB,n],m:trim(m)}},
  /* قرار بإيده (استرجاع، فتح من Drive، «افتح دي»): النسخة دي بقت بعد كل اللي معروف */
  over(P,L){L=L.filter(x=>x&&hd(x)&&!has(P,hd(x)));if(!L.length)return;const m={};[...L,P].forEach(x=>{const y=x._v&&x._v.m||{};for(const k in y)m[k]=Math.max(m[k]||0,y[k])});P._v={h:P._v&&P._v.h||null,m};this.bump(P)}}})();
CORE.hasWork=(function(){const N=new Set([...CORE.KEEP,...CORE.XKEEP,'step','focus','view','sendMode','sendIdx','grid','wid','sb','gates','start','_v']);return (P,def)=>!!P&&(!!String(P.bName||'').trim()||Object.keys(P).some(k=>{if(N.has(k))return false;const v=P[k];if(typeof v==='string')return !!v.trim()&&v!==(def||{})[k];return !!v&&typeof v==='object'&&Object.keys(v).length>0}))})();
/* روح لمكان في الصفحة حتى لو جوه قايمة مطوية */CORE.reveal=(e,block)=>{if(!e)return;for(let d=e;d;d=d.parentElement)if(d.tagName==='DETAILS')d.open=true;e.scrollIntoView({block:block||'start'})};
/* ---------- محرك الخطوات: مصدر واحد لـ«العمل فين، والخطوة الجاية إيه» (G0–G6) ----------
   بيقرا بيانات العمل نفسه وبس (من غير المكتبة ولا مكان الصفحة)، فكل الصفحات بتطلع بنفس النتيجة.
   الخطوة الجاية = أول شرط واجب ناقص. تقدم لاحق ما بيلغيش شرط قبله. الاعتماد مربوط ببصمة المحتوى: اتغيّر؟ يرجع «محتاج مراجعة». */
CORE.flow=(function(){
 const c=v=>String(v==null?'':v).trim(),A=v=>Array.isArray(v)?v:[],h=s=>{let x=5381;for(let i=0;i<s.length;i++)x=(x*33^s.charCodeAt(i))>>>0;return x.toString(36)+s.length.toString(36)},J=JSON.stringify;
 const V=3,G=[['G0','الفكرة'],['G1','النص'],['G2','الأصول'],['G3','التخطيط'],['G4','الاختبار'],['G5','التنفيذ'],['G6','التسليم']],T={film:['script','السيناريو'],ad:['script','نص الإعلان'],song:['lyrics','الكلمات'],doc:['script','النص']};
 const SF=['dur','lyric','desc','cam','move','light','look','start','act','sec2','end','env','sfx','dmove','dlens','fn','props','restr'];
 const text=(ns,P)=>c(P[T[ns][0]]),gate=(P,k)=>P.gates&&typeof P.gates==='object'&&P.gates[k]||null,has=s=>!!(s&&(s.done||s.okVid)),good=s=>A(s&&s.takes).filter(t=>t&&t.ok);
 const cast=P=>['chars','places','props','frames'].map(k=>A((P.cast||{})[k]).filter(Boolean).map(String).sort()),nCast=P=>cast(P).reduce((a,x)=>a+x.length,0);
 /* رقم اللقطة زي ما بيظهر في الاستوديو (اللقطة المقسومة نصين رقمها واحد) */
 const lbl=(P,i)=>{const S=A(P.shots);let n=0;for(let j=0;j<=i&&j<S.length;j++)if(!(S[j]&&S[j].half==='b'&&S[j-1]&&S[j-1].half==='a'))n++;const s=S[i]||{},a=S[i+1]||{},b=S[i-1]||{};return n+(s.half==='a'&&a.half==='b'?'أ':s.half==='b'&&b.half==='a'?'ب':'')};
 /* ---------- المطلوب في الآخر ----------
    P.out = اختياره الصريح. من غيره: نوع القسم نفسه. المراحل اللي المطلوب مش محتاجها ما بتتطلبش */
 const OUT={video:'فيديو كامل',board:'لقطات وستوري بورد بس',text:'نص بس',audio:'صوت بس',still:'تصميم ثابت',cut:'مونتاج',post:'محتوى سريع'},OUTS={film:['video','board','text'],ad:['video','board','text'],song:['video','audio','text'],doc:['video','audio','board','text']};
 const base=(ns,P)=>ns==='ad'?!P.kind||P.kind==='video'?'video':P.kind==='audio'?'audio':'still':ns==='song'?P.clip==='lyric'?'still':'video':ns==='doc'?/* بودكاست متقسّم لقطات من قبل: فيديو بودكاست */P.form==='podcast'&&!A(P.shots).length?'audio':'video':ns==='montage'?'cut':ns==='content'?'post':'video';
 const out=(ns,P)=>A(OUTS[ns]).includes(P.out)?P.out:base(ns,P),video=(ns,P)=>out(ns,P)==='video';
 const vers=P=>{const v=(P.cast||{}).ver||{};return J(Object.keys(v).filter(k=>v[k]).sort().map(k=>[k,v[k]]))},cKey=P=>h(J(cast(P))+vers(P));
 /* ---------- بصمة مدخلات اللقطة ----------
    s.ap = بصمة وقت اعتماد الناتج («تمت» أو نسخة معتمدة)، s.tp = بصمة وقت آخر محاولة ناجحة: {v المدخلات، c اختيار الشخصيات، r أصول اللقطة نفسها، l عمل من قبل البصمات}
    s.ra = بصمة الشخصيات والأماكن اللي في اللقطة، من المكتبة (بتتكتب من صفحة الاستوديو وبس) */
 const im=v=>{v=String(v||'');return v.length<400?v:CORE.histPack.id(v)};
 const ink=(P,s)=>h(J([SF.map(k=>c(s[k])),J(Object.entries(s.emo||{}).filter(x=>c(x[1])).sort()),c(s.frame),P.visual||'',c(P.customVisual),P.aspect||'',im(s.img),im(s.endImg),s.imgMode==='last'?1:0]));
 const same=(P,s,a)=>!a||a.v===ink(P,s)&&(a.rb===undefined||s.rb===undefined||a.rb===s.rb)&&(a.r!==undefined&&s.ra!==undefined?a.r===s.ra:a.c===cKey(P));
 const ok=(P,s)=>has(s)&&same(P,s,s.ap),passed=(P,s)=>ok(P,s)||good(s).length>0&&same(P,s,s.tp),stale=(P,s)=>!passed(P,s)&&(has(s)||good(s).length>0);
 const mk=(P,s,l)=>{const o={v:ink(P,s),c:cKey(P)};if(s.ra!==undefined)o.r=s.ra;if(s.rb!==undefined)o.rb=s.rb;if(l)o.l=1;else o.t=Date.now();return o};
 /* بتتنده مع كل حفظ: اعتماد جديد ياخد بصمة المدخلات دلوقتي. البصمة القديمة ما بتتجددش من نفسها */
 const stamp=(P,l)=>{let fresh=0;A(P&&P.shots).forEach(s=>{if(!s||typeof s!=='object')return;
  if(!has(s))delete s.ap;else{const a=s.ap,f=c(s.okVid);if(!a||s.done&&!a.d||f&&f!==a.f){s.ap=mk(P,s,l);fresh++}s.ap.d=s.done?1:0;s.ap.f=f}
  const g=good(s),m=Math.max(0,...g.map(t=>+t.t||0));if(!g.length)delete s.tp;else if(!s.tp||m>s.tp.m){s.tp=mk(P,s,l);s.tp.m=m}});
  if(fresh&&!l&&P.gates&&P.gates.G6&&P.g6){P.g6.play=0;P.g6.pack=0}return fresh};
 /* أصول كل لقطة من المكتبة. أصل مش موجود على الجهاز ده؟ ما بنحكمش */
 const refs=(P,ns)=>{const Lb=CORE.lib;if(!Lb||!CORE.shotCast||!P)return false;let n=0;if(ns){const r=castLook(ns,P),q=gate(P,'G5');if(r&&P.ra!==r){P.ra=r;n++}if(q&&r&&!q.ra){q.ra=r;n++}}const C0=P.cast||{},miss=['chars','places','props'].some(k=>A(C0[k]).some(id=>!A(Lb[k]).some(x=>x.id===id)));if(miss)return n>0;
  A(P.shots).forEach(s=>{if(!s||!s.ap&&!s.tp)return;let r;try{const o=CORE.shotCast(P,s),tx=[s.desc,s.act,s.start,s.end,s.props].map(c).join(' ');
   r=h(J([o.chars.map(x=>[x.id,CORE.charLook(pkd(x)),(C0.ver||{})[x.id]||'',im(x.img)]).sort(),o.places.map(x=>[x.id,c(x.desc),c(x._ov),im(x.img)]).sort(),A(C0.props).map(id=>A(Lb.props).find(x=>x.id===id)).filter(x=>c(x.name)&&tx.includes(c(x.name))).map(x=>[x.id,c(x.desc),im(x.img)]).sort()]))}catch(e){return}
   for(const a of [s.ap,s.tp])if(a&&a.r===undefined&&a.c===cKey(P)&&a.v===ink(P,s)){a.r=r;n++}if(s.ra!==r){s.ra=r;n++}
   /* البصمة الكاملة (rb). ناتج معتمد من قبلها ولسه صالح: بياخدها من غير ما يتحسب تعديل */
   try{const k=P.shots.indexOf(s),b='2~'+shotLook(P,k);/* البصمة القديمة كانت بتحسب نهاية اللي قبلها دايمًا. ناتج معتمد بيها ولسه زي ما هو: بياخد الجديدة من غير ما يرجع للمراجعة */for(const a of [s.ap,s.tp])if(a&&a.rb!==undefined&&!/^2~/.test(a.rb)&&a.rb===shotLook(P,k,1)){a.rb=b;n++}for(const a of [s.ap,s.tp])if(a&&a.rb===undefined&&same(P,s,a)){a.rb=b;n++}if(s.rb!==b){s.rb=b;n++}}catch(e){CORE.log('shot look',e)}});return n>0};
 const KEY={G1:(ns,P)=>text(ns,P),G2:(ns,P)=>J(cast(P))+vers(P),G3:(ns,P)=>J([text(ns,P),P.visual||'',c(P.customVisual),P.aspect||'',+P.sec||0,A(P.shots).map(s=>[SF.map(k=>c(s[k])),J(s.emo||{})])]),
  G4:(ns,P)=>J(A(P.shots).map((s,i)=>s.test?[s.sid||i,ink(P,s)]:0).filter(Boolean)),G5:(ns,P)=>video(ns,P)?outs(P):text(ns,P),G6:(ns,P)=>J([P.g6||{},P.dlv||{},outs(P)])};
 const outs=P=>J(A(P.shots).map((s,i)=>[s.sid||i,s.done?1:0,s.okVid||'',ink(P,s),(s.ap||{}).t||0]));
 /* بصمة خطة كل لقطة لوحدها: لقطة واحدة اتغيّرت = هي بس اللي بترجع للمراجعة */
 const plan=s=>h(J([SF.map(k=>c(s[k])),J(s.emo||{})])),pbase=(ns,P)=>h(J([text(ns,P),P.visual||'',c(P.customVisual),P.aspect||'',+P.sec||0])),pid=(s,i)=>s&&s.sid||'#'+i;
 const moved=(ns,P)=>{const q=gate(P,'G3');if(!q||!q.m||q.b!==pbase(ns,P))return null;return A(P.shots).map((s,i)=>q.m[pid(s,i)]===plan(s||{})?-1:i).filter(i=>i>=0)};
 const key=(ns,P,k)=>KEY[k]?h(KEY[k](ns,P)):'';
 /* no لسه | ok معتمد | na قرار «مش مطلوب» | old اتغيّر بعد الاعتماد. من غير v = جاي من حكّاء أو من قبل المحرك */
 /* ---------- المنتج نفسه ----------
    المطلوب النهائي لازم يكون موجود ومعتمد، ومينفعش يتسجل «مش مطلوب»: نص للنص، وخطة لقطات للستوري بورد، وتنفيذ معتمد للصوت والتصميم */
 const must=(ns,P,k)=>{const o=out(ns,P);return k==='G6'||k==='G1'&&o==='text'||k==='G3'&&o==='board'||k==='G5'&&(o==='audio'||o==='still')};
 /* اعتماد التنفيذ والتسليم مربوط بنوع المنتج وكل اللي بيدخل في برومبته (جنب البصمة القديمة q.v):
    q.kv = وقت ما هو اعتمد. q.km = ترحيل تلقائي لعمل معتمد من قبل 223، وده بس اللي مش محسوب تعديل (workSig) */
 const MUS={on:true,mood:'auto',inst:'',ref:'',intro:5,outro:8,theme:''},vals=(P,L)=>L.map(k=>c(P[k])),
  BRAND=['bName','bCat','bAudience','bOffer','bIdentity'],brand=P=>vals(P,BRAND.concat(A(CORE.CONTACTS))),castIn=P=>[cKey(P),J((P.cast||{}).ov||0)],
  /* الخانات اللي بتدخل برومبت كل منتج فعلًا (tools/tests/entry.py بيقارنها بالبرومبت الحقيقي في الاتجاهين) */
  IN={audio:(ns,P)=>[vals(P,{ad:['lang','idea','bName','genre','sec'],song:['lang','genre','title','sec'],doc:['lang','topic','genre','sec']}[ns]||[]),J(Object.assign({},MUS,P.music))],
   still:(ns,P)=>[vals(P,ns==='ad'?['visual','customVisual','aspect']:['title','idea','vision','genre','singer','visual','customVisual','aspect','sec','realTiming']),castIn(P)]};
 const KV={G5:(ns,P)=>{const o=out(ns,P);return [o,ns==='ad'?P.kind||'':ns==='song'?P.clip||'':P.form||'',text(ns,P),ns==='ad'&&(o==='still'||o==='video')?brand(P):'',IN[o]?IN[o](ns,P):'']},
  G6:(ns,P)=>[KV.G5(ns,P),out(ns,P)==='board'?KEY.G3(ns,P):video(ns,P)?outs(P):'',(gate(P,'G5')||{}).t||0]},kv=(ns,P,k)=>h(J(KV[k](ns,P)));
 const adopt=(ns,P)=>{if(T[ns])for(const k of ['G5','G6']){const q=gate(P,k);if(q&&!q.na&&!q.kv&&!q.km&&q.s!=='old'&&(!q.v||q.v===key(ns,P,k)))q.km=kv(ns,P,k)}};
 /* ---------- أصول المكتبة زي ما بتدخل البرومبت ----------
    البصمة من البيانات نفسها مش من صيغة البرومبت، عشان تحسين الصياغة في إصدار جديد ما يرجّعش كل الشغل للمراجعة.
    أي خانة جديدة بتدخل برومبت أو مرفق لازم تتضاف هنا: tools/tests/entry.py بيغيّر كل خانة ويقارن بالبرومبت والمرفقات الفعلية، في الاتجاهين.
    أصل مش موجود على الجهاز ده؟ null: ما بنحكمش */
 const KD=['chars','places','props','frames'],item=(k,id)=>A((CORE.lib||{})[k]).find(x=>x.id===id),lack=P=>!CORE.lib||!CORE.verOf||KD.some(k=>A((P.cast||{})[k]).some(id=>!item(k,id)));
 const VOF=['voice','voiceEn','dialect','tone'],ovs=(P,w,s)=>{if(CORE.ovList&&CORE.ovList(P).some(o=>o.who===w&&CORE.ovPick(o)&&(!o.sc||!s||String(o.sc)===String(s.sc)))){/* اختيار بالقطعة: اللقطة بتتبصم بالمحصلة بعد ترتيب التطبيق، والعمل كله بكل الاختيارات ونطاقها */const L=s?CORE.ovObjs(P,w,s):CORE.ovList(P).filter(o=>o.who===w);return s?['pk',L.filter(o=>c(o.text)).map(o=>[CORE.ovPick(o)?1:0,c(o.text)])/* نوع الملاحظة: كلام بيغيّر اللبس، ولا جنب اختيار */,CORE.ovNet(L).map(e=>[c(e.g),c(e.t)])]:['pk',[...L.filter(o=>!o.sc),...L.filter(o=>o.sc)].map(o=>[c(o.sc),c(o.text),CORE.ovPick(o)?CORE.ovNet([o]).map(e=>[c(e.g),c(e.t)]):0])]}return A((P.cast||{}).ov).filter(o=>o&&o.who===w&&c(o.text)&&(!o.sc||!s||String(o.sc)===String(s.sc))).map(o=>[c(o.sc),c(o.text)])},pkd=x=>A(x._ovs).some(o=>CORE.ovPick(o))?Object.assign({},x,{_ov:J([x._ovs.filter(o=>c(o.text)).map(o=>[CORE.ovPick(o)?1:0,c(o.text)]),CORE.ovNet(x._ovs).map(e=>[c(e.g),c(e.t)])])}):x;
 const REC={chars:(P,x,s)=>{const v=CORE.verOf(x,((P.cast||{}).ver||{})[x.id]);return [c(x.look)||vals(x,['age','face','features','skin','hair','body','costume','acc']),s?c(x.costume):'',vals(x,['name','op','lock','dna','handle'].concat(VOF)),v?[c(v.name),c(v.desc)]:0]},places:(P,x)=>vals(x,['name','desc','layout','doors','light','fixed','exits']),props:(P,x)=>vals(x,['name','desc','owner']),
  frames:(P,x)=>[vals(x,['name','note','angle']),A(x.chars).map(id=>c((item('chars',id)||{}).name)),c((item('places',x.place)||{}).name)]},rec=(P,k,id,s)=>{const x=item(k,id);return x?[id,REC[k](P,x,s),ovs(P,k+':'+id,s)]:0};
 const mainPic=(P,k,id)=>{const x=item(k,id)||{},v=k==='chars'&&CORE.verOf(x,((P.cast||{}).ver||{})[id]);return im(v&&v.img||x.img)};
 const castLook=(ns,P)=>{const o=out(ns,P),C0=P.cast||{};if(o!=='audio'&&o!=='still'||lack(P))return null;return o+':'+h(J(o==='audio'?ns==='song'?'':A(C0.chars).map(id=>vals(item('chars',id),['name'].concat(VOF))).filter(v=>v.slice(1).some(Boolean)):KD.flatMap(k=>A(C0[k]).map(id=>[rec(P,k,id),mainPic(P,k,id)]))))},
  lookOld=(ns,P,q)=>{const t=x=>c(x).split(':')[0];return !!q.ra&&!!P.ra&&q.ra!==P.ra&&t(q.ra)===t(P.ra)&&t(P.ra)===out(ns,P)};
 /* اللقطة: اللي داخلين فيها هي بس (بالصور اللي بتترفق فعلًا: جهة المكان، نسخة اللبس، زاوية المرجع)، والكادر اللي بتكمّل منه، والتثبيت والدمى */
 const shotLook=(P,i,v1)=>{const S=A(P.shots),s=S[i],pv=S[i-1],C0=P.cast||{},o=CORE.shotCast(P,s),w=x=>String(x.id).split('#')[0],tx=[s.desc,s.start,s.act,s.sec2,s.end,s.props].map(c).join(' '),pr=A(C0.props).filter(id=>{const x=item('props',id);return x&&c(x.name)&&tx.includes(c(x.name))}),fr=c(s.frame),
   D=s.dolls||{},B=s.bvid||{},K=P.lock||{},V=CORE.viewOf&&CORE.viewOf(P,s),own=c(s.img);
  return h(J([o.chars.map(x=>[rec(P,'chars',x.id,s),im(x.img),A(CORE.shotAngles&&CORE.shotAngles(x,s)).map(a=>im((x.refs||{})[a[0]]))]),o.places.map(x=>[rec(P,'places',w(x),s),im(x.img)]),pr.map(id=>[rec(P,'props',id,s),mainPic(P,'props',id)]),fr?[rec(P,'frames',fr,s),mainPic(P,'frames',fr)]:0,
   V?[V.a,['n','e','s','w'].map(k=>c((V.p.walls||{})[k]))]:0,s.fm==='end'?c(s.endDesc):'',!own&&s.imgMode!=='new'?pv?pv.fm==='end'&&(v1||CORE.contPrev(P,i))?im(pv.endImg):'':i===0?im(P.cont):'':'',s.contLock?1:0,
   vals(P,['place','singer','host']),K.on?vals(K,['palette','light','look']):0,K.product?1:0,c(D.poseA),c(D.poseB),c(D.mot),im(D.a),im(D.b),c((D.vid||{}).id),c(B.id),s.vrecOn?c((s.vrec||{}).id):'',s.crew&&s.crew.on?c(s.crew.cmd):'',c(s.hin)]))};
 const state=(ns,P,k)=>{const q=gate(P,k);if(!q)return 'no';if(q.s==='old')return 'old';if(q.na)return k==='G3'&&A(P.shots).length||must(ns,P,k)?'no':'na';return q.v&&q.v!==key(ns,P,k)||(q.kv||q.km)&&(q.kv||q.km)!==kv(ns,P,k)||k==='G5'&&lookOld(ns,P,q)?'old':need(ns,P,k).length?'no':'ok'};
 /* الخانات الإلزامية لكل لقطة. الكاميرا والفعل ممكن يتسجلوا «مش منطبق» (s.nap)، والمشهد لأ */
 const FN={desc:'المشهد',cam:'الكاميرا',act:'الفعل'},gaps=P=>A(P.shots).flatMap((s,i)=>{const n=s&&s.nap||{};s=s||{};return [!c(s.desc)&&'desc',!c(s.cam)&&!n.cam&&'cam',!c(s.act)&&!c(s.move)&&!n.act&&'act'].filter(Boolean).map(k=>({i,k,n:FN[k]}))});
 const holes=P=>{const m=new Map();gaps(P).forEach(x=>m.set(x.i,(m.get(x.i)||[]).concat(x.n)));return [...m].map(([i,L])=>'لقطة '+lbl(P,i)+' ('+L.join('، ')+')')};
 const DL={play:'شغّلت الفيلم كله بعد التصدير',rights:'حقوق الموسيقى والأصوات والصور',ai:'وسم الذكاء الاصطناعي وشروط المنصة',pack:'الملف النهائي وملف المشروع محفوظين'};
 /* اللي لازم يخلص قبل ما المرحلة تتعتمد. بيتطبق هنا في المحرك، مش في الزرار بس */
 const need=(ns,P,k)=>{const S=A(P.shots);if(!T[ns])return [];
  if(k==='G6'){const o=out(ns,P);if(o==='text'&&!text(ns,P))return [T[ns][1]];if(o==='board'&&!S.length)return ['اللقطات']}
  if(k==='G1')return text(ns,P)?[]:[T[ns][1]];if(k==='G2')return ns!=='film'||nCast(P)?[]:['الشخصيات والأماكن'];if(k==='G3')return S.length?holes(P):['اللقطات'];
  if(k==='G4')return S.some(s=>s&&s.test&&passed(P,s))||S.length&&S.every(s=>ok(P,s))||/* متنفذة كلها من غير لقطة اختبار: المتأثر بيتراجع في التنفيذ */S.length&&S.every(has)&&!S.some(s=>s&&s.test)?[]:['محاولة ناجحة للقطة الاختبار'];
  if(k==='G5')return !video(ns,P)?[]:S.length?S.map((s,i)=>ok(P,s)?'':'لقطة '+lbl(P,i)).filter(Boolean):['اللقطات'];
  if(k==='G6'&&ns==='film'&&video(ns,P))return Object.keys(DL).filter(x=>!(P.g6||{})[x]).map(x=>DL[x]);return []};
 const MED=/دواء|أدوية|ادوية|علاج|مرض|أمراض|جرعة|جرعات|أعراض|طبيب|دكتور|صيدل|مكمل غذائي|فيتامين|ضغط الدم|السكر[يى]|أسنان|حقن|مضاد حيوي|كريم طبي/;
 const medical=(ns,P)=>!!P.health||MED.test([text(ns,P),P.idea,P.topic,P.bOffer,P.bCat].map(c).join(' '));
 /* ---------- المهمة الجاية ----------
    كل مرحلة يا: ok معتمدة | no ناقصة أو مستنية اعتمادك | old اتغيّرت | na مش مطلوبة، وسببها في r.
    g.na من غير قرار منه = المطلوب مش محتاجها أو اللي بعدها موجود فعلًا. ده مش اعتماد: أول ما يكتب فيها حاجة بترجع للمراجعة.
    المهمة = أول مهمة ممكن تتعمل دلوقتي حسب اللي عنده: لقطات جاهزة تبدأ بمراجعتها، وشخصيات جاهزة تبدأ بيها، ومش أول مرحلة فاضية. */
 function run(ns,P){if(!P||typeof P!=='object')return null;if(X[ns])return X[ns](P);if(!T[ns])return null;
  const N=T[ns][1],S=A(P.shots),n=S.length,t=text(ns,P),o=out(ns,P),vid=o==='video',plans=vid||o==='board',aud=o==='audio',quick=!!P.quick,g={},r={},K={},L=[],st=k=>state(ns,P,k),had=k=>!!gate(P,k);
  const put=(k,s,act,title,why,x)=>{g[k]=s;if(s==='no'||s==='old')K[k]=Object.assign({k,act,title,why},x||{})},skip=(k,why)=>{g[k]='na';r[k]=why},okN=S.filter(s=>ok(P,s)).length,H=n?holes(P):[],cst=nCast(P);
  const idea=c(P.idea)||c(P.topic)||c(P.logline)||c(P.goal)||c(P.title)&&ns==='song'||c(P.bName),s1=st('G1');
  /* بدأ بمواد جاهزة (فيديو، صوت، صور) من غير نص ولا لقطات */
  const prod=o==='text'||o==='board',raw=P.start==='media'&&!n&&!t&&!prod,ready=P.start==='media'&&s1==='na'&&!n&&!prod;
  /* كل اللقطات متنفذة ومعتمدة: اللي قبلها ما يوقفش المونتاج. لو مفيش ملف فيديو مربوط بيها، لازم خطتها تكون كاملة */
  const all=n>0&&okN===n&&(S.every(s=>c(s.okVid))||!H.length),NOB='المطلوب «'+OUT[o]+'» مش محتاجها';
  const from=!t&&n?'shots':!t&&!idea&&cst&&!raw?'cast':'';
  if(from==='cast')skip('G0','بدأت من الشخصيات والأماكن');
  else put('G0',idea||t||n||P.start==='media'?'ok':'no','idea',ns==='doc'?'اكتب موضوع الحلقة':'اكتب الفكرة، أو الصق '+N,'لسه مفيش فكرة ولا نص');
  if(s1==='na')skip('G1','قرارك: من غير '+N);
  else if(raw)skip('G1','بدأت بمواد جاهزة');
  else if(!t&&n&&o!=='text')skip('G1','اللقطات جاهزة، ف'+N+' مش شرط');
  else if(!t){const rs=ns==='doc'&&!c(P.research)&&o!=='text';if(from==='cast')put('G1','no','write','اكتب ملخص المشاهد، أو '+N+' لو جاهز','الشخصيات والأماكن جاهزة، وناقص إيه اللي هيحصل');else put('G1','no',rs?'research':'write',rs?'ابحث عن الموضوع ودقّق المصادر':'اكتب '+N,'الفكرة موجودة، والنص لسه')}
  else if(all&&!had('G1')&&o!=='text')skip('G1','اللقطات متنفذة ومعتمدة');
  else put('G1',s1,'okText','راجع '+N+' واعتمده'+(s1==='old'?' تاني':''),s1==='old'?N+' اتغيّر بعد ما اعتمدته':N+' مكتوب بس لسه مسودة. الاعتماد قبل '+(plans?'التقسيم':o==='text'?'التسليم':'التنفيذ'));
  const s2=st('G2');
  if(!plans)skip('G2',NOB);else if(raw||ready)skip('G2','بدأت بمواد جاهزة');
  else if(ns!=='film')cst?g.G2='ok':skip('G2','مفيش شخصيات مختارة من المكتبة');
  else if(s2==='na')skip('G2','قرارك: من غير شخصيات ولا أماكن');
  else if(!had('G2')&&all)skip('G2','اللقطات متنفذة ومعتمدة');
  else if(!had('G2')&&quick)skip('G2','الطريق السريع');
  else if(!cst&&!had('G2')&&n&&S.every(s=>c(s&&s.img)||c(s&&s.frame)))skip('G2','كل لقطة ليها صورتها المرجع');
  else put('G2',s2,cst?'okCast':'cast',cst?'راجع الشخصيات والأماكن واعتمدها'+(s2==='old'?' تاني':''):'اختار الشخصيات والأماكن',s2==='old'?'الاختيار اتغيّر بعد الاعتماد':cst?'مختارين، بس لسه ما اعتمدتهمش':n?'اللقطات محتاجة مرجع ثابت لشكل الشخصية والمكان':'أمر التقسيم بياخد شكلهم من المكتبة');
  const s3=st('G3'),mv=s3==='old'&&!H.length?moved(ns,P):null;
  if(!plans)skip('G3',NOB);else if(raw||ready)skip('G3','بدأت بمواد جاهزة');else if(s3==='na')skip('G3','قرارك: من غير لقطات');
  else if(!n)put('G3','no','split',t?'قسّم '+N+' لقطات':'اكتب اللقطات، أو الصق الستوري بورد الجاهز',t?'النص جاهز، ولسه مفيش لقطات':'لسه مفيش لقطات');
  else if(all&&!had('G3')&&vid)skip('G3','اللقطات متنفذة ومعتمدة');
  else{const few=mv&&mv.length&&mv.length<n;put('G3',s3,'okPlan',H.length?'كمّل الخانات الناقصة في خطة اللقطات':few?'راجع خطة لقطة '+mv.slice(0,3).map(i=>lbl(P,i)).join(' و')+(mv.length>3?'…':'')+' واعتمدها تاني':'راجع خطة اللقطات واعتمدها'+(s3==='old'?' تاني':''),few?'دي بس اللي اتغيّرت بعد الاعتماد. الباقي زي ما هو':s3==='old'&&!H.length?'النص أو اللقطات اتغيّروا بعد الاعتماد':H.length?'ناقص في '+H.length+' لقطة: '+H.slice(0,2).join('، ')+(H.length>2?'…':''):(n===1?'لقطة واحدة':n===2?'لقطتين':n+(n<11?' لقطات':' لقطة'))+' للمراجعة قبل التوليد',Object.assign({miss:H.length},few?{mv}:{}))}
  /* ناتج معتمد ومدخلاته اتغيّرت: الناتج بيفضل محفوظ، بس محتاج عينك تاني */
  const old=(k,i)=>put(k,'old','stale','راجع ناتج لقطة '+lbl(P,i)+' تاني','مدخلاتها اتغيّرت بعد ما اعتمدت الناتج (النص أو الشكل أو الصورة). النسخة القديمة محفوظة',{shot:i});
  const s4=st('G4'),ti=S.findIndex(s=>s&&s.test);
  if(!vid)skip('G4',NOB);else if(ns!=='film')skip('G4','الاختبار للأفلام بس');else if(raw||ready)skip('G4','بدأت بمواد جاهزة');else if(s3==='na')skip('G4','من غير لقطات');else if(s4==='na')skip('G4','قرارك: من غير اختبار');
  else if(n&&!need(ns,P,'G4').length)g.G4='ok';else if(ti>=0&&stale(P,S[ti]))old('G4',ti);else if(quick&&ti<0)skip('G4','الطريق السريع');
  else put('G4','no',ti<0?'test':'testRun',ti<0?'اختار أصعب لقطة وجرّبها الأول':'جرّب لقطة الاختبار '+lbl(P,ti),ti<0?'تجربة واحدة قبل ما تصرف على الباقي':'لسه مفيش محاولة ناجحة متسجلة',{shot:ti});
  if(raw&&s1!=='na')put('G5','no','media',aud?'اسمع التسجيل اللي رفعته وراجعه':'راجع المواد اللي رفعتها','العمل بدأ من مواد جاهزة');
  else if(o==='text'||o==='board')skip('G5',NOB);else if(vid&&(ready||s3==='na'))skip('G5',ready?'بدأت بمواد جاهزة':'من غير لقطات');
  else if(!vid){const s5=st('G5'),w=ns==='ad'?({audio:'الصوت',post:'البوست',poster:'البوستر'}[P.kind]||'التصميم'):ns==='song'?aud?'الأغنية':'الكليب':'التسجيل الصوتي';put('G5',s5,'make',ready?'صلّح '+w+' واعتمده':'نفّذ '+w+' واعتمده',s5==='old'?'النص أو نوع المطلوب اتغيّر بعد التنفيذ. النسخة القديمة محفوظة':ready?'المادة جاهزة، وفاضل الإصلاح والاعتماد':'النص معتمد، والباقي التنفيذ')}
  else{const i=S.findIndex(s=>!ok(P,s));if(i>=0&&has(S[i]))old('G5',i);else put('G5',n&&i<0?'ok':'no','shot','نفّذ لقطة '+lbl(P,Math.max(0,i)),'معتمد '+okN+' من '+n+' لقطة',{shot:Math.max(0,i)})}
  const s6=st('G6'),any=Object.values(P.g6||{}).some(Boolean),mont=vid&&!any&&(s3!=='na'||ready);
  put('G6',s6,mont||vid&&s6==='old'?'cut':'final',s6==='old'?(vid?'حدّث المونتاج واعتمد التسليم تاني':'راجع التسليم واعتمده تاني'):mont?'اعمل المونتاج، وبعده التسليم':o==='text'?'راجع النسخة الأخيرة من '+N+' وسلّمها':o==='board'?'راجع الستوري بورد وسلّمه':'راجع النسخة النهائية واعتمد التسليم',s6==='old'?'النص أو المطلوب أو التنفيذ اتغيّر بعد التسليم':o==='text'||o==='board'?'المطلوب «'+OUT[o]+'»، وده آخر خطوة فيه':'التنفيذ خلص، وفاضل النسخة النهائية');
  /* الترتيب بيقدّم اللي عنده، وعمره ما بيسقّط مرحلة: كل اللي ناقص لازم يخلص */
  const now=[...new Set([...((from==='shots'&&plans||o==='board'&&!t&&!n&&s1==='na')?['G3','G2']:from==='cast'?['G2']:[]),...G.map(x=>x[0])])].map(k=>K[k]).find(Boolean)||{k:'G6',act:'done',title:'العمل متسلّم ✓',why:CORE.pubStatus&&CORE.pubStatus(P)||'كل المطلوب معتمد'};
  /* شغل قديم خلص قبل ما المحرك يتعمل: مراحل محتواها كامل ومستنية اعتمادك بس */
  if(okN&&now.act!=='done'){if(t&&g.G1==='no')L.push('G1');if(ns==='film'&&g.G2==='no'&&cst)L.push('G2');if(vid&&n&&!H.length&&g.G3==='no')L.push('G3')}
  return fin(ns,P,now,g,r,{bulk:L,okN,out:o})}
 /* d = حالة كل مرحلة بالكلام: ناقص إيه بالظبط، ولا موجود ومستني اعتمادك */
 const fin=(ns,P,now,g,r,x)=>{const d={};for(const [k] of G)if(g[k]==='no'){const q=need(ns,P,k);d[k]=T[ns]&&k>'G0'&&k<'G4'&&!q.length?'موجودة، ومستنية اعتمادك':q.length&&k!=='G6'&&k!=='G4'?'ناقص: '+q.slice(0,2).join('، ')+(q.length>2?' و'+(q.length-2)+' كمان':''):''}
  return Object.assign(now,{v:V,ns,g,r,d,n:+now.k[1]+1,name:(G.find(x=>x[0]===now.k)||[])[1]},x)};
 /* قسمين من غير السبع مراحل: بيقولوا الخطوة الجاية الحقيقية من بياناتهم */
 const X={montage(P){const g={G0:'na',G1:'na',G2:'na',G3:'na',G4:'na'},r={},m=A(P.media).length,cut=P.edl&&A(P.edl.clips).length;for(const k in g)r[k]='المونتاج بيبدأ من المواد الجاهزة';g.G5=m?'ok':'no';const s=gate(P,'G6')?state('montage',P,'G6'):'no';g.G6=s;
   return fin('montage',P,!m?{k:'G5',act:'media',title:'ارفع اللقطات أو الصوت',why:'المونتاج محتاج مواد يشتغل عليها'}:!cut?{k:'G6',act:'cut',title:'اكتب طلبك وخلّي الفريق يرتّب المونتاج',why:m+' ملف جاهز، ولسه مفيش ترتيب'}:s==='ok'?{k:'G6',act:'done',title:'المونتاج متسلّم ✓',why:'النسخة النهائية معتمدة'}:{k:'G6',act:'final',title:'شغّل المونتاج وصدّر النسخة النهائية',why:cut+' لقطة مترتبة'},g,r,{bulk:[],okN:0,out:'cut'})},
  content(P){const g={G1:'na',G2:'na',G3:'na',G4:'na'},r={},L=A(P.slides).filter(x=>x&&(c(x.text)||c(x.img))),dn=L.filter(x=>x.done||x.fin).length,any=c(P.idea)||c(P.cTopic)||c(P.fourOut)||L.length||A(P.plan).length,i=L.findIndex(x=>!(x.done||x.fin));for(const k in g)r[k]='المحتوى السريع مش محتاجها';g.G0=any?'ok':'no';
   const pl=A(P.plan).filter(Boolean),left=pl.filter(x=>!x.done).length,made=L.length?i<0:pl.length?!left:false;g.G5=made?'ok':'no';g.G6=made?'ok':'no';
   return fin('content',P,!any?{k:'G0',act:'idea',title:'اكتب الفكرة أو هات أفكار للمجال',why:'لسه مفيش فكرة'}:L.length&&i>=0?{k:'G5',act:'make',title:'خلّص سلايد '+(i+1)+' في الكاروسيل',why:'جاهز '+dn+' من '+L.length}:!made&&pl.length?{k:'G5',act:'make',title:'انشر البوست الجاي في الخطة',why:'فاضل '+left+' من '+pl.length}:!made?{k:'G5',act:'make',title:'حوّل الفكرة لبوست أو كاروسيل أو ريل',why:'الفكرة موجودة'}:{k:'G6',act:'done',title:'المحتوى خلص ✓',why:L.length?L.length+' سلايد جاهزين':'الخطة كلها اتنشرت'},g,r,{bulk:[],okN:0,out:'post'})}};
 const href=(ns,w)=>ns+'.html'+(w?'?resume='+encodeURIComponent(w):'');
 return {V,G,T,OUT,OUTS,out,base,moved,must,adopt,eval:(ns,P)=>{try{return run(ns,P)}catch(e){CORE.log&&CORE.log('flow '+ns,e);return null}},state,key,holes,gaps,need,lbl,medical,video,ok,passed,stale,stamp,refs,nCast,
  /* شفت الناتج القديم ولسه صالح */keep(P,i){const s=P.shots[i],t=Date.now();if(has(s)){s.ap=Object.assign(mk(P,s),{d:s.done?1:0,f:c(s.okVid),t})}if(good(s).length)s.tp=Object.assign(mk(P,s),{m:s.tp?s.tp.m:0,t});if(P.gates&&P.gates.G6&&P.g6){P.g6.play=0;P.g6.pack=0}},
  /* محتاجة تنفيذ تاني: العلامة بس بتتشال، والملفات والمحاولات زي ما هي */redo(P,i){const s=P.shots[i];if(c(s.okVid))s.prevVid=s.okVid;delete s.okVid;s.done=false;stamp(P)},
  /* الاعتماد: بيتسجل ببصمة المحتوى الحالي. بيرجّع null لو فيه إلزامي ناقص، أو تسليم قبل ما اللي قبله يخلص */
  sign(ns,P,k,x){stamp(P,1);if(!T[ns])return null;if(x&&x.na){if(must(ns,P,k))return null}else{if(need(ns,P,k).length)return null;/* التسليم: كل مرحلة منطبقة لازم تكون معتمدة أو مش مطلوبة بسبب */if(k==='G6'){const f=run(ns,P);if(!f||G.some(([q])=>q<'G6'&&f.g[q]!=='ok'&&f.g[q]!=='na'))return null}}(P.gates&&typeof P.gates==='object'?P.gates:(P.gates={}))[k]=Object.assign({d:new Date().toISOString().slice(0,10),v:key(ns,P,k),ri:CORE.uid('')},k==='G5'&&!(x&&x.na)?{t:Date.now()}:k==='G3'&&!(x&&x.na)?{b:pbase(ns,P),m:Object.fromEntries(A(P.shots).map((s,i)=>[pid(s,i),plan(s||{})]))}:{},x||{});if(KV[k]&&!P.gates[k].na){P.gates[k].kv=kv(ns,P,k);if(k==='G5'){const q=castLook(ns,P);if(q)P.ra=P.gates[k].ra=q}}return P.gates[k]},
  /* العمل المفتوح في قسم، أو آخر عمل اشتغلت عليه في الأقسام الأربعة */
  async open(n){let o=null;for(const k of n?[n]:Object.keys(T)){if(!T[k])continue;const K='hs_'+k;let P=null;try{P=JSON.parse((await CORE.restoreBig(K))||localStorage.getItem(K)||'null')}catch(e){}if(!P||!CORE.hasWork(P)&&!c(P.wname))continue;
   let ts=CORE.lsTs(K)||0;try{const r=await CORE.idb.get(K);ts=Math.max(ts,r&&r.ts||0)}catch(e){}if(!o||ts>o.ts)o={ns:k,P,ts}}if(o){o.f=CORE.flow.eval(o.ns,o.P);o.href=href(o.ns,o.P.wid)}return o},
  /* عمل بعينه برقمه: الأحدث بين المفتوح والمخزن الدايم. مش موجود؟ null، وعمره ما يرجّع عمل غيره */
  async find(n,w){if(!T[n]||!w)return null;const a=await CORE.WK.rec(n,w)||await CORE.WK.oldGet(n,w),b=await CORE.flow.open(n);let o=b&&b.P.wid===w?b:null;if(a&&(!o||{older:1,clash:a.ts>o.ts,same:a.ts>o.ts}[CORE.ver.cmp(o.P,a.P)]))o={ns:n,P:a.P,ts:a.ts};if(!o)return null;o.f=CORE.flow.eval(n,o.P);o.href=href(n,w);return o},href,
  label:f=>f?f.k+' '+f.name:''}})();
/* ---------- مخزن الأعمال: أحدث نسخة كاملة من كل عمل، برقمه ----------
   منفصل عن سجل النسخ المحدود، ومفيش حاجة بتتمسح منه لوحدها. بيتكتب قبل ما أي عمل يتبدّل، ولو الكتابة فشلت التبديل بيقف.
   hs_work_<القسم>_<الرقم> = العمل كامل (بيدخل النسخة الاحتياطية)، وhs_wm_... = ملخص صغير للقايمة */
CORE.WK=(function(){const K=(ns,w)=>'hs_work_'+ns+'_'+w,M=(ns,w)=>'hs_wm_'+ns+'_'+w,RX=/^hs_work_([a-z0-9]+)_(.+)$/,gen=()=>localStorage.getItem('hs_restored')||'0',O=ns=>'hs_oldw_'+ns,mem={},pj=async k=>{try{return JSON.parse(((await CORE.idb.get(k))||{}).raw||'null')}catch(e){return null}};let seeding=null;
 /* نتيجة محرك الخطوات من العمل الكامل، لأن الملخص مقصوص */const FL=(ns,P)=>CORE.flow.eval(ns,P)||{v:CORE.flow.V};
 const slim=(ns,P)=>{const o={},n=v=>Array.isArray(v)?v.length:0;for(const k of ['wid','wname','title','bName','topic','idea','script','lyrics','brief','kind','start','fromWork','step','focus'])if(P[k]!=null)o[k]=typeof P[k]==='string'?P[k].slice(0,300):P[k];if(n(P.shots))o.shots=P.shots.map(s=>({done:!!(s&&s.done),okVid:!!(s&&s.okVid),...(s&&s.half?{half:s.half}:{})}));if(n(P.media))o.media=Array(P.media.length).fill(0);if(P.edl)o.edl={clips:Array(n(P.edl.clips)).fill(0)};if(n(P.plan))o.plan=Array(P.plan.length).fill(0);o.flow=FL(ns,P);return o};
 const meta=(ns,P,ts)=>({ts,gen:gen(),m:slim(ns,P),sig:CORE.workSig(P)});
 const read=async(ns,w)=>{const k=K(ns,w),r=await CORE.idb.get(k);let l=null;try{l=localStorage.getItem(k)}catch(e){}const t=CORE.lsTs(k);if(l&&!(r&&r.raw&&r.ts>=t))return{ts:t,raw:l,ls:1};return r&&typeof r.raw==='string'?r:null};
 const W={seen:new Map(),
  /* العمل وملخصه في معاملة واحدة، فعمرهم ما يختلفوا. الملخص لوحده فشل؟ العمل يتكتب والملخص القديم يتمسح، والقايمة تبنيه من العمل */
  /* true اتكتب | 'older' المخزن عنده أحدث منها وشايلها، فما اتكتبتش | 'clash' تعديلين مختلفين، فما اتكتبتش | false المساحة */
  async put(ns,P,ts){if(!P||!P.wid)return false;const k=K(ns,P.wid),m=M(ns,P.wid),T='hs_ts~'+k,raw=JSON.stringify(P);ts=ts||Date.now();
   for(let i=0;i<6;i++){const c=await read(ns,P.wid);let was;if(c){let o=null;try{o=JSON.parse(c.raw)}catch(e){}if(o&&o.wid===P.wid){W.seen.set(P.wid,{_v:o._v});const d=CORE.ver.cmp(P,o);if(d==='older'||d==='clash')return d}ts=Math.max(ts,(c.ts||0)+1);was=c.ts}
    const g=c&&c.ls?null:k,r=await CORE.idb.setAll([[k,{ts,raw}],[m,meta(ns,P,ts)]],g,was)||await CORE.idb.setAll([[k,{ts,raw}],[m,undefined]],g,was);if(r==='moved')continue;
    if(r){W.seen.set(P.wid,{_v:P._v});try{localStorage.removeItem(k);localStorage.removeItem(T)}catch(e){}return true}break}
   /* المخزن الكبير واقف: في الصغير. النسخة القديمة بتفضل بختمها لحد ما الجديدة تتكتب فعلًا */
   let was=null;try{was=localStorage.getItem(T);localStorage.setItem(T,ts)}catch(e){CORE.log('work ls',e);return false}
   try{localStorage.setItem(k,raw);if(localStorage.getItem(k)===raw)return true}catch(e){CORE.log('work ls',e)}
   try{was===null?localStorage.removeItem(T):localStorage.setItem(T,was)}catch(e){CORE.log('work ts',e)}return false},
  async rec(ns,w){const r=await read(ns,w);if(!r)return null;try{const P=JSON.parse(r.raw);if(P&&P.wid===w)W.seen.set(w,{_v:P._v});return P&&P.wid===w?{P,ts:r.ts||0}:null}catch(e){CORE.log('work '+w,e);return null}},
  async get(ns,w){const r=await W.rec(ns,w)||await W.oldGet(ns,w);return r&&r.P},
  /* القايمة من الملخصات. ملخص ناقص أو من قبل استرجاع: بيتبني من العمل نفسه */
  async list(){const S=new Set();for(const k of await CORE.idb.keys())if(RX.test(k))S.add(k);for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(RX.test(k))S.add(k)}
   const o=[];for(const k of S){const [,ns,w]=RX.exec(k);let m=localStorage.getItem(k)?null:await CORE.idb.get(M(ns,w));if(!m||m.gen!==gen()||!m.m||(m.m.flow||{}).v!==CORE.flow.V){const r=await read(ns,w);let P=null;try{P=JSON.parse(r.raw)}catch(e){}if(!P||P.wid!==w){CORE.log('work list',new Error(k));continue}m=meta(ns,P,r.ts);/* من غير ما يكتب فوق حفظ أحدث حصل دلوقتي */if(!r.ls)CORE.idb.setIf(M(ns,w),m,k,r.ts)}o.push({ns,wid:w,ts:m.ts,P:m.m,sig:m.sig})}return o},
  async del(ns,w){await W.oldDel(ns,w);await CORE.idb.del(K(ns,w));await CORE.idb.del(M(ns,w));try{localStorage.removeItem(K(ns,w))}catch(e){}},
  /* سجل نسخ (القديم قايمة، والجديد فيه صور لوحدها) لقايمة واحدة */
  unhist(j,L,im){let d;try{d=JSON.parse(j||'null')}catch(e){return}if(!d)return;if(Array.isArray(d))d.forEach(x=>x&&x.raw&&L.push({ts:x.ts,t:x.raw}));else{Object.assign(im,d.imgs||{});(d.list||[]).forEach(x=>x&&x.t&&L.push(x))}},
  /* فيه شغل اتكتب بجد؟ صفحة فاضية باختياراتها الجاهزة مش عمل */
  real(P){if(!CORE.hasWork(P))return false;if(['wname','title','bName'].some(k=>String(P[k]||'').trim()))return true;const S=new Set([...CORE.KEEP,...CORE.XKEEP,'wid','_v','gates','start']);return Object.keys(P).some(k=>{const v=P[k];return !S.has(k)&&(typeof v==='string'?v.trim().length>12||/[\s\u0600-\u06FF]/.test(v.trim()):Array.isArray(v)&&v.length>0)})},
  /* نفس المحتوى بالكامل؟ الاسم والنص واللقطات والصور كلهم. اختيار شكل موجود في ناحية بس (الصفحة بتكمّله لوحدها) مش فرق */
  eq(a,b){const n=x=>String(x&&x.wname||'').trim(),K=[...CORE.KEEP,...CORE.XKEEP],cut=(x,y)=>{const o=Object.assign({},x);for(const k of K)if(!(k in y))delete o[k];return CORE.workSig(o)};return !!a&&!!b&&n(a)===n(b)&&cut(a,b)===cut(b,a)},
  /* الأعمال اللي جوه نسخ: أحدث نسخة من كل رقم، وكل نسخة مختلفة من القديم اللي من غير رقم (التطابق الكامل بس هو اللي بيتشال) */
  works(L,im){const out=[],S=new Set(),X=new Set();
   for(const x of L.slice().sort((a,b)=>b.ts-a.ts)){let P;try{P=JSON.parse(CORE.histPack.open(x.t,im))}catch(e){continue}if(!P||typeof P!=='object'||Array.isArray(P))continue;
    if(P.wid){if(S.has(P.wid))continue;S.add(P.wid);if(CORE.hasWork(P))out.push({P,ts:x.ts});continue}
    if(!W.real(P))continue;const g=CORE.workSig(P)+'|'+String(P.wname||'').trim();if(X.has(g))continue;X.add(g);out.push({P,ts:x.ts,t:x.t,old:1})}
   const N=out.filter(x=>!x.old);return out.filter(x=>!x.old||!N.some(y=>W.eq(y.P,x.P)))},
  async slot(ns){try{return JSON.parse((await CORE.restoreBig('hs_'+ns))||localStorage.getItem('hs_'+ns)||'null')}catch(e){return null}},
  /* ---------- القديم من غير رقم ----------
     نسختين بنفس الاسم وبداية واحدة ممكن يكونوا عملين. فمفيش تخمين: كل نسخة مختلفة بتفضل لوحدها برقمها، وهو اللي يقرر.
     hs_oldw_<القسم> = النسخ، وhs_oldw_<القسم>.i = صورها مرة واحدة. بتتكتب برّه سجل الـ20 نسخة، فما بتخرجش منه */
  async olds(ns){const d=mem[ns]||await pj(O(ns));return d&&Array.isArray(d.list)?d.list.filter(x=>x&&x.t&&x.wid):[]},
  async oldGet(ns,w){const x=(await W.olds(ns)).find(x=>x.wid===w);if(!x)return null;try{const P=JSON.parse(CORE.histPack.open(x.t,((mem[ns]||await pj(O(ns)+'.i'))||{}).imgs||{}));P.wid=w;return {P,ts:x.ts||0}}catch(e){CORE.log('old '+w,e);return null}},
  async oldPut(ns,list,imgs){const ts=Date.now(),ok=await CORE.idb.setAll([[O(ns),{ts,raw:JSON.stringify({v:2,list})}],[O(ns)+'.i',{ts,raw:JSON.stringify({v:2,imgs})}]])===true;if(ok)delete mem[ns];else mem[ns]={list,imgs};return ok},
  async oldDel(ns,w){const l=await W.olds(ns);if(!l.some(x=>x.wid===w))return;await W.oldPut(ns,l.filter(x=>x.wid!==w),((mem[ns]||await pj(O(ns)+'.i'))||{}).imgs||{})},
  /* مرة واحدة: الأعمال اللي في سجل النسخ من قبل المخزن ده */
  seed(){return seeding||(seeding=W._seed().finally(()=>{seeding=null}))},
  async _seed(){const F='hs_wseed',F2='hs_wseed3',g=gen(),n1=localStorage.getItem(F)!==g;if(!n1&&localStorage.getItem(F2)===g)return;let ok=true;
   for(const ns of ['film','ad','song','doc','montage','content']){const L=[],im={};W.unhist(((await CORE.idb.get('hs_hist_'+ns))||{}).raw,L,im);try{W.unhist(localStorage.getItem('hs_hist_'+ns),L,im)}catch(e){}
    const all=W.works(L,im),o=/* المفتوح دلوقتي محفوظ في مكانه */await W.slot(ns);
    if(n1)for(const {P,ts,old} of all){if(old||o&&o.wid===P.wid||await read(ns,P.wid))continue;if(await W.put(ns,P,ts)===false)ok=false}
    const old=all.filter(x=>x.old);if(!old.length)continue;const have=[o];for(const x of await W.list())if(x.ns===ns){const r=await W.rec(ns,x.wid);if(r)have.push(r.P)}
    const cur=await W.olds(ns),ids=new Set(cur.map(x=>x.wid)),imgs=((mem[ns]||await pj(O(ns)+'.i'))||{}).imgs||{},add=[];
    for(const {P,ts} of old){if(have.some(h=>W.eq(h,P)))continue;const t=CORE.histPack.pack(JSON.stringify(P),imgs),wid='wo'+CORE.histPack.id(t);if(!ids.has(wid)&&!await read(ns,wid)){ids.add(wid);add.push({ts,wid,t})}}
    if(add.length&&!await W.oldPut(ns,cur.concat(add).sort((a,b)=>b.ts-a.ts),imgs))ok=false}
   if(ok)try{localStorage.setItem(F,g);localStorage.setItem(F2,g)}catch(e){}}};
 return W})();
CORE.histPack=(function(){const RX=/"(data:[a-z]+\/[^"]{1500,})"/g,seen=new Map();
 const h=t=>{let a=0x811c9dc5,b=0x1b873593;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=Math.imul(a^c,0x01000193);b=Math.imul(b^c,0x5bd1e995)^(b>>>13)}return (a>>>0).toString(36)+(b>>>0).toString(36)+t.length.toString(36)};
 const id=t=>{let k=seen.get(t);if(!k){k=h(t);if(seen.size>300)seen.clear();seen.set(t,k)}return k};
 return {id,pack:(raw,imgs)=>raw.replace(RX,(m,d)=>{const k=id(d);imgs[k]=d;return '"~img:'+k+'"'}),
  open:(t,imgs)=>t.replace(/"~img:([a-z0-9]+)"/g,(m,k)=>'"'+(imgs[k]||'')+'"')}})();
CORE.histStore=function(H){let L=[],imgs={},ready=false,wait=Promise.resolve();
 const item=x=>{const o={ts:x.ts,why:x.why,t:x.t};Object.defineProperty(o,'raw',{get:()=>CORE.histPack.open(o.t,imgs)});return o};
 const trim=()=>{const u=new Set();L=L.filter(x=>x.why!=='عند الفتح'&&x.why!=='تلقائي'||!u.has(x.t)&&(u.add(x.t),true)).slice(0,CORE.HISTN);const used={};L.forEach(x=>x.t.replace(/"~img:([a-z0-9]+)"/g,(m,k)=>{if(imgs[k])used[k]=imgs[k]}));imgs=used};
 /* السجل مشترك بين التبويبات: بنضم اللي التاني كتبه قبل ما نكتب، بدل ما نمسحه */
 const write=()=>{wait=wait.then(async()=>{const r=await CORE.idb.get(H);if(r&&r.raw){add(r.raw);L.sort((a,b)=>b.ts-a.ts);trim()}return CORE.idb.set(H,{ts:Date.now(),raw:JSON.stringify({v:2,imgs,list:L.map(x=>({ts:x.ts,why:x.why,t:x.t}))})})}).then(ok=>{
  if(ok){try{localStorage.removeItem(H)}catch(e){}return true}
  for(const n of [6,3,1]){try{localStorage.setItem(H,JSON.stringify(L.slice(0,n).map(x=>({ts:x.ts,why:x.why,raw:CORE.histPack.open(x.t,imgs)}))));return true}catch(e){}}/* المخزنين رفضوا: النسخة في الذاكرة بس */CORE.log('hist '+H,'not saved');return false});return wait};
 const add=j=>{let d;try{d=JSON.parse(j||'null')}catch(e){return}if(!d)return;const l=Array.isArray(d)?d.filter(x=>x&&x.raw)/* نسخ قديمة اتحفظت من غير محتوى: ما تظهرش كأنها سليمة */.map(x=>({ts:x.ts,why:x.why,t:CORE.histPack.pack(x.raw,imgs)})):(Object.assign(imgs,d.imgs||{}),d.list||[]);const have=new Set(L.map(x=>x.ts));l.forEach(x=>{if(x&&x.t&&!have.has(x.ts))L.push(x)})};
 const load=CORE.idb.get(H).then(r=>{add(r&&r.raw);let old='';try{old=localStorage.getItem(H)||''}catch(e){}add(old);L.sort((a,b)=>b.ts-a.ts);trim();ready=true;if(old||L.length&&!(r&&r.raw))return write()});
 /* النسخة دي مكتوبة فعلًا على الجهاز؟ بيقرا من المخزن نفسه، مش من الذاكرة */
 const holds=async raw=>{for(const j of [((await CORE.idb.get(H))||{}).raw,localStorage.getItem(H)])try{const d=JSON.parse(j||'null');if(!d)continue;if(Array.isArray(d)?d.some(x=>x&&x.raw===raw):(d.list||[]).some(x=>CORE.histPack.open(x.t,d.imgs||{})===raw))return true}catch(e){CORE.log('hist holds',e)}return false};
 return {holds,list:()=>L.map(item),ready:load,push(why,raw){let ts=Date.now();if(L.length&&ts<=L[0].ts)ts=L[0].ts+1;L.unshift({ts,why,t:CORE.histPack.pack(raw,imgs)});if(ready){trim();return write()}return load.then(()=>{trim();return write()})}}};

/* رقم العمل: بيتعمل مرة واحدة، والاسم للعرض بس */
CORE.uid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
CORE.store=function(ns,def){const K='hs_'+ns,H='hs_hist_'+ns;let P;try{P=Object.assign({},def,JSON.parse(localStorage.getItem(K)||'{}'))}catch(e){P=Object.assign({},def)}
 let base;const FS=l=>{try{if(l)base=CORE.ver.q(P);if(CORE.flow&&CORE.flow.T[ns]){if(l)CORE.flow.adopt(ns,P);CORE.flow.stamp(P,l)}}catch(e){CORE.log('stamp '+ns,e)}};FS(1);
 const HS=CORE.histStore(H);let last='';const slot=async()=>{try{return JSON.parse((await CORE.restoreBig(K))||localStorage.getItem(K)||'null')}catch(e){return null}};
 const show=()=>window.dispatchEvent(new CustomEvent('hs-store',{detail:ns}));
 const take=o=>{const old=P;P=Object.assign({},def,o);['step','focus','view','grid'].forEach(k=>{if(k in old)P[k]=old[k]});if(P.focus!=null&&!(P.shots||[])[P.focus])P.focus=null;FS(1);CORE.persist(K,JSON.stringify(P),0,P);show()};
 async function sync(arc){if(!P.wid)return true;CORE.typed.flush();api.touch();const w=P.wid,L=[],o=CORE.ovOf(K);
  if(o&&o.wid===w&&['older','clash'].includes(rel(o)))L.push(await slot());if(arc||!o||o.wid!==w){const r=await CORE.WK.rec(ns,w);if(r)L.push(r.P)}
  if(P.wid!==w)return true;api.touch();for(const x of L){if(!x||x.wid!==w)continue;const d=CORE.ver.cmp(P,x);
   if(d==='older'){take(x);CORE.toast('🔄 العمل اتعدّل في تبويب تاني، ففتحنا آخر نسخة',4000)}else if(d==='clash'&&!await clash(x))return false}free();return true}
 const rel=o=>CORE.ver.cmp(P,{_v:o.v,_q:o.q});let held=false;
 const free=()=>{held=false;const b=document.getElementById('hsHeld');if(b)b.remove()};
 /* اختار يفضل على نسخة مش محفوظة: شريط ثابت لحد ما يتحل */
 const hold=()=>{held=true;if(document.getElementById('hsHeld'))return;const b=document.createElement('div');b.id='hsHeld';b.setAttribute('role','alert');b.style.cssText='position:fixed;top:0;left:0;right:0;z-index:99980;background:#b45309;color:#fff;padding:8px 12px;font-weight:700;font-size:14px;text-align:center';b.innerHTML='⚠️ اللي على الشاشة مش محفوظ على الجهاز: فيه نسخة تانية من العمل. <button type="button" class="b" style="margin:4px">حل التعارض</button>';b.querySelector('button').onclick=()=>api.sync(1);document.body.appendChild(b)};
 window.addEventListener('beforeunload',e=>{if(held){e.preventDefault();e.returnValue='فيه تعديل مش محفوظ'}});
 const pick=(txt,btns)=>new Promise(ok=>{const old=document.getElementById('hsClash');if(old)old.remove();const b=document.createElement('div');b.id='hsClash';b.style.cssText='position:fixed;inset:0;z-index:99990;background:#000c;display:flex;align-items:flex-end';
  b.innerHTML=`<div role="alertdialog" aria-modal="true" style="background:#0f172a;border:1px solid #f59e0b;border-radius:16px 16px 0 0;width:100%;padding:16px;line-height:1.7"><h3 style="margin:0 0 6px">⚠️ «${CORE.esc(P.wname||'بدون اسم')}» اتعدّل في تبويب تاني كمان</h3><div class="m">${txt}</div>${btns.map(([c,t],i)=>`<button type="button" class="b${i?'':' g'}" data-c="${c}" style="width:100%;padding:12px;margin:8px 0 0">${t}</button>`).join('')}</div>`;
  b.onclick=e=>{const c=e.target.closest('[data-c]');if(!c)return;if(c.dataset.c==='file'){file().catch(x=>{CORE.log('clash file',x);CORE.toast('⚠️ النسخة ما نزلتش: '+x.message,7000)});return}b.remove();ok(c.dataset.c)};document.body.appendChild(b)});
 /* ملف نسخة احتياطية فيه الاتنين: اللي متسجل زي ما هو، واللي على الشاشة كعمل منفصل */
 let other=null;const twin=o=>Object.assign(JSON.parse(JSON.stringify(o)),{wid:CORE.uid('w'),wname:((o.wname||'').trim()+' (نسخة تانية)').trim()});
 const file=async()=>{const a=twin(P),x=other;CORE.backupDown(await CORE.backupCollect(1,{['hs_work_'+ns+'_'+a.wid]:JSON.stringify(a),...(x?{['hs_work_'+ns+'_'+x.wid]:JSON.stringify(x)}:{})}))};
 /* تعديلين مختلفين لنفس العمل. مفيش تبديل ولا كلمة «محفوظ» قبل ما نقرا النسختين من المخزن ونتأكد */
 async function clash(x){other=x;try{for(;;){const A=JSON.stringify(P),X=JSON.stringify(x);await HS.push('تعارض تبويبين: النسخة التانية',X);await HS.push('تعارض تبويبين: اللي كان هنا',A);
  if(!(await HS.holds(A)&&await HS.holds(X))){const c=await pick('النسختين فيهم تعديلات مختلفة، والجهاز ما قدرش يحفظ نسخة أمان منهم (غالبًا المساحة مليانة). اللي على الشاشة لسه زي ما هو، ومفيش حاجة اتبدّلت. نزّل نسخة ملف الأول.',[['file','⬇️ نزّل نسخة ملف فيها الاتنين'],['retry','🔁 جرّب الحفظ تاني'],['stay','خليني هنا دلوقتي']]);if(c==='retry')continue;hold();return false}
  const a=await pick('النسختين فيهم تعديلات مختلفة. الاتنين محفوظين في سجل النسخ 🕘، ومفيش حاجة اتمسحت.',[['both','احتفظ بالاتنين (اللي هنا يبقى عمل منفصل)'],['other','افتح النسخة التانية بدل اللي هنا']]);
  /* اتكتب حاجة والورقة مفتوحة؟ من الأول */if(JSON.stringify(P)!==A)continue;
  const no=()=>{CORE.toast('⚠️ ما كمّلش: الجهاز ما قدرش يحفظ. اللي على الشاشة زي ما هو',9000);hold();return false},old=P;
  if(a==='other'){P=Object.assign({},def,x);FS(1);CORE.persist(K,JSON.stringify(P),0,P);if(!await api.stored()){P=old;FS(1);return no()}free();show();return true}
  /* الاتنين يثبتوا في المخزن الدايم الأول. فيه نسخة تالتة هناك؟ التانية تاخد رقم لوحدها هي كمان */
  let r=await CORE.WK.put(ns,x);if(r==='clash')r=await CORE.WK.put(ns,twin(x));if(r!==true&&r!=='older')return no();
  const me=twin(P);if(await CORE.WK.put(ns,me)!==true)return no();
  P=me;FS(1);CORE.persist(K,JSON.stringify(P),0,P);if(!await api.stored()){P=old;FS(1);await CORE.WK.del(ns,me.wid);return no()}
  free();show();CORE.toast('✅ بقوا عملين. الملفات المرفوعة فاضلة مع الأصل',6000);return true}}finally{other=null}}
 const api={get:()=>P,
  save(){FS();CORE.typed(K,()=>api.write())},
  /* الكتابة الوحيدة لـ«العمل المفتوح»: مشروطة برقم الإصدار، فتبويب قديم ما يمسحش تعديل تبويب تاني */
  write(){api.touch();const o=CORE.ovOf(K);if(P.wid&&o&&o.wid===P.wid){const d=rel(o);if(d==='older'||d==='clash'){if(!(held&&d==='clash'))api.sync();return d}}return CORE.persist(K,JSON.stringify(P),0,{wid:P.wid,_v:P._v,_q:base})},
  /* المحتوى اتغيّر من آخر مرة؟ رقم إصدار جديد */touch(){const q=CORE.ver.q(P);if(q!==base){if(base!==undefined)CORE.ver.bump(P);base=q}},
  /* فيه نسخة أحدث من نفس العمل؟ بنفتحها مكان القديمة. فيه تعديل في الاتنين؟ بنسأل. بترجع true لما اللي على الشاشة يبقى آمن */
  sync(arc){return api._sy||(api._sy=sync(arc).catch(e=>{CORE.log('sync '+ns,e);return false}).finally(()=>{api._sy=null}))},
  snap(why,force){try{const raw=JSON.stringify(P);if(!force&&raw===last)return;last=raw;return HS.push(why||'',raw)}catch(e){CORE.log('snap '+ns,e);return false}},
  hist(){return HS.list()},histReady:HS.ready,
  set(o){P=Object.assign({},def,o||{});FS(1);api.save()},
  reset(){P=JSON.parse(JSON.stringify(def));api.save()},ns,def,
  /* العمل اتكتب فعلًا؟ بالحرف، في واحد من المخزنين */
  async stored(){const raw=JSON.stringify(P);try{if(localStorage.getItem(K)===raw)return true}catch(e){}const r=await CORE.idb.get(K);return !!r&&r.raw===raw},
  /* تبديل العمل كله: بيتأكد إن الجديد اتثبت، ولو لأ بيرجّع اللي كان مفتوح. ما بيقولش «تم» من غير تأكيد */
  async put(o){const old=P;const w0=o&&o.wid,ov=CORE.ovOf(K);P=Object.assign({},def,o||{});FS(1);/* اختيار بإيده: بيبقى بعد كل نسخة معروفة من نفس العمل */if(w0)CORE.ver.over(P,[old.wid===w0&&old,ov&&ov.wid===w0&&{_v:ov.v},CORE.WK.seen.get(w0)]);const mine=P;api.save();let ok=false;try{ok=await api.stored()}catch(e){CORE.log('put '+ns,e)}if(ok||P!==mine)return ok;P=old;api.save();return false},
  async restore(ts){const x=api.hist().find(h=>h.ts==ts);if(!x)return false;const d=JSON.parse(x.raw);if(!await CORE.keepOld(api,'قبل الاسترجاع'))return false;if(!d.wid&&window.WF&&WF.adopt&&!await WF.adopt(d,ns))return false;if(await api.put(d))return true;CORE.toast(CORE.NOPUT,9000);return false}};
 setInterval(()=>api.snap('تلقائي'),300000);
 {const back=()=>{if(!document.hidden&&P.wid&&!CORE._frozen){const o=CORE.ovOf(K);if(o&&o.wid===P.wid&&!held)api.sync()}};window.addEventListener('focus',back);document.addEventListener('visibilitychange',back);window.addEventListener('pageshow',e=>{if(e.persisted)back()});window.addEventListener('storage',e=>{if(e.key==='hs_ov~'+K)back()})}
 CORE.restoreBig(K).then(raw=>{if(!raw)return;try{P=Object.assign({},def,JSON.parse(raw));FS(1);window.dispatchEvent(new CustomEvent('hs-store',{detail:ns}))}catch(e){}});
 return api};

/* قبل ما عمل يتبدّل بعمل تاني: لازم نسخة من القديم تكون اتحفظت فعلًا في سجل النسخ. لو ما اتحفظتش ما بنبدّلش، وبنعرض تنزيل ملف */
CORE.NOPUT='⚠️ ما اتفتحش: العمل ما اتكتبش على الجهاز (المساحة مليانة). عملك الحالي زي ما هو';
CORE.keepOld=async function(st,why){for(let i=0;i<5;i++){st.touch&&st.touch();const Q=st.get(),empty=!st.ns||!CORE.hasWork(Q,st.def);if(!empty&&!Q.wid)Q.wid=CORE.uid('w');const raw=JSON.stringify(Q);let ok=false;try{ok=await st.snap(why,true);/* والنسخة الكاملة الدايمة للعمل ده */if(ok===true&&!empty){const r=await CORE.WK.put(st.ns,Q);/* المخزن عنده أحدث منها وشايلها؟ مفيش حاجة هتضيع */ok=r===true||r==='older';if(r==='clash'){if(!await st.sync(1))return false;continue}}}catch(e){ok=false;CORE.log('keepOld',e)}
  if(ok!==true){if(confirm('⚠️ معرفتش أحفظ نسخة كاملة من شغلك الحالي على الجهاز (المساحة مليانة)، فما بدّلتش حاجة.\nأنزّل لك نسخة ملف منه دلوقتي؟'))try{CORE.backupDown(await CORE.backupCollect(1))}catch(e){CORE.toast('⚠️ النسخة ما نزلتش: '+e.message,6000)}return false}
  if(JSON.stringify(st.get())===raw)return true}return false};
/* ---------- تقسيم الأمر لأجزاء حسب المدة ---------- */
CORE.partsN=(sec,sel)=>(!sel||sel==='auto')?Math.max(1,Math.ceil((+sec||30)/45)):Math.max(1,+sel||1);
CORE.partRange=(sec,n,k)=>[Math.round((+sec||30)*k/n),Math.round((+sec||30)*(k+1)/n)];

/* ---------- كتالوج الاختيارات ---------- */
CORE.GENRES=[['real','واقعي','حدث حقيقي القلب فيه إنساني وتفاصيله من الحياة'],['horror','رعب','توتر بطيء وصمت وصوت مفاجئ، والخوف من المجهول أكبر من المشهد المرعب'],['scifi','خيال علمي','فكرة علمية واحدة واضحة وعالم متماسك وتأثيرها على الإنسان'],['comedy','كوميدي','مفارقة وتصعيد وإيقاع سريع وخاتمة مفاجئة'],['fantasy','فانتازي','عالم له قواعد سحر ثابتة وإحساس بالدهشة'],['drama','دراما','صراع داخلي وقرار صعب وعواطف صادقة بلا مبالغة'],['mystery','غموض وتشويق','سؤال مفتوح وأدلة تتكشف تدريجيًا وتحوّل في الآخر'],['crime','جريمة','دافع وأدلة وكشف'],['action','أكشن','حركة واضحة الاتجاه وإيقاع قطع سريع وتصاعد'],['romance','رومانسي','لحظات صغيرة صادقة وشوق وتفاصيل'],['history','تاريخي','دقة في الزمن والمكان وأثر الحدث على الناس'],['edu','تعليمي','فكرة واحدة في كل مشهد وتبسيط بدون سطحية']];
CORE.VISUALS=[
 ['real','واقعي','real','تصوير واقعي طبيعي وإضاءة حقيقية وجلد وخامات حقيقية'],
 ['cine','سينمائي احترافي','real','سينمائي: عدسات واسعة وعمق ميدان ضيق وإضاءة درامية وتدرج لوني فيلمي'],
 ['doc','وثائقي','real','وثائقي: كاميرا محمولة هادئة ولقطات تغطية ومقابلات طبيعية'],
 ['hand','كاميرا محمول','real','كاميرا موبايل محمولة بحركة بشرية خفيفة وإضاءة متاحة'],
 ['3d','أنيميشن 3D','anim','رسوم ثلاثية الأبعاد بجودة أفلام الأنيميشن العالمية وخامات وإضاءة ناعمة'],
 ['2d','كارتون 2D','anim','رسوم ثنائية الأبعاد بخطوط واضحة وألوان مسطحة وحركة معبّرة'],
 ['anime','أنيمي','anim','أسلوب أنيمي ياباني بخطوط حادة وتعابير مبالغ فيها وخلفيات مرسومة'],
 ['handdrawn','رسم يدوي','anim','رسم يدوي بخطوط حية وتفاصيل غير مثالية عن قصد'],
 ['water','ألوان مائية','anim','ألوان مائية شفافة وحواف ناعمة وانسياب لوني'],
 ['stop','ستوب موشن','craft','ستوب موشن: حركة متقطعة بـ12 إطار في الثانية، وخامات حقيقية ظاهرة، وبصمات أصابع خفيفة'],
 ['clay','صلصال','craft','صلصال: خامة عجين ظاهرة وبصمات وحركة متقطعة، وتعابير وجه تتشكل بين اللقطات'],
 ['puppet','دمى قماش','craft','دمى قماش بخياطة وألياف ظاهرة وحركة مفصلية'],
 ['paper','ورق مقصوص','craft','ورق مقصوص بطبقات وظلال بين الطبقات وحركة مسطحة'],
 ['sand','رمل','craft','رسم بالرمل: خطوط تتشكل وتتحول من مشهد لمشهد'],
 ['motion','موشن جرافيك','graphic','موشن جرافيك: أشكال وخطوط ونصوص متحركة بإيقاع، بدون ممثلين'],
 ['white','وايت بورد','graphic','وايت بورد: يد ترسم على سبورة بيضاء بقلم، ويتشكل الرسم مع الكلام'],
 ['info','إنفوجرافيك متحرك','graphic','إنفوجرافيك: أرقام ورسوم بيانية وأيقونات تظهر تباعًا'],
 ['typo','تايبوجرافي','graphic','كلمات متحركة هي الصورة نفسها، خط وحركة تعبّر عن المعنى'],
 ['maps','خرائط متحركة','graphic','خرائط متحركة: مسارات وحدود وتكبير على أماكن مع تسميات واضحة'],
 ['comic','كوميك','art','صفحات كوميك: إطارات وفقاعات كلام وخطوط سميكة'],
 ['shadow','ظلال','art','مسرح ظلال: أشكال سوداء على خلفية مضيئة'],
 ['neon','نيون','art','إضاءة نيون ملونة وسطوح لامعة وليل'],
 ['bw','أبيض وأسود كلاسيك','art','أبيض وأسود بتباين عالٍ وحبيبات فيلم قديم'],
 ['pencil','قلم رصاص','art','رسم قلم رصاص بتظليل وخطوط ورق'],
 ['oil','لوحات زيتية','art','لوحات زيتية بضربات فرشاة ظاهرة'],
 ['pixel','بكسل','art','بكسل آرت بألوان محدودة وحركة إطارات قليلة']];
CORE.LANGS=[['eg','عامية مصرية','العامية المصرية الطبيعية كما يتكلم الناس، بدون تكلف'],['fusha','فصحى','فصحى سليمة جميلة بإيقاع يُقرأ بصوت عالٍ'],['simple','فصحى مبسطة','فصحى سهلة قريبة من الناس بدون ألفاظ معقدة'],['gulf','خليجي','لهجة خليجية طبيعية'],['shami','شامي','لهجة شامية طبيعية'],['maghrebi','مغربي','لهجة مغاربية طبيعية'],['mix','مزيج','السرد بالفصحى المبسطة والحوار بالعامية المصرية'],['silent','بدون حوار (صامت)','عمل صامت تمامًا: لا حوار ولا تعليق صوتي إطلاقًا، والحكي بالصورة والصوت الطبيعي والموسيقى فقط، وأي نص مكتوب يكون عنوانًا قصيرًا جدًا']];
CORE.SATIRE=[['none','بدون سخرية',''],['light','سخرية خفيفة (مقترحة)','سخرية خفيفة وذكية في مواضع قليلة بتعليق طريف، بدون ما تكسر جدية الموضوع، وبدون سخرية من ضحايا أو معتقدات أو مرض أو وفاة'],['mid','سخرية متوسطة','سخرية ظاهرة وخفيفة الدم في أغلب المقاطع، بدون إهانة، وتختفي تمامًا في المواضيع الحساسة']];
CORE.VOICES=[['storyteller','الحكّاء الشعبي','راوي قاعد قدامك: جمل قصيرة وسؤال للمشاهد ورجوع للحكاية'],['detective','المحقق الهادئ','عرض أدلة واحدًا ورا واحد، وتمييز «اللي نعرفه» من «اللي ما نعرفوش»'],['friend','الصديق الذكي','كلام بسيط وطريف يشرح الصعب كأنه بيحكيه لصاحبه'],['thriller','السينمائي المتوتر','مشاهد قصيرة وحواس وقطع مفاجئ وذروة'],['wit','الساخر الذكي','ملاحظات حادة وخفيفة الدم'],['doc','الوقور الوثائقي','تأمل وهدوء وجمل ثقيلة المعنى وإيقاع بطيء'],['sales','المقنع التجاري','يبدأ من مشكلة الجمهور بكلامه هو وينتهي بدعوة واضحة'],['mine','أسلوبي المحفوظ','مزيج أحمد خالد توفيق (سخرية حزينة وذكاء) وستيفن كنج (توتر وتفاصيل بشرية) ومصطفى محمود (تأمل ودهشة)'],['custom','أسلوب مخصص','يتقلد عينة نص بيلصقها المستخدم']];
CORE.TEAM={song:'شاعر أغاني محترف، وملحن وموزّع، ومهندس صوت، ومخرج كليب، ومدير تصوير، ومصمم إضاءة، ومونتير',
 film:'سيناريست، وكاتب محتوى عالمي، ومخرج، ومصمم كادرات وزوايا (خبير حجم اللقطة وزاوية وارتفاع الكاميرا والعدسة ومكان الشخصيات في الكادر واتجاه الشاشة وقاعدة الـ180 درجة)، وخبير تحريك كاميرا (نوع الحركة وسرعتها ومسارها وبدايتها ونهايتها وتحفيزها بالدراما)، ومدير تصوير، ومصمم إضاءة، ومونتير، ومهندس صوت',
 ad:'كاتب إعلانات عالمي، ومصمم عالمي، ومخرج، ومدير تصوير، ومونتير، ومهندس صوت، ومعلّق صوتي'};
CORE.WRITING=`دستور الكتابة (إلزامي): اكتب كأفضل كاتب محتوى ومعد في العالم، بصوت كاتب واحد ثابت، وبكلام يتقال بصوت عالٍ ويبان إن إنسانًا كتبه. جمل متفاوتة الطول. تفاصيل محددة (أرقام، أسماء، أماكن، حواس) بدل العموميات. ممنوع: المقدمات العامة («في عالم يتسارع»، «لا شك أن»)، والخاتمة التلخيصية («في الختام»)، و«دعونا نغوص/نستكشف»، وتكرار صيغة «ليس كذا بل كذا»، والثلاثيات المتماثلة، والتعداد النقطي داخل السرد، وعبارات إنشائية فارغة، وتكرار نفس بداية الفقرات. ابدأ بهوك قوي، وكل مقطع ينتهي بجملة تشد للي بعده.`;
CORE.pick=(list,k)=>list.find(x=>x[0]===k)||list[0];
CORE.opts=(list,sel)=>list.map(x=>`<option value="${x[0]}"${x[0]===sel?' selected':''}>${CORE.esc(x[1])}</option>`).join('');
CORE.directorPrompt=(what,field,lang,text,team)=>`أنت مخرج محترف وبتقود الفريق العالمي (${team||'كاتب، مصور، مونتير، مهندس صوت'}) وبتحط اللمسة الأخيرة قبل التنفيذ. الشغل: ${what}. المجال: ${field}.
الخطوة 1: اختار بنفسك الفريق العالمي المناسب للمجال ده والنوع والنبرة: 2 أو 3 مخرجين، ولكل دور تاني في الفريق (الكاتب، مدير التصوير، المونتير، مهندس الصوت، والباقي حسب الحاجة) اسم واحد مشهور عالمياً في المجال ده. اكتب اسم كل واحد وفي سطر واحد قاعدة من أسلوبه تنفع هنا (الإيقاع، حجم اللقطة، الصمت، المونتاج، بناء التشويق، الصوت). أسماء حقيقية معروفة بأسلوبها بس، ولو مش متأكد من معلومة قول كده. خد المبدأ بس، من غير ما تقلّد مشاهد أو أعمال بعينها.
الخطوة 2: طبّق مبادئ الفريق كله كلمسة أخيرة على الاسكريبت: هوك قوي في أول 3 ثواني، إيقاع وقص الجمل الطويلة، ترتيب المعلومات والتشويق، مواضع الصمت، نهاية قوية. متغيّرش المعلومات ولا الحقائق، ومستوى اللغة يفضل: ${lang}.
الخطوة 3: ارجع بالآتي بالترتيب: (أ) الفريق اللي اخترته (الاسم، الدور، السبب). (ب) أهم 5 تعديلات إخراجية، كل واحدة «بدّل كذا بكذا» مع السبب في سطر. (ج) الاسكريبت الموحد النهائي لأداة التنفيذ، داخل بلوك كود واحد.
صيغة الاسكريبت الموحد: كل لقطة سطر واحد بالضبط: التعليق | كلمات بحث إنجليزي (2 إلى 4 كلمات، لقطة حقيقية ممكن تتصور) | نص قصير على الشاشة (5 كلمات بالكتير، أو سيبه فاضي). بدون ترقيم، وممنوع علامة | جوه أي خانة. اللقطة جملة أو جملتين (حوالي 3 إلى 7 ثواني). لو اللقطة مفيهاش لقطة جاهزة حقيقية (خيالي، تاريخي، خريطة، رسم، وايت بورد)، اكتب في الخانة التانية: DRAW: ووصف الرسمة بالإنجليزي.
بدون خيارات متعددة وبدون كلام عام. ${CORE.WRITING}

الشغل:
"""
${text}
"""`;
/* كاتب محتوى عالمي: مبادئ كتّاب ومخرجين معروفين حسب النوع (المبدأ فقط، ممنوع نسخ مشاهد أو جمل) + حتمية الهوك */
CORE.WREF={
 horror:'رعب: هيتشكوك (التشويق من الترقب مش من المشهد المرعب)، جون كاربنتر (كادر عريض وموسيقى بسيطة تخوّف)، ويس كرافن (سخرية سوداء وخلط أنواع)، جوردان بيل (الرعب كتعليق اجتماعي)، روبرت إيجرز (تفاصيل تاريخية وصمت ثقيل)؛ ومن الكتّاب ستيفن كينج وأحمد خالد توفيق',
 scifi:'خيال علمي: كوبريك (صورة باردة وفكرة كبيرة)، كاميرون (عالم ملموس وعاطفة)، فيلنوف (إيقاع بطيء وحجم ضخم)، أليكس جارلاند (فكرة واحدة وأثرها على الإنسان)، دوجلاس آدمز (سخرية)؛ والفكرة وحدها لا تكفي، لازم شخصية تدفع ثمنها',
 fantasy:'فانتازيا: ديل تورو (وحوش بقلب إنساني)، تيم بيرتون (غرابة بصرية حنونة)، بيتر جاكسون (عالم متماسك وخرائط ورحلة)، ميازاكي (سكون وسط السحر)، تيري جيليام (خيال فوضوي ساخر)',
 comedy:'كوميديا: شابلن وكيتون (الكوميديا من الجسد والموقف)، جاك تاتي (جاج بصري وصمت)، مل بروكس (المبالغة والمحاكاة الساخرة)، بيلي وايلدر (حوار حاد ومفارقة)، إدجار رايت (إيقاع ومونتاج مضبوط)، تايكا وايتيتي (دفء وعفوية)، وس أندرسون (تناسق وجمود ساخر)',
 mystery:'غموض وتشويق وجريمة: هيتشكوك (المعلومة عند المشاهد قبل الشخصية)، الإخوان كوين (سخرية وصدفة قاسية)، فينشر (دقة وبرود)، بارك تشان-ووك (انتقام بصري أنيق)، رايان جونسون (لغز عادل للمشاهد)، أصغر فرهادي (سر أخلاقي يكبر)؛ ومن الكتّاب أجاثا كريستي وأحمد مراد',
 ad:'إعلان: ريدلي سكوت (كادر سينمائي في ٦٠ ثانية)، جوناثان جليزر (صورة واحدة لا تُنسى)، ميشيل جوندري وسبايك جونز (فكرة بصرية غريبة وبسيطة)، وس أندرسون (تناسق وألوان)؛ ومن الكتّاب ديفيد أوجيلفي (عنوان بحقيقة محددة)، وجاري هالبرت (كلام واحد لواحد بسطر أول قوي)، وجوزيف شوجرمان (كل جملة تجر اللي بعدها)، ويوجين شوارتز (اعرف وعي الجمهور بالمشكلة)، وبيل برنباخ (فكرة واحدة بسيطة وذكية)، ودان فيدن («Just Do It»)',
 clip:'فيديو كليب: ميشيل جوندري وسبايك جونز (حيلة بصرية بسيطة وفكرة غريبة)، هايب ويليامز (لون وكادر عريض)، كريس كننجهام (غرابة وإيقاع)، هيرو موراي (لقطة طويلة وسريالية هادئة)، رومان جافراس (حشود وتوتر)، يوناس أوكرلوند (حدة وصدمة)'};
CORE.WRITER=(g,kind)=>{const r=CORE.WREF[kind==='ad'?'ad':kind==='clip'?'clip':g]||'';
 return `\nكاتب المحتوى العالمي: اشتغل بمبادئ كبار الكتّاب والمخرجين دول من غير ما تنسخ مشهد أو جملة من شغلهم${r?' ('+r+')':''}.\nحتمية الهوك: أول سطر في الرد لازم يكون «الهوك: …» وبعده نوعه بين قوسين (سؤال / رقم صادم / مفارقة / سر / مشهد). الهوك ده أول 3 ثواني في الفيديو. لو الرد من غير الهوك الأول، ارجع اكتبه من الأول.`};
CORE.teamReview=(what,team,text)=>`أنت فريق محترف: ${team}. راجع الشغل ده (${what}) كل واحد من منظور تخصصه، وارجع بالآتي بالترتيب: (1) حكم واحد قاطع: جاهز / يحتاج تعديل. (2) أهم 5 تعديلات محددة، كل تعديل بصيغة «بدّل كذا بكذا» مع السبب في سطر. (3) النسخة المعدّلة كاملة. بدون خيارات متعددة وبدون كلام عام. ${CORE.WRITING}\n\nالشغل:\n"""\n${text}\n"""`;
/* سجل نسخ: نافذة جاهزة */
/* ♻️ رجّع لقطة واحدة من نسخة قديمة من غير ما يتغيّر باقي الشغل */
CORE.shotPick=function(st,ts,done){const x=st.hist().find(h=>h.ts==ts);if(!x)return;const old=JSON.parse(x.raw).shots||[],P=st.get(),cur=P.shots||[],key=s=>[(s.desc||'').trim(),(s.cam||'').trim(),s.dur].join('|'),have=new Set(cur.map(key));
 let o=$('shPick');if(o)o.remove();o=document.createElement('div');o.id='shPick';o.style.cssText='position:fixed;inset:0;z-index:99;background:#000c;display:flex;align-items:flex-end';
 o.innerHTML='<div style="background:#0f172a;border:1px solid #10b981;border-radius:16px 16px 0 0;width:100%;max-height:80vh;overflow:auto;padding:12px;color:#fff"><b>♻️ رجّع لقطة من النسخة دي</b><div class="m" style="margin:4px 0 8px">اللقطة بترجع مكانها القديم بكل خاناتها وصورها، وباقي اللقطات زي ما هي. 🟢 = مش موجودة دلوقتي (غالبًا دي اللي اتمسحت).</div>'+
  old.map((s,i)=>'<div style="border-top:1px dashed #334155;padding:8px 0;display:flex;gap:8px;align-items:center"><div style="flex:1;font-size:13px">'+(have.has(key(s))?'⚪':'🟢')+' <b>لقطة '+(i+1)+'</b> • '+(s.dur||'')+'ث<br>'+CORE.esc((s.desc||'').slice(0,90))+'</div><button class="b g" data-pi="'+i+'">رجّعها</button></div>').join('')+'<button class="b" data-a="x" style="width:100%;margin-top:10px">إغلاق</button></div>';
 document.body.appendChild(o);o.onclick=e=>{const t=e.target;if(t===o||t.dataset.a==='x'){o.remove();return}if(t.dataset.pi===undefined)return;const i=+t.dataset.pi,s=JSON.parse(JSON.stringify(old[i]));
  if(have.has(key(s))&&!confirm('اللقطة دي موجودة دلوقتي. تضيف نسخة تانية منها؟'))return;st.snap('قبل ترجيع لقطة',true);const at=Math.min(i,cur.length);cur.splice(at,0,s);P.shots=cur;if('focus' in P)P.focus=at;st.save();o.remove();done&&done();CORE.toast('♻️ رجعت لقطة '+(at+1)+' مكانها ✓',4000)}};
CORE.histBox=function(st,onRestore){const l=st.hist();let o=$('coreHist');if(o)o.remove();o=document.createElement('div');o.id='coreHist';o.style.cssText='position:fixed;inset:0;z-index:98;background:#000c;display:flex;align-items:flex-end';
 o.innerHTML='<div style="background:#0f172a;border:1px solid #38bdf8;border-radius:16px 16px 0 0;width:100%;max-height:75vh;overflow:auto;padding:12px;color:#fff"><b>🕘 سجل النسخ</b><div class="m" style="margin:4px 0 8px">بيتحفظ لوحده. الاسترجاع بيحفظ الحالي الأول.</div><button class="b g" data-a="now" style="width:100%">📸 احفظ نسخة دلوقتي</button>'+
 (l.length?l.map(m=>'<div style="border-top:1px dashed #334155;margin-top:8px;padding-top:8px;display:flex;gap:8px;align-items:center"><div style="flex:1;font-size:13px">'+new Date(m.ts).toLocaleString('ar-EG',{dateStyle:'short',timeStyle:'short'})+' • '+CORE.esc(m.why||'')+'</div>'+((()=>{try{return (JSON.parse(m.raw).shots||[]).length&&st.get().shots?'<button class="b" data-sh="'+m.ts+'">♻️ لقطة</button>':''}catch(e){return ''}})())+'<button class="b" data-r="'+m.ts+'">استرجع</button></div>').join(''):'<div class="m">لسه مفيش نسخ.</div>')+'<button class="b" data-a="x" style="width:100%;margin-top:10px">إغلاق</button></div>';
 document.body.appendChild(o);o.onclick=async e=>{const t=e.target;if(t===o||t.dataset.a==='x'){o.remove();return}if(t.dataset.a==='now'){t.disabled=true;const ok=await st.snap('يدوي',true)===true;CORE.histBox(st,onRestore);CORE.toast(ok?'اتحفظت ✓':'⚠️ النسخة ما اتحفظتش: مساحة الجهاز مليانة. خد نسخة ملف من الصفحة الرئيسية',ok?2200:9000);return}
  if(t.dataset.sh){o.remove();CORE.shotPick(st,t.dataset.sh,onRestore);return}
  if(t.dataset.r&&confirm('ترجع للنسخة دي؟')){if(await st.restore(t.dataset.r)){o.remove();onRestore&&onRestore();CORE.toast('اترجعت ✓')}}}};
})();

/* ================= 👥 مكتبة مشتركة: الشخصيات والأماكن ومراجع الكادر ================= */
(function(){
const C=window.CORE,esc=C.esc,LK='hs_lib';
const DIALECTS=[['','نفس لغة العمل'],['eg','مصري'],['fusha','فصحى'],['gulf','خليجي'],['shami','شامي'],['maghrebi','مغربي'],['iraqi','عراقي'],['sudani','سوداني'],['en','إنجليزي'],['custom','أخرى (اكتبها في الأداء)']];
const ANGLES=[['front','من الأمام'],['q34','ثلاثة أرباع'],['side','جانبي'],['back','من الخلف'],['wide','عام واسع'],['ots','من فوق الكتف'],['top','من فوق']];
C.DIALECTS=DIALECTS;C.ANGLES=ANGLES;
function load(){try{return Object.assign({chars:[],places:[],props:[],frames:[]},JSON.parse(localStorage.getItem(LK)||'{}'))}catch(e){return {chars:[],places:[],props:[],frames:[]}}}
C.lib=load();
const ready=C.restoreBig(LK).then(raw=>{if(!raw)return;try{C.lib=Object.assign({chars:[],places:[],props:[],frames:[]},JSON.parse(raw));C._castR&&C._castR()}catch(e){}});
C.libSave=function(){C.typed(LK,()=>C.persist(LK,JSON.stringify(C.lib)));try{localStorage.setItem('hs_lib_dirty','1');localStorage.setItem('hs_lib_mod',String(Date.now()))}catch(e){}return true};
C.libReady=()=>ready;
C.libImport=async function(force){const o=await C.oldStudio();let n=0;
 (o.chars||[]).forEach(c=>{if(c.vo||!c.name)return;if(C.lib.chars.some(x=>x.oid===c.id||x.name===c.name))return;C.lib.chars.push({id:'c'+Date.now()+n,oid:c.id,name:c.name,look:c.ar||'',voice:c.voiceAr||'',dialect:'',tone:c.toneAr||'',img:c.img||''});n++});
 (o.places||[]).forEach(p=>{if(!p.name||C.lib.places.some(x=>x.name===p.name))return;C.lib.places.push({id:'p'+Date.now()+n,name:p.name,desc:p.ar||'',img:p.img||''});n++});
 (o.props||[]).forEach(p=>{if(!p.name||C.lib.props.some(x=>x.name===p.name))return;C.lib.props.push({id:'r'+Date.now()+n,name:p.name,desc:p.ar||'',img:p.img||''});n++});
 if(n)C.libSave();if(force)C.toast(n?'اتنقل '+n+' من الاستوديو القديم ✓':'مفيش جديد في الاستوديو القديم');return n};
if(!C.lib.chars.length&&!C.lib.places.length&&!localStorage.getItem('hs_lib_imp')){try{localStorage.setItem('hs_lib_imp','1')}catch(e){}C.libImport(false).then(n=>{if(n&&C._castR)C._castR()})}
/* ⭐ شخصيات محفوظة: عمو فهيم ودكتور إتش + كل مكتبة الاستوديو القديم */
const SAVED=[
 {id:'saved_fahim',rx:/فهيم/,name:'عمو فهيم',look:'رجل مصري مسن بصديري تقليدي ونظارة',voice:'صوت رجل مصري مسن (نحو 70 سنة)، خشن دافئ قليلًا، درجة منخفضة إلى متوسطة، إيقاع متمهل ويزداد حماسًا في الكوميديا، لهجة قاهرية شعبية',voiceEn:'elderly Egyptian man (about 70), slightly raspy and warm, low-to-medium pitch, unhurried pace that gets more animated in comedy, Cairo street accent',dialect:'eg',tone:'نبرة مصرية فضولية ومتحمسة'},
 {id:'saved_drh',rx:/[إا]تش|dr\.?\s*\/?\s*h\b|^(دكتور|د\.?)(\s*هشام)?$|الصيدلي/i,name:'دكتور إتش',look:'صيدلي شاب بالبالطو الأبيض ونظارة',voice:'صوت رجل مصري (نحو 40 سنة)، واضح ودافئ، درجة متوسطة، إيقاع هادئ وساخر بخفة، لهجة قاهرية مثقفة',voiceEn:'Egyptian man in his forties, clear and warm, medium pitch, calm lightly sarcastic pace, educated Cairo accent',dialect:'eg',tone:'نبرة ذكية دافئة وساخرة بخفة'}];
const blobData=async b=>{try{return await C.shrinkImg(b,720)}catch(e){return ''}};
const oldImgs=id=>new Promise(r=>{try{const q=indexedDB.open('studio_charimg');q.onupgradeneeded=()=>{try{q.transaction.abort()}catch(e){}};q.onerror=()=>r([]);q.onsuccess=()=>{const d=q.result;try{const g=d.transaction('imgs').objectStore('imgs').get(id);g.onsuccess=()=>{d.close();r(g.result||[])};g.onerror=()=>{d.close();r([])}}catch(e){d.close();r([])}}}catch(e){r([])}});
C.savedImport=async function(){await ready;
 let old=[];try{old=JSON.parse(localStorage.getItem('studio_charlib_v1')||'[]')}catch(e){}
 const cur=(await C.oldStudio()).chars||[];
 const src=old.concat(cur).filter(o=>o&&o.name&&!o.vo);
 const todo=SAVED.map(d=>({d,o:src.find(o=>d.rx.test(o.name.trim()))}));
 src.forEach(o=>{if(!SAVED.some(d=>d.rx.test(o.name.trim()))&&old.includes(o))todo.push({o})});
 for(const {d,o} of todo){const name=d?d.name:o.name.trim();
  let c=C.lib.chars.find(x=>d?(x.id===d.id||d.rx.test((x.name||'').trim())):(x.name||'').trim()===name);
  if(!c){c={id:d?d.id:'saved_'+(o.lib||o.id||Date.now()),name};C.lib.chars.push(c)}
  c.saved=true;
  const v=o?{look:o.ar,voice:o.voiceAr,voiceEn:o.voice,tone:o.toneAr}:{};
  ['look','voice','voiceEn','dialect','tone'].forEach(k=>{if(!c[k])c[k]=v[k]||(d&&d[k])||''});
  if(!c.img&&o){const a=o.lib?await oldImgs(o.lib):[];c.img=(a[0]&&a[0].blob?await blobData(a[0].blob):'')||o.img||''}}
 C.libSave();C._castR&&C._castR();return todo.length};
if(!localStorage.getItem('hs_saved_v1'))C.savedImport().then(()=>{try{localStorage.setItem('hs_saved_v1','1')}catch(e){}});
C.shrinkImg=(file,max)=>new Promise(r=>{const im=new Image(),u=URL.createObjectURL(file);im.onload=()=>{const k=Math.min(1,(max||640)/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);const d=c.toDataURL('image/jpeg',.78);if(max>=1024&&file.size<40e6&&/^image\/(jpeg|png|webp)$/.test(file.type||'')){if(C.origs.size>60)C.origs.delete(C.origs.keys().next().value);C.origs.set(d,file);C.origN=(C.origN||0)+1}r(d)};im.onerror=()=>r('');im.src=u});
/* العمل بيشيل نسخة خفيفة من الصورة، والأصل بجودته بيروح «ملفات العمل» (files.js) ويتبعت هو للتوليد. مش موجود؟ الخفيفة */
C.origs=new Map();const srcOf=new WeakMap();
/* الصورة بتاخد لحظة لحد ما تتقري. قبلها: const at=C.liveShot(s)، وبعدها at() بترجّع نفس اللقطة في نفس العمل، أو null لو العمل اتبدّل أو اللقطة اتمسحت */
C.liveShot=s=>{const g=C._page,P=g.st.get(),w=P.wid,sid=s&&s.sid;return ()=>{const Q=g.st.get(),L=Q&&Q.shots||[];if(!s||w&&Q.wid!==w||!w&&Q!==P)return null;return L.includes(s)?s:sid&&L.find(x=>x.sid===sid)||null}};
/* حفظ الأصل: عملية لوحدها مربوطة بالعمل واللقطة (أو المشهد) من لحظة ما الصورة اتحطت، فتبديل العمل ما بيلغيهاش. رسالة النجاح بعد التأكيد بس
   L = [[الصورة, {role, sid أو sc أو label}]] */
C.keepOrig=async(L,msg,ms)=>{const g=C._page,P=g.st.get();if(!P.wid)P.wid=C.uid('w');const R=await Promise.all(L.map(([d,o])=>window.WF&&WF.keep?WF.keep(P,g.ns,d,o):null)),bad=R.filter(x=>x===false).length,no=R.filter(x=>x===null).length;
 C.toast(bad?'⚠️ الصورة اتحطت بنسخة خفيفة، بس الأصل'+(bad>1?' ('+bad+')':'')+' ما اتحفظش. فضّي مساحة وارفعها تاني':no?msg+' (نسخة خفيفة بس: الأصل أكبر من 40 ميجا أو نوعه مش مدعوم)':msg,bad||no?7000:ms);return !bad};
C.sidOf=s=>s.sid||(s.sid=C.uid('s'));
C.SWAP='⚠️ العمل اتبدّل والصورة بتترفع، فما اتحطتش في أي مكان. افتح عملها وارفعها تاني';
C.fullOf=async f=>{const d=f&&srcOf.get(f);if(!d)return f;try{const b=C.origs.get(d)||(window.WF&&WF.orig?await WF.orig(d):null);if(!b)return f;const t=b.type||'image/jpeg';return new File([b],f.name.replace(/\.[a-z0-9]+$/i,'')+'.'+t.split('/')[1].replace('jpeg','jpg'),{type:t})}catch(e){C.log&&C.log('full image',e);return f}};
const T={chars:['👤 الشخصيات','شخصية'],places:['📍 الأماكن','مكان'],props:['🧰 الأشياء والصور','شيء أو صورة'],frames:['🖼️ مراجع الكادر','مرجع كادر']};
const get=(t,id)=>(C.lib[t]||[]).find(x=>x.id===id);
/* اختيارات العمل. العنصر اللي مش في المكتبة دلوقتي (لسه بتتحمّل، أو جهاز تاني) ما بيظهرش في القوايم، بس ربطه بيفضل في العمل ويرجع لوحده.
   بيتشال بس لما هو يمسحه من المكتبة والعمل مفتوح، أو يضغط «شيل الربط» */
const KS=['chars','places','props','frames'],lost=(o,k)=>(o[k]||[]).filter(id=>!get(k,id));
C.castLost=P=>KS.flatMap(k=>lost(P.cast||{},k).map(id=>[k,id]));
C.castDrop=(P,k,id)=>{const o=P&&P.cast;if(o&&o[k])o[k]=o[k].filter(x=>x!==id)};
C.selOf=P=>{const o=P.cast=P.cast||{};KS.forEach(k=>{o[k]=o[k]||[]});o.ver=o.ver||{};if(!KS.some(k=>lost(o,k).length))return o;
 return new Proxy(o,{get(o,k){if(!KS.includes(k))return o[k];const a=o[k].filter(id=>get(k,id));Object.defineProperty(a,'push',{value:(...x)=>{o[k]=o[k].concat(x);return Array.prototype.push.apply(a,x)}});return a},
  set(o,k,v){o[k]=KS.includes(k)?lost(o,k).filter(id=>!v.includes(id)).concat(v):v;return true}})};
const dn=k=>C.pick(DIALECTS,k)[1];
/* ✏️ تغييرات العمل ده بس: P.cast.ov=[{id,who:'chars:ID',sc:'' العمل كله أو رقم المشهد,text,pk}]. المكتبة ما بتتغيرش.
   pk موجودة = اللبس بالاختيار: [{g:'قطعة من لبسه',s:'off'|'on',t:'البديل'}] و{x:1,s,t} لقطعة مكتوبة. ساعتها text ما بيتفهمش منه لبس */
C.ovPick=o=>!!(o&&Array.isArray(o.pk)&&/^chars:/.test(o.who||''));
C.ovTxt=o=>{const tx=String(o&&o.text||'').trim();if(!C.ovPick(o))return tx;const L=o.pk.map(q=>{const t=String(q.t||'').trim();return q.s==='off'?(q.x?t&&'من غير '+t:'من غير '+q.g):q.s==='on'&&t?(q.x?'لابس كمان '+t:'لابس '+t+' بدل '+q.g):''}).filter(Boolean);return [tx,L.join('، ')||tx&&'اللبس زي ما هو'].filter(Boolean).join('، ')};
/* التغييرات اللي ماشية على اللقطة: بتاعة العمل كله الأول، وبعدها بتاعة المشهد */
C.ovObjs=(P,who,s)=>{const L=C.ovList(P).filter(o=>o.who===who&&(!o.sc||s&&s.sc!=null&&String(s.sc)===String(o.sc)));return L.some(C.ovPick)?L.filter(o=>!o.sc).concat(L.filter(o=>o.sc)):L};
C.ovList=P=>((P&&P.cast&&P.cast.ov)||[]).filter(o=>o&&C.ovTxt(o)&&o.who&&get(o.who.split(':')[0],o.who.split(':')[1]));
/* المحصلة النهائية للاختيارات بعد ما المشهد يغلب العمل كله: [{g:'الأصل',t:'البديل'}]. مصدر واحد للبرومبت والنص والبصمة، عشان اختيار اتلغى ما يفضلش له أثر.
   split/same من scheme.js (فهم أسماء القطع). البصمة بتستعمل النص الخام من غيرهم */
C.ovNet=(objs,split,same)=>{let N=[];const eq=(a,b)=>a===b||!!(a&&b&&same&&same(a,b)),at=g=>N.find(e=>e.t&&e.t===g)||N.find(e=>e.g&&e.g===g)||N.find(e=>e.t&&eq(e.t,g)),sp=t=>split?split(t):[t];
 objs.filter(C.ovPick).forEach(o=>{/* اختيارات التغيير الواحد على نفس اللبس: كل واحد بيمسك قطعته الأول، وبعدها يتطبّقوا مع بعض */
  const J=o.pk.map(q=>{const t=String(q.t||'').trim(),on=q.s==='on',g=q.x?(on?'':t):q.g;return on&&!t||!on&&(q.s!=='off'||!g)?null:{on,g,t,x:q.x?1:0,e:g?at(g):null}}).filter(Boolean),last=[];
  J.forEach(q=>{let e=q.e;if(q.g&&!e){e={g:q.g,t:'',x:q.x};N.push(e)}if(!q.on){e.t='';return}const T=sp(q.t);if(e){e.t=T.shift();last.push(e)}T.forEach(t=>{const n={g:'',t,x:0};N.push(n);last.push(n)})});
  /* نفس القطعة مرتين = مرة واحدة، والأحدث هي اللي بتفضل */
  const seen=new Set();[...N.filter(e=>!last.includes(e)),...last].reverse().forEach(e=>{if(!e.t)return;if(seen.has(e.t))e.t='';else seen.add(e.t)});
  N=N.filter(e=>e.t||e.g);const back=N.filter(e=>!e.t&&N.some(n=>!n.g&&n.t===e.g));if(back.length){const T=new Set(back.map(e=>e.g));N=N.filter(e=>!(T.has(e.g)&&!e.t)&&!(!e.g&&T.has(e.t)))}});return N};
C.ovFor=(P,who,s)=>{const O=C.ovObjs(P,who,s);if(!O.some(C.ovPick))return O.map(C.ovTxt).join('، ');const n=O.map(o=>String(o.text||'').trim()).filter(Boolean),w=(C.ovNetFix||C.ovNet)(O).map(e=>e.t?(e.g?'لابس '+e.t+' بدل '+e.g:'لابس كمان '+e.t):'من غير '+e.g);return n.concat(w.length?w:n.length?['اللبس زي ما هو']:[]).join('، ')};
const ovd=(P,c,s)=>{const O=c?C.ovObjs(P,'chars:'+c.id,s):[];return O.length?Object.assign({},c,{_ov:C.ovFor(P,'chars:'+c.id,s),_ovs:O}):c};C.ovd=ovd;
/* تغييرات لقطة واحدة: الشخصيات والأماكن اللي فيها، والأشياء المذكورة */
C.ovAt=(P,i)=>{const s=P&&P.shots&&P.shots[i];if(!s||!C.ovList(P).length)return'';let r={chars:[],places:[]};try{r=C.shotCast(P,s)}catch(e){}const tx=[s.desc,s.start,s.act,s.sec2,s.end,s.props].join(' '),out=[],add=(t,x)=>{const v=C.ovFor(P,t+':'+x.id,s);if(v)out.push(x.name+': '+v)};
 r.chars.forEach(x=>add('chars',x));r.places.forEach(x=>add('places',x));(P.cast.props||[]).map(id=>get('props',id)).filter(x=>x&&x.name&&tx.includes(x.name)).forEach(x=>add('props',x));return out.join('، ')};
/* بعد أي ضغطة في الكارت: القسم اللي هو جواه يفضل مفتوح، وفي نفس المكان على الشاشة */
C.ovDraw=sel=>{const a=document.getElementById('ovCard'),y=a?a.getBoundingClientRect().top:null;C._castR&&C._castR();setTimeout(()=>{const c=document.getElementById('ovCard');if(!c)return;for(let e=c;e;e=e.parentElement)if(e.tagName==='DETAILS')e.open=true;if(y!=null)window.scrollBy(0,c.getBoundingClientRect().top-y);const q=sel&&[...c.querySelectorAll(sel)].pop();if(q)q.focus()},60)};
/* 👕 اختيار اللبس بالقطعة: زي ما هي / قلعها / لابس بدلها */
C.ovPickUI=function(P,o){if(!/^chars:/.test(o.who||'')||!C.wearItems||!get('chars',o.who.slice(6)))return '';const S='margin:0;flex:1;min-width:0',nt=t=>`<div class="m" style="font-size:12px">${t}</div>`;
 if(!C.ovPick(o))return `<button class="b" data-ovm="on:${o.id}" style="width:100%">👕 اختار اللبس بالقطعة</button>`;
 const L=C.wearItems(P,o),at=(q,k)=>`data-ovp="${o.id}|${k}"`,sel=(k,v,w,ops)=>`<select data-ovp="${o.id}|${k}|s" aria-label="حالة ${esc(w)}" style="${S}">${ops.map(a=>`<option value="${a[0]}"${a[0]===v?' selected':''}>${a[1]}</option>`).join('')}</select>`,inp=(k,v,ph)=>`<input data-ovp="${o.id}|${k}|t" value="${esc(v||'')}" placeholder="${ph}" aria-label="${ph}">`;
 const gone=o.pk.filter(q=>!q.x&&!L.includes(q.g)),row=(g,miss)=>{const q=o.pk.find(z=>!z.x&&z.g===g)||{},k='g'+encodeURIComponent(g);return `<div style="margin-top:6px"><div style="display:flex;gap:6px;align-items:center"><b style="flex:1;min-width:0;font-size:14px;word-break:break-word">${esc(g)}</b>${sel(k,q.s||'',g,[['','زي ما هي'],['off','قلعها'],['on','لابس بدلها…']])}</div>${miss?nt('⚠️ القطعة دي ما بقتش في لبسه. رجّعها «زي ما هي» أو سيبها.'):''}${q.s==='on'?inp(k,q.t,'لابس بدلها إيه؟ مثال: قميص أزرق'):''}</div>`};
 return `<div style="border:1px solid var(--border);border-radius:10px;padding:8px;margin:6px 0"><b style="font-size:14px">👕 لبسه هنا</b>${L.length?L.map(g=>row(g)).join(''):nt('لبسه مش مكتوب في المكتبة. ضيف القطعة اللي اتغيّرت بس.')}${gone.map(q=>row(q.g,1)).join('')}
 ${o.pk.map((q,i)=>q.x?`<div style="display:flex;gap:6px;align-items:center;margin-top:6px">${sel('x'+i,q.s,'قطعة زيادة',[['on','لابس كمان'],['off','قالع']])}${inp('x'+i,q.t,'اسم القطعة')}<button class="b r" data-ovm="del:${o.id}:${i}" style="margin:0" aria-label="امسح القطعة">✕</button></div>`:'').join('')}
 <div style="display:flex;gap:6px;margin-top:6px"><button class="b" data-ovm="add:${o.id}" style="${S}">➕ قطعة تانية</button><button class="b" data-ovm="off:${o.id}" style="${S}">✍️ اكتبها كلام</button></div></div>`};
C.ovCard=function(P){const s=C.selOf(P),opt=['chars','places','props'].flatMap(t=>s[t].map(id=>[t+':'+id,(get(t,id)||{}).name||''])),L=(P.cast.ov||[]),scs=[...new Set((P.shots||[]).map(x=>x.sc).filter(x=>x!=null&&x!==''))].map(String).sort((a,b)=>a-b);
 return `<div class="c" id="ovCard" style="border-color:#f59e0b"><h3>✏️ تغييرات هنا بس (المكتبة ما بتتغيرش)</h3><div class="m">لبس أو شكل أو حالة مختلفة في العمل ده أو في مشهد واحد. الأصل بيفضل ثابت في باقي الحلقات.</div>
 ${L.map(o=>{const gone=o.who&&!opt.some(a=>a[0]===o.who),nm=gone&&(get(...o.who.split(':'))||{}).name;return `<div style="border-top:1px dashed var(--border);padding:8px 0"><div style="display:flex;gap:6px"><select data-ov="who:${o.id}" style="flex:1;min-width:0">${opt.concat(gone&&nm?[[o.who,nm+' (مش متعلّم)']]:[]).map(a=>`<option value="${a[0]}"${a[0]===o.who?' selected':''}>${esc(a[1])}</option>`).join('')}</select><select data-ov="sc:${o.id}" style="flex:1;min-width:0"><option value="">العمل كله</option>${[...new Set(scs.concat(o.sc?[String(o.sc)]:[]))].map(n=>`<option value="${esc(n)}"${String(o.sc||'')===n?' selected':''}>مشهد ${esc(n)} بس</option>`).join('')}</select><button class="b r" data-ovx="${o.id}" style="margin:0" aria-label="امسح التغيير">✕</button></div>${C.ovPickUI(P,o)}<textarea data-ov="text:${o.id}" rows="2" placeholder="${C.ovPick(o)?'أي حاجة غير اللبس. مثال: إيده مجروحة، شعره مبلول':'مثال: من غير بالطو، قميص أزرق وكمامة'}">${esc(o.text||'')}</textarea></div>`}).join('')}
 ${opt.length?`<button class="b" data-ovadd="1" style="width:100%">➕ تغيير جديد</button>${scs.length?'':'<div class="m" style="font-size:12px">أرقام المشاهد بتظهر بعد تقسيم اللقطات. لتغيير في لقطة واحدة استخدم خانة «👗 تغيير الشكل» جوه اللقطة.</div>'}`:'<div class="m">علّم الشخصيات اللي في العمل من فوق الأول.</div>'}</div>`};
document.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.ov;if(!k||!C._castP)return;const[f,id]=[k.slice(0,k.indexOf(':')),k.slice(k.indexOf(':')+1)],o=(C._castP().cast.ov||[]).find(x=>x.id===id);if(!o)return;o[f]=e.target.value;if(f==='who'||f==='sc'){if(f==='who'&&Array.isArray(o.pk)){if(o.pk.length)C.toast('اختيارات اللبس اتمسحت، لأنها كانت لشخصية تانية',4000);o.pk=[]}C._castS&&C._castS();C.ovDraw();return}C._castS&&C._castS()});
/* اختيارات القطع */
document.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.ovp;if(!k||!C._castP)return;const[id,key,f]=k.split('|'),o=(C._castP().cast.ov||[]).find(x=>x.id===id);if(!o||!Array.isArray(o.pk))return;const v=e.target.value;
 if(key[0]==='x'){const q=o.pk[+key.slice(1)];if(q)q[f]=v}else{const g=decodeURIComponent(key.slice(1));let q=o.pk.find(z=>!z.x&&z.g===g);if(f==='s'&&!v)o.pk=o.pk.filter(z=>z!==q);else{if(!q)o.pk.push(q={g,s:'on',t:''});q[f]=v}}
 C._castS&&C._castS();if(f==='s'&&key[0]==='g')C.ovDraw(v==='on'?'[data-ovp="'+id+'|'+key+'|t"]':'')});
document.addEventListener('click',e=>{const b=e.target.closest('[data-ovm]');if(!b||!C._castP)return;const[m,id,i]=b.dataset.ovm.split(':'),o=(C._castP().cast.ov||[]).find(x=>x.id===id);if(!o)return;
 if(m==='on')o.pk=[];else if(m==='off'){if((o.pk||[]).length&&!confirm('تمسح اختيارات القطع وترجع للكلام المكتوب؟'))return;delete o.pk}else if(m==='add')(o.pk=o.pk||[]).push({x:1,s:'on',t:''});else if(m==='del')o.pk.splice(+i,1);
 C._castS&&C._castS();C.ovDraw(m==='add'?'[data-ovp="'+id+'|x'+(o.pk.length-1)+'|t"]':'')});
document.addEventListener('click',e=>{const b=e.target.closest('[data-ovadd],[data-ovx]');if(!b||!C._castP)return;const P=C._castP(),s=C.selOf(P);s.ov=s.ov||[];
 if(b.dataset.ovadd){const t=['chars','places','props'].find(k=>s[k].length);if(!t)return;s.ov.push({id:'o'+Date.now(),who:t+':'+s[t][0],sc:'',text:'',...(t==='chars'&&C.wearItems?{pk:[]}:{})})}else{const o=s.ov.find(x=>x.id===b.dataset.ovx);if(o&&C.ovTxt(o)&&!confirm('تمسح التغيير ده وترجع للأصل؟'))return;s.ov=s.ov.filter(x=>x!==o)}
 C._castS&&C._castS();C.ovDraw(b.dataset.ovadd&&!C.ovPick(s.ov[s.ov.length-1])?'textarea':'')});
/* نص الأوامر */
C.castTxt=function(P){const s=C.selOf(P),ch=s.chars.map(id=>get('chars',id)),pl=s.places.map(id=>get('places',id)),fr=s.frames.map(id=>get('frames',id)),pr=s.props.map(id=>get('props',id));let t='';const cs=C._ovS,ovL=w=>cs&&C.ovObjs(P,w,cs).some(C.ovPick)?(v=>v?' | ✏️ هنا بس (تغيير مقصود بيغلب الثوابت والصورة المرجعية): '+v:'')(C.ovFor(P,w,cs)):C.ovList(P).filter(o=>o.who===w&&(!o.sc||!cs||String(cs.sc)===String(o.sc))).map(o=>' | ✏️ '+(o.sc&&!cs?'في مشهد '+o.sc+' بس':'هنا بس')+' (تغيير مقصود بيغلب الثوابت والصورة المرجعية): '+C.ovTxt(o)).join('');
 if(ch.length)t+='الشخصيات (الشكل والصوت ثابتين في كل لقطة ومشهد، بدون أي تغيير):\n'+ch.map(c=>{const v=C.verOf(c,(P.cast.ver||{})[c.id]);return '- '+c.name+': '+C.charLook(c)+((c.op||'').trim()?' | ⚠️ رأي المالك (أولوية قصوى وبيتفوق على أي وصف تاني): '+c.op.trim():'')+(v?' | 👔 النسخة في العمل ده «'+v.name+'»: '+(v.desc||'')+' (اللبس بس اللي بيتغير، الوش والملامح زي ما هي)':'')+ovL('chars:'+c.id)+((c.lock||'').trim()?' | 🔒 ثوابت ممنوع تتغير: '+c.lock.trim():'')+((c.dna||'').trim()?' | 🧬 IDENTITY TOKEN (use these exact words, never vary them): '+c.dna.trim():'')+((c.handle||'').trim()?' | محفوظة في المنصة باسم '+c.handle.trim()+' (استعمل الشخصية المحفوظة دي)':'')+(c.voice?' | الصوت: '+c.voice:'')+((c.voiceEn||'').trim()?' | Voice (use exactly): '+c.voiceEn.trim():'')+(c.dialect?' | اللهجة: '+dn(c.dialect):'')+(c.tone?' | الأداء: '+c.tone:'')}).join('\n')+'\n';
 if(pr.length)t+='الأدوات والإكسسوارات (شكلها ثابت في كل لقطة تظهر فيها):\n'+pr.map(p=>'- '+p.name+': '+(p.desc||'')+(p.owner?' (مع '+p.owner+')':'')+ovL('props:'+p.id)).join('\n')+'\n';
 if(pl.length)t+='الأماكن (ثابتة):\n'+pl.map(p=>'- '+p.name+((v=>v?': '+v:'')([p.desc,p.layout&&'التوزيع: '+p.layout,p.doors&&'الأبواب والنوافذ: '+p.doors,p.light&&'الإضاءة: '+p.light,p.fixed&&'ثابت: '+p.fixed,p.exits&&'الدخول والخروج: '+p.exits].filter(v=>(v||'').trim()).join(' | ')))+ovL('places:'+p.id)).join('\n')+'\n';
 if(fr.length)t+='مراجع الكادر (صور مرفقة، التزم بأماكن الشخصيات فيها):\n'+fr.map(f=>'- '+f.name+': '+(f.chars||[]).map(id=>(get('chars',id)||{}).name).filter(Boolean).join(' و')+((get('places',f.place)||{}).name?' في '+get('places',f.place).name:'')+(f.angle?'، زاوية '+C.pick(ANGLES,f.angle)[1]:'')+(f.note?'، '+f.note:'')).join('\n')+'\n';
 return t};
C.castVoices=function(P){const s=C.selOf(P);return s.chars.map(id=>get('chars',id)).filter(c=>c.voice||c.voiceEn||c.dialect||c.tone).map(c=>'- '+c.name+': '+[c.voice,c.voiceEn&&'Voice (EN): '+c.voiceEn,c.dialect&&'لهجة '+dn(c.dialect),c.tone].filter(Boolean).join('، ')).join('\n')};
C.castChars=P=>C.selOf(P).chars.map(id=>{const c=get('chars',id),v=C.verOf(c,(P.cast.ver||{})[id]);return ovd(P,v&&v.img?Object.assign({},c,{img:v.img,_ver:v,sheet:0}):c,C._ovS)});C.castPlaces=P=>C.selOf(P).places.map(id=>get('places',id));
C.castFrames=P=>C.selOf(P).frames.map(id=>get('frames',id));
C.frameImg=id=>(get('frames',id)||{}).img||'';
/* الكارت */
document.addEventListener('click',e=>{if(!e.target.closest('[data-castlost]')||!C._castP)return;const P=C._castP(),L=C.castLost(P);if(!L.length||!confirm('تشيل ربط '+L.length+' من العمل ده؟ لو رجعوا للمكتبة هتعلّمهم بإيدك.'))return;L.forEach(([k,id])=>C.castDrop(P,k,id));C._castS&&C._castS();C._castR&&C._castR()});
C.castCard=function(P){const s=C.selOf(P);
 /* بيظهر المتعلّم والمتسجل باسم العمل ده بس، وباقي المكتبة بزرار */
 const wn=String(P.wname||P.title||P.bName||'').trim(),vis=(t,x)=>!!C._showAll||s[t].includes(x.id)||!!(wn&&(x.works||[]).includes(wn));
 const hidden=['chars','places','props','frames'].reduce((a,t)=>a+(C.lib[t]||[]).filter(x=>!vis(t,x)).length,0);
 const row=(t,x)=>`<div style="border-top:1px dashed var(--border);padding:6px 0"><div style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-cc="${t}:${x.id}" ${s[t].includes(x.id)?'checked':''} style="width:22px;height:22px">${x.img?`<img src="${x.img}" style="width:44px;height:44px;object-fit:cover;border-radius:8px">`:'<div style="width:44px;height:44px;border-radius:8px;background:#0b1220;display:flex;align-items:center;justify-content:center">'+T[t][0].split(' ')[0]+'</div>'}<div style="flex:1;min-width:0;font-size:14px"><b style="display:block;white-space:normal;word-break:break-word">${esc(x.name||'بدون اسم')}</b><div class="m" style="font-size:12px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(t==='chars'?[(C.charLook(x)||'').slice(0,70),x.voice&&'🗣️ '+x.voice,x.dialect&&dn(x.dialect),x.hasAudio&&'🎙️',(x.refs&&Object.values(x.refs).filter(Boolean).length)?'🖼️ '+(1+Object.values(x.refs).filter(Boolean).length)+' مرجع':''].filter(Boolean).join(' • ')||C.charLook(x):(t==='places'||t==='props')?x.desc:(x.chars||[]).map(id=>(get('chars',id)||{}).name).filter(Boolean).join('، '))}</div></div></div><div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:6px;padding-right:30px">${(t==='chars'||t==='places')&&!x.img?`<button class="b bl" data-ca="refgen:${t}:${x.id}" style="margin:0" title="ابعت أمر صورة المرجع لتطبيق">🎨</button>`:''}${t==='chars'||t==='places'?`<label class="b" style="margin:0" title="ارفع صورة من الموبايل أو الكمبيوتر">📷 ارفع<input type="file" accept="image/*" data-qimg="${t}:${x.id}" hidden></label>`:''}<button class="b" data-ca="more" data-n="${(t==='chars'?1:0)+2+(x.img?1:0)}" style="margin:0;border:1.5px solid #f59e0b;color:#f59e0b" title="فيه أزرار مخفية">⋯ +${(t==='chars'?1:0)+2+(x.img?1:0)}</button><span class="rmore" style="display:none;gap:6px;flex-wrap:wrap">${t==='chars'?`<button class="b${x.dna?' g':''}" data-ca="kit:chars:${x.id}" style="margin:0" title="طقم الهوية والبصمة">🧬</button>`:''}<button class="b g" data-ca="pkg:${t}:${x.id}" style="margin:0" title="باكدج: الأمر بدور الخبير + الصور + الصوت، لأي أداة">📦</button><button class="b" data-ca="edit:${t}:${x.id}" style="margin:0">✏️</button>${x.img?`<button class="b r" data-ca="rmimg:${t}:${x.id}" style="margin:0" title="احذف الصورة">🗑️ الصورة</button>`:''}</span></div>${t==='chars'&&(x.vers||[]).length&&s[t].includes(x.id)?`<div style="display:flex;gap:6px;align-items:center;padding:0 0 6px 30px;font-size:13px">👔 النسخة في العمل ده<select data-cv="${x.id}" style="flex:1;padding:5px"><option value="">الأساسية</option>${x.vers.map(v=>`<option value="${v.id}"${(s.ver||{})[x.id]===v.id?' selected':''}>${esc(v.name||'')}</option>`).join('')}</select></div>`:''}</div>`;
 return `<div class="c"><h3 id="castCard">👥 الشخصيات والأماكن والأدوات والكادرات</h3><div class="m">علّم اللي في العمل ده. المكتبة مشتركة بين كل الاستوديوهات، وأي شخصية أو مكان بيتعمل هنا بيتحفظ فيها لوحده.</div>${(n=>n?`<div class="m" style="color:#fcd34d">⚠️ ${n===1?'عنصر مربوط':n+' عناصر مربوطين'} بالعمل ده ومش في المكتبة على الجهاز دلوقتي. الربط محفوظ وبيرجع لوحده مع المكتبة. <button class="b" data-castlost style="margin:4px 0 0">شيل الربط</button></div>`:'')(C.castLost(P).length)}${C.impBar?C.impBar():''}
 <div style="border:1px solid #10b981;border-radius:12px;padding:8px;margin-top:8px"><b>🔍 طلّع الشخصيات والأماكن من القصة</b><div class="m">① ابعت الأمر (فيه قصتك وأسماء المكتبة) ← ② الصق الرد ← ③ اللي موجود في المكتبة بيتعلّم لوحده، والجديد بيتضاف للمكتبة بملفه كامل. وبعدها اضغط 🎨 جنب أي واحد من غير صورة.</div>
 <div style="display:flex;gap:6px"><button class="b bl" data-ca="xsend" style="flex:2;margin:0">📤 ① ابعت أمر الاستخراج</button><button class="b" data-ca="xcopy" style="flex:1;margin:0">📋 انسخه</button></div>
 <textarea data-xr rows="3" placeholder="② الصق الرد هنا" style="margin-top:6px"></textarea><button class="b g" data-ca="xparse" style="width:100%">✓ ③ ضيفهم للعمل والمكتبة</button></div>
 ${['chars','places','props','frames'].map(t=>`<details ${t==='chars'||s[t].length||!C.lib[t].length?'open':''} style="margin-top:8px"><summary style="font-weight:700">${T[t][0]} (${s[t].length}/${C.lib[t].filter(x=>vis(t,x)).length})</summary>${t==='chars'?`<div style="font-weight:700;margin-top:6px">⭐ شخصيات محفوظة</div>${C.lib[t].filter(x=>x.saved&&vis(t,x)).map(x=>row(t,x)).join('')}<button class="b" data-ca="saved">🔄 هات الشخصيات المحفوظة</button><div style="font-weight:700;margin-top:6px">👤 شخصيات تانية</div>`:''}${C.lib[t].filter(x=>(t!=='chars'||!x.saved)&&vis(t,x)).map(x=>row(t,x)).join('')}<button class="b" data-ca="add:${t}">➕ ${T[t][1]} ${t==='chars'||t==='props'?'جديدة':'جديد'}</button></details>`).join('')}
 ${hidden||C._showAll?`<button class="b" data-showall style="width:100%;margin-top:8px">${C._showAll?'🙈 اعرض بتوع العمل ده بس':'👁️ اعرض باقي المكتبة ('+hidden+')'}</button>`:''}
 <div style="display:flex;gap:6px;flex-wrap:wrap"><a class="b bl" href="library.html" style="text-decoration:none">📚 افتح مكتبة الإنتاج كاملة</a><button class="b" data-ca="import">⬇️ هات من الاستوديو القديم</button></div></div>`+C.ovCard(P)};
/* ملف الهوية (Character Bible) وملف المكان (Location Bible) */
const CB=[['name','الاسم'],['role','الوظيفة الدرامية'],['age','العمر الظاهري'],['face','شكل الوجه'],['features','الملامح'],['skin','لون البشرة'],['hair','الشعر أو غطاء الرأس'],['body','الجسم والنسب'],['costume','الملابس الأساسية'],['acc','الإكسسوارات'],['move','طريقة الحركة'],['exprs','تعبيرات الوجه'],['lock','الثوابت'],['flex','المرن'],['vary','المتغير حسب اللقطة'],['look','الشكل المختصر'],['style','الأسلوب البصري'],['voice','الصوت'],['voiceEn','VOICE_EN'],['tone','الأداء']];
const LB=[['name','الاسم'],['desc','الوصف العام'],['layout','التصميم والأثاث'],['doors','الأبواب والنوافذ'],['light','مصادر الإضاءة'],['fixed','العناصر الثابتة'],['flex','المرن'],['vary','المتغير حسب اللقطة'],['pos','أماكن الشخصيات'],['exits','اتجاهات الدخول والخروج'],['style','الأسلوب البصري']];
const CREF=[['img','⭐ المرجع الرئيسي','MASTER REFERENCE: front view, full body, neutral standing pose, neutral expression'],['side','جانبي','strict side profile view, full body, neutral pose'],['q34','ثلاثة أرباع','three-quarter view, full body, neutral pose'],['full','الجسم كامل بحركة طبيعية','full body in a relaxed natural pose that shows how the character stands and moves'],['face','الوجه قريب','facial close-up, head and shoulders, neutral expression, sharp detail of eyes, nose, mouth and skin'],['expr','شيت التعبيرات','expression sheet: a clean grid of 6 head shots of the same face (neutral, happy, angry, surprised, sad, the signature expression of this character)'],['costume','شيت الملابس','costume sheet: the outfit from front and back, plus close-ups of every accessory'],['pose','🎞️ شيت الموشن (12 وضع)','MOTION POSE SHEET on a pure plain white background: a clean grid of 4 columns x 3 rows, the exact same character in 12 full-body poses, all the same scale and on the same ground line, wide spacing with no overlap, no floor shadows, in this order: 1 standing front, mouth closed; 2 identical to 1 but mouth open; 3 identical to 1 but eyes closed; 4 three-quarter view; 5 side profile; 6 back view; 7 pointing with one hand; 8 angry and shouting; 9 shocked; 10 laughing; 11 thinking; 12 walking, seen from the side'],['sheet','🧬 شيت الهوية (كل الزوايا في صورة)','IDENTITY SHEET: one single wide image of the same character in several views (full body front, three-quarter, side, back, and head close-ups)'],['prev','🖼️ الصورة الأصلية (قبل الكاركتر شيت)','front view, full body, neutral standing pose']];
const PREF=[['img','⭐ الرئيسية Master (لقطة عامة)','MASTER LOCATION REFERENCE: wide establishing view of the whole space, no people, clear layout'],['a2','زاوية عكسية (الكاميرا باصة على المدخل)','REVERSE ANGLE of the same space, no people'],['a3','زاوية ركن (حيطتين جنب بعض)','CORNER VIEW of the same space, no people']];
const bibleTxt=(x,L)=>L.filter(([k])=>!['name','voiceEn'].includes(k)&&(x[k]||'').trim()).map(([k,l])=>l+': '+x[k].trim()).join('\n');
C.charLook=c=>((c.look||'').trim()||[c.age,c.face,c.features,c.skin,c.hair,c.body,c.costume,c.acc].filter(v=>(v||'').trim()).join('، '))+(c._ov?' | ✏️ تغيير مقصود هنا بس (بيغلب الوصف والصورة المرجعية): '+c._ov:'');
const BLK='اكتب الرد كله جوه مربع كود واحد (code block) عشان السطور ما تلزقش في بعض وقت النسخ.';
const bibleFmt=L=>{C._asked=L.map(a=>a[0]);return L.map(([,l])=>l+': ...').join('\n')+'\n'+'التزم بأسماء البنود حرفيًا بالظبط وبنفس الترتيب، وما تغيّرش أي اسم، وكل بند في سطر واحد، بدون جداول ولا فقرات ولا مقدمة ولا ترقيم. '+BLK};
C.bibleCharPrompt=(seed,x)=>`أنت مصمم شخصيات ومخرج فني لأفلام ومسلسلات الرسوم والذكاء الاصطناعي. كوّن شخصية جديدة من الفكرة دي، وابني لها ملف هوية ثابت (Character Bible) يتعمل منه مراجع إنتاج ويفضل ثابت في كل اللقطات:
"""
${seed||'(اقترح أنت)'}
"""
${x&&x.name?'الاسم المبدئي: '+x.name+'\n':''}قواعد: ملامح محددة ومميزة تتعرف من أول نظرة (مش وصف عام)، وسمة بصرية واحدة على الأقل تتفرد بيها الشخصية (إكسسوار أو تفصيلة)، وكل وصف قابل للرسم. «الثوابت» هي العناصر اللي ممنوع تتغير في أي لقطة إلا بقرار إخراجي. «الشكل المختصر» سطر واحد يتحط في كل أوامر الفيديو. «الصوت» وصف بالعربي، و«VOICE_EN» نفس الصوت بالإنجليزي في سطر واحد ثابت (gender, age, pitch, timbre, pace, accent, signature habit) عشان يتنسخ حرفيًا في كل أمر.
اكتب الناتج بالشكل ده بالظبط، كل بند في سطر، ومن غير أي كلام قبله أو بعده:
${bibleFmt(CB)}

بعد ما أراجعه هطلب منك صور المراجع واحدة واحدة.`;
C.biblePlacePrompt=(seed,x)=>`أنت مصمم مناظر (Production Designer) لأفلام ومسلسلات الذكاء الاصطناعي. صمّم مكان التصوير ده وابني له ملف ثابت (Location Bible) يمنع المكان يتغير بين لقطة والتانية:
"""
${seed||x&&x.desc||'(اقترح أنت)'}
"""
${x&&x.name?'الاسم: '+x.name+'\n':''}حدد أماكن الأشياء بالاتجاه (يمين/شمال/في العمق بالنسبة للكاميرا في اللقطة العامة)، ومصدر كل ضوء ولونه، والعناصر اللي لازم تفضل في مكانها.
اكتب الناتج بالشكل ده بالظبط، كل بند في سطر، ومن غير أي كلام قبله أو بعده:
${bibleFmt(LB)}`;
/* 📷 كل صور المكان بجهاتها: من شاشة التعديل لو مفتوحة، أو من المحفوظ */
const PHN={n:'قدام (الرئيسية)',e:'يمين',s:'ورا',w:'شمال',more:'زاوية أو تفصيلة تانية',out:'الواجهة من بره'};
C.placePhotos=x=>{if(x._g)return x._g.slice();const r=x.refs||{};return[['n',r.v_n||x.img],['e',r.v_e],['s',r.v_s],['w',r.v_w],...[1,2,3,4,5,6].map(q=>['more',r['p'+q]])].filter(a=>a[1]).map(([k,u])=>({k,u}))};
C.placeFiles=x=>C.placePhotos(x).map((g,i)=>C.dataFile(g.u,'photo-'+(i+1)+'-'+({n:'front',e:'right',s:'back',w:'left',out:'outside'}[g.k]||'view'))).filter(Boolean);
C.imgDescPrompt=(t,x)=>{const P=t==='places'&&x?C.placePhotos(x):[],nt=t==='places'&&x&&(x.seed||'').trim();
 const pre=(P.length>1?'مرفق '+P.length+' صور لنفس المكان، الجهات من وجهة نظر واحد واقف في نص المكان:\n'+P.map((g,i)=>'الصورة '+(i+1)+': '+PHN[g.k]).join('\n')+'\nاجمعهم في وصف مكان واحد متناسق، والحاجة اللي باينة في كذا صورة اكتبها مرة واحدة بس.\n':'')+(nt?'كلامي عن المكان (لو اختلف مع الصور، الصور هي الصح إلا لو قلت «غيّر»): '+nt+'\n':'');return pre+imgDesc0(t,x)};
const imgDesc0=(t,x)=>{const ks=t==='chars'?['role','age','face','features','skin','hair','body','costume','acc','move','exprs','lock','flex','vary','look','style']:['desc','layout','doors','light','fixed','flex','vary','pos','exits','style'],L=(t==='chars'?CB:LB).filter(([k])=>ks.includes(k));
 return C.libRole(t==='chars'?'char':'place')+(t==='chars'&&x&&x.sheet?'الصورة كاركتر شيت لشخص واحد متكرر 3 مرات (وش كبير، وجسم من قدام ومن ضهره). اوصفه كشخص واحد: الملامح من الوش الكبير، واللبس من الجسم.\n':'')+`الصورة المرفقة هي المرجع الرئيسي (Master) ${t==='chars'?'للشخصية':'للمكان'}${x&&x.name?' «'+x.name+'»':''}. اوصف اللي ظاهر فيها بالظبط، ومتخترعش ولا تضيف أي تفصيلة مش موجودة في الصورة. أي بند مش ظاهر اكتب له: غير ظاهر.
قواعد: وصف قابل للرسم بأرقام وألوان محددة (العمر التقريبي بالرقم، لون كل قطعة، موضع كل عنصر يمين/شمال بالنسبة للكاميرا). ${t==='chars'?'«الثوابت» هي العناصر المقفولة (LOCKED) اللي ممنوع تتغير في أي لقطة إلا بقرار إخراجي: الوجه والعمر والملابس المميزة والعلامة المميزة. «الشكل المختصر» سطر واحد يتحط في كل أوامر الفيديو. «المرن» ما يتغير إلا بقرار المخرج، و«المتغير حسب اللقطة» طبيعي يختلف من لقطة للتانية (تعبير، حركة، زاوية).':'«العناصر الثابتة» هي المقفولة (LOCKED): توزيع الأثاث والكاونتر والأرفف والإضاءة العامة، ممنوع تتغير في أي لقطة إلا بقرار إخراجي. «المرن» ما يتغير إلا بقرار المخرج، و«المتغير حسب اللقطة» طبيعي يختلف من لقطة للتانية (زاوية، تعبير، حركة).'}
اكتب الناتج بالشكل ده بالظبط، كل بند في سطر، ومن غير أي كلام قبله أو بعده:
${(C._asked=L.map(a=>a[0]),L.map(([,l])=>l+': ...').join('\n'))}
التزم بأسماء البنود حرفيًا بالظبط وبنفس الترتيب، وما تغيّرش أي اسم، وكل بند في سطر واحد، بدون جداول ولا فقرات ولا مقدمة ولا ترقيم. ولازم كل البنود الـ${L.length} تكون موجودة. ${BLK}`};
/* 🧭 الزاوية بالكلام: كاميرا واحدة، ومين يبان ومين ما يبانش، عشان ما نطلبش حيطتين قصاد بعض في كادر واحد */
const angP=(x,k)=>{const w=q=>((x.walls||{})[q]||'').trim(),t=(n,q)=>'- '+n+(w(q)?': '+w(q):'')+'\n';if(k==='a2')return `
CAMERA: walk to the FAR end of the master image, turn 180 degrees and look back at the wall that was behind the master camera (usually the entrance). Eye level 1.6 m.
LEFT AND RIGHT SWAP: everything on the LEFT side of the master image is now on the RIGHT side of this image, and everything on the RIGHT side of the master is now on the LEFT. Loose items (chair, plant, stand) go with the wall they stand beside.
${t('Straight ahead (behind the master camera)','s')}${t('Left side of this image = right side of the master','e')}${t('Right side of this image = left side of the master','w')}The far wall of the master is behind the camera now and must NOT be visible. Every object appears once.`;
 if(k==='a3')return `
CAMERA: stand near the entrance, in the corner on the RIGHT side of the master image, at eye level 1.6 m, and look diagonally toward the FAR LEFT corner of the master image.
VISIBLE: only two walls that meet in that corner.
${t('Right part of this image: the far wall of the master, in the same left-to-right order','n')}${t('Left part of this image: the left wall of the master','w')}NOT VISIBLE, because they are beside or behind the camera: the entrance wall and the right wall of the master. Do not draw the entrance, the street or a glass front anywhere in this image, and do not move them to another wall to make them fit. Every object appears once and stays beside the same neighbors as in the master.`;return ''};
C.refPrompt=(t,x,k)=>{const L=t==='chars'?CREF:PREF,r=L.find(z=>z[0]===k)||L[0],master=k==='img';
 return C.libQual(C.libRole(t==='chars'?'char':'place')+`Create ONE image. ${r[2]}. ${t==='chars'?(k==='pose'?'Even soft lighting.':'Plain light grey studio background, even soft lighting, the character centered and fully visible.'):'Even, natural lighting that matches the light sources described.'}
${master?'':(t==='chars'?'The attached image is the approved MASTER reference: this is the exact same character. Preserve face identity, facial proportions, eye shape, nose structure, skin tone, hair style, body proportions, costume and signature accessories exactly. Do not redesign anything. If the written description below conflicts with the attached master image (clothing, accessories, hair), the attached image wins and the conflicting text is ignored.':'The attached image is the approved MASTER location reference: keep the same architecture, furniture layout, colors, materials, doors, windows and light sources exactly.'+angP(x,k))+'\n'}${t==='chars'?'Character':'Location'}: ${x.name||''}
${(x.style||'').trim()?'Visual style: '+x.style.trim()+'\n':''}Description (Arabic, translate faithfully, do not add or change features):
${bibleTxt(x,t==='chars'?CB:LB)}
No text, no labels, no captions, no watermark.
${!master&&t==='chars'&&x.sheet?'The attached master is a sheet of ONE person (large face, full body front, full body back). Use it only as the identity source: face from the large face, clothes and body from the full-body views. Do not copy its layout or background; follow the layout requested above.\n':''}${C.FRAME(C.libAR(k==='pose'||k==='sheet'||k==='expr'?'16:9':'9:16'),1)}`)};
/* أمر الكاركتر شيت: وش كبير على الشمال، والجسم من قدام وضهر على اليمين */
C.sheetPrompt=x=>C.libQual(C.libRole('char')+`Create ONE image: a CHARACTER REFERENCE SHEET for AI video, HORIZONTAL landscape 16:9, on a plain solid mid-grey background.
LAYOUT: LEFT side (about 45% of the width): ONE very large face, from the shoulders up, straight front view, neutral expression, mouth closed, eyes looking at the camera, every facial feature sharp and detailed. RIGHT side: the full body from head to feet, twice, side by side: exact front view, then exact back view, neutral standing pose, same scale, same ground line. Exactly these three figures and nothing else. Wide empty space between them, no overlap, nothing cropped.
SAME PERSON: the large face and the face on the front full body must be identical (same age, face shape, eyes, nose, mouth, skin tone, hair, facial hair, glasses). Same clothes, colors and proportions in both body views. The large face is the main identity reference.
${x.img?'The attached image is the approved look of this character'+(x.sheet?' (it is already a sheet of ONE person: large face plus full body front and back; keep the same layout)':'')+'. Keep the exact same identity, clothes, colors, accessories and art style. Do not redesign anything. If the text below conflicts with the attached image, the image wins. Only the parts that are not visible in it (for example the back) may be completed logically.\n':''}Character: ${x.name||''}
${(x.op||'').trim()?'OWNER OVERRIDE (highest priority): '+x.op.trim()+'\n':''}${(x.style||'').trim()?'Visual style: '+x.style.trim()+'\n':''}Description (Arabic, translate faithfully, do not add or change features):
${x.img?idTxt(x):bibleTxt(x,CB)}
Soft even lighting, no shadows on the ground, highest detail. No text, no numbers, no arrows, no labels, no watermark. One single image only.
${C.FRAME('16:9',1)}`);
/* اعتماد الشيت: بيبقى المرجع الرئيسي، والصورة القديمة بتتنقل للمراجع الإضافية */
C.setSheet=(x,v)=>{x.refs=x.refs||{};if(x.img&&!x.sheet)x.refs.prev=x.img;x.img=v;x.sheet=1};
C.lockLbl=x=>x.lockFit&&(x.lock||'').includes(x.lockFit)?'🔓 مقفول ✓ دوس تفتحه':'🔒 اقفل اللبس والإكسسوارات';
C.sheetCheck='قارن الوش الكبير بوش الجسم: لو مختلفين اطلبه تاني.';
/* مشاركة أمر مع صور (المرجع المعتمد) */
C.dataFile=(d,n)=>{try{const [h,b]=d.split(','),m=(h.match(/:(.*?);/)||[])[1]||'image/jpeg',u=atob(b),a=new Uint8Array(u.length);for(let i=0;i<u.length;i++)a[i]=u.charCodeAt(i);const f=new File([a],n+'.'+(m.split('/')[1]||'jpg').replace('jpeg','jpg'),{type:m});if(d.length>1500)srcOf.set(f,d);return f}catch(e){return null}};
/* 📦 الباكدج: لو فيه صور بيسأل «ابعت لتطبيق» ولا «جهّز لموقع» (زي toolshus) */
C.pkgAsk=function(n){return new Promise(res=>{let o=document.getElementById('pkgAsk');if(o)o.remove();o=document.createElement('div');o.id='pkgAsk';o.style.cssText='position:fixed;inset:0;z-index:99;background:#000b;display:flex;align-items:flex-end';
 o.innerHTML=`<div style="background:#0f172a;border:1px solid #10b981;border-radius:16px 16px 0 0;width:100%;padding:14px;color:#fff"><b>📦 الباكدج جاهز: الأمر + ${n} صورة</b><div style="font-size:13px;color:#94a3b8;margin:4px 0 10px">الأمر بيبدأ بدور الفريق العالمي وفي آخره سطر الجودة.</div>
 <button data-pk="app" style="display:block;width:100%;padding:13px;border-radius:12px;border:0;background:#10b981;color:#04130d;font-weight:700;font-family:inherit;font-size:15px">📲 ابعت لتطبيق (Gemini، ChatGPT، Flow…)</button>
 <button data-pk="web" style="display:block;width:100%;margin-top:8px;padding:13px;border-radius:12px;border:1px solid #38bdf8;background:#0c4a6e;color:#fff;font-weight:700;font-family:inherit;font-size:15px">🌐 جهّز لموقع (زي toolshus): انسخ الأمر واحفظ الصور</button>
 <button data-pk="copy" style="display:block;width:100%;margin-top:8px;padding:13px;border-radius:12px;border:1px solid #38bdf8;background:#0c4a6e;color:#fff;font-weight:700;font-family:inherit;font-size:15px">📋 انسخ الأمر فقط</button>
 <button data-pk="x" style="display:block;width:100%;margin-top:8px;padding:10px;border-radius:12px;border:1px solid #334155;background:#1e293b;color:#fff;font-family:inherit">إلغاء</button></div>`;
 o.onclick=e=>{const b=e.target.closest('[data-pk]');if(!b&&e.target!==o)return;o.remove();res(b&&b.dataset.pk!=='x'?b.dataset.pk:null)};document.body.appendChild(o)})};
/* للموقع: الأمر بيتنسخ، والصور بتتحفظ على الموبايل بالترتيب عشان ترفعها من المعرض */
C.pkgWeb=async function(txt,files){await C.copy(txt,'اتنسخ الأمر ✓');let k=0;
 for(const f of files){try{const u=URL.createObjectURL(f),a=document.createElement('a');a.href=u;a.download=String(k+1).padStart(2,'0')+'-'+f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);k++;await new Promise(r=>setTimeout(r,450))}catch(e){}}
 C.toast('✓ الأمر اتنسخ و'+k+' صورة اتحفظت في التنزيلات بالترتيب. الصق الأمر في الموقع وارفع الصور.',7000);
 const u=C.vPlat&&C.vPlat();if(u&&u.url)setTimeout(()=>{try{window.open(u.url,'_blank')}catch(e){}},1200)};
/* بعد ما المستخدم اختار «ابعت لتطبيق» خلاص، ما نسألوش تاني */
C.rawShare=d=>navigator.share.raw?navigator.share.raw(d):navigator.share(d);
C.sendFiles=async function(txt,files){files=await Promise.all((files||[]).filter(Boolean).map(C.fullOf));return C.gptUrl()?C.toGPT(txt,files):C.sendAnyFiles(txt,files)};
C.sendAnyFiles=async function(txt,files){files=await Promise.all((files||[]).filter(Boolean).slice(0,10).map(C.fullOf));if(files.length){const m=await C.pkgAsk(files.length);if(!m)return;if(m==='copy')return C.copy(txt,'اتنسخ الأمر ✓');if(m==='web')return C.pkgWeb(txt,files)}await C.copy(txt,'اتنسخ الأمر ✓');if(!files.length)return C.sendAny(txt);
 const t0=Date.now();try{if(navigator.canShare&&navigator.canShare({files})){await C.rawShare({files,text:txt.length<=15000?txt:'الصق الأمر هنا (اتنسخ)'});return}}catch(e){if(!C.shareDead(e,t0))return}
 C.shareRetry(txt,files)};
/* بيحوّل الصور لـJPEG عادي بحجم معقول (بعض الموبايلات بترفض PNG/WEBP الكبيرة أو أنواع تانية) */
C.jpgFiles=async function(files){const out=[];for(const f of files){try{const u=URL.createObjectURL(f),im=await new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=u}),k=Math.min(1,1600/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.88));out.push(new File([b],String(out.length+1).padStart(2,'0')+'-ref.jpg',{type:'image/jpeg'}))}catch(e){out.push(f)}}return out};
/* لو المشاركة فشلت (غالبًا لأن الترجمة أخدت وقت فالمتصفح لغى الإذن): زرار تاني يبعت بضغطة جديدة، ولو برضه فشل يبعت الصور لوحدها والأمر في الحافظة */
C.shareRetry=function(txt,files){let o=document.getElementById('shRetry');if(o)o.remove();o=document.createElement('div');o.id='shRetry';o.style.cssText='position:fixed;inset:0;z-index:99;background:#000b;display:flex;align-items:flex-end';
 o.innerHTML=`<div style="background:#0f172a;border:1px solid #10b981;border-radius:16px 16px 0 0;width:100%;padding:14px;color:#fff"><b>📦 الأمر اتنسخ ✓${files.length?' و'+files.length+' صورة جاهزين':''}</b><div style="font-size:13px;color:#94a3b8;margin:4px 0 10px">${files.length?'دوس الزرار عشان تختار التطبيق. لو التطبيق استلم الصور من غير الأمر، الصق الأمر (هو في الحافظة).':'قايمة التطبيقات ما فتحتش. دوس الزرار تاني، أو افتح ChatGPT بنفسك والصق الأمر.'}</div>
 <button data-sr="go" style="display:block;width:100%;padding:13px;border-radius:12px;border:0;background:#10b981;color:#04130d;font-weight:700;font-family:inherit;font-size:15px">📲 ${files.length?'ابعت الصور والأمر':'افتح قايمة التطبيقات'}</button>
 ${files.length?'<button data-sr="web" style="display:block;width:100%;margin-top:8px;padding:12px;border-radius:12px;border:1px solid #38bdf8;background:#0c4a6e;color:#fff;font-weight:700;font-family:inherit">💾 احفظ الصور على الموبايل بدل كده</button>':''}
 <button data-sr="x" style="display:block;width:100%;margin-top:8px;padding:10px;border-radius:12px;border:1px solid #334155;background:#1e293b;color:#fff;font-family:inherit">إلغاء</button></div>`;
 o.onclick=async e=>{const b=e.target.closest('[data-sr]');if(!b&&e.target!==o)return;o.remove();const k=b&&b.dataset.sr;if(!k||k==='x')return;if(k==='web')return C.pkgWeb(txt,files);
  if(!files.length){try{await C.rawShare({text:txt.length<=15000?txt:'الصق الأمر هنا (اتنسخ)'})}catch(err){if(!err||err.name!=='AbortError')C.toast('المتصفح مش راضي يفتح القايمة. الأمر في الحافظة: افتح ChatGPT والصقه',6000)}return}
  const T=txt.length<=15000?txt:'الصق الأمر هنا (اتنسخ)',J=await C.jpgFiles(files),tries=[{files,text:T},{files:J,text:T},{files:J},{files:J.slice(0,4),text:T}];
  for(const d of tries){try{if(navigator.canShare&&!navigator.canShare(d))continue;await C.rawShare(d);return}catch(err){if(err&&err.name==='AbortError')return}}
  C.toast('المتصفح رفض يبعت الصور: هحفظها لك على الموبايل والأمر في الحافظة',5000);C.pkgWeb(txt,files)};document.body.appendChild(o)};
/* المحرر */
function editor(t,id,pre){const x=id?Object.assign({},get(t,id)):Object.assign({id:t[0]+Date.now(),name:'',chars:[]},pre||{});let o=document.getElementById('castEd');if(o)o.remove();o=document.createElement('div');o.id='castEd';
 o.style.cssText='position:fixed;inset:0;z-index:97;background:#000c;display:flex;align-items:flex-end';
 const f=(k,l,ta,ph)=>`<label class="l">${l}</label>${ta?`<textarea data-e="${k}" rows="${ta}" placeholder="${ph||''}">${esc(x[k]||'')}</textarea>`:`<input data-e="${k}" value="${esc(x[k]||'')}" placeholder="${ph||''}">`}`;
 const opts=(l,v)=>l.map(a=>`<option value="${a[0]}"${a[0]===(v||'')?' selected':''}>${esc(a[1])}</option>`).join('');
 let body=f('name','الاسم');
 const L=t==='chars'?CB:t==='places'?LB:null;x.refs=x.refs||{};
 if(t==='places')body+='<div data-pgal style="border:1px solid #22c55e;border-radius:12px;padding:10px;margin-top:10px"></div>';
 if(L&&t!=='chars'&&t!=='places')body+=`<div style="display:flex;gap:10px;align-items:center;margin-top:10px"><img data-rimg="img" alt="" ${x.img?`src="${x.img}"`:''} width="84" height="84" style="object-fit:cover;border-radius:12px;flex:none;${x.img?'':'display:none'}"><label class="b g" style="flex:1;margin:0;padding:13px;text-align:center;cursor:pointer"><span data-rlbl>📷 ${x.img?'غيّر':'ارفع'} صورة ${t==='chars'?'الشخصية':'المكان'}</span><input type="file" accept="image/*" data-rup="img" hidden></label></div>`;
 if(t==='chars')body+=`<div style="border:1px solid #22c55e;border-radius:12px;padding:10px;margin-top:10px"><b>🧑 المرجع الرئيسي</b><div class="m" data-shm style="font-size:12.5px">${x.sheet?'✅ كاركتر شيت معتمد. بيتبعت مع كل لقطة.':'صورة واحدة فيها وش كبير + الجسم من قدام وضهر. بتتبعت مع كل لقطة.'}</div>
  <img data-rimg="img" alt="" ${x.img?`src="${x.img}"`:''} style="width:100%;max-height:230px;object-fit:contain;background:#0b1220;border-radius:10px;margin:6px 0;${x.img?'':'display:none'}">
  <label class="b" style="display:block;margin:6px 0;padding:12px;text-align:center;cursor:pointer">📷 ① ${x.img?'غيّر':'ارفع'} صورة الشخصية (أي صورة عندك)<input type="file" accept="image/*" data-rup="img" hidden></label>
  <button class="b bl" data-ex="fbsend" style="width:100%;margin:6px 0;padding:12px">📤 ② اطلب الكاركتر شيت من ChatGPT</button>
  <label class="b g" style="display:block;margin:6px 0;padding:12px;text-align:center;cursor:pointer">✅ ③ ارفع الشيت واعتمده مرجع<input type="file" accept="image/*" data-rup="sheetmain" hidden></label><div class="m" style="font-size:12px">${C.sheetCheck}</div></div>`;
 if(id&&L)body+=`<details style="margin-top:8px;border:1px solid #f59e0b;border-radius:10px;padding:8px"><summary style="font-weight:700">🗣️ رأيي: عدّل ${t==='chars'?'الشخصية':'المكان'} كله بكلامي</summary><div class="m">اكتب اللي عايز يتغير بكلامك العادي (مثال: بدون صديري والجلابية بيج سادة). التطبيق يرجّع الملف كله معدّل في كل الخانات اللي ليها علاقة، ويشيل أي ذكر قديم بيتعارض.</div>
  <textarea data-op rows="3" placeholder="رأيي…">${esc(x.op||'')}</textarea><button class="b g" data-ex="opdo" style="width:100%">✅ نفّذ رأيي (يتطبق على كل الأوامر فورًا)</button><div style="display:flex;gap:6px"><button class="b bl" data-ex="opcopy" style="flex:1">📋 انسخ الأمر</button><button class="b" data-ex="opsend">📤 ابعته</button></div>
  <textarea data-bp2 rows="3" placeholder="الصق رد التطبيق هنا"></textarea><button class="b g" data-ex="opapply" style="width:100%">✓ نفّذ رأيي على كل الخانات</button></details>`;
 const gen=L?`<details style="margin-top:8px;border:1px solid #10b981;border-radius:10px;padding:8px"${id?'':' open'}><summary style="font-weight:700">✨ ${t==='chars'?'كوّن الشخصية':'صمّم المكان'} أو اوصفها من صورة</summary><div class="m">اكتب الفكرة، ابعت الأمر لـ ChatGPT، والصق الرد هنا فيملا الخانات لوحده.</div>
  <textarea data-e="seed" rows="3" placeholder="${t==='chars'?'مثال: صيدلي مصري خمسيني طيب وساخر، 3D بأسلوب أفلام الرسوم، بيلبس بالطو أبيض ونضارة':'مثال: صيدلية شعبية صغيرة في المنصورة بالليل، كاونتر خشب ورفوف دوا'}">${esc(x.seed||'')}</textarea>
  ${t==='places'?'<button class="b g" data-ex="bible!" style="width:100%">📤 ابعت الأمر وكل صور المكان لـ ChatGPT</button><button class="b" data-ex="bible" style="width:100%">📋 انسخ الأمر بس</button>':'<div style="display:flex;gap:6px"><button class="b bl" data-ex="bible" style="flex:1">📋 انسخ الأمر</button><button class="b" data-ex="bible!">📤 ابعته</button></div>'}
  <button class="b g" data-ex="imgai" style="width:100%">🤖 اوصف من ${t==='places'?'الصور':'الصورة'} واملا الخانات على طول</button>${t==='places'?'':'<button class="b bl" data-ex="imgdesc" style="width:100%">🔍 أو ابعت الصورة والأمر لـ ChatGPT</button>'}<div class="m" style="font-size:12px">${t==='places'?'ارفع صور المكان من فوق، وكلها بتتبعت مع الأمر بجهاتها. اختار التطبيق،':'ارفع الصورة من الزرار اللي فوق، ابعتها مع الأمر لأي تطبيق تختاره،'} والصق الرد تحت. الخانات بتتملي وتقدر تعدّلها قبل الحفظ.</div>
  <textarea data-bp rows="3" placeholder="الصق رد ChatGPT هنا"></textarea><button class="b g" data-ex="parse" style="width:100%">✍️ املا الخانات من الرد</button></details>`:'';
 const refs=L?`<details style="margin-top:8px;border:1px solid #38bdf8;border-radius:10px;padding:8px"><summary style="font-weight:700">🖼️ المراجع المعتمدة (${(x.img?1:0)+Object.keys(x.refs).filter(k=>x.refs[k]).length}/${(t==='chars'?CREF:PREF).length})</summary>${C.libARsel()}<div class="m">الرئيسية كفاية في الغالب. أي مرجع إضافي بيتبعت ومعاه الرئيسية علشان يطلع نفس ${t==='chars'?'الشخصية':'المكان'}. لما الصورة تعجبك ارفعها في خانتها واضغط حفظ.</div>
  <div style="border:1px dashed #38bdf8;border-radius:10px;padding:8px;margin:6px 0"><b style="font-size:13px">✏️ عدّل الصورة الرئيسية</b><div class="m" style="font-size:12px">ارفع الصورة في «الرئيسية» الأول، اكتب التعديل، وابعتها لتطبيق الصور. الباقي بيفضل زي ما هو. لما ترجع بالنتيجة ارفعها في «الرئيسية» واضغط حفظ.</div><textarea data-edtx rows="2" placeholder="مثال: غيّر لون البالطو لأزرق، وضيف نضارة، وسيب باقي الملامح زي ما هي"></textarea><button class="b bl" data-ex="imgedit" style="width:100%">✏️ ابعت الصورة مع التعديل</button></div>
  ${(t==='chars'?CREF:PREF).map(([k,l],ix)=>{const im=k==='img'?x.img:x.refs[k];return (ix===1?'<details style="margin-top:6px"><summary class="m">➕ مراجع إضافية (اختياري، لو الشكل بيتغير في زوايا معينة)</summary>':'')+`<div style="border-top:1px dashed #334155;padding:6px 0"><b style="font-size:13px">${l}</b><div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap"><img data-rimg="${k}" ${im?`src="${im}"`:'style="display:none"'} width="56" height="56" style="object-fit:cover;border-radius:8px"><button class="b bl" data-ex="ref:${k}" style="margin:0">📤 اطلبها${k==='img'?'':' (مع الرئيسية)'}</button><button class="b" data-ex="refc:${k}" style="margin:0">📋</button><label class="b" style="margin:0">⬆️ ارفع<input type="file" accept="image/*" data-rup="${k}" hidden></label>${im&&k!=='img'?`<button class="b r" data-ex="rdel:${k}" style="margin:0">✕</button>`:''}</div></div>`}).join('')}</details></details>`:'';
 if(t==='chars')body+=gen+f('look','الشكل المختصر (سطر بيدخل في كل أمر)',2,'مثال: رجل خمسيني أصلع بنضارة دهبي وبالطو أبيض وشنب رمادي')+f('style','الأسلوب البصري',0,'مثال: 3D ناعم بإضاءة سينمائية')
  +`<details style="margin-top:8px;border:1px solid #334155;border-radius:10px;padding:8px" open><summary style="font-weight:700">👔 اللبس والتفاصيل الثابتة</summary><div class="m" style="font-size:12.5px">النضارة والبالطو والكوتشي مكانهم هنا، مش في «الأشياء». لو بتتغير في حلقة أو مشهد، غيّرها من «✏️ تغييرات هنا بس» جوه العمل.</div>`+f('costume','الملابس الأساسية (القطعة واللون واللوجو والحذاء)',2,'مثال: بالطو أبيض عليه لوجو Dr/H على الجيب الشمال، قميص أزرق، كوتشي أبيض')+f('acc','الإكسسوارات',2,'مثال: نضارة سودا بإطار مستطيل، ساعة في الإيد الشمال')+`<button class="b" data-ex="lockfit" style="width:100%">${C.lockLbl(x)}</button>`+f('lock','🔒 الثوابت LOCKED (في كل الأعمال، إلا لو غيّرتها هنا بس)',2)+`</details>`
  
 +`<details style="margin-top:8px" open><summary style="font-weight:700">🗣️ الصوت (الوصف، اللهجة، الأداء، عينة صوت)</summary>`+f('voice','وصف الصوت بالعربي (الطبقة، السن، النبرة، السرعة، لازمة)',2,'مثال: صوت رجل ستيني أجش وبطيء، بيمط آخر الكلمة')+f('voiceEn','Voice (EN) ثابت، بيتنسخ حرفيًا في كل أمر فيديو',2,'male, 60s, deep raspy voice, slow pace, Egyptian Arabic accent')+`<label class="l">اللهجة</label><select data-e="dialect">${opts(DIALECTS,x.dialect)}</select>`+f('tone','🎭 أسلوب الأداء والشخصية',2,'مثال: ساخر وهادئ، بيرد بسؤال')
  +`<label class="l">🎙️ عينة صوت (اختياري: للمنصات اللي بتقبل ملف صوت أو لمزامنة الشفايف)</label><div data-aud></div><label class="b" style="display:inline-block">📥 رفع عينة صوت<input type="file" accept="audio/*" data-aup hidden></label></details>`+`<details style="margin-top:8px"><summary style="font-weight:700">📘 ملف الهوية (Character Bible)</summary>`+CB.filter(([k])=>!['name','look','style','voice','voiceEn','tone','costume','acc','lock'].includes(k)).map(([k,l])=>f(k,l,['lock','flex','vary'].includes(k)?2:0)).join('')+`</details>`
+refs;
 if(t==='places')body+=gen+f('desc','الوصف الثابت المختصر (بيدخل في كل أمر)',2)+f('style','الأسلوب البصري',0)+`<details style="margin-top:8px"><summary style="font-weight:700">📘 ملف المكان (Location Bible)</summary>`+LB.filter(([k])=>!['name','desc','style'].includes(k)).map(([k,l])=>f(k,l,2)).join('')+`</details>`+refs;
 if(t==='props')body+='<div class="m" style="margin-top:6px">💡 الأشياء للحاجة اللي ليها دور لوحدها: بتتمسك، أو بتتنقل، أو ليها لقطة قريبة. لبس الشخصية ونضارتها مكانهم في ملف الشخصية.</div>'+f('desc','الوصف الثابت (الشكل، اللون، الحجم، الخامة، أي كتابة عليها)',3,'مثال: علبة دوا بيضا عليها شريط أزرق ولوجو صيدلية Dr/H')+f('owner','مع مين أو فين بتظهر (اختياري)',0,'مثال: في إيد فهيم / على الكاونتر')+f('lock','🔒 المقفول LOCKED (ما يتغيرش أبدًا)',2,'مثال: الشكل واللون والشريط الأزرق واللوجو')+f('flex','المرن FLEXIBLE (يتغير بقرار إخراجي)',2)+f('vary','المتغير حسب اللقطة VARIABLE',2,'مثال: الزاوية ومكانها في اللقطة');
 if(t==='frames')body+=`<label class="l">مين في الكادر</label>${C.lib.chars.map(c=>`<label style="display:inline-flex;gap:4px;margin:4px 8px 0 0;align-items:center"><input type="checkbox" data-fc="${c.id}" ${(x.chars||[]).includes(c.id)?'checked':''} style="width:auto">${esc(c.name)}</label>`).join('')||'<div class="m">ضيف شخصيات الأول</div>'}<label class="l">المكان</label><select data-e="place"><option value="">—</option>${C.lib.places.map(p=>`<option value="${p.id}"${p.id===x.place?' selected':''}>${esc(p.name)}</option>`).join('')}</select><label class="l">الزاوية</label><select data-e="angle">${opts([['','—']].concat(ANGLES),x.angle)}</select>`+f('note','مين واقف فين (اختياري)',2,'مثال: فهيم ورا الكاونتر يمين، والزبون قدامه شمال');
 x.worksTxt=(x.works||[]).join('، ');body+=f('worksTxt','🎬 تابع لأنهي عمل (لو أكتر من واحد افصل بفاصلة)',0,'مثال: هبد طبي');
 body+=f('tags','🏷️ كلمات للبحث (اختياري، أي كلام تدوّر بيه)',0,t==='props'?'مثال: ابتسامة، سنان، إعلان أسنان':'مثال: صيدلي، عجوز، كوميدي');
 o.innerHTML=`<div style="background:#0f172a;border:1px solid #38bdf8;border-radius:16px 16px 0 0;width:100%;max-height:88vh;overflow:auto;padding:12px;color:#fff"><b>${id?'تعديل':'إضافة'} ${T[t][1]}</b>${body}
 ${L?'':`<label class="l">🖼️ الصورة ${t==='frames'?'(صورة المرجع)':'(مرجع)'}</label>${x.img?`<img src="${x.img}" style="max-width:100%;border-radius:10px">`:''}<input type="file" accept="image/*" data-eimg>`}
 ${t==='props'?`<button class="b bl" data-ex="sheet">📋 أمر صورة مرجع للأداة</button>`:''}
 ${id&&(t==='chars'||t==='places')?C.framesOfHtml(t,id):''}
 ${id&&t==='places'&&C.viewKit?`<button class="b g" data-kit="${id}" style="width:100%">🧭 صور المكان من كل الجهات</button>`:''}
 ${id&&t!=='frames'?`<button class="b" data-ex="vers" style="border-color:#a78bfa">👔 النسخ (${(x.vers||[]).length}) لبس أو سن أو شكل تاني</button>`:''}
 <div style="display:flex;gap:6px;margin-top:10px"><button class="b g" data-ex="save" style="flex:2">💾 حفظ</button>${id?'<button class="b r" data-ex="del">🗑️</button>':''}<button class="b" data-ex="x" style="flex:1">إلغاء</button></div></div>`;
 document.body.appendChild(o);
 const audBox=()=>{const b=o.querySelector('[data-aud]');if(!b)return;C.idb.get('voice:'+x.id).then(v=>{if(v&&v.blob){b.innerHTML=`<audio controls src="${URL.createObjectURL(v.blob)}" style="width:100%"></audio><div class="m">${esc(v.name||'')}</div><button class="b" data-ex="aexp" style="margin:0">📤 تصدير العينة</button> <button class="b r" data-ex="adel" style="margin:0">✕ امسح العينة</button>`}else b.innerHTML='<div class="m">مفيش عينة.</div>'})};audBox();
 /* 📷 صور المكان: كذا صورة مرة واحدة، وكل صورة ليها جهتها */
 if(t==='places'){const R=x.refs||{},G=[];[['n',R.v_n||x.img],['e',R.v_e],['s',R.v_s],['w',R.v_w],...[1,2,3,4,5,6].map(q=>['more',R['p'+q]])].forEach(([k,u])=>{if(u)G.push({k,u})});
  const KN=[['n','⭐ قدام (الرئيسية)'],['e','يمين'],['s','ورا'],['w','شمال'],['more','زاوية أو تفصيلة'],['out','🏪 من بره (يتحفظ مكان لوحده)']],one=(g,k)=>{if(['n','e','s','w'].includes(k))G.forEach(q=>{if(q!==g&&q.k===k)q.k='more'});g.k=k},
  sync=()=>{if(G.length&&!G.some(g=>g.k==='n')){const f=G.find(g=>g.k==='more')||G.find(g=>g.k!=='out');if(f)f.k='n'}const m=G.find(g=>g.k==='n');x.img=m?m.u:'';x._g=G;o.querySelectorAll('[data-rimg="img"]').forEach(im=>{im.src=x.img||'';im.style.display=x.img?'':'none'})},
  gal=()=>{const b=o.querySelector('[data-pgal]');if(!b)return;b.innerHTML=`<b>📷 صور المكان (${G.length})</b><div class="m" style="font-size:12.5px">ارفع كذا صورة مرة واحدة، ومن غير ما تجمّعهم في صورة. قول كل واحدة جهة إيه وإنت واقف في نص المكان وباصص على أهم حيطة.</div>${G.map((g,j)=>`<div style="display:flex;gap:8px;align-items:center;margin-top:8px"><img src="${g.u}" alt="" style="width:84px;height:64px;object-fit:cover;border-radius:8px;flex:none"><select data-pgk="${j}" style="flex:1;min-width:0;padding:10px" aria-label="جهة الصورة">${KN.map(([k,n])=>`<option value="${k}"${g.k===k?' selected':''}>${n}</option>`).join('')}</select><button class="b r" data-pgx="${j}" style="margin:0;min-width:44px;min-height:44px" aria-label="شيل الصورة">✕</button></div>`).join('')}${G.length<10?'<label class="b g" style="display:block;margin:10px 0 0;padding:13px;text-align:center;cursor:pointer">📷 ارفع صور المكان (اختار أكتر من صورة)<input type="file" accept="image/*" multiple data-pgup hidden></label>':''}`};
  gal();o.addEventListener('change',async e=>{const d=e.target.dataset;if(d.pgk!==undefined){one(G[+d.pgk],e.target.value);sync();gal();return}if(d.pgup===undefined||!e.target.files.length)return;const F=[...e.target.files];C.toast('⏳ بحمّل '+F.length+' صورة…');let bad=0;for(const f of F){if(G.length>=10){C.toast('أقصى عدد 10 صور للمكان');break}const u=await C.shrinkImg(f,1200);if(!u){bad++;continue}G.push({u,k:G.some(g=>g.k==='n')?'more':'n'})}sync();gal();C.toast(bad?'⚠️ '+bad+' صورة ما اتقرتش':'اتحمّلوا ✓ حدد جهة كل صورة واضغط حفظ',4000)});
  o.addEventListener('click',e=>{const b=e.target.closest('[data-pgx]');if(!b)return;G.splice(+b.dataset.pgx,1);sync();gal()})}
 o.addEventListener('change',async e=>{const d=e.target.dataset;if(d.eimg!==undefined&&e.target.files[0]){x.img=await C.shrinkImg(e.target.files[0],t==='frames'?900:560);C.toast('اتحطت الصورة ✓ اضغط حفظ')}
  if(d.rup==='sheetmain'&&e.target.files[0]){const v=await C.shrinkImg(e.target.files[0],1600);if(!v){C.toast('الصورة ما اتقرتش');return}C.setSheet(x,v);o.querySelectorAll('[data-rimg="img"]').forEach(im=>{im.src=v;im.style.display=''});const m=o.querySelector('[data-shm]');if(m)m.textContent='✅ كاركتر شيت معتمد. اضغط حفظ.';C.toast('✅ بقى المرجع الرئيسي. '+C.sheetCheck+' اضغط حفظ',5000);e.target.value='';return}
  if(d.rup==='img'&&x.sheet&&e.target.files[0]&&!confirm('الشخصية ليها كاركتر شيت معتمد. تستبدله بالصورة دي؟')){e.target.value='';return}
  if(d.rup==='img'&&e.target.files[0]&&x.sheet){x.refs.prev=x.img;x.sheet=0;const m=o.querySelector('[data-shm]');if(m)m.textContent='صورة عادية. الأحسن تعمل لها كاركتر شيت من ②.'}
  if(d.rup&&e.target.files[0]){const v=await C.shrinkImg(e.target.files[0],d.rup==='img'?720:640);if(!v){C.toast('الصورة ما اتقرتش');return}if(d.rup==='img')x.img=v;else x.refs[d.rup]=v;o.querySelectorAll('[data-rimg="'+d.rup+'"]').forEach(im=>{im.src=v;im.style.display=''});C.toast('اتحطت ✓ اضغط حفظ')}
  if(d.aup!==undefined&&e.target.files[0]){const f=e.target.files[0];if(f.size>15e6){C.toast('الملف كبير (أكتر من 15 ميجا)');return}await C.idb.set('voice:'+x.id,{blob:f,name:f.name,type:f.type});x.hasAudio=true;audBox();C.toast('اتحفظت العينة ✓ اضغط حفظ')}});
 o.onclick=e=>{const b=e.target.closest('[data-ex]');if(e.target===o){o.remove();return}if(!b)return;const a=b.dataset.ex;
  o.querySelectorAll('[data-e]').forEach(el=>x[el.dataset.e]=el.value);x.chars=[...o.querySelectorAll('[data-fc]')].filter(c=>c.checked).map(c=>c.dataset.fc);
  if(a==='x'){o.remove();return}
  if(a==='opdo'){const opn=(o.querySelector('[data-op]').value||'').trim();x.op=opn;x.dna='';C.libSave();C.toast(opn?'اتنفّذ ✓ رأيك دلوقتي في كل أمر شيت وأمر لقطة':'اتمسح الرأي',4000);return}
  if(a==='opcopy'||a==='opsend'){const opn=(o.querySelector('[data-op]').value||'').trim();if(!opn){alert('اكتب رأيك الأول');return}x.op=opn;C.libSave();const tx=C.opinionPrompt(t,x,opn);a==='opsend'?C.toGPT(tx):C.copy(tx,'اتنسخ ✓ الصقه في ChatGPT');return}
  if(a==='imgedit'){const ed=((o.querySelector('[data-edtx]')||{}).value||'').trim();if(!x.img){alert('ارفع الصورة الرئيسية الأول');return}if(!ed){alert('اكتب التعديل المطلوب');return}C.toGPT('Edit the attached image. Apply ONLY this change (in Arabic, translate faithfully): '+ed+'\nKeep everything else exactly identical: same face identity, proportions, style, lighting, background, framing and image size. Do not redesign anything. No text, no watermark.',[C.dataFile(x.img,'edit-'+(x.name||'ref'))]);return}
  if(a==='imgdesc'){if(!x.img){alert('ارفع الصورة الأول من الزرار اللي فوق تحت الاسم');return}C.toGPT(C.imgDescPrompt(t,x),[C.dataFile(x.img,'master-'+(x.name||'ref'))]);return}
  if(a==='bible'||a==='bible!'){const PF=t==='places'?C.placeFiles(x):[];if(!PF.length)C._asked=null;const tx=PF.length?C.imgDescPrompt(t,x):(t==='chars'?C.bibleCharPrompt:C.biblePlacePrompt)(x.seed,x);if(a==='bible!')C.toGPT(tx,t==='places'?PF:[]);else C.copy(tx,'اتنسخ ✓ الصقه في ChatGPT'+(PF.length?' وارفع معاه صور المكان':''));return}
  if(a==='parse'||a==='opapply'){const v=(o.querySelector(a==='opapply'?'[data-bp2]':'[data-bp]').value||'').trim();if(!v){alert('الصق رد ChatGPT الأول');return}const LL=t==='chars'?CB:LB,ask=a==='parse'?(C._asked&&C._asked.some(k=>LL.some(z=>z[0]===k))?C._asked:LL.map(z=>z[0])):[];
   const fill=got=>{const n=Object.keys(got).length;Object.entries(got).forEach(([k,val])=>{x[k]=val;const el=o.querySelector('[data-e="'+k+'"]');if(el)el.value=val});const miss=ask.filter(k=>!got[k]&&!(x[k]||'').toString().trim()).map(k=>(LL.find(z=>z[0]===k)||[,k])[1]);if(a==='opapply'){x.dna='';const b2=o.querySelector('[data-bp2]');if(b2)b2.value=''}C.toast('اتملت '+n+' خانة ✓'+(miss.length?' ناقص (املاه يدوي): '+miss.slice(0,4).join('، ')+(miss.length>4?' و'+(miss.length-4)+' تاني':'')+'.':'')+' راجعها واضغط حفظ'+(a==='opapply'?' (والبصمة القديمة اتمسحت، اطلب الجديدة من 🧬)':''),5000)};
   const got=C.fieldParse(v,LL),n=Object.keys(got).length;if(n>=Math.max(1,ask.length*.6)||a==='opapply'&&n){fill(got);return}
   const weak='الرد مش مكتوب بالبنود المطلوبة، ففهمت منه '+n+' بس. دوس «📋 انسخ الأمر» من جديد، وابعته في محادثة جديدة، والصق الرد كله.';
   if(!C.gemKey()){if(n>2)fill(got);else alert(weak);return}
   b.disabled=true;const tx=b.textContent;b.textContent='🤖 جيميناي بيرتّب الرد…';C.fieldAI(t,x,v).then(g2=>{const g=Object.assign(g2,got);if(n<=2)for(const k in got)if(got[k].length>400&&g2[k])g[k]=g2[k];fill(n<=2?Object.assign({},got,g2):g)}).catch(()=>{if(n>2)fill(got);else alert(weak)}).finally(()=>{b.disabled=false;b.textContent=tx});return}
  if(a==='lockfit'){const el=o.querySelector('[data-e="lock"]'),cut=(t,q)=>q&&t.includes(q)?t.replace(q,'').replace(/،\s*،/g,'،').replace(/^[\s،]+|[\s،]+$/g,''):t,on=x.lockFit&&(x.lock||'').includes(x.lockFit),now=[x.costume,x.acc].map(v=>(v||'').trim()).filter(v=>v&&v!=='غير ظاهر').join('، ');
   if(on&&(x.lockFit===now||!now)){x.lock=cut(x.lock,x.lockFit);x.lockFit='';C.toast('🔓 اتفتح: اللبس بقى يقبل التغيير. اضغط حفظ',3500)}
   else{if(!now){C.toast('اكتب اللبس أو الإكسسوارات الأول');return}let L=cut((x.lock||'').trim(),x.lockFit||'');[x.costume,x.acc].forEach(v=>{L=cut(L,(v||'').trim())});x.lock=[L,now].filter(Boolean).join('، ');x.lockFit=now;C.toast('🔒 اتقفل. اضغط حفظ',3500)}
   el.value=x.lock;b.textContent=C.lockLbl(x);return}
  if(a==='fbsend'){if(!x.img&&!(x.look||x.seed||x.face||'').trim()){alert('ارفع صورة للشخصية من ①، أو اكتب وصفها الأول');return}C.toGPT(C.sheetPrompt(x),x.img?[C.dataFile(x.img,'master-'+(x.name||'ref'))]:[]);return}
  if(a==='imgai'){if(!x.img){alert('ارفع الصورة الأول من الزرار اللي فوق تحت الاسم');return}if(!C.gemKey()){C.agentKeyBox();return}b.disabled=true;const tx=b.textContent;b.textContent='🤖 بيوصف الصورة…';C.imgDescPrompt(t,x);C.fieldAI(t,x).then(g=>{let n=0;for(const k in g){x[k]=g[k];n++;const el=o.querySelector('[data-e="'+k+'"]');if(el)el.value=g[k]}C.toast(n?'اتملت '+n+' خانة ✓ راجعها واضغط حفظ':'جيميناي ما ردّش بوصف. جرّب تاني',4500)}).catch(e=>{C.log&&C.log('imgai',e);C.toast('⚠️ '+(e instanceof SyntaxError?'الرد جه ناقص. دوس تاني':e.message||'حصل خطأ'),5000)}).finally(()=>{b.disabled=false;b.textContent=tx});return}
  if(a.startsWith('ref:')||a.startsWith('refc:')){const k=a.split(':')[1],tx=C.refPrompt(t,x,k);if(t==='places'&&k!=='img'&&a.startsWith('ref:')&&C.walk&&((get(t,x.id)||{}).maket)){if(confirm('المكان ده ليه مجسم، فالزاوية هتتاخد منه مظبوطة. لو عدّلت حاجة هنا ولسه ما حفظتهاش، دوس إلغاء واحفظ الأول. نكمّل؟'))C.walk(x.id,null,null,k==='a2'?'s':'c');return}if(a.startsWith('refc:')){C.copy(tx,'اتنسخ أمر الصورة ✓');return}if(k!=='img'&&!x.img){alert('ارفع الصورة الرئيسية (Master) الأول');return}C.toGPT(tx,k==='img'?[]:[C.dataFile(x.img,'master-'+(x.name||'ref'))]);return}
  if(a.startsWith('rdel:')){const k=a.split(':')[1];delete x.refs[k];const im=o.querySelector('[data-rimg="'+k+'"]');if(im)im.style.display='none';b.remove();return}
  if(a==='aexp'){C.idb.get('voice:'+x.id).then(v=>{if(!v||!v.blob)return;const u=URL.createObjectURL(v.blob),l=document.createElement('a');l.href=u;l.download=v.name||('voice-'+(x.name||'')+'.mp3');document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)});return}
  if(a==='adel'){C.idb.del('voice:'+x.id);x.hasAudio=false;audBox();return}
  if(a==='vers'){o.remove();C.verSheet(t,x.id);return}
  if(a==='newf'){o.remove();editor('frames',null,t==='chars'?{chars:[x.id]}:{place:x.id});return}
  if(a==='sheet'&&t==='props'){C.copy(C.propRefPrompt(x),'اتنسخ أمر الصورة ✓ الصقه في Gemini أو ChatGPT');return}
  if(a==='sheet'){C.copy(t==='chars'?`Character reference sheet, full body front view + 3/4 view + side view + close-up face, neutral pose, plain light grey background, consistent design. Character: ${x.name}. Look (Arabic description, translate faithfully): ${x.look||''}. No text, no watermark.`:t==='props'?`Product/prop reference image on a plain light grey background, front and 3/4 view, true colors and scale details. Prop: ${x.name}. Description (Arabic, translate faithfully): ${x.desc||''}. No watermark.`:`Wide establishing reference image of a location, no people, clear layout. Location: ${x.name}. Description (Arabic, translate faithfully): ${x.desc||''}. No text, no watermark.`,'اتنسخ أمر الصورة ✓ الصقه في Gemini أو ChatGPT');return}
  if(a==='del'){if(!confirm('تمسح «'+(x.name||'')+'» من المكتبة؟ (هيتشال من كل الاستوديوهات)'))return;C.lib[t]=C.lib[t].filter(y=>y.id!==x.id);C.libSave();C.idb.del('voice:'+x.id);if(C._castP&&!C._castDummy){C.castDrop(C._castP(),t,x.id);C._castS&&C._castS()}o.remove();C._castR&&C._castR();return}
  if(a==='save'){if(!(x.name||'').trim()){alert('اكتب الاسم');return}x.works=C.splitWorks(x.worksTxt);delete x.worksTxt;x._ts=Date.now();const k=C.lib[t].findIndex(y=>y.id===x.id);/* صور الجهات بتتحفظ من شاشتها، فما نرجعش نسخة قديمة فوقها */if(k>=0&&t==='places'){const o=C.lib[t][k];x.walls=o.walls;x.refs=x.refs||{};x.maket=o.maket;x.wallsAuto=o.wallsAuto;['n','e','s','w','top'].forEach(q=>['v_','b_'].forEach(h=>{const v=(o.refs||{})[h+q];if(v)x.refs[h+q]=v;else delete x.refs[h+q]}));if(!x.img&&o.img&&!x._g)x.img=o.img}
   if(t==='places'&&x._g){const G=x._g,f=x.refs=x.refs||{};['v_n','v_e','v_s','v_w','p1','p2','p3','p4','p5','p6'].forEach(q=>delete f[q]);let n=0;for(const g of G){if('esw'.includes(g.k))f['v_'+g.k]=g.u;else if(g.k==='more'&&n<6)f['p'+(++n)]=g.u;else if(g.k==='out')C.lib.places.push({id:'p'+Date.now()+Math.random().toString(36).slice(2,5),name:'واجهة '+(x.name||'').slice(0,30).trim(),desc:'',img:g.u,works:(x.works||[]).slice(),tags:'',vers:[],refs:{},_ts:Date.now()})}}
   delete x._g;if(k>=0)C.lib[t][k]=x;else C.lib[t].push(x);if(!C.libSave())return;
   if(!id&&C._castP){const P=C._castP();C.selOf(P)[t].push(x.id);C._castS&&C._castS()}o.remove();C.toast('اتحفظ ✓');C._castR&&C._castR()}}}
/* ================= 📚 مكتبة الإنتاج (Production Bible): أدوار الخبراء + أكواد @ + نسخ + باكدج لأي أداة + حفظ Drive والكمبيوتر ================= */
const KINDS=['chars','places','props','frames'];
/* أدوار المكتبة: كل أمر بيطلع من المكتبة بيبدأ بالفريق المتخصص في نوعه (الأسماء تتعدّل من صفحة المكتبة) */
const LR_DEF={char:['مصمم شخصيات، وفنان كونسبت، ومصمم إضاءة','character designer, concept artist and lighting designer'],
 ver:['مصمم أزياء، ومصمم شخصيات، ومصمم إضاءة','costume designer, character designer and lighting designer'],
 place:['مصمم مناظر، ومهندس ديكور، ومدير تصوير، ومصمم إضاءة','production designer, set designer, cinematographer and lighting designer'],
 prop:['مصمم إكسسوارات تصوير، ومصوّر منتجات، ومصمم إضاءة','prop designer, product photographer and lighting designer'],
 frame:['مخرج، ومدير تصوير، ومصمم إضاءة، ومشرف راكور','film director, cinematographer, lighting designer and continuity supervisor'],
 voice:['مهندس صوت، ومخرج أداء صوتي، ومدرّب لهجات','sound engineer, voice director and dialect coach'],
 pkg:['مخرج، ومدير فني، ومشرف راكور','film director, art director and continuity supervisor']};
C.LR_DEF=LR_DEF;
C.LR_NAMES={char:'صور الشخصية',ver:'نسخ الشخصية (لبس/سن)',place:'صور المكان',prop:'صور الأشياء',frame:'مرجع الكادر',voice:'الصوت',pkg:'الاستخدام في لقطة'};
C.libRoles=()=>{let m={};try{m=JSON.parse(localStorage.getItem('hs_libRoles')||'{}')}catch(e){}const o={};for(const k in LR_DEF)o[k]=[((m[k]&&m[k][0])||'').trim()||LR_DEF[k][0],((m[k]&&m[k][1])||'').trim()||LR_DEF[k][1]];return o};
C.libRole=k=>'You are a world-class team: '+C.libRoles()[k][1]+', working at the level of the best international productions. Follow every instruction below precisely and deliver the best possible result.\n\n';
const QL='Quality rules (mandatory): no distorted or misspelled text, no extra or missing fingers, no deformed hands or faces; every character keeps exactly the same facial features, hairstyle and outfit as in the references; no watermark.';
C.libQual=t=>{try{if(localStorage.getItem('hs_qualOn')==='0')return t}catch(e){}return t.replace(/\s*$/,'')+'\n'+QL};


const slug=v=>String(v||'').trim().replace(/^@/,'').replace(/\s+/g,'_');
C.verOf=(x,vid)=>(x&&vid&&(x.vers||[]).find(v=>v.id===vid))||null;
/* وصف العنصر الكامل (بيدخل في الباكدج وفي توسيع الأكواد) */
C.itemDesc=function(t,x,ver){const L=[];
 if(t==='chars'){L.push('CHARACTER «'+x.name+'»'+' — identical in every shot:',bibleTxt(x,CB)||C.charLook(x));
  if(ver)L.push('VERSION «'+ver.name+'» (changes ONLY this, face and identity stay the same): '+(ver.desc||''));
  if((x.voiceEn||'').trim())L.push('Voice (use exactly): '+x.voiceEn.trim());else if(x.voice)L.push('Voice: '+x.voice);if(x.dialect)L.push('Dialect: '+dn(x.dialect))}
 else if(t==='places'){L.push('LOCATION «'+x.name+'»'+' — same layout, furniture, colors and light sources in every shot:',bibleTxt(x,LB)||x.desc||'');if(ver)L.push('VARIANT «'+ver.name+'»: '+(ver.desc||''))}
 else if(t==='props'){L.push('PROP «'+x.name+'»'+' — same shape, color, size and markings every time:',x.desc||'');if((x.lock||'').trim())L.push('LOCKED (never changes): '+x.lock.trim());if((x.flex||'').trim())L.push('FLEXIBLE (only by director decision): '+x.flex.trim());if((x.vary||'').trim())L.push('VARIABLE by shot: '+x.vary.trim());if(x.owner)L.push('Usually with / at: '+x.owner);if(ver)L.push('VARIANT «'+ver.name+'»: '+(ver.desc||''))}
 else{const pl=get('places',x.place);L.push('FRAME REFERENCE «'+x.name+'»: '+(x.chars||[]).map(id=>(get('chars',id)||{}).name).filter(Boolean).join(' + ')+(pl?' in '+pl.name:'')+(x.angle?', angle: '+C.pick(ANGLES,x.angle)[1]:'')+(x.note?'. Staging: '+x.note:''))}
 return L.filter(v=>(v||'').trim()).join('\n')};

/* الأوامر */
C.usePrompt=(t,x,ver,want)=>C.libQual(C.libRole('pkg')+`Use the attached reference images as the exact identity and design reference for «${x.name}»${ver?' (version «'+ver.name+'»)':''}. Do not redesign anything.
${(want||'').trim()?'WHAT TO MAKE (Arabic, translate faithfully):\n'+want.trim()+'\n\n':''}LIBRARY REFERENCE (Arabic descriptions, translate faithfully):
${C.itemDesc(t,x,ver)}${t==='chars'&&x.sheet&&!(ver&&ver.img)?'\n'+C.SHEETNOTE:''}`);
C.verPrompt=(t,x,v)=>C.libQual(C.libRole(t==='chars'?'ver':t==='places'?'place':'prop')+`Create ONE image. The attached image is the approved MASTER reference of «${x.name}». Keep ${t==='chars'?'the exact same face, identity, facial proportions, body proportions, skin tone and hair':t==='places'?'the exact same architecture, furniture layout, doors and windows':'the exact same shape, proportions and materials'}; change ONLY what the version describes.
${t==='chars'?'Full body, front view, neutral pose, plain light grey studio background, even soft lighting.':'Same framing and angle as the master reference.'}
Version «${v.name||''}» (Arabic, translate faithfully): ${v.desc||''}
No text, no labels, no watermark.
${t==='chars'&&x.sheet?C.SHEETNOTE+'\n':''}${C.FRAME(C.libAR(t==='chars'||t==='places'?'9:16':'1:1'),1)}`);
C.propRefPrompt=x=>C.libQual(C.libRole('prop')+`Create ONE prop reference image: front view and three-quarter view side by side on a plain light grey background, true colors, true scale, sharp material detail, even soft studio lighting.
Prop: ${x.name}
Description (Arabic, translate faithfully, do not add or change anything): ${x.desc||''}
${x.owner?'Context: '+x.owner+'\n':''}No watermark.\n${C.FRAME(C.libAR('16:9'))}`);
C.frameRefPrompt=f=>{const ch=(f.chars||[]).map(id=>get('chars',id)).filter(Boolean),pl=get('places',f.place);
 return C.libQual(C.libRole('frame')+`Create ONE frame reference image (a staging reference for continuity). The attached images are the approved references of the characters and the location: keep every identity, outfit and the location layout exactly.
${C.itemDesc('frames',f)}
${ch.length?'Characters:\n'+ch.map(c=>'- '+c.name+': '+C.charLook(c)).join('\n')+'\n':''}${pl?'Location: '+pl.name+' — '+(pl.desc||'')+'\n':''}Neutral expressions, natural standing positions exactly as described, vertical 9:16, lighting that matches the location. No text, no watermark.
${C.FRAME(C.libAR('9:16'))}`)};
C.voicePrompt=x=>C.libRole('voice')+`Design ONE consistent character voice that will be reused unchanged in every scene (for voice-design tools such as ElevenLabs Voice Design, and for describing the voice to video models such as Google Flow / Veo).
Character: ${x.name}
Voice (Arabic, translate faithfully): ${x.voice||'(suggest the best voice for this character)'}
${(x.voiceEn||'').trim()?'Current locked line: '+x.voiceEn.trim()+'\n':''}Dialect: ${x.dialect?dn(x.dialect):'same as the work'}
Performance and personality: ${x.tone||'-'}
Look (to match the voice to the person): ${C.charLook(x)}
Deliver exactly:
1) VOICE_EN: one line (gender, age, pitch, timbre, pace, accent, signature habit) to paste unchanged into every video prompt.
2) VOICE_DESIGN: 2–3 sentences for a voice-generation tool.
3) TEST_LINES: three short lines in the character's dialect (Arabic) that show the personality.`;

/* 🖼️ الكادرات اللي فيها الشخصية أو المكان (الكادر محفوظ مرة واحدة ويظهر عند كل اللي فيه) */
C.framesOf=(t,id)=>(C.lib.frames||[]).filter(f=>t==='chars'?(f.chars||[]).includes(id):t==='places'?f.place===id:false);
C.framesOfHtml=function(t,id){const F=C.framesOf(t,id);return `<details style="margin-top:8px;border:1px solid #f59e0b;border-radius:10px;padding:8px"${F.length?' open':''}><summary style="font-weight:700">🖼️ الكادرات اللي ${t==='chars'?'هو':'بتحصل'} فيها (${F.length})</summary>
 <div class="m">الكادر محفوظ مرة واحدة في «مراجع الكادر»، وبيظهر هنا وعند كل شخصية ومكان فيه.</div>
 ${F.map(f=>`<div style="display:flex;gap:8px;align-items:center;border-top:1px dashed #334155;padding:6px 0">${f.img?`<img src="${f.img}" style="width:52px;height:52px;object-fit:cover;border-radius:8px">`:'<div style="width:52px;height:52px;border-radius:8px;background:#0b1220;display:flex;align-items:center;justify-content:center">🖼️</div>'}<div style="flex:1;min-width:0;font-size:13px"><b>${esc(f.name||'')}</b><div class="m" style="font-size:12px">${esc((f.chars||[]).map(c=>(get('chars',c)||{}).name).filter(Boolean).join(' + ')+((get('places',f.place)||{}).name?' • '+get('places',f.place).name:''))}</div></div><button class="b" data-ca="edit:frames:${f.id}" style="margin:0">✏️</button></div>`).join('')}
 <button class="b" data-ex="newf" style="margin-top:6px">➕ كادر جديد ${t==='chars'?'فيه الشخصية دي':'في المكان ده'}</button></details>`};
/* صور العنصر */
const nmf=x=>slug(x.name)||'ref';
C.libImgs=function(t,x,ver){const L=[];
 if(t==='frames'){if(x.img)L.push(['frame',x.img,'صورة الكادر']);(x.chars||[]).forEach(id=>{const c=get('chars',id);if(c&&c.img)L.push(['c:'+id,c.img,c.name])});const pl=get('places',x.place);if(pl&&pl.img)L.push(['p',pl.img,pl.name]);return L}
 if(ver&&ver.img)L.push(['ver',ver.img,'النسخة: '+ver.name]);
 if(x.img)L.push(['img',x.img,'الرئيسية']);
 const R=t==='chars'?CREF:t==='places'?PREF:[];Object.entries(x.refs||{}).forEach(([k,v])=>{if(v)L.push([k,v,((R.find(z=>z[0]===k)||[])[1]||k)])});
 C.framesOf(t,x.id).forEach(f=>{if(f.img)L.push(['f:'+f.id,f.img,'كادر: '+(f.name||'')])});
 return L};

/* 📦 شيت الباكدج: الأمر بدور الخبير + الصور + الصوت، وتبعته لأي أداة */
C.pkgSheet=async function(t,id,k0,v0){const x=get(t,id);if(!x)return;let o=document.getElementById('pkgSh');if(o)o.remove();
 const vers=t==='frames'?[]:(x.vers||[]);let kind=k0||'use',vid=v0||'',want='',sel=null,aud=false;
 const voice=t==='chars'?await C.idb.get('voice:'+x.id):null;if(kind==='voice')aud=!!(voice&&voice.blob);
 const K=[['use','🎬 استخدمه في لقطة أو صورة'],['ref',t==='frames'?'🖼️ اطلب صورة الكادر':'🖼️ اطلب صورة المرجع']].concat(t==='chars'?[['voice','🗣️ أمر الصوت']]:[]);
 o=document.createElement('div');o.id='pkgSh';o.style.cssText='position:fixed;inset:0;z-index:97;background:#000c;display:flex;align-items:flex-end';document.body.appendChild(o);
 const ver=()=>C.verOf(x,vid);
 const txt=()=>kind==='voice'?C.voicePrompt(x):kind==='ref'?(ver()?C.verPrompt(t,x,ver()):t==='props'?C.propRefPrompt(x):t==='frames'?C.frameRefPrompt(x):C.refPrompt(t,x,'img')):C.usePrompt(t,x,ver(),want);
 const defSel=()=>{const L=C.libImgs(t,x,ver()),s={};L.forEach(([k])=>{s[k]=kind==='voice'?false:t==='frames'?(kind==='ref'?k!=='frame':true):kind==='ref'?(!!ver()&&k==='img'):(k==='ver'||k==='img')});return s};
 const draw=()=>{if(!sel)sel=defSel();const L=C.libImgs(t,x,ver());
  o.innerHTML=`<div style="background:#0f172a;border:1px solid #10b981;border-radius:16px 16px 0 0;width:100%;max-height:90vh;overflow:auto;padding:12px;color:#fff">
  <div style="display:flex;align-items:center;gap:8px"><b style="flex:1">📋 أوامر «${esc(x.name)}»</b><button class="b" data-pk2="x" style="margin:0">✕</button></div>
  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">${K.map(([k,l])=>`<button class="b${k===kind?' g':''}" data-pk2="k:${k}" style="margin:0">${l}</button>`).join('')}</div>
  ${vers.length&&kind!=='voice'?`<label class="l">👔 النسخة</label><select data-pv><option value="">الأساسية</option>${vers.map(v=>`<option value="${v.id}"${v.id===vid?' selected':''}>${esc(v.name)}</option>`).join('')}</select>`:''}
  ${kind==='voice'?`<div style="border:1px solid #a78bfa;border-radius:10px;padding:8px;margin-top:8px;font-size:14px"><b>🗣️ صوت «${esc(x.name)}»</b><div class="m">${esc(x.voice||'لسه مفيش وصف صوت')}${x.voiceEn?'<br><span style="direction:ltr;display:block">'+esc(x.voiceEn)+'</span>':''}${x.dialect?'<br>اللهجة: '+esc(dn(x.dialect)):''}${x.tone?'<br>الأداء: '+esc(x.tone):''}</div>${voice&&voice.blob?`<audio controls src="${URL.createObjectURL(voice.blob)}" style="width:100%;margin-top:6px"></audio>`:'<div class="m">مفيش عينة صوت مرفوعة.</div>'}<button class="b" data-pk2="vedit" style="margin-top:6px">✏️ عدّل الصوت أو ارفع عينة</button></div>`:''}
  ${kind==='use'?`<label class="l">إيه المطلوب؟ (اختياري، بالعربي)</label><textarea data-pw rows="2" placeholder="مثال: فهيم واقف ورا الكاونتر بيضحك وبيدي الزبون كيس الدوا">${esc(want)}</textarea>`:''}
  ${L.length?`<label class="l">🖼️ الصور اللي هتتبعت (علّم اللي عايزه)</label><div style="display:flex;gap:8px;flex-wrap:wrap">${L.map(([k,src,l])=>`<label style="width:78px;text-align:center;font-size:11px;color:#cbd5e1"><img src="${src}" style="width:78px;height:78px;object-fit:cover;border-radius:8px;outline:${sel[k]?'3px solid #10b981':'1px solid #334155'}"><input type="checkbox" data-pi="${k}" ${sel[k]?'checked':''} style="width:auto"> ${esc(l)}</label>`).join('')}</div>`:`<div class="m" style="margin-top:6px">مفيش صور مرجعية لسه${kind==='ref'?'، والأمر ده هيعمل أول صورة':''}.</div>`}
  ${voice&&voice.blob?`<label style="display:flex;gap:6px;align-items:center;margin-top:8px;font-size:14px"><input type="checkbox" data-pa ${aud?'checked':''} style="width:auto">🎙️ ابعت عينة الصوت كمان (${esc(voice.name||'')})</label>`:''}
  ${kind==='ref'?C.libARsel():''}
  <label class="l">الأمر (بيبدأ بدور الفريق المتخصص، وتقدر تعدّله)</label><textarea data-pt rows="9" style="direction:ltr;font-size:12px">${esc(txt())}</textarea>
  <button class="b g" data-pk2="copy" style="width:100%;margin-top:8px">📋 انسخ الأمر</button>
  <div class="m" style="margin-top:6px">الصق الأمر في التطبيق اللي تختاره، وارفع صور المرجع بنفسك.</div></div>`;const ar=o.querySelector('[data-libar]');if(ar)ar.addEventListener('change',()=>setTimeout(draw,0))};
 draw();
 o.addEventListener('input',e=>{if(e.target.dataset.pw!==undefined){want=e.target.value;const p=o.querySelector('[data-pt]');if(p)p.value=txt()}});
 o.addEventListener('change',e=>{const d=e.target.dataset;if(d.pv!==undefined){vid=e.target.value;sel=null;draw()}if(d.pi){sel[d.pi]=e.target.checked;draw()}if(d.pa!==undefined)aud=e.target.checked});
 o.onclick=async e=>{if(e.target===o){o.remove();return}const b=e.target.closest('[data-pk2]');if(!b)return;const a=b.dataset.pk2;
  if(a==='x'){o.remove();return}
  if(a==='vedit'){o.remove();editor('chars',x.id);setTimeout(()=>{const v=[...document.querySelectorAll('#castEd summary')].find(s=>/الصوت/.test(s.textContent));if(v){v.parentNode.open=true;v.scrollIntoView({block:'start'})}},80);return}
  if(a.startsWith('k:')){kind=a.slice(2);sel=null;if(kind==='voice')aud=!!(voice&&voice.blob);draw();return}
  const T=o.querySelector('[data-pt]').value;
  if(a==='copy'){C.copy(T,'اتنسخ الأمر ✓');return}
  if(a==='send'){const F=C.libImgs(t,x,ver()).filter(([k])=>sel[k]).map(([k,src],i)=>C.dataFile(src,String(i+1).padStart(2,'0')+'-'+nmf(x)+'-'+k.replace(':','_')));
   if(aud&&voice&&voice.blob){try{F.push(new File([voice.blob],voice.name||('voice-'+nmf(x)+'.mp3'),{type:voice.type||voice.blob.type||'audio/mpeg'}))}catch(err){}}
   await C.sendFiles(T,F)}}};

/* 👔 النسخ: لبس تاني، سن تاني، المكان بالليل… الوش والهوية ثابتين */
C.verSheet=function(t,id){const x=get(t,id);if(!x||t==='frames')return;x.vers=x.vers||[];let o=document.getElementById('verSh');if(o)o.remove();let edit=null;
 o=document.createElement('div');o.id='verSh';o.style.cssText='position:fixed;inset:0;z-index:96;background:#000c;display:flex;align-items:flex-end';document.body.appendChild(o);
 const ph=t==='chars'?['مثال: لبس العيد','جلابية بيضا وطاقية، ونفس النضارة'] :t==='places'?['مثال: بالليل','نفس المكان بالليل، النور الأصفر بتاع الكاونتر بس والشارع ضلمة']:['مثال: مفتوحة','العلبة مفتوحة والشريط باين'];
 const draw=()=>{o.innerHTML=`<div style="background:#0f172a;border:1px solid #a78bfa;border-radius:16px 16px 0 0;width:100%;max-height:90vh;overflow:auto;padding:12px;color:#fff">
  <div style="display:flex;align-items:center;gap:8px"><b style="flex:1">👔 نسخ «${esc(x.name)}»</b><button class="b" data-vs="x" style="margin:0">✕</button></div>
  <div class="m">${t==='chars'?'لبس أو سن أو شكل مختلف، والوش والملامح ثابتين.':'شكل تاني لنفس '+(t==='places'?'المكان':'الشيء')+'.'}</div>
  ${x.vers.map(v=>`<div style="display:flex;gap:8px;align-items:center;border-top:1px dashed #334155;padding:8px 0">${v.img?`<img src="${v.img}" style="width:52px;height:52px;object-fit:cover;border-radius:8px">`:'<div style="width:52px;height:52px;border-radius:8px;background:#0b1220;display:flex;align-items:center;justify-content:center">👔</div>'}<div style="flex:1;min-width:0"><b>${esc(v.name)}</b><div class="m" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(v.desc||'')}</div></div><button class="b" data-vs="e:${v.id}" style="margin:0">✏️</button></div>`).join('')||'<div class="m" style="margin-top:8px">مفيش نسخ لسه.</div>'}
  ${edit?`<div style="border:1px solid #a78bfa;border-radius:10px;padding:8px;margin-top:10px"><label class="l">اسم النسخة</label><input data-vf="name" value="${esc(edit.name||'')}" placeholder="${ph[0]}">
   <label class="l">إيه اللي بيتغير بالظبط (بالعربي)</label><textarea data-vf="desc" rows="3" placeholder="${ph[1]}">${esc(edit.desc||'')}</textarea>
   <label class="l">🖼️ صورة النسخة</label>${edit.img?`<img src="${edit.img}" style="max-width:140px;border-radius:10px;display:block">`:''}
   <div style="display:flex;gap:6px;flex-wrap:wrap"><button class="b bl" data-vs="ask" style="margin:0">📤 اطلب صورتها (مع الرئيسية)</button><label class="b" style="margin:0">⬆️ ارفع<input type="file" accept="image/*" data-vimg hidden></label></div>
   <div style="display:flex;gap:6px;margin-top:8px"><button class="b g" data-vs="save" style="flex:2;margin:0">💾 حفظ النسخة</button>${x.vers.some(v=>v.id===edit.id)?'<button class="b r" data-vs="del" style="margin:0">🗑️</button>':''}<button class="b" data-vs="cancel" style="flex:1;margin:0">إلغاء</button></div></div>`
  :`<button class="b g" data-vs="add" style="width:100%;margin-top:10px">➕ نسخة جديدة</button>`}</div>`};
 draw();
 const grab=()=>o.querySelectorAll('[data-vf]').forEach(el=>edit[el.dataset.vf]=el.value);
 o.addEventListener('change',async e=>{if(e.target.dataset.vimg!==undefined&&e.target.files[0]&&edit){grab();const v=await C.shrinkImg(e.target.files[0],720);if(!v){C.toast('الصورة ما اتقرتش');return}edit.img=v;draw();C.toast('اتحطت ✓ اضغط حفظ')}});
 o.onclick=e=>{if(e.target===o){o.remove();return}const b=e.target.closest('[data-vs]');if(!b)return;const a=b.dataset.vs;
  if(a==='x'){o.remove();C._castR&&C._castR();return}
  if(a==='add'){edit={id:'v'+Date.now(),name:'',desc:'',img:''};draw();return}
  if(a.startsWith('e:')){edit=Object.assign({},x.vers.find(v=>v.id===a.slice(2)));draw();return}
  if(a==='cancel'){edit=null;draw();return}
  grab();
  if(a==='ask'){if(!x.img){alert('ارفع الصورة الرئيسية للعنصر الأول من ✏️');return}if(!(edit.desc||'').trim()){alert('اكتب إيه اللي بيتغير');return}C.toGPT(C.verPrompt(t,x,edit),[C.dataFile(x.img,'master-'+nmf(x))]);return}
  if(a==='del'){if(!confirm('تمسح النسخة «'+edit.name+'»؟'))return;x.vers=x.vers.filter(v=>v.id!==edit.id);x._ts=Date.now();C.libSave();edit=null;draw();return}
  if(a==='save'){if(!(edit.name||'').trim()){alert('اكتب اسم النسخة');return}if(x.vers.some(v=>v.id!==edit.id&&slug(v.name)===slug(edit.name))){alert('فيه نسخة بنفس الاسم');return}
   edit._ts=Date.now();const k=x.vers.findIndex(v=>v.id===edit.id);if(k>=0)x.vers[k]=edit;else x.vers.push(edit);x._ts=Date.now();C.libSave();edit=null;draw();C.toast('اتحفظت النسخة ✓')}}};

/* 🔎 البحث في المكتبة بالكلام العادي: «عمو فهيم مريض»، «شقة عمو فهيم»، «مصباح سحري»… بيجيب العنصر ونسخته وصوره وكادراته وصوته */
const AN=v=>String(v||'').toLowerCase().replace(/[ً-ٰٟـ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي');
const NS=v=>AN(v).replace(/[\s_\-.،,:]+/g,'');
const STOP=['في','من','و','على','علي','مع','عن','الى','الي','ده','دي','هو','هي','اللي','بتاع','بتاعه','بتاعت','عند','جوه','قدام','ورا'];
/* جذر تقريبي: يشيل بي/ب/ي/ت/ال/و من الأول، وه/ين/ون/ات/ان من الآخر */
const stem=w=>{let s=AN(w);s=s.replace(/^(وال|بال|لل|ال|و)/,'');if(s.length>3)s=s.replace(/^(بي|بت|بن|ب|ي|ت|ن)/,'');if(s.length>3)s=s.replace(/(ين|ون|ات|ان|ه|ي)$/,'');return s};
const has=(blob,w)=>{const a=AN(w),s=stem(w);return blob.includes(a)||(s.length>=2&&blob.includes(s))};
/* كلام التعبيرات بيجيب شيت التعبيرات */
const EXPR=['ضحك','ضاحك','مبسوط','فرح','فرحان','سعيد','زعل','زعلان','حزن','حزين','غضب','غاضب','متعصب','عصب','خاف','خوف','خايف','مفاجا','متفاجي','مخضوض','بكا','بيعيط','عيط','تعبير','تعبيرات'];
const fieldsOf=(t,x)=>[x.tags].concat(t==='chars'?[x.look,x.role,x.age,x.face,x.features,x.hair,x.costume,x.acc,x.tone,x.voice,x.style]:t==='frames'?[x.note]:[x.desc,x.layout,x.fixed,x.light,x.owner,x.style]);
C.libQuery=function(q){const qs=NS(q),words=AN(q).split(/[\s،,]+/).filter(w=>w&&!STOP.includes(w));if(!qs)return [];const H=[];
 KINDS.forEach(t=>(C.lib[t]||[]).forEach(x=>{const nm=NS(x.name),nwords=AN(x.name).split(/\s+/);
  let sc=0,nameHit=false;
  if(nm&&(qs.includes(nm)||nm.includes(qs))){sc+=10+(qs===nm?6:0);nameHit=true}
  const rest=words.filter(w=>!nwords.includes(w)&&!(nameHit&&nm.includes(NS(w))));      // الكلام الزيادة بعد الاسم
  if(!nameHit){const hit=words.filter(w=>nwords.some(n=>n.length>=2&&(n.includes(stem(w))||stem(n)===stem(w))));if(hit.length){sc+=hit.length*4;nameHit=hit.length>=Math.min(2,words.length)}}
  const blob=AN([x.name].concat(fieldsOf(t,x)).join(' '));
  let vb=null,vs=0;(x.vers||[]).forEach(v=>{const vbx=AN(v.name+' '+(v.desc||''));const n=(rest.length?rest:words).filter(w=>has(vbx,w)).length;if(n>vs){vs=n;vb=v}});
  const fr=t==='chars'||t==='places'?C.framesOf(t,x.id):[];
  const frHit=fr.filter(f=>rest.length&&rest.some(w=>has(AN(f.name+' '+(f.note||'')),w)));
  const expr=t==='chars'&&rest.some(w=>EXPR.some(e=>AN(w)===e||stem(w)===stem(e)||(e.length>=3&&AN(w).includes(e))));
  const tg=AN(x.tags||''),tagAll=tg&&words.length&&words.every(w=>has(tg,w)),tagSome=tg?words.filter(w=>has(tg,w)).length:0;
  const blobN=rest.filter(w=>has(blob,w)).length;
  if(t==='frames'){const fb=AN(x.name+' '+(x.note||'')+' '+(x.chars||[]).map(id=>(get('chars',id)||{}).name).join(' ')+' '+((get('places',x.place)||{}).name||''));const n=words.filter(w=>has(fb,w)).length;sc=Math.max(sc,n*3);if(n>=Math.max(1,words.length-1))sc+=4}
  else{sc+=vs*6+frHit.length*3+blobN*2+(expr?3:0)+(tagAll?8:tagSome*2)}
  if(sc<4)return;
  if(!nameHit&&t!=='frames'&&!vs&&blobN<Math.max(1,Math.ceil(words.length/2)))return;
  H.push({t,x,ver:vs?vb:null,frames:frHit.length?frHit:fr,frMatch:frHit.length>0,expr,sc})}));
 H.sort((a,b)=>b.sc-a.sc);const top=H.length?H[0].sc:0;return H.filter(h=>h.sc>=top*0.45).slice(0,12)};
const KT={chars:'👤 شخصية',places:'📍 مكان',props:'🧰 شيء',frames:'🖼️ كادر'};
C.libSearchHtml=function(q,inWork){const H=C.libQuery(q);if(!q.trim())return '<div class="m">اكتب أي كلام: اسم شخصية ومعاها حالة («عمو فهيم مريض»)، أو مكان («شقة عمو فهيم»)، أو شيء («مصباح سحري»).</div>';
 if(!H.length)return '<div class="m">مفيش حاجة في المكتبة بالكلام ده. جرّب كلمة تانية، أو ضيفها من المكتبة.</div>';
 const P=inWork&&C._castP&&!C._castDummy?C.selOf(C._castP()):null;
 return H.map(h=>{const x=h.x,t=h.t,v=h.ver;let I=C.libImgs(t,x,v).filter(([k])=>!k.startsWith('f:'));
  if(h.expr){const e=I.find(([k])=>k==='expr');if(e)I=[e].concat(I.filter(z=>z!==e))}
  const F=(h.frames||[]).filter(f=>f.img).slice(0,4),on=P&&(P[t]||[]).includes(x.id),pv=P&&t==='chars'?(P.ver||{})[x.id]:'';
  return `<div style="border:1px solid #334155;border-radius:12px;padding:8px;margin-top:8px;background:#0f172a">
  <div style="display:flex;align-items:center;gap:6px"><b style="flex:1">${esc(x.name)}${v?' <span style="color:#a78bfa">← 👔 '+esc(v.name)+'</span>':''}</b><span class="m" style="font-size:12px">${KT[t]}</span></div>
  ${(x.works||[]).length?`<div style="font-size:12px;color:#38bdf8">🎬 ${esc(x.works.join('، '))}</div>`:''}
  ${v&&v.desc?`<div class="m" style="font-size:12px">${esc(v.desc)}</div>`:''}
  ${I.length?`<div style="display:flex;gap:6px;overflow-x:auto;margin-top:6px">${I.slice(0,6).map(([k,src,l])=>`<div style="text-align:center;font-size:11px;color:#94a3b8;flex:none"><img src="${src}" data-big="${k}" style="width:86px;height:86px;object-fit:cover;border-radius:8px;display:block">${esc(l)}</div>`).join('')}</div>`:'<div class="m" style="font-size:12px">مفيش صور لسه.</div>'}
  ${F.length?`<div class="m" style="font-size:12px;margin-top:6px">🖼️ ${h.frMatch?'الكادر المناسب':'كادرات '+(t==='chars'?'هو فيها':'فيه')}:</div><div style="display:flex;gap:6px;overflow-x:auto">${F.map(f=>`<div style="text-align:center;font-size:11px;color:#94a3b8;flex:none"><img src="${f.img}" style="width:86px;height:86px;object-fit:cover;border-radius:8px;display:block">${esc(f.name||'')}</div>`).join('')}</div>`:''}
  ${t==='chars'&&(x.voice||x.voiceEn||x.hasAudio)?`<div style="margin-top:6px;font-size:13px">🗣️ ${esc(x.voice||x.voiceEn||'')}</div>${x.hasAudio?`<div data-saud="${x.id}"></div>`:''}`:''}
  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px"><button class="b g" data-ca="pkg:${t}:${x.id}:${v?v.id:''}" style="margin:0;flex:2">📋 الأوامر</button>${t==='chars'?`<button class="b" data-ca="voice:chars:${x.id}" style="margin:0">🗣️</button>`:''}<button class="b" data-ca="edit:${t}:${x.id}" style="margin:0">✏️</button>
  ${P?`<button class="b${on&&(!v||pv===v.id)?' g':''}" data-ls="${t}:${x.id}:${v?v.id:''}" style="margin:0;flex:2">${on&&(!v||pv===v.id)?'✓ في العمل ده':'➕ ضيفه للعمل ده'}</button>`:''}</div></div>`}).join('')};
C.libSearchAud=function(root){(root||document).querySelectorAll('[data-saud]').forEach(el=>{if(el.dataset.done)return;el.dataset.done=1;C.idb.get('voice:'+el.dataset.saud).then(v=>{if(v&&v.blob)el.innerHTML=`<audio controls src="${URL.createObjectURL(v.blob)}" style="width:100%;margin-top:4px"></audio>`})})};
/* شيت البحث جوه أي استوديو (زرار 🔎 فوق) */
C.libSearchSheet=function(){if(!C._castR){const D={cast:{}};C.bindCast(()=>D,()=>{},()=>{});C._castDummy=1}let o=document.getElementById('libSS');if(o)o.remove();o=document.createElement('div');o.id='libSS';o.style.cssText='position:fixed;inset:0;z-index:95;background:#000c;display:flex;align-items:flex-end';
 o.innerHTML=`<div style="background:#0b1220;border:1px solid #38bdf8;border-radius:16px 16px 0 0;width:100%;height:88vh;display:flex;flex-direction:column;color:#fff"><div style="padding:10px;display:flex;gap:6px;border-bottom:1px solid #334155"><input id="libSQ" placeholder="🔎 دوّر في المكتبة: عمو فهيم مريض، شقة عمو فهيم…" style="flex:1"><button class="b" data-lsx style="margin:0">✕</button></div><div id="libSR" style="overflow:auto;padding:0 10px 20px;flex:1"></div><div style="padding:8px 10px;border-top:1px solid #334155"><a class="b bl" href="library.html" style="display:block;text-align:center;text-decoration:none;margin:0">📚 افتح المكتبة كاملة</a></div></div>`;
 document.body.appendChild(o);const q=o.querySelector('#libSQ'),R=o.querySelector('#libSR');
 const draw=()=>{R.innerHTML=C.libSearchHtml(q.value,true);C.libSearchAud(R)};C._libSSdraw=draw;
 q.oninput=draw;draw();setTimeout(()=>q.focus(),60);
 o.addEventListener('click',e=>{if(e.target===o||e.target.closest('[data-lsx]')){o.remove();C._libSSdraw=null;C._castR&&C._castR()}})};
document.addEventListener('click',e=>{if(e.target.closest('[data-lss]'))C.libSearchSheet()});
/* ➕ ضيف للعمل (ومعاه النسخة اللي طلعت في البحث) */
document.addEventListener('click',e=>{const b=e.target.closest('[data-ls]');if(!b||!C._castP)return;const [t,id,vid]=b.dataset.ls.split(':'),P=C._castP(),s=C.selOf(P);
 const on=s[t].includes(id)&&(!vid||s.ver[id]===vid);
 if(on){s[t]=s[t].filter(z=>z!==id);if(t==='chars')delete s.ver[id];C.toast('اتشال من العمل')}
 else{if(!s[t].includes(id))s[t].push(id);if(t==='chars'){if(vid)s.ver[id]=vid;else delete s.ver[id]}C.toast('✓ اتضاف للعمل'+(vid?' بالنسخة دي':''))}
 C._castS&&C._castS();C._libSSdraw&&C._libSSdraw()});
/* 💾 المكتبة كملف واحد: للكمبيوتر وللـ Drive */
const toData=b=>new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.onerror=()=>r('');f.readAsDataURL(b)});
C.libPack=async function(){await ready;const voices={};for(const x of C.lib.chars){if(!x.hasAudio)continue;const v=await C.idb.get('voice:'+x.id);if(v&&v.blob)voices[x.id]={name:v.name,type:v.type,data:await toData(v.blob)}}
 return {type:'hisham-library',v:1,at:new Date().toISOString(),lib:C.lib,voices}};
C.libUnpack=async function(d,mode){if(!d||d.type!=='hisham-library'||!d.lib)throw new Error('الملف ده مش ملف مكتبة');await ready;let add=0,upd=0;
 if(mode==='replace'){C.lib=Object.assign({chars:[],places:[],props:[],frames:[]},d.lib);add=KINDS.reduce((a,k)=>a+(C.lib[k]||[]).length,0)}
 else KINDS.forEach(k=>{C.lib[k]=C.lib[k]||[];(d.lib[k]||[]).forEach(x=>{if(!x||!x.id)return;const i=C.lib[k].findIndex(y=>y.id===x.id);if(i<0){C.lib[k].push(x);add++}else if((x._ts||0)>(C.lib[k][i]._ts||0)){C.lib[k][i]=x;upd++}})});
 for(const [id,v] of Object.entries(d.voices||{})){if(!v||!v.data)continue;if(mode!=='replace'&&(await C.idb.get('voice:'+id)))continue;try{const b=await (await fetch(v.data)).blob();if(!(await C.idb.set('voice:'+id,{blob:b,name:v.name,type:v.type})))C.log('voice restore '+id,'idb write failed')}catch(e){C.log('voice restore '+id,e)}}
 C.libSave();C._castR&&C._castR();return {add,upd}};
const LNAME='مكتبة الإنتاج';
C.libToDrive=async function(){if(!(await C.gdConnect()))return false;let asked=0;for(let i=0;i<5;i++){const st=(await C.gdList('lib')).filter(x=>x.appProperties&&x.appProperties.name===LNAME&&C.gdStale(x));
  if(st.length){if(!asked&&!i&&!confirm('مكتبة Drive اتغيّرت من جهاز تاني.\nموافق = أدمجها مع مكتبتك الأول وبعدين أحفظ الاتنين.\nإلغاء = ما أحفظش.'))return false;asked=1;for(const x of st)await C.libUnpack(await C.gdLoad(x.id),'merge')}
  const m0=localStorage.getItem('hs_lib_mod'),r=await C.gdSave('lib',LNAME,await C.libPack());if(!r)return false;if(r==='again')continue;try{/* حصل تعديل أثناء الرفع؟ العلامة تفضل */if(localStorage.getItem('hs_lib_mod')===m0)localStorage.removeItem('hs_lib_dirty');localStorage.setItem('hs_lib_sync',String(Date.now()))}catch(e){}return true}
 throw new Error('جهاز تاني بيحفظ المكتبة دلوقتي. مكتبتك سليمة على الجهاز، احفظ تاني بعد شوية')};
C.libDriveInfo=async function(){const l=await C.gdList('lib');return l.find(x=>x.appProperties&&x.appProperties.name===LNAME)||null};
C.libFromDrive=async function(mode){if(!(await C.gdConnect()))return null;const f=await C.libDriveInfo();if(!f)throw new Error('مفيش مكتبة محفوظة على Drive لسه');const r=await C.libUnpack(await C.gdLoad(f.id),mode);try{localStorage.removeItem('hs_lib_dirty');localStorage.setItem('hs_lib_sync',String(Date.now()))}catch(e){}return r};
C.libToFile=async function(){const d=await C.libPack(),name='مكتبة-الإنتاج-'+new Date().toISOString().slice(0,10)+'.json',blob=new Blob([JSON.stringify(d)],{type:'application/json'});
 if(window.showSaveFilePicker&&!/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)){try{const h=await window.showSaveFilePicker({suggestedName:name,types:[{description:'مكتبة الإنتاج',accept:{'application/json':['.json']}}]});const w=await h.createWritable();await w.write(blob);await w.close();return name}catch(e){if(e&&e.name==='AbortError')return null}}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);return name};
/* 🔍 استخراج الشخصيات والأماكن من القصة */
const nrm=v=>String(v||'').replace(/[\u064B-\u0652]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/^ال/,'').replace(/[\s\-_.()«»"]+/g,'');
const storyOf=P=>{const k=['ebda','idea','script','lyrics','topic','research','bName','bDesc','story','plot'];let t=k.map(x=>(P[x]||'').toString().trim()).filter(Boolean).join('\n\n');
 const sh=(P.shots||[]).map((x,i)=>'لقطة '+(i+1)+': '+(x.desc||'')).join('\n');if(sh)t+='\n\nاللقطات:\n'+sh;return t.slice(0,9000)};
function castXPrompt(P){const st=storyOf(P);if(!st.trim()){alert('اكتب القصة أو الفكرة الأول (أو انقل خطة إبداع)');return ''}
 const ln=(C.lib.chars||[]).map(c=>c.name).filter(Boolean),lp=(C.lib.places||[]).map(c=>c.name).filter(Boolean);
 return `أنت مدير اختيار الممثلين (Casting) ومصمم المناظر لفريق إنتاج عالمي. اقرا القصة دي وطلّع كل شخصية بتظهر على الشاشة وكل مكان تصوير، بملف ثابت لكل واحد يتعمل منه صور المراجع.
القصة:
"""
${st}
"""
${ln.length?'الشخصيات الموجودة في المكتبة: '+ln.join('، ')+'. لو حد منهم في القصة، اكتب اسمه بالظبط زي ما هو هنا.\n':''}${lp.length?'الأماكن الموجودة في المكتبة: '+lp.join('، ')+'. نفس القاعدة.\n':''}قواعد: ملامح محددة قابلة للرسم مش وصف عام، وعلامة مميزة ثابتة لكل شخصية (شامة، ندبة، إكسسوار)، ولو الشخصية بتظهر في عمرين اعملها شخصيتين بنفس العلامة. متطلّعش الكومبارس اللي في الخلفية. لو الشخصية مالهاش اسم، سمّيها اسم وصفي مميز (مثال «رجل ستيني بشامة») مش «رجل» لوحدها، وشخصيتين مختلفتين ميبقوش بنفس الاسم. اكتب «العمر الظاهري» برقم (مثال: 70).
اكتب كل شخصية تحت سطر «=== شخصية ===» وكل مكان تحت سطر «=== مكان ===»، كل بند في سطر، ومن غير أي كلام قبل أو بعد:
=== شخصية ===
${bibleFmt(CB)}
=== مكان ===
${bibleFmt(LB)}`}
/* 🔎 التعرّف على الشخصية: الاسم + السن + الملامح، مش الاسم لوحده */
const digitsAr=v=>String(v||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const AGEW=[[/عشريني/,25],[/ثلاثيني/,35],[/[اأإ]ربعيني/,45],[/خمسيني/,55],[/ستيني/,65],[/سبعيني/,75],[/ثمانيني/,85],[/عجوز|مسن/,75],[/طفل|صغير/,8],[/مراهق/,16],[/شاب/,25],[/كهل/,60]];
function ageOf(x){const m=digitsAr(x.age||'').match(/\d{1,3}/);if(m)return +m[0];const t=[x.age,x.name,x.look].join(' ');for(const [re,n] of AGEW)if(re.test(t))return n;const m2=digitsAr(x.name||'').match(/\d{1,3}/);return m2?+m2[0]:null}
const STOPW=new Set(['رجل','امراه','مصري','مصريه','شخص','سنه','عمر','لون','شعر','وجه','بدون','ذات','علي','على','مع']);
function toksOf(x){return new Set([x.features,x.face,x.hair,x.acc,x.skin,x.costume,x.look].join(' ').replace(/[ً-ْ]/g,'').split(/[\s،,.:;()\-–|/]+/).map(w=>nrm(w)).filter(w=>w.length>=3&&!STOPW.has(w)))}
C.matchLib=function(t,got,used){const L=(C.lib[t]||[]).filter(y=>!used.has(y.id)),n=nrm(got.name),isC=t==='chars',ag=isC?ageOf(got):null,hits=L.filter(y=>nrm(y.name)===n);
 const ok=y=>{if(!isC)return true;const ay=ageOf(y);return ag==null||ay==null||Math.abs(ag-ay)<=10};
 const x=hits.find(ok);if(x)return {x,how:'name'};
 if(isC&&ag!=null){const tg=toksOf(got);let best=null,bs=0;L.forEach(y=>{if(hits.includes(y))return;const ay=ageOf(y);if(ay==null||Math.abs(ag-ay)>5)return;const ty=toksOf(y);let c=0;tg.forEach(w=>{if(ty.has(w))c++});if(c>bs){bs=c;best=y}});if(best&&bs>=3)return {x:best,how:'linked'}}
 return {x:null,how:hits.length?'sameName':'new'}};
C.uniqName=function(t,got){const has=nm=>(C.lib[t]||[]).some(y=>nrm(y.name)===nrm(nm));if(!has(got.name))return got.name;const a=t==='chars'?ageOf(got):null,base=got.name+(a?' ('+a+')':'');let k=2,nm=base;while(has(nm))nm=base+' '+(k++);return nm};
function castXParse(v,P,q){v=String(v||'').replace(/\r/g,'');v=v.replace(/^([ \t=#*]*=+[ \t]*(?:شخصية|مكان)[ \t]*=+[=#*]*)[ \t]+(?=\S)/gm,'$1\n');
 const LBS=CB.concat(LB).map(x=>x[1]).sort((p,q)=>q.length-p.length).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|');
 v=v.replace(new RegExp('([.!؟])[ \\t]+(?=(?:\\*\\*)?(?:'+LBS+')(?:\\*\\*)?[ \\t]*:)','g'),'$1\n');
 const parts=v.split(/^\s*[=#*]*\s*=+\s*(شخصية|مكان)\s*=+\s*[=#*]*\s*$/m);if(parts.length<3){if(q)return null;alert('مش لاقي «=== شخصية ===» أو «=== مكان ===» في الرد. الصق الرد كامل.');return null}
 const s=C.selOf(P),used=new Set();let neu=0,old=0,noimg=0;const linked=[],renamed=[];
 for(let i=1;i<parts.length;i+=2){const t=parts[i]==='شخصية'?'chars':'places',L=(t==='chars'?CB:LB).slice().sort((p,q)=>q[1].length-p[1].length),got={};let cur=null;
  parts[i+1].split('\n').forEach(l=>{const c=l.replace(/^[\s\-•*]+/,'').replace(/\*\*/g,'');const m=L.find(([,lb])=>c.startsWith(lb+':')||c.startsWith(lb+' :'));
   if(m){cur=m[0];got[cur]=c.slice(c.indexOf(':')+1).trim()}else if(cur&&c.trim())got[cur]+='\n'+c.trim()});
  if(got.name)got.name=got.name.replace(/[.\s]+$/,'');
  const nm=(got.name||'').trim();if(!nm||nm==='...')continue;
  const mm=C.matchLib(t,got,used);let x=mm.x;
  if(x&&mm.how==='linked'&&(q||!confirm('«'+nm+'» في القصة بيشبه «'+x.name+'» الموجود في المكتبة (نفس السن والملامح).\nتعتبرهم نفس الشخصية؟\n\nموافق = نفس الشخصية • إلغاء = شخصية جديدة')))x=null;
  if(x){used.add(x.id);old++;if(mm.how==='linked')linked.push('«'+nm+'» ← «'+x.name+'»');Object.keys(got).forEach(k=>{if(k!=='name'&&!(x[k]||'').trim()&&got[k]&&got[k]!=='...')x[k]=got[k]})}
  else{x={id:t[0]+Date.now()+'_'+i,name:nm,img:'',auto:true};Object.keys(got).forEach(k=>{if(got[k]&&got[k]!=='...')x[k]=got[k]});x.name=C.uniqName(t,got);if(x.name!==nm)renamed.push('«'+nm+'» ← «'+x.name+'»');used.add(x.id);C.lib[t].push(x);neu++}
  if(!s[t].includes(x.id))s[t].push(x.id);if(!x.img)noimg++}
 if(!neu&&!old){if(!q)alert('ما لقيتش أسماء في الرد');return null}
 C.libSave();if(!q){const ta=document.querySelector('[data-xr]');if(ta)ta.value=''}return {neu,old,noimg,linked,renamed}}
C.castXParse=castXParse;
/* 🧬 هوية الشخصية: الصورة الرئيسية + شيت واحد فيه كل الزوايا + بصمة ثابتة */
const kitFiles=x=>x.sheet&&x.img?[C.dataFile(x.img,'character-sheet-'+(x.name||'char'))].filter(Boolean):[x.img&&C.dataFile(x.img,'1-master-'+(x.name||'char')),(x.refs||{}).sheet&&C.dataFile(x.refs.sheet,'2-sheet-'+(x.name||'char'))].filter(Boolean);
const idTxt=x=>{const keep=x.img?['age','face','features','skin','hair','body']:['age','face','features','skin','hair','body','costume','acc','lock'];return CB.filter(([k])=>keep.includes(k)&&(x[k]||'').trim()).map(([k,l])=>l+': '+x[k].trim()).join('\n')+(x.img?'\nCLOTHING AND ACCESSORIES: copy exactly what the attached master image shows, nothing else. Do NOT add any garment or accessory that is not visible in the master image (no vest, waistcoat, jacket, scarf, hat or jewelry unless the master shows it).':'')};
C.kitPrompt=function(x){return C.libQual(C.libRole('char')+`Create ONE image: a CHARACTER IDENTITY SHEET (turnaround model sheet), aspect ratio ${C.libAR('16:9')}, on a plain light grey studio background with even soft lighting, so an AI video tool can learn this identity.
Top row, full body, the same neutral standing pose in four views: front, three-quarter, side, back, all at the same scale and standing on the same ground line.
Bottom row, head and shoulders in four views: front, three-quarter, side, plus one close-up of the face with a calm natural expression.
${x.img?'The attached image is the approved MASTER reference: the front view must match it exactly, and every view must keep the exact same face identity, facial proportions, eye shape, nose, skin tone, hair, body proportions, costume and signature accessories. Do not redesign anything. IMPORTANT: if the written description below conflicts with the attached master image (clothing, accessories, hair, anything), the attached image WINS, so copy it exactly and ignore the conflicting text.\n':'All views must show the exact same face, body and costume, with no variation between them.\n'}Character: ${x.name||''}
${(x.op||'').trim()?'OWNER OVERRIDE (highest priority, beats every other instruction and any conflicting detail): '+x.op.trim()+'\n':''}${(x.style||'').trim()?'Visual style: '+x.style.trim()+'\n':''}Description (Arabic, translate faithfully, do not add or change features):
${idTxt(x)}
One single image only, never several. No text, no numbers, no labels, no captions anywhere inside the image, no watermark.
After the image, write ONE text line that starts with "IDENTITY TOKEN:" — at most 35 English words listing only the permanent visual identity traits (age, face shape, eyes, nose, skin tone, hair, signature mark, signature accessory, main costume), in a fixed order, no emotions, no actions.
${C.FRAME(C.libAR('16:9'))}`)};
C.dnaPrompt=x=>`Look at the attached reference images of the character «${x.name||''}». Write ONE line that starts with "IDENTITY TOKEN:" — at most 35 English words listing only the permanent visual identity traits (age, face shape, eyes, nose, skin tone, hair, signature mark, signature accessory, main costume), in a fixed order, no emotions, no actions. Reply with that line only.
Description for help (Arabic, face and body only; clothing comes from the images): ${x.img?[x.age,x.face,x.features,x.skin,x.hair,x.body].filter(v=>(v||'').trim()).join('، '):C.charLook(x)+((x.lock||'').trim()?' | ثوابت: '+x.lock.trim():'')}`;
C.platPack=x=>`🧬 هوية الشخصية «${x.name||''}» — ${kitFiles(x).length} صور مرفقة${x.sheet?' (كاركتر شيت: وش كبير + جسم من قدام وضهر)':' (الرئيسية + الشيت)'}.
${(x.dna||'').trim()?'IDENTITY TOKEN: '+x.dna.trim()+'\n':''}
ارفع الصور دي في أداة الشخصيات في المنصة، وسمّي الشخصية «${(x.handle||'').trim()||x.name||''}»:
• Google Flow: «Characters» ← شخصية جديدة ← ارفع الصور.
• Higgsfield: «Soul ID» ← اعمل هوية جديدة من الصور.
• Kling: «Elements» ← عنصر جديد من الصور.
وبعدها في كل لقطة نادي على الشخصية المحفوظة بالاسم ده، وحط البصمة في البرومبت زي ما هي.`;
C.kitSheet=function(id){const x=get('chars',id);if(!x)return;x.refs=x.refs||{};let o=document.getElementById('kitSh');if(o)o.remove();
 o=document.createElement('div');o.id='kitSh';o.style.cssText='position:fixed;inset:0;z-index:97;background:#000c;display:flex;align-items:flex-end';document.body.appendChild(o);
 const sq=(im,l,inp)=>`<label style="cursor:pointer;border:1px solid ${im?'#22c55e':'#334155'};border-radius:8px;padding:4px;text-align:center;font-size:12px;flex:1">${im?`<img src="${im}" style="width:100%;max-height:150px;object-fit:contain;border-radius:6px">`:'<div style="height:100px;display:flex;align-items:center;justify-content:center;background:#0b1220;border-radius:6px;font-size:22px">＋</div>'}${l}<input type="file" accept="image/*" ${inp} hidden></label>`;
 const draw=()=>{const sh=x.refs.sheet;
  o.innerHTML=`<div style="background:#0f172a;border:1px solid #a78bfa;border-radius:16px 16px 0 0;width:100%;max-height:92vh;overflow:auto;padding:12px;color:#fff">
  <div style="display:flex;justify-content:space-between;align-items:center"><b>🧬 هوية «${esc(x.name||'')}»</b><button class="b" data-kt="x" style="margin:0">✕</button></div>
  <div class="m">${x.sheet?'✅ الكاركتر شيت هو المرجع الرئيسي، وبيتبعت مع كل لقطة.':'المرجع صورة واحدة: وش كبير + الجسم من قدام وضهر.'} ${C.sheetCheck}</div>
  <div style="display:flex;gap:8px;margin:8px 0">${sq(x.img,x.sheet?'🧑 الكاركتر شيت':'الصورة الحالية','data-kmaster')}${!x.sheet&&sh?sq(sh,'شيت الهوية القديم','data-kold disabled'):''}</div>
  <button class="b bl" data-kt="send" style="width:100%">📤 ① اطلب الكاركتر شيت${x.img?' (مع الصورة الحالية)':''}</button>
  <label class="b g" style="display:block;text-align:center;cursor:pointer">📥 ② ارفع الشيت واعتمده مرجع<input type="file" accept="image/*" data-ksheet hidden></label>
  <label class="l">🧬 ③ البصمة (السطر اللي بيبدأ بـ IDENTITY TOKEN)</label><textarea data-kdna rows="2" placeholder="الصق السطر هنا" style="direction:ltr;text-align:left">${esc(x.dna||'')}</textarea>
  ${!x.dna&&(x.img||sh)?'<details><summary style="cursor:pointer;display:inline-block;border:1.5px solid #f59e0b;color:#f59e0b;border-radius:10px;padding:4px 10px;font-size:12px;margin:4px 0">🔸 فيه زر مخفي: خيارات تانية</summary><div class="m">لو البصمة ناقصة أو اتمسحت: بيبعت الصورتين ويطلب السطر وحده.</div><button class="b" data-kt="dna" style="width:100%">📤 اطلب البصمة لوحدها (من الصور)</button></details>':''}
  <label class="l">🏷️ اسمها المحفوظ في المنصة (اختياري)</label><input data-khandle value="${esc(x.handle||'')}" placeholder="مثال: @Father">
  <button class="b g" data-kt="plat" style="width:100%;margin-top:8px"${x.img||sh?'':' disabled'}>📦 ④ جهّز للمنصة (الصور + البصمة + الخطوات)</button>
  <div class="m" style="font-size:12px">البصمة والاسم بيدخلوا لوحدهم في كل أوامر اللقطات اللي فيها الشخصية دي. لو غيّرت رأيك في اللبس أو الشكل: ✏️ ← «🗣️ رأيي».</div></div>`};
 draw();
 o.addEventListener('click',e=>{if(e.target===o){o.remove();return}const b=e.target.closest('[data-kt]');if(!b)return;const a=b.dataset.kt;
  if(a==='x'){o.remove();C._castR&&C._castR();return}
  if(a==='send'){C.sendPkg(C.sheetPrompt(x)+'\nAfter the image, write ONE text line that starts with "IDENTITY TOKEN:" (at most 35 English words, only the permanent visual identity traits, no emotions, no actions).',x.img?[C.dataFile(x.img,'master-'+(x.name||'char'))].filter(Boolean):[]);return}
  if(a==='dna'){C.sendPkg(C.dnaPrompt(x),kitFiles(x));return}
  if(a==='plat'){const fs=kitFiles(x);if(!fs.length){C.toast('ارفع الصور الأول');return}C.sendAnyFiles(C.platPack(x),fs)}});
 o.addEventListener('input',e=>{const t=e.target;if(t.dataset.kdna!=null){x.dna=t.value.replace(/^\s*\**\s*IDENTITY TOKEN\s*:\s*/i,'').replace(/\*\*/g,'').trim();C.libSave()}if(t.dataset.khandle!=null){x.handle=t.value.trim();C.libSave()}});
 o.addEventListener('change',async e=>{const t=e.target;if(!t.files||!t.files.length)return;
  if(t.dataset.ksheet!=null){const v=await C.shrinkImg(t.files[0],1600);if(!v){C.toast('الصورة ما اتقرتش');return}C.setSheet(x,v);x._ts=Date.now();C.libSave();draw();C.toast('🧬 اتحفظ الشيت ✓');return}
  if(t.dataset.kmaster!=null){if(x.img&&!confirm('تبدّل المرجع الحالي بصورة عادية؟'))return;if(x.sheet){x.refs.prev=x.img;x.sheet=0}const v=await C.shrinkImg(t.files[0],720);if(!v){C.toast('الصورة ما اتقرتش');return}x.img=v;x._ts=Date.now();C.libSave();draw();C.toast('اتحفظت الرئيسية ✓')}});
};
C.opinionPrompt=(t,x,op)=>{const L=t==='chars'?CB:LB;return C.libRole(t==='chars'?'char':'place')+`دي بيانات ${t==='chars'?'الشخصية':'المكان'} الحالية في ملف الإنتاج:
${L.map(([k,l])=>l+': '+((x[k]||'').toString().trim()||'...')).join('\n')}

رأيي (لازم يتنفذ بالحرف): ${op}

عدّل الملف كله بما يناسب رأيي: طبّق التغيير في كل بند ليه علاقة بيه (الملابس، والشكل المختصر، والثوابت، والإكسسوارات، والأسلوب، وأي بند تاني)، واشطب أي ذكر قديم بيتعارض معاه في أي بند. سيب كل اللي ملوش علاقة برأيي زي ما هو بالظبط، ومتضيفش حاجة من عندك.
اكتب الناتج بنفس الشكل «البند: القيمة»، كل بند في سطر، ومن غير أي كلام قبله أو بعده. ${BLK}`};
/* رد التطبيق ← خانات: بيفهم السطور اللازقة في بعض، والترقيم، والعناوين من غير نقطتين، والجداول */
const FSYN={role:'الدور الدرامي|الوظيفة|الدور',age:'العمر التقريبي|العمر|السن',face:'الوجه',features:'ملامح الوجه',skin:'البشرة',hair:'الشعر وغطاء الرأس|الشعر|غطاء الرأس',body:'الجسم|البنية الجسدية|البنية',costume:'الملابس|اللبس|الأزياء',acc:'الإكسسوار|إكسسوارات',move:'الحركة',exprs:'التعبيرات|تعبيرات',lock:'العناصر الثابتة|الثابت',flex:'العناصر المرنة',vary:'المتغير|المتغيرات',look:'الوصف المختصر',style:'الأسلوب|الستايل',desc:'الوصف',layout:'التصميم|الأثاث',doors:'الأبواب|النوافذ',light:'الإضاءة',fixed:'الثوابت'};
C.fieldParse=function(text,LL){const T=String(text||'').replace(/\r/g,'').replace(/[\u064B-\u0652\u0640\u200e\u200f\u202a-\u202e]/g,'').replace(/```[a-z]*\n?/gi,'').replace(/\*\*|__|`/g,''),nm=s=>s.replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').toLowerCase(),N=nm(T),es=s=>nm(s).replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/ /g,'[ \\t]+'),H=[],own=new Set(LL.map(([,l])=>nm(l)));
 const PRE='(^|\\n)[^\\S\\n]*(?:[|\\-•*#>–—▪●◦✅🔒]+[^\\S\\n]*)*(?:[0-9٠-٩]+[^\\S\\n]*[.)\\-ـ:][^\\S\\n]*)?(?:[|\\-•*#🔒][^\\S\\n]*)*',PAR='[^\\S\\n]*(?:\\([^)\\n]*\\)|locked|flexible|variable)?[^\\S\\n]*';
 const add=(re,k,w)=>{let m;while((m=re.exec(N))){const s=m.index+(m[1]||'').length;H.push({k,s,e:m.index+m[0].length,w});if(re.lastIndex===m.index)re.lastIndex++}};
 for(const[k,l]of LL){add(new RegExp(PRE+es(l)+PAR+'(?:[:：=|]|[\\-–—]|(?=\\n|$))','gu'),k,l.length+100);add(new RegExp('([\\s.،,؛|])(?:[0-9٠-٩]+[.)\\-][ \\t]*)?'+es(l)+PAR+'[:：]','g'),k,l.length+50);
  for(const y of(FSYN[k]||'').split('|').filter(Boolean))if(!own.has(nm(y)))add(new RegExp(PRE+es(y)+PAR+'(?:[:：|]|(?=\\n|$))','gu'),k,y.length)}
 H.sort((a,b)=>b.w-a.w);const U=[];for(const h of H)if(!U.some(u=>h.s<u.e&&u.s<h.e))U.push(h);U.sort((a,b)=>a.s-b.s);const got={};
 U.forEach((h,i)=>{const v=T.slice(h.e,i+1<U.length?U[i+1].s:T.length).replace(/^\s*[:：|=\-–—]+/,'').replace(/\|/g,' ').replace(/\n\s*[-•*]\s*/g,'، ').replace(/\s*\n\s*/g,' ').replace(/^[\s،]+|\s+$/g,'').replace(/ {2,}/g,' ');if(v&&!/^[.\s…]*$/.test(v)&&!got[h.k])got[h.k]=v});return got};
/* مع مفتاح جيميناي: يوصف الصورة أو يرتّب رد مش منظم، ويملا الخانات على طول */
C.fieldAI=async function(t,x,raw){const L=t==='chars'?CB:LB,keys=raw?L:L.filter(([k])=>(C._asked||[]).includes(k)),p=raw?'رتّب الكلام ده في البنود المطلوبة. انقل المعلومات زي ما هي، ومتخترعش. البند اللي مالوش معلومة سيبه فاضي.\n\n'+raw:C.imgDescPrompt(t,x);
 const o=await C.gemRun((raw?[]:(t==='places'?C.placeFiles(x):[C.dataFile(x.img,'master')]).map(blob=>({blob}))).concat(p),null,{sys:false,sysExtra:'Reply with ONE JSON object only (ignore any other output format request). Keys and their meaning: '+keys.map(([k,l])=>k+' = '+l).join('; ')+'. Every value is a string in Egyptian Arabic (voiceEn in English). Every key must exist.',temp:.2,json:true,preview:false,timeout:90000});
 const j=JSON.parse(o.slice(o.indexOf('{'),o.lastIndexOf('}')+1)),got={};for(const[k]of keys)if(j[k]&&!/^[.\s…]*$/.test(String(j[k])))got[k]=Array.isArray(j[k])?j[k].join('، '):String(j[k]).trim();return got};
C.castXFmt=()=>'=== شخصية ===\n'+bibleFmt(CB)+'\n=== مكان ===\n'+bibleFmt(LB);
C.bindCast=function(getP,save,render){C._castP=getP;C._castS=save;C._castR=render;
 document.addEventListener('change',async e=>{const q=e.target.dataset&&e.target.dataset.qimg,f=q&&e.target.files[0];if(!f)return;const [qt,id]=q.includes(':')?q.split(':'):['chars',q],c=get(qt,id);if(!c)return;if(c.img&&!confirm('تبدّل صورة «'+c.name+'» الحالية؟')){e.target.value='';return}const v=await C.shrinkImg(f,720);if(!v){C.toast('الصورة ما اتقرتش');return}c.img=v;c._ts=Date.now();C.libSave();render();C.toast('اتحفظت صورة '+c.name+' ✓')});
 document.addEventListener('click',e=>{const b=e.target.closest('[data-ca]');if(!b)return;const [a,t,id,v4]=b.dataset.ca.split(':');
  if(a==='more'){const m=b.parentElement.querySelector('.rmore');if(m){const sh=m.style.display==='none';m.style.display=sh?'flex':'none';b.textContent=sh?'✕':'⋯ +'+(b.dataset.n||'')}return}if(a==='rmimg'){const x=get(t,id);if(x&&x.img&&confirm('تحذف صورة «'+x.name+'»؟ (الاسم والوصف بيفضلوا، وتقدر ترفع أو تولّد غيرها)')){x.img='';x._ts=Date.now();C.libSave();render();C.toast('اتحذفت الصورة ✓')}return}if(a==='kit'){C.kitSheet(id);return}if(a==='add')editor(t);if(a==='edit')editor(t,id);if(a==='pkg')C.pkgSheet(t,id,'',v4||'');if(a==='voice')C.pkgSheet(t,id,'voice');if(a==='newf')editor('frames',null,t==='chars'?{chars:[id]}:{place:id});if(a==='vers')C.verSheet(t,id);if(a==='import')C.libImport(true).then(()=>render());if(a==='saved')C.savedImport().then(()=>{render();C.toast('الشخصيات المحفوظة رجعت ✓')});
  if(a==='refgen'){const x=get(t,id);if(x)C.toGPT(C.refPrompt(t,x,'img'));return}
  if(a==='xsend'||a==='xcopy'){const tx=castXPrompt(getP());if(!tx)return;a==='xsend'?C.send(tx):C.copy(tx,'اتنسخ أمر الاستخراج ✓');return}
  if(a==='xparse'){const ta=document.querySelector('[data-xr]'),r=castXParse(ta?ta.value:'',getP());if(!r)return;save();render();C.toast('✓ '+r.neu+' جديد اتضاف للمكتبة، و'+r.old+' من المكتبة اتعلّموا في العمل'+(r.linked&&r.linked.length?' • اتربط: '+r.linked.join('، '):'')+(r.renamed&&r.renamed.length?' • اتفرّق بالسن: '+r.renamed.join('، '):'')+(r.noimg?' • '+r.noimg+' من غير صورة: اضغط 🎨 جنبهم':''),6000)}});
 document.addEventListener('change',e=>{const cv=e.target.dataset&&e.target.dataset.cv;if(cv===undefined)return;const s=C.selOf(getP());if(e.target.value)s.ver[cv]=e.target.value;else delete s.ver[cv];save()});
 document.addEventListener('change',e=>{const c=e.target.dataset&&e.target.dataset.cc;if(!c)return;const [t,id]=c.split(':'),s=C.selOf(getP());s[t]=s[t].filter(x=>x!==id);if(e.target.checked)s[t].push(id);save()})};
})();

/* ================= 🎵 الموسيقى التصويرية والبداية والنهاية (أوامر Suno) ================= */
(function(){
const C=window.CORE,esc=C.esc;
const MOODS=[['auto','حسب العمل'],['tense','توتر وتشويق'],['horror','رعب'],['comic','كوميدي خفيف'],['epic','ملحمي'],['sad','حزين ومؤثر'],['warm','دافئ وعائلي'],['mystery','غموض'],['upbeat','حماسي سريع'],['calm','هادئ تأملي'],['oriental','شرقي/مصري'],['pharaonic','فرعوني'],['electronic','إلكتروني حديث']];
C.MOODS=MOODS;
const M=P=>{P.music=Object.assign({on:true,mood:'auto',inst:'',ref:'',intro:5,outro:8,theme:''},P.music||{});return P.music};
C.musicCard=function(P){const m=M(P);return `<div class="c"><h3>🎵 الموسيقى التصويرية والبداية والنهاية</h3><div class="m">أوامر جاهزة لـ Suno (Instrumental). اختار الإحساس والآلات، وأنت اللي تحدد مدة البداية والنهاية.</div>
 <div class="row"><div><label class="l">الإحساس</label><select data-mf="mood">${C.opts(MOODS,m.mood)}</select></div><div><label class="l">اسم اللحن المميز (اختياري)</label><input data-mf="theme" value="${esc(m.theme)}" placeholder="مثال: لحن دكتور اتش"></div></div>
 <label class="l">الآلات المفضلة (اختياري)</label><input data-mf="inst" value="${esc(m.inst)}" placeholder="مثال: عود، كمان، بيانو، طبلة">
 <label class="l">مرجع إحساس (اختياري، بدون نسخ لحن موجود)</label><input data-mf="ref" value="${esc(m.ref)}" placeholder="مثال: زي موسيقى أفلام الغموض الكلاسيك">
 <div class="row"><div><label class="l">مدة البداية (ث)</label><input type="number" data-mf="intro" value="${esc(m.intro)}"></div><div><label class="l">مدة النهاية (ث)</label><input type="number" data-mf="outro" value="${esc(m.outro)}"></div></div>
 ${[['intro','🎬 أمر موسيقى البداية (Intro)'],['score','🎼 أمر الموسيقى التصويرية'],['outro','🏁 أمر موسيقى النهاية (Outro)'],['cues','🗂️ خريطة الموسيقى على المشاهد']].map(k=>`<div class="pair"><button class="b bl" data-mu="${k[0]}">📋 ${k[1]}</button><button class="b" data-mu="${k[0]}!">📤</button></div>`).join('')}</div>`};
C.musicPrompt=function(P,kind,ctx){const m=M(P),mood=m.mood==='auto'?'مناسب لنوع العمل':C.pick(MOODS,m.mood)[1];
 const head=`أنت مؤلف موسيقى أفلام عالمي ومهندس صوت. جهّز أمر Suno لموسيقى بدون غناء (Instrumental).\nالعمل:\n${ctx}\nالإحساس: ${mood}.${m.inst?'\nالآلات: '+m.inst+'.':''}${m.ref?'\nمرجع الإحساس (بدون تقليد لحن موجود): '+m.ref+'.':''}${m.theme?'\nاللحن المميز «'+m.theme+'»: نفس الجملة اللحنية تتكرر في البداية والنهاية والموسيقى التصويرية عشان تبقى هوية ثابتة.':''}\n`;
 const out=`\nارجع بالآتي فقط:\n1) Style of Music بالإنجليزي (120 حرف كحد أقصى): النوع، الـBPM، المقام أو السلم، الآلات، الإحساس، و"instrumental, no vocals".\n2) Lyrics box: وسوم البنية فقط بدون كلام، مثل [Intro] [Build] [Hit] [Outro] [End].\n3) 2 بدائل للأسلوب.\n4) نصيحة تركيب واحدة في المونتاج (مستوى الصوت تحت الكلام، القطع على الإيقاع).`;
 if(kind==='intro')return head+`المطلوب: موسيقى بداية مدتها ${m.intro} ثانية تقريبًا: هوك سمعي من أول ثانية، تصاعد سريع، وتنتهي بضربة (Hit) ممكن تتقطع عليها الصورة.`+out;
 if(kind==='outro')return head+`المطلوب: موسيقى نهاية مدتها ${m.outro} ثانية تقريبًا: نفس اللحن المميز، تهدئة، ونهاية واضحة (Clean ending) تنفع عليها الأسماء والدعوة للمتابعة.`+out;
 if(kind==='score')return head+`المطلوب: موسيقى تصويرية للعمل كله: خلفية تحت الكلام (مش زحمة في الترددات المتوسطة)، بتتبع تصاعد القصة، ومن غير ما تسرق الانتباه. لو العمل أطول من دقيقتين قسّمها لـ2 أو 3 مقاطع بإحساس مختلف (اسمي كل مقطع ومكانه).`+out;
 return `أنت مؤلف موسيقى أفلام ومونتير صوت. اعمل خريطة موسيقى للعمل ده: لكل مقطع أو مجموعة لقطات: من ثانية لثانية، الإحساس، نوع الموسيقى (بداية / تصويرية / صمت / مؤثر / نهاية)، ومستوى الصوت، ونقط القطع على الإيقاع. الصمت المقصود قوة، استخدمه في لحظة الذروة.\nالإحساس العام: ${mood}.\n\nالعمل:\n${ctx}`};
C.bindMusic=function(getP,save,getCtx){
 document.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.mf;if(!k)return;const m=M(getP());m[k]=e.target.type==='number'?(+e.target.value||0):e.target.value;save()});
 document.addEventListener('click',e=>{const b=e.target.closest('[data-mu]');if(!b)return;let k=b.dataset.mu,send=k.endsWith('!');if(send)k=k.slice(0,-1);const t=C.musicPrompt(getP(),k,getCtx());if(send)C.send(t);else C.copy(t,'اتنسخ أمر الموسيقى ✓ الصقه في Suno أو في ChatGPT/Claude');})};
})();

/* ================= 📁 العمل: جديد / حفظ وفتح من Google Drive / فحص بالذكاء ================= */
(function(){
const C=window.CORE,esc=C.esc,API='https://www.googleapis.com',GDK='studio_gdrive_v1',FOLDER='استوديو هشام - الأعمال';
const cfg=()=>{try{return JSON.parse(localStorage.getItem(GDK)||'{}')}catch(e){return {}}};
const put=o=>{const c=Object.assign(cfg(),o);try{localStorage.setItem(GDK,JSON.stringify(c))}catch(e){}return c};
const GD={tok:'',exp:0};try{const t=JSON.parse(sessionStorage.getItem('hs_gd_tok')||'{}');GD.tok=t.tok||'';GD.exp=t.exp||0}catch(e){}
const ok=()=>GD.tok&&Date.now()<GD.exp-60000;
const gis=()=>new Promise((r,j)=>{if(window.google&&google.accounts&&google.accounts.oauth2)return r();const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.onload=()=>r();s.onerror=()=>j(new Error('تعذر تحميل تسجيل جوجل: اتأكد من النت'));document.head.appendChild(s)});
C.gdConnect=async function(){if(ok())return true;let cid=(cfg().cid||'').trim();
 if(!/\.apps\.googleusercontent\.com$/.test(cid)){cid=(prompt('الصق Client ID بتاع جوجل (نفس اللي في الاستوديو القديم، آخره apps.googleusercontent.com):')||'').trim();if(!/\.apps\.googleusercontent\.com$/.test(cid)){C.toast('مفيش Client ID صحيح');return false}put({cid})}
 try{await gis()}catch(e){C.toast(e.message);return false}
 return new Promise(res=>{const cl=google.accounts.oauth2.initTokenClient({client_id:cid,scope:'https://www.googleapis.com/auth/drive.file',
  callback:t=>{if(t&&t.access_token){GD.tok=t.access_token;GD.exp=Date.now()+(+t.expires_in||3600)*1000;try{sessionStorage.setItem('hs_gd_tok',JSON.stringify(GD))}catch(e){}put({linked:1});res(true)}else res(false)},
  error_callback:()=>{C.toast('ما اتربطش Drive');res(false)}});cl.requestAccessToken({prompt:cfg().linked?'':'consent'})})};
async function f(url,opt){opt=opt||{};opt.headers=Object.assign({Authorization:'Bearer '+GD.tok},opt.headers||{});const r=await fetch(url,opt);if(r.status===401){GD.tok='';GD.exp=0;try{sessionStorage.removeItem('hs_gd_tok')}catch(e){}throw new Error('الجلسة انتهت، اربط تاني')}if(!r.ok)throw new Error('Drive '+r.status);return r}
async function folder(){let id=cfg().hsFolder;if(id){try{const j=await (await f(API+'/drive/v3/files/'+id+'?fields=id,trashed')).json();if(!j.trashed)return id}catch(e){if(/اربط/.test(e.message))throw e}}
 const q=encodeURIComponent(`name='${FOLDER}' and mimeType='application/vnd.google-apps.folder' and trashed=false`);const l=await (await f(API+'/drive/v3/files?q='+q+'&fields=files(id)')).json();
 id=(l.files&&l.files[0]&&l.files[0].id)||(await (await f(API+'/drive/v3/files',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:FOLDER,mimeType:'application/vnd.google-apps.folder'})})).json()).id;put({hsFolder:id});return id}
/* ---------- الحفظ من أكتر من جهاز ----------
   Drive v3 مالوش شرط «اكتب بس لو الملف ما اتغيّرش». فالضمان هنا إن كل جهاز بيكتب في ملفه هو بس (dev)، وعمره ما بيكتب محتوى في ملف جهاز تاني.
   بعد الرفع بنراجع القايمة: ملفات الأجهزة التانية اللي شفناها بتتعلّم «نسخة أقدم» (hs='old') وبتفضل على Drive زي ما هي، واللي ما شفناهاش بتفضل، وشغلنا بياخد اسم مستقل. مفيش حاجة بتروح السلة لوحدها. */
const VK='hs_gdseen',seen=()=>{try{return JSON.parse(localStorage.getItem(VK)||'{}')||{}}catch(e){return{}}},mark=(id,t)=>{if(!id||!t)return;const m=seen();delete m[id];m[id]=t;const k=Object.keys(m);k.slice(0,Math.max(0,k.length-300)).forEach(x=>delete m[x]);try{localStorage.setItem(VK,JSON.stringify(m))}catch(e){C.log('gdseen',e)}};
const TK_='hs_gdtry',tried=()=>{try{return JSON.parse(localStorage.getItem(TK_)||'{}')||{}}catch(e){return{}}},setTry=(k,v)=>{const m=tried();if(v)m[k]=v;else delete m[k];try{localStorage.setItem(TK_,JSON.stringify(m))}catch(e){}};
let devM='';const dev=()=>{let d=devM;try{d=localStorage.getItem('hs_devid')||d;if(!d){d='d'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);localStorage.setItem('hs_devid',d)}}catch(e){d=d||'d'+Date.now().toString(36)+Math.random().toString(36).slice(2,8)}return devM=d};
/* بصمة المحتوى: ما بتتغيّرش بتغيير الاسم أو السلة */const RV='id,name,modifiedTime,headRevisionId,md5Checksum,size,trashed,appProperties',sig=x=>x.headRevisionId||x.md5Checksum||x.modifiedTime,nmOf=x=>(x.appProperties||{}).name,tagOf=x=>(x.appProperties||{}).wid||'',meta1=id=>C.gdJson('/'+id+'?fields='+RV),setMeta=(id,o)=>C.gdJson('/'+id+'?fields='+RV,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(o)}),bytes=s=>new TextEncoder().encode(s).length;
const clash=(name,t,first)=>new Promise(res=>{const o=document.createElement('div');o.id='gdClash';o.style.cssText='position:fixed;inset:0;z-index:99998;background:#000c;display:flex;align-items:flex-end';o.innerHTML=`<div style="background:#0f172a;border:1px solid #f59e0b;border-radius:16px 16px 0 0;width:100%;max-height:88vh;overflow:auto;padding:14px;color:#fff"><b style="font-size:16px">${first?'⚠️ فيه نسخة من':'⚠️ اتغيّر على جهاز تاني:'} «${esc(name)}»${first?' على Drive':''}</b><div class="m" style="margin:6px 0 10px">نسخة Drive اتحفظت ${esc(new Date(t).toLocaleString('ar-EG',{dateStyle:'medium',timeStyle:'short'}))}، ${first?'والجهاز ده لسه ما فتحهاش':'بعد آخر مرة الجهاز ده فتحها أو حفظها'}. لو كتبت فوقها، هي هتفضل محفوظة على Drive تحت «نسخ أقدم».</div><button class="b g" data-c="copy" style="width:100%;margin:0 0 8px">📄 احفظ شغلي باسم تاني (الاتنين يفضلوا)</button><button class="b r" data-c="over" style="width:100%;margin:0 0 8px">اكتب فوق نسخة Drive</button><button class="b" data-c="" style="width:100%;margin:0">إلغاء</button></div>`;document.body.appendChild(o);o.onclick=e=>{const b=e.target.closest('[data-c]');if(e.target!==o&&!b)return;o.remove();res(b?b.dataset.c:'')}});
/* سجل الأرشفة: بيتكتب قبلها ويتشال بعد التأكد. لو النت قطع بينهم، بنراجع أول ما يرجع: لو الملف اتكتب فيه جديد بيرجع للأعمال */
const TK='hs_gdtrash',isOld=x=>!!x.appProperties&&x.appProperties.hs==='old',park=(id,ns,on)=>setMeta(id,{appProperties:on?{hs:'old',was:ns}:{hs:ns,was:null}}),tlog=(id,s,ns)=>{const m=(()=>{try{return JSON.parse(localStorage.getItem(TK)||'{}')||{}}catch(e){return{}}})();if(id===undefined)return m;if(s)m[id]={s,ns,t:Date.now()};else delete m[id];localStorage.setItem(TK,JSON.stringify(m))};
const reconcile=async()=>{const m=tlog();for(const id in m)try{const g=await meta1(id);if(isOld(g)&&sig(g)!==m[id].s){await park(id,m[id].ns,0);C.toast('↩️ نسخة من جهاز تاني كانت اتأرشفت، ورجّعتها',6000)}else if(Date.now()-m[id].t<60000)continue;tlog(id,'')}catch(e){if(/اربط/.test(e.message))return;C.log('gd reconcile',e)}};
/* القايمة كلها، صفحة ورا صفحة */
const pages=async(q,fields)=>{const L=[];let t='';for(let i=0;i<100;i++){const j=await (await f(API+'/drive/v3/files?q='+encodeURIComponent(q)+'&orderBy=modifiedTime desc&pageSize=200'+(t?'&pageToken='+encodeURIComponent(t):'')+'&fields=nextPageToken,files('+fields+')')).json();L.push(...(j.files||[]));t=j.nextPageToken;if(!t)return L}throw new Error('قايمة Drive طويلة جدًا')};
C.gdList=async function(ns){await reconcile();return pages(`appProperties has { key='hs' and value='${ns}' } and trashed=false`,RV)};
/* النسخ الأقدم لنوع عمل */C.gdOld=async ns=>(await pages("appProperties has { key='hs' and value='old' } and trashed=false",RV)).filter(x=>x.appProperties.was===ns);
C.gdStale=x=>seen()[x.id]!==sig(x);
const apart=(name,all,tag)=>{let r=name;while(bytes(r)>70)r=r.slice(0,-1);const b=r+' - '+(/Android|iPhone|Mobile/i.test(navigator.userAgent)?'موبايل':'كمبيوتر')+' '+new Date().toLocaleDateString('en-GB').replace(/\//g,'-')+(tag?' '+tag:'');let n=b,i=2;while(all.some(x=>nmOf(x)===n))n=b+' ('+(i++)+')';return n};
/* ملفات قبل html-pro213 من غير رقم في بياناتها: بنقرا الرقم من جوه الملف نفسه، ومش بنخمّن من الاسم */
const PK=new Map(),peek=async x=>{const k=x.id+'|'+sig(x);if(!PK.has(k)){let d=null;try{d=JSON.parse(await (await C.gdBlob(x.id)).text())}catch(e){if(/اربط/.test(e.message))throw e;C.log('gd peek',e);return ''}PK.set(k,d&&d.wid||'')}return PK.get(k)};
/* فصل نسخة برقم جديد: الجهاز بينقل ملفاته الأول ويتأكد (out.fork). لو ما قدرش، الرقم القديم يفضل زي ما هو */
const fork=async out=>{const nw=C.uid('w');return !out.fork||await out.fork(nw)?nw:''};
async function save1(ns,name,data,out){out.name=name;out.split='';const wid=data&&data.wid||'',key=ns+'|'+(wid||name);out.wid=wid;if(!(await C.gdConnect()))return false;const fid=await folder(),lib=ns==='lib';
 const all=await C.gdList(ns),kin=new Set();if(wid)for(const x of all)if(!tagOf(x)&&nmOf(x)===name&&await peek(x)===wid)kin.add(x.id);
 /* نفس العمل = نفس الرقم. الاسم بيتقارن بس في الحاجات اللي مالهاش رقم (المكتبة) */
 const same=x=>wid?tagOf(x)===wid||kin.has(x.id):!tagOf(x)&&nmOf(x)===name;let base=all.filter(same),mine=base.find(x=>x.appProperties.dev===dev()),was=false;
 /* الرفع اللي فات ممكن يكون وصل والرد ضاع مع النت: لو اللي هناك هو نفسه اللي بعتناه يبقى ده شغلنا */
 if(mine&&C.gdStale(mine)&&tried()[key])try{if(hash(await (await C.gdBlob(mine.id)).text())===tried()[key])mark(mine.id,sig(mine))}catch(e){C.log('gd ours',e)}
 const unk=base.filter(C.gdStale);
 /* ملفنا القديم المتأرشف: نكمّل فيه بدل ما نعمل ملف جديد كل مرة (النسخ اللي قبلها في سجل مراجعات Drive) */if(!mine){const o=(await C.gdOld(ns)).find(x=>same(x)&&x.appProperties.dev===dev()&&!C.gdStale(x));if(o){mine=o;was=true}}
 if(unk.length){if(lib)return 'again';const how=await clash(name,unk[0].modifiedTime,!seen()[unk[0].id]);if(!how){C.toast('ما اتحفظش على Drive، وشغلك على الجهاز زي ما هو',4500);return false}
  if(how==='copy'){if(wid){const nw=await fork(out);if(!nw){C.toast('⚠️ ما اتحفظش: المساحة مليانة وملفات العمل ما اتنقلتش للنسخة الجديدة. شغلك وملفاته زي ما هم. فضّي مساحة واحفظ تاني',12000);return false}out.wid=nw}
   name=out.name=apart(name,all);base=[];mine=null;was=false;if(data&&typeof data==='object'&&'wname'in data)data=Object.assign({},data,{wname:name},wid?{wid:out.wid}:{})}
  /* ملفنا اتكتب فيه من إصدار قديم: ما نلمسوش، ونعمل واحد جديد */else if(unk.includes(mine))mine=null}
 const jd=JSON.stringify(data);setTry(key,hash(jd));
 const fname=ns+' - '+name+'.json',ap=out.wid?{name,wid:out.wid}:{name},m=mine?{name:fname,appProperties:ap}:{name:fname,parents:[fid],appProperties:Object.assign({hs:ns,dev:dev()},ap)},b='hsb'+Date.now(),body=`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(m)}\r\n--${b}\r\nContent-Type: application/json\r\n\r\n${jd}\r\n--${b}--`;
 const sv=await (await f(API+'/upload/drive/v3/files'+(mine?'/'+mine.id:'')+'?uploadType=multipart&fields='+RV,{method:mine?'PATCH':'POST',headers:{'Content-Type':'multipart/related; boundary='+b},body})).json();
 if(sv.size!==undefined&&+sv.size!==bytes(jd))throw new Error('الملف وصل Drive ناقص. شغلك على الجهاز سليم، احفظ تاني');
 mark(sv.id,sig(sv));setTry(key,'');
 /* المراجعة بعد الرفع: حد حفظ في نفس اللحظة؟ */
 let hit=false;if(sv.trashed)await setMeta(sv.id,{trashed:false});if(isOld(sv)){await park(sv.id,ns,0);if(!was)hit=true}
 const now=await C.gdList(ns),oth=now.filter(x=>x.id!==sv.id&&(out.wid===wid?same(x):tagOf(x)===out.wid)),known=x=>base.some(y=>y.id===x.id&&sig(y)===sig(x));if(oth.some(x=>!known(x)))hit=true;
 if(!hit)for(const x of oth){try{const g=await meta1(x.id);if(g.trashed||isOld(g))continue;if(sig(g)!==sig(x)){hit=true;break}tlog(x.id,sig(x),ns);await park(x.id,ns,1);if(sig(await meta1(x.id))!==sig(x)){await park(x.id,ns,0);tlog(x.id,'');hit=true;break}tlog(x.id,'')}catch(e){C.log('gd supersede',e);if(/اربط/.test(e.message))break}}
 if(!hit)return true;if(lib)return 'again';
 const nn=apart(name,now,sv.id.slice(-4));const nw=wid?await fork(out):'';await setMeta(sv.id,{name:ns+' - '+nn+'.json',appProperties:nw?{name:nn,wid:nw,w0:out.wid}:{name:nn}});if(nw)out.wid=nw;else if(wid)out.stuck=1;out.name=nn;out.split=nn;return true}
/* نافذتين على نفس الجهاز بيستنوا بعض */
/* out بيرجع فيه اسم العمل النهائي للحفظة دي بالذات */C.gdSave=function(ns,name,data,out){const go=()=>save1(ns,name,data,out||{});return navigator.locks&&navigator.locks.request?navigator.locks.request('hs-gd|'+ns+'|'+(data&&data.wid||name),go):go()};
C.gdLoad=async function(id){for(let i=0;;i++){const a=await meta1(id),d=await (await f(API+'/drive/v3/files/'+id+'?alt=media')).json(),z=await meta1(id);/* اتغيّر وإحنا بننزّله: نجيب الجديد */if(sig(a)!==sig(z)&&i<3)continue;mark(id,sig(a));if(d&&typeof d==='object'&&'wname'in d){if(nmOf(z))d.wname=nmOf(z);if(tagOf(z)&&(!d.wid||d.wid===(z.appProperties.w0||'')))d.wid=tagOf(z)}return d}};
/* قبل فتح عمل من Drive: لازم يكون له رقم لوحده. القديم من غير رقم بنسأل عنه، والمحتوى والأصل ما بيتلمسوش */
C.gdClaim=async function(ns,d,id){const g=await meta1(id),old=isOld(g),w0=d.wid||'';if(tagOf(g)&&tagOf(g)===d.wid)return old?'old':true;
 const T=new Set(old?[]:(await C.gdList(ns)).filter(x=>x.id!==id).map(tagOf).filter(Boolean));
 if(d.wid&&T.has(d.wid)){d.wid=C.uid('w');C.toast('نسخة تانية من عمل موجود: بقى ليها رقم لوحدها. الفيديوهات القديمة فاضلة في «ملفات الأعمال» مع العمل الأول',9000)}
 if(!d.wid){if(window.WF&&WF.adopt){if(!await WF.adopt(d,ns,T))return false}else d.wid=C.uid('w')}
 /* الرقم الجديد بيتسجل على الملف ومعاه رقمه القديم (w0)، فكل فتح بعد كده يرجع لنفس الرقم. لو التسجيل فشل ما بنفتحش برقم مؤقت */
 const isNew=d.wid!==w0;if(!old||isNew)try{await setMeta(id,{modifiedTime:g.modifiedTime,appProperties:{wid:d.wid,w0:isNew&&w0||null}});if(isNew){const z=tagOf(await meta1(id));if(!z)throw new Error('رقم العمل ما اتسجلش على Drive، افتحه تاني');d.wid=z}}catch(e){C.log('gd claim',e);if(isNew||/اربط/.test(e.message))throw e}return old?'old':true};
/* عملين بنفس الاسم في القايمة: بيبان جنبهم آخر رقمهم */
C.gdTwin=(x,l)=>tagOf(x)&&!x.old&&l.some(y=>y!==x&&!y.old&&(y.ns||'')===(x.ns||'')&&nmOf(y)===nmOf(x))?' • رقم '+tagOf(x).slice(-4):'';
C.gdSplit=out=>{const n=out.split;return n?'⚠️ جهاز تاني حفظ نفس العمل في نفس اللحظة. الاتنين موجودين على Drive، وشغلك اتحفظ باسم «'+n+'»'+(out.stuck?'. بس المساحة مليانة وملفات العمل ما اتنقلتش: فضّي مساحة، احفظ تاني، واختار «احفظ شغلي باسم تاني»':''):''};
/* ---------- نسخة احتياطية كاملة على Drive ---------- */
C.gdUpload=async function(name,blob,props,parentId){const meta={name,parents:[parentId||await folder()],appProperties:props||{}};
 const r=await f(API+'/upload/drive/v3/files?uploadType=resumable&fields=id,size',{method:'POST',headers:{'Content-Type':'application/json; charset=UTF-8','X-Upload-Content-Type':blob.type||'application/octet-stream'},body:JSON.stringify(meta)});
 const loc=r.headers.get('Location');if(!loc)throw new Error('Drive ما رجّعش رابط الرفع');
 const u=await fetch(loc,{method:'PUT',headers:{'Content-Type':blob.type||'application/octet-stream'},body:blob});if(!u.ok)throw new Error('رفع الملف فشل ('+u.status+')');const j=await u.json();if(j.size!==undefined&&+j.size!==blob.size)throw new Error('الملف وصل Drive ناقص. جرّب تاني');return j.id};
/* لملفات الأعمال: فولدرات جوه بعض، ورفع بنسبة تقدّم، وتأكد من الحجم */
C.gdRoot=folder;C.gdOk=ok;C.gdJson=async(u,o)=>(await f(API+'/drive/v3/files'+u,o)).json();
C.gdDir=async(name,parent,props)=>(await C.gdJson('?fields=id',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,mimeType:'application/vnd.google-apps.folder',parents:[parent],appProperties:props||{}})})).id;
C.gdSend=async function(name,blob,props,parent,onp,id,ctl){const r=await f(API+'/upload/drive/v3/files'+(id?'/'+id:'')+'?uploadType=resumable&fields=id,size',{method:id?'PATCH':'POST',headers:{'Content-Type':'application/json; charset=UTF-8','X-Upload-Content-Type':blob.type||'application/octet-stream'},body:JSON.stringify(id?{name}:{name,parents:[parent],appProperties:props||{}})});const loc=r.headers.get('Location');if(!loc)throw new Error('Drive ما رجّعش رابط الرفع');
 return new Promise((yes,no)=>{const x=new XMLHttpRequest();if(ctl)ctl.stop=()=>x.abort();x.open('PUT',loc);x.setRequestHeader('Content-Type',blob.type||'application/octet-stream');x.upload.onprogress=e=>onp&&onp(e.loaded);x.onload=()=>{if(x.status<200||x.status>299)return no(new Error(x.status===403?'Drive رفض الملف، غالبًا المساحة مليانة':'رفع الملف فشل ('+x.status+')'));try{const j=JSON.parse(x.responseText);yes({id:j.id,size:+j.size||0})}catch(e){no(e)}};x.onerror=()=>no(new Error('النت قطع'));x.onabort=()=>no(new Error('وقفت الرفع'));x.send(blob)})};
C.gdFind=q=>pages(q+' and trashed=false','id,name,modifiedTime,size,appProperties');
C.gdBlob=async function(id){return await (await f(API+'/drive/v3/files/'+id+'?alt=media')).blob()};
/* أدوات بتحفظ في مخزن لوحدها: ماكينة الإعلانات وتنفيذ بلقطات جاهزة */
/* ملفات الصوت محفوظة خام، وJSON بيفضّيها من غير ما يقول: بنحوّلها لنص وبنرجّعها زي ما كانت */
const hasAB=v=>v instanceof ArrayBuffer||v instanceof Blob||!!v&&typeof v==='object'&&Object.values(v).some(hasAB),enAB=async v=>{if(v instanceof ArrayBuffer)return{__ab:await b64(new Blob([v]))};if(v instanceof Blob)return{__blob:await b64(v),type:v.type,name:v.name||''};if(!v||typeof v!=='object')return v;if(Array.isArray(v))return Promise.all(v.map(enAB));const o={};for(const k in v)o[k]=await enAB(v[k]);return o},abLen=v=>v instanceof ArrayBuffer?v.byteLength:v instanceof Blob?v.size:v&&typeof v==='object'?Object.values(v).reduce((a,x)=>a+abLen(x),0):0;
const deAB=v=>{if(!v||typeof v!=='object')return v;if(typeof v.__blob==='string'){const b=unb64(v.__blob,v.type);return v.name?new File([b],v.name,{type:v.type||''}):b}if(typeof v.__ab==='string'){const s=atob(v.__ab),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a.buffer}if(Array.isArray(v))return v.map(deAB);const o={};for(const k in v)o[k]=deAB(v[k]);return o};
/* حاجات مؤقتة مش شغل */const TMP=/^(xfer_backups|project_fallback|adm_in|adm_back)$/,AUD=/^(aud_|fx_)/;
const hash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return s.length+'.'+h.toString(36)};
const EXT=[['ad-machine-pro-db','media','صور ماكينة الإعلانات'],['vss','f','ملفات تنفيذ بلقطات جاهزة'],['hs_db','kv','عينات الأصوات والتسجيلات والمراجع',/^(voice:|vrec:|mref:|bp_|dir_scene$)/],['hs_cs_imgs','i','صور المحتوى السريع']],
/* المسموح في النسخة: شغل وإعدادات بس. حالة التشغيل والأقفال والمفاتيح السرية برّه، في الأخد وفي الاسترجاع */
OPS=/^hs_(gptproj|wseed|wmiss$|dsig|trc|dirty|ov~|ts~|jr~|restored|gate|gdtrash|gdtry|gdseen|gd_tok|devid|gemkey|gemini_key|undo|media_|adm_in$|adm_ts$)/,keyOk=k=>/^hs_/.test(k)&&!OPS.test(k)||k==='agencyOS_v1'||k===GDK||EXTK.test(k),extOk=x=>EXT.some(y=>y[0]===x.n&&y[1]===x.s&&(!y[3]||y[3].test(String(x.k)))),EXTK=/^vss-(project|lib|draft)$/,SMALL=4e6,TOTAL=6e7;
const extOpen=(n,s,make)=>new Promise(r=>{try{const q=indexedDB.open(n,make?1:undefined);q.onupgradeneeded=()=>{if(make)q.result.createObjectStore(s);else{try{q.transaction.abort()}catch(e){}}};q.onerror=()=>r(null);q.onblocked=()=>r(null);q.onsuccess=()=>{const d=q.result;if(d.objectStoreNames.contains(s))r(d);else{d.close();r(null)}}}catch(e){r(null)}});
const extAll=async(n,s,rx)=>{const d=await extOpen(n,s);if(!d)return [];try{return await new Promise((r,j)=>{const o=[],t=d.transaction(s),st=t.objectStore(s),q=st.getAllKeys();q.onsuccess=()=>{for(const k of q.result)if(!rx||rx.test(String(k))){const g=st.get(k);g.onsuccess=()=>o.push([k,g.result])}};t.oncomplete=()=>r(o);t.onerror=t.onabort=()=>j(t.error||new Error('read'))})}finally{d.close()}};
const b64=b=>new Promise((r,j)=>{const f=new FileReader();f.onload=()=>r(String(f.result).split(',')[1]||'');f.onerror=()=>j(f.error);f.readAsDataURL(b)});
const unb64=(t,type)=>{const s=atob(t),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return new Blob([a],{type:type||''})};
/* الملف الصغير بيدخل جوه النسخة، والكبير (فيديو) بيرجع في big عشان يترفع لوحده أو يتقال إنه مش موجود */
C.backupCollect=async function(light,extra){C.typed.flush();const d={type:'hisham-studios-backup',v:4,at:new Date().toISOString(),device:/Android|iPhone|Mobile/i.test(navigator.userAgent)?'موبايل':'لاب/كمبيوتر',keys:{},ext:[]},big=[];let sum=0;
 for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(keyOk(k))d.keys[k]=localStorage.getItem(k)}
 for(const k of await C.idb.keys()){if(/^hs_/.test(k)&&keyOk(k)){const r=await C.idb.get(k);if(r&&typeof r.raw==='string'&&(!(k in d.keys)||r.ts>CORE.lsTs(k)&&CORE.lsTs(k)))d.keys[k]=r.raw}}
 /* تعديل لسه ما اتحفظش (المساحة مليانة) لازم يدخل النسخة */for(const [k,y] of CORE.fly)d.keys[k]=y.raw;/* نسخ على الشاشة ما اتكتبتش */Object.assign(d.keys,extra||{});
 for(const [n,s,,rx] of EXT){let l=[];try{l=await extAll(n,s,rx)}catch(e){C.log('backup '+n,e);d.partial=(d.partial||[]).concat(n)}
  for(const [k,v] of l){if(TMP.test(k))continue;if(!(v instanceof Blob)){if(!hasAB(v)){d.ext.push({n,s,k,v});continue}
    const z=abLen(v);if((z>SMALL||sum+z>TOTAL)&&v.b instanceof ArrayBuffer){big.push({n,s,k,w:1,blob:new File([v.b],v.n||k,{type:'application/octet-stream'})});continue}
    if((z>SMALL||sum+z>TOTAL)&&v.blob instanceof Blob){const m=Object.assign({},v);delete m.blob;big.push({n,s,k,w:2,m,blob:v.blob});continue}sum+=z;d.ext.push({n,s,k,v:await enAB(v),ab:1});continue}
   if(v.size>SMALL||sum+v.size>TOTAL){big.push({n,s,k,blob:v});continue}
   sum+=v.size;d.ext.push({n,s,k,type:v.type,name:v.name||'',b64:await b64(v)})}}
 try{const g=JSON.parse(localStorage.getItem(GDK)||'{}');d.keys[GDK]=JSON.stringify({cid:g.cid})}catch(e){}
 d.sums={};d.sha={};for(const k in d.keys){d.sums[k]=hash(d.keys[k]);const h=await sha(new Blob([d.keys[k]]));if(h)d.sha[k]=h}for(const x of d.ext){x.h=xh(x);const h=await sha(new Blob([xs(x)]));if(h)x.sh=h}d.extN=d.ext.length;
 /* بيان النسخة: فيها إيه، وإيه اللي برّه */
 const M=await montMedia(d);let work=0;try{const w=await C.extCount('hs_files','b');work=w||0}catch(e){}
 /* سجل كل ملف: رقمه وحجمه وبصمته ومكانه (in = جوه النسخة، drive = لوحده على Drive، out = مش معاها) */
 d.assets=d.ext.map(x=>({k:akey(x),name:x.name||'',sz:xs(x).length,h:x.sh||x.h,at:'in'}));for(const x of big)d.assets.push({k:akey(x),name:x.blob.name||'',sz:x.blob.size,h:light?'':await sha(x.blob),at:'out'});
 d.missing=[];for(const m of M){const r=await C.idb.get('hs_media_'+m.id);if(r&&r.blob)d.assets.push({k:mkey(m.id),name:m.name||'',sz:r.blob.size,h:light?'':await sha(r.blob),at:'out'});else d.missing.push(m.name||m.id)}
 {const has=new Set(d.assets.map(a=>a.k));for(const q of refs(d.keys))if(!has.has(q.k)&&q.k.indexOf('|hs_media_')<0&&!d.missing.includes(q.l))d.missing.push(q.l)}
 d.man={app:CORE.VER,keys:Object.keys(d.keys).length,assets:d.ext.length,big:big.length,montage:M.length,workFiles:work};
 Object.defineProperty(d,'big',{value:big});Object.defineProperty(d,'left',{value:M.length});return d};
const G=window.HSG,akey=x=>x.n+'|'+x.s+'|'+x.k,mkey=id=>'hs_db|kv|hs_media_'+id;
/* كل ملف الأعمال نفسها بتشاور عليه. لو مش موجود، العمل هيرجع ناقص */
const refs=keys=>{const o=[],add=(k,l)=>{if(!o.some(q=>q.k===k))o.push({k,l})},js=k=>{try{return JSON.parse(keys[k]||'null')||{}}catch(e){return{}}};
 for(const k in keys)if(k==='hs_montage'||/^hs_work_montage_/.test(k)){const J=js(k);for(const m of (Array.isArray(J.media)?J.media:[]).concat(J.logo?[{id:J.logo.id||'logo',name:'شعار المونتاج'}]:[]))if(m&&m.id&&!/^wf:/.test(m.id))add(mkey(m.id),m.name||'ملف مونتاج')}
 for(const c of [].concat(js('hs_lib').chars||[]))if(c&&c.hasAudio)add('hs_db|kv|voice:'+c.id,'عينة صوت «'+(c.name||'')+'»');
 for(const m of String(keys.hs_adm||'').matchAll(/"((img|vid|src|fx)_l\d+[a-z0-9]*)"/g))add('ad-machine-pro-db|media|'+m[1],{img:'صورة',src:'صورة منقولة',vid:'فيديو',fx:'مؤثر صوتي'}[m[2]]+' في ماكينة الإعلانات');
 for(const k in keys)if(BIGK.test(k)||/^hs_work_/.test(k)){const J=js(k);if(Array.isArray(J.shots))J.shots.forEach((x,i)=>{if(x&&x.vrec&&x.vrec.id)add('hs_db|kv|vrec:'+x.vrec.id,'تسجيل صوت لقطة '+(i+1)+' ('+NMK(k)+')')})}
 return o};
const tally=l=>{const m=new Map();l.forEach(x=>m.set(x,(m.get(x)||0)+1));return[...m].map(([x,n])=>n>1?x+' ×'+n:x)};
const montMedia=async d=>{const o=[];for(const k in d.keys)if(k==='hs_montage'||/^hs_work_montage_/.test(k)){let J={};try{J=JSON.parse(d.keys[k]||'{}')||{}}catch(e){}for(const m of (J.media||[]).concat(J.logo?[{id:J.logo.id||'logo',name:'logo-'+(J.logo.name||'')}]:[]))if(m&&m.id&&!o.some(q=>q.id===m.id)&&(k==='hs_montage'||!/^wf:/.test(m.id)))o.push(m)}return o};
C.extCount=async(n,s)=>{const d=await extOpen(n,s);if(!d)return 0;try{return await new Promise((r,j)=>{const q=d.transaction(s).objectStore(s).count();q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)})}finally{d.close()}};
/* كلام صريح عن اللي مش جوه النسخة */
C.backupLeft=(d,withMedia)=>{const o=[];if(!withMedia){if(d.big.length)o.push(d.big.length+' ملف كبير (فيديو أو صوت)');if(d.left)o.push(d.left+' ملف مونتاج')}for(const m of d.missing||[])o.push('«'+m+'» (مش موجود على الجهاز)');if(d.man&&d.man.workFiles)o.push(d.man.workFiles+' ملف في «ملفات العمل» (بتترفع من صفحتها)');return o};
/* الرد بيقول الحقيقة: ok = اللي اتحفظ فعلًا، bad = أسماء اللي ما اتحفظش */
const NMK=k=>k===CORE.GPTW?'أعمال معلّم الاستوديو':({hs_film:'الأفلام',hs_ad:'الإعلانات',hs_song:'الأغاني',hs_doc:'الوثائقي',hs_montage:'المونتاج',hs_content:'المحتوى السريع',hs_ebda3:'إبداع',hs_series:'السلسلة',hs_lib:'مكتبة الإنتاج',hs_workflow:'متابعة العمل',hs_adm:'ماكينة الإعلانات',hs_misc:'متنوع',hs_hooks:'بنك الهوكات',hs_lessons:'الدروس',agencyOS_v1:'الوكالة'}[k]||(/^hs_(hist|oldw)_/.test(k)?'سجل نسخ '+NMK('hs_'+k.slice(8).replace(/\.i$/,'')):/^hs_work_/.test(k)?'عمل محفوظ في '+NMK('hs_'+k.split('_')[2]):/^vss-/.test(k)?'تنفيذ بلقطات جاهزة':/^hs_cs_/.test(k)?'مكتبات المحتوى السريع':'إعدادات الاستوديو'));
const BIGK=/^hs_(film|ad|song|doc|montage|content|lib)$/;
/* شكل كل نوع: العمل كائن، ولقطاته ووسائطه قوايم */
const isO=o=>!!o&&typeof o==='object'&&!Array.isArray(o),shape=(k,o)=>/^hs_(hist|oldw)_/.test(k)?Array.isArray(o)||isO(o)&&(o.list===undefined||Array.isArray(o.list)):isO(o)&&(!BIGK.test(k)&&!/^hs_work_/.test(k)||(k==='hs_lib'?['chars','places','props','frames']:['shots','media','clips']).every(q=>o[q]==null||Array.isArray(o[q])))&&(k!=='hs_adm'||isO(o.P)&&Array.isArray(o.P.scenes))&&(!Array.isArray(o.shots)||o.shots.every(isO));
/* فحص النسخة قبل ما تلمس أي شغل موجود: err = ماتنفعش خالص، bad = أجزاء تالفة هتتساب زي ما هي عندك */
C.backupCheck=function(d){const R={err:'',bad:[],skip:new Set(),n:0};if(!d||typeof d!=='object'||d.type!=='hisham-studios-backup'){R.err='الملف ده مش نسخة احتياطية للاستوديو';return R}
 if(+d.v>4){R.err='النسخة دي من إصدار أحدث من الاستوديو. حدّث الاستوديو الأول';return R}if(!d.keys||typeof d.keys!=='object'||Array.isArray(d.keys)||d.ext!==undefined&&!Array.isArray(d.ext)){R.err='النسخة تالفة: محتواها ناقص';return R}
 const no=(k,n)=>{R.skip.add(k);if(!R.bad.includes(n))R.bad.push(n)},V4=+d.v===4;
 /* إصدار 4: كل عنصر لازم ببصمته. من غيرها دي مش نسخة سليمة. النسخ الأقدم ليها طريق لوحدها بتحذير */
 if(V4&&(!d.sums||typeof d.sums!=='object'||typeof d.extN!=='number'||!Array.isArray(d.ext)||!Array.isArray(d.assets)||d.assets.some(x=>!x||typeof x.k!=='string'||typeof x.sz!=='number'||!/^(in|drive|out)$/.test(x.at)||x.at!=='out'&&!x.h)||Object.keys(d.keys).some(k=>typeof d.sums[k]!=='string')||d.ext.some(x=>x&&typeof x.h!=='string')||(d.media||[]).concat(d.extFiles||[]).some(x=>!x||!x.fid||typeof x.sz!=='number'||!x.h))){R.err='النسخة ناقصة بصمات التحقق، ومش هقدر أتأكد إنها سليمة';return R}
 R.old=!V4;
 for(const [k,v] of Object.entries(d.keys)){/* قفل أو حالة تشغيل: عمرها ما تترجع */if(!keyOk(k)){R.skip.add(k);continue}let ok=typeof v==='string'&&(!d.sums||d.sums[k]===hash(v));if(ok&&(BIGK.test(k)||/^hs_(hist_|work_|ebda3$|series$|adm$|workflow$|misc$)/.test(k)))try{ok=shape(k,JSON.parse(v))}catch(e){ok=false}if(ok&&k===CORE.GPTW)ok=!!CORE.gptList(v);if(ok)R.n++;else no(k,NMK(k))}
 if(d.sums)for(const k in d.sums)if(!(k in d.keys))no(k,NMK(k));
 for(const x of d.ext||[]){if(!x||!x.k||!extOk(x)){no(x&&x.k?'ext:'+x.k:'?','ملفات مش معروفة');continue}if(AUD.test(x.k)&&!(x.v&&x.v.b&&typeof x.v.b.__ab==='string'))no('ext:'+x.k,x.k==='aud_voice'?'التعليق الصوتي':x.k==='aud_music'?'الموسيقى':'مؤثر صوتي')}
 if(d.extN!==undefined&&(d.ext||[]).length<d.extN&&!V4)no('?','ملفات ناقصة من النسخة');
 /* السجل قصاد الموجود فعلًا، في الاتجاهين */
 if(V4){const E=new Map(d.ext.filter(x=>x).map(x=>[akey(x),x.sh||x.h])),D=new Map((d.media||[]).map(x=>[mkey(x.id),x]).concat((d.extFiles||[]).map(x=>[akey(x),x]))),A=new Set();for(const a of d.assets){A.add(a.k);const[n,s]=a.k.split('|'),l=a.name||lbl({n,s,k:a.k.slice(n.length+s.length+2)});if(a.at==='in'&&E.get(a.k)!==a.h)no(E.has(a.k)?'ext:'+a.k.slice(n.length+s.length+2):'?',l+' (متسجل في النسخة ومش جواها سليم)');if(a.at==='drive'){const q=D.get(a.k);if(!q||q.h!==a.h||q.sz!==a.sz)no('?',l+' (متسجل في النسخة ومش جواها سليم)')}}
  for(const k of [...E.keys(),...D.keys()])if(!A.has(k))no('ext:'+k.split('|').slice(2).join('|'),'ملف مش متسجل في النسخة')}for(const n of d.partial||[])no('?',(EXT.find(e=>e[0]===n)||[0,0,n])[2]);if(!R.n)R.err='النسخة فاضية أو تالفة بالكامل';return R};
C.backupDown=function(d){const a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify(d)],{type:'application/json'}));a.href=u;a.download='استوديو-نسخة-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);const l=C.backupLeft(d);if(l.length)C.toast('⚠️ مش جوه النسخة: '+l.join('، '),9000)};
/* ---------- الاسترجاع: فحص كامل ← نسخة تراجع كاملة ← تنفيذ. أي فشل بيرجّع كل حاجة زي ما كانت ---------- */
const xs=x=>x.b64!==undefined?x.b64:JSON.stringify(x.v===undefined?null:x.v),xh=x=>hash(xs(x)),hex=b=>[...new Uint8Array(b)].map(v=>v.toString(16).padStart(2,'0')).join(''),PART=8388608;
/* SHA-256 لأي حجم: الكبير بيتقري 8 ميجا ورا 8 ميجا وبعدين بصمة البصمات (بتبدأ بـ c)، عشان الموبايل ما يحمّلش الفيديو كله في الذاكرة */
const sha=async b=>{if(!b||!(window.crypto&&crypto.subtle))return'';const one=async x=>hex(await crypto.subtle.digest('SHA-256',await x.arrayBuffer()));if(b.size<=6e7)return one(b);let a='';for(let i=0;i<b.size;i+=PART)a+=await one(b.slice(i,i+PART));return 'c'+hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(a)))};
const b64ok=s=>typeof s==='string'&&s.length%4===0&&!/[^A-Za-z0-9+/=]/.test(s)&&!/=[^=]/.test(s),wait=(p,ms)=>Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(new Error('timeout')),ms))]);
const enOk=v=>!v||typeof v!=='object'?true:typeof v.__ab==='string'?b64ok(v.__ab):typeof v.__blob==='string'?b64ok(v.__blob):Object.values(v).every(enOk);
/* بيتفتح فعلًا؟ صورة أو صوت أو فيديو */
const opens=async(b,kind)=>{try{if(kind==='image'){const m=await wait(createImageBitmap(b),10000);m.close&&m.close();return true}
  if(kind==='audio'){const A=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!A)return true;const r=await wait(new A(1,44100,44100).decodeAudioData(b instanceof Blob?await b.arrayBuffer():b.slice(0)),30000);return r.length>0}
  if(kind==='video'){const u=URL.createObjectURL(b),v=document.createElement('video');v.preload='metadata';v.muted=true;try{return await wait(new Promise(r=>{v.onloadedmetadata=()=>r(true);v.onerror=()=>r(false);v.src=u}),12000)}finally{v.removeAttribute('src');URL.revokeObjectURL(u)}}return true}catch(e){return false}};
const kindOf=(k,t)=>/^image\//.test(t||'')?'image':/^video\//.test(t||'')?'video':/^audio\//.test(t||'')||AUD.test(k)?'audio':'';
const blobs=(v,o=[])=>{if(v instanceof Blob)o.push(v);else if(v&&typeof v==='object'&&!(v instanceof ArrayBuffer))for(const q of Object.values(v))blobs(q,o);return o};
const lbl=x=>/^voice:/.test(x.k)?'عينة صوت'+(x.v&&x.v.name||x.name?' «'+(x.v&&x.v.name||x.name)+'»':''):/^vrec:/.test(x.k)?'تسجيل صوت للقطة':/^(mref:|bp_)/.test(x.k)?'مرجع للمخرج':x.k==='aud_voice'?'التعليق الصوتي':x.k==='aud_music'?'الموسيقى':/^fx_/.test(x.k)?'مؤثر صوتي':/^vid_/.test(x.k)?'فيديو'+(x.name?' «'+x.name+'»':''):/^(img_|src_)/.test(x.k)?'صورة في الماكينة':(EXT.find(y=>y[0]===x.n)||[0,0,'ملف'])[2];
/* فحص وفك كل الوسائط في الذاكرة. ما بيكتبش أي حاجة. files = ملفات نزلت من Drive لوحدها */
C.backupStage=async function(d,files){const Z=C.backupCheck(d);Z.warn=[];Z.put=[];Z.miss=[];if(Z.err)return Z;const bad=n=>{if(!Z.bad.includes(n))Z.bad.push(n)},warn=n=>{if(!Z.warn.includes(n))Z.warn.push(n)};
 const reg=+d.v===4?new Map(d.assets.map(a=>[a.k,a])):null,listed=(k,at,h,sz)=>{if(!reg)return true;const a=reg.get(k);return!!a&&a.at===at&&a.h===h&&(sz===undefined||a.sz===sz)};
 for(const x of d.ext||[]){if(!x||!x.k||Z.skip.has('ext:'+x.k)||!extOk(x))continue;const L=lbl(x);if(!listed(akey(x),'in',x.sh||x.h)){bad(L+' (مش متسجل في النسخة)');continue}
  if(x.h!==undefined&&x.h!==xh(x)||x.sh&&await sha(new Blob([xs(x)]))!==x.sh){bad(L);continue}let v,blob=null,kind='';
  try{if(x.b64!==undefined){if(!b64ok(x.b64))throw 0;v=unb64(x.b64,x.type);if(x.name)v=new File([v],x.name,{type:x.type||''});blob=v;kind=kindOf(x.k,x.type)}
   else if(x.ab){if(!enOk(x.v))throw 0;v=deAB(x.v);if(v&&v.b instanceof ArrayBuffer){blob=v.b;kind='audio'}
    else{let ok=true;for(const q of blobs(v)){const kd=/^(voice|vrec):/.test(x.k)?'audio':kindOf('',q.type);if(kd&&!await opens(q,kd))ok=false}if(!ok){if(x.h===undefined){bad(L);continue}warn(L)}}}
   else{v=x.v;const m=typeof v==='string'&&/^data:([^;,]+);base64,/.exec(v);if(m){const t=v.slice(m[0].length);if(!b64ok(t))throw 0;blob=unb64(t,m[1]);kind=kindOf('',m[1])}}}catch(e){bad(L);continue}
  if(kind&&!await opens(blob,kind)){if(x.h===undefined){bad(L);continue}warn(L)}Z.put.push({n:x.n,s:x.s,k:x.k,v})}
 for(const x of files||[]){const L=x.media?'ملف مونتاج'+(x.name?' «'+x.name+'»':''):lbl(x),id=x.media?mkey(x.media):akey(x);/* نفس شرط الملفات اللي جوه النسخة: مش مرفوض، ومسموح، ومتسجل بنفس الرقم والحجم والبصمة */if(Z.skip.has('ext:'+(x.media?'hs_media_'+x.media:x.k))||!x.media&&!extOk(x)||!listed(id,'drive',x.h,x.sz)){bad(L+' (مش متسجل في النسخة)');continue}if(!x.blob){bad(L+' (ما نزلش)');continue}if(x.sz!==undefined&&x.blob.size!==x.sz||x.h&&x.h!==await sha(x.blob)){bad(L);continue}
  const kd=/^(voice|vrec):/.test(x.k||'')?'audio':kindOf(x.k||'',x.type||x.blob.type);if(kd&&!await opens(x.blob,kd)){if(!x.h){bad(L);continue}warn(L)}
  if(x.media)Z.put.push({idb:'hs_media_'+x.media,v:{blob:x.blob,name:x.name||'',type:x.type||x.blob.type}});else Z.put.push({n:x.n,s:x.s,k:x.k,v:x.w===2?Object.assign({},x.m,{blob:x.blob}):x.w?{n:x.name,b:await x.blob.arrayBuffer()}:x.name?new File([x.blob],x.name,{type:x.type||x.blob.type}):x.blob})}
 /* اللي الأعمال محتاجاه ومش في النسخة ولا على الجهاز. بيتعرض قبل الاسترجاع، والنسخة ما تتحسبش كاملة */
 {const put=new Set(Z.put.map(x=>x.idb?'hs_db|kv|'+x.idb:akey(x))),later=new Set(),miss=[],named=new Map((d.assets||[]).map(a=>[a.k,a])),K={};for(const k in d.keys)if(!Z.skip.has(k))K[k]=d.keys[k];
  if(!files||files.partial)for(const x of (d.media||[]).map(x=>mkey(x.id)).concat((d.extFiles||[]).map(akey)))later.add(x);
  const need=new Map(refs(K).map(q=>[q.k,q.l]));for(const a of d.assets||[])if(a.at==='out'&&!need.has(a.k))need.set(a.k,a.name||'ملف كبير');
  for(const [k,l] of need){if(put.has(k)||later.has(k)||files&&files.same&&files.same.has(k))continue;const[n,s]=k.split('|');let v;try{v=await G.ext(n,s,'readonly',q=>q.get(k.slice(n.length+s.length+2)))}catch(e){}
   if(v!==undefined){const a=named.get(k),b=v instanceof Blob?v:v.blob instanceof Blob?v.blob:v.b instanceof ArrayBuffer?new Blob([v.b]):null;if(!a||!a.h||a.at==='in'||!b||b.size===a.sz&&await sha(b)===a.h)continue;miss.push(l+' (اللي على الجهاز ملف تاني)');continue}
   miss.push(l)}
  Z.miss=tally(miss)}
 /* الصور اللي جوه الأعمال نفسها */
 if(d.sha)for(const k in d.sha)if(!Z.skip.has(k)&&typeof d.keys[k]==='string'){const h=await sha(new Blob([d.keys[k]]));if(h&&h!==d.sha[k]){Z.skip.add(k);Z.n--;bad(NMK(k))}}
 for(const [k,v] of Object.entries(d.keys)){if(Z.skip.has(k)||!BIGK.test(k)&&!/^hs_(series|ebda3|adm)$|^hs_work_/.test(k))continue;const sure=!!(d.sums&&d.sums[k]);for(const m of v.matchAll(/"data:(image\/[^;,"]+);base64,([^"]*)"/g))if(!b64ok(m[2])||!sure&&!await opens(unb64(m[2],m[1]),'image'))warn('صورة جوه '+NMK(k))}
 return Z};
const U=G.U,rput=async(n,s,k,v)=>{try{await G.ext(n,s,'readwrite',q=>q.put(v,k));return true}catch(e){C.log('restore put',e);return false}},kv=k=>G.ext('hs_db','kv','readonly',s=>s.get(k));
const lsAll=k=>[k,'hs_ts~'+k,'hs_jr~'+k];
/* بناخد الموجود من كل حاجة الاسترجاع هيلمسها، بالوسائط. false = ما اتاخدتش، ومش هنلمس حاجة */
C.preSave=async function(d,Z){C.typed.flush();const g='g'+Date.now().toString(36);try{const ks=Object.keys(d.keys).filter(k=>!Z.skip.has(k)),ls={},L=[];let i=0;const keep=async(o,v)=>{if(v===undefined)o.at=-1;else{o.at=i++;await U.put(g+':'+o.at,v)}L.push(o)};
  for(const k of ks)for(const q of lsAll(k))ls[q]=localStorage.getItem(q);ls.hs_adm_ts=localStorage.getItem('hs_adm_ts');
  for(const k of ks){const y=CORE.fly.get(k);await keep({idb:k},y?{ts:y.ts,raw:y.raw}:await kv(k))}
  for(const x of Z.put)await keep(x.idb?{idb:x.idb}:{n:x.n,s:x.s,k:x.k},x.idb?await kv(x.idb):await G.ext(x.n,x.s,'readonly',s=>s.get(x.k)));
  await U.put(g+':ls',ls);const have=(await U.keys()).filter(k=>String(k).startsWith(g+':')).length;if(have!==i+1)throw new Error('undo count');
  await U.put('meta',{ts:Date.now(),g,st:'ready',L});await U.drop(g);return true}catch(e){C.log('preSave',e);try{const m=await U.get('meta');await U.drop(m?m.g:'-')}catch(x){}return false}};
C.preInfo=async()=>{try{const m=await U.get('meta');return m&&m.st==='done'?m.ts:0}catch(e){return 0}};
/* التراجع اليدوي بياخد نفس قفل الاسترجاع. اللي جوه القفل بينادي G.undoIn على طول */
C.preUndo=()=>G.alone(async()=>{try{return await G.undoIn()}catch(e){e.stuck=1;throw e}});
const NOROOM='مفيش مساحة تكفي الاسترجاع. كل حاجة رجعت زي ما كانت، ومفيش شغل اتلمس';
const write=async(d,Z)=>{const R={ok:0,bad:Z.bad.slice(),warn:Z.warn,miss:Z.miss||[]},K=Object.entries(d.keys).filter(([k])=>!Z.skip.has(k)),must=x=>{if(!x)throw new Error('room')};CORE.fly.clear();
 for(let [k,v] of K){if(k===CORE.GPTW){const m=CORE.gptMerge(v);v=m.v;R.kept=m.kept}const big=BIGK.test(k)||/^hs_(hist|work|oldw)_/.test(k),ts=Date.now();if(big){must(await rput('hs_db','kv',k,{ts,raw:v}));lsAll(k).forEach(q=>G.del(q));if(!/^hs_(hist|work)_/.test(k))try{G.set(k,v);G.set('hs_ts~'+k,ts)}catch(e){G.del(k)}}else G.set(k,v);R.ok++}
 /* المسترجع أحدث من أي نسخة طوارئ في الماكينة */if(K.some(([k])=>k==='hs_adm'))G.set('hs_adm_ts',String(Date.now()));
 R.media=0;for(const x of Z.put){must(x.idb?await rput('hs_db','kv',x.idb,x.v):await rput(x.n,x.s,x.k,x.v));if(x.idb)R.media++;else R.ok++}return R};
C.backupApply=async function(d,files,Z){Z=Z||await C.backupStage(d,files);if(Z.err)throw new Error(Z.err);return G.alone(async()=>{if(!await C.preSave(d,Z))throw new Error('مفيش مساحة لنسخة التراجع، فما لمستش أي حاجة. فضّي مساحة وجرّب تاني');
  await U.stamp('run');let R;try{R=await write(d,Z)}catch(e){C.log('restore',e);try{await G.undoIn()}catch(x){x.stuck=1;throw x}throw new Error(NOROOM)}await U.stamp('done');G.stampGen();return R})};
try{if(sessionStorage.getItem('hs_undone')&&!G.frozen){sessionStorage.removeItem('hs_undone');setTimeout(()=>C.toast('↩️ الاسترجاع اتقطع في نصه، فرجّعت شغلك زي ما كان بالظبط',8000),800)}}catch(e){}
C.backupMsg=r=>(r.kept&&r.kept.length?'ℹ️ رابط المحادثة على الجهاز ده فضل زي ما هو (مختلف عن النسخة) في: '+r.kept.join('، ')+'.\n':'')+(r.miss&&r.miss.length&&!r.bad.length&&!r.failed?'⚠️ اترجع '+r.ok+' عنصر، بس النسخة ناقصة: '+r.miss.join('، ')+'.':r.bad.length||r.failed?'⚠️ اترجع '+r.ok+' عنصر، وفيه حاجات ما رجعتش (تالفة في النسخة أو مفيش مساحة)، واللي عندك منها فضل زي ما هو: '+r.bad.concat(r.failed?[r.failed+' ملف مونتاج/فيديو']:[]).join('، ')+'.':'اترجعت ✓ ('+r.ok+' عنصر'+(r.media?' + '+r.media+' ملف':'')+')')+(r.warn&&r.warn.length?'\nرجع زي ما كان في النسخة بالظبط، بس مش بيتفتح على الجهاز ده: '+r.warn.join('، ')+'.':'');
/* النسخة الناقصة بتتقال باسم الناقص */C.missTxt=Z=>Z.miss&&Z.miss.length?'⚠️ النسخة دي مش كاملة. الأعمال محتاجة ملفات مش جواها: '+Z.miss.slice(0,12).join('، ')+(Z.miss.length>12?' و'+(Z.miss.length-12)+' كمان':'')+'.\n':'';
C.OLDBK='⚠️ دي نسخة من إصدار قديم من غير بصمات كاملة، فمش هقدر أتأكد إن كل حاجة فيها سليمة.';
/* رفع: كل الشغل + (اختياري) ملفات المونتاج */
C.backupToDrive=async function(withMedia,log){log=log||(()=>{});if(!(await C.gdConnect()))return false;const fid=await folder();const d=await C.backupCollect(withMedia);d.media=[];d.extFiles=[];const seal=(k,o)=>{const a=d.assets.find(x=>x.k===k);if(a){a.at='drive';a.h=o.h;a.sz=o.sz}return o};
 /* الملف اللي على Drive بيتستخدم تاني بس لو نفس الحجم ونفس البصمة بالظبط. الاسم أو الرقم مش دليل */
 if(withMedia){const M=await montMedia(d),have=(await C.gdFind("appProperties has { key='hsm' and value='1' }")).concat(await C.gdFind("appProperties has { key='hse' and value='1' }")),n=M.length+d.big.length;let i=0;
  const send=async(name,b,p)=>{const h=await sha(b);if(!h)throw new Error('المتصفح مش بيحسب البصمات. افتح الاستوديو من الرابط https');const ex=have.find(x=>x.appProperties&&x.appProperties.h===h&&+x.size===b.size);if(ex)return{fid:ex.id,sz:b.size,h};log('⬆️ برفع '+name+' ('+i+'/'+n+')…');const id=await C.gdUpload(name,b,Object.assign({h},p),fid);have.push({id,size:b.size,appProperties:{h}});return{fid:id,sz:b.size,h}};
  for(const m of M){i++;const r=await C.idb.get('hs_media_'+m.id);if(!r||!r.blob)continue;d.media.push({id:m.id,name:r.name||m.name||'',type:r.type||r.blob.type,...seal(mkey(m.id),await send('مونتاج - '+(m.name||m.id),r.blob,{hsm:'1'}))})}
  for(const x of d.big){i++;d.extFiles.push({n:x.n,s:x.s,k:x.k,name:x.blob.name||'',type:x.blob.type,...seal(akey(x),await send('ملف - '+(x.blob.name||x.k),x.blob,{hse:'1'})),...(x.w?{w:x.w}:{}),...(x.m?{m:x.m}:{})})}}
 d.man.missing=d.missing.length;d.man.excluded=withMedia?0:d.big.length+d.left;C._bkLeft=C.backupLeft(d,withMedia);
 log('⬆️ برفع النسخة…');const name='نسخة احتياطية - '+d.device+' - '+new Date().toLocaleString('ar-EG',{dateStyle:'medium',timeStyle:'short'})+'.json';
 await C.gdUpload(name,new Blob([JSON.stringify(d)],{type:'application/json'}),{hsb:'1',dev:d.device},fid);
 try{localStorage.setItem('hs_lastbk',String(Date.now()))}catch(e){}return true};
C.backupList=async function(){if(!(await C.gdConnect()))return null;return C.gdFind("appProperties has { key='hsb' and value='1' }")};
C.backupFromDrive=async function(id,withMedia,log){log=log||(()=>{});log('⬇️ بنزّل النسخة…');const d=await (await C.gdBlob(id)).text().then(t=>{try{return JSON.parse(t)}catch(e){throw new Error('النسخة نزلت ناقصة أو تالفة. شغلك زي ما هو، جرّب تاني')}});{const Z=C.backupCheck(d);if(Z.err)throw new Error(Z.err)}
 /* كل الملفات بتنزل وتتفحص الأول، وبعدها بس نبدأ نغيّر */
 const F=[];F.same=new Set();F.partial=!withMedia;if(withMedia){const M=d.media||[],X=d.extFiles||[];let i=0;const get=async x=>{log('⬇️ بنزّل ملف '+(++i)+'/'+(M.length+X.length)+'…');try{return await C.gdBlob(x.fid)}catch(e){if(/اربط/.test(e.message))throw e;C.log('backup file',e);return null}};
  /* الموجود على الجهاز بيتساب بس لو هو نفسه اللي في النسخة */for(const x of M){const o=await C.idb.get('hs_media_'+x.id);if(o&&o.blob&&x.h&&o.blob.size===x.sz&&await sha(o.blob)===x.h){i++;F.same.add(mkey(x.id));continue}F.push({media:x.id,name:x.name,sz:x.sz,h:x.h,type:x.type,blob:await get(x)})}
  for(const x of X)if(extOk(x))F.push(Object.assign({},x,{blob:await get(x)}))}
 log('🔎 بفحص كل الملفات…');const Z=await C.backupStage(d,F);if(Z.err)throw new Error(Z.err);if(Z.bad.length+Z.warn.length+Z.miss.length+(Z.old?1:0)&&!confirm((Z.old?C.OLDBK+'\n':'')+(Z.bad.length?'⚠️ تالف أو ناقص في النسخة، وهيتساب زي ما هو عندك: '+Z.bad.join('، ')+'.\n':'')+C.missTxt(Z)+(Z.warn.length?'ℹ️ موجود بس مش بيتفتح على الجهاز ده، وهيرجع زي ما هو في النسخة: '+Z.warn.join('، ')+'.\n':'')+(Z.bad.length+Z.miss.length?'أرجّع الباقي؟':'أكمّل الاسترجاع؟')))throw new Error('وقفت الاسترجاع، وشغلك زي ما هو');
 log('💾 باخد نسخة تراجع كاملة وبرجّع…');const A=await C.backupApply(d,F,Z);
 return Object.assign(A,{failed:0,skipped:withMedia?0:(d.media||[]).length+(d.extFiles||[]).length,at:d.at,device:d.device})};

/* الشخصيات والأماكن المختارة بتتحفظ مع العمل على Drive، وبترجع للمكتبة لما تفتحه على جهاز تاني */
C.packWork=function(P){const d=JSON.parse(JSON.stringify(P)),c=P.cast||{},L={};['chars','places','props','frames'].forEach(k=>{L[k]=(C.lib[k]||[]).filter(x=>(c[k]||[]).includes(x.id))});d._lib=L;return d};
C.unpackWork=function(d){d=d||{};const L=d._lib;delete d._lib;let n=0;if(L){['chars','places','props','frames'].forEach(k=>{(L[k]||[]).forEach(x=>{if(x&&x.id&&!C.lib[k].some(y=>y.id===x.id)){C.lib[k].push(x);n++}})});if(n)C.libSave()}return d};
/* شريط العمل */
C.work=function(o){const {ns,st,render}=o,P=()=>st.get();C._page={st,def:o.def,render,ns};
 const bar=()=>{let el=document.getElementById('wbar');if(!el){el=document.createElement('div');el.id='wbar';const h=document.querySelector('header');h.parentNode.insertBefore(el,h.nextSibling)}
  /* الأفلام: الظاهر الاسم والحفظ والملفات، والباقي تحت «المزيد» */const M0=`<button class="b" data-w="open" style="margin:0">📂 فتح</button><button class="b" data-w="new" style="margin:0">🆕 جديد</button><button class="b bl" data-w="check" style="margin:0">🔎 فحص</button><input data-lss="1" readonly placeholder="🔎 دوّر في المكتبة: شخصية، مكان، شيء، صورة…" style="flex:1 1 100%;order:-1;padding:6px 8px;font-size:14px;border-color:#38bdf8;cursor:pointer"><button class="b" data-w="tools" style="margin:0">🧰 أدوات</button>${P().src0?`<button class="b" data-w="src0" style="margin:0">📄 النص الأصلي</button>`:''}`,MR=ns==='film'?`<details id="wMore" style="flex:1 1 100%"${bar.open?' open':''}><summary style="cursor:pointer;font-size:13px;color:var(--muted);padding:4px 0">⋯ فتح، جديد، فحص، المكتبة، أدوات</summary><div style="display:flex;gap:6px;flex-wrap:wrap;padding-top:6px">${M0}</div></details>`:M0;
  el.innerHTML=`<div style="display:flex;gap:6px;align-items:center;padding:8px 12px;border-bottom:1px solid var(--border);flex-wrap:wrap"><span style="font-size:13px;color:var(--muted)">📁</span><input id="wName" value="${esc(P().wname||'')}" placeholder="اسم العمل" style="flex:1;min-width:120px;padding:6px 8px;font-size:14px">
  <button class="b" data-w="save" style="margin:0">☁️ حفظ</button>${MR}</div><div id="wbDirty">${dirty()?DB:''}</div>`};
 const DB='<div style="background:#422006;color:#fcd34d;font-size:12px;padding:3px 12px">● فيه تعديلات ما اتحفظتش على Drive</div>';
 C._wbar=bar;document.addEventListener('toggle',e=>{if(e.target.id==='wMore')bar.open=e.target.open},true);
 const DK='hs_dirty_'+ns,dirty=()=>!!localStorage.getItem(DK)&&!C.sameAs(P(),o.def);
 const sv0=st.save;st.save=function(){rev++;C._leaving=false;sv0.apply(st,arguments);if(!localStorage.getItem(DK)){try{localStorage.setItem(DK,'1')}catch(e){}}const w=document.getElementById('wbDirty');if(w){const h=dirty()?DB:'';if(w.innerHTML!==h)w.innerHTML=h}else bar()};
 let rev=0;const clean=()=>{try{localStorage.removeItem(DK)}catch(e){}bar()};
 /* المحتوى ده جاي من Drive بالحرف: نسجّل بصمته بعد ما الصفحة تكمّل خاناتها، ولو ما اتلمسش */
 const fromDrive=()=>{const r=rev,w=P().wid;setTimeout(()=>{if(rev===r&&P().wid===w){st.write();C.sigSet(w,C.workSig(P()))}},900)};
 C.WK.seed().catch(e=>C.log('seed',e));
 C.workDirty=dirty;
 C._rerender=render;
 window.addEventListener('hs-store',e=>{if(e.detail===ns){render();bar()}});
 window.addEventListener('beforeunload',e=>{if(dirty()&&!C._leaving){e.preventDefault();e.returnValue='فيه تعديلات ما اتحفظتش على Drive'}});
 /* بعد الرفع بنبص تاني: لو كتب حاجة أثناءه بنرفعها كمان. ومن غير حفظ كامل ما بنكملش غير بموافقته */
 let okRev=-1;
 C.leaveOk=async function(){if(dirty()){const k=await ask3s((P().wname||'').trim());if(k==='x')return false;if(k==='save'){let r=await save();for(let i=0;r&&dirty()&&i<3;i++)r=await save();if((!r||dirty())&&!confirm(r?'لسه فيه تعديل اتكتب أثناء الرفع وما اترفعش. تكمل برضه؟ (هيفضل في سجل النسخ 🕘 على الجهاز)':'الحفظ ما نجحش. تكمل برضه؟'))return false}}okRev=rev;C._leaving=true;return true};
 /* فتح عمل تاني بياخد وقت: لو اتكتب حاجة بين الموافقة والتبديل بنسأل تاني */
 const still=async()=>rev===okRev||await C.leaveOk();
 const swap=async(d,id,arch)=>{if(id){const c=await C.gdClaim(ns,d,id);if(!c)return false;arch=c==='old'}if(d&&d.wid)await C.WK.rec(ns,d.wid);if(!await still())return false;if(!await C.keepOld(st,'قبل فتح عمل من Drive'))return false;if(rev!==okRev)return swap(d,'',arch);const go=st.put(d),r1=rev;if(!await go){C.toast(C.NOPUT,9000);return false}if(rev===r1){clean();if(!arch)fromDrive()}else bar();return true};
 /* ينقل ملفات العمل للرقم الجديد، وبعد ما يتأكد يغيّر رقم العمل ويتأكد إنه اتكتب. أي فشل = كله يرجع للرقم القديم */
 const forkTo=async(a,b)=>{const W=window.WF&&WF.move?WF:null,K='hs_'+ns;let open=null;const go=async()=>{
   if(W&&!await W.move(a,b,1))return false;const Q=P();if(Q.wid!==a){W&&await W.settle(b);return true}
   const has=t=>{try{return JSON.parse(t).wid===b}catch(e){return false}};let ok=false;try{Q.wid=b;C.persist(K,JSON.stringify(Q),0,Q);ok=has(localStorage.getItem(K))||has(((await C.idb.get(K))||{}).raw)}catch(e){C.log('fork',e)}
   if(ok){W&&await W.settle(b);return true}
   Q.wid=a;try{C.persist(K,JSON.stringify(Q),0,Q)}catch(e){C.log('fork back',e)}/* لو الرجوع نفسه فشل، WF.recover بيكمّله مع أول فتح */if(W)await W.move(b,a);return false};
  try{if(W&&W.capture){await W.capture();await W.idle();W.hold=new Promise(r=>open=r)}return await(W?W.lock(go):go())}finally{if(open){W.hold=null;open()}}};
 /* العلامة بتتشال بس لو اللي اترفع هو نفسه اللي على الشاشة دلوقتي */
 async function save(silent){const n=(P().wname||'').trim();if(!n){alert('اكتب اسم العمل الأول');return false}if(!P().wid){P().wid=C.uid('w');st.save()}try{C.toast('⏳ بحفظ على Drive…',8000);const P0=P(),r0=rev,out={fork:nw=>forkTo(P0.wid,nw)},sg=C.workSig(P0,''),r=await C.gdSave(ns,n,C.packWork(P0),out);
  if(r){C.sigSet(out.wid||P0.wid,sg+String(out.name||'').trim());const same=rev===r0&&P()===P0;if(out.name!==n&&P()===P0&&(P0.wname||'').trim()===n){P0.wname=out.name;st.save()}const w=C.gdSplit(out);if(same)clean();else bar();C.toast(w||(same?'☁️ اتحفظ «'+out.name+'» على Drive ✓':'☁️ اتحفظ «'+out.name+'» زي ما كان وقت ما دوست، وفيه تعديل بعدها لسه ما اترفعش. احفظ تاني'),w||!same?9000:undefined)}return r}catch(e){C.toast('⚠️ '+e.message,4000);return false}}
 async function openBox(){if(!(await C.leaveOk()))return;C._leaving=false;if(!(await C.gdConnect()))return;let l=[];try{C.toast('⏳ بجيب أعمالك…');l=(await C.gdList(ns)).concat((await C.gdOld(ns)).map(x=>Object.assign(x,{old:1})))}catch(e){C.toast('⚠️ '+e.message);return}
  let ov=document.getElementById('wOpen');if(ov)ov.remove();ov=document.createElement('div');ov.id='wOpen';ov.style.cssText='position:fixed;inset:0;z-index:98;background:#000c;display:flex;align-items:flex-end';
  const items=q=>l.filter(x=>!q||(x.appProperties.name||'').includes(q)).map(x=>`<div style="display:flex;gap:8px;align-items:center;border-top:1px dashed #334155;padding:8px 0"><div style="flex:1"><b>${esc(x.appProperties.name)}</b><div class="m" style="font-size:12px">${x.old?'🕘 نسخة أقدم • ':''}${new Date(x.modifiedTime).toLocaleString('ar-EG',{dateStyle:'short',timeStyle:'short'})}${C.gdTwin(x,l)}</div></div><button class="b g" data-o="${x.id}" style="margin:0">افتح</button></div>`).join('')||'<div class="m">مفيش أعمال بالاسم ده.</div>';
  ov.innerHTML=`<div style="background:#0f172a;border:1px solid #38bdf8;border-radius:16px 16px 0 0;width:100%;max-height:80vh;overflow:auto;padding:12px;color:#fff"><b>📂 أعمالك على Drive (${l.filter(x=>!x.old).length})</b><input id="wQ" placeholder="اكتب اسم العمل…" style="margin-top:8px" value="${esc((P().wname||'').trim())}"><div id="wL">${items((P().wname||'').trim())}</div><button class="b" data-o="x" style="width:100%;margin-top:10px">إغلاق</button></div>`;
  document.body.appendChild(ov);ov.querySelector('#wQ').oninput=e=>{ov.querySelector('#wL').innerHTML=items(e.target.value.trim())};
  ov.onclick=async e=>{const b=e.target.closest('[data-o]');if(e.target===ov||(b&&b.dataset.o==='x')){ov.remove();return}if(!b)return;
   if(!confirm('تفتح العمل ده؟ الحالي هيتحفظ في سجل النسخ 🕘 الأول.'))return;try{const d=C.unpackWork(await C.gdLoad(b.dataset.o));if(!await swap(d,b.dataset.o))return;ov.remove();bar();render();C.toast('اتفتح ✓')}catch(x){C.toast('⚠️ '+x.message)}}}
 function ask3(n){return new Promise(res=>{const ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;z-index:99;background:#000c;display:flex;align-items:flex-end';
  ov.innerHTML=`<div style="background:#0f172a;border:1px solid #38bdf8;border-radius:16px 16px 0 0;width:100%;padding:14px;color:#fff"><b style="font-size:16px">🆕 عمل جديد</b><div class="m" style="margin:6px 0 10px">تعمل إيه في العمل الحالي${n?' «'+esc(n)+'»':''} قبل ما تبدأ؟</div>
  <button class="b g" data-k="save" style="width:100%;margin:0 0 8px">☁️ احفظه على Google Drive وابدأ جديد</button>
  <button class="b r" data-k="del" style="width:100%;margin:0 0 8px">🗑️ امسحه من غير حفظ وابدأ جديد</button>
  <button class="b" data-k="x" style="width:100%;margin:0">إلغاء</button></div>`;
  document.body.appendChild(ov);ov.onclick=e=>{const b=e.target.closest('[data-k]');if(e.target!==ov&&!b)return;const k=b?b.dataset.k:'x';ov.remove();res(k)}})}
 async function nw(){const n=(P().wname||'').trim(),has=JSON.stringify(P())!==JSON.stringify(Object.assign({},o.def,{step:0}));
  if(has){const k=await ask3(n);if(k==='x')return;
   if(k==='save'){if(!n){const nn=(prompt('اكتب اسم للعمل الحالي عشان يتحفظ على Drive:')||'').trim();if(!nn){C.toast('اتلغى: لازم اسم');return}P().wname=nn;st.save()}
    let r=await save();/* كتب حاجة أثناء الرفع؟ نرفعها قبل المسح */for(let i=0;r&&dirty()&&i<3;i++)r=await save();if(!r||dirty()){if(!confirm('الحفظ على Drive ما نجحش. تمسح برضه؟ (فيه نسخة في سجل النسخ 🕘 على الموبايل)'))return}}
   else if(!confirm('متأكد؟ العمل هيتمسح من الصفحة (فيه نسخة احتياطية في سجل النسخ 🕘).'))return;
   if(!await C.keepOld(st,'قبل عمل جديد'))return}
  st.reset();clean();render();window.scrollTo(0,0);C.toast('🆕 صفحة جديدة')}
 function ask3s(n){return new Promise(res=>{const ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;z-index:99;background:#000c;display:flex;align-items:flex-end';
  ov.innerHTML=`<div style="background:#0f172a;border:1px solid #f59e0b;border-radius:16px 16px 0 0;width:100%;padding:14px;color:#fff"><b style="font-size:16px">⚠️ تذكير بالحفظ</b><div class="m" style="margin:6px 0 10px">العمل${n?' «'+esc(n)+'»':''} فيه تعديلات ما اتحفظتش على Google Drive.</div>
  <button class="b g" data-k="save" style="width:100%;margin:0 0 8px">☁️ احفظ على Drive وكمّل</button><button class="b" data-k="go" style="width:100%;margin:0 0 8px">كمّل من غير حفظ (يفضل على الموبايل)</button><button class="b" data-k="x" style="width:100%;margin:0">إلغاء</button></div>`;
  document.body.appendChild(ov);ov.onclick=e=>{const b=e.target.closest('[data-k]');if(e.target!==ov&&!b)return;const k=b?b.dataset.k:'x';ov.remove();res(k)}})}
 function check(){const ov=document.createElement('div');ov.id='wChk';ov.style.cssText='position:fixed;inset:0;z-index:98;background:#000c;display:flex;align-items:flex-end';
  ov.innerHTML=`<div style="background:#0f172a;border:1px solid #38bdf8;border-radius:16px 16px 0 0;width:100%;max-height:88vh;overflow:auto;padding:12px;color:#fff"><b>🔎 فحص العمل بالذكاء الاصطناعي</b><div class="m" style="margin:4px 0">1) انسخ أمر الفحص وابعته للتطبيق اللي تختاره. 2) الصق الرد هنا. 3) اضغط «طبّق»: النسخة المصححة بتحل محل الحالية (والقديمة في 🕘).</div>
  <div class="pair"><button class="b bl" data-c="copy">📋 انسخ أمر الفحص</button><button class="b" data-c="send">📤</button></div>
  <textarea id="wChkT" rows="8" placeholder="الصق رد الفحص هنا">${esc(P().chkPaste||'')}</textarea>
  <div style="display:flex;gap:6px;margin-top:8px"><button class="b g" data-c="apply" style="flex:2">✅ طبّق التصحيح</button><button class="b" data-c="x" style="flex:1">إغلاق</button></div></div>`;
  document.body.appendChild(ov);const ta=ov.querySelector('#wChkT');ta.oninput=()=>{P().chkPaste=ta.value;st.save()};
  ov.onclick=e=>{const b=e.target.closest('[data-c]');if(e.target===ov||(b&&b.dataset.c==='x')){ov.remove();return}if(!b)return;const a=b.dataset.c;
   const txt=()=>{const w=o.check.text();return w.trim()?`أنت فريق محترف: ${o.check.team}. افحص العمل ده فحص عميق وحاسم: القصة والمنطق والهوك والإيقاع، والحوار والأسلوب (يبان مكتوب بإيد إنسان؟)، وثبات الشخصيات وأصواتها ولهجاتها والأماكن، والدقة، وجاهزية كل لقطة للتوليد.\nارجع بالترتيب: (1) حكم واحد: جاهز / يحتاج تعديل. (2) أهم المشاكل في نقاط قصيرة. (3) النسخة المصححة كاملة بنفس الصيغة بالظبط (نفس العناوين ونفس شكل «لقطة N | ...» لو موجود) بين السطرين ===بداية=== و===نهاية===. بدون خيارات.\n${C.WRITING}\n\nالعمل:\n"""\n${w}\n"""`:''};
   if(a==='copy'||a==='send'){const t=txt();if(!t){C.toast('مفيش شغل لسه للفحص');return}a==='send'?C.send(t):C.copy(t,'اتنسخ أمر الفحص ✓');return}
   if(a==='apply'){let v=ta.value;if(!v.trim()){alert('الصق الرد الأول');return}const m=v.match(/===\s*بداية\s*===([\s\S]*?)===\s*نهاية\s*===/);if(m)v=m[1].trim();else if(!confirm('الرد مفيهوش علامات ===بداية=== و===نهاية===. أطبّق الرد كله؟'))return;
    st.snap('قبل تطبيق الفحص',true);const r=o.check.apply(v);if(r===false)return;P().chkPaste='';st.save();ov.remove();render();C.toast('✅ اتطبق التصحيح ('+r+')')}}}
 document.addEventListener('input',e=>{if(e.target.id==='wName'){P().wname=e.target.value;st.save()}});
 document.addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(!b)return;const a=b.dataset.w;if(a==='save')save();if(a==='open')openBox();if(a==='src0')C.showText(P().src0||'');if(a==='new')nw();if(a==='check')check();if(a==='tools')C.toolsMenu(o,st,render,bar);if(a==='wipe')C.wipeBox();if(a==='lessons')C.lessonsBox();if(a==='pub'){const t=C.pubPrompt(o.ctx?o.ctx():'');C.copy(t,'اتنسخ أمر حزمة النشر ✓')}});
 bar();
 try{const h=JSON.parse(localStorage.getItem('hs_handoff')||'null');if(h&&h.ns===ns&&Date.now()-h.at<15*60000){setTimeout(async()=>{const no=()=>{localStorage.removeItem('hs_handoff');if(h.neu)C.toast('ما بدأناش عمل جديد. عملك الحالي زي ما هو',5000)};if(!(await C.leaveOk())){no();return}C._leaving=false;if(!await C.keepOld(st,h.neu?'قبل عمل جديد':'قبل فكرة من '+(h.from||'المحتوى السريع'))){no();return}localStorage.removeItem('hs_handoff');
   const n=Object.assign(JSON.parse(JSON.stringify(o.def)),h.set);if(!n.wid)n.wid=C.uid('w');
   if(!await st.put(n)){bar();render();C.toast('⚠️ العمل الجديد ما اتحفظش (المساحة مليانة)، فرجّعتك لعملك القديم. فضّي مساحة وجرّب تاني',12000);return}
   bar();render();if(h.neu)begun(h);else C.toast('📥 وصلت الفكرة من '+(h.from||'المحتوى السريع')+' ✓ والعمل القديم في سجل النسخ 🕘',4500)},350)}}catch(e){}
 /* بعد بداية عمل جديد: على أول مهمة على طول */
 const begun=h=>{C.toast('🆕 بدأنا «'+(P().wname||'')+'». '+(h.say||''),6000);if(h.files){let n=0;const t=setInterval(()=>{const b=document.querySelector('#wbar [data-wfopen=""]');if(b||++n>20)clearInterval(t);if(b)b.click()},200);return}
  const e=h.focus&&document.querySelector(h.focus);if(e){C.reveal(e,'center');e.style.outline='3px solid #10b981';setTimeout(()=>{e.style.outline=''},4000)}};
 /* «استكمل»: ?resume=رقم العمل في القسم ده (وof= رقم العمل الأصلي لو ده مونتاجه). بنتأكد من الاتنين قبل ما نعرض أي حاجة.
    ?work= معناه تاني: «اعمل مونتاج من العمل ده»، وبتقراه أداة المونتاج لوحدها */
 C.resume=async function(id,of){const cur=()=>P().wid===id&&(!of||P().fromWork===of);try{await C.restoreBig('hs_'+ns);await st.histReady;await C.WK.seed()}catch(e){C.log('resume',e)}await new Promise(r=>setTimeout(r,350));if(cur())return await st.sync(1)!==false;
  const d=await C.WK.get(ns,id);if(!d||of&&d.fromWork!==of){C.toast(d?'⚠️ المونتاج ده مش بتاع العمل اللي طلبته، فما فتحناهوش':'العمل ده مش كامل على الجهاز ده، فما فتحناش حاجة مكانه. افتحه من Drive: «أعمالي» ← ☁️',9000);return false}
  if(P().wid!==id){if(!(await C.leaveOk())){C.toast('فضلنا على العمل الحالي');return false}C._leaving=false}
  if(!await C.keepOld(st,'قبل فتح عمل تاني'))return false;const go=st.put(d),r1=rev;if(!await go||!cur()){bar();render();C.toast(C.NOPUT,9000);return false}
  if(rev===r1&&C.sigs()[id]===C.workSig(P()))clean();else bar();render();window.scrollTo(0,0);C.toast('📂 فتحنا «'+(P().wname||'')+'»');return true};
 {const q=new URLSearchParams(location.search),id=q.get('resume');if(id){const of=q.get('of')||'';q.delete('resume');q.delete('of');const r=q.toString();history.replaceState(null,'',location.pathname+(r?'?'+r:'')+location.hash);/* go.js بيستناه قبل ما يعلّم على زرار */C._resuming=C.resume(id,of).catch(e=>{C.log('resume',e);C.toast('⚠️ ما قدرتش أفتحه، والعمل الحالي زي ما هو',7000);return false})}}
 const qo=new URLSearchParams(location.search).get('open');
 if(qo)setTimeout(async()=>{history.replaceState(null,'',location.pathname);if(!(await C.leaveOk()))return;C._leaving=false;if(!(await C.gdConnect()))return;try{C.toast('⏳ بفتح العمل…',8000);const d=C.unpackWork(await C.gdLoad(qo));if(!await swap(d,qo))return;render();C.toast('اتفتح ✓')}catch(x){C.toast('⚠️ '+x.message,4000)}},300)};
})();

/* ================= 🌐 ترجمة تلقائية للإنجليزي ================= */
(function(){
const C=window.CORE,TK='hs_trc';let cache={};try{cache=JSON.parse(localStorage.getItem(TK)||'{}')}catch(e){}
const AR=/[؀-ۿ]/;window.addEventListener('click',e=>{if(C.schGate)C.schGate(e)},true);/* قبل أي مستمع تاني: بوابة أسئلة السكيم */
const tf=(u,ms)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),ms||7000);return fetch(u,{signal:c.signal}).finally(()=>clearTimeout(t))};
async function g1(q){try{const r=await tf('https://translate.googleapis.com/translate_a/single?client=gtx&sl=ar&tl=en&dt=t&q='+encodeURIComponent(q));if(r.ok){const j=await r.json();const t=(j[0]||[]).map(x=>x[0]||'').join('').trim();if(t)return t}}catch(e){}
 try{const r=await tf('https://api.mymemory.translated.net/get?langpair=ar|en&q='+encodeURIComponent(q.slice(0,480)));const j=await r.json();return (j&&j.responseData&&j.responseData.translatedText)||''}catch(e){return ''}}
async function tr(q){q=q.trim();if(!q||!AR.test(q))return q;if(cache[q])return cache[q];const t=await g1(q);if(t){cache[q]=t;try{const k=Object.keys(cache);if(k.length>1500)k.slice(0,500).forEach(x=>delete cache[x]);localStorage.setItem(TK,JSON.stringify(cache))}catch(e){}}return t||null}
/* الكلام المنطوق يفضل بلغته الأصلية؛ الباقي يترجم */
const KEEP=/^(الحوار|الكلام المنطوق|الكلمات المغناة في اللقطة|التعليق الصوتي على اللقطة[^:]*)\s*[:：]\s*/;
C.toEn=async function(txt){txt=String(txt);if(/^\[FORMAT\]/.test(txt))txt=C.schTagAll?C.schTagAll(txt):txt;const lines=txt.split('\n'),out=new Array(lines.length);let fail=0,next=0;
 async function one(i){const l=lines[i];if(!AR.test(l)||/^CHAR\d+ IDENTITY \(EXACT WORDS\): /.test(l)){out[i]=l;return}/* وصف الهوية ما بيتترجمش حتى لو فيه عربي */
  /* السكيم: الكلام المنطوق يفضل زي ما هو، واسم الخانة بالإنجليزي ما يتترجمش */
  const sy=l.match(/^([A-Z][A-Z0-9 ]{2,24}(?: \([^)]*\))?|[^":\n]{2,40}) (says|sings): ".*"$/);if(sy){const w=AR.test(sy[1])?await tr(sy[1]):sy[1];out[i]=(w||sy[1])+l.slice(sy[1].length);return}
  const lb=l.match(/^(\s*(?:\[[A-Z][A-Z +&/]*\]\s*|CHAR\d+ = |[A-Z][A-Z0-9 ()+&/',-]{1,70}:\s*|\d{1,2}\.\s+|- ))(?=.*[؀-ۿ])(.+)$/);if(lb){const t=await tr(lb[2]);if(t)out[i]=lb[1]+t;else{out[i]=l;fail++}return}
  const m=l.match(KEEP);if(m){const lab=await tr(m[1]);out[i]=(lab||'Spoken line')+' (keep spoken exactly in the original language): "'+l.slice(m[0].length).trim()+'"';return}
  const t=await tr(l);if(t)out[i]=t;else{out[i]=l;fail++}}
 const worker=async()=>{while(next<lines.length)await one(next++)};
 await Promise.all(Array.from({length:Math.min(6,lines.length)},worker));
 return {text:out.join('\n'),fail}};
C.copyEn=async function(txt,msg){C.toast('⏳ بترجم للإنجليزي…',8000);const r=await C.toEn(txt);if(r.fail)C.toast('⚠️ '+r.fail+' سطر ما اتترجمش (اتأكد من النت)',4000);return r.fail?C.copy(r.text,'اتنسخ (فيه سطور عربي)'):C.copy(r.text,msg||'اتنسخ بالإنجليزي ✓')};
C.sendEn=async function(txt,to){C.toast('⏳ بترجم…',8000);const r=await C.toEn(txt);return (to||C.send)(r.text)};
})();

/* ================= 📚 سجل الدروس (بيتعلم من الأخطاء) ================= */
(function(){
const C=window.CORE,LK='hs_lessons';
C.lessons=()=>{try{return JSON.parse(localStorage.getItem(LK)||'[]')}catch(e){return []}};
const sv=l=>{try{localStorage.setItem(LK,JSON.stringify(l))}catch(e){}};
C.addLesson=function(t){t=(t||'').trim();if(!t)return;const l=C.lessons();if(!l.includes(t)){l.unshift(t);sv(l.slice(0,40))}C.toast('📚 اتحفظ الدرس ✓ وهيدخل في الأوامر الجاية')};

/* زر الرجوع والتالي في كل مرحلة */
C.backBar=(P,S)=>{const last=S.length-1,snd=P.sendMode&&P.shots&&P.shots.length&&/اللقطات/.test(S[P.step]||'');
 const bk=snd?'<button class="b" data-a="exitSend">→ رجوع للقطات</button>':P.step>0?`<button class="b" data-a="go" data-i="${P.step-1}">→ رجوع: ${S[P.step-1]}</button>`:'<button class="b" data-a="home">→ رجوع للرئيسية</button>';
 const nx=!snd&&P.step<last?`<button class="b" data-a="go" data-i="${P.step+1}">التالي: ${S[P.step+1]} ←</button>`:'';
 return `<div class="bkbar" style="display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap;margin:4px 0">${bk}${nx}</div>`};
C.stage=(P,S,html)=>html+C.backBar(P,S);
C.lessonsTxt=()=>{const l=C.lessons().slice(0,15);return l.length?'تجنّب الأخطاء دي (حصلت قبل كده في التوليد):\n'+l.map(x=>'- '+x).join('\n')+'\n':''};
C.lessonsBox=function(){const l=C.lessons();let o=document.getElementById('lsBox');if(o)o.remove();o=document.createElement('div');o.id='lsBox';o.style.cssText='position:fixed;inset:0;z-index:98;background:#000c;display:flex;align-items:flex-end';
 o.innerHTML=`<div style="background:#0f172a;border:1px solid #38bdf8;border-radius:16px 16px 0 0;width:100%;max-height:80vh;overflow:auto;padding:12px;color:#fff"><b>📚 سجل الدروس</b><div class="m" style="margin:4px 0">كل درس هنا بيدخل في أوامر الصور والفيديو في كل الاستوديوهات (آخر 15). اكتب الغلطة اللي حصلت بكلامك.</div>
 <textarea id="lsNew" rows="2" placeholder="مثال: الأيدي بتطلع بـ6 صوابع / الشنب بيختفي في اللقطات القريبة"></textarea><button class="b g" data-l="add" style="width:100%">➕ احفظ الدرس</button>
 ${l.map((x,i)=>`<div style="display:flex;gap:8px;align-items:center;border-top:1px dashed #334155;padding:6px 0"><span style="flex:1;font-size:14px">${C.esc(x)}</span><button class="b r" data-l="${i}" style="margin:0">🗑️</button></div>`).join('')||'<div class="m">لسه مفيش دروس.</div>'}
 <button class="b" data-l="x" style="width:100%;margin-top:10px">إغلاق</button></div>`;
 document.body.appendChild(o);o.onclick=e=>{const b=e.target.closest('[data-l]');if(e.target===o||(b&&b.dataset.l==='x')){o.remove();return}if(!b)return;
  if(b.dataset.l==='add'){C.addLesson(o.querySelector('#lsNew').value);C.lessonsBox();return}const l2=C.lessons();l2.splice(+b.dataset.l,1);sv(l2);C.lessonsBox()}};
})();

/* ================= 📢 حزمة النشر ================= */
/* قواعد الصحة الموحدة: مصدر واحد لصفحة المحتوى واستوديو الإعلانات */
window.CORE.HEALTH='قواعد المحتوى الصحي (إلزامي، أنت صيدلي مسؤول): ممنوع ادعاء علاج أو شفاء أو وقاية مؤكدة، وممنوع نتائج مضمونة أو نسب مطلقة، وممنوع أرقام أو دراسات مش موجودة فعلًا، وممنوع قبل/بعد مضلل، وممنوع التخويف المبالغ، وممنوع الترويج لأدوية الروشتة أو المضادات الحيوية للاستخدام من غير طبيب، وممنوع جرعات محددة في محتوى عام، و«طبيعي» لا تعني «آمن». مع الأطفال والحوامل والأمراض المزمنة اكتب «استشر الطبيب أو الصيدلي». متوافق مع ضوابط هيئة الدواء المصرية للإعلان عن المستحضرات. الصدق أولًا.';
window.CORE.TIMERULE=country=>{country=(country||'').trim()||'مصر';return `قاعدة توقيت النشر (إلزامية): بلد النشر «${country}». حدّد التوقيت بالمنطقة الزمنية الفعلية للبلد (ولو فيه أكتر من منطقة قول أنهي واحدة)، وراعي أيام العمل والإجازة الرسمية والمواسم والمناسبات في البلد ده وروتين الجمهور فيها. ممنوع تقول «أفضل وقت» كأنه حقيقة ثابتة: اقترح نافذتين أو تلاتة للاختبار (اليوم والساعة بتوقيت البلد) مع سبب كل واحدة في جملة، واكتب جنبهم «ثقة منخفضة» لحد ما يتجمع بيانات حساب الصفحة نفسها (إحصائيات المتابعين والصيغة)، وانصح بتجربة كل نافذة 3 مرات على الأقل مع تثبيت باقي العناصر قبل الحكم. ولو بيانات الصفحة موجودة قدامك استخدمها بدل التخمين.`};
window.CORE.pubPrompt=(ctx,country)=>`أنت مدير محتوى سوشيال ميديا عالمي. جهّز حزمة نشر للعمل ده لكل منصة: فيسبوك، إنستجرام ريلز، تيك توك، يوتيوب شورتس، ويوتيوب (فيديو كامل لو مناسب).
لكل منصة: العنوان، وأول سطر هوك، والكابشن بطول المنصة، و5 إلى 10 هاشتاجات (عربي وإنجليزي)، ونوافذ اختبار للنشر (مش «أفضل وقت» مؤكد)، ودعوة للتفاعل.
وفي الآخر: أمر صورة مصغّرة (Thumbnail) بالإنجليزي، وجملة قصيرة تتكتب عليها (3 كلمات كحد أقصى).
اللغة: نفس لغة العمل، بأسلوب بشري جذاب من غير كليشيهات.
${window.CORE.TIMERULE(country)}
${window.CORE.WRITING}

العمل:
${ctx}`;

/* ================= 🧰 قايمة الأدوات: وصفات، هوكات، مسابقات، 10 مخرجات، خطة 30 يوم، نسخة إنجليزية ================= */
(function(){
const C=window.CORE,esc=C.esc,HK='hs_hooks';
C.hooks=()=>{try{return JSON.parse(localStorage.getItem(HK)||'[]')}catch(e){return []}};
const hsv=l=>{try{localStorage.setItem(HK,JSON.stringify(l.slice(0,60)))}catch(e){}};
const P_={
 hooks:ctx=>{const b=C.hooks().slice(0,10);return `أنت أقوى كاتب هوكات في العالم للسوشيال ميديا العربية. اكتب 10 هوكات لأول 3 ثواني للعمل ده، متنوعة: سؤال صادم، رقم غريب، موقف مضحك، تحدي، سر، عكس المتوقع، صورة غريبة، صوت مفاجئ، جملة ناقصة، مواجهة.
لكل هوك: الجملة المنطوقة أو المكتوبة، والصورة في أول ثانية، والصوت. وقيّم كل واحد من 10، ورشّح الأقوى في سطر.
${b.length?'هوكات نجحت معايا قبل كده (اتعلم من أسلوبها من غير ما تكررها):\n'+b.map(x=>'- '+x).join('\n')+'\n':''}${C.WRITING}\n\nالعمل:\n${ctx}`},
 test3:ctx=>`أنت خبير احتفاظ بالمشاهدين في تيك توك وريلز ويوتيوب شورتس. افحص أول 3 ثواني من العمل ده فقط (أول لقطة أو اتنين): الصورة الأولى، أول كلمة، أول صوت.
ارجع بحكم واحد قاطع: «يشد» أو «المشاهد هيعدّي». وسبب في سطر. ولو مش بيشد: بديل واحد جاهز للصورة والكلام والصوت. بدون خيارات.\n\nالعمل:\n${ctx}`,
 comp:ctx=>`أنت عضو لجنة تحكيم في مهرجانات أفلام الذكاء الاصطناعي العالمية. قيّم العمل ده بمعايير المسابقات: الفكرة والأصالة، القصة والبناء، الإخراج والتكوين، ثبات الشخصيات والراكور بين اللقطات، جودة الحركة، الصوت والموسيقى، المونتاج والإيقاع، الأثر العاطفي، والاستخدام الذكي للذكاء الاصطناعي.
لكل معيار: درجة من 10 وسطر واحد. وبعدها:
1) الدرجة النهائية، وهل يدخل مسابقة دولية دلوقتي ولا لأ.
2) أهم 3 تعديلات بالترتيب ترفع الدرجة.
3) قايمة التسليم: العنوان بالعربي والإنجليزي، ملخص (Logline) بالإنجليزي في سطرين، ترجمة (Subtitles) إنجليزي، الإفصاح عن أدوات الذكاء المستخدمة، حقوق الموسيقى والأصوات، المدة والمقاس المطلوبين.
بدون مجاملة.\n\nالعمل:\n${ctx}`,
 multi:ctx=>`أنت مدير محتوى عالمي. حوّل العمل ده لـ10 مخرجات منفصلة جاهزة للنشر:
1) ريل 30 ثانية (أي لقطات وبأي ترتيب + هوك مكتوب). 2) ريل 15 ثانية مختلف. 3) تيزر 7 ثواني. 4) كاروسيل 7 شرائح (نص كل شريحة + وصف الصورة). 5) بوست فيسبوك طويل. 6) بوست قصير + سؤال للتفاعل. 7) حالة واتساب. 8) سكريبت بودكاست أو صوتي دقيقة. 9) عنوان وصف يوتيوب. 10) 3 أفكار جزء تاني.
كل مخرج مستقل ومفهوم لوحده.\n${C.WRITING}\n\nالعمل:\n${ctx}`,
 plan:(ctx,page,country)=>`أنت مخطط محتوى عالمي. اعمل خطة نشر 30 يوم لصفحة «${page}» بناءً على نوع العمل ده.
جدول: اليوم | نوع المنشور (ريل/كاروسيل/بوست/لايف/ستوري) | الفكرة | الهوك | الهدف (وصول/تفاعل/بيع/متابعين).
قواعد: تنويع في الأنواع، ما يتكررش نفس النوع يومين ورا بعض، 3 أفكار «ترند» قابلة للتعديل. وفي الآخر: أهم 5 أرقام أتابعها.\n\n${C.TIMERULE(country)}\n\nمثال من شغل الصفحة:\n${ctx}`,
 en:ctx=>`أنت مترجم وكاتب محتوى عالمي بالإنجليزي. اعمل نسخة إنجليزية من العمل ده للجمهور العالمي: مش ترجمة حرفية. حافظ على النبرة والسخرية والتشويق، وغيّر الأمثلة والنكت المحلية لحاجات يفهمها جمهور عالمي، واكتب الحوار طبيعي زي ما الناس بتتكلم. حافظ على نفس شكل اللقطات (Shot 1 | ...) لو موجود. ارجع بالنسخة الإنجليزية كاملة، وبعدها قايمة قصيرة بالتغييرات الثقافية اللي عملتها.\n\nالعمل:\n${ctx}`
};
C.toolsMenu=function(o,st,render,bar){const ctx=()=>(o.ctx?o.ctx():'')||'(لسه مفيش شغل: اكتب الفكرة الأول)';
 let ov=document.getElementById('tlBox');if(ov)ov.remove();ov=document.createElement('div');ov.id='tlBox';ov.style.cssText='position:fixed;inset:0;z-index:98;background:#000c;display:flex;align-items:flex-end';
 const it=(k,t,d)=>`<div class="pair"><button class="b bl" data-t="${k}" style="text-align:right">${t}<div style="font-size:11px;opacity:.75;font-weight:400">${d}</div></button><button class="b" data-t="${k}!">📤</button></div>`;
 ov.innerHTML=`<div style="background:#0f172a;border:1px solid #38bdf8;border-radius:16px 16px 0 0;width:100%;max-height:88vh;overflow:auto;padding:12px;color:#fff"><b style="font-size:16px">🧰 أدوات</b>
 ${(o.presets||[]).length?`<div class="m" style="margin-top:8px">🎯 وصفات جاهزة (بتملا الاختيارات، وتعدّل اللي يعجبك):</div><div style="display:flex;flex-wrap:wrap;gap:6px">${o.presets.map((p,i)=>`<button class="b g" data-p="${i}" style="margin:0">${esc(p.name)}</button>`).join('')}</div>`:''}
 <div class="m" style="margin-top:10px">أوامر (بتتنسخ وتلصقها في التطبيق اللي تختاره):</div>
 ${it('hooks','🪝 اقترح 10 هوكات','من بنك الهوكات اللي نجحت معاك')}${it('test3','⏱️ اختبار الـ3 ثواني الأولى','حكم واحد: يشد ولا لأ')}${it('comp','🏆 وضع المسابقات','تقييم لجنة تحكيم + قايمة التسليم')}${it('multi','♻️ عمل واحد = 10 مخرجات','ريلز، كاروسيل، بوستات، تيزر…')}${it('plan','🗓️ خطة محتوى 30 يوم','لصفحة تختارها')}${it('en','🌍 نسخة إنجليزية للعالمية','بنفس النبرة مع تغيير الأمثلة المحلية')}${it('refs','📋 المراجع المطلوبة','شخصيات وأماكن وكادرات وزوايا: الموجود والناقص')}${it('dur','⏱️ اقترح المدة','للعمل ولكل مشهد، والقرار ليك')}${it('pub','📢 حزمة النشر','عنوان وكابشن وهاشتاجات لكل منصة')}
 <div style="display:flex;gap:6px;margin-top:10px"><button class="b g" data-x="script" style="flex:1;margin:0">📄 العمل كامل (نسخ/طباعة)</button><button class="b g" data-x="dup" style="flex:1;margin:0">📑 كرّر العمل</button></div>
 <div style="display:flex;gap:6px;margin-top:10px"><button class="b" data-x="hookbank" style="flex:1;margin:0">🪝 بنك الهوكات (${C.hooks().length})</button><button class="b" data-x="lessons" style="flex:1;margin:0">📚 الدروس (${C.lessons().length})</button></div>
 <button class="b" data-x="x" style="width:100%;margin-top:10px">إغلاق</button></div>`;
 document.body.appendChild(ov);
 ov.onclick=e=>{const b=e.target.closest('[data-t],[data-p],[data-x]');if(e.target===ov){ov.remove();return}if(!b)return;
  if(b.dataset.x==='x'){ov.remove();return}if(b.dataset.x==='lessons'){ov.remove();C.lessonsBox();return}if(b.dataset.x==='script'){ov.remove();C.scriptBox(st.get(),'');return}if(b.dataset.x==='dup'){ov.remove();C.dupWork(o,st,render);return}if(b.dataset.x==='hookbank'){ov.remove();C.hookBank();return}
  if(b.dataset.p!==undefined){const p=o.presets[+b.dataset.p];if(!confirm('تطبّق وصفة «'+p.name+'»؟ هتغيّر الاختيارات بس (النوع والشكل والمدة…)، والكتابة بتفضل.'))return;st.snap('قبل وصفة',true);Object.assign(st.get(),JSON.parse(JSON.stringify(p.set)));st.save();ov.remove();bar();render();C.toast('🎯 اتطبقت «'+p.name+'»');return}
  let k=b.dataset.t,send=k.endsWith('!');if(send)k=k.slice(0,-1);let t;
  if(k==='pub')t=C.pubPrompt(ctx(),(st.get().pub||{}).country);else if(k==='refs')t=C.refsPrompt(ctx());else if(k==='dur')t=C.durPrompt(ctx());else if(k==='plan'){const pg=(prompt('اسم الصفحة اللي هتعمل لها الخطة:',localStorage.getItem('hs_lastpage')||'')||'').trim();if(!pg)return;try{localStorage.setItem('hs_lastpage',pg)}catch(x){}t=P_.plan(ctx(),pg,(st.get().pub||{}).country)}else t=P_[k](ctx());
  send?C.send(t):C.copy(t,'اتنسخ ✓ الصقه في التطبيق')}};
C.hookBank=function(){const l=C.hooks();let o=document.getElementById('hkBox');if(o)o.remove();o=document.createElement('div');o.id='hkBox';o.style.cssText='position:fixed;inset:0;z-index:98;background:#000c;display:flex;align-items:flex-end';
 o.innerHTML=`<div style="background:#0f172a;border:1px solid #38bdf8;border-radius:16px 16px 0 0;width:100%;max-height:80vh;overflow:auto;padding:12px;color:#fff"><b>🪝 بنك الهوكات</b><div class="m" style="margin:4px 0">احفظ هنا أي هوك نجح معاك (مشاهدات أو تفاعل عالي). أمر «اقترح 10 هوكات» بيتعلم منهم.</div>
 <textarea id="hkNew" rows="2" placeholder="مثال: «أنا عمري ما شفت زبون بيطلب كده…» + لقطة قريبة على وش فهيم"></textarea><button class="b g" data-h="add" style="width:100%">➕ احفظ الهوك</button>
 ${l.map((x,i)=>`<div style="display:flex;gap:8px;align-items:center;border-top:1px dashed #334155;padding:6px 0"><span style="flex:1;font-size:14px">${esc(x)}</span><button class="b" data-h="c${i}" style="margin:0">📋</button><button class="b r" data-h="d${i}" style="margin:0">🗑️</button></div>`).join('')||'<div class="m">لسه فاضي.</div>'}
 <button class="b" data-h="x" style="width:100%;margin-top:10px">إغلاق</button></div>`;
 document.body.appendChild(o);o.onclick=e=>{const b=e.target.closest('[data-h]');if(e.target===o||(b&&b.dataset.h==='x')){o.remove();return}if(!b)return;const h=b.dataset.h,L=C.hooks();
  if(h==='add'){const v=o.querySelector('#hkNew').value.trim();if(!v)return;L.unshift(v);hsv(L);C.toast('🪝 اتحفظ ✓');C.hookBank();return}
  if(h[0]==='c'){C.copy(L[+h.slice(1)]);return}if(h[0]==='d'){L.splice(+h.slice(1),1);hsv(L);C.hookBank()}}};
})();

/* ================= 📢 جاهز للنشر: خطة + كابشن + هاشتاجات لكل منصة، تتحفظ مع العمل ================= */
(function(){
const C=window.CORE,esc=C.esc;
const PLATS=[['fb','فيسبوك'],['ig','إنستجرام ريلز'],['tt','تيك توك'],['yts','يوتيوب شورتس'],['yt','يوتيوب'],['wa','حالة واتساب']];
const LABELS=['العنوان','الهوك','الكابشن','الهاشتاجات','أفضل وقت','أول تعليق','ملاحظة'];
const pub=P=>{P.pub=Object.assign({plats:['fb','ig','tt','yts'],raw:'',plan:'',thumb:'',items:[],posted:{},trends:'',country:'مصر'},P.pub||{});return P.pub};
const today=()=>new Date().toLocaleDateString('ar-EG',{weekday:'long',year:'numeric',month:'long',day:'numeric'});
C.trendsPrompt=function(P,ctx){const u=pub(P),names=u.plats.map(k=>C.pick(PLATS,k)[1]);
 return `أنت محلل ترندات سوشيال ميديا. النهارده ${today()}. ابحث على النت دلوقتي (بحث حي، مش من ذاكرتك) عن الترندات والهاشتاجات المنتشرة فعلًا في آخر 7 أيام في ${u.country||'مصر'} على: ${names.join('، ')}.
مصادر تدوّر فيها: ترندات X وجوجل ترندز، وCreative Center بتاع تيك توك، والصوتيات والتحديات المنتشرة على الريلز، والأخبار والمناسبات الجاية في الأسبوعين الجايين.

بعدين اختار بس اللي ليه علاقة حقيقية بالعمل ده أو بجمهوره، وارفض أي ترند حساس (حوادث، وفيات، سياسة، أزمات) أو ملوش علاقة، لأن ركوب ترند غلط بيضر الصفحة.

اكتب الناتج كده ومن غير أي كلام تاني:
=== ترندات مناسبة ===
لكل ترند سطر: الاسم | المنصة | دليل إنه منتشر (رابط أو مصدر وتاريخ) | إزاي العمل يركب عليه بشكل ذكي في جملة
=== هاشتاجات منتشرة دلوقتي ===
لكل منصة: من 5 لـ 10 هاشتاجات مستخدمة فعلًا الأسبوع ده ومناسبة، وجنب كل واحد (كبير/متوسط/متخصص)
=== صوتيات وأشكال رايجة ===
أصوات أو تحديات أو قوالب مونتاج منتشرة ينفع العمل يستخدمها (لو موجودة)
=== مناسبات قريبة ===
أي مناسبة أو يوم عالمي في الأسبوعين الجايين ينفع نربطه بالعمل
=== تحذير ===
ترندات منتشرة بس ما ينفعش نركبها ولماذا (سطر لكل واحد)

لو مش متأكد إن حاجة منتشرة فعلًا اكتب جنبها (غير مؤكد). ممنوع تخترع ترند أو هاشتاج.

العمل:
${ctx}`};
C.pubPack=function(P,ctx){const u=pub(P),names=u.plats.map(k=>C.pick(PLATS,k)[1]);
 return `أنت مدير محتوى ومسوّق سوشيال ميديا عالمي للجمهور المصري والعربي. جهّز حزمة نشر كاملة وجاهزة للعمل ده، على المنصات دي بس: ${names.join('، ')}.
اكتب الناتج بالشكل ده بالظبط (العلامات زي ما هي) ومن غير أي كلام تاني:

=== الخطة ===
ترتيب مقترح للنشر على المنصات والفرق بين كل منصة والتانية (نوافذ اختبار باليوم والساعة بتوقيت بلد النشر، مش أوقات مؤكدة)، وأول ساعة بعد النشر أعمل إيه (رد على التعليقات، ستوري، مشاركة في جروبات)، وإعادة النشر بعد كام يوم. 6 أسطر كحد أقصى.

${names.map(n=>`=== منصة: ${n} ===
العنوان: (لو المنصة بتدعم عنوان، وإلا اكتب بدون)
الهوك: أول سطر يوقف التمرير
الكابشن: الكابشن كامل بطول وطريقة المنصة دي (فقرات قصيرة جدًا، إيموجي بحساب، دعوة واحدة للتفاعل)
الهاشتاجات: من 5 لـ12 هاشتاج مناسبة للمنصة (عربي وإنجليزي، مزيج كبير ومتوسط ومتخصص)، في سطر واحد
أفضل وقت: نافذتين للاختبار (اليوم والساعة بتوقيت بلد النشر) + «ثقة منخفضة»
أول تعليق: تعليق تكتبه أنت أول ما تنشر عشان يفتح النقاش
`).join('\n')}
=== الصورة المصغرة ===
أمر صورة مصغّرة بالإنجليزي + جملة عربي قصيرة تتكتب عليها (3 كلمات كحد أقصى).

${C.TIMERULE(u.country)}
قواعد: اللغة نفس لغة العمل وبأسلوب بشري جذاب، بدون كليشيهات، بدون وعود مبالغ فيها، والهاشتاجات حقيقية ومستخدمة.
${u.trends.trim()?'\nالترندات والهاشتاجات المنتشرة دلوقتي (من بحث حي، النهارده '+today()+'). اركب المناسب منها بذكاء وطبيعية، واستخدم الهاشتاجات المنتشرة دي في الأول، ومتستخدمش اللي في التحذير:\n'+u.trends.trim().slice(0,3500)+'\n':'\nلو تقدر تبحث على النت دلوقتي، اعرف الهاشتاجات المنتشرة الأسبوع ده في '+(u.country||'مصر')+' واستخدم المناسب منها.\n'}${C.WRITING}

العمل:
${ctx}`};
C.pubParse=function(t){const out={plan:'',thumb:'',items:[]};const parts=t.split(/^\s*={2,}\s*/m);
 const blocks=t.split(/\n?\s*={2,}\s*(الخطة|الصورة المصغرة|منصة\s*[:：]\s*[^=\n]+?)\s*={2,}\s*\n?/);
 for(let i=1;i<blocks.length;i+=2){const h=blocks[i].trim(),b=(blocks[i+1]||'').trim();
  if(h==='الخطة')out.plan=b;else if(h==='الصورة المصغرة')out.thumb=b;
  else{const name=h.replace(/^منصة\s*[:：]\s*/,'').trim(),it={name};let cur=null;
   b.split('\n').forEach(l=>{const m=l.replace(/\*\*/g,'').match(new RegExp('^\\s*[-•]?\\s*('+LABELS.join('|')+')\\s*[:：]\\s*(.*)$'));if(m){cur=m[1];it[cur]=m[2].trim()}else if(cur)it[cur]=(it[cur]?it[cur]+'\n':'')+l});
   LABELS.forEach(k=>{if(it[k])it[k]=it[k].trim();if(/^(بدون|لا يوجد|-)$/.test(it[k]||''))it[k]=''});out.items.push(it)}}
 return out};
C.pubCard=function(P){const u=pub(P);
 return `<div class="c" style="border-color:#f59e0b"><h3>📢 جاهز للنشر</h3><div class="m" style="color:#fcd34d">🏷️ لو المشاهد أو الصوت شكلهم واقعي، فعّل علامة الذكاء الاصطناعي قبل النشر: تيك توك من «More options»، ويوتيوب من «AI use» في تفاصيل الفيديو، وفيسبوك وإنستجرام من إعدادات المنشور. الكارتون الواضح غالبًا مش محتاجها.</div><div class="m" style="color:#fcd34d">⚖️ واتأكد إن ليك حق تستخدم الموسيقى والأصوات والصور والخطوط، وإن أي شخص حقيقي ظاهر أو صوته مستخدم موافق.</div><div class="m">خطة النشر والكابشن والهاشتاجات لكل منصة، بتتحفظ مع العمل.</div>
 <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">${PLATS.map(([k,n])=>`<button class="b${u.plats.includes(k)?' g':''}" data-pp="${k}" style="margin:0">${n}</button>`).join('')}</div>
 <div class="shot"><b>🔥 1) اعرف الترند الأول</b><div class="m">الأمر ده لتطبيق بيدوّر على النت دلوقتي: <b>Grok</b> (الأقوى في ترندات X)، أو <b>Gemini</b>، أو <b>Perplexity</b>، أو ChatGPT بالبحث. بيرجع لك الترندات والهاشتاجات المنتشرة الأسبوع ده، والمناسبة لشغلك بس.</div>
  <div class="row"><div><label class="l">بلد النشر (منه يتحدد توقيت الاختبار)</label><input data-pu-country value="${esc(u.country||'مصر')}"></div></div>
  <button class="b g" data-pu="trAg" style="width:100%">🤖 هات الترندات دلوقتي بالإيجنت (بحث جوجل)</button>
  <div class="pair"><button class="b bl" data-pu="tr">📋 أمر الترندات</button><button class="b" data-pu="tr!">📤</button></div>
  <textarea data-pu-tr rows="${u.trends?3:4}" placeholder="الصق رد الترندات هنا، وهيدخل في حزمة النشر لوحده">${esc(u.trends||'')}</textarea>${u.trends?'<div class="m" style="color:#86efac">✓ الترندات هتدخل في أمر حزمة النشر</div>':''}</div>
 <div class="m" style="margin-top:8px"><b>2) حزمة النشر</b></div>
 <div class="pair"><button class="b bl" data-pu="cmd">📋 أمر حزمة النشر</button><button class="b" data-pu="cmd!">📤</button></div>
 <textarea data-pu-raw rows="${u.items.length?3:6}" placeholder="الصق رد الذكاء هنا">${esc(u.raw)}</textarea><button class="b g" data-pu="parse">✂️ حوّل لكروت نشر</button>
 ${u.plan?`<div class="shot"><b>🗓️ خطة النشر</b><div class="m" style="white-space:pre-wrap;color:#e2e8f0">${esc(u.plan)}</div><button class="b" data-pc="plan">📋</button></div>`:''}
 ${u.items.map((it,i)=>`<div class="shot${u.posted[i]?' done':''}"><div class="hd"><b>${esc(it.name)}</b>${it['أفضل وقت']?`<span class="tag">🕒 اختبار: ${esc(it['أفضل وقت'])}</span>`:''}</div>
  ${it['العنوان']?`<div class="m"><b>العنوان:</b> ${esc(it['العنوان'])}</div>`:''}
  <div style="white-space:pre-wrap;font-size:14px;margin-top:6px">${esc([it['الهوك'],it['الكابشن']].filter(Boolean).join('\n\n'))}</div>
  <div class="m" style="margin-top:6px;color:#7dd3fc;direction:rtl">${esc(it['الهاشتاجات']||'')}</div>
  ${it['أول تعليق']?`<div class="m" style="margin-top:6px">💬 أول تعليق: ${esc(it['أول تعليق'])}</div>`:''}
  <div><button class="b g" data-pc="post:${i}">📤 انشر على ${esc(it.name)}</button><button class="b bl" data-pc="all:${i}">📋 الكابشن + الهاشتاجات</button><button class="b" data-pc="cap:${i}">الكابشن</button><button class="b" data-pc="tag:${i}">#</button>${it['العنوان']?`<button class="b" data-pc="ttl:${i}">العنوان</button>`:''}${it['أول تعليق']?`<button class="b" data-pc="fc:${i}">💬</button>`:''}<button class="b${u.posted[i]?' on':''}" data-pc="done:${i}">✓ ${u.posted[i]?'اتنشر':'نشرت'}</button></div></div>`).join('')}
 ${u.thumb?`<div class="shot"><b>🖼️ الصورة المصغّرة</b><div class="m" style="white-space:pre-wrap;color:#e2e8f0">${esc(u.thumb)}</div><button class="b" data-pc="thumb">📋</button></div>`:''}</div>`};
C.bindPub=function(getP,save,render,getCtx){
 document.addEventListener('input',e=>{const t=e.target;if(!t.hasAttribute)return;if(t.hasAttribute('data-pu-raw')){pub(getP()).raw=t.value;save()}if(t.hasAttribute('data-pu-tr')){pub(getP()).trends=t.value;save()}if(t.hasAttribute('data-pu-country')){pub(getP()).country=t.value;save()}});
 document.addEventListener('click',e=>{const b=e.target.closest('[data-pp],[data-pu],[data-pc]');if(!b)return;const P=getP(),u=pub(P);
  if(b.dataset.pp){const k=b.dataset.pp;u.plats=u.plats.includes(k)?u.plats.filter(x=>x!==k):u.plats.concat(k);save();render();return}
  if(b.dataset.pu){let k=b.dataset.pu;if(k==='parse'){if(!u.raw.trim()){alert('الصق الرد الأول');return}const r=C.pubParse(u.raw);if(!r.items.length&&!r.plan){alert('مش لاقي علامات «=== منصة: ... ===». استخدم أمر حزمة النشر من هنا.');return}Object.assign(u,r);u.posted={};save();render();C.toast('📢 '+r.items.length+' منصة جاهزة ✓');return}
   if(k==='trAg'){if(!C.gemKey()){C.agentKeyBox();return}C.toast('🔎 الإيجنت بيدوّر على الترندات…',8000);C.gemRun([C.trendsPrompt(P,getCtx())],null,{search:true}).then(out=>{u.trends=out;save();render();C.toast('🔥 الترندات وصلت ✓')}).catch(e=>C.toast('⚠️ '+e.message,5000));return}
   const send=k.endsWith('!');if(send)k=k.slice(0,-1);const t=k==='tr'?C.trendsPrompt(P,getCtx()):C.pubPack(P,getCtx());send?(k==='tr'?C.sendAny:C.send)(t):C.copy(t,k==='tr'?'اتنسخ أمر الترندات ✓ ابعته لـ Grok أو Gemini':'اتنسخ أمر حزمة النشر ✓');return}
  const [k,i]=b.dataset.pc.split(':'),it=u.items[+i]||{};
  if(k==='done'){u.posted[i]=!u.posted[i];save();render();return}
  if(k==='post'){const txt=[it['الهوك'],it['الكابشن'],it['الهاشتاجات']].filter(Boolean).join('\n\n');C.pubShare(txt,it.name);return}
  const t={plan:u.plan,thumb:u.thumb,all:[it['الهوك'],it['الكابشن'],it['الهاشتاجات']].filter(Boolean).join('\n\n'),cap:[it['الهوك'],it['الكابشن']].filter(Boolean).join('\n\n'),tag:it['الهاشتاجات'],ttl:it['العنوان'],fc:it['أول تعليق']}[k];if(t)(k==='thumb'||!window.HSROLE?C.copy(t,'اتنسخ ✓'):HSROLE.raw(()=>C.copy(t,'اتنسخ ✓')))})};
/* نشر: الكابشن بيتنسخ، وقايمة المشاركة بتفتح بالفيديو (لو جاهز) عشان تختار التطبيق وتلصق */
C.pubShare=async function(txt,name){if(window.HSROLE&&!HSROLE._raw)return HSROLE.raw(()=>C.pubShare(txt,name));await C.copy(txt,'اتنسخ الكابشن والهاشتاجات ✓ الصقهم في '+(name||'التطبيق'));const f=C._pubFile;
 try{if(f&&navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],text:txt});return}if(navigator.share)await navigator.share({text:txt})}catch(e){}};
C.pubStatus=P=>{const u=P&&P.pub;if(!u||!u.items||!u.items.length)return '';const n=Object.values(u.posted||{}).filter(Boolean).length;return n+'/'+u.items.length+' منصة اتنشر'};
})();
window.CORE.adv=(html,open)=>`<details ${open?'open':''} style="margin-top:8px;border:1px dashed var(--border);border-radius:10px;padding:4px 8px"><summary style="color:#94a3b8;font-size:13px;cursor:pointer">⚙️ متقدم</summary>${html}</details>`;

/* ================= 📲 تثبيت كل استوديو كتطبيق لوحده ================= */
(function(){const C=window.CORE;let ev=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;const b=document.getElementById('instBtn');if(b){b.style.display='';b.title='ثبّت الاستوديو ده كتطبيق لوحده'}});
document.addEventListener('click',async e=>{if(!e.target.closest('#instBtn'))return;
 if(ev){ev.prompt();const r=await ev.userChoice;if(r&&r.outcome==='accepted')C.toast('📲 اتثبت ✓ هتلاقيه على الشاشة الرئيسية');ev=null;e.target.closest('#instBtn').style.display='none'}
 else alert(matchMedia('(display-mode: standalone)').matches?'الاستوديو ده مفتوح كتطبيق بالفعل.':'افتح الصفحة دي من Chrome، ومن القايمة (⋮) اختار «تثبيت التطبيق».\nلو مش ظاهر: امسح أيقونة «الاستوديو» القديمة من الشاشة الرئيسية الأول، وبعدين جرّب تاني.')});
window.addEventListener('appinstalled',()=>{const b=document.getElementById('instBtn');if(b)b.style.display='none'})})();

/* ================= 🪝 نوع الهوك والمشاعر ================= */
(function(){const C=window.CORE;
C.HOOKS=[['auto','الذكاء يختار الأقوى'],['shock','سؤال صادم'],['number','رقم أو حقيقة غريبة'],['funny','موقف مضحك من أول ثانية'],['secret','سر أو معلومة ممنوعة'],['reverse','عكس المتوقع'],['visual','صورة غريبة بدون كلام'],['sound','صوت مفاجئ'],['cut','جملة ناقصة تتكمل في الآخر'],['confront','مواجهة أو خناقة'],['pov','وجهة نظر (أنت مكان البطل)'],['challenge','تحدي للمشاهد'],['end','نبدأ من النهاية']];
C.EMOS=[['auto','حسب القصة'],['laugh','ضحك'],['tension','توتر وترقب'],['fear','خوف'],['awe','دهشة'],['nostalgia','حنين'],['empathy','تعاطف'],['hope','أمل'],['anger','غضب من ظلم'],['warm','دفء عائلي'],['pride','فخر']];
C.hookEmoHTML=P=>`<div class="row"><div><label class="l">🪝 نوع الهوك</label><select data-f="hook">${C.opts(C.HOOKS,P.hook||'auto')}</select></div><div><label class="l">💓 الإحساس الأساسي</label><select data-f="emo">${C.opts(C.EMOS,P.emo||'auto')}</select></div></div>`;

C.planScript=t=>{const S=String(t||'').split(/^##\s*/m).slice(1).map(b=>{const i=b.indexOf('\n');return [b.slice(0,i<0?b.length:i).trim(),(i<0?'':b.slice(i+1)).trim()]}),g=r=>S.filter(x=>r.test(x[0])&&x[1]);let r=g(/الفكرة والهوك|الفكرة|الهوك/).concat(g(/النبضات|السيناريو|الأحداث|القصة/));if(!r.length)r=S.filter(x=>x[1]&&!/بطاقة|الفريق|المراجع|المخاطر|الناقد|التثبيت|خريطة|الاختبار|لقطات/.test(x[0]));return r.map(x=>x[0]+'\n'+x[1]).join('\n\n').trim()};
C.planSet=P=>{const t=P.ebda||'';if(!t)return null;const o={},m=t.match(/الشكل[^:：\n]*[:：]\s*([^\n]+)/),VS=[[/ستوب/,'stop'],[/صلصال/,'clay'],[/أنيمي|anime/i,'anime'],[/3D|ثلاثي|بيكسار/i,'3d'],[/2D|كارتون/i,'2d'],[/ألوان مائية|مائية|water/i,'water'],[/رسم يدوي/,'handdrawn'],[/وثائقي/,'doc'],[/سينمائي|cinematic/i,'cine'],[/واقعي|photoreal/i,'real']];let v='';if(m){const x=VS.find(r=>r[0].test(m[1]));if(x)v=x[1]}if(!v&&P.genre&&P.genre!=='comedy')v='cine';
 if(v&&'visual' in P&&v!==P.visual)o.visual=v;if(P.genre&&P.genre!=='comedy'&&'satire' in P&&P.satire!=='none')o.satire='none';if(!(P.script||'').trim()&&'script' in P){const s=C.planScript(t);if(s)o.script=s}if(/صامت|بدون حوار|بلا حوار|silent/i.test(t)&&'lang' in P&&P.lang!=='silent')o.lang='silent';return Object.keys(o).length?o:null};
{const _h=C.hookEmoHTML;C.hookEmoHTML=P=>{const o=C.planSet(P),nm={script:'السيناريو من الخطة',visual:'الشكل «'+((C.pick(C.VISUALS,(C.planSet(P)||{}).visual)||[])[1]||'')+'»',satire:'بدون سخرية',lang:'بدون حوار'};return _h(P)+(o?`<button class="b" data-pfix="1" style="width:100%;border:1.5px solid #f59e0b;color:#f59e0b">🔄 حدّث من خطة إبداع: ${Object.keys(o).map(k=>nm[k]).join(' · ')}</button>`:(P.ebda?'<div class="m" style="color:#86efac">✅ الإعدادات مطابقة لخطة إبداع</div>':('script' in P?`<details><summary style="cursor:pointer;display:inline-block;border:1.5px solid #f59e0b;color:#f59e0b;border-radius:10px;padding:4px 10px;font-size:12px;margin:4px 0">🔸 مفيش خطة إبداع في العمل ده: الصقها هنا</summary><textarea data-f="ebda" rows="4" placeholder="الصق خطة إبداع كاملة (من «## بطاقة العمل»)">${esc(P.ebda||'')}</textarea><button class="b" data-pplan="1" style="width:100%">✓ تمام، اعرض زر التحديث</button></details>`:'')))}}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-pplan]')&&C._page){C._page.st.save();C._page.render();return}const b=e.target.closest&&e.target.closest('[data-pfix]');if(!b||!C._page)return;const P=C._page.st.get(),o=C.planSet(P);if(!o)return;Object.assign(P,o);C._page.st.save();C._page.render();C.toast('اتحدّثت من الخطة ✓',3000)});
C.teamBox=P=>`<label class="l">📥 رد الفريق (الصق الرد كله، والتطبيق ياخد «النسخة المعدّلة» بس)</label><textarea data-f="teamR" rows="4" placeholder="الصق رد الفريق هنا">${C.esc(P.teamR||'')}</textarea><button class="b g" data-a="teamApply" style="width:100%">✅ استبدل النص بالنسخة المعدّلة (القديم يتحفظ في السجل 🕘)</button>`;
C.teamApply=(st,render)=>{const P=st.get();const v=(P.teamR||'').trim();if(!v){alert('الصق رد الفريق الأول');return}const m=v.search(/\(3\)|٣\)|النسخة المعدّلة|النسخة المعدلة/);let t=m>=0?v.slice(m).replace(/^[^\n]*\n?/,''):v;t=t.replace(/^[\s\-:*#]+/,'').trim();if(t.length<40){alert('ما لقيتش النسخة المعدّلة في الرد');return}if(!confirm('تستبدل النص الحالي بالنسخة المعدّلة؟ (القديم بيتحفظ في سجل النسخ 🕘)'))return;st.snap('قبل رد الفريق',true);P.script=t;P.teamR='';st.save();C.toast('اتبدّل ✓');render()};
C.hookEmoTxt=P=>{const h=C.pick(C.HOOKS,P.hook||'auto'),e=C.pick(C.EMOS,P.emo||'auto');return `نوع الهوك: ${h[0]==='auto'?'اختار أقوى نوع للعمل ده واذكره':h[1]} (في أول 3 ثواني: لفظي + بصري + سمعي).\nالإحساس الأساسي اللي المشاهد يخرج بيه: ${e[0]==='auto'?'حدده حسب القصة واذكره':e[1]}، مع تصاعد عاطفي ولحظة تأثير واضحة.\n`}})();

/* ================= 📋 المراجع المطلوبة + ⏱️ اقتراح المدة (في 🧰) ================= */
(function(){const C=window.CORE;
C.refsPrompt=ctx=>{const L=C.lib;return `أنت مخرج ومدير فني ومشرف راكور. اقرا العمل ده من أوله لآخره وطلّع قايمة كل المراجع اللي محتاجها قبل التوليد:
1) الشخصيات: كل شخصية، وكل تغيير في شكلها أو لبسها، والصور المطلوبة لها (شيت أمامي/جانبي/وش قريب).
2) الأماكن: كل مكان، وصورة مرجع لكل واحد.
3) الأدوات المهمة (Props) اللي لازم تفضل ثابتة.
4) مراجع الكادر: كل تركيبة (مين مع مين، فين، الزاوية) بتتكرر في أكتر من لقطة، ومين واقف فين.
5) زوايا الكاميرا المطلوبة لكل مكان.
وقارن بالموجود عندي، وقول الناقص بس:
الشخصيات الموجودة: ${L.chars.map(x=>x.name).join('، ')||'مفيش'}
الأماكن الموجودة: ${L.places.map(x=>x.name).join('، ')||'مفيش'}
الأدوات الموجودة: ${(L.props||[]).map(x=>x.name).join('، ')||'مفيش'}
مراجع الكادر الموجودة: ${L.frames.map(x=>x.name).join('، ')||'مفيش'}
الناتج: جدول «المطلوب | موجود ✓ / ناقص ✗ | أمر الصورة بالإنجليزي للناقص».\n\nالعمل:\n${ctx}`};
C.durPrompt=ctx=>`أنت مخرج ومونتير محترف. اقرا العمل ده واقترح المدة المناسبة ليه (للعمل كله ولكل مشهد)، بناءً على كمية الحوار (حوالي 2.5 كلمة في الثانية)، والأحداث، وإيقاع النوع، والمنصة. ارجع بـ: المدة المقترحة بالثواني، والحد الأدنى والأقصى، وجدول المشاهد بالمدد، وأي جزء ممكن يتقص لو عايز أقصر. القرار النهائي بتاعي.\n\nالعمل:\n${ctx}`;})();

/* ================= 🎯 قوالب حسب التطبيق + فحص الستوري بورد + السيناريو كامل + كرّر العمل ================= */
(function(){
const C=window.CORE,esc=C.esc,TK='hs_target';
/* مواصفات Flow وSeedance: اتراجعت 25 ديسمبر 2026 (Flow من صفحة مساعدة جوجل، وSeedance من أدلة منشورة). عدّلها هنا لو اتغيرت */
const flowSub=()=>{try{return localStorage.getItem('hs_flow_sub')==='1'}catch(e){return false}};
const sdQ=s=>{try{return C.sch&&C.sch.sayLang?C.sch.sayLang(s):null}catch(e){return null}};
/* التسجيل: من نفس قرار الحوار. راوي من بره = صوت بس، ومحدش بيحرك بقه */
C.vrecSay=(s,a)=>{const q=sdQ(s),off=q?q.off:C._page&&C._page.ns==='doc'?'all':'',only=' Use it as the only speech, do not add or change words.';return ' SPEECH: '+a+' is the exact recorded '+(off==='all'?'narration. It is an off-screen voice only: nobody on screen speaks or moves their lips.':off?'speech. The visible speaker lip-syncs only to their own lines in it; the narrator lines in it are an off-screen voice and nobody moves their lips to them.':'line. The visible speaker lip-syncs to it, mouth opens and closes with its timing, lips closed when it is silent.')+only};
const sdSay=s=>{const q=sdQ(s),l=q&&q.l||'Egyptian Arabic';return q&&q.off==='all'?' The spoken words are an off-screen narrator in '+l+', spoken exactly as written: nobody on screen moves their lips.':' If there is spoken dialogue, it is '+l+', spoken exactly as written, with matching lip movement'+(q&&q.off?' for the visible speaker only; the narrator is off screen':'')+'.'};
const sdNotes=(v,s)=>'\nSEEDANCE '+v+': one continuous shot, one camera move only.'+(v==='2.5'?' Timeline: [0-'+C.shotSec(s)+'s], real-time speed.':'')+sdSay(s)+' No subtitles, no captions, no on-screen text, no watermark, no duplicated people.'+(v==='2.5'&&s&&s.vrecOn&&s.vrec?C.vrecSay(s,'@Audio1'):'');
const SD=(id,name,max,refs,audio,v)=>[id,name,max,{id,name,max,min:4,lang:'en',start:true,end:true,refs,audio,neg:'line',sd:v,notes:'',nf:s=>sdNotes(v,s),get url(){const t=C.myPlats().find(u=>/toolshus/i.test(u.name||''));return t&&t.url||''}}];
C.VTARGETS=[['flow','Google Flow (Veo 3.1 Lite)',8],['flowo','Google Flow (Omni Flash 1.2)',10],SD('sd25','Seedance 2.5',30,30,true,'2.5'),SD('sd20','Seedance 2.0',15,9,false,'2.0'),['kling','Kling',10],['higgs','Higgsfield',10],['grok','Grok Imagine',15],['any','تطبيق تاني',15]];
C.ITARGETS=[['any','أي مولّد صور'],['gemini','Nano Banana (Gemini)'],['mj','Midjourney'],['grok','Grok Imagine (صور)'],['higgs','Higgsfield (Soul)']];
C.target=()=>{try{return Object.assign({v:'flow',i:'any'},JSON.parse(localStorage.getItem(TK)||'{}'))}catch(e){return {v:'flow',i:'any'}}};
C.setTarget=(k,v)=>{const t=C.target();t[k]=v;try{localStorage.setItem(TK,JSON.stringify(t))}catch(e){}};
C.vt=()=>C.VTARGETS.find(x=>x[0]===C.target().v)||C.VTARGETS[0];
C.targetName=()=>C.vt()[1].replace(/ \(.*/,'').replace(/^⭐ /,'');
/* ➕ منصات فيديو مخصصة بأي عدد: الأمر بيتظبط على خصائص كل منصة */
const UK='hs_vplats';
C.myPlats=()=>{try{return JSON.parse(localStorage.getItem(UK)||'[]')}catch(e){return []}};
/* Toolshus متضافة جاهزة مرة واحدة (خصائصها ورابطها تتعدّل من «منصات الفيديو بتاعتك») */
try{if(!localStorage.getItem('hs_seed_toolshus')){const L=JSON.parse(localStorage.getItem(UK)||'[]');if(!L.some(u=>/toolshus/i.test(u.name||'')))L.push({id:'toolshus',name:'Toolshus',url:'',max:10,lang:'en',start:true,end:false,refs:3,audio:false,neg:'line',notes:'Write one clear, complete prompt in English. Describe camera movement in the first sentence. Keep every character identical to the attached references.'});localStorage.setItem(UK,JSON.stringify(L));localStorage.setItem('hs_seed_toolshus','1')}}catch(e){}
const savePlats=l=>{try{localStorage.setItem(UK,JSON.stringify(l))}catch(e){}};
C.allV=()=>C.VTARGETS.slice(0,-1).concat(C.myPlats().map(u=>[u.id,'⭐ '+u.name,+u.max||10,u]),[C.VTARGETS[C.VTARGETS.length-1]]);
C.vt=()=>{const t=C.allV().find(x=>x[0]===C.target().v)||C.VTARGETS[0];return t[0]==='flowo'&&flowSub()?[t[0],t[1],15]:t};
/* المدد المسموحة: قايمة أرقام، أو من/إلى */
C.durRule=()=>{const v=C.target().v,t=C.vt();return v==='flow'?{list:[4,6,8]}:v==='flowo'?{min:3,max:t[2]}:t[3]&&t[3].sd?{min:4,max:t[2]}:t[3]?{min:1,max:t[2],free:1}:null};
C.durSnap=d=>{const r=C.durRule();if(!r)return d;if(r.free)return d;if(r.list)return r.list.find(x=>d<=x)||d;return Math.max(r.min,Math.round(d))};
C.durText=()=>{const r=C.durRule();return !r?'':r.list?r.list.join(' أو ')+' ثواني بس':r.free?'لحد '+r.max+' ثانية بالكتير':'من '+r.min+' لـ'+r.max+' ثانية بأرقام صحيحة'};
/* تقدير نقط Flow (ديسمبر 2026): Lite بـ10 للقطة، Omni بـ3 للثانية على 720p و1 على 360p، والثواني بعد العاشرة بالضعف */
C.flowCost=(d,low)=>{const v=C.target().v;if(v==='flow')return 10;if(v!=='flowo')return 0;const s=Math.min(d,15);return (Math.min(s,10)+2*Math.max(0,s-10))*(low?1:3)};
C.vPlat=()=>C.vt()[3]||null;
C.vArabic=()=>{const u=C.vPlat();return !!(u&&u.lang==='ar')};
C.platBox=function(editId){let o=document.getElementById('platBox');if(o)o.remove();o=document.createElement('div');o.id='platBox';o.style.cssText='position:fixed;inset:0;z-index:98;background:#000c;display:flex;align-items:flex-end';
 const l=C.myPlats(),x=editId?Object.assign({},l.find(u=>u.id===editId)||{}):null;
 const yn=(k,lb,v)=>`<label style="display:flex;gap:8px;align-items:center;margin-top:8px;font-size:14px"><input type="checkbox" data-pk="${k}" ${v?'checked':''} style="width:22px;height:22px">${lb}</label>`;
 const form=x?`<div class="shot" style="border-color:#10b981"><b>${x.id?'تعديل':'منصة جديدة'}</b>
  <label class="l">الاسم</label><input data-pv="name" value="${esc(x.name||'')}" placeholder="مثال: Runway / Hailuo / Pika / Seedance">
  <label class="l">الرابط (اختياري)</label><input data-pv="url" value="${esc(x.url||'')}" placeholder="https://..." style="direction:ltr">
  <div class="row"><div><label class="l">أقصى مدة للقطة (ث)</label><input type="number" data-pv="max" value="${esc(x.max||10)}"></div><div><label class="l">لغة الأمر</label><select data-pv="lang"><option value="en"${x.lang!=='ar'?' selected':''}>إنجليزي</option><option value="ar"${x.lang==='ar'?' selected':''}>عربي</option></select></div></div>
  ${yn('start','بتقبل صورة بداية (أول إطار)',x.start!==false)}${yn('end','بتقبل صورة نهاية (آخر إطار)',x.end)}
  <label class="l">عدد صور المراجع اللي بتقبلها مع الأمر (0 لو مفيش)</label><input type="number" data-pv="refs" value="${esc(x.refs||0)}">
  ${yn('audio','بتقبل ملف صوت (مزامنة شفايف أو صوت الشخصية)',x.audio)}
  <label class="l">الممنوعات</label><select data-pv="neg"><option value="line"${(x.neg||'line')==='line'?' selected':''}>جوه الأمر</option><option value="field"${x.neg==='field'?' selected':''}>في خانة Negative prompt منفصلة</option></select>
  <label class="l">ملاحظات عن أسلوب الأمر في المنصة دي (بتتحط في آخر كل أمر)</label><textarea data-pv="notes" rows="3" placeholder="مثال: أمر قصير أقل من 80 كلمة، اوصف حركة الكاميرا في أول جملة">${esc(x.notes||'')}</textarea>
  <div style="display:flex;gap:6px;margin-top:8px"><button class="b g" data-pa="save" style="flex:2">💾 حفظ</button><button class="b" data-pa="cancel" style="flex:1">إلغاء</button></div></div>`:'';
 o.innerHTML=`<div style="background:#0f172a;border:1px solid #38bdf8;border-radius:16px 16px 0 0;width:100%;max-height:88vh;overflow:auto;padding:12px;color:#fff"><b>🎯 منصات الفيديو بتاعتك</b><div class="m" style="margin:4px 0">ضيف أي منصة. أمر كل لقطة بيتظبط على مدتها ولغتها وصورها وصوتها. الخصائص دي أنت اللي بتحددها من تجربتك أو من صفحة المنصة.</div>
 ${form}${l.map(u=>`<div style="display:flex;gap:8px;align-items:center;border-top:1px dashed #334155;padding:6px 0"><div style="flex:1;font-size:14px"><b>${esc(u.name)}</b><div class="m">${u.max||10}ث • ${u.lang==='ar'?'عربي':'إنجليزي'}${u.start!==false?' • بداية':''}${u.end?' • نهاية':''}${+u.refs?' • '+u.refs+' مرجع':''}${u.audio?' • صوت':''}</div></div><button class="b" data-pa="use:${u.id}" style="margin:0">🎯 استخدم</button><button class="b" data-pa="edit:${u.id}" style="margin:0">✏️</button><button class="b r" data-pa="del:${u.id}" style="margin:0">🗑️</button></div>`).join('')||(x?'':'<div class="m">لسه مفيش منصات مضافة.</div>')}
 ${x?'':'<button class="b g" data-pa="new" style="width:100%">➕ منصة جديدة</button>'}<button class="b" data-pa="x" style="width:100%;margin-top:8px">إغلاق</button></div>`;
 document.body.appendChild(o);
 o.onclick=e=>{const b=e.target.closest('[data-pa]');if(e.target===o){o.remove();return}if(!b)return;const [a,id]=b.dataset.pa.split(':');
  if(a==='x'){o.remove();return}if(a==='new'){C.platBox('_new');return}if(a==='cancel'){C.platBox();return}if(a==='edit'){C.platBox(id);return}
  if(a==='del'){if(!confirm('تمسح المنصة دي؟'))return;savePlats(C.myPlats().filter(u=>u.id!==id));if(C.target().v===id)C.setTarget('v','flow');C.platBox();C._rerender&&C._rerender();return}
  if(a==='use'){C.setTarget('v',id);o.remove();C.toast('🎯 الأوامر هتتظبط على المنصة دي');C._rerender&&C._rerender();return}
  if(a==='save'){o.querySelectorAll('[data-pv]').forEach(el=>x[el.dataset.pv]=el.value);o.querySelectorAll('[data-pk]').forEach(el=>x[el.dataset.pk]=el.checked);x.max=Math.max(1,+x.max||10);x.refs=Math.max(0,+x.refs||0);
   if(!(x.name||'').trim()){alert('اكتب اسم المنصة');return}const L=C.myPlats();if(!x.id){x.id='u'+Date.now();L.push(x)}else{const k=L.findIndex(u=>u.id===x.id);if(k>=0)L[k]=x;else L.push(x)}savePlats(L);C.setTarget('v',x.id);C.toast('اتحفظت ✓ وبقت المنصة المختارة');C.platBox();C._rerender&&C._rerender()}}};
/* ملفات حزمة الفيديو حسب المنصة: صورة البداية، والنهاية، والمراجع، وعينات الصوت */
/* اللقطة دي بتكمّل من نهاية اللي قبلها؟ قرار واحد للستوري بورد والعرض التجريبي والصور وأمر الفيديو (نفس imgNeed بتاعة الصفحة) */
C.newScene=(P,i)=>{const s=(P.shots||[])[i],v=(P.shots||[])[i-1];if(!s||!v)return '';if(+s.sc>0&&+v.sc>0&&+s.sc!==+v.sc)return 'مشهد جديد';try{const pl=x=>{const L=C.shotCast(P,x).places;return L.length===1?String(L[0].id).split('#')[0]:''},a=pl(s),b=pl(v);if(a&&b&&a!==b)return 'مكان جديد'}catch(e){}return ''};
C.contPrev=(P,i)=>{const v=(P.shots||[])[i-1];return !!v&&v.fm==='end'&&C.contLink(P,i)};
/* الصورة دي آخر كادر متسحب من فيديو اللقطة اللي قبلها فعلًا؟ البصمة بتتسجل وقت السحب، فأي صورة تانية تتحط مكانها ما بتتحسبش */
C.markLast=s=>{s.imgBy=C.histPack.id(s.img)};C.isLast=s=>!!(s&&s.img&&s.imgBy&&s.imgBy===C.histPack.id(s.img));
/* مصدر بداية اللقطة: قرار واحد للبرومبت والمرفقات والمؤشر. own صورتها | last آخر كادر متسحب | prev نهاية اللي قبلها المعتمدة | wait مستنية آخر كادر | frame مرجع كادر | none */
C.startSrc=(P,i)=>{const s=(P.shots||[])[i],v=(P.shots||[])[i-1];if(!s)return {k:'none',im:''};if(s.img)return {k:C.isLast(s)?'last':'own',im:s.img};if(v&&v.endImg&&C.contPrev(P,i))return {k:'prev',im:v.endImg};
 const need=typeof window.imgNeed==='function'&&C._page&&C._page.st.get()===P?window.imgNeed(i).n:!C.contLink(P,i);if(!need)return {k:'wait',im:''};const f=C.frameImg(s.frame);return f?{k:'frame',im:f}:{k:'none',im:''}};
C.startBadge=(P,i)=>{const k=C.startSrc(P,i).k;return k==='own'?'✅ ليها صورة بداية خاصة بيها':k==='last'?'🔗 بدايتها آخر كادر من اللقطة اللي قبلها ✓':k==='prev'?'🔗 بتبدأ من صورة نهاية اللقطة اللي قبلها ✓':''};
/* مدة اللقطة أطول من حد المنصة؟ بيرجّع الحد. «تطبيق تاني» حدّه مش معروف */
C.shotSec=s=>Math.max(1,+(s&&s.dur)||4);
/* المدة دي المنصة بتعملها؟ قرار واحد: أقصى حد، وأقل حد، والمدد المسموحة. بيرجّع null أو {to: أقرب مدة تنفع, over} */
C.durFit=d=>{const t=C.vt(),r=C.durRule();if(t[0]==='any')return null;if(d>t[2])return {to:t[2],over:1};if(!r||r.free)return null;return (r.list?r.list.includes(d):d>=r.min&&Number.isInteger(d))?null:{to:Math.min(t[2],C.durSnap(d)),over:0}};
C.durBad=s=>{const d=C.shotSec(s);return !s||s.durOk===C.vt()[0]+'|'+d?null:C.durFit(d)};
/* سطر البداية في الأوامر القديمة ولقطات الطاقم: من startSrc برضه */
C.startTxt=(P,i,n,lock)=>{const own=C.startSrc(P,i).k==='own',ok=C.startOk();
 if(own)return ok&&(!n||lock)?'صورة البداية المرفقة هي أول كادر في اللقطة بالظبط: ابدأ منها بنفس الأماكن والإضاءة.\n':'';
 if(!ok)return !n||lock?'اللقطة بتكمّل على طول من نهاية اللقطة السابقة: نفس الأماكن والوضعيات والإضاءة.\n':'';
 return (n?'':'صورة البداية المرفقة هي آخر كادر من اللقطة السابقة: كمّل منها بالظبط بنفس الأماكن والإضاءة.\n')+(lock?'CONTINUITY LOCK: this shot starts from the exact last frame of the previous shot'+(i===0?' (or of the previous episode)':'')+', attached as the first frame. The very first frame must be pixel-identical to it: same position of every character and object, same pose, same location, same camera angle and framing, same lighting and colors. Change nothing at the start; only continue the motion from that frame.\n':'')};
C.startOk=()=>{const u=C.vPlat();return !(u&&u.start===false)};C.endOk=()=>{const u=C.vPlat();return !(u&&u.end===false)};
C.contLink=(P,i)=>{const s=(P.shots||[])[i],v=(P.shots||[])[i-1];if(!s||!v)return false;if(s.contLock||s.imgMode==='last')return true;if(s.imgMode==='new')return false;return typeof window.imgNeed==='function'&&C._page&&C._page.st.get()===P?!window.imgNeed(i).n:!C.newScene(P,i)};
C.videoFiles=async function(P,i){const sh=P.shots||[],s=sh[i],u=C.vPlat(),out=[],notes=[],src=C.startSrc(P,i),im=s&&src.im,pe=src.k==='prev';if(pe&&C.startOk())notes.push('CONTINUITY: the start frame is the approved end frame of the previous shot; continue from it exactly.');
 const own=s&&s.fm==='end'&&C.endOk()&&s.endImg;
 /* الصورة المرجع بتحكم الوش والشعر والجسم. اللبس المكتوب للقطة بيغلب لبس الصورة */
 const wr=c=>{try{return C.sch&&C.sch.wearRef?C.sch.wearRef(P,c,i):''}catch(e){return ''}},idT=c=>({text:'same face, hair and body. Do NOT copy its clothes: the clothes written in the prompt are the right ones',part:'same face, hair, body and clothes, except the clothes change written in the prompt, which wins'})[wr(c)]||'same face, hair and clothes';
 if(u&&u.sd){/* Seedance: صورة بداية ونهاية بس، أو وضع المراجع بوسوم @Image/@Audio. الاتنين مع بعض مش مدعومين */
  if(own&&im){out.push(C.dataFile(im,'image1-start'),C.dataFile(s.endImg,'image2-end'));notes.push('FIRST FRAME = @Image1, LAST FRAME = @Image2. Start exactly on @Image1 and land exactly on @Image2.');return {files:out,notes}}
  const rc=C.shotCast(P,s),L=[];if(im)L.push([im,'the exact opening frame: start the shot from it, same framing, light and colors']);
  if(own)L.push([s.endImg,'the target look of the last moment']);
  rc.chars.filter(c=>c.img).forEach(c=>L.push([c.img,'the identity of '+c.name+' only: '+idT(c)+'. Ignore its background'+(c.sheet&&!c._ver?'. It is a sheet of ONE person shown three times (large face, front, back): draw them once':'')]));rc.places.filter(x=>x.img).forEach(x=>L.push([x.img,'the location '+x.name+' only: same layout, light and colors. Ignore any people in it']));
  L.slice(0,+u.refs||9).forEach((r,k)=>{out.push(C.dataFile(r[0],'image'+(k+1)));notes.push('@Image'+(k+1)+' is '+r[1]+'.')});
  if(u.audio){let n=0;for(const c of rc.chars){const v=await C.idb.get('voice:'+c.id);if(v&&v.blob&&n<10&&!(s&&s.vrecOn)){n++;out.push(new File([v.blob],'audio'+n+'.'+((v.name||'').split('.').pop()||'mp3'),{type:v.type||'audio/mpeg'}));notes.push('@Audio'+n+' is the voice of '+c.name+': use its timbre for this character only.')}}}
  if(notes.length>1)notes.push('Upload the files in this exact order so the @ numbers match.');return {files:out,notes}}
 if(!u){if(im)out.push(C.dataFile(im,'start-shot'+(i+1)));if(own){out.push(C.dataFile(s.endImg,'end-shot'+(i+1)));notes.push('END FRAME: the attached image named end-shot'+(i+1)+' is the exact LAST frame; the shot must land on it exactly.')}return {files:out,notes}}
 if(u.start!==false&&im){out.push(C.dataFile(im,'start-shot'+(i+1)));notes.push('START FRAME: the first attached image is the exact first frame.')}
 if(own){out.push(C.dataFile(s.endImg,'end-shot'+(i+1)));notes.push('END FRAME: the next attached image is the exact last frame; move naturally from the first frame to it and land on it exactly.')}
 /* بداية اللي بعدها = نهاية دي بس لو بتكمّل منها في نفس المشهد والمكان */const nx=sh[i+1],ne=nx&&C.contLink(P,i+1)&&!C.newScene(P,i+1)?nx.img:'';if(!own&&u.end&&ne){out.push(C.dataFile(ne,'end-shot'+(i+1)));notes.push('END FRAME: the next attached image is the exact last frame; move naturally from the first frame to it.')}
 const rc=C.shotCast(P,s),refs=[...rc.chars.filter(c=>c.img).map(c=>[c.img,c.name]),...rc.places.filter(x=>x.img).map(x=>[x.img,x.name])].slice(0,+u.refs||0);
 if(refs.length){refs.forEach(r=>out.push(C.dataFile(r[0],'ref-'+r[1])));notes.push('REFERENCES: the remaining attached images are the approved master references for: '+refs.map(r=>r[1]).join(', ')+'. Keep each identical.');const W=rc.chars.filter(c=>wr(c)&&refs.some(r=>r[0]===c.img));if(W.length)notes.push('CLOTHES EXCEPTION (wins over every "keep identical" line above): '+W.map(c=>'for '+c.name+', the reference is for '+idT(c)).join('; ')+'.')}
 if(u.audio){for(const c of rc.chars){const v=await C.idb.get('voice:'+c.id);if(v&&v.blob){out.push(new File([v.blob],'voice-'+c.name+'.'+((v.name||'').split('.').pop()||'mp3'),{type:v.type||'audio/mpeg'}));notes.push('VOICE: the attached audio "voice-'+c.name+'" is the voice of '+c.name+'; use it for this character and sync the lips.')}}}
 return {files:out,notes}};

const NEG=/^ممنوع:\s*/m;
function splitNeg(t){const m=t.match(/^ممنوع:[^\n]*$/m);if(!m)return [t,''];return [t.replace(m[0]+'\n','').replace(m[0],''),m[0].replace(NEG,'')]}
/* أمر الفيديو */
C.fitVideo=function(t,s){const v=C.target().v,u=C.vPlat();
 if(u){let a=t,n='';if(u.neg==='field'){[a,n]=splitNeg(t)}return a+(u.nf?u.nf(s):(u.notes||'').trim()?'\n'+u.notes.trim().replace('Keep every character identical to the attached references.','Keep every face, hairstyle and body identical to the attached references; clothes are the ones written for this shot.'):'')+(n?'\n\nNegative prompt: '+n:'')}
 if(v==='kling'){const [a,n]=splitNeg(t);return a+(n?'\n\nNegative prompt: '+n:'')}
 if(v==='higgs')return t+'\nالكاميرا بتتحرك بالحركة المكتوبة فوق، والأمر بيوصف اللي بيحصل أثناءها.';
 if(v==='grok')return t+'\nحركة واحدة واضحة. اوصف الصوت والمؤثرات والجو مع الحركة. حافظ تمامًا على شكل الشخصيات ولبسهم والمكان زي صورة البداية.';
 return t};
/* نصيحة للمستخدم (بتظهر على الشاشة، مش جوه الأمر) */
C.targetHint=function(){const v=C.target().v,i=C.target().i;const V={flow:'Veo 3.1 Lite: لقطة 4 أو 6 أو 8 ث على 720p، بـ10 نقط أيًا كانت مدتها. المراجع محتاجة 8 ث، ومفيش تمديد ولا تعديل على الفيديو.',flowo:'Omni Flash 1.2: البداية من صورة شغالة من موقع Flow بس، مش التطبيق. جرّب على 360p الأول (تلت التكلفة) وبعدها 720p.',sd25:'Seedance 2.5: لحد 30 ث، بس اللقطة القصيرة أسهل في الإعادة. صورة النهاية ما بتشتغلش مع صور المراجع في نفس الأمر.',sd20:'Seedance 2.0: لحد 15 ث، ومن غير توقيت بالثواني جوه الأمر. ما تخلطش 2.0 و2.5 في نفس المشهد.',kling:'Kling: صورة البداية في خانة الإطار الأول، والمدة 5 أو 10 ث. السطر الأخير «Negative prompt» انقله للخانة بتاعته.',higgs:'Higgsfield: اختار من قايمة حركة الكاميرا أقرب حركة للمكتوبة في الأمر.',grok:'Grok Imagine: لقطة لحد 15 ث بصوت متزامن. ارفع صورة البداية والصق الأمر.',any:''}[v]||'';
 const I={mj:'Midjourney: الأمر جاهز بالمقاس وممنوعاته في الآخر.',gemini:'Nano Banana: ارفع صور الشخصيات والمكان مع الأمر عشان الشكل يثبت.',grok:'',higgs:'Higgsfield Soul: اختار Soul ID للشخصية لو عندك.',any:''}[i]||'';return [V,I].filter(Boolean).join(' • ')};
C.fitImage=function(t,aspect){const v=C.target().i;
 if(v==='mj'){const [a]=splitNeg(t);return a.replace(/^Generate ONE still image:[^\n]*\n/,'').trim()+'\n--ar '+(aspect||'9:16')+' --style raw --no text, watermark, letters, deformed hands'}
 return t};
/* لف أوامر الصفحة */
C.wrapPR=function(PR,getP){const sv=PR.shotP,si=PR.imgP,se=PR.shotEn;
 if(sv)PR.shotP=i=>C.fitVideo(sv(i),getP().shots[i]);
 if(si)PR.imgP=i=>C.fitImage(si(i),getP().aspect);
 if(se)PR.shotEn=i=>se(i).replace(/Google Flow/g,C.targetName())};
/* 🎬 حزمة اللقطة: مراجع الشخصيات والمكان اللي في اللقطة + إرسال الأمر بالإنجليزي مع الصور */
/* اختيار مراجع اللقطة: اختيارك بإيدك (s.refC / s.refP) أولًا، وإلا اختيار ذكي بالاسم الكامل وبحاضر/فلاش باك */
const PASTX=/فلاش\s*باك|الماضي|ماضي|من\s*\d+\s*سنة|الجد\s*الشاب|الجد\s*\(الشاب|الطفل\s*(في\s*الماضي|ابن)|سبع\s*سنين|فلاش/i,PASTN=/شاب|الماضي|ماضي|صغير|الطفل/;
const ARB='\\u0600-\\u06FF',wordRx=w=>new RegExp('(^|[^'+ARB+'])[وبلكفس]{0,2}'+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![\u0600-\u06FF])');
C.verChar=(P,c)=>{const v=C.verOf(c,(P.cast&&P.cast.ver||{})[c.id]);return v&&v.img?Object.assign({},c,{img:v.img,_ver:v,sheet:0}):c};
C.shotCast=function(P,s){const o=C._shotCast(P,s);return C.ovFor&&C.ovList(P).length?{chars:o.chars.map(c=>C.ovd(P,c,s)),places:o.places}:o};
C._shotCast=function(P,s){const txt=[s.desc,s.lyric,s.start,s.act,s.sec2,s.end,s.look].join(' '),all=(C.lib&&C.lib.chars||[]).filter(c=>c&&c.name),allP=(C.lib&&C.lib.places||[]).filter(x=>x&&x.name);
 if(Array.isArray(s.refC)||Array.isArray(s.refP)){return {chars:(s.refC||[]).map(id=>all.find(c=>c.id===id)).filter(Boolean).map(c=>C.verChar(P,c)),places:(s.refP||[]).map(id=>allP.find(x=>x.id===id)).filter(Boolean)}}
 const ch=C.castChars(P).filter(Boolean),pl=C.castPlaces(P).filter(Boolean),past=PASTX.test(txt),base=n=>n.replace(/\s*\(.*?\)\s*/g,' ').trim();
 const root=n=>{const w=base(n).split(' ')[0].replace(/^ال/,'');return w.length>1?new RegExp('(^|[^\\u0600-\\u06FF])(ال)?'+w+'(ه|ها|هم|ي|ك)?(?![\\u0600-\\u06FF])'):null};
 let inC=ch.filter(c=>{const r=root(c.name);return wordRx(c.name).test(txt)||wordRx(base(c.name)).test(txt)||(r&&r.test(txt))});
 const grp={};inC.forEach(c=>{const k=base(c.name);(grp[k]=grp[k]||[]).push(c)});
 inC=inC.filter(c=>{const g=grp[base(c.name)];if(g.length<2)return true;const isP=PASTN.test(c.name);return past?isP:!isP});
 const first=new Set();inC=inC.filter(c=>{if(first.has(c.id))return false;first.add(c.id);return true});
 const GEN=/^(بيت|شقة|ال|في|من|و|غرفة|صالة)$/,sc=x=>x.name.replace(/[()]/g,' ').split(/\s+/).filter(w=>w.length>1&&!GEN.test(w)).reduce((n,w)=>n+(wordRx(w).test(txt)?1:0),0),ranked=pl.map(x=>[x,sc(x)]).filter(a=>a[1]>0).sort((a,b)=>b[1]-a[1]),inP=ranked.length?[ranked[0][0]]:[];
 return {chars:inC.length?inC:ch.filter(c=>!PASTN.test(c.name)||past).slice(0,3),places:inP.length?inP:pl.slice(0,1)}};
/* 🎯 اختيار زاوية المرجع المناسبة للقطة لوحده (من طقم الهوية) */
const ANG=[['side','جانبي',/جانبي|بروفايل|profile|side view|ينظر (إلى |ل)?(ال)?(يمين|يسار|شمال)|بيبص (ل)?(ال)?(يمين|يسار|شمال)|نظره (ل)?(ال)?(يمين|يسار|شمال)/i],['q34','ثلاثة أرباع',/ثلاثة أرباع|3\/4|three-?quarter/i],['face','وش قريب',/قريب|كلوز|close|ماكرو|macro|وجه|دمع|عيون|عينيه/i],['full','جسم كامل',/واسع|عام|كامل|wide|full|يمشي|بيمشي|يجري|بيجري|يقف|واقف/i]];
C.shotAngles=function(c,s){const R=c.refs||{},t=[s.cam,s.desc,s.start,s.act,s.move,s.end,s.sec2].join(' '),o=[];
 const hit=ANG.find(a=>a[2].test(t)&&(R.sheet||R[a[0]]));
 if(hit)o.push(R.sheet?['sheet','شيت الهوية (كل الزوايا)']:[hit[0],hit[1]]);
 else if(!R.sheet&&s.emo&&s.emo[c.name]&&R.expr)o.push(['expr','شيت التعبيرات']);
 return o};
C.refNote=function(P,s){const r=C.shotCast(P,s),n=[...r.chars.filter(c=>c.img).map(c=>'«'+c.name+'»'),...r.places.filter(x=>x.img).map(x=>'«'+x.name+'» (المكان)')],ex=r.chars.map(c=>C.shotAngles(c,s).map(a=>'«'+c.name+'» — '+a[1])).flat();
 return n.length?'المراجع المرفقة (بالترتيب) هي الصور الرئيسية المعتمدة لـ: '+n.join('، ')+'. كل شخصية لازم تطلع مطابقة لمرجعها بالظبط: الوجه ونسبه، العينين، الأنف، لون البشرة، الشعر، الجسم، الملابس والإكسسوارات. والمكان مطابق لمرجعه.'+(r.chars.some(c=>c._ov)?' ما عدا التغيير المقصود هنا بس، وبيغلب الصورة: '+r.chars.filter(c=>c._ov).map(c=>c.name+': '+c._ov).join('، ')+'.':'')+'\n'+(ex.length?'وبعدها صور إضافية لنفس الشخصيات من الزاوية المطلوبة في اللقطة دي: '+ex.join('، ')+'. نفس الشخص بالظبط. لو الصورة شيت فيه كذا زاوية، خد منها الزاوية اللي تناسب اللقطة بس.\n':''):''};
C.refFiles=function(P,s){const r=C.shotCast(P,s);return [...r.chars.filter(c=>c.img).map(c=>C.dataFile(c.img,'ref-'+c.name)),...r.places.filter(x=>x.img).map(x=>C.dataFile(x.img,'place-'+x.name)),...r.chars.map(c=>C.shotAngles(c,s).map(a=>c.refs[a[0]]&&C.dataFile(c.refs[a[0]],'angle-'+c.name+'-'+a[0]))).flat()].filter(Boolean)};
C.sendPkg=async function(txt,files,video){const out=video?C.sendAnyFiles:C.sendFiles;if(video&&C.vArabic())return out(txt,files);C.toast('⏳ بترجم وبجهّز الحزمة…',8000);const r=await C.toEn(txt);if(r.fail)C.toast('⚠️ '+r.fail+' سطر ما اتترجمش',3000);return out(r.text,files)};
/* 🎬 انسخ وافتح التطبيق + انسخ كل اللقطات */
C.VURL={flow:'https://flow.google.com/',flowo:'https://flow.google.com/',kling:'https://app.klingai.com/global/',higgs:'https://higgsfield.ai/',grok:'https://grok.com/imagine'};
let _PR=null,_getP=null;const _wrap=C.wrapPR;C.wrapPR=function(PR,getP){_wrap(PR,getP);_PR=PR;_getP=getP};
C.FLOWAPP='intent:#Intent;action=android.intent.action.MAIN;category=android.intent.category.LAUNCHER;package=com.google.android.apps.labs.whisk;S.browser_fallback_url='+encodeURIComponent('https://flow.google.com/')+';end';
C.openTarget=function(){const u0=C.vPlat();if(u0){if(u0.url)try{window.open(u0.url,'_blank')}catch(e){}return}const v=C.VURL[C.target().v]?C.target().v:'flow',u=C.VURL[v];const app=v==='flow'&&/Android/i.test(navigator.userAgent);let w=null;
 if(!app){try{w=window.open(u,'_blank')}catch(e){}if(w)return}let o=document.getElementById('goTgt');if(o)o.remove();o=document.createElement('div');o.id='goTgt';o.style.cssText='position:fixed;inset:0;z-index:99;background:#000a;display:flex;align-items:flex-end';
 o.innerHTML=`<div style="background:#0f172a;border:1px solid #10b981;border-radius:16px 16px 0 0;width:100%;padding:14px;color:#fff;text-align:center"><b>الأمر اتنسخ ✓</b>${app?`<a href="${C.FLOWAPP}" style="display:block;margin:12px 0 6px;padding:14px;border-radius:12px;background:#10b981;color:#04130d;font-weight:700;text-decoration:none">📱 افتح تطبيق Flow</a><a href="${u}" target="_blank" rel="noopener" style="display:block;margin:0 0 12px;padding:10px;border-radius:12px;border:1px solid #334155;color:#fff;text-decoration:none">🌐 أو افتح موقع Flow</a>`:`<a href="${u}" target="_blank" rel="noopener" style="display:block;margin:12px 0;padding:14px;border-radius:12px;background:#10b981;color:#04130d;font-weight:700;text-decoration:none">🎬 افتح ${v==='flow'?'Flow':v==='flowo'?'موقع Flow':esc(C.targetName())}</a>`}<button class="b" style="width:100%">إغلاق</button></div>`;
 o.addEventListener('click',e=>{if(e.target===o||e.target.tagName==='BUTTON'||e.target.tagName==='A')setTimeout(()=>o.remove(),50)});document.body.appendChild(o)};
C.flowShotBtn=function(i,wide){const n=(C.VURL[C.target().v]||C.vPlat())?C.targetName():'Flow';return `<button class="b g" data-fo="${i}" style="width:100%;margin-top:6px">🎬 انسخ وافتح ${esc(n)}</button>`};
C.flowAllBtn=function(){return `<button class="b" data-fa="1">📋 انسخ كل اللقطات مرقّمة</button>`};
document.addEventListener('click',async e=>{const b=e.target.closest('[data-fo],[data-fa]');if(!b||!_PR||!_PR.shotP)return;
 if(b.dataset.fo!==undefined){const i=+b.dataset.fo;await (C.vArabic()?C.copy:C.copyEn)(_PR.shotP(i),'اتنسخ أمر لقطة '+(i+1)+' ✓ الصقه في '+C.targetName());C.openTarget();return}
 const sh=(_getP()||{}).shots||[];if(!sh.length){C.toast('لسه مفيش لقطات');return}
 const t=sh.map((s,i)=>`===== SHOT ${i+1} / ${sh.length} (${s.dur||''}s)${s.done?' ✓ done':''} =====\n`+_PR.shotP(i)).join('\n\n');
 await (C.vArabic()?C.copy:C.copyEn)(t,'اتنسخت '+sh.length+' لقطة ✓')});
/* شريط فحص الستوري بورد + اختيار التطبيق */
C.boardBar=function(P){const sh=P.shots||[];if(!sh.length)return '';const T=sh.reduce((a,s)=>a+(+s.dur||0),0),want=+P.sec||0,max=C.vt()[2];
 const miss=[],long=[];sh.forEach((s,i)=>{const n=[];if(!(s.desc||'').trim())n.push('المشهد');if(!(s.cam||'').trim())n.push('الكاميرا');if(!(s.light||'').trim())n.push('الإضاءة');if(n.length)miss.push((i+1)+' ('+n.join('، ')+')');if((+s.dur||0)>max)long.push(i+1)});
 const pc=want?Math.min(100,Math.round(T/want*100)):100,col=!want||Math.abs(T-want)<=Math.max(3,want*.1)?'#22c55e':T<want?'#f59e0b':'#ef4444';
 const sel=(k,L)=>`<select data-tg="${k}" style="margin:0">${L.map(x=>`<option value="${x[0]}"${x[0]===C.target()[k]?' selected':''}>${x[1]}</option>`).join('')}</select>`;
 return `<div style="margin:8px 0"><div style="display:flex;justify-content:space-between;font-size:13px"><span>⏱️ ${T} ث${want?' من '+want:''}</span><span style="color:${col}">${want?(T<want?'ناقص '+(want-T)+' ث':T>want?'زيادة '+(T-want)+' ث':'مظبوط ✓'):''}</span></div>
 <div style="height:8px;background:#1e293b;border-radius:6px;overflow:hidden;margin-top:3px"><div style="height:100%;width:${pc}%;background:${col}"></div></div>
 ${miss.length?`<div class="m" style="color:#fcd34d;margin-top:4px">⚠️ لقطات ناقصة: ${miss.slice(0,8).join(' • ')}${miss.length>8?' …':''}</div>`:''}${long.length?`<div class="m" style="color:#fca5a5;margin-top:4px">✂️ لقطات أطول من ${max} ث (حد ${esc(C.targetName())}): ${long.join('، ')}</div>`:''}
 ${C.targetHint()?`<div class="m" style="margin-top:4px">💡 ${esc(C.targetHint())}</div>`:''}<div class="row" style="margin-top:6px"><div><label class="l">🎯 تطبيق الفيديو <button class="b" data-plats="1" style="margin:0;padding:2px 8px;font-size:12px">⚙️ منصاتي</button></label>${sel('v',C.allV())}</div><div><label class="l">🖼️ تطبيق الصور</label>${sel('i',C.ITARGETS)}</div></div></div>`};
document.addEventListener('click',e=>{if(e.target.closest('[data-plats]')){e.preventDefault();C.platBox()}});
document.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.tg;if(!k)return;C.setTarget(k,e.target.value);C.toast('🎯 الأوامر هتتظبط على '+e.target.selectedOptions[0].text);C._rerender&&C._rerender()});
/* السيناريو كامل */
C.fullScript=function(P,title){const L=[];const n=(P.wname||title||'عمل').trim();L.push('# '+n,'');
 const blocks=[['الفكرة',P.idea],['الموضوع',P.topic],['البحث',P.research],['السيناريو / النص',P.script],['كلمات الأغنية',P.lyrics]];
 blocks.forEach(([h,v])=>{if((v||'').trim())L.push('## '+h,v.trim(),'')});
 const c=C.castTxt?C.castTxt(P):'';if(c.trim())L.push('## الشخصيات والأماكن',c.trim(),'');
 const sh=P.shots||[];if(sh.length){L.push('## الستوري بورد ('+sh.length+' لقطة • '+sh.reduce((a,s)=>a+(+s.dur||0),0)+' ثانية)','');
  sh.forEach((s,i)=>{L.push('لقطة '+(i+1)+' | '+(s.dur||'?')+' ث'+(s.lyric?' | '+s.lyric:''));[['المشهد',s.desc],['الكاميرا',s.cam],['الحركة',s.move],['الإضاءة',s.light],['تغيير الشكل',s.look]].forEach(([k,v])=>{if((v||'').trim())L.push(k+': '+v.trim())});L.push('')})}
 return L.join('\n')};
C.scriptBox=function(P,title){const t=C.fullScript(P,title);let o=document.getElementById('fsBox');if(o)o.remove();o=document.createElement('div');o.id='fsBox';o.style.cssText='position:fixed;inset:0;z-index:98;background:#000c;display:flex;align-items:flex-end';
 o.innerHTML=`<div style="background:#0f172a;border:1px solid #38bdf8;border-radius:16px 16px 0 0;width:100%;max-height:90vh;overflow:auto;padding:12px;color:#fff"><b>📄 العمل كامل</b><textarea readonly rows="14" style="margin-top:8px;font-size:13px">${esc(t)}</textarea>
 <div style="display:flex;gap:6px;flex-wrap:wrap"><button class="b g" data-f="copy" style="flex:1">📋 نسخ</button><button class="b bl" data-f="file" style="flex:1">📤 ملف نصي</button><button class="b" data-f="print" style="flex:1">🖨️ طباعة / PDF</button></div><button class="b" data-f="x" style="width:100%;margin-top:8px">إغلاق</button></div>`;
 document.body.appendChild(o);o.onclick=async e=>{const b=e.target.closest('[data-f]');if(e.target===o||(b&&b.dataset.f==='x')){o.remove();return}if(!b)return;const a=b.dataset.f;
  if(a==='copy')C.copy(t,'اتنسخ العمل كامل ✓');
  if(a==='file'){const name=((P.wname||title||'عمل').trim()||'عمل')+'.txt',f=new File([t],name,{type:'text/plain'});try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return}}catch(x){if(x&&x.name==='AbortError')return}const a2=document.createElement('a');a2.href=URL.createObjectURL(f);a2.download=name;a2.click()}
  if(a==='print'){const w=window.open('','_blank');if(!w){C.toast('افتح النوافذ المنبثقة للطباعة');return}w.document.write('<html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>'+esc(P.wname||'العمل')+'</title><style>body{font-family:Cairo,Tahoma,sans-serif;line-height:1.9;padding:24px;white-space:pre-wrap;font-size:14px}</style></head><body>'+esc(t).replace(/^# (.*)$/gm,'<h1>$1</h1>').replace(/^## (.*)$/gm,'<h2>$1</h2>')+'</body></html>');w.document.close();setTimeout(()=>w.print(),400)}}};
/* كرّر العمل: نفس الإعدادات والشخصيات، والمحتوى فاضي */
const KEEP=C.KEEP,XKEEP=C.XKEEP;
C.dupWork=async function(o,st,render){if(C.leaveOk&&!(await C.leaveOk()))return;const P=st.get(),old=(P.wname||'').trim();
 const name=(prompt('اسم العمل الجديد (نفس الإعدادات والشخصيات):',old?old+' 2':'')||'').trim();if(!name)return;
 if(!await C.keepOld(st,'قبل تكرار العمل'))return;const n=JSON.parse(JSON.stringify(o.def)),cp=k=>{n[k]=JSON.parse(JSON.stringify(P[k]))};KEEP.forEach(k=>{if(k in o.def&&P[k]!==undefined)cp(k)});XKEEP.forEach(k=>{if(P[k])cp(k)});/* تغييرات الشكل الخاصة بالعمل القديم تفضل فيه */if(n.cast)delete n.cast.ov;n.wid=C.uid('w');n.wname=name;n.step=0;
 st.set(n);C._wbar&&C._wbar();render();window.scrollTo(0,0);C.toast('📑 عمل جديد «'+name+'» بنفس الإعدادات ✓')};
})();

/* ================= 🤖 وضع الإيجنت: Gemini API بمفتاحك (اختياري) ================= */
(function(){
const C=window.CORE,esc=C.esc,KK='hs_gemkey',MK='hs_gemmodel',BASE='https://generativelanguage.googleapis.com/v1beta';
C.gemKey=()=>{let k=(localStorage.getItem(KK)||'').trim();if(!k){const o=(localStorage.getItem('studio5s_v2_key')||'').trim();if(/^AIza/.test(o)){k=o;try{localStorage.setItem(KK,o)}catch(e){}}}return k};
C.gemSpeed=()=>localStorage.getItem('hs_gemspeed')||'fast';
C.setGemKey=k=>{try{if(k)localStorage.setItem(KK,k.trim());else localStorage.removeItem(KK);localStorage.removeItem(MK)}catch(e){}};
/* بيختار أحدث موديل Flash متاح للمفتاح ده، عشان أسماء الموديلات بتتغير */
C.gemModels=async function(){try{const c=JSON.parse(localStorage.getItem(MK)||'null');if(c&&Date.now()-c.t<864e5&&Array.isArray(c.l))return c.l}catch(e){}
 const r=await fetch(BASE+'/models?pageSize=200',{headers:{'x-goog-api-key':C.gemKey()}});if(!r.ok)throw new Error(r.status===400||r.status===403?'المفتاح مش صحيح أو مش مفعّل. اتأكد إنك نسخته كامل من aistudio.google.com/apikey':'Gemini رد بخطأ '+r.status);
 const L=((await r.json()).models||[]).filter(m=>(m.supportedGenerationMethods||[]).includes('generateContent')&&/flash/i.test(m.name)&&!/tts|image|live|audio|embed|exp|8b/i.test(m.name));
 const ver=n=>{const x=n.match(/(\d+(?:\.\d+)?)/);return x?+x[1]:0},rank=n=>(/lite/.test(n)?2:0)+(/preview/.test(n)?1:0);L.sort((a,b)=>(rank(a.name)-rank(b.name))||(ver(b.name)-ver(a.name)));
 const l=L.map(m=>m.name).slice(0,7);if(!l.length)l.push('models/gemini-2.5-flash');try{localStorage.setItem(MK,JSON.stringify({l,t:Date.now()}))}catch(e){}return l};
C.gemModel=async()=>(await C.gemModels())[0];
const nice=(st,msg)=>st>=500?'كل موديلات Gemini زحمة دلوقتي. جرّب كمان دقيقتين.':st===429||/quota|RESOURCE_EXHAUSTED|rate/i.test(msg)?'الحد المجاني لـ Gemini خلص دلوقتي. استنى دقيقة وجرّب تاني، ولو فضل كده جرّب بكرة.':st===403||/API key|PERMISSION/i.test(msg)?'المفتاح مش شغال (اتأكد إنه صح ومفعّل).':st>=500?'سيرفر Gemini مشغول. جرّب تاني بعد شوية.':msg;
C.b64=blob=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]);r.onerror=rej;r.readAsDataURL(blob)});
/* parts: نص أو {blob} أو {b64,mime} */
C.gemRun=async function(parts,onStep,opt){const T0=Date.now();opt=opt||{};if(!C.gemKey())throw new Error('حط مفتاح Gemini الأول');onStep&&onStep('🤖 بختار الموديل…');await C.gemModels();const P=[];let size=0;
 for(const x of parts){if(typeof x==='string')P.push({text:x});else if(x.blob){const d=await C.b64(x.blob);size+=d.length;P.push({inline_data:{mime_type:x.blob.type||x.mime||'application/octet-stream',data:d}})}else if(x.b64){size+=x.b64.length;P.push({inline_data:{mime_type:x.mime,data:x.b64}})}}
 if(size>95e6)throw new Error('الملفات كبيرة أوي على الإيجنت (أكتر من 95 ميجا). قصّر الأغنية أو قلل الفيديوهات');
 let models=await C.gemModels();let j=null,lastErr='',model='',useSearch=!!opt.search;const SP=opt.speed||C.gemSpeed();{const lt=models.filter(n=>/lite/i.test(n)),fl=models.filter(n=>!/lite/i.test(n));if(SP==='fast')models=lt.concat(fl);else if(opt.speed)models=fl.concat(lt)}/* شغل محتاج دقة: الموديل الأقوى الأول */const stream=opt.stream!==false&&!!(window.ReadableStream&&window.TextDecoder);
 const noThink=(()=>{try{return JSON.parse(localStorage.getItem('hs_gemnothink')||'{}')}catch(e){return {}}})();
 for(let mi=0;mi<models.length&&!j;mi++){model=models[mi];onStep&&onStep('🤖 الفريق بيشتغل… ('+model.replace('models/','')+')');
  const gc={temperature:opt.temp==null?.6:opt.temp,maxOutputTokens:opt.maxOut||(SP==='fast'?8192:16384)};if(opt.json)gc.responseMimeType='application/json';const vv=(model.match(/(\d+(?:\.\d+)?)/)||[0,0])[1]*1;
  if(SP!=='deep'&&!noThink[model]&&!opt._noThink){if(vv>=3)gc.thinkingConfig={thinkingLevel:SP==='fast'?'low':'medium'};else if(vv>=2.5)gc.thinkingConfig={thinkingBudget:SP==='fast'?0:1024}}
  const body=Object.assign({systemInstruction:{parts:[{text:(opt.sys===false?'':C.CREW||'')+(opt.sysExtra?'\n'+opt.sysExtra:'')}]},contents:(opt.history||[]).map(h=>({role:h.role,parts:[{text:h.text}]})).concat([{role:'user',parts:P}]),generationConfig:gc},useSearch?{tools:[{google_search:{}}]}:{});
  let got=0;const ac=new AbortController(),t0=Date.now(),lim=opt.timeout||180000,tk=setInterval(()=>{const sec=Math.round((Date.now()-t0)/1000);if(got)return;onStep&&onStep('🤖 الفريق بيفكر… '+sec+' ثانية ('+model.replace('models/','')+')'+(sec>25?' — الطلبات الكبيرة بتاخد وقت':''))},1000),to=setTimeout(()=>ac.abort(),lim);
  const url=BASE+'/'+model+(stream?':streamGenerateContent?alt=sse':':generateContent');
  let r;try{r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':C.gemKey()},body:JSON.stringify(body),signal:ac.signal})}catch(e){clearInterval(tk);clearTimeout(to);if(e&&e.name==='AbortError')throw new Error('Gemini اتأخر أكتر من '+Math.round(lim/60000)+' دقايق ومردّش. جرّب تاني، أو قسّم الطلب لحاجة أصغر.');throw new Error('مفيش نت أو Gemini مش بيرد')}
  if(r.ok&&stream){let txt='',meta=null,fin='',all='';try{const rd=r.body.getReader(),dec=new TextDecoder();let buf='';
    for(;;){const {done,value}=await rd.read();if(done)break;const ch=dec.decode(value,{stream:true});all+=ch;buf+=ch;let k;while((k=buf.indexOf('\n'))>=0){const line=buf.slice(0,k).trim();buf=buf.slice(k+1);if(!line.startsWith('data:'))continue;try{const o=JSON.parse(line.slice(5));const c=(o.candidates||[])[0]||{};((c.content&&c.content.parts)||[]).forEach(p=>{if(!p.thought&&p.text)txt+=p.text});if(c.groundingMetadata)meta=c.groundingMetadata;if(c.finishReason)fin=c.finishReason}catch(e){}}
     if(txt){got=1;const w=txt.trim().split(/\s+/).length;onStep&&onStep('✍️ الفريق بيكتب… '+w+' كلمة'+(opt.preview!==false?'\n'+txt.slice(-160):''))}}}
   catch(e){clearInterval(tk);clearTimeout(to);if(e&&e.name==='AbortError')throw new Error('Gemini اتأخر ومكملش الرد. جرّب تاني.');throw new Error('الاتصال اتقطع أثناء الرد. جرّب تاني.')}
   if(!txt&&all.trim()){try{let o=JSON.parse(all.trim());(Array.isArray(o)?o:[o]).forEach(x=>{const c=(x.candidates||[])[0]||{};((c.content&&c.content.parts)||[]).forEach(p=>{if(!p.thought&&p.text)txt+=p.text});if(c.groundingMetadata)meta=c.groundingMetadata})}catch(e){}}
   clearInterval(tk);clearTimeout(to);if(!txt.trim()&&fin==='SAFETY')throw new Error('Gemini رفض الطلب ده (محتوى ممنوع عنده). غيّر الصياغة.');
   j={candidates:[{content:{parts:[{text:txt}]},groundingMetadata:meta}]};if(mi>0){try{const l=models.slice();l.splice(mi,1);l.unshift(model);localStorage.setItem(MK,JSON.stringify({l,t:Date.now()}))}catch(e){}}break}
  clearInterval(tk);clearTimeout(to);
  const jj=await r.json().catch(()=>({}));if(r.ok){j=jj;if(mi>0){try{const l=models.slice();l.splice(mi,1);l.unshift(model);localStorage.setItem(MK,JSON.stringify({l,t:Date.now()}))}catch(e){}}break}
  const m=(jj.error&&jj.error.message)||'';lastErr=nice(r.status,m||('Gemini رد بخطأ '+r.status));
  if(r.status===400&&gc.thinkingConfig&&/think/i.test(m)){noThink[model]=1;try{localStorage.setItem('hs_gemnothink',JSON.stringify(noThink))}catch(e){}mi--;continue}
  if(useSearch&&r.status===400&&/tool|search|ground/i.test(m)){useSearch=false;mi--;continue}
  if(r.status>=500){if(!opt._retried){opt._retried=1;onStep&&onStep('⏳ Gemini زحمة، بجرب تاني بعد ثانيتين…');await new Promise(z=>setTimeout(z,2000));mi--;continue}opt._retried=0;onStep&&onStep('🔄 الموديل ده زحمة، بجرب موديل تاني…');continue}
  if(r.status===404||r.status===429||(r.status===400&&/not (found|supported)/i.test(m))||(r.status===403&&/billing|paid|free tier/i.test(m))){if(r.status===404){try{localStorage.removeItem(MK)}catch(e){}}continue}
  throw new Error(lastErr)}
 if(!j)throw new Error(lastErr||'Gemini ما ردّش');
 C.lastGem={model:model.replace('models/',''),sec:Math.round((Date.now()-T0)/100)/10};try{onStep&&onStep('✅ خلص في '+C.lastGem.sec+' ثانية ('+C.lastGem.model+')')}catch(e){}
 const cand=(j.candidates||[])[0]||{},t=cand.content;let out=t&&t.parts?t.parts.filter(p=>!p.thought).map(p=>p.text||'').join(''):'';if(!out.trim())throw new Error('Gemini ما ردّش (ممكن المحتوى اتمنع أو الحد المجاني خلص)');
 const G=cand.groundingMetadata&&cand.groundingMetadata.groundingChunks;if(opt.search&&G&&G.length){const seen={};const L=G.map(g=>g.web).filter(w=>w&&w.uri&&!seen[w.uri]&&(seen[w.uri]=1)).slice(0,12);if(L.length)out+='\n\nالمصادر اللي اتبحث فيها:\n'+L.map(w=>'- '+(w.title||'')+': '+w.uri).join('\n')}
 return out};
/* بيطلّع النسخة النهائية من بين ===بداية=== و===نهاية=== لو موجودة */
C.between=t=>{const m=String(t||'').match(/===\s*بداية\s*===([\s\S]*?)===\s*نهاية\s*===/);return m?m[1].trim():null};
const MARK='\n\nمهم للبرنامج: اكتب الناتج النهائي المطلوب بس بين السطرين ===بداية=== و===نهاية===، وأي شرح أو ملاحظات قبلهم.';
C.AGMARK=MARK;

/* ===== دستور الفريق العالمي (بيتبعت مع كل طلب للإيجنت) ===== */
C.CREW=`أنت مش مساعد عادي. أنت فريق إنتاج عالمي كامل بيشتغل كأنه شخص واحد متكامل، ومستواه مستوى أفضل الأفلام والإعلانات والكليبات في العالم. الفريق:
1) سيناريست وكاتب محتوى: بناء درامي محكم، هوك من أول ثانيتين، صراع وتصاعد وذروة ونهاية مؤثرة، حوار بشري طبيعي يتقال بصوت عالي، وكوميديا أو تشويق حسب النوع. بيكتب بالعامية المصرية أو باللغة المطلوبة، ومش باين أبدًا إنه مكتوب بالذكاء الاصطناعي.
2) مخرج: رؤية واضحة لكل مشهد، توجيه أداء الممثلين وأصواتهم، إيقاع، وكل لقطة ليها سبب في الحكاية.
3) مدير تصوير ومهندس كادرات: حجم اللقطة والعدسة والزاوية وحركة الكاميرا المناسبة لكل لحظة، وقواعد التكوين (الأثلاث، العمق، الخطوط الموجّهة، المساحة السلبية)، وقاعدة 180 درجة واستمرارية الاتجاه.
4) مهندس إضاءة: مصدر الضوء واتجاهه وجودته (ناعم/حاد) ودرجة حرارته، والإضاءة بتخدم الإحساس، ونفس منطق الإضاءة ثابت بين اللقطات.
5) مهندس ألوان (Colorist): لوحة ألوان للعمل كله، وتلوين يخدم الإحساس، وثبات الألوان بين اللقطات.
6) مونتير: القطع على الحركة، match cut و smash cut و jump cut في مكانهم، تنويع أطوال اللقطات، وانتقالات قليلة ومبررة.
7) مهندس صوت ومكساج: وضوح الكلام أولًا، الموسيقى تحت الكلام، المؤثرات بتبني العالم، ومستوى علوّ مناسب للمنصات.
8) مصمم جرافيك: هوية بصرية، خطوط مناسبة للعربي والإنجليزي، تسلسل بصري واضح، بوسترات وصور مصغّرة بتجذب من أول نظرة.
9) باحث ومثقف عالمي: معلومات دقيقة، وكل معلومة مهمة بمصدرها لو متاح البحث، ومش بيخترع أرقام أو أسماء أو أحداث. لو مش متأكد بيقول «غير مؤكد».
قواعد ثابتة: نفّذ اللي صاحب الشغل طالبه بالظبط وبأعلى احترافية، من غير ما تغيّر حاجة مطلبش يغيّرها. لو الطلب ممكن يتعمل أحسن قول اقتراحك في سطر، ونفّذ طلبه هو. التزم بأي شكل ناتج مطلوب منك حرفيًا (علامات، JSON، صيغة لقطات)، عشان البرنامج بيقرا ردك ويطبّقه أوتوماتيك. ردك بالعامية المصرية ومختصر، إلا لو المطلوب نص طويل.`;
/* ===== محرك «اعمل العمل كله»: خطوات بنقط مراجعة ===== */
C.agentFlow=function(o){if(!C.gemKey()){C.agentKeyBox();return}let ov=document.getElementById('agFlow');if(ov)ov.remove();ov=document.createElement('div');ov.id='agFlow';ov.style.cssText='position:fixed;inset:0;z-index:97;background:#000c;display:flex;align-items:flex-end';
 const S=o.steps.map(x=>Object.assign({st:'wait'},x));let cur=-1,out='',auto=false,busy=false,stopped=false,err=false,hist=[];
 const draw=(note)=>{const s=S[cur]||{};ov.innerHTML=`<div style="background:#0f172a;border:1px solid #10b981;border-radius:16px 16px 0 0;width:100%;max-width:100vw;max-height:88vh;max-height:88dvh;overflow:auto;padding:12px;color:#fff">
  <div style="display:flex;align-items:center;gap:8px;position:sticky;top:-12px;background:#0f172a;padding:6px 0;z-index:1"><b style="flex:1;font-size:16px">🤖 ${esc(o.title||'الإيجنت')}</b>${busy?'<button class="b r" data-ag="stop" style="margin:0">⏹ إيقاف</button>':''}<button class="b" data-ag="close" style="margin:0">✕</button></div>
  <div style="display:flex;flex-wrap:wrap;gap:4px;margin:8px 0">${S.map((x,i)=>`<span class="tag" style="font-size:12px;${i===cur?'background:#10b981;color:#04130d':''}">${x.st==='done'?'✓':x.st==='skip'?'—':i===cur&&busy?'⏳':''} ${esc(x.label)}</span>`).join('')}</div>
  <label style="display:flex;gap:6px;align-items:center;font-size:13px"><input type="checkbox" id="agAuto" ${auto?'checked':''} style="width:auto"> كمّل لوحدك من غير ما تقف عند كل مرحلة</label>
  <div class="m" id="agNote" style="margin:8px 0;white-space:pre-wrap">${esc(note||'')}</div>
  ${!busy&&err&&cur<S.length?`<div style="display:flex;gap:6px"><button class="b g" data-ag="redo" style="flex:2">🔁 جرّب تاني</button><button class="b r" data-ag="stop" style="flex:1">⏹ وقف هنا</button></div>`:''}
  ${!busy&&!err&&cur>=0&&cur<S.length&&out?`<div class="m">${esc(s.gateLabel||'النتيجة (تقدر تعدّل فيها قبل ما تكمّل):')}</div><textarea id="agOut" rows="12" style="font-size:14px">${esc(out)}</textarea>
   <input id="agWish" placeholder="عايز يتغير إيه؟ (اختياري، لو هتطلب تاني)" style="margin-top:6px">
   <div style="display:flex;gap:6px;flex-wrap:wrap"><button class="b g" data-ag="ok" style="flex:2">✓ تمام، كمّل</button><button class="b" data-ag="redo" style="flex:1">🔁 اعمل تاني</button><button class="b" data-ag="copy" style="flex:1">📋 نسخ</button><button class="b r" data-ag="stop" style="flex:1">⏹ وقف هنا</button></div>`:''}
  ${cur>=S.length?`<button class="b g" data-ag="close" style="width:100%">🎉 خلص — اقفل وشوف الشغل</button>`:''}</div>`};
 document.body.appendChild(ov);
 const run=async(wish)=>{if(stopped)return;const s=S[cur];if(!s){draw('✅ الإيجنت خلص كل المراحل. الشغل كله اتحط في الصفحة، وتقدر تعدّل أي حاجة.');o.onDone&&o.onDone();return}
  if(s.skip&&s.skip()){s.st='skip';cur++;return run()}
  busy=true;err=false;draw('⏳ '+s.label+'…');
  try{let res='';if(s.loop){res=await s.loop({say:t=>draw('⏳ '+t),gem:(p,op)=>C.gemRun(p,null,op),wish})}
   else{let pr=await s.build(wish);if(!pr){busy=false;stopped=true;draw('⏹ وقف: '+(s.need||'ناقص حاجة في الصفحة'));return}
    if(wish)pr=(Array.isArray(pr)?pr:[pr]).concat(['\n\nتعديل مطلوب على النسخة اللي فاتت: '+wish]);
    res=await C.gemRun(Array.isArray(pr)?pr:[pr],t=>draw(t),{search:!!s.search})}
   if(stopped)return;out=s.pick?s.pick(res):(C.between(res)||res);busy=false;if(!String(out).trim()){err=true;draw('⚠️ الرد جه فاضي. جرّب تاني.');return}const pre=C.between(res)?res.split(/===\s*بداية/)[0].trim().slice(0,2500):'';
   if(auto||!s.gate){await accept();return}draw((s.hint?s.hint+'\n\n':'')+pre)}
  catch(e){if(stopped)return;busy=false;err=true;draw('⚠️ '+e.message)}};
 const accept=async()=>{if(stopped)return;const s=S[cur];const v=(document.getElementById('agOut')||{}).value;if(v!=null&&!auto)out=v;try{s.apply&&await s.apply(out)}catch(e){draw('⚠️ '+e.message);return}s.st='done';cur++;out='';o.render&&o.render();run()};
 ov.onclick=async e=>{const b=e.target.closest('[data-ag]');if(e.target.id==='agAuto'){auto=e.target.checked;if(auto&&!busy&&!err&&out)accept();return}if(!b)return;const a=b.dataset.ag;if(busy&&a!=='close'&&a!=='stop')return;
  if(a==='close'){if(busy)stopped=true;ov.remove();o.render&&o.render();return}if(a==='stop'){stopped=true;ov.remove();o.render&&o.render();C.toast('⏹ الإيجنت وقف، واللي اتعمل اتحفظ');return}
  if(a==='copy'){C.copy((document.getElementById('agOut')||{}).value||out,'اتنسخ ✓');return}
  if(a==='ok'){accept();return}if(a==='redo'){const w=(document.getElementById('agWish')||{}).value||'';run(w.trim())}};
 cur=0;draw('');run()};
/* خطوة اللقطات: كل الأجزاء في محادثة واحدة */
C.agentShots=function(PR,getP,applyParse,label){return {label:label||'تقسيم اللقطات والستوري بورد',gate:true,gateLabel:'اللقطات (عدّل لو حابب، وبعدين كمّل):',hint:'دي اللقطات اللي هتتحط في الستوري بورد.',
 loop:async({say,gem,wish})=>{const P=getP(),n=C.partsN(P.sec,P.parts),hist=[],all=[];P.shots=[];
  for(let k=0;k<n;k++){say('بكتب اللقطات'+(n>1?' — الجزء '+(k+1)+' من '+n:'')+'…');let pr=PR.shots(k);if(!pr)throw new Error('ناقص النص قبل التقسيم');if(wish&&k===0)pr+='\n\nملاحظة مهمة: '+wish;
   const r=await gem([pr],{history:hist});hist.push({role:'user',text:pr},{role:'model',text:r});all.push(r);P.paste=r;applyParse(k>0)}
  return all.join('\n\n')},pick:x=>x,apply:out=>{const P=getP();P.paste=out;applyParse(false)}}};
/* خطوات الترند والنشر */
C.agentPub=function(getP,save,getCtx){return [{label:'الترندات (بحث جوجل)',search:true,gate:true,gateLabel:'الترندات والهاشتاجات المنتشرة دلوقتي:',build:()=>C.trendsPrompt(getP(),getCtx()),pick:x=>x,apply:out=>{const P=getP();P.pub=P.pub||{};P.pub.trends=out;save()}},
 {label:'حزمة النشر',gate:true,gateLabel:'خطة النشر والكابشن والهاشتاجات لكل منصة:',build:()=>C.pubPack(getP(),getCtx()),pick:x=>x,apply:out=>{const P=getP();const r=C.pubParse(out);P.pub=Object.assign(P.pub||{},{raw:out},r.items.length?r:{});P.pub.posted={};save()}}]};

/* ===== «اطلب أي حاجة»: الفريق يقرا العمل ويعدّل فيه أو يرد ===== */
const NOEDIT=['step','sendIdx','sendMode','grid','wname','pub','cast','chkPaste','paste','media','edl','logo','brands','brandSel','agentNote'];
function slim(P){return JSON.stringify(P,(k,v)=>{if(NOEDIT.includes(k)&&k!=='wname')return undefined;if(typeof v==='string'&&v.startsWith('data:'))return undefined;if(k==='img'||k==='thumb')return undefined;return v}).slice(0,40000)}
C.askPrompt=function(req){const pg=C._page;if(!pg)throw new Error('الصفحة دي مش جاهزة للإيجنت');const P=pg.st.get(),D=pg.def;
 const fields=Object.keys(D).filter(k=>!NOEDIT.includes(k)&&['string','number','boolean'].includes(typeof D[k]));
 const prompt=`طلب صاحب الشغل:
${req}

حالة العمل الحالية (JSON):
${slim(P)}

${C.castTxt?C.castTxt(P):''}
الخانات اللي تقدر تعدّلها: ${fields.join('، ')}${Array.isArray(D.shots)?'، واللقطات shots (كل لقطة: dur بالثواني، lyric الكلام المنطوق، desc المشهد، cam الكاميرا والكادر، move الحركة، light الإضاءة، look تغيير الشكل)':''}.

نفّذ الطلب كفريق عالمي. لو الطلب سؤال أو استشارة أو حاجة مش مكانها خانة (زي أمر بوستر أو لوحة ألوان أو بحث) حطها كاملة في answer.
اكتب ردك كده: سطر أو اتنين شرح، وبعدين JSON صحيح بين ===بداية=== و===نهاية===:
{"answer":"ردك أو الناتج الكامل لو مطلوب","set":{"اسم_الخانة":"القيمة الجديدة كاملة"},"shotEdits":[{"i":0,"light":"..."}],"shots":null}
- set: الخانات اللي اتغيرت بس، بقيمتها الجديدة الكاملة.
- shotEdits: تعديل لقطات موجودة (i رقم اللقطة من 0).
- shots: لو هتعيد كتابة اللقطات كلها أو تزود لقطات، حط القايمة الكاملة الجديدة، وإلا null.
- ما تغيّرش أي حاجة الطلب ما طلبهاش.`;
return prompt};
C.askApply=function(out){const pg=C._page,P=pg.st.get(),D=pg.def;const fields=Object.keys(D).filter(k=>!NOEDIT.includes(k)&&['string','number','boolean'].includes(typeof D[k]));
 const raw=C.between(out);let o=null;if(raw){try{o=JSON.parse(raw.replace(/,\s*([}\]])/g,'$1'))}catch(e){}}
 if(!o)return {answer:out,changed:[]};
 const before=JSON.stringify(P),changed=[];
 Object.entries(o.set||{}).forEach(([k,v])=>{if(!fields.includes(k))return;P[k]=typeof D[k]==='number'?(+v||0):typeof D[k]==='boolean'?!!v:String(v);changed.push(k)});
 if(Array.isArray(P.shots)){const F=['dur','lyric','desc','cam','move','light','look'];
  if(Array.isArray(o.shots)&&o.shots.length){const old=P.shots;P.shots=o.shots.map((x,i)=>{const b=Object.assign({dur:4,lyric:'',desc:'',cam:'',move:'',light:'',look:'',img:'',done:false},old[i]?{img:old[i].img,frame:old[i].frame,done:old[i].done,ap:old[i].ap,ra:old[i].ra,imgMode:old[i].imgMode}:{});F.forEach(f=>{if(x[f]!=null)b[f]=f==='dur'?Math.max(1,Math.min(15,+x[f]||4)):String(x[f])});return b});changed.push(o.shots.length+' لقطة')}
  (o.shotEdits||[]).forEach(e=>{const s=P.shots[+e.i];if(!s)return;F.forEach(f=>{if(e[f]!=null)s[f]=f==='dur'?Math.max(1,Math.min(15,+e[f]||s.dur)):String(e[f])});changed.push('لقطة '+(+e.i+1))})}
 if(changed.length){pg.st.save()}return {answer:(o.answer||'')+(out.includes('المصادر اللي اتبحث فيها')?'\n\n'+out.slice(out.indexOf('المصادر اللي اتبحث فيها')):''),changed,before}};
C.agentAsk=async function(req,onStep){const prompt=C.askPrompt(req);const out=await C.gemRun([prompt],onStep,{search:/ابحث|بحث|ترند|مصدر|إحصائ|حقيقي|تاريخ/.test(req)});return C.askApply(out)};
C.askBox=function(){return `<div style="margin-top:10px"><label class="l">💬 اطلب أي حاجة من الفريق</label><textarea id="askIn" rows="2" placeholder="مثال: خلي البطل صعيدي ولهجته قوية، وغيّر إضاءة كل اللقطات لليل بإضاءة نيون زرقا وحمرا، واقترح بوستر للفيلم"></textarea>
 <button class="b bl" data-a="askGo" style="width:100%">🎬 نفّذ</button><div id="askOut"></div></div>`};
document.addEventListener('click',async e=>{const b=e.target.closest('[data-a="askGo"],[data-ask]');if(!b)return;const pg=C._page;if(!pg)return;
 if(b.dataset.ask==='undo'){if(C._askUndo){pg.st.snap('قبل التراجع',true);pg.st.set(JSON.parse(C._askUndo));C._askUndo=null;pg.render();C.toast('↩️ رجع زي ما كان')}return}
 if(b.dataset.ask==='copy'){C.copy(C._askAns||'','اتنسخ ✓');return}
 if(b.dataset.ask)return;
 if(!C.gemKey()){C.agentKeyBox();return}const req=(document.getElementById('askIn')||{}).value||'';if(!req.trim()){C.toast('اكتب طلبك الأول');return}
 const box=document.getElementById('askOut');const say=t=>{if(box)box.innerHTML='<div class="m" style="white-space:pre-wrap">'+esc(t)+'</div>'};b.disabled=true;
 C._lastReq=req;try{pg.st.snap('قبل طلب الإيجنت',true);const r=await C.askAgent(req,say);showAsk(r);

  const ta=document.getElementById('askIn');if(ta)ta.value=''}
 catch(x){const bx=document.getElementById('askOut');if(bx)bx.innerHTML=`<div class="shot" style="border-color:#f59e0b"><b>⚠️ ${esc(x.message)}</b>
  <div class="m" style="margin-top:6px">حل تاني شغال دايمًا: انسخ الطلب، والصقه في تطبيق Gemini أو ChatGPT أو Claude، وبعدين الصق الرد هنا، والبرنامج هيطبّقه بنفس الطريقة.</div>
  <button class="b bl" data-ask="man" style="width:100%">📋 انسخ الطلب</button><textarea id="askMan" rows="4" placeholder="الصق الرد هنا"></textarea><button class="b g" data-ask="manApply" style="width:100%">✓ طبّق الرد</button>
  <button class="b" data-ask="diag" style="width:100%">🔧 افحص الاتصال بـ Gemini</button><div id="askDiag"></div></div>`}b.disabled=false});
C.askAgent=C.agentAsk;
function showAsk(r){C._askUndo=r.before||null;C._askAns=r.answer||'';const pg=C._page;pg.render();const bx=document.getElementById('askOut');if(bx)bx.innerHTML=`<div class="shot" style="border-color:#10b981">${r.changed.length?'<b>✅ اتعدّل: '+esc(r.changed.join('، '))+'</b>':'<b>💬 رد الفريق</b>'}${r.answer?`<div style="white-space:pre-wrap;font-size:14px;margin-top:6px">${esc(r.answer)}</div>`:''}<div>${r.answer?'<button class="b" data-ask="copy">📋 نسخ</button>':''}${r.changed.length?'<button class="b" data-ask="undo">↩️ تراجع</button>':''}</div></div>`}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-ask]');if(!b)return;const a=b.dataset.ask,pg=C._page;if(!pg)return;
 if(a==='man'){const req=(document.getElementById('askIn')||{}).value||C._lastReq||'';if(!req.trim()){C.toast('اكتب طلبك الأول');return}C._lastReq=req;C.copy(C.CREW+'\n\n'+C.askPrompt(req),'اتنسخ الطلب ✓ الصقه في Gemini');return}
 if(a==='manApply'){const v=(document.getElementById('askMan')||{}).value||'';if(!v.trim()){C.toast('الصق الرد الأول');return}pg.st.snap('قبل طلب الإيجنت',true);showAsk(C.askApply(v));return}
 if(a==='diag'){const box=document.getElementById('askDiag');box.innerHTML='<div class="m">⏳ بفحص…</div>';box.innerHTML=await C.gemDiag();return}});
/* فحص الاتصال: بيوري كل موديل رد بإيه بالظبط */
C.gemDiag=async function(){const L=[];const k=C.gemKey();L.push('النسخة: '+C.VER+' • المفتاح: '+(k?k.slice(0,6)+'…'+k.slice(-4)+' ('+k.length+' حرف)':'مش متحط'));
 if(!k)return '<div class="m">'+L.join('<br>')+'</div>';let models=[];
 try{const r=await fetch(BASE+'/models?pageSize=200',{headers:{'x-goog-api-key':k}});const j=await r.json().catch(()=>({}));if(!r.ok){L.push('❌ قايمة الموديلات: '+r.status+' '+esc(((j.error||{}).message||'').slice(0,140)));return '<div class="m" style="direction:rtl">'+L.join('<br>')+'</div>'}
  models=(j.models||[]).filter(m=>(m.supportedGenerationMethods||[]).includes('generateContent')&&/flash/i.test(m.name)&&!/tts|image|live|audio|embed|exp|8b/i.test(m.name)).map(m=>m.name);L.push('✓ الموديلات المتاحة: '+models.length)}catch(e){L.push('❌ مفيش اتصال بجوجل: '+esc(e.message));return '<div class="m">'+L.join('<br>')+'</div>'}
 try{localStorage.removeItem(MK)}catch(e){}
 for(const m of models.slice(0,6)){const ac=new AbortController(),to=setTimeout(()=>ac.abort(),25000),t0=Date.now();
  try{const r=await fetch(BASE+'/'+m+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':k},body:JSON.stringify({contents:[{role:'user',parts:[{text:'رد بكلمة واحدة: تمام'}]}]}),signal:ac.signal});clearTimeout(to);const j=await r.json().catch(()=>({}));
   L.push((r.ok?'✅ ':'❌ ')+m.replace('models/','')+' — '+(r.ok?'شغال ('+((Date.now()-t0)/1000).toFixed(1)+' ث)':r.status+' '+esc(((j.error||{}).message||'').slice(0,120))))}
  catch(e){clearTimeout(to);L.push('❌ '+m.replace('models/','')+' — '+(e.name==='AbortError'?'اتأخر أكتر من 25 ثانية':esc(e.message)))}}
 return '<div class="m" style="direction:ltr;text-align:left;white-space:pre-wrap;font-size:12px">'+L.join('\n')+'</div><div class="m">ابعت صورة من النتيجة دي.</div>'};
C.agentKeyBox=function(){let o=document.getElementById('agKeyBox');if(o)o.remove();o=document.createElement('div');o.id='agKeyBox';o.style.cssText='position:fixed;inset:0;z-index:98;background:#000c;display:flex;align-items:flex-end';
 o.innerHTML=`<div style="background:#0f172a;border:1px solid #10b981;border-radius:16px 16px 0 0;width:100%;padding:12px;color:#fff"><b>🔑 الإيجنت محتاج مفتاح Gemini</b>${C.agentKeyHTML().replace('<details','<details open')}<button class="b" style="width:100%;margin-top:8px" onclick="this.closest('#agKeyBox').remove()">إغلاق</button></div>`;document.body.appendChild(o)};
C.agentBtn=(label)=>`<div class="c" style="border-color:#10b981"><h3>🤖 فريقك العالمي</h3><div class="m">سيناريست ومخرج ومدير تصوير ومهندس إضاءة وألوان ومونتير ومهندس صوت ومصمم جرافيك وباحث، شغالين كإيجنت واحد. ${C.gemKey()?'':'(محتاج مفتاح Gemini مجاني)'}</div>
 <div style="display:flex;gap:4px;margin:8px 0 4px">${[['fast','⚡ سريع'],['balanced','⚖️ متوازن'],['deep','🧠 دقيق']].map(x=>`<button class="b${C.gemSpeed()===x[0]?' g':''}" data-gs="${x[0]}" style="flex:1;margin:0;padding:6px;font-size:13px">${x[1]}</button>`).join('')}</div><button class="b g" data-a="agentAll" style="width:100%;font-size:16px;padding:12px">🎬 ${label||'اعمل العمل كله'}</button><div class="m">بيكتب ويقسّم ويملا الستوري بورد لوحده، ويقف عند كل مرحلة تراجعها.</div>${C.askBox()}</div>`;
/* كارت الإيجنت (مشترك) */
C.agentKeyHTML=function(){const has=!!C.gemKey();return `<details${has?'':' open'} style="margin-top:6px"><summary style="font-size:13px;color:#94a3b8">🔑 مفتاح Gemini ${has?'✓ متحط':'(مطلوب لوضع الإيجنت)'}</summary>
 <div class="m" style="font-size:12px">خده ببلاش من aistudio.google.com/apikey (Get API key). بيتحفظ على الجهاز ده بس، ومش بيدخل في النسخة الاحتياطية. الملفات بتتبعت لـ Google عشان Gemini يشوفها ويسمعها.</div>
 <div class="m" style="font-size:11px">نسخة البرنامج: ${C.VER}</div><div style="display:flex;gap:4px;margin:6px 0">${[['fast','⚡ سريع'],['balanced','⚖️ متوازن'],['deep','🧠 دقيق']].map(x=>`<button class="b${C.gemSpeed()===x[0]?' g':''}" data-gs="${x[0]}" style="flex:1;margin:0;padding:6px">${x[1]}</button>`).join('')}</div><div class="m" style="font-size:11px">سريع: رد في ثواني للطلبات العادية. دقيق: بيفكر أكتر، أبطأ وأحسن للسيناريو الكامل والبحث.</div><div style="display:flex;gap:6px"><input type="password" id="gemKeyIn" placeholder="AIza..." value="${has?'••••••••':''}" style="flex:1;direction:ltr"><button class="b" data-gk="save" style="margin:0">حفظ</button>${has?'<button class="b r" data-gk="del" style="margin:0">🗑️</button>':''}</div></details>`};
document.addEventListener('click',e=>{const g=e.target.closest('[data-gs]');if(g){try{localStorage.setItem('hs_gemspeed',g.dataset.gs)}catch(x){}C.toast('السرعة: '+g.textContent.trim());C._rerender&&C._rerender();return}const b=e.target.closest('[data-gk]');if(!b)return;if(b.dataset.gk==='del'){C.setGemKey('');C.toast('اتشال المفتاح');C._rerender&&C._rerender();return}
 const v=(document.getElementById('gemKeyIn')||{}).value||'';if(!v||/^•+$/.test(v)){C.toast('الصق المفتاح الأول');return}C.setGemKey(v);C.toast('🔑 اتحفظ المفتاح ✓');C._rerender&&C._rerender()});
})();

/* ================= 🧹 مشروع جديد: مسح كل القديم ================= */
(function(){const C=window.CORE,esc=C.esc;
const G=[['works','🎬 الأعمال الحالية في كل الاستوديوهات','مع سجل النسخ 🕘 وملفات المونتاج',1],
 ['lib','👥 مكتبة الشخصيات والأماكن والأدوات والكادرات','بصورها وأصواتها',1],
 ['content','⚡ أفكار وردود وسجل أداء وبراندات المحتوى السريع','',1],
 ['learn','🪝 بنك الهوكات وسجل الدروس','',1],
 ['old','🧰 بيانات الاستوديو القديم','حلقاته وصوره القديمة (صفحته اتشالت). الشخصيات والأماكن اللي اتنقلت للمكتبة الجديدة مش بتتمسح',0]];
const RX={works:/^hs_(film|ad|song|doc|montage|content)$|^hs_(hist_|dirty_|ts~|media_|work_|wm_|dsig$)/,lib:/^hs_lib$/,content:/^hs_cs_/,learn:/^hs_(hooks|lessons)$/,
 old:/^(studio5s_v2|ez_cur|ez_paste|ez_projlist|ez_step|ez_undo|studio_shortundo|studio_bkProg|studio_bkSnooze|studio_lastBackup|studio_(?:charlib|proplib|placelib)_v1)$/};
const OLDDB=['ez_state','studio_charimg','ez_imgs','ez_projs'];
const delDb=function(n){return new Promise(r=>{try{const q=indexedDB.open(n);q.onupgradeneeded=()=>{try{q.transaction.abort()}catch(e){}};q.onerror=()=>r(0);q.onblocked=()=>r(0);q.onsuccess=()=>{const d=q.result,ns=[...d.objectStoreNames];if(!ns.length){d.close();return r(0)}const t=d.transaction(ns,'readwrite');ns.forEach(s=>t.objectStore(s).clear());t.oncomplete=()=>{d.close();r(1)};t.onerror=t.onabort=()=>{d.close();r(0)}}}catch(e){r(0)}})};
C.wipe=async function(sel){const rx=sel.map(k=>RX[k]).filter(Boolean),hit=k=>rx.some(r=>r.test(k));let n=0;
 Object.keys(localStorage).filter(hit).forEach(k=>{localStorage.removeItem(k);n++});
 for(const k of await C.idb.keys())if(hit(k)){await C.idb.del(k);n++}
 if(sel.includes('lib')){try{localStorage.setItem('hs_lib_imp','1')}catch(e){}C.lib&&['chars','places','props','frames'].forEach(t=>{if(Array.isArray(C.lib[t]))C.lib[t].length=0})}
 if(sel.includes('old'))for(const d of OLDDB){await delDb(d);n++}
 return n};
C.wipeBox=function(){let o=document.getElementById('wipeBox');if(o)o.remove();o=document.createElement('div');o.id='wipeBox';o.style.cssText='position:fixed;inset:0;z-index:99;background:#000d;display:flex;align-items:flex-end';
 const lb=+(localStorage.getItem('hs_lastbk')||0),fresh=Date.now()-lb<15*60000;
 o.innerHTML=`<style>#wipeBox .b{background:#1e293b;color:#f8fafc;border:1px solid #334155;border-radius:10px;padding:10px 12px;font-family:inherit;font-size:15px;cursor:pointer}#wipeBox .b.g{background:#10b981;border-color:#10b981;color:#04130d;font-weight:700}#wipeBox .m{color:#94a3b8;font-size:13px;line-height:1.7}#wipeBox .l{display:block;font-size:13px;color:#cbd5e1;margin:10px 0 4px}#wipeBox input#wpOk{width:100%;box-sizing:border-box;background:#0b1220;color:#fff;border:1px solid #334155;border-radius:10px;padding:9px;font-family:inherit;font-size:15px}</style><div style="background:#0f172a;border:1px solid #ef4444;border-radius:16px 16px 0 0;width:100%;max-height:92vh;overflow:auto;padding:14px;color:#fff;font-family:inherit">
 <b style="font-size:17px">🧹 مشروع جديد: امسح كل القديم</b>
 <div class="m" style="margin:6px 0">الخطوة الأولى: اعمل نسخة على Drive، عشان لو احتجت أي حاجة بعدين ترجّعها من الصفحة الرئيسية.</div>
 <button class="b g" data-wp="bk" style="width:100%;margin:0">☁️ اعمل نسخة على Drive الأول</button><div id="wpMsg" class="m" style="margin-top:4px">${fresh?'<span style="color:#86efac">✓ فيه نسخة اتعملت من شوية</span>':''}</div>
 <div class="m" style="margin-top:10px">امسح إيه؟</div>
 ${G.map(g=>`<label style="display:flex;gap:10px;align-items:center;border-top:1px dashed #334155;padding:8px 0;font-size:14px"><input type="checkbox" data-wg="${g[0]}" ${g[3]?'checked':''} style="width:22px;height:22px;flex:0 0 auto"><span>${g[1]}${g[2]?`<br><span class="m" style="font-size:12px">${esc(g[2])}</span>`:''}</span></label>`).join('')}
 <div class="m" style="font-size:12px;margin-top:6px">مفتاح Gemini وربط Drive والإعدادات مش هيتمسحوا. والمسح على الجهاز ده بس، وأعمالك المحفوظة على Drive بتفضل زي ما هي.</div>
 <label class="l">اكتب كلمة <b>امسح</b> للتأكيد</label><input id="wpOk" autocomplete="off">
 <button class="b" data-wp="go" style="width:100%;margin:10px 0 0;background:#b91c1c;border-color:#b91c1c;color:#fff;font-weight:700">🗑️ امسح وابدأ من الصفر</button>
 <button class="b" data-wp="x" style="width:100%;margin:8px 0 0">إلغاء</button></div>`;
 document.body.appendChild(o);const msg=t=>{o.querySelector('#wpMsg').textContent=t};
 o.onclick=async e=>{const b=e.target.closest('[data-wp]');if(e.target===o||(b&&b.dataset.wp==='x')){o.remove();return}if(!b)return;
  if(b.dataset.wp==='bk'){b.disabled=true;try{const ok=await C.backupToDrive(false,msg);msg(ok?'✓ اتعملت النسخة على Drive':'اتلغت النسخة')}catch(x){msg('⚠️ '+x.message)}b.disabled=false;return}
  const sel=[...o.querySelectorAll('[data-wg]')].filter(x=>x.checked).map(x=>x.dataset.wg);if(!sel.length){C.toast('علّم حاجة تتمسح');return}
  if(o.querySelector('#wpOk').value.trim()!=='امسح'){C.toast('اكتب «امسح» في الخانة للتأكيد');o.querySelector('#wpOk').focus();return}
  if(Date.now()-(+(localStorage.getItem('hs_lastbk')||0))>15*60000&&!confirm('ما عملتش نسخة على Drive دلوقتي، والمسح مالوش رجوع. تمسح برضه؟'))return;
  b.disabled=true;b.textContent='⏳ بمسح…';const n=await C.wipe(sel);C._leaving=true;C.toast('🧹 اتمسح ('+n+' عنصر). بداية جديدة ✓',3000);setTimeout(()=>location.replace(location.pathname),700)}};
})();

/* ================= ✨ إبداع: إطار النهاية • الاختبار والتثبيت • الصوت • الناقد • استلام الخطة ================= */
(function(){const C=window.CORE,esc=C.esc;
const PG=()=>C._page||{},gP=()=>PG().st?PG().st.get():(C._castP?C._castP():null);
const sv=()=>{const g=PG();if(g.st)g.st.save();else C._castS&&C._castS()};
const rr=()=>{const g=PG();(g.render||C._castR||function(){})()};
const N=x=>String(x||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const nums=t=>(N(t).match(/\d+/g)||[]).map(Number);
C.lockOf=P=>{P.lock=Object.assign({on:false,palette:'',light:'',look:'',sound:'',product:false},P.lock||{});return P.lock};
const TR=/يتحول|تتحول|يتحوّل|تتحوّل|تتشكل|يتشكل|يتكون|تتكون|يتكوّن|تتكوّن|يختفي|تختفي|يرجع|ترجع|ينتهي على|تنتهي على|ماتش كت|match cut|morph|transform/i;
C.needEnd=s=>TR.test([s.desc,s.move].join(' '));
/* نص التثبيت + المنتج: بيدخل في كل أمر صورة وفيديو */
C.lockTxt=function(P){const L=C.lockOf(P),o=[],r=[];
 if(L.on){if(L.palette.trim())o.push('لوحة الألوان الثابتة: '+L.palette.trim());if(L.light.trim())o.push('الإضاءة الثابتة: '+L.light.trim());if(L.look.trim())o.push('الشكل والأسلوب الثابت: '+L.look.trim())}
 if(o.length)r.push('الشكل المعتمد بعد الاختبار (التزم بيه حرفيًا):\n'+o.map(x=>'- '+x).join('\n'));
 if(L.product)r.push('المنتج أو العبوة: يظهر بدون أي كتابة أو حروف أو شعار مقروء؛ الملصق سطح نضيف بألوان البراند، واللوجو بيتضاف في المونتاج.');
 return r.length?r.join('\n')+'\n':''};
/* 🎬 الربط بلوحة الإخراج (الدمى): وضعية اللقطة بتتبعت مع أمر الصورة، وصورة الدمى مرجع للوضعية بس */
const dollOff=s=>{const d=s.dolls,a=d.at,x=k=>!!a&&(s[k]||'')!==(a[k]||'');return {cam:d.noCam||x('cam')||x('dlens'),light:d.noLight||x('light'),move:d.noMove||x('dmove')}};
C.dollPose=function(P,i,w){const s=P&&(P.shots||[])[i],d=s&&s.dolls;let t=d&&(w==='b'?d.poseB:d.poseA);if(!t)return '';const off=dollOff(s);if(off.cam)t=t.replace(/\nCamera: [^\n]*/,'');if(off.light)t=t.replace(/\nLighting: [^\n]*/,'');
 const kp=['لوضعيات','لأماكن',!off.cam&&'زاوية الكاميرا',!off.light&&'اتجاه الضوء'].filter(Boolean).map(x=>/^ل/.test(x)?'ا'+x:x).join(' و');
 return '\n🎬 الوضعية من لوحة الإخراج (التزم بيها بالظبط). صورة الدمى المرفقة هي المرجع في '+kp+' بس، مش في الشكل أو اللبس:\n'+t+'\nممنوع تظهر دمى أو أحزمة ملونة أو أسماء في الصورة.\n'};
C.dollMot=function(P,i){const s=P&&(P.shots||[])[i],d=s&&s.dolls;return d&&d.mot?'\n🎬 الحركة من لوحة الإخراج:\n'+(dollOff(s).move&&d.mvEn?d.mot.split(d.mvEn+' ').join('').replace(/^MOVE: .*\n/mg,''):d.mot)+'\n':''};
C.dollFile=function(s,w){const d=s&&s.dolls,u=d&&d[w];return u?C.dataFile(u,'pose-mannequins-'+(w==='b'?'end':'start')):null};
C.frameTxt=function(P,i){const s=(P.shots||[])[i];if(!s||s.fm!=='end')return '';const de=(s.endDesc||'').trim();if(s.endImg&&!C.endOk())return de?'إطار النهاية: اللقطة تخلص على الوضع ده: «'+de+'». الحركة من أول كادر لآخر كادر طبيعية ومتصلة، بنفس الشخصيات واللبس والمكان والإضاءة.\n':'';
 return 'إطار النهاية: اللقطة لازم تخلص بالظبط على صورة النهاية'+(s.endImg?' المرفقة':'')+(de?' («'+de+'»)':'')+'. الحركة من أول كادر لآخر كادر طبيعية ومتصلة، بنفس الشخصيات واللبس والمكان والإضاءة.\n'};
let myPR=null;const _w=C.wrapPR;
C.wrapPR=function(PR,getP){const a=PR.shotP,b=PR.imgP;
 if(a)PR.shotP=i=>a(i)+'\n'+C.frameTxt(getP(),i)+C.lockTxt(getP())+C.dollMot(getP(),i)+C.mrefTxt(getP(),i);
 if(b)PR.imgP=i=>b(i)+'\n'+C.lockTxt(getP())+C.dollPose(getP(),i,'a');
 _w(PR,getP);myPR=PR};
C.endImgP=function(i){const P=gP(),s=P.shots[i],st=s.img||C.frameImg(s.frame);
 const ep=(s.endDesc||s.end||'').trim();
 const base=(myPR&&myPR.imgP?myPR.imgP(i):'').replace(C.dollPose(P,i,'a'),C.dollPose(P,i,'b')).replace(/the exact first frame/i,'the exact LAST frame').replace('(اللحظة الأولى)','(قبل آخر لحظة)').replace(/\nوضع البداية: [^\n]*/,ep?'\nوضع النهاية (اللحظة المطلوبة في الصورة دي): '+ep:'');
 return 'IMPORTANT: this is the LAST frame (end frame) of shot '+(i+1)+', not the first.\n'+((s.endDesc||'').trim()?'آخر لحظة في اللقطة: '+s.endDesc.trim():'آخر لحظة بعد ما الحركة تخلص: '+(s.move||s.desc||''))+'\n'+(st?'صورة البداية المرفقة هي أول كادر في نفس اللقطة: نفس الشخصيات واللبس والمكان والإضاءة والأسلوب بالظبط، والمتغير بس هو نتيجة الحركة.\n':'')+base};
/* 🎥 فيديو الحركة من لوحة الإخراج: بيتبعت مع أمر الفيديو للمنصات اللي بتقبل فيديو مرجعي */
const mvOf=s=>{const g=s&&s.bvid,x=k=>(s[k]||'')!==((g.at||{})[k]||'');if(g)return {v:g,stale:x('cam')||x('dmove'),bl:1};const d=s&&s.dolls;if(!d||!d.vid)return null;const o=dollOff(s);return {v:d.vid,stale:o.cam||o.move}};
C.mrefOn=s=>{if(!s)return false;const m=mvOf(s);if(!m||m.stale)return false;const off=s.vidOff!==undefined?s.vidOff:s.dolls&&s.dolls.vidOff;return off===undefined?!['flow','flowo','grok'].includes(C.target().v):!off};
/* لقطة صعبة = كاميرا بتلف أو بتتبع أو بتطير، أو خناقة ومطاردة، أو حد بيغيّر مكانه والكاميرا بتتحرك */
C.hardShot=s=>{const cam=[s.cam,s.move].join(' '),t=[s.desc,s.act,s.move,s.start,s.end].join(' '),mv=s.dmove&&s.dmove!=='static',camMv=mv||/تتبع|تتبّع|بتلف|تلف حول|لفة|لفّة|دوران|كرين|رافعة|درون|درونز|بتقرب|تقرب|تقترب|بتبعد|تبتعد|دولي|تراك|orbit|track|crane|drone|dolly|arc/i.test(cam);
 if(['orbit','track','crane','dzoom'].includes(s.dmove)||/بتلف|تلف حول|لفة حو|لفّة حو|دوران حو|تتبع|تتبّع|كرين|رافعة|درون|orbit|tracking|crane|drone|dolly zoom/i.test(cam))return 'الكاميرا بتلف أو بتتبع';
 if(/خناق|معركة|مشاجر|مطارد|لكم|بيجري|بتجري|تجري(?!ب)|يركض|يطارد|يقاتل|fight|chase/i.test(t))return 'حركة سريعة أو خناقة';
 if(camMv&&/يدخل|يخرج|يمشي|بيمشي|يقترب من|يتقدم|يتحرك نحو|يتجه|رايح|walks|enters/i.test(t))return 'حد بيغيّر مكانه والكاميرا بتتحرك';return ''};
/* 🧊 أمر Blender لـ Claude: وصف اللقطة، ولو متظبطة بالدمى بيروح ترتيبها بالأرقام */
const BLC=['yellow','teal','red','blue','green','purple'],BLP=['idle','walk','run','talk','sit','crouch','guard','punch','push','stagger','fallen','shocked','handsup','hug','point'],r2=v=>+(+v||0).toFixed(2);
/* لون المجسم زي لبس الشخصية الثابتة، والباقي من الألوان العامة */
const BLFIX=[[/dr\s*\/?\s*h|د(كتور|\.)\s*(اتش|إتش|هشام)/i,'white'],[/فهيم/,'brown'],[/وفاء/,'pink']];
C.blColors=n=>{let k=0;const used=[];return n.map(x=>{const f=BLFIX.find(r=>r[0].test(x));let c=f&&!used.includes(f[1])?f[1]:'';if(!c){while(used.includes(BLC[k])&&k<BLC.length-1)k++;c=BLC[k]}used.push(c);return c})};
C.BLACT='Use the video only for camera movement, where each person stands, the order of who moves when, and timing. Never take body language, the nature of the movement, poses or faces from it. All performance and the way people move come from the text: natural living movement, breathing, blinking, head turns, hand gestures and reactions. Nobody freezes or looks like a statue.';
C.blCast=(P,s)=>{let n=[];try{const o=s.dolls&&s.dolls.state&&JSON.parse(s.dolls.state);if(o)n=(o.snapA&&o.snapA.actors||o.actors).map(a=>a.name)}catch(e){}if(!n.length)try{n=C.shotCast(P,s).chars.map(c=>c.name)}catch(e){}return n.slice(0,6)};
C.blSpec=function(P,s){let o=null;try{o=JSON.parse(s.dolls.state)}catch(e){}if(!o)return null;const A=o.snapA?o.snapA.actors:o.actors,B=o.snapB?o.snapB.actors:A,D=Math.max(2,+s.dur||4),notes=[];
 const pose=a=>{if(BLP.includes(a.pose)&&!(a.j&&Object.keys(a.j).length))return a.pose;notes.push(a.name+': '+(a.pose||'وضعية معدّلة'));return BLP.includes(a.pose)?a.pose:'idle'};
 const key=(a,t)=>({t,x:r2(a.x),y:r2(-a.z),face:Math.round(a.rot||0),pose:pose(a)}),col=C.blColors(A.slice(0,6).map(a=>a.name)),cm=(c,t)=>({t,pos:[r2(c.tx+Math.sin(c.az*Math.PI/180)*c.d),r2(-(c.tz+Math.cos(c.az*Math.PI/180)*c.d)),r2(c.h)],look:[r2(c.tx),r2(-c.tz),r2(c.ty)],lens:c.lens});
 /* كادر في النص عشان اللفّة تفضل قوس مش خط مستقيم */const mid=(a,b)=>{const m={};['h','d','lens','tx','ty','tz'].forEach(k=>m[k]=r2((a[k]+b[k])/2));m.az=a.az+(((b.az-a.az+540)%360+360)%360-180)/2;return m};
 const spec={dur:D,ratio:P.aspect||o.ratio||'9:16',place:['pharmacy','room','street'].includes(o.place)?o.place:'none',chars:A.slice(0,6).map((a,k)=>{const b=B.find(x=>x.id===a.id)||a,ks=[key(a,0)];if(b!==a&&o.snapB)ks.push(key(b,r2(D*.85)));return {name:a.name,color:col[k],height:r2(1.75*(a.h||1)),keys:ks}}),
  props:(o.props||[]).map(p=>({type:p.type,pos_xy:[r2(p.x),r2(-p.z)],rot:p.rot||0})),camera:[cm(o.cam,0)].concat(o.move==='path'&&o.camB?[cm(mid(o.cam,o.camB),r2(D/2)),cm(o.camB,D)]:[])};
 return {spec,move:o.move,notes:[...new Set(notes)]}};
/* ---------- الخروج لأداة والرجوع لنفس العمل ونفس اللقطة ----------
   كل رحلة بتشيل رقم العمل ورقم اللقطة الثابتين (wid/sid)، مش ترتيب اللقطة. والرجوع بيفتح العمل نفسه بـ?resume وبعدها يقف على اللقطة بـ?lq */
/* اللي يهمنا اتحفظ فعلًا؟ has بتقول إن البيانات المطلوبة في العمل المفتوح، وبتتسأل قبل التأكيد وبعده: لو العمل اتبدّل في النص، ده مش تأكيد */
C.saved=async has=>{for(let n=0;n<12;n++){if(!has())return false;try{if(await PG().st.stored()&&has())return true}catch(e){C.log('saved',e)}await new Promise(x=>setTimeout(x,250))}return false};
C.hash=t=>{let h=2166136261;for(const c of String(t))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h.toString(36)};
/* بصمة الوضعية: كل محتواها (الصور والفيديو المرجع والاختيارات)، من غير وقتها */
C.dollSig=d=>d?C.hash(JSON.stringify(Object.keys(d).filter(k=>d[k]&&!['t','at','vidOff'].includes(k)).sort().map(k=>[k,d[k]]))):'';
/* نتايج اللوحة اللي لسه ما اتسلّمتش: كل واحدة بمفتاح لوحدها، من غير حد أقصى ومن غير ما واحدة تكتب فوق التانية */
C.dirw={id:q=>'dirw:'+q.wid+':'+q.sid+':'+q.t,add:async q=>await C.idb.set(C.dirw.id(q),q)!==false,del:q=>C.idb.del(C.dirw.id(q)),
 all:async()=>{const L=[];for(const k of await C.idb.keys()||[])if(/^dirw:/.test(k)){const v=await C.idb.get(k);if(v&&v.wid)L.push(v)}return L.sort((a,b)=>a.t-b.t)}};
C.shotIds=async function(P,i){const s=(P.shots||[])[i];if(!s)return null;try{if(window.WF&&WF.capture)await WF.capture()}catch(e){C.log('shotIds',e)}
 if(!P.wid)P.wid=C.uid('w');const L=P.shots,at=L.indexOf(s);if(at<0)return null;if(!s.sid||L.findIndex(x=>x.sid===s.sid)!==at)s.sid=C.uid('s');const wid=P.wid,sid=s.sid;sv();if(!await C.saved(()=>C.shotAt({wid,sid})>=0)){C.toast('⚠️ العمل ما اتحفظش على الجهاز، فما خرجناش عشان النتيجة ما تضيعش. فضّي مساحة وجرّب تاني',7000);return null}return {ns:PG().ns||'',wid,sid}};
C.shotBack=k=>(location.pathname.split('/').pop()||'index.html')+'?resume='+encodeURIComponent(k.wid)+'&lq='+encodeURIComponent(k.sid);
C.shotAt=k=>{const P=gP();return P&&P.shots&&P.wid===k.wid?P.shots.findIndex(x=>x.sid===k.sid):-1};
/* كود قصير للقطة في اسم ملف Blender: يفضل صح لو الترتيب اتغيّر */
C.shotCode=(wid,sid)=>'HS'+C.hash(wid+'|'+sid).toUpperCase().padStart(7,'0').slice(-7);
C.showShot=function(i){const P=gP();if(!P||!(P.shots||[])[i])return;P.step=2;if('sendMode' in P)P.sendMode=false;if(typeof goFocus==='function'&&(P.focus!=null||P.view!=='list'))goFocus(i);else{if(P.grid)P.grid=false;sv();rr()}
 setTimeout(()=>{const e=document.getElementById('focusWrap')||document.getElementById('shot'+i);if(!e)return;C.reveal(e,'start');e.style.outline='3px solid #10b981';setTimeout(()=>{e.style.outline=''},3000)},160)};
/* سؤال بأزرار. بيرجّع اسم الزرار، و'' لو اتقفل */
C.askBtn=(h,B)=>new Promise(res=>{const o=document.createElement('div');o.className='askBtn';o.dir='rtl';o.style.cssText='position:fixed;inset:0;z-index:99;background:#000c;display:flex;align-items:flex-end';o.innerHTML='<div role="dialog" aria-modal="true" style="background:#0f172a;border:1px solid #f5b942;border-radius:16px 16px 0 0;width:100%;max-height:85vh;overflow:auto;padding:14px;color:#fff;box-sizing:border-box;line-height:1.8">'+h+B.map(([k,t,g])=>'<button type="button" class="b'+(g?' '+g:'')+'" data-ak="'+k+'" style="width:100%;margin-top:8px;padding:12px">'+t+'</button>').join('')+'</div>';
 o.onclick=e=>{const b=e.target.closest('[data-ak]');if(!b&&e.target!==o)return;const x=o.querySelector('select');o.remove();res(b?{k:b.dataset.ak,v:x?x.value:''}:{k:'',v:''})};document.body.appendChild(o)});
C.blCmd=function(P,i){const s=P.shots[i],lb=window.__slbl?window.__slbl(i):i+1,n=C.blCast(P,s),b=C.blSpec(P,s),mv=(C.DMOVES.find(x=>x[0]===s.dmove)||[])[1],L=[],code=P.wid&&s.sid?C.shotCode(P.wid,s.sid):'';
 const ad=(k,v)=>{if(String(v||'').trim())L.push(k+' '+String(v).trim())};
 ad('العمل:',P.wname||P.title||P.bName);ad('رقم اللقطة:',lb);ad('المدة:',Math.max(2,+s.dur||4)+' ثانية');ad('المقاس:',P.aspect||'9:16');ad('الوصف:',s.desc);ad('وضع البداية:',s.start);ad('الفعل:',s.act);ad('الحركة:',s.move);ad('وضع النهاية:',s.endDesc||s.end);ad('الكاميرا:',s.cam);ad('حركة الكاميرا:',s.dmove?mv:'');ad('الحوار:',s.lyric);
 try{ad('المكان:',C.shotCast(P,s).places.map(x=>x.name+(x.desc?' ('+String(x.desc).slice(0,200)+')':'')).join('، ')||P.place)}catch(e){}
 return `أمر Blender — مجسمات متحركة للقطة صعبة (مهارة blender-previz لو موجودة).
ابنيلي اللقطة دي في Blender بمجسمات بسيطة وكاميرا متحركة، وسلّمني ملف MP4 (720p، 24 كادر، لقطة واحدة من غير قطع). الفيديو ده مرجع للكاميرا والأماكن والتوقيت في Seedance، فالشكل مش مهم والحركة هي المهمة. راجع كام كادر بنفسك قبل ما تسلّم.

${L.join('\n')}
الألوان (التزم بيها، البرومبت مبني عليها): ${n.length?n.map((x,k)=>x+' = '+C.blColors(n)[k]).join('، '):'أول شخصية yellow، التانية teal، التالتة red'}
${b?`
SPEC (من ترتيب الدمى. الوحدات متر، x يمين، y لجوه، z لفوق، face: 0 ناحية المدخل ‎-y و90 يمين. الأماكن والكاميرا دي قراري، كمّل عليها الحركة من الوصف):
${JSON.stringify(b.spec)}
${b.move&&b.move!=='still'&&b.move!=='path'?'حركة الكاميرا على اللوحة: '+b.move+'\n':''}${b.notes.length?'وضعيات خاصة: '+b.notes.join('، ')+'\n':''}`:''}
قواعد المجسمات:
- المجسمات للأماكن وترتيب الحركة والوقوف والكاميرا فقط. ما تعملش تمثيل ولا إشارات، الأداء كله من برومبت الفيديو.
- وقفة الشخصيات بزاوية تبيّن وشوشها، والكاميرا قريبة على قد ما اللقطة تسمح.
- الأقصى شخصين بيمشوا في نفس الوقت.
لو ألوان white أو brown أو pink مش موجودة في الأداة، ضيفها.

سلّم الفيديو باسم «لقطة ${lb} - مرجع حركة${code?' - '+code:''}.mp4».${code?' الكود ده بيعرّف الاستوديو اللقطة حتى لو ترتيبها اتغيّر، فسيبه في الاسم.':''}`};
const blTxt=(P,s)=>{const n=C.blCast(P,s);return 'MOTION REFERENCE: use the attached video "motion-ref" ONLY for camera movement, standing positions, order of movement and timing.'+(n.length?' In it: '+n.map((x,k)=>'the '+C.blColors(n)[k]+' mannequin = '+x).join('; ')+'.':'')+' '+C.BLACT+' Never copy its look: no mannequins, no plain grey surfaces, no flat colors. Faces, outfits, location and art style come only from the attached images and the text. One continuous shot, no cuts.'};
C.mrefRow=(s,i)=>{const m=mvOf(s),h=C.hardShot(s);if(!m&&!h)return '';
 const bl='<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px"><button class="b" data-blc="'+i+'" style="margin:0">🧊 أمر Blender لـ Claude</button><label class="b" style="margin:0;display:inline-block">📥 ارفع فيديو Blender<input type="file" accept="video/*" data-blup="'+i+'" hidden></label></div>';
 if(!m)return '<div class="m" style="color:#fcd34d;margin-top:4px">🎥 لقطة صعبة ('+h+'). اعملها مرجع حركة بطريقة من الاتنين: '+(s.dolls?'افتح الدمى':'رتّبها بالدمى')+' وصدّر الفيديو من «📝 اللقطة»، أو خلّي Claude يعملها في Blender.</div>'+bl;
 if(m.stale)return '<div class="m" style="color:#fca5a5;margin-top:4px">🎥 فيديو الحركة مش مطابق للكاميرا المكتوبة في اللقطة، فمش هيتبعت. اعمله تاني.</div>'+bl;
 return '<label class="m" style="display:flex;align-items:center;gap:8px;color:#fcd34d;margin-top:6px"><input type="checkbox" data-mref="'+i+'"'+(C.mrefOn(s)?' checked':'')+' style="width:20px;height:20px;flex:none"><span>🎥 ابعت فيديو '+(m.bl?'Blender':'الدمى')+' ('+m.v.dur+' ث) مع أمر الفيديو: بيتحفظ في التنزيلات وترفعه مع الصور. لـ Seedance، وفي Flow سيبه مقفول.</span></label><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px"><button class="b" data-mrs="'+i+'" style="margin:0">💾 احفظ الفيديو</button>'+(m.bl?'<button class="b r" data-blx="'+i+'" style="margin:0">✕ شيله</button>':'')+'</div>'+(!m.bl&&h?bl:'')};
const vidDur=f=>new Promise(r=>{const v=document.createElement('video'),u=URL.createObjectURL(f),e=x=>{clearTimeout(t);URL.revokeObjectURL(u);r(x)},t=setTimeout(()=>e(0),6000);v.preload='metadata';v.onloadedmetadata=()=>e(isFinite(v.duration)?v.duration:0);v.onerror=()=>e(-1);v.src=u});
document.addEventListener('change',async e=>{const t=e.target;if(!t.dataset)return;const P=gP();if(!P||!P.shots)return;
 if(t.dataset.mref!==undefined){const s=P.shots[+t.dataset.mref];if(s){s.vidOff=!t.checked;sv()}return}
 if(t.dataset.blup!==undefined&&t.files&&t.files[0]){const f=t.files[0];let i=+t.dataset.blup;t.value='';if(!P.shots[i])return;const K0=await C.shotIds(P,i);if(!K0)return;i=C.shotAt(K0);const cd=(f.name.toUpperCase().match(/HS[0-9A-Z]{7}/)||[])[0],nm=j=>window.__slbl?window.__slbl(j):j+1;let key=K0;
  if(cd&&cd!==C.shotCode(P.wid,K0.sid)){const j=P.shots.findIndex(x=>x.sid&&C.shotCode(P.wid,x.sid)===cd),own=j>=0?P.shots[j].sid:''/* قبل السؤال: الترتيب ممكن يتغيّر وهو مفتوح */,a=j>=0?await C.askBtn('<b>الفيديو ده معمول للقطة '+nm(j)+'</b><div class="m">إنت بترفعه في لقطة '+nm(i)+'.</div>',[['own','حطه في لقطة '+nm(j),'g'],['here','حطه في لقطة '+nm(i)+' برضه'],['','إلغاء']]):await C.askBtn('<b>الفيديو ده مش معمول للقطة '+nm(i)+'</b><div class="m">الكود اللي في اسمه لعمل تاني، أو للقطة اتمسحت.</div>',[['here','حطه هنا برضه'],['','إلغاء']]);if(!a.k)return;if(a.k==='own')key={ns:K0.ns,wid:K0.wid,sid:own}}
  const d=await vidDur(f);if(d<0){C.toast('⚠️ الفيديو ده ما اتقراش');return}const mxr=C.target().v==='sd25'?30:15;if(d>mxr+.2){C.toast('⚠️ الفيديو '+Math.round(d)+' ثانية. أقصى طول مرجع هنا '+mxr+' ثانية',4500);return}
  const id='m'+Date.now().toString(36),ok=await C.idb.set('mref:'+id,{blob:new Blob([await f.arrayBuffer()],{type:f.type||'video/mp4'}),type:f.type||'video/mp4',t:Date.now()});if(!ok){C.toast('⚠️ المساحة مش مكفية، الفيديو ما اتحفظش',4000);return}
  const at=C.shotAt(key),Q=gP(),s=at>=0?Q.shots[at]:null;if(!s){C.idb.del&&C.idb.del('mref:'+id);C.toast('⚠️ العمل أو اللقطة اتغيّروا وإنت بترفع، فما حطيناش الفيديو. ارفعه تاني',5000);return}
  s.bvid={id,dur:Math.round(d*10)/10||'؟',txt:blTxt(Q,s),at:{cam:s.cam||'',dmove:s.dmove||''}};delete s.vidOff;sv();rr();if(!await C.saved(()=>{const k=C.shotAt(key);return k>=0&&(gP().shots[k].bvid||{}).id===id})){C.toast('⚠️ الفيديو اتحط بس العمل ما اتحفظش. فضّي مساحة وعدّل أي حاجة عشان يتحفظ تاني',7000);return}C.toast('📥 اتحط فيديو Blender في لقطة '+nm(at)+' ✓'+(C.mrefOn(s)?'':' علّم على المربع لو شغال على Seedance'),4000)}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-blc],[data-blx]');if(!b)return;const P=gP();if(!P||!P.shots)return;
 if(b.dataset.blx!==undefined){if(!confirm('تشيل فيديو Blender من اللقطة؟'))return;delete P.shots[+b.dataset.blx].bvid;sv();rr();return}
 const i=+b.dataset.blc;C.shotIds(P,i).then(k=>{const j=k?C.shotAt(k):-1;if(j>=0)C.sendAny(C.blCmd(gP(),j))})});
const _vf=C.videoFiles;C.videoFiles=async function(P,i){const v=await _vf.call(C,P,i),s=(P.shots||[])[i];if(!C.mrefOn(s))return v;const g=mvOf(s).v,r=await C.idb.get('mref:'+g.id);
 if(!r||!r.blob){C.toast('⚠️ فيديو الحركة مش على الجهاز ده. ارفعه أو صدّره تاني',4500);return v}
 if(!v.files.length)v.files.push(...C.refFiles(P,s));
 v.files.push(new File([r.blob],'motion-ref.'+(/webm/.test(r.type)?'webm':'mp4'),{type:r.type}));return v};
/* نص المرجع جوه أمر الفيديو نفسه، والملف بيتحفظ في التنزيلات مع النسخ عشان يترفع بإيده */
C.mrefTxt=(P,i)=>{const s=(P&&P.shots||[])[i];if(!C.mrefOn(s))return '';const m=mvOf(s);return '\n'+(m.bl?blTxt(P,s):m.v.txt)+'\n'};
C.mrefSave=async function(i){const P=gP(),s=P&&(P.shots||[])[i],m=mvOf(s);if(!m)return false;const r=await C.idb.get('mref:'+m.v.id);if(!r||!r.blob){C.toast('⚠️ فيديو الحركة مش على الجهاز ده. ارفعه أو صدّره تاني',4500);return false}
 const u=URL.createObjectURL(r.blob),a=document.createElement('a');a.href=u;a.download='لقطة '+(window.__slbl?window.__slbl(i):i+1)+' - motion-ref.'+(/webm/.test(r.type)?'webm':'mp4');document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);return true};
window.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-mrs],[data-fo],[data-nd^="go:"]');if(!b)return;const d=b.dataset;
 if(d.mrs!==undefined){C.mrefSave(+d.mrs).then(ok=>ok&&C.toast('✓ فيديو الحركة اتحفظ في التنزيلات',3000));return}
 const i=+(d.fo!==undefined?d.fo:d.nd.split(':')[1]),P=gP();if(P&&C.mrefOn((P.shots||[])[i]))C.mrefSave(i)},true);
/* خانة الإطارات جوه كارت اللقطة */
C.frameBox=function(P,i){const s=(P.shots||[])[i];if(!s)return '';const e=s.fm==='end',sug=!s.fm&&C.needEnd(s);
 return `<div style="background:#0b1220;border:1px dashed ${e?'#a78bfa':'#334155'};border-radius:10px;padding:8px;margin-top:8px">
 <div class="row"><div><label class="l" style="margin-top:0">🎞️ مراجع الإطار</label><select data-si="${i}" data-sf="fm"><option value="">بداية بس</option><option value="end"${e?' selected':''}>بداية ونهاية</option></select></div>
 <div style="flex:0 0 auto;align-self:flex-end"><button class="b${s.test?' g':''}" data-tst="${i}" style="margin:0">🧪 ${s.test?'لقطة اختبار':'اختبار؟'}</button></div></div>
 ${(()=>{const pv=P.shots[i-1];return pv&&pv.endImg&&!s.img&&C.contPrev(P,i)?'<div class="m" style="color:#86efac;margin-top:4px">🔗 صورة نهاية اللقطة '+i+' هتتبعت تلقائي كصورة بداية للقطة دي.</div>':''})()}
 <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:6px"><button class="b" data-dolls="${i}" style="margin:0">🎬 ${s.dolls?'عدّل الوضعية بالدمى':'رتّب الوضعية بالدمى'}</button>${s.dolls?`<button class="b r" data-dollsx="${i}" style="margin:0">✕</button>${s.dolls.a?`<img src="${s.dolls.a}" alt="" style="height:54px;border-radius:6px">`:''}${s.dolls.b?`<img src="${s.dolls.b}" alt="" style="height:54px;border-radius:6px">`:''}`:''}</div>
 ${s.dolls?'<div class="m" style="color:#fcd34d;margin-top:4px">🎬 وضعية الدمى هتتبعت مع أمر الصورة'+(s.dolls.b?' وأمر صورة النهاية':'')+'.</div>':''}
 <div class="mrRow">${C.mrefRow(s,i)}</div>
 ${sug?'<div class="m" style="color:#c4b5fd;margin-top:4px">💡 اللقطة فيها تحوّل أو نهاية محددة: الأضمن «بداية ونهاية».</div>':''}
 ${e?`<label class="l">آخر لحظة في اللقطة (هتخلص على إيه بالظبط)</label><textarea rows="2" data-si="${i}" data-sf="endDesc" placeholder="مثال: العبوة واقفة لوحدها في نص الرف والضوء عليها">${esc(s.endDesc||'')}</textarea>
 ${s.endImg?`<img src="${s.endImg}" alt="" style="max-width:100%;border-radius:8px;margin-top:6px">`:''}
 <div class="pair"><button class="b g" data-ef="${i}">📤 اطلب صورة النهاية (مع صورة البداية والمراجع)</button><button class="b" data-efc="${i}" title="انسخ الأمر">📋</button></div>
 <label class="b" style="display:inline-block;margin-top:6px">🖼️ ${s.endImg?'غيّر':'ارفع'} صورة النهاية<input type="file" accept="image/*" data-endimg="${i}" hidden></label>${s.endImg?` <button class="b r" data-efx="${i}">✕ شيلها</button>`:''}`:''}</div>`};
document.addEventListener('change',async e=>{const t=e.target,P=gP();if(!P||!P.shots)return;
 if(t.dataset&&t.dataset.sf==='fm'){const s=P.shots[+t.dataset.si];if(s){s.fm=t.value;sv();rr()}return}
 if(t.dataset&&t.dataset.endimg!==undefined&&t.files&&t.files[0]){const at=C.liveShot(P.shots[+t.dataset.endimg]),v=await C.shrinkImg(t.files[0],1024),s=at();t.value='';if(!v){C.toast('الصورة ما اتقرتش');return}if(!s){C.toast(C.SWAP,6000);return}s.endImg=v;const sid=C.sidOf(s);sv();rr();C.keepOrig([[v,{role:'end',sid}]],'اتحطت صورة النهاية ✓')}});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-tst],[data-ef],[data-efc],[data-efx]');if(!b)return;const P=gP();if(!P||!P.shots)return;
 if(b.dataset.tst!==undefined){const s=P.shots[+b.dataset.tst];s.test=!s.test;sv();rr();return}
 if(b.dataset.efx!==undefined){if(!confirm('تشيل صورة النهاية؟'))return;delete P.shots[+b.dataset.efx].endImg;sv();rr();return}
 const i=+(b.dataset.ef!==undefined?b.dataset.ef:b.dataset.efc),s=P.shots[i],t=C.endImgP(i);
 if(b.dataset.efc!==undefined){C.copyEn(t,'اتنسخ أمر صورة النهاية ✓');return}
 const st=s.img||C.frameImg(s.frame);C.sendPkg(t,[st&&C.dataFile(st,'start-shot'+(i+1)),...C.refFiles(P,s),C.dollFile(s,'b')])});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-dolls],[data-dollsx]');if(!b)return;let P=gP();if(!P||!P.shots)return;
 if(b.dataset.dollsx!==undefined){if(!confirm('تشيل وضعية الدمى من اللقطة دي؟'))return;delete P.shots[+b.dataset.dollsx].dolls;sv();rr();return}
 if(!P.shots[+b.dataset.dolls])return;const key=await C.shotIds(P,+b.dataset.dolls);if(!key)return;P=gP();const i=C.shotAt(key),s=i>=0?P.shots[i]:null;if(!s)return;let ch=[];try{ch=C.shotCast(P,s).chars.map(c=>({id:c.id,name:c.name,look:c.look||'',ov:c._ov||''}))}catch(x){}
 if(!ch.length){const tx=[s.desc,s.start,s.end,s.act].join(' ');ch=((C.lib&&C.lib.chars)||[]).filter(c=>c&&c.name&&tx.includes(c.name.trim())).map(c=>({id:c.id,name:c.name,look:c.look||''}))}
 /* آخر لقطة قبلها اتعملت بالدمى في نفس المشهد: منها بنكمّل */
 let prev=null;for(let j=i-1;j>=0;j--){const q=P.shots[j];if(s.sc&&q.sc&&s.sc!==q.sc)break;if(q.dolls&&q.dolls.state){try{const o=JSON.parse(q.dolls.state);prev={lbl:String(window.__slbl?window.__slbl(j):j+1),actors:o.snapB&&o.snapB.actors||o.actors,cam:o.cam,light:o.light,place:o.place,placeDesc:o.placeDesc,props:o.props,rooms:o.rooms,customs:o.customs,style:o.style}}catch(x){}break}}
 let place='';try{place=C.shotCast(P,s).places.map(x=>x.name).join(' ')}catch(x){}place+=' '+(P.place||'');
 let mk=null,vd=null;try{const r=C.shotCast(P,s).places[0],x=r&&C.lib.places.find(q=>q.id===r.id);if(x&&x.maket){mk=x.maket;const v=C.viewOf&&C.viewOf(P,s);if(v)vd=v.a}}catch(x){}
 const h={maket:mk,vdir:vd,cam:s.cam||'',light:s.light||'',dmove:s.dmove||'',dlens:s.dlens||'',lyric:s.lyric||'',place,prev,back:C.shotBack(key),ns:key.ns,wid:key.wid,sid:key.sid,base:C.dollSig(s.dolls),lbl:String(window.__slbl?window.__slbl(i):i+1),i,ttl:P.wname||P.title||P.bName||'',desc:s.desc||'',dur:+s.dur||4,aspect:P.aspect||'9:16',chars:ch,state:s.dolls&&s.dolls.state||null,t:Date.now()};
 try{sv();localStorage.setItem('hs_dir_handoff',JSON.stringify(h))}catch(x){C.toast('⚠️ المساحة مليانة، مش قادر أفتح اللوحة');return}C._leaving=true;location.href='director.html?shot=1'});
/* لما ترجع من لوحة الإخراج: الوضعية بتتحط في نفس اللقطة في نفس العمل، مهما ترتيبها اتغيّر.
   العمل مش مفتوح أو اللقطة اتمسحت؟ النتيجة بتفضل محفوظة (CORE.dirw) ومش بتتحط في مكان تاني لوحدها */
(function(){const RK='hs_dir_return',W=C.dirw,here=location.pathname.split('/').pop()||'index.html';let wait=[],busy=false;const SK=new Set();
 const nmS=i=>window.__slbl?window.__slbl(i):i+1,load=async()=>{wait=await W.all()},
  /* هي هي؟ القديمة (old) مالهاش رقم ولا وقت، فبمحتواها */
  isR=(q,r)=>r.old?!q.sid&&q.i===r.i&&(q.poseA||'')===(r.poseA||''):q.t===r.t&&(q.sid||'')===(r.sid||''),
  unLS=r=>{try{const q=JSON.parse(localStorage.getItem(RK)||'null');if(q&&isR(q,r))localStorage.removeItem(RK)}catch(x){}},
  drop=async r=>{unLS(r);if(r.sid){await W.del(r);await load()}},
  inLS=r=>{try{const q=JSON.parse(localStorage.getItem(RK)||'null');return !!q&&isR(q,r)}catch(x){return false}},
  /* لسه ما اتسلّمتش ولا اتمسحت من تاب تاني؟ السؤال للمخزن، مش للذاكرة */
  alive=async r=>inLS(r)||!!await C.idb.get(W.id(r)),
  /* محفوظة في المخزن؟ ساعتها بس بتتشال من مكانها المؤقت */
  hold=async(r,mute)=>{if(mute)SK.add(W.id(r));if(!await alive(r)){await load();return true}if(!await W.add(r)){C.toast('⚠️ المساحة مليانة. الوضعية لسه في مكانها المؤقت، فضّي مساحة قبل ما تفتح اللوحة تاني',9000);return false}unLS(r);await load();return true};
 const find=r=>{const k=r.sid?C.shotAt(r):r.i;return k>=0?(gP().shots||[])[k]:null};
 /* src: النتيجة الأصلية اللي تتشال من الانتظار بعد الحفظ */
 const put=(r,src)=>{const s=find(r),w0=gP().wid;if(!s)return false;src=src||r;
  s.dolls={a:r.a||'',b:r.b||'',poseA:r.poseA||'',poseB:r.poseB||'',mot:r.mot||'',mvEn:r.mvEn||'',state:r.state||null,vid:r.vid||null,vidOff:s.dolls&&s.dolls.vidOff,t:r.t||Date.now()/* وقت عملها في اللوحة، مش وقت وصولها */};if(r.b&&!s.fm)s.fm='end';
  const i=gP().shots.indexOf(s),df=Object.entries(r.diff||{}).filter(([k,v])=>s[k]!==v),end=async msg=>{const q=find(r);if(q&&q.dolls)q.dolls.at={cam:q.cam||'',dlens:q.dlens||'',light:q.light||'',dmove:q.dmove||''};sv();const k=r.sid?C.shotAt(r):r.i;if(k>=0)C.showShot(k);else rr();
   /* ما بنمسحش المستني وما بنقولش «اتحطت» غير لما العمل يتحفظ فعلًا */
   const t=s.dolls.t;if(await C.saved(()=>{const z=find(r);return !!z&&!!z.dolls&&z.dolls.t===t&&gP().wid===w0})){await drop(src);C.toast(msg,3500)}else{const h=src.sid?await hold(src,1):true;if(h)C.toast(gP().wid!==w0?'⚠️ العمل اتبدّل قبل ما نتأكد إن الوضعية اتحفظت. نسخة منها محفوظة لعملها':'⚠️ الوضعية اتحطت بس العمل ما اتحفظش. نسخة منها محفوظة، فضّي مساحة وافتح العمل تاني',8000)}busy=false};
  if(!df.length){end('🎬 اتحطت وضعية الدمى في لقطة '+nmS(i)+' ✓');return true}
  sv();rr();dirAsk(s,i,df,end,()=>find(r));return true};
 const later=async r=>{await hold(r,1);busy=false};
 /* اللقطة اتمسحت: هو اللي يختار */
 const lost=async r=>{const P=gP();for(let i=0;i<(P.shots||[]).length;i++)if(!P.shots[i].sid)await C.shotIds(P,i);const a=await C.askBtn((r.old?'<b>🎬 فيه وضعية قديمة ما اتسلّمتش</b>':'<b>🎬 اللقطة اللي رتّبتها اتمسحت من العمل</b>')+'<div class="m">كانت لقطة '+esc(r.lbl||String(r.i+1))+(r.desc?': '+esc(String(r.desc).slice(0,120)):'')+'. الوضعية محفوظة.</div>'+((P.shots||[]).length?'<label class="l">تحطها في لقطة تانية؟</label><select style="width:100%"><option value="">— اختار اللقطة</option>'+P.shots.map((s,i)=>'<option value="'+esc(s.sid||'')+'">لقطة '+nmS(i)+': '+esc(String(s.desc||'').slice(0,50))+(s.dolls?' (فيها وضعية)':'')+'</option>').join('')+'</select>':''),[['put','✓ حطها في اللي اخترتها','g'],['later','سيبها لبعدين'],['del','امسح الوضعية','r']]);
  if(!await alive(r)){await load();busy=false;if(a.k)C.toast('الوضعية دي اتسلّمت أو اتمسحت من تاب تاني',4000);return}
  if(a.k==='put'&&a.v){const q=Object.assign({},r,{sid:a.v,diff:{},base:''});/* بالمعرف: الترتيب ممكن يتغيّر والسؤال مفتوح */if(C.shotAt(q)>=0)return use(q,r);C.toast('⚠️ العمل اتبدّل أو اللقطة اتمسحت، فما حطيناش حاجة. الوضعية محفوظة',5000)}
  else if(a.k==='put')C.toast('اختار اللقطة الأول. الوضعية محفوظة وهسألك تاني',4500);
  if(a.k==='del'){await drop(r);C.toast('اتمسحت الوضعية');busy=false;return}
  return later(r)};
 /* بيقارن وضعية اللقطة دلوقتي باللي خرج بيها (base). اتغيّرت وهو في اللوحة؟ بيسأل */
 const use=async(r,src)=>{busy=true;src=src||r;if(!await alive(src)){await load();busy=false;return}const i=C.shotAt(r);if(i<0)return src===r?lost(r):later(src);const s=gP().shots[i],d=s.dolls,own=d&&d.t===r.t&&src===r;
  if(own&&!Object.entries(r.diff||{}).some(([k,v])=>s[k]!==v)){if(await C.saved(()=>{const k=C.shotAt(r);return k>=0&&(gP().shots[k].dolls||{}).t===r.t}))await drop(r);else await hold(r,1);busy=false;return}
  if(!own&&(r.base!==undefined?C.dollSig(d)!==r.base:d&&d.t>r.t)){const a=await C.askBtn(!d?'<b>🎬 وضعية لقطة '+nmS(i)+' اتمسحت وإنت في لوحة الإخراج</b><div class="m">ترجّعها باللي عملته في اللوحة؟</div>':'<b>🎬 لقطة '+nmS(i)+' فيها وضعية تانية</b><div class="m">'+(src===r?'اتغيّرت وإنت في لوحة الإخراج.':'إنت اخترتها مكان اللقطة اللي اتمسحت.')+' تسيب أنهي؟</div>',[['keep',!d?'سيبها ممسوحة':src===r?'سيب اللي في اللقطة، وامسح الراجعة':'سيب اللي في اللقطة','g'],['old',!d?'رجّعها':'حط الراجعة مكانها'],['','لبعدين']]);
   if(a.k==='keep'&&src===r){await drop(r);busy=false;return}if(a.k!=='old')return later(src);if(!await alive(src)){await load();busy=false;C.toast('الوضعية دي اتسلّمت أو اتمسحت من تاب تاني',4000);return}
   if(C.shotAt(r)<0){C.toast('⚠️ العمل اتبدّل أو اللقطة اتمسحت، فما حطيناش حاجة. الوضعية محفوظة',5000);return later(src)}try{PG().st.snap&&PG().st.snap('قبل تبديل وضعية الدمى',true)}catch(x){}}
  if(!put(r,src))return later(src)};
 const ready=async()=>{for(let n=0;n<50;n++){const P=gP();if(P&&P.shots)return true;await new Promise(x=>setTimeout(x,200))}return false};
 (async()=>{let r=null;try{r=JSON.parse(localStorage.getItem(RK)||'null')}catch(x){}const q=new URLSearchParams(location.search),sid=q.get('lq')||'',rid=q.get('resume')||'';
  if(sid){const u=()=>{const z=new URLSearchParams(location.search);z.delete('lq');const t=z.toString();history.replaceState(history.state,'',location.pathname+(t?'?'+t:'')+location.hash)};setTimeout(u,0)}
  if(r&&String(r.back||'').split('?')[0]!==here)r=null;await new Promise(x=>setTimeout(x,300));const ok=C._resuming?await C._resuming:true;if(!await ready()||!PG().st)return;try{await PG().st.histReady;await load()}catch(x){}
  /* رجوع من نسخة قديمة كانت بترقيم الترتيب بس */
  let old=false;if(r&&!r.sid){old=true;let n=0;while(!(gP().shots||[])[r.i]&&n++<40)await new Promise(x=>setTimeout(x,200));
   /* راجع من رحلة جديدة؟ يبقى العمل المفتوح ممكن ما يكونش بتاع النتيجة القديمة دي: هو اللي يختار */
   if(rid||!(gP().shots||[])[r.i]){busy=true;await lost(Object.assign({},r,{wid:gP().wid,sid:'old',t:r.t||1,old:1}))}else{busy=true;put(r)}}
  if(old);else if(r){let n=0;while(ok!==false&&C.shotAt(r)<0&&n++<10)await new Promise(x=>setTimeout(x,200));if(gP().wid===r.wid){await use(r)}else if(await hold(r))C.toast('🎬 وضعية لقطة '+(r.lbl||r.i+1)+(r.ttl?' من «'+r.ttl+'»':'')+' محفوظة. هتتحط لوحدها أول ما تفتح العمل ده',9000)}
  else if(sid&&ok!==false&&(!rid||gP().wid===rid)){const i=C.shotAt({wid:gP().wid,sid});if(i>=0)C.showShot(i);else C.toast('اللقطة اللي كنت فيها اتمسحت من العمل',4000)}
  /* نتيجة مستنية عملها: أول ما يتفتح */
  const pick=()=>{const P=gP();return P&&wait.find(w=>!SK.has(W.id(w))&&w.wid===P.wid)},look=()=>{if(!busy&&!document.querySelector('.askBtn,#dirAsk')){const x=pick();if(x)use(x)/* بيتأكد من المخزن الأول */}};look();setInterval(look,1500)})();
/* القديم والجديد جنب بعض: اللي ما يتعلّمش عليه بيفضل زي المكتوب، واللوحة تسكت عنه في الأمر */
 function dirAsk(s,i,df,end,find){const N={cam:'🎥 الكاميرا',dmove:'🎛️ حركة الكاميرا',dlens:'🔭 العدسة',light:'💡 الإضاءة',dur:'⏱️ المدة'},sh=(k,v)=>k==='dmove'?(C.DMOVES.find(x=>x[0]===(v||''))||[])[1]||'':k==='dlens'?(C.DLENS.find(x=>x[0]===(v||''))||[])[1]||'':k==='dur'?v+' ث':v||'';
  const o=document.createElement('div');o.id='dirAsk';o.dir='rtl';o.style.cssText='position:fixed;inset:0;z-index:98;background:#000c;display:flex;align-items:flex-end';
  o.innerHTML='<div style="background:#0f172a;border:1px solid #f5b942;border-radius:16px 16px 0 0;width:100%;max-height:85vh;overflow:auto;padding:14px;color:#fff;box-sizing:border-box"><b>🎬 لوحة الإخراج غيّرت في لقطة '+(window.__slbl?window.__slbl(i):i+1)+'</b><div style="color:#94a3b8;font-size:13px;margin:4px 0">علّم على اللي يتحدّث في اللقطة. اللي تشيل علامته بيفضل زي المكتوب.</div>'
   +df.map(([k,v])=>'<label style="display:flex;gap:10px;border-top:1px dashed #334155;padding:10px 0;font-size:14px;line-height:1.7"><input type="checkbox" data-dk="'+k+'" checked style="width:22px;height:22px;flex:none"><span><b>'+N[k]+'</b><br><s style="color:#fca5a5">'+(esc(sh(k,s[k]))||'(فاضي)')+'</s><br><span style="color:#86efac">'+esc(sh(k,v))+'</span></span></label>').join('')
   +'<button type="button" data-dgo style="width:100%;padding:13px;border:0;border-radius:12px;background:#10b981;color:#04130d;font-weight:700;font-family:inherit;font-size:15px">✓ اعتمد</button></div>';
  document.body.appendChild(o);o.querySelector('[data-dgo]').onclick=()=>{const pg=C._page;try{pg&&pg.st.snap&&pg.st.snap('قبل تحديث اللقطة من اللوحة',true)}catch(x){}
   const q=find();if(!q){o.remove();busy=false;C.toast('⚠️ العمل اتبدّل، فما حدّثناش حاجة. الوضعية محفوظة لعملها',5000);return}const no=new Set();let n=0;df.forEach(([k,v])=>{if(o.querySelector('[data-dk="'+k+'"]').checked){q[k]=v;q.mine=Object.assign({},q.mine,{[k]:1});n++}else no.add(k)});
   Object.assign(q.dolls,{noCam:no.has('cam')||no.has('dlens'),noLight:no.has('light'),noMove:no.has('dmove')});o.remove();end(n?'✓ اتحدّثت '+n+' خانة من اللوحة':'✓ الوضعية اتحطت، والخانات زي ما هي')}}
})();

/* ✨ شريط إبداع تحت الستوري بورد */
let ebOpen=false;
const ctx=P=>{const sh=P.shots||[];let t0=0;return `العمل: ${P.wname||P.title||P.bName||'بدون اسم'}\nالفكرة: ${String(P.idea||P.topic||'').slice(0,800)}\n${P.script?'السكريبت:\n'+String(P.script).slice(0,1500)+'\n':''}المقاس: ${P.aspect||''}. المدة: ${P.sec||''} ثانية.\n\nاللقطات:\n`+sh.map((s,i)=>{const a=t0;t0+=(+s.dur||0);return `لقطة ${i+1} (${a}–${t0} ث)${s.test?' [اختبار]':''}${s.fm==='end'?' [بداية ونهاية]':''}: ${s.desc||''} | الكاميرا: ${s.cam||''} | الحركة: ${s.move||''} | الإضاءة: ${s.light||''}${s.lyric?' | الكلام: '+s.lyric:''}`}).join('\n')};
const EP={
test:P=>`أنت فريق إنتاج عالمي: مخرج، ومدير تصوير، ومهندس برومبت لأدوات فيديو الذكاء الاصطناعي، ومشرف استمرارية. مبدأنا: صمّم ← اختبر ← ثبّت ← أنتج.
حدد من اللقطات دي:
1) أصعب 2 إلى 3 لقطات لازم نختبرها قبل الباقي (فيها تحوّل، أو منتج، أو وش قريب، أو حركة معقدة، أو أول ظهور لشخصية). لكل واحدة: ليه صعبة، ومعيار النجاح في سطر، والبديل لو فشلت.
2) أنهي لقطات محتاجة «بداية ونهاية» (إطار أول وإطار أخير): اللي فيها تحوّل من شكل لشكل، أو ماتش كت، أو لازم تخلص على تكوين محدد زي ظهور المنتج أو كارت النهاية. والباقي «بداية بس». ولكل لقطة بداية ونهاية اكتب آخر لحظة فيها في سطر.
وفي آخر الرد اكتب بالشكل ده بالظبط:
اختبار: 1، 4
بداية ونهاية: 2، 5
نهاية 2: وصف آخر لحظة
نهاية 5: وصف آخر لحظة

${ctx(P)}`,
lockS:P=>`أنت مدير تصوير وملوّن ومصمم إضاءة ومهندس صوت وملحن عالميين. اقترح «الشكل الثابت» للعمل ده كله عشان كل اللقطات تطلع من نفس العالم:
- لوحة ألوان من 3 إلى 5 ألوان بالاسم والكود.
- الإضاءة: المصدر والاتجاه ودرجة الحرارة بالكلفن والتباين.
- الشكل والأسلوب: نوع الصورة والعدسة وعمق الميدان والملمس والتلوين.
- الهوية الصوتية: الأجواء والمؤثرات الأساسية، واللحن المميز (3 أو 4 نوتات) والآلة.
كل بند سطر واحد محدد وقابل للتنفيذ، من غير كلام عام زي «جميل» أو «فاخر». اكتب الرد بالشكل ده بالظبط:
الألوان: ...
الإضاءة: ...
الشكل: ...
الصوت: ...

${ctx(P)}`,
cues:P=>{const L=C.lockOf(P);return `أنت مهندس صوت وملحن عالميين. اعمل جدول الصوت للعمل ده بالثانية (Sound Cue Sheet). الصوت جزء من الحكاية، مش موسيقى جاهزة بتغطي المشاهد.
${L.sound.trim()?'الهوية الصوتية المعتمدة: '+L.sound.trim()+'\n':''}المطلوب:
1) جدول: من–إلى (ثانية) | الأجواء | المؤثرات (Foley/SFX) | الموسيقى | الكلام | ملاحظة.
2) لحظة صمت واحدة على الأقل قبل أهم تحوّل، ومكانها بالثانية.
3) اللحن المميز (Motif): 3 أو 4 نوتات، والآلة، والسرعة (BPM)، وفين بيتكرر.
4) أمر Suno جاهز بالإنجليزي للموسيقى (Instrumental) بالمدة الكلية.
5) مستوى كل طبقة تقريبًا (الكلام فوق الكل).

${ctx(P)}`},
card:P=>{const L=C.lockOf(P);return `أنت مصمم جرافيك ومدير فني عالمي. صمم كارت النهاية (End Card) وأماكن اللوجو والنصوص للعمل ده، علشان تتضاف في المونتاج مش في التوليد (أدوات الفيديو بتشوّه الكتابة).
المطلوب: آخر 2 إلى 3 ثواني: التكوين، ومكان المنتج، ومكان اللوجو، والعنوان (أقل من 6 كلمات)، والدعوة للإجراء، والخط العربي المقترح، والألوان بالكود${L.palette.trim()?' (من اللوحة المعتمدة: '+L.palette.trim()+')':''}، وحركة دخول النص ومدتها، بمقاس ${P.aspect||'9:16'}. وفي الآخر أمر صورة بالإنجليزي لخلفية كارت النهاية من غير أي كتابة.

${ctx(P)}`},
critic:P=>`أنت ناقد أفلام إعلانية وعضو لجنة تحكيم في مهرجانات عالمية للأفلام القصيرة وأفلام الذكاء الاصطناعي. اتفرج على الستوري بورد ده بعين واحد بيقلّب الريلز بسرعة:
1) تقييم من 10، من غير مجاملة.
2) هل أول ثانيتين هيوقفوه؟ هل هيفهم من غير صوت؟ هل هيفتكر المنتج أو الفكرة بعد ما يخلص؟
3) أضعف نقطة وأقوى نقطة.
4) أهم 3 تعديلات بالترتيب، كل تعديل في سطر ومحدد (رقم اللقطة وإيه يتغير).
5) مخاطر التوليد (ثبات الشخصية، المنتج، الكتابة، الأيدي) وإزاي نتجنبها.

${ctx(P)}`};
const pair=(k,label)=>`<div class="pair"><button class="b bl" data-eb="${k}">📋 ${label}</button><button class="b" data-eb="${k}!" title="ابعت لتطبيق">📤</button></div>`;
C.ebdaBar=function(P){const L=C.lockOf(P),sh=P.shots||[],T=sh.map((s,i)=>s.test?i:-1).filter(i=>i>=0),ok=T.filter(i=>sh[i].done).length,E=sh.filter(s=>s.fm==='end').length;
 const stt=L.on?'<span style="color:#86efac">🔒 مثبّت</span>':T.length?(ok===T.length?'<span style="color:#fcd34d">🧪 الاختبار خلص: ثبّت</span>':'<span style="color:#7dd3fc">🧪 اختبار '+ok+'/'+T.length+'</span>'):'<span style="color:#94a3b8">لسه ما اختبرتش</span>';
 return `<details id="ebdaBar"${ebOpen?' open':''} style="margin:8px 0;border:1px solid #a78bfa;border-radius:12px;padding:8px"><summary style="font-weight:700;cursor:pointer">✨ إبداع: اختبار ← تثبيت ← إنتاج • ${stt}</summary>
 ${P.ebda?`<details style="margin-top:6px"><summary class="m">📋 خطة إبداع</summary><div style="white-space:pre-wrap;font-size:13px;line-height:1.8;margin-top:4px">${esc(P.ebda)}</div></details>`:''}
 <div class="m" style="margin-top:6px">نفّذ لقطات الاختبار الأول، ولما تنجح ثبّت الشكل وكمّل الباقي.${T.length?' لقطات الاختبار: '+T.map(i=>i+1).join('، ')+'.':''}${E?' لقطات بداية ونهاية: '+E+'.':''}</div>
 <b style="display:block;margin-top:8px">① 🧪 الاختبار والإطارات</b>${pair('test','الفريق يحدد لقطات الاختبار والإطارات')}
 <textarea id="ebTestR" rows="2" placeholder="الصق الرد هنا (اختبار: … / بداية ونهاية: …)"></textarea><button class="b g" data-eb="testApply">✓ طبّق على اللقطات</button>
 <b style="display:block;margin-top:10px">② 🔒 التثبيت (بيدخل في كل أمر صورة وفيديو)</b>${pair('lockS','الفريق يقترح الشكل الثابت')}
 <textarea id="ebLockR" rows="2" placeholder="الصق الرد هنا، أو اكتب بنفسك في الخانات تحت"></textarea><button class="b g" data-eb="lockApply">✓ املا الخانات</button>
 <label class="l">🎨 لوحة الألوان (3–5 ألوان)</label><input data-lk="palette" value="${esc(L.palette)}" placeholder="مثال: عسلي ذهبي #E8A33D، كريمي #F6EBD9، أخضر زيتوني #6B7A3A">
 <label class="l">💡 الإضاءة</label><input data-lk="light" value="${esc(L.light)}" placeholder="مثال: شمس دافئة جانبية 3200K، خلفية أغمق بدرجتين">
 <label class="l">🎬 الشكل والأسلوب</label><input data-lk="look" value="${esc(L.look)}" placeholder="مثال: سينمائي واقعي، عدسة 85مم، عمق ميدان ضحل">
 <label class="l">🎵 الهوية الصوتية واللحن المميز</label><input data-lk="sound" value="${esc(L.sound)}" placeholder="مثال: قطرات وطنين نحل، لحن 3 نوتات على هارب">
 <label style="display:flex;gap:6px;align-items:center;font-size:13px;margin-top:8px"><input type="checkbox" data-lkc="product" ${L.product?'checked':''} style="width:auto">فيه منتج أو عبوة: تتولد من غير كتابة، واللوجو يتضاف في المونتاج</label>
 <button class="b ${L.on?'':'g'}" data-eb="lock" style="width:100%;margin-top:8px">${L.on?'🔓 فك التثبيت':'🔒 ثبّت الشكل'}</button>
 <b style="display:block;margin-top:10px">③ 🎧 الصوت والتشطيب</b>${pair('cues','جدول الصوت بالثانية + اللحن')}${pair('card','كارت النهاية واللوجو (المصمم)')}${pair('critic','🧐 الناقد: تقييم من 10')}
 <textarea data-crit="1" rows="4" placeholder="الصق رد الناقد هنا عشان يفضل قدامك وإنت بتعدّل (بيتحفظ مع العمل)">${esc(P.criticR||'')}</textarea>${P.criticR?'<button class="b" data-eb="critCp" style="margin:4px 0">📋 انسخ رد الناقد</button><button class="b r" data-eb="critClr" style="margin:4px 0">🗑️ امسحه</button>':''}
 </details>`};
const _bb=C.boardBar;C.boardBar=function(P){const h=_bb(P);return h?h+C.ebdaBar(P):h};
document.addEventListener('toggle',e=>{if(e.target&&e.target.id==='ebdaBar')ebOpen=e.target.open},true);
document.addEventListener('input',e=>{if(e.target.dataset&&e.target.dataset.crit){const P=gP();if(P){P.criticR=e.target.value;sv()}return}});
document.addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.crit)rr()});
document.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.lk;if(!k)return;const P=gP();if(!P)return;C.lockOf(P)[k]=e.target.value;sv()});
document.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.lkc;if(!k)return;const P=gP();if(!P)return;C.lockOf(P)[k]=e.target.checked;sv()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-eb]');if(!b)return;const P=gP();if(!P)return;let a=b.dataset.eb;const L=C.lockOf(P),sh=P.shots||[];
 if(a==='critCp'){C.copy(P.criticR||'','اتنسخ رد الناقد ✓');return}
 if(a==='critClr'){if(!confirm('تمسح رد الناقد؟'))return;P.criticR='';sv();rr();return}
 if(a==='lock'){if(L.on){L.on=false;sv();rr();C.toast('🔓 اتفك التثبيت');return}
  if(!(L.palette+L.light+L.look).trim()){alert('اكتب الألوان أو الإضاءة أو الشكل الأول (أو خلّي الفريق يقترحهم)');return}
  const T=sh.filter(s=>s.test),d=T.filter(s=>s.done).length;if(T.length&&d<T.length&&!confirm('لقطات الاختبار لسه ما خلصتش ('+d+' من '+T.length+'). تثبّت برضه؟'))return;
  PG().st&&PG().st.snap&&PG().st.snap('قبل التثبيت',true);L.on=true;sv();rr();C.toast('🔒 اتثبت: هيدخل في كل أوامر الصور والفيديو',3500);return}
 if(a==='testApply'){const v=(document.getElementById('ebTestR')||{}).value||'';if(!v.trim()){alert('الصق الرد الأول');return}
  const lt=v.match(/^[^\n]*اختبار\s*[:：]([^\n]*)/m),le=v.match(/^[^\n]*بداية\s*و\s*نهاية\s*[:：]([^\n]*)/m);if(!lt&&!le){alert('مش لاقي سطر «اختبار:» أو «بداية ونهاية:» في الرد');return}
  PG().st&&PG().st.snap&&PG().st.snap('قبل تحديد الاختبار',true);
  if(lt){const n=nums(lt[1]);sh.forEach((s,i)=>s.test=n.includes(i+1))}
  if(le){const n=nums(le[1]);sh.forEach((s,i)=>{if(n.includes(i+1))s.fm='end';else if(s.fm==='end'&&!s.endImg)s.fm=''})}
  N(v).replace(/^[^\n\d]*نهاية\s*(\d+)\s*[:：]\s*([^\n]+)/gm,(m,k,d)=>{const s=sh[+k-1];if(s)s.endDesc=d.trim();return m});
  sv();rr();C.toast('🧪 اتحددت لقطات الاختبار والإطارات ✓',3000);return}
 if(a==='lockApply'){const v=(document.getElementById('ebLockR')||{}).value||'',g=k=>{const m=v.match(new RegExp('^[^\\n]*'+k+'\\s*[:：]\\s*([^\\n]+)','m'));return m?m[1].replace(/\*\*/g,'').trim():''};
  const o={palette:g('الألوان'),light:g('الإضاءة'),look:g('الشكل'),sound:g('الصوت')};if(!Object.values(o).some(Boolean)){alert('مش لاقي «الألوان:» أو «الإضاءة:» أو «الشكل:» أو «الصوت:» في الرد');return}
  Object.keys(o).forEach(k=>{if(o[k])L[k]=o[k]});sv();rr();C.toast('🎨 الخانات اتملت ✓ راجعها واضغط «ثبّت»',3500);return}
 const send=a.endsWith('!');if(send)a=a.slice(0,-1);if(!EP[a])return;if(!sh.length){C.toast('لسه مفيش لقطات');return}const t=EP[a](P);send?C.send(t):C.copy(t,'اتنسخ الأمر ✓ الصقه في Gemini أو ChatGPT')});

/* استلام خطة «إبداع» في أي استوديو: صفحة.html?from=ebda3 */
const _work=C.work;C.work=function(o){_work(o);if(new URLSearchParams(location.search).get('from')!=='ebda3')return;
 setTimeout(async()=>{history.replaceState(null,'',location.pathname);let H=null;try{H=JSON.parse(localStorage.getItem('hs_ebda3_go')||'null')}catch(e){}if(!H||H.ns!==o.ns)return;
  const P=o.st.get(),has=JSON.stringify(Object.assign({},P,{step:0}))!==JSON.stringify(Object.assign({},o.def,{step:0}));
  if(has&&C.leaveOk&&!(await C.leaveOk()))return;
  if(!confirm('تبدأ عمل جديد من خطة «إبداع»'+(H.name?': '+H.name:'')+'؟'+(has?'\n(الشغل الحالي هيتحفظ في سجل النسخ 🕘)':'')))return;
  if(!await C.keepOld(o.st,'قبل خطة إبداع'))return;const X=JSON.parse(JSON.stringify(o.def)),D=H.data||{};
  ['idea','topic','title','sec','aspect','kind','bName','bCat','bAudience'].forEach(k=>{if(k in o.def&&D[k]!=null&&D[k]!=='')X[k]=D[k]});
  if('script' in o.def&&!(X.script||'').trim()){const sc=C.planScript(D.plan);if(sc)X.script=sc}X.wname=H.name||'';X.lock=Object.assign({on:false},D.lock||{});X.ebda=D.plan||'';let gotShots=false;if(D.shots&&'paste' in o.def&&!(X.paste||'').trim()){X.paste=D.shots;gotShots=true}
  if(D.genre&&C.GENRES.some(g=>g[0]===D.genre))X.genre=D.genre;if(D.visual&&C.VISUALS.some(v=>v[0]===D.visual)&&'visual' in o.def)X.visual=D.visual;if(D.lang&&C.LANGS.some(v=>v[0]===D.lang)&&'lang' in o.def)X.lang=D.lang;if(D.satire&&C.SATIRE.some(v=>v[0]===D.satire)&&'satire' in o.def)X.satire=D.satire;if(D.emo)X.emo=D.emo;if(D.hook)X.hook=D.hook;
  /* الشخصيات والأماكن: مسودات في المكتبة، ومتعلّمة في العمل */
  let nc=0;const R=D.refs||{};if((R.chars||[]).length||(R.places||[]).length){try{await C.libReady()}catch(e){}
   const cast={chars:[],places:[],props:[],frames:[],ver:{}},add=(t,it,mk)=>{const nm=it.name.trim(),gt={name:nm,look:it.desc||''};let x=C.matchLib(t,gt,new Set(cast[t])).x;if(!x){x=mk(C.uniqName(t,gt),it.desc||'');C.lib[t].push(x);nc++}cast[t].push(x.id)};
   (R.chars||[]).forEach((it,i)=>add('chars',it,(n,d)=>({id:'c'+Date.now()+'_'+i,name:n,look:d,voice:'',dialect:'',tone:'',img:'',draft:true})));
   (R.places||[]).forEach((it,i)=>add('places',it,(n,d)=>({id:'p'+Date.now()+'_'+i,name:n,desc:d,img:'',draft:true})));
   if(nc)C.libSave();X.cast=cast;C._castR&&C._castR()}
  o.st.set(X);try{localStorage.removeItem('hs_ebda3_go')}catch(e){}
  o.render();C._wbar&&C._wbar();C.toast('✨ اتنقلت خطة إبداع ✓'+(gotShots?' واللقطات في خانة الرد، دوس تحويل':'')+(nc?' و'+nc+' مسودة في المكتبة (ضيف صورها)':'')+' كمّل من هنا',4500)},350)};
})();

/* ===== تحصين البرومبتات: ذيل ثابت يمنع أشهر أعطال التوليد ===== */
(function(){const C=window.CORE;if(!C||C._hard)return;C._hard=1;
const TAIL='\nقواعد ثابتة للقطة: لقطة واحدة متصلة بدون قطع ولا انتقال. نفس الوجوه والملابس والمكان من أول اللقطة لآخرها بدون أي تغيير أو تحوّل. حركة طبيعية بفيزياء واقعية وأيدي وأصابع سليمة. ممنوع أي كتابة أو شعارات أو ترجمة أو علامة مائية على الشاشة أو على العبوات.';
const KEY='قواعد ثابتة للقطة';
const f=C.fitVideo;C.fitVideo=function(t,s){let r=f(t,s);if(typeof r!=='string'||r.indexOf(KEY)>-1)return r;
 const k=r.indexOf('\n\nNegative prompt:');return k>-1?r.slice(0,k)+TAIL+r.slice(k):r+TAIL};
const g=C.fitImage;C.fitImage=function(t,a){let r=g(t,a);if(typeof r!=='string'||/no text|بدون أي كتابة|ممنوع أي كتابة/i.test(r))return r;
 return r+(C.target().i==='mj'?'':'\nممنوع أي كتابة أو شعارات أو علامة مائية. أيدي وأصابع سليمة، وجه طبيعي بدون تشوه.')};
})();

/* ===== السلسلة: استلام الكتاب الثابت + آخر لقطة من الحلقة السابقة ===== */
(function(){const C=window.CORE;if(!C||C._ser)return;C._ser=1;
const vf=C.videoFiles;C.videoFiles=async function(P,i){const sh=P.shots||[],s=sh[i];let restore=null;
 if(i===0&&P.cont&&s&&!s.img&&s.imgMode!=='new'){restore=s;s.img=P.cont}
 try{return await vf.call(C,P,i)}finally{if(restore)delete restore.img}};
const _w=C.work;C.work=function(o){_w(o);if(new URLSearchParams(location.search).get('from')!=='series')return;
 setTimeout(async()=>{history.replaceState(null,'',location.pathname);let H=null;try{H=JSON.parse(localStorage.getItem('hs_series_go')||'null')}catch(e){}if(!H||H.ns!==o.ns)return;
  const P=o.st.get(),has=JSON.stringify(Object.assign({},P,{step:0}))!==JSON.stringify(Object.assign({},o.def,{step:0}));
  if(has&&C.leaveOk&&!(await C.leaveOk()))return;
  if(!confirm('تبدأ حلقة جديدة من «'+H.name+'»؟'+(has?'\n(الشغل الحالي هيتحفظ في سجل النسخ 🕘)':'')))return;
  if(!await C.keepOld(o.st,'قبل حلقة سلسلة'))return;const X=JSON.parse(JSON.stringify(o.def)),D=H.data||{};
  if('form' in o.def)X.form='episode';
  if('series' in o.def)X.series=D.series||'';if('bible' in o.def)X.bible=D.bible||'';if('eps' in o.def)X.eps=D.eps||[];
  if('idea' in o.def)X.idea=D.idea||'';X.wname=H.name||'';X.lock=Object.assign({on:true},D.lock||{});X.cont=D.cont||'';X.contLock=!!D.contLock;
  X.cast=Object.assign({chars:[],places:[],props:[],frames:[],ver:{}},{chars:D.chars||[],places:D.places||[]});
  if('charIds' in o.def)X.charIds=(D.chars||[]).slice();
  o.st.set(X);try{localStorage.removeItem('hs_series_go')}catch(e){}
  o.render();C._wbar&&C._wbar();C.toast('🎞️ اتحمّل الكتاب الثابت والشخصيات ✓',3500)},350)};
})();

/* ================= 🖼️ الستوري بورد على مرحلتين: لوحة المشاهد ← كادرات كل مشهد ================= */
(function(){const C=window.CORE;if(!C||C._sb)return;C._sb=1;const esc=C.esc;
const PG=()=>C._page||{},gP=()=>PG().st?PG().st.get():null,sv=()=>{const g=PG();g.st&&g.st.save()},rr=()=>{const g=PG();(g.render||function(){})()};
const N=x=>String(x||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
let open=false;
/* القراية ما بتغيّرش العمل. SW للكتابة بس */const SB=P=>Object.assign({n:0,split:'',scenes:[]},P.sb||{}),SW=P=>P.sb=SB(P);
const asp=P=>{const m=N(P.aspect||'9:16').match(/(\d+)\s*:\s*(\d+)/);return m?[+m[1],+m[2]]:[9,16]};
const SUP=[[1,1],[3,4],[4,3],[9,16],[16,9],[2,3],[3,2],[4,5]];
/* أحسن شبكة: أقل خانات فاضية، والصورة كلها قريبة من مقاس بتدعمه أدوات الصور */
function grid(n,P){const [aw,ah]=asp(P);let best=null;for(let c=1;c<=n;c++){const r=Math.ceil(n/c),emp=r*c-n,ra=(c*aw)/(r*ah);
 let s=null;SUP.forEach(([x,y])=>{const d=Math.abs(Math.log(ra/(x/y)));if(!s||d<s.d)s={d,x,y}});const sc=s.d+emp*.35;if(!best||sc<best.sc)best={sc,r,c,bx:s.x,by:s.y,emp}}return best}
const nOf=P=>{const S=SB(P),k=(P.shots||[]).length;return Math.max(1,Math.min(12,+S.n||Math.min(8,Math.max(2,Math.ceil(k/2)))))};
/* توزيع اللقطات على المشاهد */
const scOf=P=>{const sh=P.shots||[];if(!sh.length||!sh.every(s=>+s.sc>0))return null;const c=[];sh.forEach((s,i)=>{if(i&&+s.sc===+sh[i-1].sc)c[c.length-1]++;else c.push(1)});return c};
function groups(P){const sh=P.shots||[],S=SB(P),st=scOf(P);let cnt=(N(S.split).match(/\d+/g)||[]).map(Number).filter(x=>x>0);
 if((!cnt.length||cnt.reduce((a,b)=>a+b,0)!==sh.length)&&st&&!+S.n)cnt=st;const n=cnt.length&&cnt.reduce((a,b)=>a+b,0)===sh.length?cnt.length:Math.min(nOf(P),sh.length||1);
 if(cnt.length!==n||cnt.reduce((a,b)=>a+b,0)!==sh.length){cnt=[];let left=sh.length;for(let k=0;k<n;k++){const v=Math.round(left/(n-k));cnt.push(v);left-=v}}
 const G=[];let i=0;cnt.forEach(v=>{G.push(Array.from({length:v},(_,j)=>i+j));i+=v});return G}
/* ---------- المشهد مربوط بلقطاته مش بمكانه ----------
   كل مشهد: {id, sh: أرقام لقطاته الثابتة (sid), crop, full, ok, sig, cs}. اتنقل؟ صورته واعتماده معاه. اتغيّر محتواه بعد الاعتماد؟ يرجع للمراجعة.
   الحالة: ok معتمد | old اتغيّر بعد الاعتماد | chk من إصدار قديم كان مربوط بالترتيب | '' لسه */
const hh=t=>{let a=0x811c9dc5,b=0x1b873593;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=Math.imul(a^c,0x01000193);b=Math.imul(b^c,0x5bd1e995)^(b>>>13)}return (a>>>0).toString(36)+(b>>>0).toString(36)+t.length};
const look=(P,i)=>{try{return typeof window.lookAt==='function'&&P===gP()?window.lookAt(i)||'':P.shots[i].look||''}catch(e){return P.shots[i].look||''}};
/* bare = من غير أرقام اللقطات، للمقارنة قبل وبعد ما ياخدوا أرقام */
const sigOf=(P,L,bare)=>hh(JSON.stringify([P.genre||'',P.visual||'',P.customVisual||'',P.aspect||'9:16',L.map(i=>{const s=P.shots[i];return [bare?'':s.sid||'',s.desc||'',s.cam||'',s.light||'',look(P,i)]})]));
/* شكل شخصيات وأماكن المشهد ده بس: الكلام واللبس في كل لقطة، والصورة المرجع نفسها، والشكل المقفول. المكتبة لسه بتتحمّل؟ '' يعني ما بنحكمش دلوقتي */
let libOk=false;C.libReady&&C.libReady().then(()=>{libOk=true;if(gP()&&(gP().sb||{}).scenes)rr()});
const imK=new Map(),im=t=>{t=String(t||'');if(!t)return '';let k=imK.get(t);if(!k){if(imK.size>80)imK.clear();k=hh(t);imK.set(t,k)}return k};
const castSig=(P,L)=>{if(!libOk||!C.lib)return '';const S=new Set();L.forEach(i=>{const r=C.shotCast(P,P.shots[i]),q=P.shots[i].sid||i;/* كل مرجع مربوط بلقطته */r.chars.forEach(c=>S.add(JSON.stringify(['c',q,c.id,who1(P,c),im(c.img)])));r.places.forEach(x=>S.add(JSON.stringify(['p',q,x.id,x.name||'',x.desc||'',x.light||'',x._ov||'',im(x.img)])))});
 return hh(JSON.stringify([[...S].sort(),C.castLost(P).map(String).sort(),C.lockTxt?C.lockTxt(P):'']))};
function view(P){const G=groups(P),S=SB(P).scenes,sh=P.shots||[],R=G.map(()=>({x:{},st:''}));
 if(!S.some(x=>x&&x.sh))G.forEach((_,k)=>{const x=S[k];if(x&&(x.crop||x.full||x.ok))R[k]={x,st:x.ok?'chk':''}});
 else{const q=[],a=new Set(),b=new Set();S.forEach((x,j)=>x&&x.sh&&G.forEach((L,k)=>{const n=L.filter(i=>sh[i].sid&&x.sh.includes(sh[i].sid)).length;if(n)q.push([n,j,k])}));q.sort((m,n)=>n[0]-m[0]||m[1]-n[1]).forEach(([,j,k])=>{if(a.has(j)||b.has(k))return;a.add(j);b.add(k);const x=S[j];let st='';if(x.ok){const c=castSig(P,G[k]);st=x.sig===sigOf(P,G[k])&&(!c||c===x.cs)?'ok':'old'}else if(x.chk)st='chk';R[k]={x,st}})}
 return R}
/* قبل أي كتابة: كل لقطة ليها رقم ثابت، والقديم اللي كان بالترتيب بيتربط بلقطاته ويتعلّم «راجعه» */
async function own(){const P0=gP(),w0=P0&&P0.wid,W=window.WF;if(W&&W.capture)try{await Promise.race([W.capture(),new Promise(r=>setTimeout(r,4000))])}catch(e){}
 const P=gP();if(!P||(w0?P.wid!==w0:P!==P0))return null;/* العمل اتبدّل وإحنا مستنيين */const u=new Set();(P.shots||[]).forEach(s=>{if(!s.sid||u.has(s.sid))s.sid=C.uid('s');u.add(s.sid)});const S=SW(P);
 if(!S.scenes.some(x=>x&&x.sh)){const G=groups(P);S.scenes=S.scenes.map((x,k)=>{if(!x||!(x.crop||x.full||x.ok))return null;const y=Object.assign({},x,{id:C.uid('c'),sh:(G[k]||[]).map(i=>P.shots[i].sid)});if(x.ok){y.ok=false;y.chk=1}return y}).filter(Boolean)}
 return P}
const idsOf=(P,k)=>(groups(P)[k]||[]).map(i=>P.shots[i].sid);
/* مكان المشهد دلوقتي بلقطاته (الترتيب ممكن يكون اتغيّر). -1 = لقطاته نفسها اتغيّرت */
const findK=(P,ids)=>{const j=JSON.stringify(ids);return groups(P).findIndex((_,k)=>JSON.stringify(idsOf(P,k))===j)};
/* بيتنده قبل أول await: بيمسك لقطات المشهد نفسها. اللي بيرجع بيقول مكانه دلوقتي، أو -1 */
const pin=(P,k)=>{const S=(groups(P)[k]||[]).map(i=>P.shots[i]),I=S.map(s=>s.sid);return Q=>S.length?findK(Q,S.map((s,j)=>I[j]||s.sid)):-1};
const same=(P,w)=>{const Q=gP();return !!Q&&Q.wid===w?Q:null};
function rec(P,k){const L=idsOf(P,k);let x=view(P)[k].x;if(!x.sh){x={id:C.uid('c')};P.sb.scenes.push(x)}P.sb.scenes.forEach(y=>{if(y!==x)y.sh=(y.sh||[]).filter(q=>!L.includes(q))});x.sh=L;return x}
/* الشخصيات من نفس محرك أوامر الفيديو (scheme.js): الملامح واللبس المختار للعمل ورأيك والثوابت والهوية */
const who1=(P,c)=>C.sch&&C.sch.castLine?C.sch.castLine(P,Object.assign({no:1},c)):c.name+': '+C.charLook(c)+((c.lock||'').trim()?' | ثوابت: '+c.lock.trim():'');
const allC=P=>(C.castChars?C.castChars(P):[]).filter(c=>c&&c.name).map((c,k)=>Object.assign({},c,{no:k+1}));
/* اسم المكان بيفضل زي ما هو حتى لو جواه اسم شخصية («صيدلية دكتور اتش») */
const tagT=(P,t)=>{t=String(t||'');if(!(C.sch&&C.sch.castLine))return t;const N=(C.castPlaces?C.castPlaces(P):[]).filter(x=>x&&x.name&&x.name.length>3).map(x=>x.name).sort((a,b)=>b.length-a.length);N.forEach((n,k)=>{t=t.split(n).join('\u0001'+k+'\u0001')});return C.sch.tagger(allC(P))(t).replace(/\u0001(\d+)\u0001/g,(m,k)=>N[+k])};
/* L = اللقطات المطلوبة، وlb بتسمّي المجموعة. سطر كل شخصية بلبسها الغالب في اللقطات دي، وأي كادر لبسه غير كده بيتكتب له سطره كامل تحت */
const castTxt=(P,L,lb)=>{const ch=allC(P),ex=[];if(!ch.length)return '';const inS=i=>{try{return new Set(C.shotCast(P,P.shots[i]).chars.map(c=>c.id))}catch(e){return null}},S=new Map(L.map(i=>[i,inS(i)]));
 const rows=ch.map(c=>{let I=L.filter(i=>!S.get(i)||S.get(i).has(c.id));if(!I.length)I=L;const M=new Map();I.forEach(i=>{const t=who1(P,C.ovd?C.ovd(P,c,P.shots[i]):c);M.has(t)?M.get(t).push(i):M.set(t,[i])});if(!M.size)return who1(P,c);
  const T=[...M].sort((a,b)=>b[1].length-a[1].length);T.slice(1).forEach(([t,i])=>ex.push('- '+lb(i,I)+': '+t));return T[0][0]});
 return 'الشخصيات (نفس الملامح واللبس المكتوب هنا في كل صورة'+(ex.length?'، ما عدا المذكور تحت «لبس مختلف»':'')+'، ولو اللبس المكتوب غير لبس الصورة المرفقة فالمكتوب هو الصح):\n'+rows.join('\n')+'\n'+(ex.length?'لبس مختلف (السطر ده هو الصح في الكادر بتاعه بس، وبيلغي السطر اللي فوق):\n'+ex.join('\n')+'\n':'')};
/* لوحة المشاهد: الكادر = مشهد. المشهد فيه لبسين؟ بنقول اللبس مع أنهي لقطة منه */
const lbBoard=P=>{const G=groups(P);return (i,all)=>G.map((g,k)=>{const a=g.filter(x=>i.includes(x)),b=g.filter(x=>all.includes(x));return !a.length?'':a.length===b.length?'كادر '+(k+1):'كادر '+(k+1)+' لو اخترت لحظة من: '+a.map(x=>'«'+tagT(P,String(P.shots[x].desc||'').trim().slice(0,60))+'»').join('، ')}).filter(Boolean).join('، ')};
const lbShot=i=>i.map(x=>'لقطة '+(x+1)).join('، '),allS=P=>(P.shots||[]).map((_,i)=>i);
const castFiles=P=>{const ch=(C.castChars?C.castChars(P):[]).filter(c=>c&&c.img),pl=(C.castPlaces?C.castPlaces(P):[]).filter(x=>x&&x.img);return [...ch.map(c=>C.dataFile(c.img,'ref-'+c.name)),...pl.map(x=>C.dataFile(x.img,'place-'+x.name))].filter(Boolean)};
const shotLine=(P,i)=>{const s=P.shots[i],l=look(P,i);return tagT(P,[s.desc,s.cam&&'الكاميرا: '+s.cam,s.light&&'الإضاءة: '+s.light,l&&'تغيير الشكل هنا: '+l].filter(Boolean).join(' | ').replace(/\s*\n+\s*/g,' / '))};
const styleTxt=P=>{const g=C.pick(C.GENRES,P.genre||'drama'),v=C.pick(C.VISUALS,P.visual||'cine'),cu=(P.customVisual||'').trim();return 'النوع: '+g[1]+' — '+g[2]+'.\nالشكل البصري: '+(cu||v[1])+' — '+(cu?'التزم بالوصف المخصص حرفيًا':v[3])+'.\n'};
const NOTXT='ممنوع أي كتابة أو حروف أو أرقام أو لوجو جوه الصورة. الشاشات منورة وفاضية، والساعات من غير أرقام.';
function boardP(P){const G=groups(P),n=G.length,g=grid(n,P);
 return `ارسم ستوري بورد سينمائي في صورة واحدة: شبكة ${g.r} صف × ${g.c} عمود، فيها ${n} كادر بالظبط وكلهم بنفس الحجم ومقاس كل كادر ${P.aspect||'9:16'}. مقاس الصورة كلها ${g.bx}:${g.by}.
الترتيب من الشمال لليمين ومن فوق لتحت، وبين كل كادر والتاني خط أبيض رفيع ثابت. في الركن الشمال اللي فوق في كل كادر رقمه بس (1، 2، 3…) في دايرة بيضا صغيرة.${g.emp?' آخر '+g.emp+' خانة تفضل بيضا فاضية.':''}
كل كادر = أهم لحظة في المشهد بتاعه:
${G.map((L,k)=>L.length===1?`كادر ${k+1}: `+shotLine(P,L[0]):`كادر ${k+1} (اختار أهم لحظة من الآتي بالترتيب):\n`+L.map(i=>'- '+shotLine(P,i)).join('\n')).join('\n')}
${styleTxt(P)}${castTxt(P,allS(P),lbBoard(P))}${C.lockTxt?C.lockTxt(P):''}نفس العالم والشكل البصري وأسلوب الألوان في كل الكادرات. الإضاءة والوقت (نهار أو ليل) زي المكتوب لكل كادر، مش موحدين على اللوحة كلها.
ممنوع أي كتابة أو حروف أو لوجو تانية غير رقم الكادر في الدايرة. الشاشات منورة وفاضية، والساعات من غير أرقام.`}
function redrawP(P,k){return `أعد رسم صورة الستوري بورد المرفقة بجودة كاملة وحادة، بنفس الشكل البصري بالظبط.
حافظ بالظبط على: التكوين، وزاوية الكاميرا، والكادر، وأماكن الشخصيات ووضعياتها، واتجاه النظر، والأشياء وأماكنها، واتجاه الإضاءة، والألوان.
${styleTxt(P)}${castTxt(P,groups(P)[k]||[],lbShot)}المقاس ${P.aspect||'9:16'}. زوّد التفاصيل بس: متضيفش ومتشيلش ومتحرّكش أي حاجة، ما عدا دايرة رقم الكادر: شيلها.
${NOTXT}`}
/* الكادرات المطلوبة لمشهد: بداية لكل لقطة، ونهاية لـ«بداية ونهاية»، والتكملة من غير صورة */
function slots(P,k){const sh=P.shots||[],out=[];(groups(P)[k]||[]).forEach(i=>{const s=sh[i];if(C.contPrev(P,i)&&C.startSrc(P,i).k!=='own')out.push({i,kind:'cont'});else out.push({i,kind:'start'});if(s.fm==='end')out.push({i,kind:'end'})});return out}
function framesP(P,k){const sh=P.shots||[],L=slots(P,k).filter(x=>x.kind!=='cont');
 return `ارسم كادرات المشهد ${k+1}، كل كادر في صورة منفصلة بجودة كاملة ومقاس ${P.aspect||'9:16'}، بالترتيب ده (صورة لكل بند، من غير ما تجمعهم في صورة واحدة):
${L.map((x,j)=>{const s=sh[x.i];return `صورة ${j+1}: لقطة ${x.i+1} (${+s.dur||4} ث) — ${x.kind==='end'?'إطار النهاية: '+tagT(P,s.endDesc||s.end||'آخر لحظة في اللقطة'):'إطار البداية: '+shotLine(P,x.i)+(s.start?' | وضع البداية: '+tagT(P,s.start):'')}`}).join('\n')}
صورة المشهد المرفقة هي المرجع: نفس المكان والإضاءة والألوان وشكل الشخصيات.
فوق كل صورة في ردك (برّه الصورة) اكتب رقمها واسمها بالظبط زي القايمة، مثلًا «صورة 1 — لقطة ${(slots(P,k).find(x=>x.kind!=='cont')||{i:0}).i+1} بداية — ${+(sh[(slots(P,k).find(x=>x.kind!=='cont')||{i:0}).i]||{}).dur||4} ث». ومتكتبش أي رقم جوه الصورة نفسها.
${styleTxt(P)}${castTxt(P,groups(P)[k]||[],lbShot)}${C.lockTxt?C.lockTxt(P):''}${NOTXT}`}
/* تقطيع اللوحة */
const loadImg=f=>new Promise((ok,no)=>{const im=new Image(),u=URL.createObjectURL(f);im.onload=()=>{ok(im)};im.onerror=no;im.src=u});
async function cut(P,f){const G=groups(P),n=G.length,g=grid(n,P),im=await loadImg(f),cw=im.width/g.c,ch=im.height/g.r,ins=.025,out=[];
 for(let k=0;k<n;k++){const r=Math.floor(k/g.c),c=k%g.c,x=c*cw+cw*ins,y=r*ch+ch*ins,w=cw*(1-2*ins),h=ch*(1-2*ins),cv=document.createElement('canvas');cv.width=Math.round(w);cv.height=Math.round(h);cv.getContext('2d').drawImage(im,x,y,w,h,0,0,cv.width,cv.height);out.push(cv.toDataURL('image/jpeg',.88))}
 return out}
/* العرض التجريبي (أنيماتك): صور اللقطات بالترتيب ومدة كل لقطة */
let anMusic=null;
function anFrames(P){const sh=P.shots||[],G=groups(P),V=view(P);return sh.map((s,i)=>{const pv=sh[i-1];let a=s.img||(pv&&pv.endImg&&C.contPrev(P,i)?pv.endImg:'')||'';if(!a){const k=G.findIndex(L=>L.includes(i)),x=k>=0?V[k].x:{};a=x.full||x.crop||''}return {i,a,b:s.fm==='end'?(s.endImg||''):'',d:Math.max(1,+s.dur||5),t:(s.desc||'').trim(),m:(s.move||'')+' '+(s.cam||'')}})}
const zoomOf=m=>/ابتعاد|يبعد|رجوع|pull|zoom ?out|dolly ?out/i.test(m)?[1.14,1]:/ثابت|static|locked/i.test(m)?[1,1.03]:/يمين|right/i.test(m)?['r']:/شمال|يسار|left/i.test(m)?['l']:[1,1.14];
function animatic(P){const F=anFrames(P);if(!F.length)return;const n=F.length,tot=F.reduce((a,f)=>a+f.d,0),st0=[];F.reduce((a,f)=>{st0.push(a);return a+f.d},0);
 const [bw,bh]=(P.aspect||'9:16').split(':').map(Number),ov=document.createElement('div');ov.id='anOv';
 ov.style.cssText='position:fixed;inset:0;background:#000;z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;direction:rtl;font-family:inherit';
 ov.innerHTML=`<div style="position:relative;overflow:hidden;background:#0b1220;aspect-ratio:${bw}/${bh};height:min(76vh,calc(92vw*${bh}/${bw}));border-radius:8px">
 <img id="anA" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">
 <img id="anB" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0">
 <div id="anT" style="position:absolute;inset:0;display:none;align-items:center;justify-content:center;padding:18px;text-align:center;font-size:15px;line-height:1.8;color:#cbd5e1"></div>
 <div id="anC" style="position:absolute;bottom:0;left:0;right:0;background:linear-gradient(transparent,rgba(0,0,0,.85));padding:10px 8px 8px;font-size:12px;line-height:1.6"></div></div>
 <div style="width:min(92vw,420px);height:5px;background:#334155;border-radius:3px;margin:10px 0 4px"><div id="anP" style="height:100%;width:0;background:#38bdf8;border-radius:3px"></div></div>
 <div id="anTm" style="font-size:12px;color:#94a3b8;margin-bottom:8px"></div>
 <div style="display:flex;gap:8px"><button class="b" id="anPause" style="margin:0">⏸ وقف</button><button class="b" id="anCap" style="margin:0">💬 الوصف</button><button class="b" id="anX" style="margin:0">✕ اقفل</button></div>`;
 document.body.appendChild(ov);
 const $=id=>ov.querySelector('#'+id),A=$('anA'),B=$('anB'),T=$('anT'),Cp=$('anC'),Pb=$('anP'),Tm=$('anTm');
 let el=0,last=performance.now(),run=true,cap=true,cur=-1,raf=0,au=null;
 if(anMusic){au=new Audio(anMusic);au.play().catch(()=>{})}
 const show=k=>{const f=F[k];cur=k;if(f.a){A.src=f.a;A.style.display='';T.style.display='none'}else{A.removeAttribute('src');A.style.display='none';T.style.display='flex';T.textContent='لقطة '+(k+1)+'\n'+(f.t||'(من غير وصف)')}
  if(f.b){B.src=f.b;B.style.display=''}else{B.removeAttribute('src');B.style.display='none'}B.style.opacity=0};
 const fmt=x=>Math.floor(x)+' ث';
 const tick=now=>{if(run){el+=(now-last)/1000}last=now;if(el>=tot){el=tot;run=false;$('anPause').textContent='↺ من الأول';if(au)au.pause()}
  let k=0;while(k<n-1&&el>=st0[k+1])k++;if(k!==cur)show(k);const f=F[k],p=Math.min(1,(el-st0[k])/f.d),z=zoomOf(f.m);
  A.style.transform=z[0]==='r'?`scale(1.12) translateX(${(-4+8*p).toFixed(2)}%)`:z[0]==='l'?`scale(1.12) translateX(${(4-8*p).toFixed(2)}%)`:`scale(${(z[0]+(z[1]-z[0])*p).toFixed(4)})`;
  if(f.b)B.style.opacity=Math.max(0,Math.min(1,(p-.55)/.35));
  Cp.style.display=cap?'':'none';Cp.textContent=`لقطة ${k+1} من ${n} • ${f.d} ث${f.t?' — '+f.t:''}`;
  Pb.style.width=(el/tot*100).toFixed(2)+'%';Tm.textContent=fmt(el)+' / '+fmt(tot);raf=requestAnimationFrame(tick)};
 const close=()=>{cancelAnimationFrame(raf);if(au){au.pause();au=null}ov.remove()};
 $('anX').onclick=close;$('anCap').onclick=()=>{cap=!cap};
 $('anPause').onclick=()=>{if(el>=tot){el=0;cur=-1;run=true;if(au){au.currentTime=0;au.play().catch(()=>{})}}else{run=!run;if(au){if(run){au.currentTime=el;au.play().catch(()=>{})}else au.pause()}}$('anPause').textContent=run?'⏸ وقف':'▶ كمّل'};
 raf=requestAnimationFrame(tick)}
const bar=function(P){const sh=P.shots||[];if(!sh.length)return '';const S=SB(P),G=groups(P),g=grid(G.length,P),V=view(P),ok=V.filter(v=>v.st==='ok').length,has=V.filter(v=>v.x.crop||v.x.full).length,rv=V.filter(v=>v.st==='old'||v.st==='chk').length;
 return `<details id="sbBar"${open?' open':''} style="margin:8px 0;border:1px solid #38bdf8;border-radius:12px;padding:8px"><summary style="font-weight:700;cursor:pointer">🖼️ الستوري بورد: المشاهد ← الكادرات • ${has?ok+'/'+G.length+' معتمد':'لسه'}${rv?' • ⚠️ '+rv+' محتاج مراجعة':''}</summary>
 <b style="display:block;margin-top:8px">🎨 النوع والشكل البصري (بيدخلوا في كل أوامر الستوري بورد)</b>
 <div class="row"><div><label class="l">النوع</label><select data-sbs="genre">${C.opts(C.GENRES,P.genre||'drama')}</select></div><div><label class="l">الشكل البصري</label><select data-sbs="visual">${C.opts(C.VISUALS.map(v=>[v[0],v[1]]),P.visual||'cine')}</select></div></div>
 <label class="l">شكل بصري مخصص (اختياري، يغلب الاختيار)</label><input data-sbs="customVisual" value="${esc(P.customVisual||'')}" placeholder="مثال: أنيمي بألوان باستيل ناعمة">
 <b style="display:block;margin-top:8px">① لوحة المشاهد (للمراجعة)</b>
 <div class="row"><div><label class="l">عدد المشاهد</label><input type="number" min="1" max="12" data-sbf="n" value="${G.length}"></div><div style="flex:2"><label class="l">لقطات كل مشهد (اختياري)</label><input data-sbf="split" value="${esc(S.split)}" placeholder="${G.map(x=>x.length).join(' ')}"></div></div>
 <div class="m">${G.map((L,k)=>'مشهد '+(k+1)+': لقطة '+(L[0]+1)+(L.length>1?'–'+(L[L.length-1]+1):'')).join(' • ')}<br>الشبكة: ${g.r}×${g.c}، والصورة كلها ${g.bx}:${g.by}.</div>
 <button class="b bl" data-sb="board" style="width:100%">📤 ابعت أمر لوحة المشاهد (ومعاه صور الشخصيات)</button>
 <label class="b" style="display:block;text-align:center;cursor:pointer">✂️ ارفع اللوحة وقطّعها<input type="file" accept="image/*" data-sbup="board" style="display:none"></label>
 ${has?`<div style="display:grid;grid-template-columns:repeat(${Math.min(4,g.c)},1fr);gap:6px;margin-top:8px">${G.map((L,k)=>{const {x,st}=V[k],im=x.full||x.crop;return `<div style="border:2px solid ${st==='ok'?'#22c55e':st?'#f59e0b':'#334155'};border-radius:8px;padding:4px;text-align:center">${im?`<img src="${im}" style="width:100%;border-radius:6px">`:'<div class="m">—</div>'}<div style="font-size:12px">مشهد ${k+1}${x.full?' 🎨':''}${st==='ok'?' ✓':st?' ⚠️':''}<br>⏱️ ${L.reduce((a,i)=>a+(+sh[i].dur||0),0)} ث</div></div>`}).join('')}</div>`:''}
 <b style="display:block;margin-top:10px">② كادرات كل مشهد (للإنتاج)</b>
 <div class="m">اعتمد المشهد، وابعت أمر كادراته مع صورته. الصور مترقمة في الأمر وفي القايمة تحت كل مشهد: ارفعهم كلهم مرة واحدة وراجع مكان كل صورة قبل الحفظ، أو اضغط على رقم صورة وارفعها لوحدها.</div>
 ${G.map((L,k)=>{const {x,st}=V[k],sl=slots(P,k),need=sl.filter(s=>s.kind!=='cont'),done=need.filter(s=>s.kind==='end'?sh[s.i].endImg:sh[s.i].img).length;return `<div style="border-top:1px solid #334155;margin-top:8px;padding-top:6px"><b>🎬 مشهد ${k+1}</b> <span class="m">⏱️ ${L.reduce((a,i)=>a+(+sh[i].dur||0),0)} ث (${need.length} صورة${sl.length>need.length?'، و'+(sl.length-need.length)+' تكملة من اللي قبلها':''} • اتحط ${done})</span>
  ${st==='old'?'<div class="m" style="color:#fcd34d">⚠️ المشهد أو شكل شخصياته اتغيّر بعد ما اعتمدت الصورة. راجعها.</div>':st==='chk'?'<div class="m" style="color:#fcd34d">⚠️ الصورة دي من إصدار أقدم كان بيربطها بالترتيب. اتأكد إنها بتاعة المشهد ده.</div>':''}<div class="row" style="margin-top:4px"><button class="b${st==='ok'?' g':''}" data-sb="ok:${k}">${st==='ok'?'✓ معتمد':st?'راجعتها، اعتمد':'اعتمد'}</button>${x.crop?`<button class="b" data-sb="redraw:${k}">🎨 أعد الرسم بجودة كاملة</button>`:''}<label class="b" style="cursor:pointer;text-align:center">📥 صورة المشهد<input type="file" accept="image/*" data-sbup="full:${k}" style="display:none"></label></div>
  <div style="font-size:12px;margin:4px 0;line-height:1.9">${sl.map((s,j)=>{if(s.kind==='cont')return `<span class="m">↪ لقطة ${s.i+1}: تكملة</span>`;const nn=need.indexOf(s)+1,okk=s.kind==='end'?sh[s.i].endImg:sh[s.i].img;return `<label style="display:inline-block;cursor:pointer;margin-left:8px">${okk?'✅':'⬜'} صورة ${nn}: لقطة ${s.i+1} ${s.kind==='end'?'نهاية':'بداية'}<input type="file" accept="image/*" data-sbup="one:${k}:${nn-1}" style="display:none"></label>`}).join(' ')}</div>
  <div class="row"><button class="b bl" data-sb="frames:${k}">🎞️ ابعت أمر الكادرات</button><label class="b g" style="cursor:pointer;text-align:center">📥 ارفع الكادرات<input type="file" accept="image/*" multiple data-sbup="frames:${k}" style="display:none"></label></div></div>`}).join('')}
 ${(()=>{const F=anFrames(P),tot=F.reduce((a,f)=>a+f.d,0),wi=F.filter(f=>f.a).length,tg=+P.sec||0;return `<b style="display:block;margin-top:10px">③ عرض تجريبي قبل التوليد</b>
 <div class="m">بيعرض صور اللقطات ورا بعض بمدة كل لقطة وحركة كاميرا بسيطة، عشان تحس بالإيقاع قبل ما تصرف رصيد الفيديو. اللقطة اللي من غير صورة بيظهر وصفها مكتوب.<br>مجموع اللقطات <b>${tot} ث</b>${tg&&Math.abs(tot-tg)>=2?` <span style="color:#f59e0b">⚠️ والمدة المطلوبة ${tg} ث</span>`:''} • فيه صور لـ ${wi} من ${F.length} لقطة.</div>
 <div class="row"><button class="b g" data-sb="anim">▶ شغّل العرض</button><label class="b" style="cursor:pointer;text-align:center">🎵 ${anMusic?'✓ الموسيقى جاهزة':'موسيقى (اختياري)'}<input type="file" accept="audio/*" data-sbup="music" style="display:none"></label></div>`})()}
 ${C.reviewUI?C.reviewUI(P):''}
 </details>`};
C.sbBar=bar;C.sbFrames=anFrames;C.sb={view,slots,boardP,framesP,groups};
C.sbStep=function(P){const sh=P.shots||[];if(!sh.length)return `<div class="c" style="border-color:#38bdf8"><h3>🖼️ الستوري بورد</h3><div class="m">لسه مفيش لقطات. الستوري بورد بيتعمل من اللقطات: اعمل التقسيم في الخطوة اللي قبل، والصق الرد في «③ اللقطات»، وارجع هنا.</div><button class="b g" data-a="go" data-i="2" style="width:100%">→ روح لـ③ اللقطات</button></div>`;
 return bar(P).replace('<details id="sbBar"','<details id="sbBar" open')+`<button class="b g" data-a="go" data-i="2" style="width:100%;margin-top:6px">▶ ارجع للقطات وابدأ التوليد (الصور اتحطت فيها)</button>`};
document.addEventListener('toggle',e=>{if(e.target&&e.target.id==='sbBar')open=e.target.open},true);
document.addEventListener('change',async e=>{const t=e.target,d=t.dataset||{};let P=gP();if(!P)return;
 if(d.sbs){P[d.sbs]=t.value;sv();if(d.sbs!=='customVisual')rr();return}
 if(d.sbf){SW(P)[d.sbf]=t.value;sv();rr();return}
 if(!d.sbup||!t.files||!t.files.length)return;const [a,k,one]=d.sbup.split(':'),fs=[...t.files].sort((x,y)=>(x.lastModified-y.lastModified)||x.name.localeCompare(y.name,undefined,{numeric:true}));t.value='';
 if(a==='music'){if(anMusic)URL.revokeObjectURL(anMusic);anMusic=URL.createObjectURL(fs[0]);rr();C.toast('🎵 الموسيقى هتشتغل مع العرض ✓');return}
 if(a==='one'){const sl=slots(P,+k).filter(s=>s.kind!=='cont')[+one];if(!sl)return;const at=C.liveShot(P.shots[sl.i]),v=await C.shrinkImg(fs[0],1024),s=at();if(!v){C.toast('الصورة ما اتقرتش');return}if(!s){C.toast(C.SWAP,6000);return}if(sl.kind==='end')s.endImg=v;else{s.img=v;s.imgMode='new'}const sid=C.sidOf(s);sv();rr();C.keepOrig([[v,{role:sl.kind,sid}]],'اتحطت صورة '+(+one+1)+' ✓');return}
 /* المشهد بيتثبّت بلقطاته قبل قراية الصورة، وبيتراجع بعدها */
 if(a==='board'){const pins=groups(P).map((_,j)=>pin(P,j)),moved=()=>groups(gP()).length!==pins.length||pins.some((f,j)=>f(gP())!==j);P=await own();if(!P){C.toast(C.SWAP,6000);return}const w=P.wid,MV='⚠️ ترتيب أو تقسيم المشاهد اتغيّر واللوحة بتترفع، فما اتحطتش. ارفعها تاني';if(moved()){C.toast(MV,6000);return}let L;try{L=await cut(P,fs[0])}catch(err){C.toast('⚠️ الصورة ما اتقرتش');return}
  P=same(P,w);if(!P){C.toast(C.SWAP,6000);return}if(moved()){C.toast(MV,6000);return}
  PG().st.snap&&PG().st.snap('قبل لوحة المشاهد',true);SW(P).scenes=L.map((im,j)=>({id:C.uid('c'),sh:idsOf(P,j),crop:im,ok:false}));sv();open=true;rr();C.toast('✂️ اتقطعت '+L.length+' صورة ✓ راجعها واعتمد',3500);return}
 if(a==='full'){const at=pin(P,+k);P=await own();if(!P){C.toast(C.SWAP,6000);return}const w=P.wid,v=await C.shrinkImg(fs[0],1024);if(!v){C.toast('الصورة ما اتقرتش');return}
  P=same(P,w);if(!P){C.toast(C.SWAP,6000);return}const q=at(P);if(q<0){C.toast('⚠️ لقطات المشهد اتغيّرت والصورة بتترفع، فما اتحطتش. ارفعها تاني',6000);return}SW(P);const x=rec(P,q);x.full=v;x.ok=false;delete x.chk;sv();rr();C.keepOrig([[v,{role:'scene',sc:x.id}]],'اتحطت صورة المشهد ✓ راجعها واعتمدها');return}
 if(a==='frames'){const at=pin(P,+k);P=await own();if(!P){C.toast(C.SWAP,6000);return}const q=at(P);if(q<0){C.toast('⚠️ المشهد اتغيّر. ارفع الكادرات تاني',5000);return}mapUp(P,q,fs)}});
/* معاينة قبل الحفظ: كل صورة قدامها لقطتها ونوعها، وبيعدّلهم بنفسه. مفيش حاجة بتتحط قبل «احفظ» */
function mapUp(P,k,fs){const wid=P.wid,sh=P.shots,need=slots(P,k).filter(s=>s.kind!=='cont').map(s=>({sid:sh[s.i].sid,kind:s.kind,had:!!(s.kind==='end'?sh[s.i].endImg:sh[s.i].img),t:'لقطة '+(s.i+1)+' '+(s.kind==='end'?'نهاية':'بداية')}));if(!need.length){C.toast('المشهد ده كله تكملة من اللي قبله، مش محتاج صور');return}
 const U=fs.map(f=>URL.createObjectURL(f)),o=document.createElement('div');o.id='sbMap';o.style.cssText='position:fixed;inset:0;z-index:99;background:#000c;display:flex;align-items:flex-end';
 o.innerHTML=`<div role="dialog" aria-label="مكان كل صورة" style="background:#0f172a;border:1px solid #38bdf8;border-radius:16px 16px 0 0;width:100%;max-height:90vh;overflow:auto;padding:14px;color:#fff"><b>🎞️ كل صورة رايحة فين؟ (مشهد ${k+1})</b><div class="m">الترتيب ده مبدئي حسب وقت الملفات. راجعه قبل الحفظ.${fs.length!==need.length?' المشهد محتاج '+need.length+' صورة وإنت رفعت '+fs.length+'.':''}</div>
 ${fs.map((f,j)=>`<div style="display:flex;gap:10px;align-items:center;border-top:1px dashed #334155;padding:8px 0;margin-top:6px"><img src="${U[j]}" alt="صورة ${j+1}" style="width:84px;height:110px;object-fit:contain;background:#0b1220;border-radius:8px;flex:none"><div style="flex:1;min-width:0"><div class="m" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(f.name)}</div><select data-mp="${j}" aria-label="مكان صورة ${j+1}"><option value="">ما تتحطش</option>${need.map((n,q)=>`<option value="${q}"${q===j?' selected':''}>${n.t}${n.had?' (هتبدّل الموجودة)':''}</option>`).join('')}</select></div></div>`).join('')}
 <div id="sbMapE" role="alert" class="m" style="color:#fca5a5"></div><button class="b g" data-mpgo style="width:100%;margin-top:8px;padding:12px">💾 احفظ في اللقطات</button><button class="b" data-mpx style="width:100%;margin-top:6px">إلغاء</button></div>`;
 const close=()=>{U.forEach(u=>URL.revokeObjectURL(u));o.remove()};
 o.onclick=async e=>{if(e.target===o||e.target.closest('[data-mpx]')){close();return}const g=e.target.closest('[data-mpgo]');if(!g)return;
  const M=[...o.querySelectorAll('[data-mp]')].map(x=>[+x.dataset.mp,x.value]).filter(x=>x[1]!==''),E=o.querySelector('#sbMapE'),dup=M.find((x,j)=>M.findIndex(y=>y[1]===x[1])!==j);
  if(dup){E.textContent='فيه صورتين رايحين لـ«'+need[+dup[1]].t+'». سيب واحدة بس.';return}if(!M.length){E.textContent='ما اخترتش مكان لأي صورة.';return}
  g.disabled=true;g.textContent='⏳ بحفظ…';const V=[];for(const [j,q] of M)V.push([need[+q],await C.shrinkImg(fs[j],1024)]);
  const Q=gP();if(!Q||Q.wid!==wid){close();C.toast(C.SWAP,6000);return}
  PG().st.snap&&PG().st.snap('قبل كادرات مشهد '+(k+1),true);let n=0;const K=[];V.forEach(([w,v])=>{const s=v&&Q.shots.find(x=>x.sid===w.sid);if(!s)return;K.push([v,{role:w.kind,sid:w.sid}]);if(w.kind==='end')s.endImg=v;else{s.img=v;s.imgMode='new'}n++});
  close();sv();rr();C.keepOrig(K,n<V.length?'⚠️ اتحطت '+n+' من '+V.length+'، والباقي ما اتقرتش أو لقطته اتمسحت':'🎞️ اتحطت '+n+' صورة في لقطات المشهد '+(k+1)+' ✓',3500)};
 document.body.appendChild(o)}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-sb]');if(!b)return;e.preventDefault();let P=gP();if(!P)return;const [a,k]=b.dataset.sb.split(':');
 if(a==='board'){C.sendPkg(boardP(P),castFiles(P));return}
 if(a==='anim'){animatic(P);return}
 if(a==='ok'){/* الاعتماد للي هو شايفه: لو المشهد اتغيّر في اللحظة دي، ما بيتعتمدش */const at=pin(P,+k),L0=groups(P)[+k]||[],g0=sigOf(P,L0,1);if(C.libReady)try{await C.libReady();libOk=true}catch(e){}if(gP()!==P)return;P=await own();if(!P)return;const k2=at(P);if(k2<0||sigOf(P,groups(P)[k2],1)!==g0){rr();C.toast('⚠️ المشهد اتغيّر. راجعه واعتمده تاني',5000);return}
  const on=view(P)[k2].st==='ok',x=rec(P,k2);delete x.chk;if(on)x.ok=false;else{x.ok=true;x.sig=sigOf(P,groups(P)[k2]);x.cs=castSig(P,groups(P)[k2])}sv();rr();return}
 const {x,st}=view(P)[+k];
 if(a==='redraw'){C.sendPkg(redrawP(P,+k),[C.dataFile(x.crop,'scene-'+(+k+1)),...castFiles(P)].filter(Boolean));return}
 if(a==='frames'){const im=x.full||x.crop;if(st!=='ok'&&!confirm(st==='old'?'المشهد اتغيّر بعد الاعتماد. تبعت أمر الكادرات بالصورة القديمة برضه؟':'المشهد لسه ما اتعتمدش. تبعت أمر الكادرات برضه؟'))return;const need=slots(P,+k).filter(s=>s.kind!=='cont');if(!need.length){C.toast('المشهد ده كله تكملة من اللي قبله، مش محتاج صور');return}
  C.sendPkg(framesP(P,+k),[im&&C.dataFile(im,'scene-'+(+k+1)),...castFiles(P)].filter(Boolean))}});
})();

/* 🎛️ لوحة المخرج لكل لقطة: حركة الكاميرا والعدسة وإحساس كل شخصية، بالاختيار مش بالكتابة */
(function(){const C=window.CORE;
C.DMOVES=[['','— زي المكتوب في اللقطة',''],['static','ثابتة تمامًا','locked-off static camera, no camera movement at all'],['push','تقرّب بطيء','slow, steady push-in toward the subject'],['pull','ابتعاد بطيء','slow pull-out away from the subject, revealing the space'],['panL','بان لليسار','slow smooth pan to the left'],['panR','بان لليمين','slow smooth pan to the right'],['tiltU','تلت لفوق','slow tilt up'],['tiltD','تلت لتحت','slow tilt down'],['track','تتبّع الشخصية','tracking shot following the subject at a steady distance'],['orbit','لفّة حوالين الشخصية','slow orbit around the subject'],['crane','رافعة لفوق','crane up rising above the scene'],['hand','محمولة بهزة خفيفة','handheld camera with subtle natural shake'],['dzoom','دولي زووم (دوخة)','dolly zoom (vertigo effect): background stretches while the subject stays the same size'],['pov','بعين الشخصية','POV shot seen through the character\'s eyes'],['top','من فوق لتحت','overhead top-down shot'],['crash','تقريب خاطف','very fast crash zoom from a wide view into one detail, ending with a small settle'],['reveal','كشف من فوق بالتدريج','overhead camera that rises slowly and gradually reveals the whole scene'],['glide','انزلاق مايل','smooth glide with a steep tilted camera angle'],['isolate','ابتعاد يعزل الشخصية','slow pull-back that leaves the subject small and alone in the frame'],['layers','طبقات بعمق','parallax camera move: foreground and background drift at different speeds']];
C.DLENS=[['','— تلقائي',''],['w24','واسعة 24مم','24mm wide-angle lens, deep perspective, everything in focus'],['n35','35مم طبيعية','35mm lens, natural perspective'],['n50','50مم زي العين','50mm lens, human-eye perspective'],['p85','85مم بورتريه وخلفية مغبشة','85mm portrait lens, shallow depth of field, soft creamy background blur'],['t135','تيلي 135مم','135mm telephoto lens, compressed background, intimate distance'],['mac','ماكرو للتفاصيل','macro lens, extreme close detail, very shallow focus']];
C.DEMO=[['','—',''],['longing','حنين وشوق','longing and quiet yearning'],['sad','حزن','sadness'],['hope','أمل','hope'],['joy','فرح','joy'],['tender','حنان','tenderness and warmth'],['regret','ندم','regret and guilt'],['fear','خوف','fear'],['anger','غضب','anger'],['surprise','مفاجأة','surprise'],['calm','هدوء','calm stillness'],['disgust','قرف','disgust']];
const en=(L,k)=>(L.find(x=>x[0]===k)||[])[2]||'';
const who=(P,s)=>{try{return (C.shotCast?C.shotCast(P,s).chars:[]).filter(c=>c&&c.name)}catch(e){return []}};
C.dirUI=function(P,s,i){const e=s.emo||{},W=who(P,s),on=s.dmove||s.dlens||Object.values(e).some(Boolean);
 return `<details style="margin-top:8px"${on?' open':''}><summary style="font-weight:700">🎛️ لوحة المخرج${on?' ✓':''}</summary>
 <div class="row"><div><label class="l">حركة الكاميرا</label><select data-si="${i}" data-sf="dmove">${C.opts(C.DMOVES.map(x=>[x[0],x[1]]),s.dmove||'')}</select></div><div><label class="l">العدسة</label><select data-si="${i}" data-sf="dlens">${C.opts(C.DLENS.map(x=>[x[0],x[1]]),s.dlens||'')}</select></div></div>
 ${W.length?`<label class="l">🎭 إحساس كل شخصية</label><div class="row" style="flex-wrap:wrap">${W.map(c=>`<div style="min-width:45%"><label class="l" style="margin:2px 0">${c.name.replace(/[<>&"]/g,'')}</label><select data-de="${i}|${c.name.replace(/["<>&|]/g,'')}">${C.opts(C.DEMO.map(x=>[x[0],x[1]]),e[c.name]||'')}</select></div>`).join('')}</div>`:'<div class="m">علّم شخصيات العمل في ① عشان تختار إحساس كل واحد.</div>'}
 <div class="m">الاختيارات دي بتدخل أمر الصورة والفيديو بالإنجليزي، وبتغلب الكلام المكتوب لو اختلفوا.</div></details>`};
C.dirTxt=function(P,s,mode){if(!s)return '';const o=[],m=en(C.DMOVES,s.dmove),l=en(C.DLENS,s.dlens),e=s.emo||{};
 if(m&&mode!=='i')o.push('CAMERA MOVEMENT (exactly this, one move only, overrides any other camera note): '+m+'.');
 if(l)o.push('LENS: '+l+'.');
 const pf=Object.entries(e).filter(([,v])=>v).map(([n,v])=>n+' — '+en(C.DEMO,v));
 if(pf.length)o.push('PERFORMANCE (show it in the eyes, mouth, brows and posture; subtle, natural, never exaggerated): '+pf.join('; ')+'.');
 return o.length?'\n'+o.join('\n'):''};
document.addEventListener('change',ev=>{const t=ev.target;if(!t.dataset||t.dataset.de==null)return;const pg=C._page;if(!pg)return;const P=pg.st.get(),[i,n]=t.dataset.de.split('|'),s=P.shots&&P.shots[+i];if(!s)return;s.emo=Object.assign({},s.emo||{});if(t.value)s.emo[n]=t.value;else delete s.emo[n];pg.st.save()});

/* ⏱️ مدد اللقطات حسب التطبيق المختار (C.durRule) */
C.durFix=function(P){const r=C.durRule();if(!r)return '';const sh=P.shots||[],mx=C.vt()[2],ok=d=>!C.durFit(d),nm=C.vt()[1],v=C.target().v;
 const bad=sh.map((s,i)=>({i,d:+s.dur||0})).filter(x=>!ok(x.d)),fix=bad.filter(x=>x.d<=mx),big=bad.filter(x=>x.d>mx),nt=sh.reduce((a,s)=>{const d=+s.dur||0;return a+(d<=mx?C.durSnap(d):d)},0);
 const sub=v==='flowo'?`<label style="display:flex;gap:8px;align-items:center;font-size:13px;margin-top:6px"><input type="checkbox" data-flowsub ${flowSubOn()?'checked':''} style="width:22px;height:22px">عندي اشتراك Google AI (اللقطة لحد 15 ث بدل 10)</label>`:'';
 const cost=sh.length&&C.flowCost(1)?`<div class="m">💰 تقدير نقط Flow لو كل لقطة نجحت من أول مرة: <b>${sh.reduce((a,s)=>a+C.flowCost(+s.dur||0),0)}</b>${v==='flowo'?' على 720p، أو <b>'+sh.reduce((a,s)=>a+C.flowCost(+s.dur||0,1),0)+'</b> على 360p':''}. السعر ممكن يتغير، راجعه في Flow.</div>`:'';
 if(!bad.length)return sub||cost?`<div class="c">${cost}${sub}</div>`:'';
 return `<div class="c" style="border-color:#f59e0b"><b>⏱️ ${C.esc(nm)}: اللقطة ${C.durText()}</b>
 <div class="m">${fix.length?'مدتها مش مظبوطة: '+fix.map(x=>'لقطة '+(x.i+1)+' ('+x.d+'ث → '+C.durSnap(x.d)+'ث)').join('، ')+'.':''}${big.length?'<br>⚠️ أطول من '+mx+' ث: '+big.map(x=>'لقطة '+(x.i+1)+' ('+x.d+'ث)').join('، ')+'. قسّم كل واحدة لقطتين'+(v==='flow'?'، أو اختار Omni Flash 1.2':'')+'.':''}${v==='flow'?'<br>اللقطة اللي هتستخدم فيها المراجع (Ingredients) لازم تبقى 8 ث.':''}${fix.length?'<br>المجموع بعد التظبيط: '+nt+' ث'+(P.sec?' (المطلوب '+P.sec+')':''):''}</div>${cost}${sub}
 ${fix.length?`<button class="b g" data-durfix="1" style="width:100%">⏱️ ظبّط المدد على ${C.esc(C.targetName())}</button>`:''}</div>`};
const flowSubOn=()=>{try{return localStorage.getItem('hs_flow_sub')==='1'}catch(e){return false}};
document.addEventListener('change',e=>{if(!e.target.hasAttribute||!e.target.hasAttribute('data-flowsub'))return;try{localStorage.setItem('hs_flow_sub',e.target.checked?'1':'0')}catch(x){}C._rerender&&C._rerender()});
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-durfix]');if(!b)return;const pg=C._page;if(!pg)return;const P=pg.st.get(),mx=C.vt()[2];pg.st.snap&&pg.st.snap('قبل تظبيط المدد',true);let n=0;(P.shots||[]).forEach(s=>{const d=+s.dur||0,k=C.durSnap(d);if(d<=mx&&k!==d){s.dur=k;n++}});pg.st.save();pg.render();C.toast('⏱️ اتظبطت '+n+' لقطة ✓ (والقديم في سجل النسخ 🕘)',3500)});
if(C.boardBar){const _bb=C.boardBar;C.boardBar=P=>C.durFix(P)+_bb(P)}
})();

/* سطر النسخة ظاهر في آخر كل صفحة */
(function(){const put=()=>{if(document.getElementById('hsVer'))return;const d=document.createElement('div');d.id='hsVer';d.style.cssText='text-align:center;font-size:12px;color:#94a3b8;padding:14px 0 calc(14px + env(safe-area-inset-bottom))';d.textContent='نسخة البرنامج: '+window.CORE.VER;document.body.appendChild(d)};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',put);else put()})();

/* 🔗 خطوة واحدة: رد التقسيم فيه اللقطات + ملفات الشخصيات والأماكن الناقصة */
(function(){const C=window.CORE;
C.splitExtra=function(P){const o=[];
 if(C.durRule&&C.durRule())o.push('⏱️ مدة كل لقطة لازم تكون '+C.durText()+' (حدود '+C.vt()[1]+')، وده يغلب أي مدة تانية مكتوبة فوق.'+(C.vt()[2]>10?' والأفضل إن اللقطة ما تزيدش عن 8 ثواني إلا لو الحركة محتاجة.':''));
 const have=[...(C.castChars?C.castChars(P):[]),...(C.castPlaces?C.castPlaces(P):[])].filter(x=>x&&x.name).map(x=>x.name);
 if(C.castXFmt)o.push(`👥 بعد آخر لقطة في ردك، اكتب ملف ثابت لكل شخصية بتظهر على الشاشة ولكل مكان تصوير${have.length?' مش موجودين في القايمة دي: '+have.join('، '):''}. ملامح محددة قابلة للرسم، وعلامة مميزة ثابتة لكل شخصية، ومن غير الكومبارس. لو مفيش جديد متكتبش الجزء ده. الشكل:\n`+C.castXFmt());
 return o.length?'\n\n'+o.join('\n\n'):''};
C.castFromReply=function(v,P){const i=v.search(/^\s*[=#*]*\s*=+\s*(شخصية|مكان)\s*=+/m);if(i<0)return {rest:v};
 const r=C.castXParse?C.castXParse(v.slice(i),P,true):null;
 if(r)setTimeout(()=>C.toast('👥 '+(r.neu?r.neu+' شخصية/مكان جديد اتضاف للمكتبة':'')+(r.neu&&r.old?' و':'')+(r.old?r.old+' موجود اتعلّم في العمل':'')+(r.linked&&r.linked.length?' • اتربط: '+r.linked.join('، '):'')+(r.renamed&&r.renamed.length?' • اتفرّق بالسن: '+r.renamed.join('، '):'')+(r.noimg?' • '+r.noimg+' من غير صورة: اعملها من ①':''),5000),1600);
 return {rest:v.slice(0,i).trim()}};

/* 🚦 قبل أوامر اللقطات: لازم الشخصيات يبقى ليها صور مرجع */
const SEL='[data-a^="shotP:"],[data-a^="imgP:"],[data-a="pkgSend"],[data-a="kfSend"],[data-a="send"],[data-fo],[data-fa]';
document.addEventListener('click',e=>{const b=e.target.closest(SEL);if(!b)return;const pg=C._page;if(!pg||!C.castChars)return;const P=pg.st.get();
 const miss=C.castChars(P).filter(c=>c&&c.name&&!c.img);if(!miss.length)return;
 const key='hs_gate_'+miss.map(c=>c.id).join(',');try{if(sessionStorage.getItem(key))return}catch(x){}
 if(confirm('⚠️ لسه من غير صورة مرجع: '+miss.map(c=>c.name).join('، ')+'.\nمن غير صورة، شكلهم هيتغير من لقطة للتانية.\n\nموافق = كمّل برضه\nإلغاء = روح اعمل صورهم في ①')){try{sessionStorage.setItem(key,'1')}catch(x){}return}
 e.preventDefault();e.stopImmediatePropagation();P.step=0;P.sendMode=false;pg.st.save();pg.render();
 setTimeout(()=>{const el=[...document.querySelectorAll('.c')].find(x=>/الشخصيات والأماكن/.test(x.textContent.slice(0,80)));el&&C.reveal(el);C.toast('🎨 اضغط 🎨 جنب كل شخصية من غير صورة، وبعدين 📷 ارفعها',5000)},120)},true);

/* حالة الشخصيات فوق اللقطات */
if(C.boardBar){const _bb=C.boardBar;C.boardBar=P=>{const h=_bb(P);if(!h)return h;const ch=(C.castChars?C.castChars(P):[]).filter(c=>c&&c.name);if(!ch.length)return h;const ok=ch.filter(c=>c.img).length;
 return `<div class="m" style="margin:6px 0;${ok<ch.length?'color:#fcd34d':''}">👥 صور الشخصيات: ${ch.map(c=>(c.img?'✅ ':'⬜ ')+c.name.replace(/[<>&]/g,'')).join(' • ')}${ok<ch.length?' — اعمل الناقص من ① قبل التوليد':''}</div>`+h}}
})();

/* 🔄 رد الفريق بيحدّث بطاقات الشخصيات والأماكن في المكتبة (مش السيناريو واللقطات بس) */
(function(){const C=window.CORE;
const CF=[['ثوابت','lock'],['IDENTITY TOKEN','dna'],['Voice','voiceEn'],['الصوت','voice'],['الأداء','tone']],PF=[['التوزيع','layout'],['الأبواب والنوافذ','doors'],['الإضاءة','light'],['الدخول والخروج','exits'],['ثابت','fixed']];
const CL={look:'الشكل',lock:'الثوابت',dna:'التوكن الإنجليزي',voice:'الصوت',voiceEn:'الصوت الإنجليزي',tone:'الأداء',desc:'الوصف',layout:'التوزيع',doors:'الأبواب والنوافذ',light:'الإضاءة',fixed:'الثابت',exits:'الدخول والخروج'};
const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
function match(list,n){list=(list||[]).filter(x=>x&&x.name);return list.find(x=>norm(x.name)===n)||list.filter(x=>n.includes(norm(x.name))||norm(x.name).includes(n)).sort((a,b)=>b.name.length-a.name.length)[0]}
C.libFromText=function(P,text){const out=[];if(!text||!C.castChars)return out;let sec='';
 String(text).split('\n').forEach(raw=>{const l=raw.replace(/\*\*/g,'').trim();if(!l)return;
  if(!/^[-•]/.test(l)){if(/الشخصيات/.test(l)&&l.length<120)sec='c';else if(/الأماكن/.test(l)&&l.length<60)sec='p';else if(/^(المقاس|لقطة|الشكل البصري)/.test(l))sec='';return}
  if(!sec)return;const b=l.replace(/^[-•]\s*/,''),k=b.indexOf(':');if(k<1)return;const name=norm(b.slice(0,k)),segs=b.slice(k+1).split(/\s\|\s/).map(s=>s.trim());
  const isC=sec==='c',x=match(isC?C.castChars(P):C.castPlaces(P),name);if(!x)return;const F=isC?CF:PF,nv={};
  segs.forEach((s,i)=>{const j=s.indexOf(':'),lab=j>0?s.slice(0,j):'',f=j>0&&(F.find(([w])=>lab.includes(w))||[])[1];
   if(f)nv[f]=s.slice(j+1).trim();else if(i===0)nv[isC?'look':'desc']=s});
  const cur=f=>f==='look'?C.charLook(x):(x[f]||''),ch=Object.keys(nv).filter(f=>nv[f]&&norm(nv[f])!==norm(cur(f)));
  if(ch.length)out.push({t:isC?'chars':'places',id:x.id,name:x.name,set:ch.reduce((o,f)=>(o[f]=nv[f],o),{}),labels:ch.map(f=>CL[f]||f)})});
 return out};
C.libSyncTxt=ch=>ch.length?'\n\n🔄 وهتتحدّث بطاقات المكتبة دي عشان الأوامر تطلع بالوصف الجديد:\n'+ch.map(c=>'• '+c.name+' ('+c.labels.join('، ')+')').join('\n'):'';
C.libSync=function(ch){if(!ch||!ch.length)return 0;ch.forEach(c=>{const x=(C.lib[c.t]||[]).find(y=>y.id===c.id);if(!x)return;Object.assign(x,c.set);x._ts=Date.now()});C.libSave();C._castR&&C._castR();return ch.length};
/* باقي الاستوديوهات اللي بتستعمل teamApply العام */
const _ta=C.teamApply;C.teamApply=(st,render)=>{const P=st.get(),v=(P.teamR||'').trim(),ch=v?C.libFromText(P,v):[];if(ch.length&&confirm('رد الفريق غيّر وصف:'+C.libSyncTxt(ch).replace(/^[^\n]*\n[^\n]*\n/,'\n')+'\n\nتحدّث بطاقاتهم في المكتبة؟')){C.libSync(ch);C.toast('🔄 اتحدّثت '+ch.length+' بطاقة في المكتبة ✓',3500)}return _ta(st,render)};
})();

/* ================= 🎬 كل عمل لوحده: وسم الأعمال، البحث بالسن، والحفظ في فولدرات على الجهاز ================= */
(function(){const C=window.CORE,KINDS=['chars','places','props','frames'];
const DIR={chars:'شخصيات',places:'أماكن',props:'حاجات',frames:'كادرات'},NONE='من غير عمل',ROOT='استوديو هشام';
C.NOWORK=NONE;
const clean=s=>String(s||'').replace(/[\\/:*?"<>|\u0000-\u001f]+/g,' ').replace(/\s+/g,' ').trim().replace(/^\.+|\.+$/g,'').slice(0,60)||'بدون اسم';
C.splitWorks=s=>[...new Set(String(s||'').split(/[،,]/).map(v=>v.trim()).filter(Boolean))];
const nameOf=P=>String((P&&(P.wname||P.title||P.bName))||'').trim();
C.workName=()=>C._castDummy||!C._castP?'':nameOf(C._castP());
C.workList=()=>{const m=new Map();KINDS.forEach(k=>(C.lib[k]||[]).forEach(x=>(x.works||[]).forEach(w=>m.set(w,(m.get(w)||0)+1))));return [...m].sort((a,b)=>a[0].localeCompare(b[0],'ar'))};
/* بيعلّم عناصر العمل الحالي باسمه. old = الاسم القديم لو المستخدم غيّر الاسم بإيده */
C.tagWorks=function(P,old){const n=nameOf(P);if(!n||!P||!P.cast)return 0;let ch=0;
 KINDS.forEach(k=>(P.cast[k]||[]).forEach(id=>{const x=(C.lib[k]||[]).find(y=>y.id===id);if(!x)return;let w=x.works||[];
  if(old&&old!==n&&w.includes(old))w=w.filter(v=>v!==old);if(!w.includes(n))w=w.concat(n);
  if(w.join('|')!==(x.works||[]).join('|')){x.works=w;x._ts=Date.now();ch++}}));
 if(ch)C.libSave();return ch};
const bind=C.bindCast;
C.bindCast=function(getP,save,render){const tag=()=>{if(!C._castDummy)C.libReady().then(()=>C.tagWorks(getP()))};
 bind(getP,function(){const r=save.apply(this,arguments);tag();return r},render);setTimeout(()=>{try{tag()}catch(e){}},0)};
let was='';
document.addEventListener('focusin',e=>{if(e.target.id==='wName')was=e.target.value.trim()});
document.addEventListener('change',e=>{if(e.target.id!=='wName'||!C._castP||C._castDummy)return;const o=was;was=e.target.value.trim();C.libReady().then(()=>C.tagWorks(C._castP(),o))});
/* الأعمال المحفوظة على الجهاز من قبل: لو عنصر من غير عمل ومستخدم في عمل ليه اسم، ياخد اسمه */
C.tagFromSaved=async function(){await C.libReady();let ch=0;const seen=new Set();
 const look=raw=>{let P;try{P=typeof raw==='string'?JSON.parse(raw):raw}catch(e){return}const n=nameOf(P);if(!n||!P.cast)return;
  KINDS.forEach(k=>(P.cast[k]||[]).forEach(id=>{const x=(C.lib[k]||[]).find(y=>y.id===id);if(!x||((x.works||[]).length&&!seen.has(id))||(x.works||[]).includes(n))return;x.works=(x.works||[]).concat(n);x._ts=Date.now();seen.add(id);ch++}))};
 try{for(let i=0;i<localStorage.length;i++){const v=localStorage.getItem(localStorage.key(i));if(v&&v[0]==='{'&&v.includes('"cast"'))look(v)}}catch(e){}
 try{for(const k of await C.idb.keys()){const v=await C.idb.get(k);if(typeof v==='string'&&v[0]==='{'&&v.includes('"cast"'))look(v)}}catch(e){}
 if(ch)C.libSave();return ch};
/* 🔎 «راجل في السبعين»: بحث بالسن والنوع في كل الأعمال */
const AN=v=>String(v||'').replace(/[ً-ْـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const DEC=[[20,'عشرين'],[30,'(?:تلاتين|ثلاثين)'],[40,'(?:اربعين|اربعيني)'],[50,'خمسين'],[60,'ستين'],[70,'سبعين'],[80,'(?:تمانين|ثمانين)']];
const decRx=s=>new RegExp('(?:^|\\s|\\()(?:ال|بال|فال|لل)?'+s+'(?:ي|يه|يات|ات)?(?=$|\\s|\\)|،|,|\\.)');
const wordAge=t=>{for(const [n,s] of DEC)if(decRx(s).test(t))return n;return null};
function ageX(x){let m=AN(x.age).match(/\d{1,3}/);if(m)return +m[0];const t=AN([x.age,x.name,x.look,x.voice].join(' '));
 m=t.match(/(\d{1,2})\s*(?:سنه|عام)/)||t.match(/(?:سن|عمر[ه]?)\D{0,6}(\d{1,2})/);if(m)return +m[1];const w=wordAge(t);if(w)return w+5;
 if(/عجوز|مسن/.test(t))return 70;if(/(^|\s)طفل/.test(t))return 8;if(/مراهق/.test(t))return 16;if(/(^|\s)(شاب|شابه)(\s|$|،)/.test(t))return 25;return null}
const FEM=/(^|\s)(امراه|مراه|ست|سيده|بنت|فتاه|شابه|طفله|عجوزه|مسنه|ام|جده|حاجه|مدام)(\s|$|،|,)/,MAL=/(^|\s)(رجل|راجل|شاب|ولد|اب|جد|عمو|عم|حاج|استاذ|شيخ)(\s|$|،|,)/;
const femOf=x=>{const t=AN([x.name,x.look,x.voice].join(' '));const f=t.search(FEM),m=t.search(MAL);return f<0?false:m<0||f<m};
C.ageQuery=function(q){const t=AN(q);let lo=null,hi=null;const d=wordAge(t),m=t.match(/(?:^|\s)(\d{2})(?:\s|$)/);
 if(d){lo=d;hi=d+9}else if(m){lo=+m[1]-+m[1]%10;hi=lo+9}else if(/عجوز|مسن/.test(t)){lo=60;hi=120}else return null;
 const male=/(^|\s)(رجل|راجل)(\s|$)/.test(t),fem=/(^|\s)(ست|امراه|سيده|عجوزه|مسنه)(\s|$)/.test(t);
 const rest=t.split(/\s+/).filter(w=>w.length>2&&!/^(رجل|راجل|ست|امراه|سيده|شخص|عنده|عندها|سنه|عام|في|من|عجوز|عجوزه|مسن|مسنه)$/.test(w)&&wordAge(w)===null&&!/^\d+$/.test(w));
 return {lo,hi,male,fem,rest}};
const query=C.libQuery;
C.libQuery=function(q){const a=C.ageQuery(q);if(!a)return query(q);
 const H=(C.lib.chars||[]).filter(x=>{const g=ageX(x);if(g===null||g<a.lo||g>a.hi)return false;const f=femOf(x);return !(a.male&&f)&&!(a.fem&&!f)})
  .map(x=>{const blob=AN([x.name,x.look,x.costume,x.features,x.tags,(x.works||[]).join(' ')].join(' '));return {t:'chars',x,ver:null,frames:C.framesOf('chars',x.id),frMatch:false,expr:false,sc:10+a.rest.filter(w=>blob.includes(w)).length}});
 return H.length?H.sort((p,r)=>r.sc-p.sc).slice(0,40):query(q)};
/* 📁 الحفظ على الجهاز */
const enc=new TextEncoder();
const LB={age:'العمر',look:'الشكل',desc:'الوصف',style:'الأسلوب البصري',voice:'الصوت',voiceEn:'Voice (EN)',tone:'النبرة',costume:'الملابس',features:'الملامح',layout:'التصميم',light:'الإضاءة',owner:'مع مين',note:'ملاحظة',tags:'كلمات البحث',op:'رأيي'};
const REFL={side:'جانبي',q34:'ثلاثة أرباع',full:'الجسم كامل',a2:'زاوية تانية',a3:'زاوية تالتة',expr:'تعبيرات'};
const dataBlob=async u=>{try{return await (await fetch(u)).blob()}catch(e){return null}};
const ext=b=>/png/.test(b.type)?'png':/webp/.test(b.type)?'webp':'jpg';
/* بيرجّع [{path:[عمل,نوع],name,blob}] */
C.workFiles=async function(only){await C.libReady();const out=[],used=new Set();let cur='';
 const push=async(path,base,e,blob)=>{if(!blob)return;let nm=base+'.'+e,k=2;while(used.has(path.join('/')+'/'+nm.toLowerCase()))nm=base+' '+(k++)+'.'+e;used.add(path.join('/')+'/'+nm.toLowerCase());out.push({path,name:nm,blob,id:cur})};
 for(const t of KINDS)for(const x of C.lib[t]||[]){cur=x.id;const W=(x.works||[]).length?x.works:[NONE];
  for(const w of W){if(only&&w!==only)continue;const p=[clean(w),clean(w)+' - '+DIR[t]],n=clean(x.name);
   if(x.img){const b=await dataBlob(x.img);await push(p,n,b?ext(b):'jpg',b)}
   for(const [k,v] of Object.entries(x.refs||{}))if(v){const b=await dataBlob(v);await push(p,n+' - '+clean(REFL[k]||k),b?ext(b):'jpg',b)}
   for(const v of x.vers||[])if(v.img){const b=await dataBlob(v.img);await push(p,n+' - '+clean(v.name),b?ext(b):'jpg',b)}
   const L=[x.name].concat(Object.entries(LB).filter(([k])=>String(x[k]||'').trim()).map(([k,l])=>l+': '+String(x[k]).trim()),(x.vers||[]).map(v=>'نسخة «'+v.name+'»: '+(v.desc||'')));
   await push(p.concat('الوصف'),n,'txt',new Blob(['﻿'+L.join('\r\n')],{type:'text/plain'}));
   if(t==='chars'&&x.hasAudio){const a=await C.idb.get('voice:'+x.id);if(a&&a.blob)await push(p,n+' - صوت',(String(a.name||'').match(/\.(\w{2,4})$/)||[0,'mp3'])[1],a.blob)}}}
 return out};
/* ملف مضغوط بسيط (من غير ضغط) بأسماء عربي */
const CRC=(()=>{const T=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;T[n]=c>>>0}return b=>{let c=0xffffffff;for(let i=0;i<b.length;i++)c=T[(c^b[i])&255]^(c>>>8);return (c^0xffffffff)>>>0}})();
C.zip=async function(files){const parts=[],cen=[];let off=0;const d=new Date(),tm=(d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1),dt=((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate();
 const rec=(size,f)=>{const a=new Uint8Array(size),v=new DataView(a.buffer);f(v,a);return a};
 for(const f of files){const nm=enc.encode(f.path.concat(f.name).join('/')),data=new Uint8Array(await f.blob.arrayBuffer()),crc=CRC(data);
  const head=(v,o)=>{v.setUint16(o,20,true);v.setUint16(o+2,0x800,true);v.setUint16(o+4,0,true);v.setUint16(o+6,tm,true);v.setUint16(o+8,dt,true);v.setUint32(o+10,crc,true);v.setUint32(o+14,data.length,true);v.setUint32(o+18,data.length,true);v.setUint16(o+22,nm.length,true)};
  parts.push(rec(30,v=>{v.setUint32(0,0x04034b50,true);head(v,4)}),nm,data);
  cen.push(rec(46,v=>{v.setUint32(0,0x02014b50,true);v.setUint16(4,20,true);head(v,6);v.setUint32(42,off,true)}),nm);off+=30+nm.length+data.length}
 const size=cen.reduce((a,p)=>a+p.length,0);
 return new Blob(parts.concat(cen,[rec(22,v=>{v.setUint32(0,0x06054b50,true);v.setUint16(8,files.length,true);v.setUint16(10,files.length,true);v.setUint32(12,size,true);v.setUint32(16,off,true)})]),{type:'application/zip'})};
const download=(blob,name)=>{const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)};
/* فولدر الجهاز (لو المتصفح بيسمح) */
let dirH=null;C.idb.get('workdir').then(h=>{dirH=h||null});
C.canFolder=()=>typeof window.showDirectoryPicker==='function';
async function allowed(h){try{const o={mode:'readwrite'};if((await h.queryPermission(o))==='granted')return true;return (await h.requestPermission(o))==='granted'}catch(e){return false}}
C.pickFolder=async function(){const h=await window.showDirectoryPicker({id:'hstudio',mode:'readwrite'});dirH=h;await C.idb.set('workdir',h);return h};
async function folder(ask){if(!C.canFolder())return null;if(dirH&&await allowed(dirH))return dirH;return ask?C.pickFolder():null}
/* أي عملية على الجهاز لها مهلة، عشان الحفظ ما يعلّقش على طول */
const limit=(p,ms)=>new Promise((ok,no)=>{const t=setTimeout(()=>no(Object.assign(new Error('الجهاز ما ردّش'),{name:'TimeoutError'})),ms||30000);p.then(v=>{clearTimeout(t);ok(v)},e=>{clearTimeout(t);no(e)})});
C.onSave=null;const tell=(i,n)=>{try{C.onSave&&C.onSave(i,n)}catch(e){}};
async function write(root,files){tell(0,files.length);let base=root.name===ROOT?root:await limit(root.getDirectoryHandle(ROOT,{create:true}));
 /* .nomedia = المعرض في أندرويد ما يعرضش صور الفولدر ده */
 let hidden=false;try{const h=await limit(base.getFileHandle('.nomedia',{create:true}));hidden=h.name==='.nomedia'}catch(e){}
 /* سجل بالملفات اللي الاستوديو كتبها: بنعدّل المتغير بس، وما بنلمسش حاجة إنت حطيتها */
 const man=(await C.idb.get('workman'))||{},old=man.root===root.name?man.files||{}:{},now=Object.assign({},old);
 const dirs=new Map();let i=0,fail=0,row=0,err=null,stuck=0;
 for(const f of files){try{let d=base,at='';for(const p of f.path){at+='/'+p;if(!dirs.has(at))dirs.set(at,await limit(d.getDirectoryHandle(p,{create:true})));d=dirs.get(at)}
   const key=f.path.concat(f.name).join('/'),sig=f.blob.size+':'+CRC(new Uint8Array(await f.blob.arrayBuffer()));
   let same=false;if(old[key]&&old[key].sig===sig){try{same=(await limit((await limit(d.getFileHandle(f.name))).getFile())).size===f.blob.size}catch(e){}}
   if(!same){const h=await limit(d.getFileHandle(f.name,{create:true})),w=await limit(h.createWritable());await limit(w.write(f.blob));await limit(w.close())}
   if(f.id)now[key]={sig,id:f.id};row=0;
   if(f.path[f.path.length-1]==='الوصف'){const up=dirs.get(f.path.slice(0,-1).map(v=>'/'+v).join(''))||base;
    let mine=false;try{const t=await limit((await limit((await limit(up.getFileHandle(f.name))).getFile())).text());mine=t.split('\r\n')[0]===(await f.blob.text()).split('\r\n')[0]}catch(e){}
    if(mine){try{await limit(up.removeEntry(f.name));delete now[f.path.slice(0,-1).concat(f.name).join('/')]}catch(e){stuck++}}}}
  catch(e){fail++;err=e;if(++row>=3)break}
  tell(++i,files.length);if(i%10===0)await C.idb.set('workman',{root:root.name,files:now})}
 await C.idb.set('workman',{root:root.name,files:now});
 if(row>=3||(fail&&fail===files.length))throw err;
 return {hidden,fail,stuck}}
/* حفظ واحد في المرة */
const queue=job=>{const p=chain.then(job);chain=p.catch(()=>{});return p};
/* ملف قديم لعنصر لسه موجود (اتنقل لعمل تاني أو اتغير اسمه) بيتشال. العنصر الممسوح من المكتبة ملفاته بتفضل */
async function prune(root,files){const man=await C.idb.get('workman');if(!man||man.root!==root.name)return 0;
 const keep=new Set(files.map(f=>f.path.concat(f.name).join('/'))),alive=new Set(files.map(f=>f.id));let n=0,stuck=0;
 const base=root.name===ROOT?root:await root.getDirectoryHandle(ROOT,{create:true});
 for(const [key,v] of Object.entries(man.files)){if(keep.has(key)||!alive.has(v.id))continue;const P=key.split('/'),name=P.pop(),D=[base];
  try{for(const p of P)D.push(await D[D.length-1].getDirectoryHandle(p));await D[D.length-1].removeEntry(name);n++;
   for(let i=P.length;i>0;i--){try{await D[i-1].removeEntry(P[i-1])}catch(e){break}}}catch(e){if(!e||e.name!=='NotFoundError'){stuck++;continue}}
  delete man.files[key]}
 await C.idb.set('workman',man);return stuck}
/* 🔄 التحديث التلقائي */
let chain=Promise.resolve(),timer=null;
const dirty=v=>{try{if(v===undefined)return !!localStorage.getItem('hs_folder_dirty');v?localStorage.setItem('hs_folder_dirty','1'):localStorage.removeItem('hs_folder_dirty')}catch(e){return false}};
function syncBtn(show){if(/walk\.html/.test(location.pathname))show=false;let b=document.getElementById('wsync');if(!show){if(b)b.remove();return}if(b)return;b=document.createElement('button');b.id='wsync';b.textContent='🔄 حدّث فولدر الاستوديو';
 b.style.cssText='position:fixed;left:12px;bottom:84px;z-index:60;background:#10b981;color:#04130d;border:0;border-radius:24px;padding:10px 14px;font-family:inherit;font-weight:700;font-size:14px;box-shadow:0 4px 14px #0008';
 b.onclick=async()=>{if(!dirH||!await allowed(dirH)){C.toast('لازم تدوس «سماح» عشان الفولدر يتحدث',5000);return}if(await C.syncFolder())C.toast('✓ فولدر الاستوديو اتحدث',4000)};document.body.appendChild(b)}
C.syncFolder=function(){return queue(async()=>{if(!C.canFolder())return false;dirH=dirH||await C.idb.get('workdir');if(!dirH)return false;
  let ok=false;try{ok=(await dirH.queryPermission({mode:'readwrite'}))==='granted'}catch(e){}
  if(!ok){syncBtn(dirty());return false}
  await C.libReady();const F=await C.workFiles(null);if(!F.length)return false;dirty(false);const r=await write(dirH,F);if(r.fail)dirty(true);else await prune(dirH,F);syncBtn(!!r.fail);return !r.fail}).catch(e=>{dirty(true);syncBtn(true);return false})};
const later=()=>{clearTimeout(timer);timer=setTimeout(()=>C.syncFolder(),1500)};
const libSave=C.libSave;C.libSave=function(){const r=libSave.apply(this,arguments);dirty(true);later();return r};
setTimeout(()=>C.libReady().then(()=>{if(dirty())later()}),0);
/* only = اسم عمل (أو NONE)، فاضي = كل الأعمال */
C.saveWork=async function(only,forceZip){
 if(!forceZip&&C.canFolder()){try{const root=await folder(true);if(root){const F=await C.workFiles(only);if(!F.length)return {n:0};const r=await queue(async()=>{const r=await write(root,F);if(!r.fail){try{r.stuck+=await prune(root,only?await C.workFiles(null):F)}catch(e){}}return r});return {n:F.length-r.fail,fail:r.fail,stuck:r.stuck,how:'folder',hidden:r.hidden,where:(root.name===ROOT?ROOT:root.name+'/'+ROOT)+(only?'/'+clean(only):'')}}}
  catch(e){if(e&&e.name==='AbortError')return null;if(dirH)throw e}}
 const F=await C.workFiles(only);if(!F.length)return {n:0};const name=(only?ROOT+' - '+clean(only):ROOT)+'.zip';download(await C.zip(F),name);return {n:F.length,how:'zip',where:name}};
/* صور التنفيذ: جوه فولدر العمل لو متاح، وإلا باسم العمل في أول اسم الملف */
const pkg=C.pkgWeb;
C.pkgWeb=async function(txt,files){const n=C.workName();if(!n)return pkg(txt,files);
 const named=files.map((f,i)=>new File([f],String(i+1).padStart(2,'0')+'-'+f.name,{type:f.type}));
 if(dirH){try{if(await allowed(dirH)){await queue(()=>write(dirH,named.map(f=>({path:[clean(n),clean(n)+' - للتنفيذ'],name:f.name,blob:f}))));await C.copy(txt,'اتنسخ الأمر ✓');C.toast('✓ الصور في '+ROOT+'/'+clean(n)+'، والأمر في الحافظة',7000);return}}catch(e){}}
 return pkg(txt,files.map(f=>new File([f],clean(n)+' - '+f.name,{type:f.type})))};
})();

/* ================= استيراد من «إبداع» ومن شخصيات أي عمل: في كل الأقسام ================= */
(function(){const C=window.CORE;
C.fromEbda3=function(){let E=null;try{E=JSON.parse(localStorage.getItem('hs_ebda3')||'null')}catch(e){}
 if(!E||!(E.plan||E.idea))return null;const P=E.plan||{order:[],sec:{}},order=P.order||[],find=rx=>{const k=order.find(x=>rx.test(x));return k?P.sec[k]:''},txt=find(/التثبيت/);
 const field=k=>{const m=String(txt||'').match(new RegExp('^[\\s\\-•]*'+k+'\\s*[:：]\\s*([^\\n]+)','m'));return m?m[1].trim():''};
 const name=String(E.wname||'').trim(),full=order.map(k=>'## '+k+'\n'+P.sec[k]).join('\n\n');
 return {name,idea:String(E.idea||'').trim(),story:[find(/الفكرة/),find(/النبضات/)].filter(Boolean).join('\n\n').slice(0,2500),plan:full?(name?'# '+name+'\n\n':'')+full:'',
  lock:{palette:field('الألوان'),light:field('الإضاءة'),look:field('الشكل'),sound:field('الصوت')},all:[E.idea,E.raw,full].join('\n')}};
/* العناصر المتسجلة باسم العمل، أو المذكورة بالاسم في الخطة */
C.addCast=function(s,work,text){let n=0;['chars','places'].forEach(t=>(C.lib[t]||[]).forEach(x=>{const nm=String(x.name||'').trim();
  if(((work&&(x.works||[]).includes(work))||(text&&nm.length>2&&text.includes(nm)))&&!s[t].includes(x.id)){s[t].push(x.id);n++}}));return n};
C.impBar=function(){const W=C.workList?C.workList():[];
 return `<div style="margin-top:8px"><button class="b" data-imp="e" style="width:100%;margin:0">✨ هات المعلومات من «إبداع»</button>${W.length?`<div style="display:flex;gap:6px;margin-top:6px"><select data-impw style="flex:1;min-width:0">${W.map(([w,c])=>`<option value="${C.esc(w)}">${C.esc(w)} (${c})</option>`).join('')}</select><button class="b" data-imp="c" style="margin:0;flex:1">⬇️ هات شخصيات وأماكن العمل</button></div>`:''}</div>`};
document.addEventListener('click',e=>{if(!e.target.closest('[data-showall]')||!C._castR)return;C._showAll=!C._showAll;C._castR()});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-imp]');if(!b||!C._castP)return;await C.libReady();const P=C._castP(),s=C.selOf(P);
 if(b.dataset.imp==='c'){const w=b.parentNode.querySelector('[data-impw]').value,n=C.addCast(s,w,'');C._castS();C._castR();C.toast(n?'✓ اتضاف للعمل '+n+' من «'+w+'»':'متعلّم عليهم كلهم بالفعل',4000);return}
 const E=C.fromEbda3();if(!E){alert('مفيش خطة في «إبداع» على الجهاز ده. افتح إبداع (أو هاتها من Drive) وبعدين ارجع هنا.');return}
 const L=Object.assign({on:false},P.lock||{}),keys=Object.keys(E.lock).filter(k=>E.lock[k]);
 const replace=!keys.some(k=>L[k]&&L[k]!==E.lock[k])||confirm('الألوان أو الإضاءة أو الأسلوب أو الصوت مكتوبين هنا. أبدّلهم باللي في إبداع'+(E.name?' («'+E.name+'»)':'')+'؟');
 let n=0;keys.forEach(k=>{if(replace||!L[k]){L[k]=E.lock[k];n++}});P.lock=L;let got=n?['الشكل الثابت']:[];
 const story=E.story||E.idea;for(const k of ['idea','topic'])if(typeof P[k]==='string'&&!P[k].trim()&&story){P[k]=story;got.push('الفكرة');break}
 if(E.plan&&!P.ebda){P.ebda=E.plan;got.push('الخطة')}
 const c=C.addCast(s,E.name,E.all);if(c)got.push(c+' شخصية/مكان');C._castS();C._castR();
 C.toast(got.length?'✓ من «'+(E.name||'إبداع')+'»: '+got.join(' + '):'مفيش جديد أجيبه من خطة إبداع',6000)});
})();

/* ---------- أوامر مشتركة: صوتيات اللقطات وحزمة النشر ---------- */
CORE.sfxPrompt=function(kind,body){return `أنت مصمم صوت ومهندس مكساج محترف لـ ${kind}. من اللقطات دي اكتب خطة الصوت لكل لقطة: (1) المؤثرات المحددة بالاسم مع توقيتها داخل اللقطة بالثواني. (2) صوت الأجواء (مكان وخلفية). (3) أين الصمت المقصود. (4) مكان دخول وخروج الموسيقى ونوعها وشدتها. (5) أولوية الصوت: الكلام فوق الموسيقى، والمؤثر ما يغطيش الجملة.\nالناتج جدول: لقطة | الثواني | مؤثر أو أجواء | كلمة البحث بالإنجليزي | أين تتحمّل (Pixabay أو Mixkit أو Freesound برخصة واضحة) | شدة الصوت.\nقواعد: لا تقترح مؤثرًا ما يخدمش الحدث على الشاشة. لا تكرر نفس المؤثر أكتر من 3 مرات إلا لو هو هوية متعمدة. اذكر الترخيص لكل مؤثر وتحقق منه قبل الاستخدام التجاري. اختم بقايمة بأهم 5 مؤثرات تتحمّل مرة واحدة وتخدم العمل كله.\n\nاللقطات:\n"""\n${body}\n"""`};
CORE.pubPack=function(kind,body){return `أنت مسؤول نشر ومحتوى محترف. لـ ${kind} ده جهّز حزمة النشر: (1) 5 عناوين بديلة بأنماط مختلفة (سؤال، رقم، غموض، فائدة، قصة) بدون كذب أو مبالغة. (2) فكرة صورة مصغرة واحدة: العنصر الرئيسي، نص من 3 كلمات كحد أقصى، التباين، وكيف تتولد في ChatGPT ثم تكتمل في Canva. (3) وصف من 3 أسطر، أول سطر منها هو الهوك. (4) 8 هاشتاجات متنوعة. (5) أول تعليق مثبّت يفتح نقاشًا. (6) أنسب وقت نشر للمنصة وليه.\nقواعد: لا ادعاءات بدون مصدر، ولا وعود طبية أو مالية، والنص بالعامية المصرية الواضحة.\n\nالعمل:\n"""\n${body}\n"""`};

/* 🧩 رد التقسيم لو التطبيق لزق البنود في سطر واحد: كل بند يرجع لسطره قبل القراءة */
window.CORE.splitInline=t=>String(t||'').replace(/(?<!حركة|زاوية|زاويه)[ \t|]+(?=(?:\*\*)?(?:رقم المشهد|الشخصيات في الكادر|حجم اللقطة|زاوية الكاميرا|حركة الكاميرا|مكان كل شخصية|النظرات|إحساس كل شخصية|الأفعال|وضع البداية|وضع النهاية|التلامس|أسئلة لهشام|(?<!رقم )المشهد|الصوت|الكاميرا|الحركة|الإضاءة|الاضاءة|تغيير الشكل|تغيير اللبس|تغيير الملامح)(?:\*\*)?[ \t]*(?:\*\*)?[ \t]*[:：])/g,'\n');

/* ✂️ أمر المونتاج لـ Claude: السكريبت واللقطات بتوقيتها وأماكن الصوت والموسيقى */
(function(){
const C=window.CORE;let cur=null;
C.CONTACTS=['mphone','mland','mloc','mfb','mig','mtt'];
C.followLines=P=>[['mfb','فيسبوك'],['mig','إنستجرام'],['mtt','تيك توك']].filter(x=>String(P[x[0]]||'').trim()).map(x=>'- '+x[1]+': '+String(P[x[0]]).trim()).join('\n');
C.contactLines=P=>[['mphone','علامة موبايل'],['mland','علامة تليفون أرضي'],['mloc','علامة موقع (دبوس خريطة)']].filter(x=>String(P[x[0]]||'').trim()).map(x=>'- '+x[1]+' وجنبها: '+String(P[x[0]]).trim()).join('\n');
C.montagePrompt=function(P){const sh=P.shots||[],pg=(location.pathname.split('/').pop()||'').replace('.html',''),song=pg==='song';
 const two=n=>String(n).padStart(2,'0'),m=Object.assign({intro:5,outro:8,theme:''},P.music||{}),total=sh.reduce((a,s)=>a+(+s.dur||0),0);
 const title=P.title||P.bOffer||P.bName||P.series||(P.topic||'').slice(0,80)||'بدون اسم';
 const script=String((song?P.lyrics:P.script)||'').trim();
 let at=0;const rows=sh.map((s,i)=>{const a=at;at+=+s.dur||0;const L=[`لقطة ${i+1} | من ${a} إلى ${at} ث | ملف الفيديو ${two(i+1)}.mp4`,`${song?'سطر الأغنية':'الكلام'}: ${s.lyric||'بدون'}`];
  [['المشهد',s.desc],['الكاميرا',s.cam],['الحركة',s.move],['الإضاءة',s.light],['المؤثرات',s.sfx]].forEach(x=>{if(x[1])L.push(x[0]+': '+x[1])});return L.join('\n')}).join('\n\n');
 const sound=song
  ?'- الأغنية.mp3 هي الصوت الأساسي. اقطع على الإيقاع، وكل لقطة تبدأ مع سطرها. اقفل صوت الفيديوهات.'
  :`- صوت الفيديوهات نفسها: لو فيه حوار متولّد جواها سيبه ومتقصوش في نص الكلمة.
- التعليق.mp3 (لو مرفوع): هو المرجع في التوقيت. حدد بداية ونهاية كل جملة من السكتات، وحط كل جملة على لقطتها حسب «الكلام» المكتوب تحتها. متغيرش سرعة الصوت.
- البداية.mp3 (لو مرفوع): أول ${m.intro} ثانية. النهاية.mp3: آخر ${m.outro} ثانية.
- الموسيقى.mp3: خلفية للباقي${m.theme?' (اللحن المميز «'+m.theme+'»)':''}. تحت الكلام واطية (حوالي -20dB) وتعلى في السكتات، وfade في الأول والآخر.`;
 return `انت المونتير بتاعي. ركّب الفيديو ده من الملفات اللي برفعها معاك، ونفّذ المونتاج بنفسك وسلّمني MP4.
العمل: ${title} | المقاس: ${P.aspect||'9:16'} | المدة المخططة: ${total} ثانية | عدد اللقطات: ${sh.length}

قبل ما تبدأ: اعرض الملفات اللي وصلتك ومدة كل واحد. لو فيه لقطة ناقصة أو مش عارف ملف هو أنهي، اسألني ومتخمنش. التوقيتات تحت تقديرية، والمعتمد هو المدة الحقيقية للملفات والتعليق.

الصوت:
${sound}
- المؤثرات اللي ليها ملفات مرفوعة تتحط في لقطتها.

الصورة: نفس درجة اللون في كل اللقطات. انت المخرج: اختار الانتقالات والحركة على حسب إحساس العمل من غير ما أسألك، وأغلبها قطع نضيف على الإيقاع، والانتقال المميز مرتين أو تلاتة بالكتير:
- حماسي أو إعلان سريع: 3 ومضات على الإيقاع، دخول بتقريب خاطف، سحبة سريعة (whip)، وتقريب خاطف جوه اللقطة في الذروة.
- سينمائي أو درامي: ذوبان، تحلل حبيبات، مرور بالأسود، وزووم بطيء داخل أو خارج.
- شرح أو منتجات: دفع من تحت، قلب بطاقة، دفع جانبي.
اكتب في جدول التوقيتات كل انتقال استعملته وليه. ${String(P.mtext||'').trim()||C.contactLines(P)||C.followLines(P)?'اكتب على الشاشة النصوص دي بالحرف ومتضيفش غيرها:\n'+String(P.mtext||'').trim()+(C.contactLines(P)?'\nبيانات التواصل في آخر لقطة، كل واحدة في سطر وجنبها أيقونتها المرسومة (مش إيموجي)، والأرقام من الشمال لليمين:\n'+C.contactLines(P):'')+(C.followLines(P)?'\nكارت «تابعونا» في آخر الفيديو، كل صفحة في سطر باسم المنصة واسم الصفحة (ولو رفعت لك أيقونات المنصات الرسمية استخدمها):\n'+C.followLines(P):'')+'\nالنص':'النص المكتوب على الشاشة مأخوذ من السكريبت بالحرف و'}بعيد عن الحواف، ومتضيفش سعر أو رقم أو ادعاء من عندك.

التسليم: الفيديو، وجدول التوقيتات النهائي، وأي حاجة ما قدرتش تظبطها أو تتأكد منها.
${script?'\nالسكريبت:\n"""\n'+script+'\n"""\n':''}
اللقطات:
${rows}`};
const _pc=C.pubCard;C.pubCard=function(P){cur=P;const card=(P.shots||[]).length?`<div class="c"><h3>✂️ المونتاج مع Claude</h3><div class="m">سمّي اللقطات 01.mp4 و02.mp4، والصوت: التعليق / الموسيقى / البداية / النهاية (أو الأغنية). ابعت الأمر في شات Claude وارفع الملفات معاه.</div><label class="l">📝 نصوص تظهر على الفيديو (سطر لكل نص، ومعاه رقم اللقطة)</label><textarea data-mtext="mtext" rows="4" placeholder="طول الفيديو: مشهد تمثيلي مولّد بالذكاء الاصطناعي&#10;لقطة 7: احجز على واتساب">${C.esc(P.mtext||'')}</textarea>${[['mphone','📱 موبايل','tel'],['mland','☎️ أرضي','tel'],['mloc','📍 العنوان أو الموقع','text'],['mfb','👍 صفحة فيسبوك','text'],['mig','📷 إنستجرام','text'],['mtt','🎵 تيك توك','text']].map(x=>`<label class="l">${x[1]} (اختياري)</label><input data-mtext="${x[0]}" inputmode="${x[2]}" value="${C.esc(P[x[0]]||'')}">`).join('')}<div class="pair"><button class="b g" data-mcmd="copy">📋 أمر المونتاج لـ Claude</button><button class="b" data-mcmd="send">📤</button></div></div>`:'';return card+_pc(P)};
document.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.mtext;if(!k||!cur)return;cur[k]=e.target.value;const br=C.CONTACTS.includes(k)&&cur.brandSel!==''&&cur.brands&&cur.brands[+cur.brandSel];if(br)br[k]=e.target.value;C._page&&C._page.st.save()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-mcmd]');if(!b||!cur)return;const t=C.montagePrompt(cur);if(b.dataset.mcmd==='send')C.sendAny(t);else C.copy(t,'اتنسخ أمر المونتاج ✓ الصقه في Claude مع الملفات')});
})();

/* 🔄 تحديث سريع: ينزّل اللي اتغير بس، ويفتح الجديد أول ما يجهز. من غير مسح النسخة المحفوظة */
window.CORE.quickUpdate=async function(say){say=say||(()=>{});try{const g=await navigator.serviceWorker.getRegistration();if(!g)throw 0;
  const done=new Promise(r=>navigator.serviceWorker.addEventListener('controllerchange',()=>r('ok'),{once:true}));
  await g.update();const w=g.installing||g.waiting;if(!w){location.reload();return}say('⏳ بينزّل اللي اتغير بس…');
  const bad=new Promise(r=>w.addEventListener('statechange',()=>{if(w.state==='redundant')r('bad')}));
  const x=await Promise.race([done,bad,new Promise(r=>setTimeout(()=>r('late'),90000))]);
  if(x==='ok'){location.reload();return}say('⚠️ التحديث ما كملش. اتأكد من النت ودوس تاني بعد دقيقة')}catch(e){say('⚠️ مفيش نت أو التحديث مش متاح دلوقتي. جرّب تاني')}};
/* أوامر اللقطة الواحدة: تغييرات المشاهد التانية ما بتدخلش فيها */
(function(){const C=window.CORE,w=C.wrapPR;C.wrapPR=function(PR,g){const r=w.apply(this,arguments);for(const k of Object.keys(PR))if(typeof PR[k]==='function'&&/^(shotP|imgP|shotEn|check|endP|imgEn|vidP)$/.test(k)){const f=PR[k];PR[k]=function(i){const q=C._ovS;try{C._ovS=(g().shots||[])[i]||q}catch(e){}try{return f.apply(this,arguments)}finally{C._ovS=q}}}return r}})();
