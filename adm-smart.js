/* adm-smart.js — في ماكينة الإعلانات:
   ⭐ ترشيح الشكل من كلام الإعلان، 🎥 حركة كاميرا وانتقالات متنوعة، 📋 بيانات الإعلان كاملة قبل البناء.
   الترشيح قواعد ثابتة على الكلمات والمقاس والنوع، من غير ذكاء اصطناعي ولا أرقام أداء. */
(function(){
const A=window.ADM_PRO,F=window.ADM_FRAMES,isPro=A.isPro,DIR=A.DIR,cl=(a,b=0,c=1)=>Math.max(b,Math.min(c,a)),eo=p=>1-Math.pow(1-cl(p),3),io=p=>{p=cl(p);return p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2},esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const dk=()=>P.pro&&DIR[P.pro.d]?P.pro.d:'studio',PRO_M={pro:1,carousel:1,chat:1,menu:1,chart:1};

/* ===== 🎥 انتقالات جديدة ===== */
Object.assign(TRANS,{'p-dive':'احترافي: غوص بالزوم','p-whip':'احترافي: لفّة كاميرا سريعة','p-iris':'احترافي: دايرة بتفتح','p-push':'احترافي: زقّة جنب بعمق','p-split':'احترافي: نصّين بيتفتحوا'});
const keepV=$('scTrans').value;fillSelect($('scTrans'),TRANS);$('scTrans').value=keepV;
const _cp=comp;comp=function(x,a,b,p,type,w,h,seed){if(!/^p-(dive|whip|iris|push|split)$/.test(type))return _cp(x,a,b,p,type,w,h,seed);
 const e=io(p),q=A.curPal(),at=(k,s,al,dx,dy)=>{if(al<=0)return;x.save();x.globalAlpha=al;x.translate(w/2+(dx||0),h/2+(dy||0));x.scale(s,s);x.drawImage(k,-w/2,-h/2,w,h);x.restore()};
 x.save();x.fillStyle=q.bg;x.fillRect(0,0,w,h);
 if(type==='p-dive'){at(b,.82+.18*eo(p),1);const s=1+2.2*e*e,al=1-cl((p-.35)/.5);at(a,s,al);if(al>0)at(a,s*1.05,al*.35)}
 else if(type==='p-whip'){const d=seed%2?1:-1,X=e*w*d,bl=Math.sin(Math.PI*p)*w*.09,put=(o,al)=>{x.globalAlpha=al;x.drawImage(a,-X+o,0,w,h);x.drawImage(b,w*d-X+o,0,w,h)};put(0,1);for(const o of[-1,-.66,-.33,.33,.66,1])put(o*bl,.2)}
 else if(type==='p-iris'){at(a,1+.08*e,1);const r=e*Math.hypot(w,h)*.56;x.beginPath();x.arc(w/2,h*.46,r*1.05+w*.012,0,7);x.fillStyle=q.acc;x.fill();x.beginPath();x.arc(w/2,h*.46,r,0,7);x.clip();at(b,1.1-.1*e,1)}
 else if(type==='p-push'){const d=seed%2?1:-1;at(a,1-.12*e,1,-e*w*.45*d);x.fillStyle=`rgba(0,0,0,${.35*e})`;x.fillRect(0,0,w,h);x.shadowColor='rgba(0,0,0,.45)';x.shadowBlur=w*.05;x.drawImage(b,(1-e)*w*1.06*d,0,w,h)}
 else{at(b,1.12-.12*e,1);const o=e*h*.52;x.save();x.beginPath();x.rect(0,-o,w,h/2);x.clip();x.drawImage(a,0,-o,w,h);x.restore();x.save();x.beginPath();x.rect(0,h/2+o,w,h/2+1);x.clip();x.drawImage(a,0,o,w,h);x.restore();if(p<.98){x.fillStyle=q.acc;const t=h*.006*(1-e);x.fillRect(0,h/2-o-t,w,t);x.fillRect(0,h/2+o,w,t)}}
 x.restore()};

/* ===== 🎥 الكاميرا: المشهد كله بيتحرك، وبحدود صغيرة عشان الكلام ما يخرجش من الكادر ===== */
function pcam(m,t,d,hot,W,H){const p=cl(t/Math.max(.5,d)),k0=dk()==='swiss'?(hot?.7:.6):hot?1.3:1;const k=k0*(W>H*1.2?.55:1);let z=1,x=0,y=0;
 if(m==='push')z=1+.055*k*p;else if(m==='pull')z=1+.055*k*(1-p);
 else if(m==='panL'||m==='panR'){z=1+.045*k;x=(m==='panL'?.5-p:p-.5)*W*.034*k}
 else if(m==='crane'){z=1+.045*k;y=(.5-io(p))*H*.034*k}
 else if(m==='freeze'){const a=cl(p/.7);z=1+.07*k*a*a}
 else if(m==='crash'||m==='impact'){const s=Math.min(1.1,d*.38),a=cl((t-s)/.28);z=1+.012*p+.06*k*eo(a);if(t>s+.28){const u=t-s-.28,e=Math.exp(-u*9);if(m==='impact'){x=Math.sin(u*70)*W*.007*e;y=Math.cos(u*83)*H*.004*e}else z+=Math.sin(u*26)*.008*e}}
 return{z:Math.max(1,z),x,y}}
let live=false;const _rt=renderTime;renderTime=function(t){live=true;try{_rt(t)}finally{live=false}};
const _ds=drawScene;drawScene=function(x,sc,t,i){_ds(x,sc,t,i);if(!live||!isPro(sc)||!sc.cam||sc.cam==='none')return;const c=x.canvas,w=c.width,h=c.height,q=pcam(sc.cam,t,sc.dur,P.motion==='hot',w,h);if(q.z<1.0005&&!q.x&&!q.y)return;x.save();x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='copy';x.imageSmoothingEnabled=true;x.drawImage(c,0,0,w,h,w/2+q.x-w*q.z/2,h/2+q.y-h*q.z/2,w*q.z,h*q.z);x.restore()};

/* المخرج: يوزّع الحركات والانتقالات. كل أسلوب له 3 انتقالات بس عشان الإعلان يفضل قطعة واحدة */
const TS={studio:['p-rise','p-iris','p-dive'],swiss:['p-block','p-whip','p-split'],noir:['p-dip','p-focus','p-dive'],paper:['p-sheet','p-push','p-iris'],glass:['p-focus','p-push','p-dive'],girih:['p-star','p-iris','p-focus']};
const MO={calm:['هادية','انتقال واحد ناعم'],cine:['سينمائية','تقريب وابتعاد وانتقالات متنوعة'],hot:['حماسية','تقريب خاطف وانتقالات سريعة']};
const READ={pro_list:1,pro_steps:1,pro_menu:1,pro_bars:1,pro_chat:1,pro_vs:1};
function camFor(s,i,n,hot){const k=s.layout;if(k==='pro_end')return'push';if(READ[k])return s.dur>3&&!hot?'pull':'push';if(k==='pro_num')return hot?'impact':'crash';if(i===0)return hot?'crash':'push';const L=hot?['crash','panL','freeze','panR','impact']:['pull','panL','push','crane','panR'];return L[(i-1)%L.length]}
function trFor(i,n,hot){const T=TS[dk()];if(i===n-1)return T[0];return hot?[T[2],T[1],T[0]][(i-1+3)%3]:T[(i-1+3)%3]}
function direct(){const M=P.motion;if(!M||P.mode==='carousel')return;const S=P.scenes,n=S.length,key=M+'|'+dk(),sg=DIR[dk()].tr;S.forEach((s,i)=>{if(!isPro(s))return;const calm=M==='calm',nk=key+'|'+i+'/'+n+'|'+s.layout,fresh=s.mk!==nk;if(fresh)s.mk=nk;if(!s.mc&&fresh)s.cam=calm?'none':camFor(s,i,n,M==='hot');if(s.mt)s.trans=s.mt;else if(fresh||s.trans===sg)s.trans=calm?sg:trFor(i,n,M==='hot')})}
$('scTrans').onchange=(o=>e=>{o(e);const s=curScene();if(s&&isPro(s)){s.mt=e.target.value;save()}})($('scTrans').onchange);
$('scCam').onchange=(o=>e=>{o(e);const s=curScene();if(s&&isPro(s)){s.mc=1;save();const a=startOf(cur.scene);playFrom(a,{endT:a+s.dur})}})($('scCam').onchange);
$('scCam').closest('label').classList.remove('olds');$('scCam').closest('label').style.display='';
function setMotion(m,quiet){if(!quiet)pushUndo();P.motion=m;P.scenes.forEach(s=>{delete s.mk;delete s.mc;delete s.mt});direct();save();if(!quiet){buildSceneUI();moUI();playFrom(0)}}
function moUI(){const h=$('moHost');if(!h)return;h.innerHTML='<h3>🎥 الحركة والانتقالات</h3><div class="btns">'+Object.entries(MO).map(([k,v])=>`<button data-mo="${k}" class="${(P.motion||'calm')===k?'on pri':''}" style="flex:1">${v[0]}</button>`).join('')+`</div><div class="m">${MO[P.motion||'calm'][1]}. ولكل مشهد لوحده تقدر تغيّر الانتقال وحركة الكاميرا من «③ المشاهد».</div>`;h.querySelectorAll('[data-mo]').forEach(b=>b.onclick=()=>setMotion(b.dataset.mo))}

/* ===== ⭐ الترشيح ===== */
const AR='\\u0621-\\u064A',word=l=>new RegExp('(?<!['+AR+'])(?:و?(?:ال|بال|لل|فال|[بلف])?)('+l+')(?:ة|ه|ات|ين|ك|نا|ها|ي|كم)?(?!['+AR+'])');
const RF=[
 ['shop',3,'صيدلي|صيدليه|محل|مطعم|كافيه|سوبر ماركت|ماركت|بقال|مخبز|فرع|فروع|معرض|متجر|بوتيك|زورنا|فاتحين|مفتوحين|بصريات|حلواني','الفاترينة بتحسسه إنه واقف قدام مكانك'],
 ['billboard',3,'خصم|خصومات|عرض|عروض|تخفيض|تخفيضات|افتتاح|وفر|لحد الخميس|لفترة محدودة','العرض بيبان كبير زي إعلانات الطرق'],
 ['phone',3,'واتساب|واتس|تطبيق|ابلكيشن|أونلاين|اونلاين|توصيل|دليفري|موقع|موقعنا|رسالة|ابعت','العميل هيطلب من موبايله، فشكل الموبايل طبيعي'],
 ['tv',3,'زمان|نوستالجيا|جدو|تيتا|مسلسل|رمضان|كوميدي|فزورة','التلفزيون القديم بيشد بالحنين'],
 ['cinema',3,'فيلم|سينما|قصة|حكاية|حكايه|بطل|مفاجأة','الستارة بتعمل تشويق قبل الكلام'],
 ['museum',3,'عطر|عطور|برفان|مجوهرات|دهب|ذهب|فضة|ساعة يد|ساعات|هاند ميد|فاخر|فخم|تحفة|لوحات','البرواز بيدّي المنتج قيمة'],
 ['stadium',3,'حفلة|حفله|ماتش|مباراة|مسابقة|مهرجان|جيم|رياضة|تمرين|بطولة|جمهور','الجمهور والأضواء بيدّوا حماس'],
 ['bus',2,'زحمة|مواصلات|مشوار|طول اليوم|شغل|شغلك|الصبح|تعبان|طريق','نفس اللحظة اللي العميل بيعيشها في الشارع'],
 ['news',3,'خبر|أخبار|اخبار|أول مرة|اول مرة|معلومة|معلومه|هل تعلم|سر|أسرار|أخطاء|اخطاء|نصيحة|نصايح|حقيقة|خرافة|لأول مرة','الجرنان بيخلي المعلومة تبان مهمة'],
 ['polaroid',3,'فرح|أفراح|خطوبة|عيلة|عيله|أطفال|اطفال|ذكريات|سفر|رحلة|هدية|هديه|هدايا|تصوير|عيد ميلاد','الصور الفورية بتحسس بالدفا والذكريات'],
 ['book',3,'كورس|كورسات|مدرسة|مدرسه|تعليم|كتاب|كتب|درس|دروس|مذاكرة|حضانة|شرح|دليل','الكتاب مناسب لكلام فيه شرح'],
 ['film',2,'كاميرا|استوديو|مونتاج|فيديوهات|مشاهد|كلاسيك','شريط الفيلم لايق على شغل التصوير']].map(r=>[r[0],r[1],word(r[2]),r[3]]);
const RD=[['swiss',3,'خصم|خصومات|عرض|عروض|تخفيض|تخفيضات|وفر|افتتاح'],['noir',3,'عطر|عطور|برفان|فاخر|فخم|مجوهرات|دهب|ذهب|ساعات|سينما|فيلم'],['paper',3,'أطفال|اطفال|عيلة|مطعم|أكل|اكل|وجبة|وجبات|حضانة|مدرسة|حلويات|لعب|كيك|مخبز'],['glass',3,'تطبيق|برنامج|خدمة|خدمات|عيادة|حجز|احجز|أونلاين|موقع|شركة|كورس|أسنان|اسنان'],['girih',4,'رمضان|عيد|مصري|تراث|فرعوني|فوانيس|كحك|أصالة'],['studio',2,'كريم|بشرة|منتج|عناية|سيروم|شامبو|صيدلي|صيدليه|دوا|دواء|نظارة|نضارة|زجاجة']].map(r=>[r[0],r[1],word(r[2])]);
function recommend(){const t=((P.idea||'')+' \n '+P.scenes.map(s=>{const c=extract(s);return[c.title,c.num,c.sub,...(c.items||[]),c.cta].filter(Boolean).join(' ')}).join(' \n ')).replace(/[\u064B-\u0652]/g,''),b=(P.biz||'').replace(/[\u064B-\u0652]/g,''),sc={},why={};
 RF.forEach(([k,w,r,y])=>{const m=b.match(r),n=t.match(r);if(m||n){sc[k]=(m?w+1.5:0)+(n?w:0);why[k]='عشان كلامك فيه «'+(m||n)[1]+'»: '+y}});
 const add=(k,v,y)=>{sc[k]=(sc[k]||0)+v;if(!why[k])why[k]=y};const S=P.scenes,h=S[0]?extract(S[0]).title||'':'',hw=h.split(/\s+/).filter(Boolean).length;
 if(hw&&hw<=5)add('billboard',1,'جملتك الأولى قصيرة وتتقري بسرعة على لوحة');
 if(P.images.filter(i=>IMGS[i]&&i!==P.brand.logoId).length>=3)add('polaroid',2,'عندك كذا صورة، وكل صورة تنزل لوحدها');
 if(P.ratio==='16:9'){add('cinema',1.5,'المقاس العرضي لايق على شاشة السينما');if(sc.phone)sc.phone-=3}else add('phone',.5,'الناس هتشوفه على الموبايل');
 if(P.tone==='كوميدي خفيف')add('tv',1.5,'الجو الكوميدي لايق على التلفزيون القديم');if(P.tone==='هادئ وفخم')add('museum',1.5,'الجو الهادي الفخم لايق على المتحف');
 const dense=S.filter(s=>READ[s.layout]).length;if(P.videos.some(v=>VIDS[v]))add('none',4.2,'عندك لقطات فيديو، والأحسن تملى الشاشة');if(S.length&&dense/S.length>=.5)add('none',4.5,'الكلام فيه تفاصيل كتير محتاجة الشاشة كلها');if(['carousel','whiteboard','toon','audiogram'].includes(P.mode))add('none',20,'النوع ده بيشتغل أحسن من غير إطار');
 const L=Object.entries(sc).filter(x=>x[1]>0&&F.ALL[x[0]]).sort((x,y)=>y[1]-x[1]).slice(0,3).map(([k])=>({k,why:why[k]}));
 let d=null,bs=0;RD.forEach(([k,w,r])=>{const v=(r.test(b)?w+1:0)+(r.test(t)?w:0);if(v>bs){bs=v;d=k}});if(P.tone==='هادئ وفخم'&&bs<4)d='noir';
 const hot=/خصم|عرض|عروض|افتتاح|حفلة|ماتش|جيم/.test(t),m=P.tone==='هادئ وفخم'?'cine':P.tone==='معلوماتي وموثوق'?'cine':hot?'hot':'cine';return{frames:L,dir:d||dk(),motion:m}}
function applyRec(k,all,r){pushUndo();if(all){if(r.dir!==dk()&&P.scenes.some(isPro)&&(P.pro||{}).p!==3)A.setDir(r.dir,0);setMotion(r.motion,true)}F.pick(k);recUI();moUI();buildSceneUI()}
function recUI(){recCard($('recHost'),1);recCard($('recIdea'),0);recBar()}
/* شريط صغير تحت الإعلان: ظاهر في كل التبويبات لحد ما يتطبق */
function recBar(){const h=$('recBar');if(!h)return;const r=P.scenes.length?recommend().frames[0]:null;if(!r||isStale()||(P.frame||'none')===r.k){h.style.display='none';return}h.style.cssText='display:flex;gap:8px;align-items:center;border:1px solid var(--gold);border-radius:12px;padding:8px 10px;margin:8px 0;font-size:13px';h.innerHTML='<span style="flex:1"><b style="color:var(--gold)">⭐ الأنسب ليه:</b> '+esc(F.ALL[r.k].n)+'</span><button class="sm" id="rbWhy">ليه؟</button><button class="sm pri" id="rbGo">طبّقه</button>';$('rbGo').onclick=()=>applyRec(r.k,P.scenes.some(isPro)&&P.mode!=='carousel',recommend());$('rbWhy').onclick=()=>{showTab('look');$('recHost').scrollIntoView({block:'center',behavior:'smooth'})}}
function recCard(h,look){if(!h)return;if(!need()){h.innerHTML='';return}if(!V('idea')||!V('biz')||demo()){h.innerHTML='<div class="note" style="font-size:13px"><b style="color:var(--gold)">⭐ الشكل المناسب لإعلانك</b><br>اكتب الكلام واسم النشاط'+(look?' في «① الفكرة»':'')+'، والترشيح يظهر هنا.</div>';return}const r=recommend(),T=r.frames[0];if(!T){h.innerHTML='';return}if(!P.scenes.length||isStale()){h.innerHTML=`<div class="note" style="border-color:var(--gold);font-size:13px"><b style="color:var(--gold);font-size:15px">⭐ الأنسب لإعلانك: ${esc(F.ALL[T.k].n)}</b><br>${esc(T.why)}.<br>ومعاه: أسلوب «${esc(DIR[r.dir].n)}»، وحركة ${MO[r.motion][0]}.<label class="row" style="margin-top:6px">طبّقه لوحده لما أبني الإعلان<input type="checkbox" data-auto${P.autoRec===false?'':' checked'}></label></div>`;h.querySelector('[data-auto]').onchange=e=>{P.autoRec=e.target.checked;save();recUI()};return}const cu=(P.pro||{}).p===3,same=cu||r.dir===dk(),pro=P.scenes.some(isPro)&&P.mode!=='carousel',on=(P.frame||'none')===T.k&&(!pro||(same&&(P.motion||'calm')===r.motion));
 h.innerHTML=`<div class="note" style="border-color:var(--gold);font-size:13px"><b style="color:var(--gold);font-size:15px">⭐ الأنسب لإعلانك: ${esc(F.ALL[T.k].n)}</b><br>${esc(T.why)}.${pro?`<br>ومعاه: ${same?'أسلوبك الحالي':'أسلوب «'+esc(DIR[r.dir].n)+'»'}، وحركة ${MO[r.motion][0]}.`:''}${!pics()&&ADM_ART.cat()?`<br>الرسمة: ${esc(ART[ADM_ART.cat().k].n)}.`:''}<button class="recGo ${on?'':'pri'}" style="width:100%;margin-top:8px"${on?' disabled':''}>${on?'✅ متطبّق':'طبّق الترشيح'}</button>${r.frames.length>1?'<div class="btns" style="margin-top:6px">'+r.frames.slice(1).map((x,i)=>`<button class="sm" data-rk="${x.k}" title="${esc(x.why)}">أو: ${esc(F.ALL[x.k].n)}</button>`).join('')+'</div>':''}</div>`;
 h.querySelector('.recGo').onclick=()=>applyRec(T.k,pro,r);h.querySelectorAll('[data-rk]').forEach(b=>b.onclick=()=>applyRec(b.dataset.rk,false,r))}

/* ===== 📋 بيانات الإعلان ===== */
const M2=()=>P.mode||'pro',need=()=>!['whiteboard','toon','audiogram'].includes(M2()),V=id=>($(id)?$(id).value:'').trim(),rows=()=>V('idea').split(/\n+/).map(s=>s.trim()).filter(Boolean);
const okPhone=s=>{const d=s.replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[^\d]/g,'');return!/^[\d\s+\-()٠-٩]+$/.test(s)||d.length>=5&&d.length<=15};
/* no:1 = لازم ومالوش «مش محتاجه» */
function fields(){const L=[],t=V('idea'),ad=need(),add=(k,n,ok,el,msg,no)=>L.push({k,n,ok:!!ok,el,msg,no,skip:!no&&!ok&&!!(P.skip||{})[k]});
 add('idea','الكلام',t&&!demo(),'idea',demo()?'ده كلام المثال الجاهز. اكتب كلام إعلانك':'اكتب كلام الإعلان',1);const br=t.match(/\[[^\]\n]{1,40}\]/);if(br)add('br','الخانات اللي بين [ ]',false,'idea','لسه فيه مكان فاضي: '+br[0],1);
 if(t&&['menu','chart'].includes(M2()))add('rows',M2()==='menu'?'الأصناف والأسعار':'الأرقام',rows().filter(s=>/[:：=]\s*\S/.test(s)).length>1,'idea',M2()==='menu'?'اكتب صنفين على الأقل كده: الاسم : السعر':'اكتب رقمين على الأقل كده: الاسم : النسبة',1);
 if(t&&M2()==='chat')add('chat','رسايل المحادثة',rows().length>1,'idea','اكتب رسالة العميل وردك، كل واحدة في سطر',1);
 if(!ad)return L;add('biz','اسم النشاط',V('biz')&&V('biz')!=='لوكس كير','biz',V('biz')?'ده اسم المثال الجاهز. اكتب اسم نشاطك':'اكتب اسم النشاط',1);const bn=(P.brand.name||'').trim();if(bn&&V('biz')&&bn!==V('biz')&&!bn.includes(V('biz'))&&!V('biz').includes(bn))add('bn','الهوية',false,'biz','الهوية المحفوظة باسم «'+bn+'» وده نشاط تاني',1);
 const ph=V('adPhone');if(M2()!=='carousel'||ph)add('phone','رقم أو حساب للتواصل',ph&&okPhone(ph),'adPhone',ph?'الرقم شكله ناقص، راجعه':'اكتب رقم أو واتساب أو اسم الصفحة');if(ph&&P.phoneFor&&V('biz')&&P.phoneFor!==V('biz'))add('pf','تأكيد الرقم',false,'adPhone','الرقم ده كان لـ«'+P.phoneFor+'». هو نفسه رقم «'+V('biz')+'»؟',1);
 if(/(خصم|خصومات|تخفيض|تخفيضات)/.test(t)){add('pct','قيمة الخصم',/[\d٠-٩]|نص السعر|نصف السعر|واحد هدية/.test(t),'idea','فيه خصم من غير رقم. اكتب قيمته');add('till','مدة العرض',/لحد|لغاية|حتى|لمدة|النهارده|اليوم فقط|الأسبوع|الشهر|الكمية|ينتهي|بينتهي/.test(t),'idea','العرض لحد إمتى؟')}
 if((pics()||AU.voice)&&P.mediaFor&&V('biz')&&P.mediaFor!==V('biz'))add('md','صور أو صوت قديم',false,'mediaFiles','فيه '+(pics()?'صور أو فيديو':'تعليق صوتي')+' من إعلان «'+P.mediaFor+'»',1);{const c=ADM_ART.cat();if(!pics()&&!c&&t&&V('biz'))add('art','رسمة المنتج',false,'art','مش عارف نشاطك بيبيع إيه. اختار الرسمة بنفسك أو ارفع صورة',1)}add('logo','الشعار',P.brand.logoId,'logo','ارفع الشعار');if(M2()==='pro')add('img','صورة المنتج أو فيديو',pics(),'mediaFiles','ارفع صورة أو فيديو. من غيرها هتظهر الرسمة اللي فوق');return L}
const pics=()=>P.images.some(i=>i!==P.brand.logoId)||P.videos.length>0;
const missing=()=>fields().filter(f=>!f.ok&&!f.skip);
let open=false,lastS=null;
const demo=()=>V('biz')==='لوكس كير'&&/^بشرتك ناشفة في الشتا؟/.test(V('idea'));
/* كتبت كلام جديد ولسه ما بنيتش: المشاهد اللي ظاهرة بتاعة الإعلان القديم */
const endName=()=>{const e=P.scenes[P.scenes.length-1];return e&&e.layout==='pro_end'?String(extract(e).title||'').trim():''};
const isStale=()=>{if(!P.scenes.length)return false;if(P.typed)return true;const n=endName(),b=(P.biz||'').trim();return !P.madeFor&&!!n&&!!b&&!n.includes(b)&&!b.includes(n)&&n!==(P.brand.name||'').trim()};
/* النسخ وقف: نشيل البرومبت القديم من الحافظة عشان ما يتلصقش بالغلط */
const noOld=async w=>{try{await navigator.clipboard.writeText('⛔ البرومبت ما اتنسخش: '+w)}catch(e){}};
const NEW=()=>'ده إعلان جديد مستقل لـ«'+(P.biz||'نشاط جديد')+'». تجاهل أي إعلان أو منتج اتكلمنا عنه قبل كده في المحادثة دي.\n\n';
function staleUI(){const h=$('staleBar');if(!h)return;if(!isStale()){h.style.display='none';return}h.style.cssText='display:flex;gap:8px;align-items:center;border:1px solid var(--red);border-radius:12px;padding:8px 10px;margin:8px 0;font-size:13px';if(!h.firstChild){h.innerHTML='<span style="flex:1">⚠️ اللي ظاهر ده <b>الإعلان القديم</b>. كلامك الجديد لسه ما اتبناش.</span><button class="sm pri">⚡ ابنيه</button>';h.querySelector('button').onclick=()=>{showTab('idea');$('goLocal').click()}}}
/* البرومبت بيتحدّث مع الكلام، وما يفضلش بتاع إعلان قديم */
function aiSync(){if($('aiBox').style.display==='none')return;if(!V('idea')){aiHide();return}$('aiPromptTxt').value=buildAiPrompt()}
function aiHide(){$('aiBox').style.display='none';$('aiPromptTxt').value='';$('aiReply').value='';aiFor=''}
let aiFor='';
const staleStop=w=>{if(!isStale())return false;noOld('ابنِ الإعلان الجديد الأول.');toast('كلامك الجديد لسه ما اتبناش. ابنِ الإعلان الأول عشان '+w+' يطلع منه',5000);showTab('idea');$('goLocal').scrollIntoView({block:'center',behavior:'smooth'});return true};
function go(f){if(f.k==='art'){artPick();return}if(f.k==='logo'){$('adLogo').click();return}const e=$(f.el);if(f.el==='mediaFiles'){e.click();return}e.scrollIntoView({block:'center',behavior:'smooth'});setTimeout(()=>e.focus({preventScroll:true}),350)}
function dataUI(){const h=$('dataHost');if(!h)return;{const b=$('lgBtn');if(b){b.textContent=P.brand.logoId?'✅ الشعار مرفوع (دوس لو عايز تغيّره)':'🏷️ ارفع شعار النشاط';b.onclick=()=>$('adLogo').click()}if(window.ADM_VOICE)ADM_VOICE.quick()}const L=fields(),ms=L.filter(f=>!f.ok&&!f.skip),dn=L.length-ms.length;['idea','biz','adPhone'].forEach(id=>{$(id).style.borderColor=open&&ms.some(f=>f.el===id)?'var(--red)':''});
 h.innerHTML=`<div style="font-weight:800;margin:10px 0 4px;color:${ms.length?open?'var(--red)':'var(--gold)':'var(--green)'}">${ms.length?(open?'⛔ لسه ناقص '+ms.length+': كمّلهم وبعدين ابنِ':'📋 البيانات: '+dn+' من '+L.length):'✅ البيانات كاملة'}</div>`;
 artRow(h);if(!open){if(ms.length)h.insertAdjacentHTML('beforeend','<div class="m">ناقص: '+ms.map(f=>esc(f.n)).join('، ')+'</div>');return}
 ms.forEach(f=>{const d=document.createElement('div');d.className='g';d.innerHTML=`<span><b>${esc(f.n)}</b><br><small>${esc(f.msg)}</small></span>`;const b=(n,fn,c)=>{const q=document.createElement('button');q.className='sm '+(c||'');q.textContent=n;q.onclick=fn;d.appendChild(q)};if(f.k==='md'){b('امسحهم',()=>{P.images=P.images.filter(i=>i===P.brand.logoId);P.videos=[];if(AU.voice)window.ADM_VOICE.drop('voice');P.mediaFor='';renderMediaList();save();dataUI()},'pri');b('سيبهم',()=>{P.mediaFor=V('biz');save();dataUI()})}else if(f.k==='bn')b('استخدم «'+V('biz').slice(0,14)+'»',()=>{P.brand.name='';P.brand.logoId='';P.brand.phone='';P.brand.handle='';$('adPhone').value='';save();A.panel();dataUI()},'pri');else b(f.k==='logo'||f.k==='img'?'ارفعه':f.k==='art'?'اختار':'املاها',()=>go(f),'pri');if(f.k==='pf')b('أيوه نفسه',()=>{P.phoneFor=V('biz');save();dataUI()});if(!f.no)b('مش محتاجها',()=>{P.skip=Object.assign({},P.skip,{[f.k]:1});save();dataUI()});h.appendChild(d)})}
/* 🎨 الرسمة بتبان قبل البناء، وبتتغيّر بضغطة */
const ART=A.ART,ink=(k,s)=>{const c=document.createElement('canvas');c.width=c.height=s*2;const x=c.getContext('2d'),q=A.curPal(),d=dk();x.fillStyle=q.bg;x.fillRect(0,0,s*2,s*2);x.translate(s,s);try{A.drawArt(x,{art:k,w:s*1.6,h:s*1.6,dk:d,pc:q,delay:0},1.7)}catch(e){}c.style.cssText='width:'+s+'px;height:'+s+'px;border-radius:10px;flex:none';return c};
function artRow(h){const c=ADM_ART.cat();if(!need()||pics()||!V('idea')||open&&!c)return;const d=document.createElement('div');d.className='g';d.id='artRow';if(c)d.appendChild(ink(c.k,56));const s=document.createElement('span');s.innerHTML=c?'رسمة المنتج في الإعلان: <b>'+esc(ART[c.k].n)+'</b>':'<b style="color:var(--gold)">مش متأكد من رسمة المنتج</b><br><small>اختارها، أو ارفع صورة حقيقية</small>';d.appendChild(s);const b=document.createElement('button');b.className='sm';b.textContent=c?'غيّرها':'اختار';b.onclick=artPick;d.appendChild(b);h.appendChild(d)}
function fixArts(force){let n=0;P.scenes.forEach(s=>{const c=s.content;if(!isPro(s)||!c||!c.art||c.artU)return;if(!force&&ADM_ART.ok(c.art))return;const e=extract(s),k=ADM_ART.pick([e.title,e.sub,...(e.items||[])].join(' '));if(k!==c.art&&(force?ADM_ART.GOODS.has(c.art)||c.art==='orbit'||!ADM_ART.ok(c.art):true)){s.content=e;s.content.art=k;relayout(s,true);n++}});return n}
function artPick(){openModal('🎨 رسمة المنتج',body=>{const g=document.createElement('div');g.className='galgrid';const c=ADM_ART.cat();[...ADM_ART.CATS.map(q=>q.k),'orbit'].forEach(k=>{const b=document.createElement('button');b.className='galitem';b.dataset.art=k;b.appendChild(ink(k,92));b.insertAdjacentHTML('beforeend','<small>'+esc(ART[k].n)+'</small>');if(c&&c.k===k)b.style.borderColor='var(--gold)';b.onclick=()=>{pushUndo();P.prod=k;fixArts(true);save();$('modalBg').classList.remove('open');rebuildAll();dataUI();recUI()};g.appendChild(b)});body.insertAdjacentHTML('beforeend','<div class="note">الأحسن دايمًا صورة حقيقية لمنتجك. الرسمة بديل لحد ما تصوّره.</div>');body.appendChild(g)})}
/* المراجعة قبل النشر: رسمة منتج مش بتاع النشاط */
const _rv=window.ADM_FLOW;_rv.extra=()=>{const L=P.scenes.map((s,i)=>[s,i]).filter(([s])=>isPro(s)&&s.layout!=='pro_end'&&s.layers.some(l=>l.type==='art'&&!l.imgId&&!l.hidden&&!String(l.art).startsWith('__'))&&s.content&&s.content.art&&!s.content.artU&&!ADM_ART.ok(s.content.art));return L.length?{l:2,t:'رسمة «'+ART[L[0][0].content.art].n+'» في مشهد '+(L[0][1]+1)+' مش بتاعة نشاطك.',fx:()=>{if(!ADM_ART.cat()){artPick();return}pushUndo();fixArts(false);rebuildAll();_rv.gate()},fl:'صلّحها'}:null};
/* بيرجع true لو كله تمام */
function ready(){readIdeaForm();const m=missing();open=m.length>0;dataUI();if(!m.length){P.mediaFor=pics()||AU.voice?V('biz'):'';P.phoneFor=need()&&V('adPhone')?V('biz'):P.phoneFor;save();return true}$('dataHost').scrollIntoView({block:'center',behavior:'smooth'});toast('ناقص: '+m.map(f=>f.n).join('، '),4500);if(navigator.vibrate)try{navigator.vibrate(60)}catch(e){}return false}
const box=document.createElement('div');box.innerHTML='<label>رقم الطلب أو الواتساب أو الصفحة<input type="text" id="adPhone" placeholder="مثال: 010xxxxxxxx" autocomplete="off"></label><label>عايز العميل يعمل إيه؟<input type="text" id="adCta" list="ctaL" placeholder="تلقائي حسب الكلام" autocomplete="off"></label><datalist id="ctaL"><option value="اطلب دلوقتي"><option value="ابعت لنا على واتساب"><option value="احجز ميعادك"><option value="اتصل بينا"><option value="زورنا النهارده"></datalist><button id="lgBtn" style="width:100%;margin-top:8px"></button><input type="file" id="adLogo" accept="image/*" style="display:none">';$('biz').closest('label').after(box);
const dh=document.createElement('div');dh.id='dataHost';$('goLocal').before(dh);
$('adPhone').oninput=()=>{const v=V('adPhone');P.brand.phone=v;P.phoneFor=v?V('biz'):'';save();dataUI()};$('adCta').oninput=()=>{P.ctaText=V('adCta');save()};['idea','biz'].forEach(i=>$(i).addEventListener('input',()=>{P[i]=$(i).value;P.typed=1;save();dataUI();recUI();staleUI();aiSync()}));$('biz').addEventListener('change',()=>{P.skip={};P.prod='';$('aiReply').value='';save();dataUI();recUI();aiSync()});
$('adLogo').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const id=await loadImgFile(f,true);P.images=P.images.filter(q=>q!==id);P.brand.logoId=id;if(P.scenes.length)rebuildAll();renderMediaList();A.panel();save();dataUI();toast('اتحط الشعار ✓')}catch(x){toast('الصورة ما اتقرتش، جرّب صورة تانية')}};
const _rm=renderMediaList;renderMediaList=function(){_rm();dataUI()};
function endCard(){const s=P.scenes[P.scenes.length-1];if(!s||s.layout!=='pro_end')return;const c=extract(s);if(P.ctaText)c.cta=P.ctaText;if(!c.sub&&P.brand.phone)c.sub=P.brand.phone;s.content=c;relayout(s,true)}
const _go=$('goLocal').onclick;$('goLocal').onclick=()=>{if(!ready())return;const rc=recommend(),fresh=!P.scenes.length||isStale()||demoS;demoS=false;if(!P.motion)P.motion='cine';if(fresh&&P.autoRec!==false&&rc.frames[0]){if((P.pro||{}).p!==3)P.pro=Object.assign({},P.pro,{d:rc.dir,p:0});P.motion=rc.motion;P.frame=rc.frames[0].k;P.frameFx=F.ALL[P.frame].fx||'all'}_go();endCard();rebuildAll();A.panel();const r=recommend().frames[0];if(r&&r.k!=='none'&&P.frame===r.k)$('status').append(document.createElement('br'),'⭐ اتطبّق الأنسب: '+F.ALL[r.k].n+'. تقدر تغيّره من «② الشكل»');else if(r&&r.k!=='none'){const b=document.createElement('button');b.className='sm';b.textContent='⭐ الأنسب ليه: '+F.ALL[r.k].n+' — شوف الترشيح';b.style.marginTop='6px';b.onclick=()=>{showTab('look');$('recHost').scrollIntoView({block:'center',behavior:'smooth'})};$('status').append(document.createElement('br'),b)}};
let demoS=!localStorage.getItem('hs_adm');
['goAI','goGem'].forEach(k=>{const o=$(k).onclick;if(o)$(k).onclick=e=>{aiHide();readIdeaForm();const m=missing().filter(f=>f.no&&f.k!=='art'&&f.k!=='md');if(m.length){open=true;dataUI();noOld('ناقص '+m.map(f=>f.n).join('، '));toast('البرومبت ما اتنسخش. ناقص: '+m.map(f=>f.n).join('، '),5000);$('dataHost').scrollIntoView({block:'center',behavior:'smooth'});return}aiFor=V('biz');const r=o.call($(k),e);if(k==='goAI')Promise.resolve(r).then(()=>{if($('aiPromptTxt').value)toast('ده برومبت إعلان «'+V('biz')+'»',4000)});return r}});
const _bp=buildAiPrompt;buildAiPrompt=function(){let t=_bp();const x=[P.brand.phone&&'التواصل (اكتبه زي ما هو في مشهد الختام): '+P.brand.phone,P.ctaText&&'الدعوة المطلوبة في الختام: '+P.ctaText,ADM_ART.cat()&&'المنتج أو النشاط بصريًا: '+ART[ADM_ART.cat().k].n].filter(Boolean).join('\n');return NEW()+(x?t.replace(/^(النشاط: .*)$/m,(m)=>m+'\n'+x):t)};
{const o=$('aiCopy').onclick;$('aiCopy').onclick=e=>{readIdeaForm();aiSync();return o.call($('aiCopy'),e)};const q=$('pubCopy').onclick;$('pubCopy').onclick=e=>{if(!staleStop('كلام البوست'))return q.call($('pubCopy'),e)}}
$('newAd3').onclick=()=>{showTab('idea');$('newAd2').click()};
fetch('core.js').then(r=>r.text()).then(t=>{const v=(t.match(/CORE\.VER='([^']+)'/)||[])[1];if(v){const d=document.createElement('div');d.className='m';d.style.textAlign='center';d.textContent='إصدار '+v;$('tab-idea').appendChild(d)}}).catch(()=>{});
const _ap=$('aiApply').onclick;$('aiApply').onclick=async e=>{if(aiFor&&aiFor!==V('biz')&&!confirm('الرد ده معمول لـ«'+aiFor+'» مش لـ«'+V('biz')+'». تكمّل؟'))return;const b=P.scenes;await _ap.call($('aiApply'),e);if(P.scenes!==b){if(!P.motion)P.motion='cine';endCard();rebuildAll()}};
/* التصدير: نفس المراجعة قبل التسجيل */
const _rec=$('rec').onclick;$('rec').onclick=e=>{if(staleStop('الفيديو'))return;const b=window.ADM_FLOW.review().filter(r=>r.l===2&&!/ما اتملاش/.test(r.t));if(b.length&&!confirm('فيه حاجات لازم تتصلح:\n'+b.map(r=>'• '+r.t).join('\n')+'\n\nتصدّر برضه؟'))return;_rec.call($('rec'),e)};
$('newAd2').addEventListener('click',()=>{if(!P.scenes.length){aiHide();$('status').textContent='';P.skip={};P.prod='';P.mediaFor='';P.phoneFor='';P.ctaText='';P.motion='cine';P.frame='none';open=false;syncShowUI();sync();dataUI();recUI()}});

/* ===== الربط بالواجهة ===== */
const ri=document.createElement('div');ri.id='recIdea';ri.style.marginTop='10px';$('dataHost').before(ri);const rh=document.createElement('div');rh.id='recHost';$('proHost').before(rh);const mh=document.createElement('div');mh.id='moHost';mh.style.scrollMarginTop='56px';$('frameHost').before(mh);
{const j=document.querySelector('[data-jump=frameHost]'),b=j.cloneNode(false);b.dataset.jump='moHost';b.textContent='🎥 الحركة';b.onclick=()=>mh.scrollIntoView({block:'start',behavior:'smooth'});j.before(b)}
function sync(){$('adPhone').value=P.brand.phone||'';$('adCta').value=P.ctaText||''}
const _sy=syncTopControls;syncTopControls=function(){_sy();sync();dataUI()};
const _rb=rebuildAll;rebuildAll=function(){if(lastS&&lastS!==P.scenes){P.typed=0;P.madeFor=P.biz||''}lastS=P.scenes;direct();_rb();if(document.activeElement!==$('adPhone'))sync();dataUI();recUI();staleUI();if($('tab-look').classList.contains('on'))moUI()};
const _st=showTab;showTab=function(n){_st(n);if(n==='look'){recUI();moUI()}if(n==='idea'){dataUI();recUI()}};
document.querySelectorAll('#modePills [data-mode]').forEach(b=>b.addEventListener('click',()=>setTimeout(()=>{open=false;dataUI()},0)));
const _pk=F.onpick;F.onpick=()=>{_pk&&_pk();recUI()};
sync();dataUI();recUI();
/* جاي من استوديو الإعلانات بزرار «ابنيه في الماكينة» */
window.addEventListener('load',()=>setTimeout(()=>{let d;try{d=JSON.parse(localStorage.getItem('hs_adm_in')||'null');localStorage.removeItem('hs_adm_in')}catch(e){}if(!d||!d.idea&&!d.biz)return;
 pushUndo();P.scenes=[];const cf=window.confirm;window.confirm=()=>true;try{$('newAd2').click()}finally{window.confirm=cf}
 $('idea').value=d.idea||'';$('biz').value=d.biz||'';$('adPhone').value=d.phone||'';P.brand.phone=d.phone||'';P.phoneFor=d.phone?d.biz:'';if(RATIOS[d.ratio]){P.ratio=d.ratio;$('ratio').value=d.ratio}readIdeaForm();P.typed=0;save();showTab('idea');rebuildAll();dataUI();recUI();toast('وصل إعلان «'+(d.biz||'')+'» من استوديو الإعلانات. راجع الكلام ودوس «ابنِ الإعلان»',6000)},700));
window.ADM_SMART={isStale,staleStop,NEW,recommend,fields,missing,ready,direct,setMotion,pcam,MO,TS};
})();
