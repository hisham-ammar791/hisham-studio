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
const rate=()=>({slow:.55,fast:1.1})[W().rate]||.75;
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
/* ---------- البداية ---------- */
addEventListener('resize',size);addEventListener('pagehide',()=>w&&save());
await rebuild();size();
let pv=0,lc='',slow=0;const loop=n=>{const d=Math.min(.1,(n-pv)/1000||0);pv=n;if(play){if(!rec&&d>.055&&++slow>40&&q>.8){q=q>1?1:.8;slow=0;size()}T+=d*rate();if(T>=w.end){T=w.end;play=false;dirty=3;if(rec)setTimeout(()=>rec?.state==='recording'&&rec.stop(),400)}const c=w.camAt(T).c;if(c!==lc){lc=c;sync()}const x=w.list().map(a=>a.segs[a.idx(T)]).find(s=>s.say);if(!rec)say(x?x.say:'')}
  if(play||rec||dirty>0){dirty--;draw(T);ui()}requestAnimationFrame(loop)};requestAnimationFrame(loop);
window.GAME={get w(){return w},get D(){return D},rebuild,placeOf,VERBS,shot(t,W_,H_){rn.setPixelRatio(1);rn.setSize(W_,H_,false);cam.aspect=W_/H_;draw(t);return rn.domElement.toDataURL('image/jpeg',.9)}};
}catch(e){console.error(e);C.log&&C.log('game',e);say('⚠️ اللعبة ما اتفتحتش: '+e.message)}
