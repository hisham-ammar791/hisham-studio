/* work-file.js — فتح عمل من ملف: ملف عمل منزّل من Drive (حتى لو من إيميل تاني)، أو الأعمال اللي جوه نسخة احتياطية.
   بيضيف بس: عمره ما يكتب فوق عمل موجود، ولا يمسح، ولا يبعت حاجة برّه الجهاز. */
(function(){
const C=CORE,E=C.esc,NS=['film','ad','song','doc','montage','content'],NM={film:'أفلام',ad:'إعلانات',song:'أغاني',doc:'وثائقي',montage:'مونتاج',content:'محتوى سريع'},KIND=['chars','places','props','frames'],isO=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const clean=P=>isO(P)&&['shots','media','slides','plan'].every(k=>P[k]==null||Array.isArray(P[k])&&P[k].every(isO))&&(P.cast==null||isO(P.cast))&&(!P.wid||/^[A-Za-z0-9_-]{3,60}$/.test(P.wid));
/* القسم من أول اسم الملف زي ما Drive بيكتبه، ولو الاسم اتغيّر فمن خانات القسم نفسه */
const kind=(name,P)=>{const m=/^(film|ad|song|doc|montage|content)\b/.exec(name);return m?m[1]:'lyrics'in P?'song':'adType'in P||'bCat'in P?'ad':'edl'in P||'media'in P?'montage':'cTopic'in P||'niche'in P?'content':'topic'in P?'doc':'eps'in P||'form'in P?'film':''};
const title=P=>String(P.wname||P.title||P.bName||P.topic||P.idea||'').replace(/\s+/g,' ').trim().slice(0,60)||'بدون اسم',text=P=>String(P.script||P.lyrics||P.idea||P.topic||P.brief||''),shots=P=>(P.shots||[]).length;
const local=async(ns,w)=>{const o=await C.WK.slot(ns);return o&&o.wid===w?o:C.WK.get(ns,w)};
/* كل اللي على الجهاز في القسم ده، كامل */
const mine=async ns=>{const o=await C.WK.slot(ns),L=o&&C.hasWork(o)?[o]:[];for(const x of await C.WK.list())if(x.ns===ns&&!(o&&o.wid===x.wid)){const P=await C.WK.get(ns,x.wid);if(P)L.push(P)}for(const x of await C.WK.olds(ns))if(!L.some(p=>p.wid===x.wid)){const P=await C.WK.get(ns,x.wid);if(P)L.push(P)}return L};
const freeId=async(ns,id)=>{let w=id;for(let i=2;await local(ns,w);i++)w=id+'-'+i;return w};
/* المكتبة: اللي ناقص بس، بالرقم */
const lib=async L=>{if(!isO(L))return;await C.libReady();const d={_lib:{}};for(const k of KIND)d._lib[k]=(Array.isArray(L[k])?L[k]:[]).filter(isO);C.unpackWork(d)};
/* ---------- ملفات العمل اللي مش بتيجي معاه (فيديو، صوت، تسجيل) ----------
   بنسجّل أرقامها، والكارت بيقول الناقص لحد ما ترجع على الجهاز فعلًا */
const MK='hs_wmiss',needs=P=>{const o=[];(P.media||[]).forEach(m=>{if(m.id)o.push([/^wf:/.test(m.id)?m.id:'hs_media_'+m.id,String(m.name||'ملف مونتاج').slice(0,60)])});(P.shots||[]).forEach((s,i)=>{if(s.okVid&&typeof s.okVid==='string')o.push(['wf:'+s.okVid,'فيديو لقطة '+(i+1)]);if(s.vrec&&s.vrec.id)o.push(['vrec:'+s.vrec.id,'تسجيل صوت لقطة '+(i+1)])});return o};
const lost=async P=>{const N=needs(P);if(!N.length)return [];const K=new Set(await C.idb.keys());if(window.WF&&WF.allFiles)try{(await WF.allFiles()).forEach(f=>K.add('wf:'+f.id))}catch(e){C.log('wf files',e)}return N.filter(x=>!K.has(x[0]))};
const note=(w,l)=>{if(!l.length)return;try{const m=JSON.parse(localStorage.getItem(MK)||'{}')||{};m[w]=l;localStorage.setItem(MK,JSON.stringify(m))}catch(e){C.log('wmiss',e)}};
const names=l=>l.slice(0,4).map(x=>x[1]).join('، ')+(l.length>4?' و'+(l.length-4)+' كمان':'');
async function one(name,d){const ns=kind(name,d);if(!clean(d)||!ns)throw new Error('ده مش ملف عمل من الاستوديو');const L=d._lib;delete d._lib;if(!C.hasWork(d))throw new Error('ملف العمل ده فاضي');
 if(!String(d.wname||'').trim())d.wname=(name.replace(/\.json$/i,'').replace(/^[a-z]+ - /,'').replace(/\s*\(\d+\)$/,'').trim()||title(d)).slice(0,80);
 const nm=d.wname.trim(),has=(await mine(ns)).find(p=>C.WK.eq(p,d)||C.WK.eq(p,Object.assign({},d,{wname:nm+' (من ملف)'})));if(has)return {ns,wid:has.wid||'',name:title(has),had:1};
 const id=C.histPack.id(C.workSig(d));let copy=false;if(!d.wid)d.wid=await freeId(ns,'wo'+id);else if(await local(ns,d.wid)){d.wid=await freeId(ns,'wc'+id);d.wname=nm+' (من ملف)';delete d._v;copy=true}
 const miss=await lost(d);if(await C.WK.put(ns,d)!==true)throw new Error('مساحة الجهاز مليانة، فما اتضافش. شغلك زي ما هو');note(d.wid,miss);await lib(L);return {ns,wid:d.wid,name:title(d),copy,shots:shots(d),miss:miss.length?names(miss):'',missN:miss.length}}
/* ---------- نسخة احتياطية: يختار بنفسه، ومن غير استرجاع ---------- */
/* أول فرق في النص: كام حرف حواليه من الناحيتين */
const diff=(a,b)=>{const x=text(a),y=text(b);if(x===y)return shots(a)!==shots(b)?'النص واحد، وعدد اللقطات مختلف':'النص واحد، والفرق في اللقطات أو الصور أو الإعدادات';let i=0;while(i<x.length&&x[i]===y[i])i++;const c=s=>(i>18?'…':'')+(s.slice(Math.max(0,i-18),i+42).replace(/\s+/g,' ').trim()||'(النص خلص)');return 'أول فرق في النص. عندك: «'+c(x)+'» — في النسخة: «'+c(y)+'»'};
const day=t=>t?new Date(t).toLocaleString('ar-EG',{dateStyle:'short',timeStyle:'short'}):'';
function sheet(F,d,had){return new Promise(ok=>{const o=document.createElement('div');o.id='wfPick';o.style.cssText='position:fixed;inset:0;z-index:9000;background:#000c;display:flex;align-items:flex-end';
 const row=(x,i)=>`<label style="display:flex;gap:10px;align-items:flex-start;border-top:1px solid #26344f;padding:12px 0"><input type="checkbox" data-i="${i}" ${x.on?'checked':''} style="width:24px;height:24px;flex:none;margin-top:2px"><span style="min-width:0;overflow-wrap:anywhere"><b>${E(title(x.P))}</b><span style="display:block;font-size:13px;color:#a9b6c9;line-height:1.7">${NM[x.ns]}${shots(x.P)?' • '+shots(x.P)+' لقطة':''}${x.ts?' • '+day(x.ts):''}${x.sib?'<br>🕘 نسخة تانية بنفس الاسم، محتواها مختلف'+(text(x.P)?'. آخرها: «…'+E(text(x.P).replace(/\s+/g,' ').trim().slice(-50))+'»':''):''}${x.cur?'<br><span style="color:#fcd34d">⚠️ عندك نفس العمل بمحتوى مختلف ('+(shots(x.cur)||'من غير')+' لقطة عندك). '+E(diff(x.cur,x.P))+'</span>':''}${x.miss.length?'<br><span style="color:#fca5a5">📁 مش هييجي معاه: '+E(names(x.miss))+'</span>':''}</span></span></label>`;
 const wf=d.man&&+d.man.workFiles||0;
 o.innerHTML=`<div role="dialog" aria-modal="true" aria-label="أعمال النسخة الاحتياطية" style="background:#0f172a;border:1px solid #38bdf8;border-radius:16px 16px 0 0;width:100%;max-height:88vh;overflow:auto;padding:16px;color:#fff"><b style="font-size:18px">📦 أعمال النسخة${d.at?' ('+day(d.at)+')':''}</b><p style="font-size:14px;color:#a9b6c9;line-height:1.8;margin:6px 0 10px">علّم على اللي عايز تضيفه. كل واحد بيتضاف كعمل لوحده، وشغلك الحالي مش هيتغيّر.${had?' وفيه '+had+' عمل موجود عندك بنفس المحتوى.':''}${wf?' النسخة دي مفيهاش ملفات «ملفات الأعمال» ('+wf+' ملف وقتها): الإضافة بترجّع النص واللقطات وصورها والشخصيات.':''}</p>${F.map(row).join('')}
 <button type="button" class="b" data-k="go" style="width:100%;margin-top:12px;font:inherit;font-size:17px;font-weight:700;padding:14px;border-radius:14px;border:0;background:#10b981;color:#04130d">ضيف اللي علّمت عليه</button><button type="button" class="b" data-k="x" style="width:100%;margin-top:8px;font:inherit;font-size:15px;padding:12px;border-radius:14px;border:1px solid #33456a;background:#1b2740;color:#e5e7eb">إلغاء</button></div>`;
 document.body.appendChild(o);o.onclick=e=>{const b=e.target.closest('[data-k]');if(e.target!==o&&!b)return;const L=b&&b.dataset.k==='go'?[...o.querySelectorAll('[data-i]:checked')].map(c=>F[+c.dataset.i]):null;o.remove();ok(L)}})}
async function many(d){if(!isO(d.keys))throw new Error('النسخة دي ناقصة');const at=Date.parse(d.at)||0,F=[];let had=0;
 for(const ns of NS){const L=[],im={},K=d.keys,js=k=>{try{return JSON.parse(K[k]||'null')}catch(e){return null}},open=js('hs_'+ns),pre='hs_work_'+ns+'_';
  /* نفس العمل مفتوح ومحفوظ: الأحدث فيهم */
  for(const k in K)if(k.startsWith(pre)){const P=js(k);if(!P)continue;const nw=open&&open.wid===P.wid&&C.ver.cmp(open,P)==='older';L.push({ts:at+(nw?1:-1),t:K[k]})}
  if(typeof K['hs_'+ns]==='string')L.push({ts:at,t:K['hs_'+ns]});C.WK.unhist(K['hs_hist_'+ns],L,im);Object.assign(im,(js('hs_oldw_'+ns+'.i')||{}).imgs||{});C.WK.unhist(K['hs_oldw_'+ns],L,im);
  const W=C.WK.works(L,im).filter(x=>clean(x.P));if(!W.length)continue;const M=await mine(ns),S=new Set();
  for(const x of W){const q=Object.assign({},x.P,{wname:title(x.P)+' (من النسخة)'});if(M.some(p=>C.WK.eq(p,x.P)||C.WK.eq(p,q))){had++;S.add(title(x.P));continue}
   const t=title(x.P);x.ns=ns;x.cur=x.P.wid&&M.find(p=>p.wid===x.P.wid)||null;x.sib=!!x.old&&S.has(t);x.on=!x.cur&&!x.sib;S.add(t);x.miss=await lost(x.P);F.push(x)}}
 if(!F.length)return {n:0,had};const go=await sheet(F,d,had);if(!go||!go.length)return {n:0,had,no:1};
 let B=null;try{B=JSON.parse(d.keys.hs_lib||'null')}catch(e){}let n=0,mn=0;const use={};
 for(const x of go){const P=x.P,id=C.histPack.id(C.workSig(P));if(x.cur){P.wid=await freeId(x.ns,'wc'+id);P.wname=title(P)+' (من النسخة)';delete P._v}else if(!P.wid)P.wid=await freeId(x.ns,'wo'+id);
  if(await C.WK.put(x.ns,P,x.ts||Date.now())!==true)throw new Error('مساحة الجهاز مليانة: اتضاف '+n+' من '+go.length+'. شغلك زي ما هو');n++;mn+=x.miss.length;note(P.wid,x.miss);const c=isO(P.cast)?P.cast:{};for(const k of KIND)(Array.isArray(c[k])?c[k]:[]).forEach(i=>(use[k]=use[k]||new Set()).add(i))}
 if(isO(B)){const L={};for(const k of KIND)L[k]=(Array.isArray(B[k])?B[k]:[]).filter(x=>isO(x)&&use[k]&&use[k].has(x.id));await lib(L)}return {n,had,missN:mn}}
C.workFile=async function(f){let d;try{d=JSON.parse(await f.text())}catch(e){throw new Error('الملف ده ناقص أو تالف، أو مش ملف من الاستوديو')}
 if(!isO(d))throw new Error('ده مش ملف عمل من الاستوديو');if(d.type==='hisham-library')throw new Error('ده ملف مكتبة شخصيات، مش عمل. ارفعه من 📚 مكتبة الإنتاج');
 return d.type==='hisham-studios-backup'?many(d):one(f.name||'',d)};
})();
