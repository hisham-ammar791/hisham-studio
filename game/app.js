/* واجهة لعبة الإخراج: الأعمال والمشاهد والأزرار والتصوير. المحرك في engine.js والقاموس في verbs.js */
import {load,buildScene,aimCam,swingDoors,DEMO,LOOKS} from './engine.js';
import {VERBS,CATS,CAMV,camDur,search,read,names} from './verbs.js';
import PL from './places.js';
const THREE=window.THREE,C=window.CORE,$=i=>document.getElementById(i),say=s=>$('ms').textContent=s;
try{
await C.libReady();
/* ---------- ملفات الأعمال ---------- */
const KEY='hs_game_works',uid=()=>'g'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),CAST=()=>[{id:'h',name:'دكتور إتش',look:'doctor'},{id:'f',name:'عمو فهيم',look:'old'}];
const mkS=(n,p)=>({id:uid(),name:n,place:p||'shop',text:'',cmds:[]}),mkW=(n,p)=>({id:uid(),name:n,cast:CAST(),style:'',scenes:[mkS('مشهد 1',p)],sc:0,miss:[]});
let D=null;try{const big=await C.restoreBig(KEY);D=JSON.parse(big||localStorage.getItem(KEY)||'null')}catch(e){C.log&&C.log('game load',e)}
if(!D||!Array.isArray(D.list)||!D.list.length)D={cur:0,list:[mkW('هبد طبي')]};
const W=()=>D.list[D.cur]||D.list[D.cur=0],S=()=>W().scenes[W().sc]||W().scenes[W().sc=0];
const save=()=>{S().cmds=w.cmds;C.persist(KEY,JSON.stringify(D))};
const libP=()=>(C.lib.places||[]).filter(x=>x.name),placeOf=id=>{if(PL[id])return PL[id];const x=libP().find(q=>'lib:'+q.id===id);return x&&x.maket&&(x.maket.rooms||[]).length?{...JSON.parse(JSON.stringify(x.maket)),name:x.name,customs:x.maket.customs||{}}:null};
/* ---------- العرض ---------- */
const rn=new THREE.WebGLRenderer({canvas:$('cv'),antialias:true,preserveDrawingBuffer:true});rn.outputEncoding=THREE.sRGBEncoding;rn.shadowMap.enabled=true;rn.shadowMap.type=THREE.PCFSoftShadowMap;rn.toneMapping=THREE.ACESFilmicToneMapping;rn.toneMappingExposure=1;
const cam=new THREE.PerspectiveCamera(50,9/16,.05,80);let w,view,T=0,play=false,who='',tg='',mode='walk',with_=false,cat=0,tags={},dirty=3,rec=null,blob=null,q=1.5;
const size=()=>{if(rec)return;const b=$('st').getBoundingClientRect();if(!b.width)return;rn.setPixelRatio(Math.min(devicePixelRatio,q));rn.setSize(b.width,b.height,false);cam.aspect=b.width/b.height;dirty=3};
const draw=t=>{for(const a of w.list())a.pose(t);swingDoors(w,view,t);aimCam(cam,w,t,view);rn.render(view.S,cam)};
const ui=()=>{for(const a of w.list()){const g=tags[a.id]??=Object.assign($('st').appendChild(document.createElement('div')),{className:'tag',textContent:a.name});g.classList.toggle('on',a.id===who);const p=a.head().add(new THREE.Vector3(0,.35,0)).project(cam);g.hidden=play||p.z>1||Math.abs(p.x)>1||Math.abs(p.y)>1;g.style.left=(p.x+1)*50+'%';g.style.top=(1-p.y)*50+'%'}
  $('tl').max=Math.max(.01,w.end);$('tl').value=T;$('pl').textContent=play?'⏸ وقّف':'▶ شغّل'};
const btns=(id,L,f)=>$(id).replaceChildren(...L.map(([n,k])=>{const b=document.createElement('button');b.type='button';b.textContent=n;b.onclick=()=>{f(k);sync()};b.dataset.k=k;return b}));
const sync=()=>{dirty=3;for(const[i,v]of[['who',who],['wh',with_?'1':''],['md',mode],['sp',W().rate||''],['cm',w.camAt(T).c],['tg',tg],['sy',W().style],['ct',$('fq').value?'':String(cat)]])for(const b of $(i).children)b.setAttribute('aria-pressed',b.dataset.k===v);
  $('ln').textContent=w.end?'مدة المشهد '+(w.end/rate()).toFixed(1)+' ث'+(w.end/rate()>15?' ⚠️ أطول من 15 ثانية (حد Seedance للمرة الواحدة). قسّمه على مشهدين.':''):''};
/* ---------- الأوامر ---------- */
const lab=v=>w.L.cname==='المكتب'?v.n.replace('الكاونتر','المكتب'):v.n,has=v=>w.L.counter||!(/^(customer|leaveCounter|vault)$/.test(v.do)||v.x.behind);
const title=c=>c.cam?CAMV.find(v=>v.c===c.cam).n:c.do==='goto'?'يروح لـ'+c.on:c.do==='go'?'يروح للمكان':VERBS[c.v]?.n||VERBS.find(v=>v.do===c.do)?.n||'الأمر';
const push=c=>{const pr=w.cmds.filter(x=>x.do).at(-1);c.t=!c.cam&&with_&&pr?pr.start+.5:T;w.cmds.push(c);w.build();if(c.cam){play=!!camDur(c.cam);say('🎥 '+title(c)+' من الثانية '+T.toFixed(1))}else{T=c.start;play=!c.no;say(c.no||'');if(c.no){w.cmds.pop();w.build()}}save()};
const vb=()=>{const f=$('fq').value.trim(),l=(f?search(f):VERBS.filter(v=>v.cat===cat)).filter(has);btns('ac',l.map(v=>[lab(v),v.i]),k=>push({who,to_:tg,do:VERBS[k].do,v:+k,mode}));if(!l.length)$('ac').textContent='الفعل ده لسه مش في القاموس'};
const whoB=()=>{btns('who',w.list().map(a=>[a.name,a.id]),k=>{who=k;whoB()});const o=w.list().filter(a=>a.id!==who);if(!o.some(a=>a.id===tg))tg=o[0]?.id;$('tb').hidden=o.length<2;btns('tg',o.map(a=>[a.name,a.id]),k=>tg=k)};
btns('ct',CATS.map((c,i)=>[c,i]),k=>{cat=+k;$('fq').value='';vb()});$('fq').oninput=()=>{vb();sync()};
btns('wh',[['بعد اللي قبلها',''],['في نفس الوقت','1']],k=>with_=!!k);btns('md',[['يمشي','walk'],['يجري','run'],['يتخفّى','sneak']],k=>mode=k);
btns('cm',CAMV.map(v=>[v.n,v.c]),k=>push({cam:k,who}));
/* سرعة المشهد كله (حركة وإشارات وكلام)، بتمشي على المشهد المكتوب والمتصوّر */
const rate=()=>({slow:.7,fast:1.35})[W().rate]||1;
btns('sp',[['🐢 بطيء','slow'],['🚶 طبيعي',''],['⚡ سريع','fast']],k=>{W().rate=k;save();T=0;play=w.end>0});
btns('sy',[['عادية',''],['هادية','calm'],['سريعة','fast'],['مهزوزة','shaky']],k=>{W().style=w.style=k;w.build();save();needs()});
/* ---------- بناء المكان والشخصيات ---------- */
let bt=0;const rebuild=async()=>{const me=++bt;play=false;say('⏳ بيتبني…');let M=placeOf(S().place),note='';if(!M){note='المكان ده ملوش مجسم، فتحت الصيدلية الجاهزة مكانه';S().place='shop';M=PL.shop}
  await new Promise(r=>setTimeout(r,30));const old=view,nw=await load(M,W().cast);if(me!==bt)return;w=nw;$('st').querySelectorAll('.tag').forEach(e=>e.remove());tags={};
  view=buildScene(rn);for(const a of w.list())view.S.add(a.obj);if(old){old.S.traverse(o=>{o.geometry?.dispose?.();o.skeleton?.dispose?.()});old.S.environment?.dispose()}
  w.style=W().style;w.cmds=S().cmds||[];w.build();if(!w.ac[who])who=(W().cast[1]||W().cast[0]).id;T=0;all();save();say(note)};
const opt=(e,L,v)=>{e.replaceChildren(...L.map(([k,n,d])=>{const o=new Option(n,k);o.disabled=!!d;return o}));e.value=v};
const guess=x=>{const t=(x.name+' '+(x.look||'')).replace(/[أإآ]/g,'ا');const f=/بنت|طفله|طفلة|شابة|شابه|فتاه|فتاة|سيده|سيدة|مدام|محجب|امراه|امرأة|دكتورة|دكتوره|زوجة|زوجته|ام /.test(t),k=/طفل|طفلة|صغير|سنوات|سنين/.test(t);return f?(k?'kid':/دكتور|صيدلان/.test(t)?'lady':/شاب|فتا/.test(t)?'girl':'woman'):k?'boy':/مسن|عجوز|كبير|جد|سبعين|ستين/.test(t)?'old':/دكتور|صيدل|بالط|طبيب/.test(t)?'doctor':'man'};
const all=()=>{whoB();vb();const n=[...new Set(w.L.objs.map(o=>o.name))];$('ob').hidden=!n.length;btns('og',n.map(x=>[x,x]),k=>push({who,do:'goto',on:k,mode}));
  $('wt').textContent='📁 '+W().name+' ← '+S().name;opt($('wk'),D.list.map((x,i)=>[i,x.name]),D.cur);opt($('sc'),W().scenes.map((x,i)=>[i,x.name]),W().sc);
  opt($('pc'),[...Object.entries(PL).map(([k,v])=>[k,'🏗️ '+v.name+' (جاهز)']),...libP().map(x=>{const ok=!!(x.maket&&(x.maket.rooms||[]).length);return['lib:'+x.id,(ok?'📚 ':'🖼️ ')+x.name+(ok?'':' (محتاج مجسم)'),!ok]})],S().place);
  $('cs').replaceChildren(...W().cast.map((c,i)=>{const d=document.createElement('div');d.className='r';const nI=Object.assign(document.createElement('input'),{value:c.name,id:'nm'+i});nI.setAttribute('aria-label','الاسم');const l=document.createElement('select');l.id='lk'+i;l.setAttribute('aria-label','الشكل');opt(l,Object.entries(LOOKS).map(([k,v])=>[k,v[0]]),c.look);nI.onchange=()=>{c.name=nI.value.trim()||c.name;rebuild()};l.onchange=()=>{c.look=l.value;rebuild()};d.append(nI,l);if(W().cast.length>2){const x=document.createElement('button');x.textContent='🗑';x.style.flex='none';x.setAttribute('aria-label','شيل '+c.name);x.onclick=()=>{W().cast.splice(i,1);rebuild()};d.append(x)}return d}));
  const full=W().cast.length>=4;$('ca').hidden=full;const lc=(C.lib.chars||[]).filter(x=>x.name&&!W().cast.some(c=>c.name===x.name));$('cl').hidden=!lc.length||full;opt($('cl'),[['','+ من المكتبة'],...lc.map(x=>[x.id,x.name])],'');
  $('tx').value=S().text||'';$('rs').replaceChildren();$('dm').hidden=!(S().place==='shop'&&w.ac.h&&w.ac.f);needs();sync()};
const addC=(name,look)=>{const u=['a','b','c','d','e','h','f'].find(k=>!W().cast.some(c=>c.id===k));W().cast.push({id:u,name,look});rebuild()};
$('ca').onclick=()=>addC('شخصية '+(W().cast.length+1),'man');$('cl').onchange=e=>{const x=C.lib.chars.find(q=>q.id===e.target.value);if(x)addC(x.name,guess(x))};
$('pc').onchange=e=>{S().place=e.target.value;w.cmds=S().cmds=S().cmds.filter(c=>c.do!=='go');rebuild()};
$('wk').onchange=e=>{D.cur=+e.target.value;rebuild()};$('sc').onchange=e=>{W().sc=+e.target.value;rebuild()};
$('wa').onclick=()=>{const n=(prompt('اسم العمل الجديد')||'').trim();if(!n)return;const x=mkW(n,S().place),L=(C.lib.chars||[]).filter(c=>(c.works||[]).includes(n)).slice(0,4);if(L.length>1)x.cast=L.map((c,i)=>({id:'hfab'[i],name:c.name,look:guess(c)}));D.list.push(x);D.cur=D.list.length-1;rebuild()};
$('wn').onclick=()=>{const n=(prompt('اسم العمل',W().name)||'').trim();if(n){W().name=n;all();save()}};$('sn').onclick=()=>{const n=(prompt('اسم المشهد',S().name)||'').trim();if(n){S().name=n;all();save()}};
$('wx').onclick=()=>{if(!confirm('تمسح عمل «'+W().name+'» بكل مشاهده؟'))return;D.list.splice(D.cur,1);if(!D.list.length)D.list.push(mkW('عمل جديد'));D.cur=0;rebuild()};
$('sa').onclick=()=>{W().scenes.push(mkS('مشهد '+(W().scenes.length+1),S().place));W().sc=W().scenes.length-1;rebuild()};
$('sx').onclick=()=>{if(!confirm('تمسح «'+S().name+'»؟'))return;W().scenes.splice(W().sc,1);if(!W().scenes.length)W().scenes.push(mkS('مشهد 1'));W().sc=0;rebuild()};
/* ---------- احتياجات العمل ---------- */
const needL=()=>{const x=W(),n=x.name,L=[];[...new Set(x.scenes.map(s=>s.place))].forEach(p=>{const m=placeOf(p);L.push([!!m,'📍 '+(m?m.name:'مكان محذوف')])});
  libP().filter(p=>(p.works||[]).includes(n)&&!(p.maket&&(p.maket.rooms||[]).length)).forEach(p=>L.push([false,'📍 '+p.name+': محتاج مجسم']));x.cast.forEach(c=>L.push([true,'👤 '+c.name+' ('+LOOKS[c.look][0]+')']));
  (C.lib.chars||[]).filter(c=>(c.works||[]).includes(n)&&!x.cast.some(q=>q.name===c.name)).forEach(c=>L.push([false,'👤 '+c.name+': في المكتبة ومش مضافة للعبة']));(x.miss||[]).forEach(m=>L.push([false,'🎭 مش في القاموس: '+m]));L.push([true,'🎥 الكاميرا: '+({calm:'هادية',fast:'سريعة',shaky:'مهزوزة'}[x.style]||'عادية')]);return L};
const needs=()=>$('nd').replaceChildren(...needL().map(([ok,t])=>{const i=document.createElement('li');i.textContent=(ok?'✅ ':'❌ ')+t;if(!ok)i.className='x';return i}));
$('nc').onclick=()=>C.copy('احتياجات عمل جديد: '+W().name+'\n'+needL().map(([ok,t])=>(ok?'موجود: ':'ناقص: ')+t).join('\n')+(S().text?'\n\nالمشهد:\n'+S().text:''),'الاحتياجات اتنسخت ✓');
/* ---------- المشهد المكتوب ---------- */
$('tx').oninput=()=>{S().text=$('tx').value;clearTimeout($('tx').t);$('tx').t=setTimeout(save,500)};
$('go').onclick=()=>{S().text=$('tx').value;const L=read(S().text,names(W().cast),{cname:w.L.cname,objs:[...new Set(w.L.objs.map(o=>o.name))]});w.cmds=[];w.build();
  for(const R of L)for(const c of R.cmds){c.t=w.act;w.cmds.push(c);w.build();if(c.no){R.no=c.no;w.cmds.pop();w.build()}}
  const nm=c=>c.cam?'🎥 '+title(c)+(/auto|wide|door|side|top/.test(c.cam)?'':' ('+w.ac[c.who].name+')'):w.ac[c.who].name+': '+(c.say?'«'+c.say+'»':title(c)+(c.on&&c.do==='sit'?' على '+c.on:''))+(c.to_&&/punch|ko|slap|kick|shove|grab|hug|shake|give|chase|look|approach|gun/.test(c.do)?' ← '+w.ac[c.to_].name:'');
  $('rs').replaceChildren(...L.map(R=>{const i=document.createElement('li'),b=(t,c)=>{const s=document.createElement(c?'span':'b');s.textContent=t+' ';if(c)s.className=c;i.append(s)};R.cmds.filter(c=>!c.no).forEach(c=>b('✅ '+nm(c)));if(R.mood)b('✅ '+R.mood+' (مع الكلام اللي بعده)');if(R.speaker||!R.cmds.length&&!R.bad.length&&!R.mood)b('✅ '+R.line);R.bad.forEach(x=>b('❌ مش في القاموس: '+x,'x'));if(R.no)b('⚠️ '+R.no,'x');return i}));
  W().miss=[...new Set([...(W().miss||[]).filter(m=>{const r=read(m,names(W().cast),{});return r[0]&&r[0].bad.length}),...L.flatMap(R=>R.bad.length?[R.line]:[])])].slice(-30);save();needs();T=0;play=w.end>0;sync();scrollTo({top:0})};
/* ---------- التشغيل ---------- */
$('pl').onclick=()=>{if(!play&&T>=w.end-.02)T=0;play=!play;dirty=3};$('tl').oninput=e=>{play=false;T=+e.target.value;sync()};
$('un').onclick=()=>{const c=w.cmds.pop();if(!c){say('مفيش أوامر تتلغي');return}w.build();play=false;T=w.end;save();sync();say('اتلغى: '+title(c))};
$('nw').onclick=()=>{if(w.cmds.length&&!confirm('تفضّي أوامر المشهد ده؟'))return;w.cmds=[];w.build();T=0;play=false;save();sync();say('')};$('dm').onclick=()=>{if(w.cmds.length&&!confirm('المشهد الجاهز هيتحط مكان أوامر المشهد ده. تكمّل؟'))return;w.cmds=DEMO();w.build();T=0;play=true;save();sync();scrollTo({top:0})};
const ray=new THREE.Raycaster();$('cv').onclick=e=>{if(rec)return;const b=$('cv').getBoundingClientRect();ray.setFromCamera({x:(e.clientX-b.left)/b.width*2-1,y:1-(e.clientY-b.top)/b.height*2},cam);
  for(const a of w.list())if(ray.ray.distanceToPoint(a.head())<.3){who=a.id;whoB();sync();return}
  const p=ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),new THREE.Vector3());if(p){push({who,do:'go',to:[p.x,p.z],mode});sync()}};
/* ---------- التصوير ---------- */
const ext=()=>blob.type.includes('mp4')?'mp4':'webm',fname=()=>(W().name+' '+S().name).replace(/[^\u0600-\u06FF\w \-]/g,'').trim()+'.'+ext();
$('rc').onclick=()=>{if(rec)return;const mt=['video/mp4;codecs=avc1.42E028','video/mp4','video/webm;codecs=vp9','video/webm'].find(m=>window.MediaRecorder?.isTypeSupported(m));if(!w.end){say('اعمل حركة الأول');return}if(!mt){say('المتصفح ده مش بيدعم التسجيل');return}
  T=0;play=false;rn.setPixelRatio(1);rn.setSize(720,1280,false);cam.aspect=9/16;draw(0);const ch=[];rec=new MediaRecorder($('cv').captureStream(30),{mimeType:mt,videoBitsPerSecond:9e6});rec.ondataavailable=e=>e.data.size&&ch.push(e.data);
  rec.onstop=()=>{blob=new Blob(ch,{type:mt.split(';')[0]});rec=null;size();$('sv').hidden=false;$('sh').hidden=!navigator.canShare;$('rc').textContent='⏺ صوّر فيديو';say('الفيديو جاهز ✓')};rec.start(500);play=true;$('rc').textContent='🔴 بيصوّر…';say('');scrollTo({top:0})};
$('sv').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=fname();a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)};
$('sh').onclick=async()=>{const f=new File([blob],fname(),{type:blob.type});try{if(navigator.canShare({files:[f]}))await navigator.share({files:[f]});else $('sv').onclick()}catch(e){if(e.name!=='AbortError')$('sv').onclick()}};
$('sd').onclick=()=>{const u=new Set(w.cmds.filter(c=>c.do).flatMap(c=>[c.who,c.to_]).filter(Boolean)),L=w.list().filter(a=>u.has(a.id)),EN={doctor:'man in a white lab coat',lady:'woman in a hijab and white lab coat',old:'old man with white hair and moustache',man:'man in a blue shirt',woman:'woman in a hijab and long dress',girl:'young woman with long hair',boy:'little boy',kid:'little girl'},look=Object.fromEntries(W().cast.map(c=>[c.id,c.look]));
  const say_=w.cmds.filter(c=>c.say).map(c=>w.ac[c.who].name+': «'+c.say+'»');if(!L.length){say('اعمل حركة الأول');return}
  C.copy('@Video1 is a rough 3D previz. Use it ONLY as the reference for blocking, body motion, timing and camera movement. Do not copy its mannequin look.\n'+L.map((a,i)=>'Replace the '+EN[look[a.id]]+' in @Video1 with @Image'+(i+1)+' ('+a.name+'); keep the exact face and outfit of @Image'+(i+1)+'.').join('\n')+'\nLocation: exactly the place in @Image'+(L.length+1)+'.\nMatch @Video1 shot by shot: same positions, same actions in the same order, same camera angles and cuts.'+(say_.length?'\nDialogue in Egyptian Arabic, natural lip sync, in this order:\n'+say_.join('\n'):'\nNo dialogue.')+'\nDuration: '+Math.min(15,Math.ceil(w.end/rate()))+'s, 9:16. No on-screen text.','أمر Seedance اتنسخ ✓ ارفع معاه الفيديو وصور الشخصيات والمكان بالترتيب')};
/* ---------- 📐 برومبت بالسكيم من غير فيديو: كل حاجة متاخدة من المشهد نفسه، والإحساس بيتسأل ---------- */
const CE={wide:['w','front'],follow:['w','back','تتابع'],close:['c','front'],two:['m','side'],high:['m','high'],low:['m','low'],side:['w','side'],door:['w','front'],top:['w','top'],ots:['m','ots'],behind:['m','back'],pov:['m','pov'],eyes:['xc','front'],hands:['xc','high'],still:['m','front'],zoom:['c','front'],push:['mc','front'],zoomout:['w','front'],orbit:['m','front'],pan:['m','front'],shake:['m','front']},
 CM={follow:'smooth tracking shot, following the subject at a steady distance',behind:'tracking shot from behind the subject',zoom:'slow zoom in to the face',push:'slow, steady push-in',zoomout:'slow zoom out to reveal the place',orbit:'slow orbit around the subject',pan:'slow pan from one person to the other',shake:'handheld, subtle natural shake',pov:'handheld at eye height, very subtle'},
 HITS=/^(throw|punch|slap|kick|shove|ko|grab)$/,X=C.sch;
const scheme=()=>{const A=w.list(),used=new Set(w.cmds.filter(c=>c.do&&!c.no).flatMap(c=>[c.who,c.to_])),L=A.filter(a=>used.has(a.id)||a.start.seated),tg=Object.fromEntries(L.map((a,i)=>[a.id,'CHAR'+(i+1)])),lib=n=>(C.lib.chars||[]).find(c=>c.name===n),acts=w.cmds.filter(c=>c.do&&!c.no),R=rate(),r=t=>Math.round(t/R*2)/2,hits=[];
  for(const c of acts)if(HITS.test(c.do)){const o=w.ac[c.to_]||w.other(w.ac[c.who]),s=o&&o.segs.find(s=>s.t0>=c.start&&/Hit_|Death/.test(s.clip));if(s)hits.push({t:s.t0,c,o})}
  let B=[0,...w.cams.map(c=>c.t).filter(t=>t>.3&&t<w.end-.5&&!hits.some(h=>Math.abs(h.t-t)<.9)),...hits.map(h=>h.t)].sort((a,b)=>a-b);B=B.filter((t,i)=>!i||t-B[i-1]>=.6||hits.some(h=>h.t===t));
  const nm=c=>{let t=title(c);if(c.p==='bottle')t=t.replace('علبة','زجاجة دوا');const m={run:' وهو بيجري',sneak:' وهو بيتسحّب'}[c.mode]||'';return tg[c.who]+' '+t+m+(c.to_&&tg[c.to_]&&/^(punch|ko|slap|kick|shove|grab|hug|shake|give|chase|look|approach|gun|throw|shoot|away)$/.test(c.do)?' (الهدف: '+tg[c.to_]+')':'')+'.'};
  const keepA=cam.aspect;cam.aspect=9/16;const sh=B.map((t,i)=>{const e=B[i+1]??w.end,k=w.camAt(t+.05),u=Math.min(e-.05,t+(e-t)*.5),h0=hits.find(h=>h.t===t),h1=hits.find(h=>h.t===e),C_=CE[k.c]||CE.wide;for(const a of A)a.pose(u);aimCam(cam,w,u,view);cam.updateMatrixWorld();cam.updateProjectionMatrix();
    const seen=[],F=L.map(a=>{const p=a.head().project(cam);if(p.z>1||Math.abs(p.x)>1.05||Math.abs(p.y)>1.1)return acts.some(c=>c.who===a.id&&c.start>=t-.02&&c.start<e-.02)?tg[a.id]+' comes into the frame during the shot':'';seen.push(a);const d=a.head().distanceTo(cam.position);return tg[a.id]+(p.x<-.25?' on the left of the frame':p.x>.25?' on the right of the frame':' in the center of the frame')+(d>4.5?', in the background':d<1.6?', in the foreground':'')}).filter(Boolean);
    const Z=seen.map(a=>{const q=a.at(u),f=[Math.sin(q.ry),Math.cos(q.ry)],o=L.filter(b=>b!==a).find(b=>{const z=b.at(u),x=z.x-q.x,y=z.z-q.z,d=Math.hypot(x,y)||1;return(x*f[0]+y*f[1])/d>.85});return tg[a.id]+(o?' looks at '+tg[o.id]:' looks straight ahead')});
    const N=acts.filter(c=>!c.say&&c.start>=t-.02&&c.start<e-.02).sort((a,b)=>a.start-b.start),on=N.length?[]:acts.filter(c=>!c.say&&c.start<t).filter(c=>w.ac[c.who].segs[w.ac[c.who].idx(t+.1)].path).slice(-1),D=acts.filter(c=>c.say&&c.start>=t-.02&&c.start<e-.02);
    const ac=[...(h0?[h0.c.do==='ko'?tg[h0.o.id]+' falls to the ground.':tg[h0.o.id]+' jolts back from the impact.']:[]),...on.map(c=>tg[c.who]+' keeps moving: '+nm(c).slice(tg[c.who].length+1)),...N.map(nm)];
    return{m:{scene:L.filter(a=>w.ac[a.id].segs[w.ac[a.id].idx(t+.05)].seated&&seen.includes(a)).map(a=>tg[a.id]+' is sitting').join('; '),size:X.by(X.SIZE,C_[0])[2],angle:X.by(X.ANG,C_[1])[2],frame:F.join('; '),move:CM[k.c]||'static camera, no pan, tilt, zoom or shake',emo:seen.map(a=>{const x=(S().emo||{})[a.id];return x?tg[a.id]+' '+((C.DEMO.find(d=>d[0]===x)||[])[2]||x):''}).filter(Boolean).join('; '),gaze:Z.join('; '),start:h0?X.CUTA:'',acts:ac,end:h1?X.CUTB:'',say:D.map(c=>tg[c.who]+' says: "'+c.say+'"'),sound:h1?'the impact is heard exactly on the cut':''},a:r(t),b:Math.max(r(t)+1,r(e))}});cam.aspect=keepA;dirty=3;
  for(let i=1;i<sh.length;i++){const d=Math.max(1,sh[i].b-sh[i].a);sh[i].a=sh[i-1].b;sh[i].b=sh[i].a+d}
  const G=[];for(const x of sh){const g=G.at(-1);if(g&&x.b-g[0].a<=15)g.push(x);else G.push([x])}
  /* قبل التلامس وبعده يفضلوا في نفس الفيديو */for(let i=1;i<G.length;i++)if(G[i][0].m.start===X.CUTA&&G[i-1].length>1)G[i].unshift(G[i-1].pop());
  const M=w.L.M,ws=L.map(a=>{const c=lib(a.name),lk=W().cast.find(q=>q.id===a.id);return tg[a.id]+' = '+a.name+': '+(c?[C.charLook(c).replace(/\s*\n\s*/g,' '),c.costume&&(c.look||'').trim()?'Clothes: '+c.costume.replace(/\s*\n\s*/g,' '):''].filter(Boolean).join('. ')||'exactly as in the attached reference image':'exactly as in the attached reference image')});
  return G.map((g,i)=>{const o=g[0].a,tot=g.at(-1).b-o;return{t:G.length>1?'الجزء '+(i+1)+' من '+G.length+' ('+tot+' ث)':'',n:'ارفع الصور بالترتيب: '+L.map((a,k)=>(k+1)+') '+a.name).join('، ')+'، '+(L.length+1)+') المكان',
    x:'[FORMAT] '+g.length+' shot'+(g.length>1?'s with clean cuts':'')+', '+tot+' seconds in total, vertical 9:16, real-time speed\n[STYLE] same art style as the attached reference images\n[CAST + WARDROBE]\n'+ws.join('\n')+'\n[PLACE] '+(M.name||w.L.name||'')+(M.look?': '+String(M.look).replace(/\s*\n\s*/g,' '):'')+'\n[LIGHT] exactly the light of the attached place image\n[REFERENCES] '+L.map((a,k)=>'@Image'+(k+1)+' = '+tg[a.id]).join(', ')+', @Image'+(L.length+1)+' = the place\n\n'+g.map((x,k)=>X.block(x.m,k+1,x.a-o,x.b-o)).join('\n')+'\n'+X.RULES({})}})};
$('sg').onclick=()=>{if(!w.end){say('اعمل حركة الأول');return}play=false;const go=()=>{X.show('📐 برومبت المشهد',scheme());all_()},all_=()=>{dirty=3},used=new Set(w.cmds.filter(c=>c.do&&!c.no).flatMap(c=>[c.who,c.to_])),L=w.list().filter(a=>used.has(a.id)&&!(S().emo||{})[a.id]);if(!L.length){go();return}
  const o=X.sheet('<b>❓ إحساس كل شخصية في المشهد</b>'+L.map(a=>'<label style="display:block;margin-top:10px">'+C.esc(a.name)+'<select data-em="'+a.id+'" style="width:100%;min-height:46px;font-size:16px;font-family:inherit;background:#0b1220;color:#fff;border:1px solid #334155;border-radius:10px;padding:8px;margin-top:4px">'+C.opts(C.DEMO.map(d=>[d[0],d[0]?d[1]:'— اختار']),'')+'</select></label>').join('')+'<button data-g="ok" style="width:100%;margin-top:12px">✓ احفظ وطلّع البرومبت</button><button data-g="x" style="width:100%;margin-top:6px">إلغاء</button>','#f59e0b');
  o.onclick=e=>{const b=e.target.closest('[data-g]');if(e.target===o||b?.dataset.g==='x'){o.remove();return}if(!b)return;const m={...(S().emo||{})};for(const q of o.querySelectorAll('[data-em]'))if(q.value)m[q.dataset.em]=q.value;S().emo=m;save();o.remove();go()}};
/* ---------- البداية ---------- */
addEventListener('resize',size);addEventListener('pagehide',()=>w&&save());
await rebuild();size();
let pv=0,lc='',slow=0;const loop=n=>{const d=Math.min(.1,(n-pv)/1000||0);pv=n;if(play){if(!rec&&d>.055&&++slow>40&&q>.8){q=q>1?1:.8;slow=0;size()}T+=d*rate();if(T>=w.end){T=w.end;play=false;dirty=3;if(rec)setTimeout(()=>rec?.state==='recording'&&rec.stop(),400)}const c=w.camAt(T).c;if(c!==lc){lc=c;sync()}const x=w.list().map(a=>a.segs[a.idx(T)]).find(s=>s.say);if(!rec)say(x?x.say:'')}
  if(play||rec||dirty>0){dirty--;draw(T);ui()}requestAnimationFrame(loop)};requestAnimationFrame(loop);
window.GAME={get w(){return w},get D(){return D},rebuild,placeOf,VERBS,shot(t,W_,H_){rn.setPixelRatio(1);rn.setSize(W_,H_,false);cam.aspect=W_/H_;draw(t);return rn.domElement.toDataURL('image/jpeg',.9)}};
}catch(e){console.error(e);C.log&&C.log('game',e);say('⚠️ اللعبة ما اتفتحتش: '+e.message)}
