/* work-file.js — فتح عمل من ملف: ملف عمل منزّل من Drive (حتى لو من إيميل تاني)، أو الأعمال اللي جوه نسخة احتياطية.
   بيضيف بس: عمره ما يكتب فوق عمل موجود، ولا يمسح، ولا يبعت حاجة برّه الجهاز. */
(function(){
const C=CORE,NS=['film','ad','song','doc','montage','content'],NM={film:'أفلام',ad:'إعلانات',song:'أغاني',doc:'وثائقي',montage:'مونتاج',content:'محتوى سريع'},KIND=['chars','places','props','frames'],isO=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const clean=P=>isO(P)&&['shots','media','slides','plan'].every(k=>P[k]==null||Array.isArray(P[k])&&P[k].every(isO))&&(P.cast==null||isO(P.cast))&&(!P.wid||/^[A-Za-z0-9_-]{3,60}$/.test(P.wid));
/* القسم من أول اسم الملف زي ما Drive بيكتبه، ولو الاسم اتغيّر فمن خانات القسم نفسه */
const kind=(name,P)=>{const m=/^(film|ad|song|doc|montage|content)\b/.exec(name);return m?m[1]:'lyrics'in P?'song':'adType'in P||'bCat'in P?'ad':'edl'in P||'media'in P?'montage':'cTopic'in P||'niche'in P?'content':'topic'in P?'doc':'eps'in P||'form'in P?'film':''};
const title=P=>String(P.wname||P.title||P.bName||P.topic||P.idea||'').replace(/\s+/g,' ').trim().slice(0,60)||'بدون اسم';
const local=async(ns,w)=>{const o=await C.WK.slot(ns);return o&&o.wid===w?o:C.WK.get(ns,w)};
/* المكتبة: اللي ناقص بس، بالرقم */
const lib=async L=>{if(!isO(L))return;await C.libReady();const d={_lib:{}};for(const k of KIND)d._lib[k]=(Array.isArray(L[k])?L[k]:[]).filter(isO);C.unpackWork(d)};
async function one(name,d){const ns=kind(name,d);if(!clean(d)||!ns)throw new Error('ده مش ملف عمل من الاستوديو');const L=d._lib;delete d._lib;if(!C.hasWork(d))throw new Error('ملف العمل ده فاضي');
 if(!String(d.wname||'').trim())d.wname=(name.replace(/\.json$/i,'').replace(/^[a-z]+ - /,'').replace(/\s*\(\d+\)$/,'').trim()||title(d)).slice(0,80);
 const id=C.histPack.id(C.workSig(d));if(!d.wid)d.wid='wo'+id;let o=await local(ns,d.wid),copy=false;
 if(o&&C.workSig(o)!==C.workSig(d)){d.wid='wc'+id;d.wname=d.wname.trim()+' (من ملف)';copy=true;o=await local(ns,d.wid)}
 if(o)return {ns,wid:o.wid,name:title(o),had:1};
 if(copy)delete d._v;if(await C.WK.put(ns,d)!==true)throw new Error('مساحة الجهاز مليانة، فما اتضافش. شغلك زي ما هو');await lib(L);return {ns,wid:d.wid,name:title(d),copy,shots:(d.shots||[]).length}}
/* نسخة احتياطية: بنعرض الأعمال اللي مش عنده بس، ومن غير استرجاع */
async function many(d){if(!isO(d.keys))throw new Error('النسخة دي ناقصة');const at=Date.parse(d.at)||Date.now(),F=[],have=await C.WK.list();let had=0;
 for(const ns of NS){const L=[],im={},K=have.filter(x=>x.ns===ns).map(x=>C.WK.mark(x.P,Infinity)),o=await C.WK.slot(ns);if(o)K.push(C.WK.mark(o,Infinity));
  if(typeof d.keys['hs_'+ns]==='string')L.push({ts:at,t:d.keys['hs_'+ns]});for(const k in d.keys)if(k.startsWith('hs_work_'+ns+'_'))L.push({ts:at-1,t:d.keys[k]});C.WK.unhist(d.keys['hs_hist_'+ns],L,im);
  for(const x of C.WK.works(L,im,K)){if(!clean(x.P))continue;if(await local(ns,x.P.wid)){had++;continue}F.push(Object.assign(x,{ns}))}}
 if(!F.length)return {n:0,had};
 if(!confirm('لقيت في النسخة '+F.length+' عمل مش عندك:\n\n'+F.map(x=>'• '+title(x.P)+' ('+NM[x.ns]+((x.P.shots||[]).length?'، '+x.P.shots.length+' لقطة':'')+')').join('\n')+'\n\nأضيفهم لـ«أعمالي»؟ شغلك الحالي مش هيتغيّر.'))return {n:0,had,no:1};
 let B=null;try{B=JSON.parse(d.keys.hs_lib||'null')}catch(e){}let n=0;const use={};
 for(const x of F){if(await C.WK.put(x.ns,x.P,x.ts)!==true)throw new Error('مساحة الجهاز مليانة: اتضاف '+n+' من '+F.length+'. شغلك زي ما هو');n++;const c=isO(x.P.cast)?x.P.cast:{};for(const k of KIND)(Array.isArray(c[k])?c[k]:[]).forEach(i=>(use[k]=use[k]||new Set()).add(i))}
 if(isO(B)){const L={};for(const k of KIND)L[k]=(Array.isArray(B[k])?B[k]:[]).filter(x=>isO(x)&&use[k]&&use[k].has(x.id));await lib(L)}return {n,had}}
C.workFile=async function(f){let d;try{d=JSON.parse(await f.text())}catch(e){throw new Error('الملف ده ناقص أو تالف، أو مش ملف من الاستوديو')}
 if(!isO(d))throw new Error('ده مش ملف عمل من الاستوديو');if(d.type==='hisham-library')throw new Error('ده ملف مكتبة شخصيات، مش عمل. ارفعه من 📚 مكتبة الإنتاج');
 return d.type==='hisham-studios-backup'?many(d):one(f.name||'',d)};
})();
