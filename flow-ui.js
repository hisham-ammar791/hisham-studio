/* flow-ui.js — كارت «الخطوة المطلوبة» فوق كل عمل (أفلام، إعلانات، أغاني، وثائقي)، وورقة الاعتماد.
   الحالة كلها من CORE.flow. زرار أخضر واحد، والباقي ثانوي. في الأفلام: خانات الخطوة الحالية بس هي الظاهرة، والباقي مطوي ومش متشال. */
(function(){
const C=CORE,F=C.flow,E=C.esc,pg=()=>C._page,ns=()=>pg()?pg().ns:'',P0=()=>pg().st.get(),app=document.getElementById('app');if(!app||!pg()||!F.T[ns()])return;
const film=ns()==='film',T=F.T[ns()],box=document.createElement('div');box.id='flBox';box.style.cssText='padding:0 12px';app.parentNode.insertBefore(box,app);
const css=document.createElement('style');css.textContent=`#flBox .fl{border:2px solid #10b981;border-radius:16px;background:#0c1a1a;padding:12px;margin:8px 0}
.flbar{display:flex;gap:4px;margin:0 0 8px}.flbar i{flex:1;height:7px;border-radius:6px;background:#334155}.flbar i.ok{background:#10b981}.flbar i.na{background:#475569;opacity:.45}.flbar i.now{background:#fcd34d}
#flBox .st{font-size:13px;color:#a9b6c9}#flBox .t{font-size:18px;font-weight:700;line-height:1.5;margin:2px 0}#flBox .y{font-size:14px;color:#cbd5e1;line-height:1.6}
#flBox .go{width:100%;margin:10px 0 0;padding:13px;font-size:16px}#flBox .s2{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}#flBox .s2 .b{margin:0;font-size:13px;padding:7px 11px}
#flBox .mini{display:flex;align-items:center;gap:8px;font-size:13px;color:#cbd5e1;padding:4px 0}
.flx{margin:10px 0}.flx>summary{cursor:pointer;padding:12px;border:1px dashed #3b4b6b;border-radius:12px;font-size:14px;color:#a9b6c9;line-height:1.6}.flx[open]>summary{margin-bottom:8px}`;document.head.appendChild(css);
const now=()=>F.eval(ns(),P0());
/* ---------- أزرار كل خطوة: [الأساسي، ثانوي…] ---------- */
const N1=T[1],still=()=>!F.video(ns(),P0());
const B={
 idea:[['فين أكتبها؟','go:idea'],...(film?[['عندي شخصيات جاهزة','go:cast']]:[]),['عندي لقطات جاهزة','go:split']],
 research:[['ابدأ البحث','go:research'],['عندي النص جاهز','go:text']],
 write:[['اكتب '+N1,'go:text'],...(film?[['ابدأ باللقطات على طول','go:split']]:[]),['الشغل ده من غير '+N1,'na:G1']],
 media:[['📁 افتح ملفات العمل','files'],['راجعتها، كمّل من غير '+N1,'na:G1'],['هكتب '+N1,'go:text']],
 okText:[['راجع واعتمد '+N1,'ok:G1'],['✏️ عدّل','go:text']],
 cast:[['اختار من المكتبة','go:cast'],['مش محتاج شخصيات ولا أماكن','na:G2']],
 okCast:[['راجع واعتمد','ok:G2'],['✏️ غيّر الاختيار','go:cast']],
 split:[['افتح أمر التقسيم','go:split'],ns()==='song'?['الأغنية بس، من غير كليب','out:audio']:['الشغل ده من غير لقطات','na:G3']],
 okPlan:[['راجع واعتمد الخطة','ok:G3'],['✏️ افتح اللقطات','go:board']],
 test:[['اختار أصعب لقطة','test'],['مفيش لقطة صعبة، كمّل','na:G4']],
 testRun:[['افتح لقطة الاختبار','shot'],['اتخطى الاختبار','na:G4']],
 shot:[['افتح اللقطة','shot']],
 stale:[['افتح اللقطة وراجع الناتج','shot'],['✅ شفت الناتج، ولسه صالح','keep'],['🔁 محتاجة تنفيذ تاني','redo']],
 make:[['افتح التنفيذ','go:split'],['خلص التنفيذ، اعتمده','ok:G5']],
 cut:[['افتح المونتاج','go:cut'],['المونتاج خلص، راجع التسليم','ok:G6']],
 final:[['راجع واعتمد التسليم','ok:G6']],
 done:[]};
let last='',more=false;/* القوايم اللي فتحها بإيده، للخطوة الحالية بس: مع كل خطوة جديدة كله بيرجع مطوي */let OP={},OPA='';
const bar=f=>`<div class="flbar" role="img" aria-label="المرحلة ${f.n} من 7">${F.G.map(([k])=>`<i class="${k===f.k&&f.act!=='done'?'now':f.g[k]==='ok'?'ok':f.g[k]==='na'?'na':''}"></i>`).join('')}</div>`;
/* حالة كل مرحلة، والرجوع في أي اعتماد أو قرار */
const SG={ok:'✅ تمام',na:'➖ مش مطلوبة',no:'▫️ لسه',old:'⚠️ محتاجة مراجعة تاني'};
/* المطلوب في الآخر، وسرعة الطريق: قراره، وبيغيّروا المراحل المطلوبة بس */
const ON={video:'🎬 فيديو كامل',audio:'🎧 صوت بس',board:'🗂️ لقطات وستوري بورد بس',text:'📝 نص بس',still:'🖼️ تصميم ثابت'};
const goal=f=>{const P=P0(),b=F.base(ns(),P);return `<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:6px 0 10px;border-bottom:1px dashed #334155;margin-bottom:6px"><label style="flex:1 1 180px;font-size:13px">المطلوب في الآخر<select id="flOut" style="width:100%;margin-top:4px"><option value="">${E(ON[b]||b)} (حسب النوع)</option>${F.OUTS[ns()].filter(x=>x!==b).map(x=>`<option value="${x}"${P.out===x?' selected':''}>${E(ON[x])}</option>`).join('')}</select></label>${film&&f.out==='video'?`<label style="flex:1 1 180px;display:flex;gap:8px;align-items:center;font-size:13px"><input type="checkbox" id="flQuick" ${P.quick?'checked':''} style="width:22px;height:22px;flex:none">⚡ طريق سريع: من غير اعتماد الأصول ولا لقطة اختبار</label>`:''}</div>`};
const stages=f=>F.G.map(([k,n])=>{const q=(P0().gates||{})[k],s=f.g[k];return `<div style="display:flex;align-items:center;gap:8px;padding:5px 0;font-size:14px"><span style="flex:1;min-width:0">${k} ${E(k==='G1'?N1:n)}: ${SG[s]||''}${q&&q.d&&s==='ok'?' <span class="m">('+E(q.d)+')</span>':''}${s==='na'&&f.r[k]||s==='no'&&f.d[k]?'<span class="m" style="display:block;font-size:12.5px">'+E(s==='na'?f.r[k]:f.d[k])+'</span>':''}</span>${q?`<button class="b" data-fl="undo:${k}" style="margin:0;flex:none;font-size:13px;padding:6px 10px">↩️ ارجع فيها</button>`:''}</div>`}).join('');
function draw(){const f=now();if(!f){box.innerHTML='';return}const P=P0(),L=(f.act==='okPlan'&&f.miss?[['شوف الناقص وكمّله','ok:G3'],['✏️ افتح اللقطات','go:board']]:f.act==='make'&&f.out==='audio'?[['📁 ارفع الصوت في ملفات العمل','files'],['افتح صفحة '+N1,'go:text'],['خلص الصوت، اعتمده','ok:G5']]:B[f.act]||[]).filter(x=>!/^na:/.test(x[1])||!F.must(ns(),P,x[1].slice(3))),mini=film&&P.step===2&&P.focus!=null&&f.act!=='okPlan'&&f.act!=='stale';let h;
 if(mini)h=`<div class="mini"><span style="flex:1;min-width:0">${E(F.label(f))}: ${E(f.title)}</span></div>`;
 else h=`<section class="fl" aria-label="الخطوة المطلوبة">${bar(f)}<div class="st">${f.act==='done'?'خلصت كل المراحل':'إنت في '+E(F.label(f))+' (مرحلة '+f.n+' من 7)'}</div><div class="t">${E(f.title)}</div><div class="y">${E(f.why||'')}</div>
${L[0]?`<button class="b g go" data-fl="${L[0][1]}">${E(L[0][0])}</button>`:''}${`<div class="s2">${L.slice(1).map(x=>`<button class="b" data-fl="${x[1]}">${E(x[0])}</button>`).join('')}${f.bulk.length>1?`<button class="b" data-fl="bulk">✅ شغل قديم؟ اعتمد اللي خلص</button>`:''}<button class="b" data-fl="more" aria-expanded="${more}">${more?'▲ اقفل التفاصيل':'▼ تفاصيل المراحل'}</button></div>`}${more?`<div id="stBox" style="margin-top:8px">${goal(f)}${stages(f)}${window.FSTAT?FSTAT.html():''}</div>`:''}</section>`;
 if(h!==last){box.innerHTML=h;last=h}}
/* ---------- الاعتماد ---------- */
let O=null;const shut=()=>{if(O)O.remove();O=null};
function sheet(html){shut();O=document.createElement('div');O.id='flSheet';O.style.cssText='position:fixed;inset:0;z-index:95;background:#000b;display:flex;align-items:flex-end';O.innerHTML=`<div role="dialog" aria-modal="true" style="background:#0f172a;border:1px solid #10b981;border-radius:16px 16px 0 0;width:100%;max-height:86vh;overflow:auto;padding:14px">${html}</div>`;document.body.appendChild(O)}
const MEDQ=()=>`<fieldset style="border:1px solid #f59e0b;border-radius:12px;margin:10px 0;padding:8px 12px"><legend style="font-size:14px;color:#fcd34d">⚕️ شكل الكلام فيه معلومة طبية</legend><label style="display:flex;gap:8px;align-items:center;padding:6px 0"><input type="radio" name="flMed" value="ok" style="width:20px;height:20px;flex:none">راجعت المعلومة من مصدر موثوق</label><label style="display:flex;gap:8px;align-items:center;padding:6px 0"><input type="radio" name="flMed" value="no" style="width:20px;height:20px;flex:none">مفيش معلومة طبية في العمل ده</label></fieldset>`;
const li=a=>'<ul style="margin:6px 0;padding-inline-start:20px;line-height:1.8">'+a.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
/* الناقص الإلزامي: يتكتب، أو يتسجل «مش منطبق» (الكاميرا والفعل بس) */
function gapBox(P){const L=F.gaps(P),nz=(P.shots||[]).flatMap((s,i)=>['cam','act'].filter(k=>s.nap&&s.nap[k]&&!String(s[k]||(k==='act'?s.move:'')||'').trim()).map(k=>({i,k})));if(!L.length&&!nz.length)return '';const b='margin:0;flex:none;font-size:13px;padding:7px 10px';
 return (L.length?`<div style="color:#fcd34d;margin-top:8px">⚠️ خانات إلزامية ناقصة (${L.length}). الاعتماد بيظهر لما تخلص:</div>`:'')+L.map(x=>`<div style="display:flex;gap:6px;align-items:center;padding:5px 0;border-bottom:1px dashed #334155"><span style="flex:1;min-width:0">لقطة ${E(F.lbl(P,x.i))}: ${x.n}</span><button class="b" data-fs="fill:${x.i}" style="${b}">✏️ اكتبها</button>${x.k==='desc'?'':`<button class="b" data-fs="nap:${x.i}:${x.k}" style="${b}">مش منطبق</button>`}</div>`).join('')+nz.map(x=>`<div class="m" style="display:flex;gap:6px;align-items:center;padding:4px 0"><span style="flex:1">لقطة ${E(F.lbl(P,x.i))}: ${x.k==='cam'?'الكاميرا':'الفعل'} متسجل «مش منطبق»</span><button class="b" data-fs="unap:${x.i}:${x.k}" style="${b}">↩️</button></div>`).join('')}
function body(k){const P=P0(),S=P.shots||[];
 if(k==='G1'){const t=String(P[T[0]]||'').trim(),w=t.split(/\s+/).length;return [`راجع ${N1}`,`<div class="m">${w} كلمة${P.sec?' • المدة المطلوبة '+P.sec+' ث':''}. بعد الاعتماد، أي تعديل فيه هيرجّعه «محتاج مراجعة».</div><div style="white-space:pre-wrap;background:#0b1220;border-radius:12px;padding:10px;max-height:38vh;overflow:auto;line-height:1.9;font-size:15px;margin-top:8px">${E(t)}</div>${F.medical(ns(),P)?MEDQ():''}`]}
 if(k==='G2'){const c=(P.cast||{}),L=['chars','places','props','frames'].flatMap(q=>(c[q]||[]).map(id=>(C.lib[q]||[]).find(x=>x.id===id)||{name:'(مش موجود في المكتبة على الجهاز ده)',img:1}));return ['راجع الشخصيات والأماكن',li(L.map(x=>E(x.name||'بدون اسم')+(x.img?'':' <span style="color:#fcd34d">— من غير صورة مرجع</span>')))]}
 if(k==='G3'){const mv=(now()||{}).mv;if(mv)return ['راجع اللقطات اللي اتغيّرت',`<div class="m">الباقي (${S.length-mv.length}) معتمد زي ما هو.</div>`+gapBox(P)+li(mv.map(i=>'<b>'+F.lbl(P,i)+'</b>: '+E(String(S[i].desc||'').slice(0,160))+(S[i].act?'<br>الفعل: '+E(String(S[i].act).slice(0,120)):'')+(S[i].cam?'<br>الكاميرا: '+E(String(S[i].cam).slice(0,80)):'')))];const d=S.reduce((a,s)=>a+(+s.dur||0),0);return ['راجع خطة اللقطات',`<div>${S.length} لقطة • ${d} ث${P.sec?' (المطلوب '+P.sec+')':''}</div>`+gapBox(P)+'<div style="max-height:34vh;overflow:auto;margin-top:6px">'+li(S.map((s,i)=>'<b>'+F.lbl(P,i)+'</b>: '+E(String(s.desc||'').slice(0,110))))+'</div>']}
 if(k==='G5')return ['اعتماد التنفيذ','<div class="m">اعتمده بعد ما تكون شفت أو سمعت النسخة نفسها.</div>'];
 const o=(now()||{}).out;if(o==='text'||o==='board')return ['اعتماد التسليم',`<div class="m">المطلوب من العمل ده «${E(o==='text'?N1:'الستوري بورد')}» بس. اعتمد لما تكون دي نسختك الأخيرة.</div>`];
 return ['اعتماد التسليم',li([o==='still'?'شفت التصميم النهائي بنفسي':'شغّلت الملف النهائي كله للآخر',o==='audio'?'الموسيقى والأصوات ليا حق استخدامها':'الموسيقى والأصوات والصور ليا حق استخدامها','راجعت وسم الذكاء الاصطناعي وشروط المنصة'])+'<div class="m">بالاعتماد إنت بتأكد التلاتة دول.</div>']}
function ask(k,then){if(film&&k==='G6'&&F.video('film',P0())){P0().step=3;pg().st.save();pg().render();setTimeout(()=>C.reveal(document.getElementById('gateG6'),'center'),80);return}
 const [t,h]=body(k),rev=film&&k==='G3'&&window.TEAM,no=F.need(ns(),P0(),k).length>0;sheet(`<h3 style="margin:0 0 6px">${E(t)}</h3>${h}<div id="flErr" role="alert" style="color:#fca5a5;font-size:14px;min-height:20px"></div>${no?'':'<button class="b g" data-fs="ok" style="width:100%;padding:13px;font-size:16px;margin:4px 0">✅ اعتمد</button>'}${rev?'<button class="b" data-fs="rev" style="width:100%;margin:4px 0">🧑‍💼 مراجعة مدير الفريق الأول</button>':''}<button class="b" data-fs="x" style="width:100%;margin:4px 0">${no?'سيبها مسودة دلوقتي':'لسه، هعدّل'}</button>`);
 O.onclick=async e=>{const b=e.target.closest('[data-fs]'),a=e.target===O?'x':b&&b.dataset.fs;if(!a)return;if(a==='x'){shut();return}if(a==='rev'){shut();TEAM.review('G3');return}
  if(a.startsWith('fill:')){shut();openShot(+a.slice(5));return}
  if(/^u?nap:/.test(a)){const [w,i,q]=a.split(':'),s=P0().shots[+i];s.nap=Object.assign({},s.nap);if(w==='nap')s.nap[q]=1;else delete s.nap[q];pg().st.save();pg().render();ask(k,then);return}
  const x={};if(O.querySelector('[name=flMed]')){const m=O.querySelector('[name=flMed]:checked');if(!m){O.querySelector('#flErr').textContent='اختار واحدة من الاتنين في خانة المعلومة الطبية الأول.';return}x.med=m.value}
  shut();done(k,x);then&&then()}}
/* بعد القرار: الأفلام بتفتح القسم بتاع الخطوة الجديدة لوحدها */
const AT={idea:0,write:0,okText:0,media:0,cast:0,okCast:0,split:1,okPlan:2,test:2,testRun:2,shot:2,stale:2};
function done(k,x){const P=P0(),f0=now();if(!F.sign(ns(),P,k,x)){const L=F.need(ns(),P,k);C.toast('⚠️ ما اتعتمدش. ناقص: '+(L.slice(0,3).join('، ')||'المراحل اللي قبله'),5000);return}if(film&&P.step!==3){const t=AT[(now()||{}).act];if(t!==undefined&&t!==P.step){P.step=t;P.focus=null}}pg().st.save();pg().render();draw();const f=now();C.toast((x&&x.na?'➖ اتسجل إنه مش مطلوب':'✅ اتعتمد')+(f&&f.act!=='done'?'. التالي: '+f.title:''),4500);if(!f0||!f||f0.act!==f.act)window.scrollTo(0,0)}
function bulk(){const L=now().bulk,nm=k=>k==='G1'?N1:k==='G2'?'الشخصيات والأماكن':'خطة اللقطات',P=P0(),med=L.includes('G1')&&F.medical(ns(),P);
 sheet(`<h3 style="margin:0 0 6px">اعتماد شغل خلص قبل كده</h3><div class="m">العمل فيه لقطات متنفذة، والمراحل دي محتواها كامل ومستنية اعتمادك بس:</div>${li(L.map(k=>E(nm(k))))}${med?MEDQ():''}<div id="flErr" role="alert" style="color:#fca5a5;font-size:14px;min-height:20px"></div><button class="b g" data-fs="ok" style="width:100%;padding:13px">✅ اعتمدهم</button><button class="b" data-fs="x" style="width:100%">رجوع</button>`);
 O.onclick=e=>{const b=e.target.closest('[data-fs]'),a=e.target===O?'x':b&&b.dataset.fs;if(!a)return;if(a==='x'){shut();return}const x={};if(med){const m=O.querySelector('[name=flMed]:checked');if(!m){O.querySelector('#flErr').textContent='اختار واحدة من الاتنين في خانة المعلومة الطبية الأول.';return}x.med=m.value}
  shut();L.slice(0,-1).forEach(k=>F.sign(ns(),P,k,k==='G1'?x:{}));done(L[L.length-1],L.length===1&&L[0]==='G1'?x:{})}}
/* ---------- روح للمكان ---------- */
const TXSTEP={film:0,ad:0,song:0,doc:1}[ns()];
function to(step,q,block){const P=P0();if(step!=null){P.step=step;P.sendMode=false;if('focus' in P)P.focus=null;pg().st.save();pg().render()}setTimeout(()=>{const e=document.querySelector(q);if(!e)return;C.reveal(e,block||'center');if(/^(TEXTAREA|INPUT)$/.test(e.tagName))e.focus({preventScroll:true})},90)}
function openShot(i){const P=P0();if(typeof goFocus==='function')goFocus(i);else{if('grid' in P)P.grid=false;to(2,'#shot'+i,'start')}}
function go(a){const f=now(),P=P0();
 if(a==='go:idea')to(0,ns()==='doc'?'[data-f="topic"]':'[data-f="idea"]');
 else if(a==='go:research')to(0,'[data-a^="research"],[data-f="topic"]');
 else if(a==='go:text')to(TXSTEP,'[data-f="'+T[0]+'"]');
 else if(a==='go:cast')to(0,'#castCard','start');
 else if(a==='go:split')to(1,'[data-a^="shots:0"],#app .c');
 else if(a==='go:board')to(2,film?'#sgrid':'#app .c','start');
 else if(a==='go:cut'){const q=()=>document.querySelector('[data-am]');to(2,'[data-am],#app .c');setTimeout(()=>{if(!q())location.href='montage.html'},400)}
 else if(a==='files'){const b=document.querySelector('#wbar [data-wfopen=""]');if(b)b.click();else location.href='files.html'}
 else if(a==='shot')openShot(Math.max(0,f.shot||0));
 else if(a==='keep'||a==='redo'){const i=f.shot,n=F.lbl(P,i);if(!confirm(a==='keep'?'شفت ناتج لقطة '+n+' بعد التغيير، ولسه ينفع؟':'لقطة '+n+' هترجع «لسه». الفيديو القديم والمحاولات بيفضلوا محفوظين. تمام؟'))return;F[a](P,i);pg().st.save();pg().render();draw();const g=now();C.toast(g.act==='done'?'تمام':'التالي: '+g.title,4000)}
  else if(a==='test'&&window.TEAM)TEAM.pickTest();
 else if(a==='more'){more=!more;draw()}
 else if(a==='bulk')bulk();
 else if(a.startsWith('out:')){const P=P0(),v=a.slice(4);if(v)P.out=v;else delete P.out;pg().st.save();pg().render();draw();C.toast('المطلوب دلوقتي: '+ON[F.out(ns(),P)].replace(/^\S+ /,'')+'. التالي: '+now().title,4500)}
 else if(a.startsWith('undo:')){const k=a.slice(5);if(P.gates&&confirm('ترجع في قرار '+k+'؟ المحتوى نفسه مش هيتغيّر.')){delete P.gates[k];pg().st.save();pg().render();draw()}}
 else if(a.startsWith('na:')){const k=a.slice(3),w={G1:'العمل ده من غير '+N1+'؟',G2:'العمل ده من غير شخصيات ولا أماكن من المكتبة؟',G3:'العمل ده من غير لقطات؟ (التخطيط والاختبار وتنفيذ اللقطات هيتشالوا من الطريق)',G4:'تكمّل من غير لقطة اختبار؟'}[k];if(confirm(w+'\n\nده قرار بيتسجل، وتقدر ترجع فيه من «تفاصيل المراحل» في أي وقت.'))done(k,{na:1})}
 else if(a.startsWith('ok:'))ask(a.slice(3))}
box.addEventListener('change',e=>{if(e.target.id==='flOut')go('out:'+e.target.value);if(e.target.id==='flQuick'){const P=P0();if(e.target.checked)P.quick=1;else delete P.quick;pg().st.save();pg().render();draw()}});
box.addEventListener('click',e=>{const b=e.target.closest('[data-fl]');if(b)go(b.dataset.fl)});
/* ---------- التقسيم قبل اعتماد النص: بنسأل الأول، والمسودة مسموحة بعلم ---------- */
let pass=false;window.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#app [data-a^="shots:"]');if(!b||pass)return;const f=now();if(!f||f.act!=='okText')return;e.stopImmediatePropagation();e.preventDefault();const sel='#app [data-a="'+b.dataset.a+'"]',run=()=>{const x=document.querySelector(sel);if(!x)return;pass=true;try{x.click()}finally{pass=false}};
 sheet(`<h3 style="margin:0 0 6px">${E(N1)} لسه مش معتمد</h3><div class="m">${E(f.why)}. لو قسّمته وبعدها عدّلته، هتعيد التقسيم.</div><button class="b g" data-fs="ok" style="width:100%;padding:13px;margin-top:10px">راجع واعتمد، وبعدها قسّم</button><button class="b" data-fs="draft" style="width:100%">قسّمه كمسودة تجربة</button><button class="b" data-fs="x" style="width:100%">رجوع</button>`);
 O.onclick=z=>{const q=z.target.closest('[data-fs]'),a=z.target===O?'x':q&&q.dataset.fs;if(!a)return;shut();if(a==='ok')ask('G1',()=>{to(1,sel);run()});if(a==='draft')run()}},true);
/* ---------- الأفلام: خانات الخطوة الحالية بس ---------- */
function fold(parent,els,id,title){els=els.filter(Boolean);if(!els.length)return;const d=document.createElement('details');d.className='flx';d.id='flx-'+id;d.open=!!OP[id];d.innerHTML='<summary>'+title+'</summary>';els[0].before(d);els.forEach(x=>d.appendChild(x))}
document.addEventListener('toggle',e=>{const d=e.target;if(d.isConnected&&d.classList&&d.classList.contains('flx'))OP[d.id.slice(4)]=d.open?1:0},true);
function focusUI(){if(!film)return;const f=now(),P=P0(),k=[...app.children].filter(x=>x.nodeType===1),has=q=>k.find(x=>x.querySelector(q)||x.matches(q)),back=k.filter(x=>!x.matches('.c,details'));if(!f)return;const sg=P.wid+f.act+P.step;if(sg!==OPA){OPA=sg;OP={}}
 if(P.step===0){const idea=has('[data-f="idea"]'),scr=has('[data-f="script"]'),cast=has('#castCard');/* id على العنوان، والقسم هو الكارت اللي حواليه */
  if(idea){const ta=idea.querySelector('[data-f="idea"]'),L=[...idea.children],i=L.indexOf(ta),end=L.findIndex(x=>x.classList.contains('pair')&&x.querySelector('[data-a^="ideas"]')),nm=(a,v)=>C.pick(a,v)[1];fold(idea,L.slice(i+1,end).filter(x=>!x.querySelector||!x.matches('.fa,[data-fa]')),'style','🎨 الأسلوب: '+E([nm(C.GENRES,P.genre),(P.customVisual||'').trim()||nm(C.VISUALS,P.visual),nm(C.LANGS,P.lang)].join(' • ')))}
  if(scr){const ta=scr.querySelector('[data-f="script"]'),L=[...scr.children],s=L.findIndex(x=>x.querySelector&&x.querySelector('[data-a^="team"]'));if(s>0)fold(scr,L.slice(s),'rev','🔎 مراجعات اختيارية: الفريق، الجمهور، اللغة، الشخصيات')}
  const keep={idea:[idea,scr],write:[idea,scr],okText:[scr],media:[scr],cast:[cast],okCast:[cast]}[f.act]||[scr];const rest=k.filter(x=>!keep.includes(x)&&!back.includes(x));
  fold(app,rest,'s0','🧰 باقي خانات القصة: '+rest.map(x=>x.querySelector('h3')).filter(Boolean).map(x=>E(x.textContent.replace(/\s+/g,' ').trim())).join('، '))}
 else if(P.step===1){const rest=k.filter(x=>!x.querySelector('[data-a^="shots:"]')&&!back.includes(x));fold(app,rest,'s1','🧰 ريلز وموسيقى')}
 else if(P.step===2&&P.focus==null&&(P.shots||[]).length){const c=has('[data-a="send"]'),row=c&&c.querySelector('[data-a="send"]').closest('.row');if(row&&row.parentNode===c)fold(c,[...c.children].slice([...c.children].indexOf(row)+1),'s2','⚙️ أدوات البورد: التوليد المجمّع، البداية والنهاية، المدة، لصق رد جديد')}}
/* ---------- بصمة أصول اللقطات من المكتبة: بتتحدّث لو شكل شخصية أو مكان اتغيّر ---------- */
function refs(){const P=P0(),a=JSON.stringify(now());let n=false;try{n=F.refs(P,ns())}catch(e){C.log('refs',e)}if(!n)return;pg().st.write();if(JSON.stringify(now())!==a)pg().render()}
let rt;const refsLater=()=>{clearTimeout(rt);rt=setTimeout(refs,350)};
{const L=C.libSave;C.libSave=function(){const r=L.apply(this,arguments);refsLater();return r}}
{const st=pg().st,s=st.save;st.save=function(){const r=s.apply(this,arguments);if((P0().shots||[]).some(x=>x&&(x.ap||x.tp))||(P0().gates||{}).G5)refsLater();return r}}
Promise.resolve(C.libReady&&C.libReady()).then(refsLater);window.addEventListener('hs-store',e=>{if(e.detail===ns())refsLater()});
/* ---------- التشغيل ---------- */
let t;const later=()=>{clearTimeout(t);t=setTimeout(draw,120)};
{const S=C.stage;C.stage=(...a)=>{queueMicrotask(()=>{try{focusUI()}catch(e){C.log('flow-ui',e)}draw()});return S(...a)}}
document.addEventListener('input',later);document.addEventListener('change',later);new MutationObserver(later).observe(app,{childList:true});
window.FLOWUI={draw,ask,go,now};pg().render();
})();
