/* takes.js — سجل المحاولات لكل لقطة + جملة الحوار بصوت مسجل */
(function(){
const C=window.CORE,esc=C.esc;
/* سبب الفشل ← أصغر تعديل يتجرّب الأول */
const WHY=[['face','الوش أو الشكل اتغيّر','ارفع صورة الشخصية نفسها كمرجع وقلّل وصف ملامحها في الأمر، وابعد عن اللقطات اللي وشها صغير.'],
 ['body','أيدي أو جسم غلط','قرّب الكادر عشان الأيدي تطلع بره، أو خلي اليد ثابتة على حاجة.'],
 ['act','الحركة غلط أو مش كاملة','اكتب حركة واحدة بس، واقطع الباقي للقطة تانية.'],
 ['cam','الكاميرا مش زي المطلوب','سيب حركة كاميرا واحدة أو خليها ثابتة، وابدأ الأمر بيها.'],
 ['talk','الكلام أو الشفايف غلط','قصّر الجملة، أو سجّلها بصوتك من «🎙️ جملة مسجلة» وارفعها مع Seedance 2.5.'],
 ['text','كتابة ظهرت في الصورة','شيل أي كلام مكتوب من صور المراجع، واكتب No subtitles في أول الأمر وآخره.'],
 ['place','المكان أو الخلفية اتغيّرت','ارفع مرجع المكان، أو ابدأ من آخر كادر في اللقطة اللي قبلها.'],
 ['phys','حركة مش منطقية أو تشوّه','بطّأ الحركة وقصّر اللقطة، أو ورّي رد الفعل بدل الفعل نفسه.'],
 ['other','سبب تاني','غيّر حاجة واحدة بس في الأمر عشان تعرف إيه اللي فرق.']];
C.TAKE_WHY=WHY;const why=k=>WHY.find(x=>x[0]===k)||WHY[WHY.length-1],PG=()=>C._page,open=new Set();
const model=()=>C.vt()[1];
C.takesOf=P=>(P.shots||[]).flatMap((s,i)=>(s.takes||[]).map(t=>Object.assign({i},t)));
C.takesStats=P=>{const L=C.takesOf(P),ok=L.filter(t=>t.ok).length,W={},M={};L.forEach(t=>{if(!t.ok)W[t.w]=(W[t.w]||0)+1;const m=M[t.m]=M[t.m]||{n:0,ok:0};m.n++;if(t.ok)m.ok++});return {n:L.length,ok,why:Object.entries(W).sort((a,b)=>b[1]-a[1]),models:Object.entries(M).sort((a,b)=>b[1].n-a[1].n)}};
const n2=n=>n===1?'محاولة واحدة':n===2?'محاولتين':n<=10?n+' محاولات':n+' محاولة';
function box(P,i){const s=P.shots[i],T=s.takes||[],f=T.filter(t=>!t.ok),last=T[T.length-1],key=PG().ns+i,cnt={};f.forEach(t=>cnt[t.w]=(cnt[t.w]||0)+1);
 const tip=last&&!last.ok?why(last.w):null,rep=tip&&cnt[last.w]>=3;
 return `<div class="m" style="display:flex;gap:6px;align-items:center;flex-wrap:wrap"><b style="color:#fff">🎯 المحاولات</b><span>${T.length?n2(T.length)+(T.some(t=>t.ok)?' • نجحت ✓':''):'لسه مفيش'}</span></div>
 <div style="display:flex;gap:6px;margin-top:6px"><button class="b" data-tk="ok:${i}" style="flex:1;margin:0;padding:11px">✅ نجحت</button><button class="b" data-tk="no:${i}" style="flex:1;margin:0;padding:11px" aria-expanded="${open.has(key)}">❌ فشلت</button></div>
 ${open.has(key)?`<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px"><span class="m" style="flex:1 1 100%">فشلت ليه؟</span>${WHY.map(w=>`<button class="b" data-tk="w:${i}:${w[0]}" style="margin:0;padding:9px 10px">${w[1]}</button>`).join('')}</div>`:''}
 ${tip?`<div class="m" style="margin-top:6px;color:#fcd34d">${rep?'⛔ نفس السبب '+cnt[last.w]+' مرات. ما تعيدش بنفس الأمر. ':'💡 '}${tip[2]}${last.w==='other'?'':' وغيّر حاجة واحدة بس في المحاولة الجاية.'}</div>`:''}
 ${T.length?`<details style="margin-top:6px"><summary class="m" style="cursor:pointer">سجل اللقطة</summary>${T.map((t,k)=>`<div style="border-top:1px dashed #334155;padding:6px 0;font-size:13px"><div style="display:flex;gap:6px;align-items:center"><span style="flex:1">${t.ok?'✅':'❌'} ${k+1}. ${esc(t.m||'')}${t.ok?'':' • '+esc(why(t.w)[1])}</span>${t.p?`<button class="b" data-tk="cp:${i}:${k}" style="margin:0">📋 الأمر</button>`:''}<button class="b" data-tk="x:${i}:${k}" style="margin:0" aria-label="امسح المحاولة">🗑️</button></div></div>`).join('')}</details>`:''}
 <details style="margin-top:6px" ${s.vrec||REC&&REC.i===i?'open':''}><summary class="m" style="cursor:pointer">🎙️ جملة مسجلة بصوتك (اختياري)</summary>
 <div class="m" style="margin-top:4px">سجّل جملة اللقطة بالمصري والشخصية تحرّك شفايفها عليها. <b style="color:#fcd34d">التسجيل بيفضل على الموبايل، وبيخرج منه بس لما ترفعه إنت لموقع التوليد.</b></div>
 ${s.vrec?`<div style="font-size:14px;margin-top:6px">✓ متسجل ${s.vrec.d||'?'} ث</div><label style="display:flex;gap:8px;align-items:center;font-size:14px;margin-top:6px"><input type="checkbox" data-vron="${i}" ${s.vrecOn?'checked':''} style="width:22px;height:22px">استخدمها في اللقطة دي</label>${s.vrecOn&&!((C.vPlat()||{}).audio)?`<div class="m" style="color:#fcd34d">${esc(model())} مش متسجل عندنا إنه بيقبل ملف صوت. اختار Seedance 2.5 من «🎯 تطبيق الفيديو».</div>`:''}${s.vrec.d>10?'<div class="m" style="color:#fcd34d">الأفضل جملة أقصر من 10 ثواني.</div>':''}`:''}
 <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">${REC&&REC.i===i?`<button class="b r" data-tk="stop:${i}" style="margin:0;padding:11px">⏹ وقف التسجيل</button>`:`<button class="b" data-tk="rec:${i}" style="margin:0;padding:11px">🎙️ ${s.vrec?'سجّل من جديد':'سجّل'}</button>`}<label class="b" style="margin:0;padding:11px;cursor:pointer">📁 اختار ملف<input type="file" accept="audio/*" data-vrf="${i}" hidden></label>${s.vrec?`<button class="b" data-tk="play:${i}" style="margin:0;padding:11px">▶️ اسمع</button><button class="b" data-tk="save:${i}" style="margin:0;padding:11px">📤 الملف</button><button class="b" data-tk="vdel:${i}" style="margin:0;padding:11px">🗑️</button>`:''}</div></details>`}
/* الكارت بيتحط بعد زرار «تمت» في أي استوديو من غير ما نلمس صفحته */
function put(){const pg=PG(),app=document.getElementById('app');if(!pg||!app)return;const P=pg.st.get();
 app.querySelectorAll('[data-a="done"][data-i],[data-a="doneNext"][data-i]').forEach(b=>{const i=+b.dataset.i,sh=b.closest('.shot');if(!sh||!P.shots||!P.shots[i]||sh.querySelector('[data-tkbox]'))return;const d=document.createElement('div');d.dataset.tkbox=i;d.style.cssText='margin-top:10px;padding-top:8px;border-top:1px dashed #334155';d.innerHTML=box(P,i);
  if(b.dataset.a==='doneNext')b.before(d);else sh.appendChild(d)})}
const redo=i=>{const d=document.querySelector('[data-tkbox="'+i+'"]');if(d)d.innerHTML=box(PG().st.get(),i)};
let tm=0;new MutationObserver(()=>{if(tm)return;tm=requestAnimationFrame(()=>{tm=0;put()})}).observe(document.documentElement,{childList:true,subtree:true});
/* ملخص العمل كله فوق البورد */
if(C.boardBar){const _b=C.boardBar;C.boardBar=P=>{const S=C.takesStats(P);if(!S.n)return _b(P);const top=S.why[0];
 return _b(P)+`<div class="c"><b>🎯 سجل المحاولات</b><div class="m">${n2(S.n)}، نجح منهم ${S.ok} (${Math.round(S.ok/S.n*100)}٪)${top?'.<br>أكتر سبب فشل: <b>'+esc(why(top[0])[1])+'</b> ('+top[1]+'). '+esc(why(top[0])[2]):''}${S.models.length>1?'<br>'+S.models.map(([m,x])=>esc(m)+': '+x.ok+' من '+x.n).join(' • '):''}</div></div>`}}
/* آخر أمر اتنسخ لكل لقطة: بيتسجل مع المحاولة */
let _PR=null;const _w=C.wrapPR;C.wrapPR=function(PR,g){const r=_w.apply(this,arguments);_PR=PR;return r};
const prompt=i=>{try{return String(_PR&&_PR.shotP?_PR.shotP(i):'').slice(0,1800)}catch(e){return ''}};
/* ---------- التسجيل ---------- */
let REC=null;const K=(P,s)=>'vrec:'+s.vrec.id,drop=s=>{const id=s.vrec&&s.vrec.id;if(id&&PG().st.get().shots.filter(x=>x.vrec&&x.vrec.id===id).length<2)C.idb.del('vrec:'+id)};
function wav(b){const n=b.length,r=b.sampleRate,c=b.numberOfChannels,v=new DataView(new ArrayBuffer(44+n*2)),w=(o,s)=>[...s].forEach((x,i)=>v.setUint8(o+i,x.charCodeAt(0)));w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,r,true);v.setUint32(28,r*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
 const D=[];for(let k=0;k<c;k++)D.push(b.getChannelData(k));for(let i=0;i<n;i++){let x=0;for(const d of D)x+=d[i];x=Math.max(-1,Math.min(1,x/c));v.setInt16(44+i*2,x*32767,true)}return new Blob([v],{type:'audio/wav'})}
async function keep(i,blob){let b;const A=new (window.AudioContext||window.webkitAudioContext)();try{b=await A.decodeAudioData(await blob.arrayBuffer())}catch(e){C.toast('⚠️ ملف الصوت ده ما اتقراش');return}finally{A.close&&A.close()}
 if(b.duration<.3){C.toast('التسجيل قصير أوي، جرّب تاني');return}if(b.duration>30){C.toast('⚠️ التسجيل أطول من 30 ثانية، قصّره',4000);return}
 const s=PG().st.get().shots[i];if(!s)return;const id=Date.now().toString(36),ok=await C.idb.set('vrec:'+id,{blob:wav(b)});if(!ok){C.toast('⚠️ التسجيل ما اتحفظش، المساحة مليانة');return}drop(s);s.vrec={id,d:Math.round(b.duration*10)/10};s.vrecOn=true;PG().st.save();redo(i);C.toast('✓ اتحفظ التسجيل على الموبايل')}
const vfile=async s=>{const r=s&&s.vrec&&await C.idb.get(K(0,s));return r&&r.blob?new File([r.blob],'audio1.wav',{type:'audio/wav'}):null};
/* التسجيل يطلع مع ملفات اللقطة لو المنصة بتقبل صوت */
const vf=C.videoFiles;C.videoFiles=async function(P,i){const v=await vf.call(C,P,i),s=(P.shots||[])[i],u=C.vPlat();if(!s||!s.vrecOn||!u||!u.audio)return v;const f=await vfile(s);if(!f){C.toast('⚠️ التسجيل مش على الجهاز ده',4000);return v}v.files.push(f);if(!u.sd)v.notes.push('SPEECH: the attached audio1.wav is the exact recorded line; the visible speaker lip-syncs to it. Do not add or change words.');return v};
document.addEventListener('change',e=>{const d=e.target.dataset||{};if(d.vron!==undefined){const s=PG().st.get().shots[+d.vron];s.vrecOn=e.target.checked;PG().st.save();redo(+d.vron)}if(d.vrf!==undefined&&e.target.files[0])keep(+d.vrf,e.target.files[0])});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-tk]');if(!b||!PG())return;const [a,i0,k]=b.dataset.tk.split(':'),i=+i0,pg=PG(),P=pg.st.get(),s=P.shots[i];if(!s)return;const key=pg.ns+i;
 const log=t=>{const T=s.takes=s.takes||[],p=prompt(i),prev=[...T].reverse().find(x=>x.p);T.push(Object.assign({t:Date.now(),m:model()},t,p&&(!prev||prev.p!==p)?{p}:{}));if(T.length>40)T.shift()};
 if(a==='ok'){log({ok:1});open.delete(key);pg.st.save();redo(i);C.toast('✅ اتسجلت محاولة ناجحة');return}
 if(a==='no'){open.has(key)?open.delete(key):open.add(key);redo(i);return}
 if(a==='w'){log({ok:0,w:k});open.delete(key);pg.st.save();redo(i);return}
 if(a==='cp'){await C.copy(s.takes[+k].p,'اتنسخ أمر المحاولة ✓');return}
 if(a==='x'){if(!confirm('تمسح المحاولة دي من السجل؟'))return;s.takes.splice(+k,1);pg.st.save();redo(i);return}
 if(a==='rec'){if(REC)return;try{const st=await navigator.mediaDevices.getUserMedia({audio:true}),m=new MediaRecorder(st),L=[];m.ondataavailable=x=>L.push(x.data);m.onstop=()=>{st.getTracks().forEach(x=>x.stop());clearTimeout(REC&&REC.t);REC=null;redo(i);keep(i,new Blob(L,{type:m.mimeType}))};REC={i,m,t:setTimeout(()=>m.state!=='inactive'&&m.stop(),30000)};m.start();redo(i)}catch(x){REC=null;C.toast('⚠️ المايك مش مسموح. اسمح للموقع بالمايك من إعدادات Chrome، أو اختار ملف',5000)}return}
 if(a==='stop'){REC&&REC.m.state!=='inactive'&&REC.m.stop();return}
 if(a==='vdel'){if(!confirm('تمسح التسجيل؟'))return;drop(s);delete s.vrec;delete s.vrecOn;pg.st.save();redo(i);return}
 const f=(a==='play'||a==='save')&&await vfile(s);if(a!=='play'&&a!=='save')return;if(!f){C.toast('⚠️ التسجيل مش على الجهاز ده');return}
 if(a==='play'){const au=new Audio(URL.createObjectURL(f));au.onended=()=>URL.revokeObjectURL(au.src);au.play();return}
 try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return}}catch(x){if(x&&x.name==='AbortError')return}const l=document.createElement('a');l.href=URL.createObjectURL(f);l.download='shot'+(i+1)+'-voice.wav';l.click()});
C._takeWhy=why;put();
})();
