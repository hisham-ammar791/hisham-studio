/* review.js — 👤 مراجعة العميل للستوري بورد، و📄 فتح السيناريو من ملف Word.
   كله على الجهاز: مفيش سيرفر ولا رفع. الملف بيوصل للعميل من قايمة المشاركة، ورده بيرجع نص يتلصق هنا.
   بيشتغل فوق core.js في أي استوديو فيه shots (أفلام، إعلانات، وثائقي، أغاني). */
(function(){
const C=window.CORE,PG=()=>C._page||{},gP=()=>PG().st?PG().st.get():null,sv=()=>{const g=PG();g.st&&g.st.save()},rr=()=>{const g=PG();g.render&&g.render()};
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const num=t=>String(t||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
const rid=()=>Math.random().toString(36).slice(2,8);
const RV=P=>P.rv||null;
const title=P=>(P.wname||P.bName||'').trim()||'الستوري بورد';
let desc=true;

/* كل لقطة ليها رقم ثابت، عشان الرد يروح للقطة الصح حتى لو الترتيب اتغير بعد الإرسال */
function stamp(P){const seen=new Set();(P.shots||[]).forEach(s=>{if(!s.rid||seen.has(s.rid))s.rid=rid();seen.add(s.rid)})}
function startRound(P){stamp(P);const ids=P.shots.map(s=>s.rid),o=P.rv;
 if(o&&o.map.join()===ids.join()&&!Object.keys(o.items).length)return o;
 P.rv={code:rid().slice(0,4).toUpperCase(),at:Date.now(),map:ids,items:{},note:''};sv();return P.rv}

/* ---------- قراية رد العميل ---------- */
const YES='(?:موافقه?|موافقين|تمام|اوك[يى]?|ok(?:ay)?|معتمد[هة]?|حلو[هة]?|جميل[هة]?|ممتاز[هة]?|كويس[هة]?|ماشي|👍|✅|✓|👌)';
const flat=t=>num(t).replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/[\u064b-\u0652]/g,'');
const isYes=t=>new RegExp('^\\s*(?:'+YES+'[\\s.!،,]*(?:جدا|اوي|قوي|عليها|عليه)?[\\s.!،,]*)+$','i').test(flat(t));
C.reviewParse=function(txt,n){const out={code:'',items:{},note:[],bad:[],all:false};let cur=0;
 const put=(k,v)=>{if(k<1||k>n){out.bad.push(k);cur=0;return}cur=k;out.items[k]=isYes(v)?{ok:true,note:''}:{ok:false,note:v.trim()}};
 num(txt).replace(/\r/g,'').split('\n').forEach(raw=>{
  let l=raw.replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g,'').replace(/^\s*\[?\d{1,2}[\/.]\d{1,2}(?:[\/.]\d{2,4})?,?\s+\d{1,2}:\d{2}[^\]\-–:]*[\]\-–]\s*[^:]{1,40}:\s*/,'').replace(/^[\s*•_]+|[\s*_]+$/g,'');
  if(!l){cur=0;return}
  let m;if((m=/^كود(?: المراجعة)?\s*[:：]\s*([A-Za-z0-9]{4})\s*$/.exec(l))){out.code=m[1].toUpperCase();cur=0;return}
  if(/^رد العميل على\s*[:：]/.test(l)){cur=0;return}
  if((m=/^ملاحظة عامة\s*[:：]\s*(.*)$/.exec(l))){if(m[1])out.note.push(m[1]);cur=-1;return}
  if(new RegExp('^(?:كله|الكل|كلهم|كل اللقطات|(?:انا )?'+YES+' على (?:الكل|كله|كل اللقطات|كل حاجه))(?:\\s+'+YES+')?[\\s.!]*$','i').test(flat(l))){out.all=true;cur=0;return}
  /* 1 و2 و5 تمام • 1-3 تمام */
  if((m=/^(?:ال)?(?:لقطة|لقطات|كادر|كادرات|رقم|مشهد)?\s*(\d{1,3}(?:\s*(?:,|،|و|-|–|الى|إلى|لـ?)\s*\d{1,3})+)\s*[:：\-–.)]?\s*(.+)$/.exec(l))&&isYes(m[2])){
   const t=m[1],r=/^(\d+)\s*(?:-|–|الى|إلى|لـ?)\s*(\d+)$/.exec(t);let L=r?Array.from({length:Math.min(300,Math.max(0,r[2]-r[1]+1))},(_,k)=>+r[1]+k):t.match(/\d+/g).map(Number);L.forEach(k=>put(k,m[2]));cur=0;return}
  if((m=/^(?:ال)?(?:لقطة|كادر|رقم|مشهد|صورة)\s*(?:رقم\s*)?(\d{1,3})(?!\d)\s*[:：\-–.)،,]*\s*(.*)$/.exec(l))||(m=/^(\d{1,3})\s*[:：\-–.)،,]+\s*(.*)$/.exec(l))||((m=/^(\d{1,3})\s+(.+)$/.exec(l))&&isYes(m[2]))){
   const v=m[2].replace(/^تعديل\s*[:：]\s*/,'');if(v)put(+m[1],v);else if(+m[1]>=1&&+m[1]<=n){cur=+m[1]}else out.bad.push(+m[1]);return}
  if(cur>0){const o=out.items[cur];if(!o)put(cur,l.replace(/^تعديل\s*[:：]\s*/,''));else if(!isYes(l))out.items[cur]={ok:false,note:(o.note?o.note+' / ':'')+l};return}
  out.note.push(l)});
 if(out.all)for(let k=1;k<=n;k++)if(!out.items[k])out.items[k]={ok:true,note:''};
 out.note=out.note.join('\n');return out};

function apply(P,txt){const R=RV(P);if(!R){C.toast('ابعت للعميل الأول، وبعدها الصق رده',3500);return false}
 const r=C.reviewParse(txt,R.map.length),k=Object.keys(r.items);
 if(r.code&&r.code!==R.code){C.toast('⚠️ الرد ده على نسخة تانية (كود '+r.code+')، والمراجعة المفتوحة كودها '+R.code+'. ما اتطبقش',6000);return false}
 if(!k.length&&!r.note){C.toast('ما لقيتش رد مفهوم. مثال: 3: غيّر لون الخلفية',4500);return false}
 k.forEach(n=>{R.items[R.map[n-1]]=Object.assign({n:+n,fixed:false},r.items[n])});
 if(r.note)R.note=r.note;R.back=Date.now();sv();
 const c=k.filter(n=>!r.items[n].ok).length;C.toast('✓ '+(k.length-c)+' موافقة، و'+c+' تعديل'+(r.bad.length?' • أرقام مش موجودة: '+[...new Set(r.bad)].join('، '):''),5000);return true}

/* ---------- المخرجات ---------- */
const img=u=>new Promise(r=>{if(!u)return r(null);const im=new Image();im.onload=()=>r(im);im.onerror=()=>r(null);im.src=u});
function frames(P){return C.sbFrames(P).map((f,i)=>({n:i+1,a:f.a,d:f.d,t:f.t,q:String(P.shots[i].lyric||'').trim()}))}
function wrap(x,t,w,max){const L=[];let s='';for(const q of String(t).replace(/\s+/g,' ').trim().split(' ')){const y=s?s+' '+q:q;if(x.measureText(y).width<=w||!s)s=y;else{L.push(s);s=q;if(L.length===max)break}}
 if(L.length<max&&s)L.push(s);else if(L.length===max){let z=L[max-1];while(z&&x.measureText(z+'…').width>w)z=z.slice(0,-1);L[max-1]=z+'…'}return L}
const FF='Cairo,Tahoma,"Noto Sans Arabic",sans-serif';
/* صورة تفتح على أي موبايل: رقم كبير على كل لقطة، والعميل يرد في واتساب بالرقم */
C.reviewSheets=async function(P){const R=RV(P),F=frames(P),[aw,ah]=(P.aspect||'9:16').split(':').map(Number),W=1080,M=36,G=28,cw=(W-2*M-G)/2,ih=Math.round(cw*ah/aw),TL=desc?3:0,cell=ih+16+TL*42+(F.some(f=>f.q)?84:0)+34;
 const per=2*Math.max(1,Math.min(4,Math.floor(2700/cell))),pages=Math.ceil(F.length/per),out=[];
 try{await document.fonts.load('700 40px Cairo');await document.fonts.ready}catch(e){}
 for(let p=0;p<pages;p++){const L=F.slice(p*per,p*per+per),rows=Math.ceil(L.length/2),c=document.createElement('canvas');c.width=W;c.height=170+rows*cell+150;const x=c.getContext('2d');
  x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.direction='rtl';x.textAlign='right';x.textBaseline='alphabetic';x.fillStyle='#111827';x.font='700 46px '+FF;x.fillText(wrap(x,title(P),W-2*M,1)[0]||'',W-M,74);
  x.font='400 30px '+FF;x.fillStyle='#374151';x.fillText('لقطات للمراجعة'+(pages>1?'، صفحة '+(p+1)+' من '+pages:'')+'، كود '+R.code,W-M,126);
  for(let j=0;j<L.length;j++){const f=L[j],X=j%2?M:W-M-cw,Y=170+Math.floor(j/2)*cell,im=await img(f.a);x.save();x.beginPath();x.rect(X,Y,cw,ih);x.clip();x.fillStyle='#e5e7eb';x.fillRect(X,Y,cw,ih);
   if(im){const k=Math.min(cw/im.width,ih/im.height),w=im.width*k,h=im.height*k;x.drawImage(im,X+(cw-w)/2,Y+(ih-h)/2,w,h)}else{x.fillStyle='#374151';x.font='400 34px '+FF;x.textAlign='center';x.fillText('الصورة لسه',X+cw/2,Y+ih/2);x.textAlign='right'}x.restore();
   x.fillStyle='#111827';x.fillRect(X+cw-96,Y,96,84);x.fillStyle='#fff';x.font='700 54px '+FF;x.textAlign='center';x.fillText(String(f.n),X+cw-48,Y+61);x.textAlign='right';
   let y=Y+ih+48;x.fillStyle='#111827';x.font='400 32px '+FF;if(TL)wrap(x,f.t||'من غير وصف',cw,TL).forEach(t=>{x.fillText(t,X+cw,y);y+=42});
   if(f.q){x.fillStyle='#1d4ed8';x.font='700 30px '+FF;wrap(x,'«'+f.q+'»',cw,2).forEach(t=>{x.fillText(t,X+cw,y);y+=40})}}
  const y=c.height-150;x.fillStyle='#111827';x.fillRect(0,y,W,150);x.fillStyle='#fff';x.font='700 36px '+FF;x.fillText('ردّ برقم اللقطة، وجنبه «موافق» أو التعديل.',W-M,y+62);x.font='400 32px '+FF;x.fillText('مثال:  3: غيّر لون الخلفية',W-M,y+114);
  const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.88));out.push(new File([b],'review-'+R.code+(pages>1?'-'+(p+1):'')+'.jpg',{type:'image/jpeg'}))}
 return out};

async function small(u){const im=await img(u);if(!im)return '';const k=Math.min(1,800/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.76)}
/* الملف التفاعلي: صفحة واحدة بصورها، والرد بيتحفظ على موبايل العميل لحد ما يبعته */
C.reviewFile=async function(P){const R=RV(P),F=frames(P),[aw,ah]=(P.aspect||'9:16').split(':').map(Number);for(const f of F)f.a=await small(f.a);
 const h=`<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><title>مراجعة ${esc(title(P))}</title><style>
*{box-sizing:border-box}body{margin:0;background:#fff;color:#111827;font:17px/1.7 Tahoma,"Noto Sans Arabic",sans-serif}header,main{max-width:560px;margin:auto;padding:16px}h1{font-size:25px;line-height:1.35;margin:0}p{margin:6px 0}
article{border-top:3px solid #111827;padding:14px 0 22px}h2{font-size:21px;margin:0 0 8px}img,.no{display:block;width:100%;max-height:78vh;object-fit:contain;background:#e5e7eb}.no{aspect-ratio:${aw}/${ah};display:grid;place-items:center}
.q{color:#1d4ed8;font-weight:700}.b{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}button,a.s{font:700 17px/1.4 Tahoma,"Noto Sans Arabic",sans-serif;min-height:52px;border-radius:10px;border:2px solid #111827;background:#fff;color:#111827;display:grid;place-items:center;text-decoration:none;padding:8px}
button[aria-pressed=true].y{background:#166534;border-color:#166534;color:#fff}button[aria-pressed=true].e{background:#9a3412;border-color:#9a3412;color:#fff}textarea{width:100%;font:17px/1.6 Tahoma,"Noto Sans Arabic",sans-serif;padding:10px;border:2px solid #6b7280;border-radius:10px;margin-top:10px}
:focus-visible{outline:3px solid #1d4ed8;outline-offset:2px}footer{position:sticky;bottom:0;background:#111827;color:#fff}footer div{max-width:560px;margin:auto;padding:10px 16px calc(10px + env(safe-area-inset-bottom));display:flex;gap:12px;align-items:center;justify-content:space-between}footer button{background:#fff}#out{display:none}#out a.s{background:#166534;border-color:#166534;color:#fff;margin-top:10px}#out button{width:100%;margin-top:10px}[hidden]{display:none!important}</style></head><body>
<header><h1>${esc(title(P))}</h1><p>راجع اللقطات، ودوس «موافق» أو «عايز تعديل» تحت كل واحدة. في الآخر ابعت الرد.</p><noscript><p><b>الأزرار مش شغالة هنا. رد في واتساب برقم اللقطة، وجنبه «موافق» أو التعديل. مثال: 3: غيّر لون الخلفية</b></p></noscript></header><main>
${F.map(f=>`<article data-n="${f.n}"><h2>لقطة ${f.n}</h2>${f.a?`<img alt="لقطة ${f.n}" src="${f.a}">`:'<div class="no">الصورة لسه</div>'}${desc&&f.t?`<p>${esc(f.t)}</p>`:''}${f.q?`<p class="q">«${esc(f.q)}»</p>`:''}<div class="b"><button class="y" aria-pressed="false">موافق</button><button class="e" aria-pressed="false">عايز تعديل</button></div><textarea rows="3" hidden aria-label="التعديل المطلوب في لقطة ${f.n}" placeholder="مثال: الخلفية تبقى أفتح"></textarea></article>`).join('\n')}
<article><h2>ملاحظة عامة (اختياري)</h2><textarea id="g" rows="3" aria-label="ملاحظة عامة"></textarea></article><section id="out"><h2>الرد جاهز</h2><textarea id="t" rows="8" readonly aria-label="نص الرد"></textarea><a class="s" id="w" target="_blank" rel="noopener">ابعته على واتساب</a><button id="c">انسخ الرد</button></section></main>
<footer><div><span id="k"></span><button id="go">جهّز الرد</button></div></footer>
<script>(function(){var K='rv-${R.code}',D={},A=[].slice.call(document.querySelectorAll('article[data-n]')),$=function(i){return document.getElementById(i)};
try{D=JSON.parse(localStorage.getItem(K)||'{}')||{}}catch(e){}
function save(){try{localStorage.setItem(K,JSON.stringify(D))}catch(e){}}
function draw(){var n=0;A.forEach(function(a){var d=D[a.dataset.n]||{},b=a.querySelectorAll('button'),t=a.querySelector('textarea');b[0].setAttribute('aria-pressed',d.s==='y');b[1].setAttribute('aria-pressed',d.s==='e');t.hidden=d.s!=='e';if(d.s)n++});$('k').textContent='راجعت '+n+' من '+A.length}
A.forEach(function(a){var n=a.dataset.n,b=a.querySelectorAll('button'),t=a.querySelector('textarea');t.value=(D[n]||{}).t||'';function set(s){D[n]=D[n]||{};D[n].s=D[n].s===s?'':s;save();draw();$('out').style.display='none';if(D[n].s==='e')t.focus()}b[0].onclick=function(){set('y')};b[1].onclick=function(){set('e')};t.oninput=function(){D[n].t=t.value;save();$('out').style.display='none'}});
$('g').value=D.g||'';$('g').oninput=function(){D.g=$('g').value;save();$('out').style.display='none'};
$('go').onclick=function(){var L=[],miss=[],one=function(x){return x.replace(/\\s*\\n+\\s*/g,' / ').trim()};A.forEach(function(a){var n=a.dataset.n,d=D[n]||{};if(d.s==='y')L.push('لقطة '+n+': موافق');else if(d.s==='e')L.push('لقطة '+n+': تعديل: '+(one(d.t||'')||'محتاجة تعديل، هوضح لك'));else miss.push(n)});
if(!L.length&&!(D.g||'').trim()){$('k').textContent='اختار رد على لقطة واحدة على الأقل';return}
var x='رد العميل على: '+${JSON.stringify(title(P)).replace(/</g,'\\u003c')}+'\\nكود: ${R.code}\\n'+L.join('\\n')+((D.g||'').trim()?'\\n\\nملاحظة عامة: '+one(D.g):'');$('t').value=x;$('w').href='https://wa.me/?text='+encodeURIComponent(x);$('out').style.display='block';$('k').textContent=miss.length?'لسه لقطات: '+miss.join('، '):'راجعت كل اللقطات';$('out').scrollIntoView({block:'center'})};
$('c').onclick=function(){var t=$('t');t.focus();t.select();var ok=false;try{ok=document.execCommand('copy')}catch(e){}if(!ok&&navigator.clipboard)navigator.clipboard.writeText(t.value).catch(function(){});$('c').textContent='اتنسخ ✓ الصقه في واتساب'};
draw()})()<\/script></body></html>`;
 return new File([h],'review-'+R.code+'.html',{type:'text/html'})};

/* المشاركة لازم تبقى من ضغطة: لو التجهيز طوّل والمتصفح لغى الإذن، بنعرض زرار إرسال */
async function give(files){const down=()=>files.forEach((f,i)=>setTimeout(()=>{const a=document.createElement('a'),u=URL.createObjectURL(f);a.href=u;a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),20000)},i*400));
 const can=!!(navigator.canShare&&navigator.canShare({files}));const old=document.getElementById('rvGive');if(old)old.remove();
 const o=document.createElement('div');o.id='rvGive';o.dir='rtl';o.style.cssText='position:fixed;inset:0;z-index:97;background:#000b;display:flex;align-items:flex-end';
 const mb=(files.reduce((a,f)=>a+f.size,0)/1048576).toFixed(1);
 o.innerHTML=`<div style="background:#0f172a;border:1px solid #10b981;border-radius:16px 16px 0 0;width:100%;padding:14px"><b>جاهز: ${files.length>1?files.length+' صور':files[0].type==='text/html'?'ملف واحد':'صورة واحدة'} (${mb} ميجا)</b>${can?'<button class="b g" data-g="s" style="width:100%;margin-top:10px">📤 ابعته للعميل</button>':'<div class="m">المشاركة المباشرة مش مدعومة هنا. نزّله وابعته من واتساب.</div>'}<button class="b" data-g="d" style="width:100%;margin-top:8px">⬇️ نزّله على الجهاز</button><button class="b" data-g="x" style="width:100%;margin-top:8px">إلغاء</button></div>`;
 o.onclick=async e=>{const b=e.target.closest('[data-g]');if(!b){if(e.target===o)o.remove();return}const a=b.dataset.g;
  if(a==='s'){try{await C.rawShare({files});o.remove()}catch(x){if(x&&x.name!=='AbortError')C.toast('المشاركة ما نفعتش. نزّله وابعته من واتساب',4000)}return}
  if(a==='d')down();o.remove()};document.body.appendChild(o)}

/* ---------- الواجهة جوه الستوري بورد ---------- */
C.reviewUI=function(P){const sh=P.shots||[];if(!sh.length||!C.sbFrames)return '';const R=RV(P),F=C.sbFrames(P),no=F.filter(f=>!f.a).length;
 const at={};sh.forEach((s,i)=>{if(s.rid&&at[s.rid]==null)at[s.rid]=i});const L=R?R.map.map((id,k)=>Object.assign({id,k:k+1,i:at[id]},R.items[id]||{none:1})):[],ok=L.filter(x=>x.ok).length,ed=L.filter(x=>!x.none&&!x.ok),left=ed.filter(x=>!x.fixed).length;
 return `<b style="display:block;margin-top:14px">④ مراجعة العميل${R&&R.back?' • ✓ '+ok+' موافقة'+(ed.length?'، ✏️ '+left+' تعديل مستني':''):''}</b>
 <div class="m">بيوصل للعميل بصور اللقطات وأرقامها، ومن غير الأوامر بتاعتك.${no?` <span style="color:#f59e0b">⚠️ ${no} لقطة من غير صورة، وهتظهر للعميل «الصورة لسه».</span>`:''}</div>
 <label style="display:flex;gap:8px;align-items:center;margin:6px 0"><input type="checkbox" data-rvdesc style="width:auto"${desc?' checked':''}> اكتب وصف اللقطة تحت الصورة</label>
 <div class="row"><button class="b g" data-rv="img">🖼️ صورة للعميل</button><button class="b bl" data-rv="file">📄 ملف بأزرار</button></div>
 <div class="m">الصورة بتفتح على أي موبايل والعميل يرد بالرقم. الملف فيه «موافق» و«عايز تعديل»، ولازم يتفتح في متصفح (على الآيفون ابعت الصورة أضمن).</div>
 ${R?`<label class="l">📥 رد العميل (كود ${esc(R.code)})</label><textarea id="rvIn" rows="4" placeholder="الصق رده هنا زي ما هو. مثال:&#10;1 تمام&#10;3: غيّر لون الخلفية"></textarea><button class="b g" data-rv="apply" style="width:100%">✓ طبّق رد العميل</button>
 ${R.note?`<div class="m" style="white-space:pre-wrap">💬 ملاحظة عامة: ${esc(R.note)}</div>`:''}
 ${ed.map(x=>`<div style="border-top:1px solid #334155;margin-top:8px;padding-top:6px;line-height:1.8"><b>${x.i==null?'لقطة اتشالت أو اتبدّلت (كان رقمها '+x.k+')':'لقطة '+(x.i+1)+(x.i+1!==x.k?' (كان رقمها '+x.k+' عند العميل)':'')}</b><br><span style="${x.fixed?'text-decoration:line-through;color:#94a3b8':''}">✏️ ${esc(x.note)}</span><br><button class="b" data-rv="fixed:${esc(x.id)}">${x.fixed?'↺ رجّعها مستنية':'✓ عدّلتها'}</button></div>`).join('')}
 ${left?`<button class="b bl" data-rv="ai" style="width:100%;margin-top:8px">📤 أمر تنفيذ التعديلات (${left})</button>`:''}`:''}`};

/* أمر للذكاء: كل لقطة عليها تعديل، ونصها الحالي، والمطلوب بس */
function aiP(P){const R=RV(P),at={};P.shots.forEach((s,i)=>{if(s.rid&&at[s.rid]==null)at[s.rid]=i});const L=R.map.filter(id=>R.items[id]&&!R.items[id].ok&&!R.items[id].fixed&&at[id]!=null);
 return L.length?`أنت مخرج بيراجع ستوري بورد بعد رأي العميل. نفّذ التعديلات دي بس، ومتغيّرش أي حاجة تانية في اللقطة. لو تعديل بيأثر على لقطة تانية، قول رقمها والسبب في سطر.\n\n${L.map(id=>{const i=at[id],s=P.shots[i];return `لقطة ${i+1} (${+s.dur||4} ث)\nالمشهد الحالي: ${(s.desc||'').trim()||'—'}${s.lyric?'\nالكلام: '+s.lyric:''}\nتعديل العميل: ${R.items[id].note}`}).join('\n\n')}\n\nرجّع لكل لقطة: رقمها، والمشهد بعد التعديل، وأمر تعديل قصير للصورة (الحاجة اللي هتتغير، واللي هيفضل ثابت: الوجوه واللبس والمكان والإضاءة).${R.note?'\n\nملاحظة عامة من العميل: '+R.note:''}`:''}

document.addEventListener('change',e=>{if(e.target.matches&&e.target.matches('[data-rvdesc]'))desc=e.target.checked});
let busy=false;
document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('[data-rv]');if(!b)return;e.preventDefault();const P=gP();if(!P)return;const [a,id]=b.dataset.rv.split(':');
 if(a==='img'||a==='file'){if(busy)return;const R=RV(P);
  if(R&&Object.keys(R.items).length&&!confirm('هتبدأ جولة مراجعة جديدة، ورد العميل القديم هيتمسح من هنا. كمّل؟'))return;
  if(R&&Object.keys(R.items).length){PG().st.snap&&PG().st.snap('قبل جولة مراجعة جديدة',true);P.rv=null}
  busy=true;C.toast('⏳ بجهّز…',8000);try{startRound(P);const f=a==='img'?await C.reviewSheets(P):[await C.reviewFile(P)];C.toast('جاهز ✓');rr();await give(f)}catch(x){C.toast('⚠️ ما اتجهزش: '+(x&&x.message||'جرّب تاني'),4000)}finally{busy=false}return}
 if(a==='apply'){const t=document.getElementById('rvIn'),v=t?t.value.trim():'';if(!v){C.toast('الصق رد العميل الأول');return}if(apply(P,v))rr();return}
 if(a==='fixed'){const x=RV(P)&&RV(P).items[id];if(x){x.fixed=!x.fixed;sv();rr()}return}
 if(a==='ai'){const t=aiP(P);if(t)C.send(t);else C.toast('اللقطات دي اتشالت من العمل')}});

/* ================= 📄 السيناريو من ملف ================= */
const MAX=20*1048576,W='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
async function unzip(buf,want){const v=new DataView(buf),n=buf.byteLength;let e=-1;for(let i=n-22;i>=Math.max(0,n-65557);i--)if(v.getUint32(i,true)===0x06054b50){e=i;break}
 if(e<0)throw Error('zip');let p=v.getUint32(e+16,true);const cnt=v.getUint16(e+10,true),D=new TextDecoder();
 for(let k=0;k<cnt&&p+46<=n&&v.getUint32(p,true)===0x02014b50;k++){const m=v.getUint16(p+10,true),cs=v.getUint32(p+20,true),us=v.getUint32(p+24,true),a=v.getUint16(p+28,true),b=v.getUint16(p+30,true),c=v.getUint16(p+32,true),o=v.getUint32(p+42,true),name=D.decode(new Uint8Array(buf,p+46,a));
  if(name===want){if(us>60*1048576)throw Error('big');const s=o+30+v.getUint16(o+26,true)+v.getUint16(o+28,true),d=new Uint8Array(buf,s,cs);if(m===0)return D.decode(d);if(m!==8)throw Error('zip');if(!window.DecompressionStream)throw Error('old');
   return new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()}
  p+=46+a+b+c}
 throw Error('doc')}
const xml=t=>{const d=new DOMParser().parseFromString(t,'application/xml');if(d.getElementsByTagName('parsererror').length)throw Error('doc');return d};
function docxText(t){const out=[];const run=(n,b)=>{for(const c of n.childNodes){if(c.nodeType!==1)continue;const l=c.localName;
   if(l==='Fallback'||l==='del'||l==='moveFrom'||l==='instrText')continue;
   if(l==='p'&&c.namespaceURI===W){const x=[];run(c,x);out.push(x.join('').replace(/[ \t]+$/,''));continue}
   if(l==='t'&&c.namespaceURI===W)b.push(c.textContent);else if(l==='tab'&&n.localName==='r')b.push('\t');else if((l==='br'||l==='cr')&&n.localName==='r')b.push('\n');else run(c,b)}};
 run(xml(t).documentElement,[]);return out.join('\n')}
function plain(buf){const u=new Uint8Array(buf);if(u[0]===0xff&&u[1]===0xfe)return new TextDecoder('utf-16le').decode(buf);if(u[0]===0xfe&&u[1]===0xff)return new TextDecoder('utf-16be').decode(buf);
 try{return new TextDecoder('utf-8',{fatal:true}).decode(buf)}catch(e){return new TextDecoder('windows-1256').decode(buf)}}
C.docText=async function(f){const x=(/\.([a-z0-9]+)$/i.exec(f.name||'')||[])[1]||'',e=x.toLowerCase();if(f.size>MAX)throw Error('big');
 if(e==='pdf'||f.type==='application/pdf')throw Error('pdf');if(e==='doc')throw Error('olddoc');const b=await f.arrayBuffer(),u=new Uint8Array(b);let t;
 if(e==='docx'||(u[0]===0x50&&u[1]===0x4b))t=docxText(await unzip(b,'word/document.xml'));
 else if(e==='fdx')t=[...xml(plain(b)).querySelectorAll('Content > Paragraph')].map(p=>[...p.querySelectorAll('Text')].map(q=>q.textContent).join('')).join('\n');
 else if(['txt','md','fountain',''].includes(e)||/^text\//.test(f.type))t=plain(b);else throw Error('type');
 t=t.replace(/^\ufeff/,'').replace(/\r\n?/g,'\n').replace(/\n{3,}/g,'\n\n').trim();if(!t)throw Error('empty');return t};
const WHY={pdf:'ملفات PDF العربي بتطلع حروفها ملخبطة. افتحه في Word واحفظه docx، أو انسخ النص والصقه',olddoc:'دي صيغة Word القديمة (doc). افتح الملف واحفظه docx',big:'الملف كبير أوي (الحد 20 ميجا)',old:'المتصفح قديم ومش بيفتح Word. حدّث Chrome، أو انسخ النص والصقه',empty:'الملف مفيهوش كلام مكتوب (ممكن يكون صور)',type:'النوع ده مش مدعوم. المدعوم: Word (docx) وtxt وfountain وfdx',zip:'الملف تالف أو عليه كلمة سر',doc:'الملف مش سيناريو Word سليم'};
C.docBtn=k=>`<label class="b" style="display:block;text-align:center;cursor:pointer;margin:6px 0">📄 افتح من ملف Word أو نص<input type="file" accept=".docx,.txt,.md,.fountain,.fdx,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain" data-docin="${k}" style="display:none"></label>`;
document.addEventListener('change',async e=>{const t=e.target;if(!t.dataset||!t.dataset.docin||!t.files||!t.files[0])return;const k=t.dataset.docin,f=t.files[0],P=gP();if(!P)return;let v;
 try{v=await C.docText(f)}catch(x){C.toast('⚠️ '+(WHY[x&&x.message]||WHY.zip),6000);t.value='';return}t.value='';
 if((P[k]||'').trim()){if(!confirm('فيه نص مكتوب، والملف هيتحط مكانه. القديم بيتحفظ في سجل النسخ 🕘. كمّل؟'))return;PG().st.snap&&PG().st.snap('قبل فتح ملف',true)}
 P[k]=v;sv();rr();C.toast('📄 اتفتح: '+v.split(/\s+/).length+' كلمة ✓',4000)});
})();
