/* pick.js — 📋 كشف مراجع العمل كله + علامة جاهزية على كل لقطة + 🎯 ترشيح تطبيق التوليد لكل لقطة.
   بيشتغل بعد film-refs.js في استوديوهات الأفلام والإعلانات والأغاني والوثائقي. */
(function(){
const C=CORE,N=window.SHOTNEED,esc=C.esc,ns=()=>C._page?C._page.ns:'',lbl=i=>typeof SLBL==='function'?SLBL(i):i+1,has=x=>!!(x&&x.img);
const sv=()=>C._page.st.save(),rr=()=>C._rerender&&C._rerender();
/* ================= 🎯 ترشيح التطبيق ================= */
const APPS=[['flow','Veo 3.1 Lite'],['flowo','Omni Flash 1.2'],['sd25','Seedance 2.5'],['sd20','Seedance 2.0'],['kling','Kling'],['grok','Grok Imagine'],['higgs','Higgsfield']],nm=k=>(APPS.find(a=>a[0]===k)||[k,k])[1];
const mine=()=>{try{const v=JSON.parse(localStorage.getItem('hs_apps')||'null');if(Array.isArray(v)&&v.length)return v}catch(e){}return ['flow','flowo','sd25','sd20']};
const maxOf=k=>k==='flow'?8:k==='flowo'?(localStorage.getItem('hs_flow_sub')==='1'?15:10):(C.VTARGETS.find(x=>x[0]===k)||[0,0,10])[2];
/* نتايجه هو: من سجل المحاولات في كل الاستوديوهات */
let hist={at:0,m:{}};
function log(){if(Date.now()-hist.at<4000)return hist.m;const m={},g=C._page;['film','ad','song','doc'].forEach(n=>{let P=null;if(g&&g.ns===n)P=g.st.get();else try{P=JSON.parse(localStorage.getItem('hs_'+n)||'null')}catch(e){}(P&&P.shots||[]).forEach(s=>(s.takes||[]).forEach(t=>{const o=m[t.m]=m[t.m]||{n:0,ok:0};o.n++;if(t.ok)o.ok++}))});hist={at:Date.now(),m};return m}
const full=k=>(C.VTARGETS.find(x=>x[0]===k)||[k,k])[1];
const RX={act:/يجري|بيجري|جري|يقفز|بيقفز|قفز|يقع|بيقع|سقوط|خناق|يضرب|بيضرب|ضرب|مطارد|يرقص|بيرقص|رقص|انفجار|ينكسر|بيتكسر|يصب|بيصب|يرمي|بيرمي|موج|run|jump|fall|fight|chase|danc|pour|explo/i,cam:/لف|تتبع|دوران|أوربت|اوربت|طيران|كرين|درون|orbit|track|crane|drone|360/i,text:/لافتة|يافطة|مكتوب|كتابة على|شاشة موبايل|sign|text/i};
window.pickApp=function(i){const P=p(),s=P.shots&&P.shots[i];if(!s)return null;const d=+s.dur||5,txt=[s.desc,s.start,s.act,s.sec2,s.end,s.move].join(' '),r=C.shotCast(P,s),n=r.chars.length,said=(s.lyric||'').trim(),quiet=!said||/^(بدون|لا يوجد|صامت|-|—)/.test(said),
  talk=!quiet&&(ns()==='film'||ns()==='ad'&&n>0),two=talk&&n>1,end=s.fm==='end',rec=!!(s.vrec&&s.vrecOn),act=RX.act.test(txt),cam=RX.cam.test([s.cam,s.move].join(' ')),refs=[...r.chars,...r.places].filter(has).length,H=log(),done=P.shots.filter((x,k)=>k!==i&&x.takes&&x.takes.some(t=>t.ok)).map(x=>x.takes.filter(t=>t.ok).pop().m);
 const R=mine().map(k=>{let sc=0;const y=[],bad=[],mx=maxOf(k),sd=k==='sd25'||k==='sd20',add=(v,t)=>{sc+=v;if(t)(v>0?y:bad).push([Math.abs(v),t])};
  if(d>mx)add(-20,'أقصى مدة عنده '+mx+' ث واللقطة '+d);
  if(rec)add(k==='sd25'?12:-12,k==='sd25'?'بيقبل جملتك المسجلة ويحرّك الشفايف عليها':'مش متسجل إنه بيقبل ملف صوت');
  if(act){if(sd)add(4,'الحركة القوية من نقط قوته');if(k==='kling')add(3,'كويس في الحركة');if(k==='flow')add(-2,'الحركة القوية بتحتاج إعادة أكتر')}
  if(cam){if(k==='kling')add(4,'دقيق في حركة الكاميرا');else if(k==='sd25')add(1)}
  if(refs>=2&&!end){if(sd)add(3,'بياخد صورة البداية ومعاها '+refs+' مراجع، فالشكل يثبت');if(k==='flow'||k==='flowo')add(-1,'صورة البداية لوحدها من غير مراجع')}
  if(end){if(k==='flow')add(2,'بيقبل صورة بداية ونهاية وبيشتغل من التطبيق');if(sd)add(2,'بيقبل صورة بداية ونهاية')}
  if(two){if(k==='flowo')add(3,'الأخد والرد بين شخصين طبيعي فيه');if(k==='sd25')add(1)}else if(talk&&!rec){if(k==='sd25')add(2,'بيولّد كلام عربي مع حركة الشفايف');if(k==='flowo'||k==='flow')add(1)}
  if(!act&&!cam&&!talk&&!rec&&d<=8&&n<=1){if(k==='flow')add(5,'لقطة هادية وقصيرة، وده الأرخص (10 نقط)')}
  if(k==='flowo')add(-1,'البداية من صورة شغالة من موقع Flow بس');
  if(k==='sd20'&&mine().includes('sd25'))add(-.5);
  const me=H[full(k)];if(me&&me.n>=5){const v=Math.round((me.ok/me.n-.4)*10);if(v)add(v,'نجح معاك '+me.ok+' من '+me.n)}
  const f=(s.takes||[]).filter(t=>!t.ok&&t.m===full(k)).length;if(f>=3)add(-8,'فشل في اللقطة دي '+f+' مرات');
  const same=done.filter(m=>m===full(k)).length;if(same>=2&&same>=done.length/2)add(2,'نفس تطبيق باقي لقطات العمل، فالشكل يفضل واحد');
  return {k,sc,y:y.sort((a,b)=>b[0]-a[0]).map(x=>x[1]),bad:bad.sort((a,b)=>b[0]-a[0]).map(x=>x[1]),own:me&&me.n>=5}}).sort((a,b)=>b.sc-a.sc);
 if(!R.length)return null;const b=R[0];return {best:b,alt:R[1]&&R[1].sc>-10?R[1]:null,all:R,over:b.sc<=-15,d}};
window.pickLine=function(i){const r=pickApp(i);if(!r)return '';const b=r.best,on=C.target().v===b.k;
 return `<div data-pick style="border-top:1px dashed #334155;margin-top:8px;padding-top:8px"><div style="font-size:14px"><b>🎯 التطبيق المقترح: ${r.over?'مفيش':esc(nm(b.k))}</b>${on&&!r.over?' <span style="color:#86efac">✓ مختار</span>':''}</div><div class="m">${r.over?'اللقطة '+r.d+' ث، أطول من كل تطبيقاتك. قسّمها لقطتين.':esc(b.y.slice(0,2).join('، ')||'مناسب لمدة اللقطة')+(b.bad.length?'.<br>خد بالك: '+esc(b.bad[0]):'')+(r.alt?'.<br>البديل: '+esc(nm(r.alt.k))+(r.alt.y[0]?' ('+esc(r.alt.y[0])+')':''):'')}</div>
 <div style="display:flex;gap:6px;margin-top:6px">${on||r.over?'':`<button class="b g" data-puse="${b.k}" style="margin:0;flex:1;padding:10px">استخدم ${esc(nm(b.k))}</button>`}<button class="b" data-papps style="margin:0;padding:10px">⚙️ تطبيقاتي</button></div></div>`};
function apps(){const o=sheet(`<b>⚙️ تطبيقات الفيديو اللي عندك</b><div class="m">الترشيح هيختار من المتعلّم بس.</div>${APPS.map(([k,t])=>`<label style="display:flex;gap:10px;align-items:center;padding:9px 0;font-size:15px"><input type="checkbox" value="${k}" ${mine().includes(k)?'checked':''} style="width:22px;height:22px">${t}${k.startsWith('sd')?' <span class="m">(من toolshus أو غيره)</span>':''}</label>`).join('')}<div class="m">الترشيح مبني على حدود كل تطبيق ومقارنات منشورة لحد ديسمبر 2026. وبعد 5 محاولات في «سجل المحاولات» على أي تطبيق، نتيجتك إنت بتدخل في الحساب.</div><button class="b g" data-ok style="width:100%;padding:12px">تمام</button>`);
 o.querySelector('[data-ok]').onclick=()=>{const v=[...o.querySelectorAll('input:checked')].map(x=>x.value);if(!v.length){C.toast('علّم على تطبيق واحد على الأقل');return}try{localStorage.setItem('hs_apps',JSON.stringify(v))}catch(e){}o.remove();rr()}}
function sheet(h){const o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:98;background:#000c;display:flex;align-items:flex-end';o.innerHTML=`<div role="dialog" aria-modal="true" style="background:#0f172a;border:1px solid #38bdf8;border-radius:16px 16px 0 0;width:100%;max-height:86vh;overflow:auto;padding:14px;color:#fff">${h}</div>`;o.addEventListener('click',e=>{if(e.target===o||e.target.closest('[data-x]'))o.remove()});document.body.appendChild(o);return o}
/* ================= مراجع اللقطة بإيدك (الأفلام عنده بتاعه) ================= */
window.refPickBox=function(i){const P=p(),s=P.shots[i],r=C.shotCast(P,s),film=typeof refPick==='function',cs=C.castChars(P).filter(c=>c&&c.name),ps=C.castPlaces(P).filter(x=>x&&x.name),
 tx=[s.desc,s.lyric,s.start,s.act,s.sec2,s.end].join(' '),known=cs.some(c=>{const w=c.name.replace(/\(.*?\)/g,'').trim().split(' ')[0].replace(/^ال/,'');return w&&tx.includes(w)}),
 none=!known&&cs.length&&(s.desc||'').trim()&&!Array.isArray(s.refC)?`<div class="m" style="color:#fcd34d;margin-top:6px">❓ وصف اللقطة مفيهوش اسم شخصية معروفة${r.chars.length?'، فاخترنا '+esc(r.chars.map(c=>c.name).join('، '))+' تلقائي':''}. لو غلط، صحّحها من «مراجع اللقطة».</div>`:'';if(film||!cs.length&&!ps.length)return none;
 const on=new Set(r.chars.map(c=>c.id)),op=new Set(r.places.map(c=>c.id)),man=Array.isArray(s.refC)||Array.isArray(s.refP),row=(x,k,c)=>`<label style="display:flex;gap:8px;align-items:center;padding:6px 0;font-size:14px"><input type="checkbox" data-rfp="${i}:${k}:${x.id}" ${c?'checked':''} style="width:22px;height:22px">${k==='p'?'📍 ':''}${esc(x.name)}</label>`;
 return none+`<details style="margin-top:8px" ${pickOpen.has(i)?'open':''} data-rfd="${i}"><summary style="cursor:pointer;font-size:14px">🎯 مراجع اللقطة (${r.chars.length+r.places.length})${man?' • بإيدك':' • تلقائي'}</summary>${cs.map(x=>row(x,'c',on.has(x.id))).join('')}${ps.map(x=>row(x,'p',op.has(x.id))).join('')}${man?`<button class="b" data-rfa="${i}">↩️ رجّعه تلقائي</button>`:''}</details>`};
const pickOpen=new Set();document.addEventListener('toggle',e=>{const k=e.target.dataset&&e.target.dataset.rfd;if(k!==undefined)e.target.open?pickOpen.add(+k):pickOpen.delete(+k)},true);
/* ================= 📋 كشف المراجع قبل البداية ================= */
const state=i=>{const s=p().shots[i];if(s.done)return 'done';const M=N.miss(i);return !M.length?'ok':M.every(x=>x.wait)?'wait':'miss'};
const lib=(k,id)=>(C.lib[k]||[]).find(x=>x.id===id);
function plan(){const sh=p().shots||[],G=new Map(),own=[];sh.forEach((s,i)=>{if(s.done)return;N.need(i).forEach(x=>{if(x.img||x.over!==undefined)return;if(x.ref){const k=x.k+':'+x.id,o=G.get(k)||{k,x,at:[]};o.at.push(i);G.set(k,o)}else own.push({x,i})})});return {refs:[...G.values()].sort((a,b)=>b.at.length-a.at.length),own}}
let open=false;
function board(){const P=p(),sh=P.shots||[],S=sh.map((s,i)=>state(i)),c=k=>S.filter(x=>x===k).length,pl=plan(),left=S.filter(x=>x!=='done').length;if(!left)return '';
 const by={};sh.forEach((s,i)=>{if(s.done)return;const r=pickApp(i);if(r){const k=r.over?'':r.best.k;(by[k]=by[k]||[]).push(i)}});const nums=a=>a.slice(0,10).map(lbl).join('، ')+(a.length>10?'…':'');
 return `<div class="c" id="refPlan" style="border-color:${c('miss')?'#f59e0b':'#10b981'}"><button data-rop aria-expanded="${open}" style="all:unset;cursor:pointer;display:block;width:100%"><b>📋 كشف المراجع ${open?'▲':'▼'}</b><div class="m" style="margin-top:4px">🟢 جاهزة ${c('ok')} • 🟡 ناقصها حاجة ${c('miss')} • ⏳ مستنية لقطة قبلها ${c('wait')}</div></button>${open?`
 ${pl.refs.length?`<div style="margin-top:10px;font-weight:700">مراجع تعملها مرة وتخدم أكتر من لقطة</div>${pl.refs.map(g=>`<div style="border-top:1px dashed #334155;padding:9px 0"><div style="font-size:15px"><b>${esc(g.x.t)}</b></div><div class="m">محتاجاها ${g.at.length===1?'لقطة':g.at.length+' لقطات:'} ${nums(g.at)}</div><div style="display:flex;gap:6px;margin-top:6px"><button class="b" data-rcmd="${g.k}" style="margin:0;flex:1;padding:10px">📋 أمر الصورة</button>${window.WF?`<button class="b" data-rpk="${g.k}" style="margin:0;padding:10px" aria-label="اختار من ملفات العمل">🗂️</button>`:''}<label class="b g" style="margin:0;flex:1;padding:10px;text-align:center;cursor:pointer">🖼️ ارفعها<input type="file" accept="image/*" data-rup="${g.k}" hidden></label></div></div>`).join('')}`:'<div class="m" style="margin-top:8px;color:#86efac">✓ كل الشخصيات والأماكن ليها صور</div>'}
 ${pl.own.length?`<div style="margin-top:10px;font-weight:700">صور خاصة بلقطة واحدة</div>${pl.own.slice(0,40).map(o=>`<button class="b" data-rgo="${o.i}" style="display:block;width:100%;text-align:start;margin:6px 0 0;padding:10px">لقطة ${lbl(o.i)}: ${esc(o.x.t)}<span class="m" style="display:block">${esc(o.x.why||'')}</span></button>`).join('')}`:''}
 ${window.viewList?window.viewList():''}<div style="margin-top:12px;font-weight:700">🎯 التطبيق المقترح لكل لقطة</div>${Object.entries(by).sort((a,b)=>b[1].length-a[1].length).map(([k,a])=>`<div class="m" style="padding:4px 0">${k?'<b style="color:#fff">'+esc(nm(k))+'</b>':'<b style="color:#fca5a5">أطول من كل تطبيقاتك</b>'}: لقطة ${nums(a)}</div>`).join('')}<button class="b" data-papps>⚙️ تطبيقاتي</button>`:''}</div>`}
const bd=()=>{try{return board()}catch(e){C.log('refPlan',e);return ''}};window.refPlanCard=()=>bd()+(window.amBtn?window.amBtn():'');
/* في الأفلام بيظهر لوحده فوق البورد، وفي الباقي فوق إعدادات اللقطات */
if(ns()!=='film'&&typeof refPick!=='function'){const _bb=C.boardBar;C.boardBar=P=>window.refPlanCard()+_bb(P)}
/* علامة على كل كادر في البورد */
const BD={ok:['🟢','جاهزة'],miss:['🟡','ناقصة'],wait:['⏳','مستنية']};
let raf=0;new MutationObserver(()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;const g=document.querySelectorAll('#sgrid [data-gi]:not([data-rst])');if(!g.length)return;const sh=p().shots||[];g.forEach(e=>{const i=+e.dataset.gi;e.dataset.rst=1;if(!sh[i])return;let k;try{k=state(i)}catch(x){return}if(!BD[k])return;const t=document.createElement('span');t.textContent=BD[k][0]+' '+BD[k][1];t.style.cssText='position:absolute;bottom:26px;right:3px;background:#000c;color:#fff;border-radius:6px;padding:0 6px;font-size:11px;line-height:1.7;pointer-events:none';e.appendChild(t)})})}).observe(document.documentElement,{childList:true,subtree:true});
/* ================= الأفعال ================= */
function cmd(k,id){const x=lib(k,id);if(!x)return '';const st=typeof visName==='function'?`الشكل البصري: ${visName()}${typeof visRules==='function'?' ('+visRules()+')':''}.\n`:'',no='ممنوع أي كتابة أو أسماء أو شعارات أو علامة مائية.';
 if(k==='chars')return `اعمل لوحة مرجعية واحدة لشخصية «${x.name}»، أفقية 16:9 على خلفية رمادية سادة.\n${st}الوصف: ${C.charLook(x)||'[اكتب السن والملامح واللبس]'}\nالنص الأول: وش كبير من الأمام بتعبير طبيعي وإضاءة ناعمة. النص التاني: نفس الشخصية جسم كامل من الأمام، وجنبها جسم كامل من الخلف.\nنفس الوش والشعر واللبس والنسب بالظبط في التلاتة. ${no}`;
 if(k==='places')return `اعمل صورة مرجع لمكان «${x.name}» فاضي من غير أي أشخاص، ${p().aspect||'9:16'}.\n${st}الوصف: ${x.desc||x.look||'[اكتب شكل المكان ومحتوياته]'}\nلقطة واسعة من ركن المكان على مستوى العين، تبيّن الأبواب والشبابيك والعفش واتجاه الضوء بوضوح، عشان المكان يثبت في كل اللقطات. ${no}`;
 return `اعمل صورة مرجع واضحة للغرض «${x.name}» لوحده على خلفية رمادية سادة.\n${st}الوصف: ${x.desc||''}\n${no}`}
async function setRef(k,id,file){const x=lib(k,id),v=await C.shrinkImg(file,1024);if(!x||!v){C.toast('الصورة ما اتقرتش');return}
 /* لو الشخصية شغالة بنسخة لبس في العمل ده، الصورة تروح للنسخة */
 const P=p(),vr=k==='chars'&&C.verOf&&C.verOf(x,(C.selOf(P).ver||{})[id]);if(!x.img)x.img=v;else if(vr)vr.img=v;else x.img=v;C.libSave();sv();const n=plan().refs.length;rr();C.toast('✓ «'+x.name+'» بقت مرجع في كل لقطاتها'+(n?' • فاضل '+n:' • كل المراجع جاهزة'),4000)}
/* اختيار من ملفات العمل */
async function fromFiles(done,sid){await WF.capture();const id=p().wid;if(!id){C.toast('لسه مفيش ملفات للعمل ده');return}const w=await WF.work(id),L=WF.named(w,(await WF.files(id)).filter(f=>f.cat==='img'&&!f.gone)).sort((a,b)=>(b.sid===sid)-(a.sid===sid)||b.t-a.t);if(!L.length){C.toast('ملفات العمل لسه مفيهاش صور',3500);return}
 const o=sheet(`<div style="display:flex;align-items:center"><b style="flex:1">🗂️ اختار من صور العمل</b><button class="b" data-x style="margin:0">✕</button></div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px">${L.map(f=>`<button data-fp="${f.id}" style="background:#0b1220;border:1px solid #334155;border-radius:10px;padding:0;overflow:hidden;color:#fff;font:inherit;font-size:12px"><img src="${f.th}" alt="" style="width:100%;height:100px;object-fit:cover;display:block">${f.no?'لقطة '+f.no+'<br>':''}${esc(f.label||WF.ROLE[f.role]||'')}</button>`).join('')}</div>`);
 o.addEventListener('click',async e=>{const b=e.target.closest('[data-fp]');if(!b)return;const x=await WF.blob(b.dataset.fp);o.remove();if(x)done(new File([x],'x.jpg',{type:x.type||'image/jpeg'}))})}
document.addEventListener('change',e=>{const d=e.target.dataset||{};if(d.rup&&e.target.files[0]){const [k,id]=d.rup.split(':');setRef(k,id,e.target.files[0])}
 if(d.rfp){const [i,k,id]=d.rfp.split(':'),P=p(),s=P.shots[+i],r=C.shotCast(P,s);if(!Array.isArray(s.refC))s.refC=r.chars.map(x=>x.id);if(!Array.isArray(s.refP))s.refP=r.places.map(x=>x.id).filter(x=>!x.includes('#'));const L=k==='c'?s.refC:s.refP,j=L.indexOf(id);if(e.target.checked&&j<0)L.push(id);if(!e.target.checked&&j>=0)L.splice(j,1);sv();rr()}});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-puse],[data-papps],[data-rop],[data-rcmd],[data-rgo],[data-rpk],[data-rfa]');if(!b)return;const d=b.dataset;
 if(d.puse){C.setTarget('v',d.puse);rr();C.toast('🎯 الأوامر اتظبطت على '+nm(d.puse),3000);return}if(d.papps!==undefined){apps();return}
 if(d.rop!==undefined){open=!open;rr();return}if(d.rfa!==undefined){const s=p().shots[+d.rfa];delete s.refC;delete s.refP;sv();rr();return}
 if(d.rcmd){const [k,id]=d.rcmd.split(':'),t=cmd(k,id);C.copy(t,/\[/.test(t)?'⚠️ اتنسخ، وفيه وصف ناقص بين [ ] كمّله قبل ما تبعته':'اتنسخ أمر الصورة ✓ الصقه في ChatGPT');return}
 if(d.rgo!==undefined){const i=+d.rgo,P=p();if(typeof goFocus==='function')goFocus(i);else{P.sendMode=false;P.grid=false;sv();rr();setTimeout(()=>{const c=document.querySelector('[data-need="'+i+'"]');c&&c.scrollIntoView({block:'center'})},150)}return}
 if(d.rpk){const a=d.rpk.split(':');if(isNaN(+a[0])){fromFiles(f=>setRef(a[0],a[1],f));return}const i=+a[0],s=p().shots[i],x=N.need(i)[+a[1]];if(!x)return;if(x.ref){fromFiles(f=>setRef(x.k,x.id,f),s.sid);return}
  const at=C.liveShot(s);fromFiles(async f=>{const v=await C.shrinkImg(f,1024),s=at();if(!v)return;if(!s){C.toast(C.SWAP,6000);return}if(x.fix==='end')s.endImg=v;else{s.img=v;s.imgMode='new'}sv();rr();C.toast('✓ اتحطت في لقطة '+lbl(i))},s.sid)}});
rr();
})();
