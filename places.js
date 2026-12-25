/* places.js — 🧭 طقم جهات المكان (قدام، يمين، ورا، شمال، ومن فوق) + اتجاه الكاميرا لكل لقطة.
   الاستوديو بيبعت صورة الجهة اللي ورا الشخصيات لوحده، وبينبّه لو الكاميرا عدّت خط الحركة. */
(function(){
const C=CORE,esc=C.esc,D=[['n','قدام','front'],['e','يمين','right'],['s','ورا','back'],['w','شمال','left']],K=D.map(d=>d[0]);
const ARW=['↑','↗','→','↘','↓','↙','←','↖'],norm=a=>((Math.round(a/45)*45)%360+360)%360,diff=(a,b)=>{const d=Math.abs(norm(a)-norm(b));return Math.min(d,360-d)};
const get=id=>(C.lib.places||[]).find(x=>x.id===id),wt=(x,k)=>((x.walls||{})[k]||'').trim(),img=(x,k)=>(x.refs||{})['v_'+k]||(k==='n'?x.img:k==='s'?(x.refs||{}).a2:'')||'';
const kit=x=>!!x&&(K.some(k=>(x.refs||{})['v_'+k])||K.some(k=>wt(x,k)));C.placeKit=kit;
/* الزاوية ← الحيطان اللي باينة */
const seen=a=>{a=norm(a);const i=Math.floor(a/90)%4;return a%90?[K[i],K[(i+1)%4]]:[K[i]]},nm=k=>D.find(d=>d[0]===k)[1];
const lab=a=>{const s=seen(a);return s.length>1?'ركن '+nm(s[0])+' و'+nm(s[1]):'جهة '+nm(s[0])};
/* ================= اقتراح المخرج لكل لقطة ================= */
const raw=C.shotCast,size=c=>/ماكرو|تفصيل|قريب|كلوز|close|macro/i.test(c)?1:/متوسط|نص|medium/i.test(c)?2:/واسع|عام|كامل|wide|full/i.test(c)?3:0;
let memo={P:null,t:0,L:[]};
function views(P){if(memo.P===P&&memo.n===(P.shots||[]).length&&performance.now()-memo.t<250)return memo.L;const L=[];let pl='',base=0,first=[],prev=null,pch='',nx=0;
 (P.shots||[]).forEach((s,i)=>{let r;try{r=raw(P,s)}catch(e){r={chars:[],places:[]}}const p=r.places[0],id=p?p.id:'',ch=(r.chars[0]||{}).id||'',cam=[s.cam,s.move].join(' '),nw=!prev||id!==pl;if(nw){pl=id;first=[];nx=0}(r.chars||[]).forEach(q=>{if(!first.includes(q.id))first.push(q.id)});const one=r.chars.length===1&&first.length>1;
  let a,why='';if(nw){a=0;why='أول لقطة في المكان، بتعرّف بيه'}
  else if(s.imgMode==='last'&&!s.img){a=prev.a;why='مكمّلة من آخر كادر، فالاتجاه نفسه'}
  else if(/من الجنب|جانبي|بروفايل|profile/i.test(cam)){a=base+90;why='مكتوب إنها من الجنب'}
  else if(s.grp&&s.grp===prev.s.grp){nx=nx===1?-1:1;a=base+45*nx;why='لقطة متصلة، فالزاوية بتتغيّر 45 درجة من نفس الناحية'}
  else if(size(s.cam||'')===3){a=base;why='لقطة واسعة بترجّع المتفرج للمكان'}
  else if(one){a=base+(first.indexOf(ch)%2?-45:45);why='كل شخصية ليها ناحية ثابتة في المشهد، من غير ما نعدّي الخط'}
  else if(size(s.cam||'')===1){a=prev.a;why='لقطة قريبة على نفس اتجاه اللي قبلها'}
  else{a=prev.a;why='نفس اتجاه اللي قبلها'}
  const man=s.vdir!=null&&s.vdir!=='';if(man){a=+s.vdir;why='اختيارك'}a=norm(a);if(nw)base=a;
  const d=diff(a,base),pd=prev&&!nw?diff(prev.a,base):0,cross=!nw&&d>90&&pd<90;if(!nw&&d>90&&pd===90)base=a;/* عدّى الخط عن طريق لقطة على الخط نفسه: مسموح */
  prev={a,s};pch=ch;L.push({a,man,why,cross,id,p})});memo={P,n:(P.shots||[]).length,t:performance.now(),L};return L}
const act=(v,s)=>!!v&&!!v.p&&(kit(v.p)||s.vdir!=null&&s.vdir!=='');
C.viewOf=(P,s)=>{const i=(P.shots||[]).indexOf(s);if(i<0)return null;const v=views(P)[i];return act(v,s)?v:null};C.viewDrop=()=>{memo.t=0;memo.P=null};
/* المراجع: صورة الجهة اللي الكاميرا باصة عليها بدل الصورة العامة */
C.shotCast=function(P,s){const r=raw(P,s),v=C.viewOf(P,s);if(!v||!r.places.length)return r;const x=r.places[0],W=seen(v.a),h=W.map(k=>[k,img(x,k)]).filter(q=>q[1]),out=h.length?h.map(([k,im],n)=>Object.assign({},x,{id:n?x.id+'#'+k:x.id,name:x.name+' (جهة '+nm(k)+')',base:x.name,img:im})):[Object.assign({},x,{base:x.name})];return {chars:r.chars,places:out.concat(r.places.slice(1))}};
/* النص اللي بيدخل في أمر الصورة وأمر الفيديو */
function txt(P,s){const v=C.viewOf(P,s);if(!v)return '';const x=v.p,W=seen(v.a),d=k=>'حيطة '+nm(k)+(wt(x,k)?' ('+wt(x,k)+')':''),i=K.indexOf(W[0]),L=W.length>1?W[0]:K[(i+3)%4],R=W.length>1?W[1]:K[(i+1)%4],hid=K.filter(k=>!W.includes(k)&&(W.length>1||k===K[(i+2)%4])),miss=W.filter(k=>!img(x,k));
 return '\nاتجاه الكاميرا في المكان «'+x.name+'»: الكاميرا باصة على '+lab(v.a)+'. ورا الشخصيات: '+W.map(d).join('، ومعاها ')+'. ناحية شمال الكادر: '+d(L)+'. ناحية يمين الكادر: '+d(R)+'. مش باين لأنه ورا الكاميرا: '+hid.map(d).join('، ')+'.'+(miss.length===W.length&&x.img?' صورة المكان المرفقة متصوّرة من جهة تانية: خد منها الخامات والألوان والإضاءة بس، وما تحطش الحيطة اللي فيها ورا الشخصيات.':miss.length<W.length?' صورة المكان المرفقة متصوّرة من نفس الاتجاه ده، فالخلفية زيها بالظبط.':'')}
C.viewTxt=txt;
if(typeof PR!=='undefined'&&PR.shotP){const G=()=>p();const a=PR.shotP;PR.shotP=i=>a(i)+txt(G(),G().shots[i]);if(PR.imgP){const b=PR.imgP;PR.imgP=i=>b(i)+txt(G(),G().shots[i])}}
/* ================= كارت الاتجاه جوه اللقطة ================= */
const POS=[[315,0,0],[0,0,1],[45,0,2],[270,1,0],[90,1,2],[225,2,0],[180,2,1],[135,2,2]];let openV=new Set();
window.viewCard=function(i){const P=p(),s=P.shots[i],v=views(P)[i];if(!v||!v.p)return '';const x=v.p,on=act(v,s),W=seen(v.a),miss=W.filter(k=>!img(x,k));
 const cell=(a)=>{const k=a%90?'':K[a/90],im=k&&(x.refs||{})['v_'+k];return `<button class="b" data-vd="${i}:${a}" aria-label="${lab(a)}" aria-pressed="${on&&v.a===a}" style="margin:0;padding:0;height:58px;position:relative;overflow:hidden;${on&&v.a===a?'border:3px solid #10b981;':''}${im?`background:url(${im}) center/cover;`:''}"><span style="background:#000a;border-radius:6px;padding:2px 7px;font-size:${k?14:18}px;color:#fff">${k?nm(k):ARW[a/45]}</span></button>`};
 return `<details data-vcd="${i}" ${openV.has(i)?'open':''} style="border-top:1px dashed #334155;margin-top:8px;padding-top:8px"><summary style="cursor:pointer;font-size:14px"><b>🧭 اتجاه الكاميرا: ${on?ARW[v.a/45]+' '+lab(v.a):'مش محدد'}</b>${on?` <span class="m">${v.man?'اختيارك':'اقتراح المخرج'}</span>`:''}</summary>
 <div class="m" style="margin:4px 0">خريطة «${esc(x.name)}» من فوق. دوس على الجهة اللي الكاميرا تبص عليها، وهي اللي هتبان ورا الشخصيات.${on&&!v.man?'<br>السبب: '+v.why+'.':''}</div>
 <div dir="ltr" style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;max-width:300px;margin:auto">${[0,1,2].map(r=>[0,1,2].map(c=>{const q=POS.find(z=>z[1]===r&&z[2]===c);return q?cell(q[0]):`<div style="display:grid;place-items:center;font-size:22px;height:58px"><span style="display:inline-block;transform:rotate(${on?v.a:0}deg)">⬆️</span></div>`}).join('')).join('')}</div>
 ${v.cross&&on?`<div style="color:#fca5a5;font-size:14px;margin-top:6px">⚠️ الكاميرا عدّت خط الحركة عن اللقطات اللي قبلها، فالشخصيات هتتقلب يمين وشمال. اختار جهة أقرب، أو حط قبلها لقطة من الجنب.</div>`:''}
 ${on&&miss.length?`<div style="color:#fcd34d;font-size:14px;margin-top:6px">🖼️ مفيش صورة لجهة ${miss.map(nm).join(' و')}، فالموديل ممكن يخترعها.</div>`:''}
 <div style="display:flex;gap:6px;margin-top:8px"><button class="b${kit(x)?'':' g'}" data-kit="${x.id}" style="margin:0;flex:1;padding:10px">🧭 صور جهات المكان ${K.filter(k=>img(x,k)).length}/4</button>${v.man?`<button class="b" data-va="${i}" style="margin:0;padding:10px">↩️ اقتراح المخرج</button>`:''}</div></details>`};
document.addEventListener('toggle',e=>{const k=e.target.dataset&&e.target.dataset.vcd;if(k!==undefined)e.target.open?openV.add(+k):openV.delete(+k)},true);
/* كل اتجاهات العمل في نظرة واحدة */
window.viewList=function(){const P=p(),V=views(P),L=(P.shots||[]).map((s,i)=>[s,i,V[i]]).filter(q=>act(q[2],q[0]));if(!L.length)return '';const bad=L.filter(q=>q[2].cross).length;let last='';
 return `<div style="margin-top:12px;font-weight:700">🧭 اتجاهات اللقطات${bad?' <span style="color:#fca5a5">⚠️ '+bad+' عدّت خط الحركة</span>':''}</div>${L.map(([s,i,v])=>{const h=v.id!==last?`<div class="m" style="margin-top:6px">📍 ${esc(v.p.name)}</div>`:'';last=v.id;return h+`<button class="b" data-rgo="${i}" style="display:inline-block;margin:4px 0 0 6px;padding:8px 10px;font-size:14px;${v.cross?'border-color:#ef4444':''}">${typeof SLBL==='function'?SLBL(i):i+1} ${ARW[v.a/45]}</button>`}).join('')}`};
/* ================= طقم الجهات ================= */
const sty=x=>((x.style||'').trim()?'Visual style: '+x.style.trim()+'\n':'')+'Location (Arabic, translate faithfully): '+x.name+'. '+(x.desc||'')+(x.layout?' '+x.layout:'')+(x.light?' الإضاءة: '+x.light:''),walls=x=>K.filter(k=>wt(x,k)).map(k=>D.find(d=>d[0]===k)[2].toUpperCase()+' wall (Arabic): '+wt(x,k)).join('\n');
const RUL='The place is EMPTY: no people. No text, no labels, no arrows, no watermark. Same architecture, furniture, materials, colors and light sources in every direction; each object stays on its own wall and never appears on two walls.';
const sheetP=x=>C.libRole('place')+`Create ONE horizontal image (3:2): a clean 2x2 grid of four photos of the SAME location, equal quarters, no gaps and no borders. All four are taken from the exact same spot in the CENTER of the place, camera height 1.6 m, 24mm lens, level horizon. The camera only turns in place:
Top-left: looking at the FRONT wall.
Top-right: turned 90 degrees to the right, looking at the RIGHT wall.
Bottom-left: turned 180 degrees, looking at the BACK wall.
Bottom-right: turned 270 degrees, looking at the LEFT wall.
Continuity: the right edge of each photo continues exactly at the left edge of the next one, in the order front, right, back, left, front.
${x.img?'The attached image is the approved reference of this place and shows its FRONT direction. Keep it exactly in the top-left photo and design the other three directions to match it.\n':''}${sty(x)}
${walls(x)}
${RUL}`;
const oneP=(x,k)=>{const i=K.indexOf(k),L=K[(i+3)%4],R=K[(i+1)%4],E=q=>D.find(d=>d[0]===q)[2].toUpperCase(),A=att(x,k);return C.libRole('place')+`Create ONE horizontal photo (3:2) of this location, camera in the CENTER of the place at 1.6 m, 24mm lens, level horizon, looking straight at its ${E(k)} wall.
${A.map((q,n)=>'Image '+(n+1)+' is the same place seen from the same spot looking at the '+E(q)+' wall.').join(' ')}
Continuity: the left edge of the new photo continues from the ${E(L)} wall, and the right edge continues into the ${E(R)} wall. Do not repeat objects that belong to other walls.
${sty(x)}
${walls(x)}
${RUL}`};
const att=(x,k)=>K.filter(q=>q!==k&&img(x,q)).slice(0,3);
const planP=x=>C.libRole('place')+`Create ONE clean top-down floor plan of this location, orthographic, seen exactly from above, FRONT wall at the top, RIGHT wall on the right, BACK wall at the bottom, LEFT wall on the left. Show every piece of furniture, door and window in its real position, using the attached photos (all taken from the center: ${K.filter(k=>img(x,k)).map(k=>D.find(d=>d[0]===k)[2]).join(', ')}).
${sty(x)}
${walls(x)}
No people, no text, no watermark.`;
let B=null,X=null,pend=null;
function draw(){const x=X,n=K.filter(k=>img(x,k)).length;B.firstElementChild.innerHTML=`<div style="display:flex;gap:8px;align-items:center"><b style="flex:1;font-size:17px">🧭 جهات «${esc(x.name)}»</b><button class="b" data-kx style="margin:0;padding:10px 14px" aria-label="إغلاق">✕</button></div><div class="m">تخيّل إنك واقف في نص المكان وبتلف: قدام، يمين، ورا، شمال. الصورة الرئيسية هي جهة قدام.</div>
 <div style="border:1px solid #10b981;border-radius:12px;padding:10px;margin-top:10px"><b>⚡ الأسهل: الأربع جهات في صورة واحدة</b><div class="m">بيطلعوا متناسقين لأنهم متولّدين مع بعض. ابعت الأمر لـ ChatGPT، وارفع الصورة، وهتتقص لوحدها.</div><div style="display:flex;gap:6px;margin-top:6px"><button class="b g" data-ks="sheet" style="margin:0;flex:1;padding:11px">📤 ابعت الأمر</button><label class="b" style="margin:0;flex:1;padding:11px;text-align:center;cursor:pointer">🖼️ ارفع الصورة<input type="file" accept="image/*" data-kf="sheet" hidden></label></div></div>
 ${pend?`<div style="border:1px solid #f59e0b;border-radius:12px;padding:10px;margin-top:10px"><b>راجع القص قبل الحفظ</b><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px">${K.map((k,i)=>`<div class="m"><img src="${pend[i]}" alt="" style="width:100%;border-radius:8px">${nm(k)}</div>`).join('')}</div><div style="display:flex;gap:6px;margin-top:6px"><button class="b g" data-kok style="margin:0;flex:2;padding:11px">✓ احفظهم</button><button class="b" data-kno style="margin:0;flex:1;padding:11px">إلغاء</button></div></div>`:''}
 <div style="margin-top:12px;font-weight:700">أو جهة جهة (${n}/4)</div>${K.map(k=>{const im=img(x,k),own=(x.refs||{})['v_'+k];return `<div style="border-top:1px dashed #334155;padding:10px 0"><div style="display:flex;gap:8px;align-items:center">${im?`<img src="${im}" alt="" style="width:96px;height:64px;object-fit:cover;border-radius:8px">`:'<div style="width:96px;height:64px;border:1px dashed #64748b;border-radius:8px;display:grid;place-items:center">❔</div>'}<b style="flex:1">${ARW[K.indexOf(k)*2]} ${nm(k)}${k==='n'&&!own&&x.img?' <span class="m">(الرئيسية)</span>':''}</b>${own?`<button class="b r" data-kd="${k}" style="margin:0;padding:8px 12px" aria-label="امسح">🗑️</button>`:''}</div>
  <input data-kw="${k}" value="${esc(wt(x,k))}" placeholder="على الحيطة دي إيه؟ مثال: ${{n:'رفوف الدوا والكاونتر',e:'باب المخزن وساعة',s:'واجهة إزاز وباب الشارع',w:'تلاجة وكرسيين'}[k]}" style="margin-top:6px"><div style="display:flex;gap:6px;margin-top:6px"><button class="b" data-ks="${k}" style="margin:0;flex:1;padding:10px">📤 أمر الجهة</button><label class="b" style="margin:0;flex:1;padding:10px;text-align:center;cursor:pointer">🖼️ ارفع<input type="file" accept="image/*" data-kf="${k}" hidden></label></div></div>`}).join('')}
 <div style="border-top:1px dashed #334155;padding:10px 0"><div style="display:flex;gap:8px;align-items:center">${(x.refs||{}).v_top?`<img src="${x.refs.v_top}" alt="" style="width:96px;height:64px;object-fit:cover;border-radius:8px">`:'<div style="width:96px;height:64px;border:1px dashed #64748b;border-radius:8px;display:grid;place-items:center">❔</div>'}<b style="flex:1">🗺️ من فوق <span class="m">(اختياري، ليك إنت)</span></b></div><div style="display:flex;gap:6px;margin-top:6px"><button class="b" data-ks="top" style="margin:0;flex:1;padding:10px" ${n?'':'disabled'}>📤 الأمر</button><label class="b" style="margin:0;flex:1;padding:10px;text-align:center;cursor:pointer">🖼️ ارفع<input type="file" accept="image/*" data-kf="top" hidden></label></div></div>`}
const keep=()=>{X._ts=Date.now();const ok=C.libSave();C.viewDrop();return ok!==false};
C.viewKit=function(id){X=get(id);if(!X){C.toast('احفظ المكان الأول');return}pend=null;if(B)B.remove();B=document.createElement('div');B.id='kitBox';B.style.cssText='position:fixed;inset:0;z-index:99;background:#000c;display:flex;align-items:flex-end';B.innerHTML='<div role="dialog" aria-modal="true" aria-label="جهات المكان" style="background:#0f172a;border:1px solid #38bdf8;border-radius:16px 16px 0 0;width:100%;height:94vh;overflow:auto;padding:14px 14px 40px;color:#fff;box-sizing:border-box"></div>';document.body.appendChild(B);document.body.style.overflow='hidden';draw()};
function close(){if(B)B.remove();B=null;document.body.style.overflow='';C._rerender&&C._rerender()}
async function split(file){const u=URL.createObjectURL(file),im=new Image();try{await new Promise((r,j)=>{im.onload=r;im.onerror=j;im.src=u});const w=im.width/2,h=im.height/2,m=Math.round(Math.min(w,h)*.012),o=[];for(const[cx,cy]of[[0,0],[1,0],[0,1],[1,1]]){const sw=w-2*m,sh=h-2*m,k=Math.min(1,900/sw),c=document.createElement('canvas');c.width=Math.round(sw*k);c.height=Math.round(sh*k);c.getContext('2d').drawImage(im,cx*w+m,cy*h+m,sw,sh,0,0,c.width,c.height);o.push(c.toDataURL('image/jpeg',.85))}return o}finally{URL.revokeObjectURL(u)}}
const files=(x,L)=>L.map(k=>C.dataFile(img(x,k),'place-'+D.find(d=>d[0]===k)[2])).filter(Boolean);
document.addEventListener('click',e=>{const b=e.target.closest('[data-kit],[data-kx],[data-ks],[data-kd],[data-kok],[data-kno],[data-vd],[data-va]');if(B&&e.target===B){close();return}if(!b)return;const d=b.dataset;
 if(d.kit){e.preventDefault();C.viewKit(d.kit);return}
 if(d.vd||d.va){const P=p(),i=+(d.vd||d.va).split(':')[0],s=P.shots[i];openV.add(i);if(d.vd)s.vdir=+d.vd.split(':')[1];else delete s.vdir;C.viewDrop();C._page.st.save();C._rerender&&C._rerender();return}
 if(!B)return;if(d.kx!==undefined)close();
 else if(d.ks){const x=X,k=d.ks;if(k==='sheet')C.sendFiles(sheetP(x),x.img?[C.dataFile(x.img,'place-front')]:[]);else if(k==='top')C.sendFiles(planP(x),files(x,K.filter(q=>img(x,q))));else C.sendFiles(oneP(x,k),files(x,att(x,k)))}
 else if(d.kd){if(!confirm('تمسح صورة جهة '+nm(d.kd)+'؟'))return;delete X.refs['v_'+d.kd];keep();draw()}
 else if(d.kok!==undefined){X.refs=X.refs||{};K.forEach((k,i)=>{X.refs['v_'+k]=pend[i]});if(!X.img)X.img=pend[0];pend=null;if(keep())C.toast('✓ الأربع جهات اتحفظوا، وكل لقطة هتاخد جهتها لوحدها',4000);draw()}
 else if(d.kno!==undefined){pend=null;draw()}});
document.addEventListener('change',async e=>{const d=e.target.dataset||{};if(!B||!d.kf||!e.target.files[0])return;const f=e.target.files[0],top=B.firstElementChild;if(d.kf==='sheet'){try{pend=await split(f);draw();top.scrollTop=0}catch(x){C.toast('الصورة ما اتقرتش')}return}const v=await C.shrinkImg(f,900);if(!v){C.toast('الصورة ما اتقرتش');return}X.refs=X.refs||{};X.refs['v_'+d.kf]=v;if(d.kf==='n'&&!X.img)X.img=v;const y=top.scrollTop;if(keep())C.toast('✓ اتحفظت');draw();top.scrollTop=y});
document.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.kw;if(!B||!k)return;X.walls=X.walls||{};X.walls[k]=e.target.value;clearTimeout(X_t);X_t=setTimeout(keep,500)});let X_t=0;
})();
