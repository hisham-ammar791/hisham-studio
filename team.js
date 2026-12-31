/* team.js — 🧑‍💼 مدير الفريق: بوابات G3–G6 في استوديو الأفلام (G0–G2 بتيجي من حكّاء).
   كل قسم في آخره: نسخ القسم كله للمراجعة، ثم «اعتمد» وينقلك للي بعده. من غير مفاتيح ولا اتصال.
   بيشتغل فوق film.html: بيستخدم p و st و render و goFocus و shotFull و visName. */
(function(){
const C=window.CORE,esc=C.esc,c=v=>String(v||'').trim(),URLK='hs_mgr_url',HK='../hakkaa/';
const F=C.flow,G=[['G0','الفكرة'],['G1','النص'],['G2','الأصول'],
 ['G3','التخطيط','هل التكوين والمحور والتغطية والحركة واضحة؟','تعارض مكاني أو زمني أو حركة غير محددة'],
 ['G4','الاختبار','هل أثبت اختبار قصير قدرة الأداة على الفعل الحرج؟','لم ينجح اختبار ممثّل للمخاطر'],
 ['G5','التنفيذ','هل المواد متسقة واجتازت فحص الجودة؟','عيب مؤثر في الهوية أو المنطق أو الصوت'],
 ['G6','التسليم','هل الملف الفني والحقوق والملفات مكتملة؟','خلل تصدير أو نقص ملفات أو حقوق غير محسومة']];
const MINE=['G3','G4','G5','G6'],AFTER={G3:'للقطة الاختبار',G4:'لتنفيذ اللقطات',G5:'للتسليم',G6:''};
const CHK=[['play','شغّلت الفيلم كله بعد التصدير على جهاز تاني'],['rights','الموسيقى والأصوات والصور والخطوط ليا حق استخدامها'],['ai','راجعت وسم الذكاء الاصطناعي وشروط المنصة أو المسابقة'],['pack','الملف النهائي وملف المشروع محفوظين']];
const lbl=i=>typeof SLBL==='function'?SLBL(i):i+1,hash=s=>{let x=5381;for(let i=0;i<s.length;i++)x=(x*33^s.charCodeAt(i))>>>0;return x.toString(36)};
const tests=P=>(P.shots||[]).map((s,i)=>[s,i]).filter(x=>x[0].test),passed=s=>F.passed(p(),s);
const why=k=>((C.TAKE_WHY||[]).find(x=>x[0]===k)||['',''])[1];
const takes=s=>(s.takes||[]).map((t,k)=>'  محاولة '+(k+1)+' | '+(t.m||'')+' | '+(t.ok?'نجحت':'فشلت'+(t.w?': '+why(t.w):''))).join('\n');
/* ---------- نص كل بوابة ---------- */
const TXT={
 G3:P=>`الشكل البصري: ${visName()}\nالمقاس: ${P.aspect} | المدة المطلوبة: ${P.sec} ث | مجموع اللقطات: ${P.shots.reduce((a,s)=>a+(+s.dur||0),0)} ث\n\n`+P.shots.map((s,i)=>shotFull(s,i)).join('\n\n'),
 G4:P=>tests(P).map(([s,i])=>shotFull(s,i)+'\nالمحاولات:\n'+(takes(s)||'  لسه مفيش')).join('\n\n')||'مفيش لقطة اختبار متعلّمة.',
 G5:P=>P.shots.map((s,i)=>`لقطة ${lbl(i)} | ${s.dur}ث | ${s.done?'✓ تمت':'لسه'}\nالمشهد: ${c(s.desc)}${c(s.lyric)?'\nالحوار: '+c(s.lyric):''}${c(s.sfx)?'\nالصوت: '+c(s.sfx):''}${takes(s)?'\n'+takes(s):''}`).join('\n\n'),
 G6:P=>CHK.map(x=>((P.g6||{})[x[0]]?'✓ ':'✗ ')+x[1]).join('\n')+`\nالمقاس: ${P.aspect} | عدد اللقطات: ${P.shots.length} | المتنفذ: ${P.shots.filter(s=>s.done).length}\nورقة التسليم: ${dlvTxt(P)}`};
/* ربط حكّاء: لكل مشهد رقمه الثابت ومحطته واللقطات اللي طالعة منه. المشهد اللي عنوانه اتشال من السيناريو ما يتعرضش */
function links(P){const s=c(P.script);return(Array.isArray(P.hkMap)?P.hkMap:[]).filter(m=>m&&m.h&&s.includes(m.h)).map(m=>{const L=(P.shots||[]).map((x,i)=>+x.sc===m.n?lbl(i):null).filter(x=>x!==null);
 return'مشهد '+m.n+' [S-'+m.id+'] '+m.h+(m.st&&m.st.length?' | المحطة: '+m.st.join('، '):'')+(L.length?' | لقطات: '+L.join('، '):'')})}
/* ورقة التسليم: قيم مقترحة وكلها بتتعدّل */
const DLV=[['res','الدقة'],['fps','عدد الفريمات'],['fmt','الصيغة'],['aud','الصوت']];
const dlv=P=>{const d=Object.assign({res:{'9:16':'1080×1920','16:9':'1920×1080','1:1':'1080×1080','4:5':'1080×1350'}[P.aspect]||'',fps:'30',fmt:'MP4 (H.264)',aud:'AAC 48kHz'},P.dlv||{});return d};
const dlvTxt=P=>DLV.map(x=>x[1]+': '+(c(dlv(P)[x[0]])||'غير محدد')).join(' | ');
/* بصمة الاعتماد: اللي لو اتغيّر يبقى لازم مراجعة تانية */
const KEY={G3:P=>TXT.G3(P),G4:P=>tests(P).map(x=>x[1]+':'+passed(x[0])).join(),G5:P=>P.shots.map(s=>(s.done?1:0)+(s.okVid||'')).join(),G6:P=>CHK.map(x=>(P.g6||{})[x[0]]?1:0).join()+(P.dlv?JSON.stringify(P.dlv):'')};
const MISS={
 G3(P){if(!P.shots.length)return['اللقطات (لسه ما اتقسمتش)'];return P.shots.map((s,i)=>{const m=[!c(s.desc)&&'المشهد',!c(s.cam)&&'الكاميرا',!c(s.act)&&!c(s.move)&&'الفعل',!c(s.start)&&'البداية',!c(s.end)&&'النهاية'].filter(Boolean);return m.length?'لقطة '+lbl(i)+' ('+m.join('، ')+')':''}).filter(Boolean)},
 G4(P){const T=tests(P);return !T.length?['لقطة اختبار: علّم أصعب لقطة 🧪']:T.some(x=>passed(x[0]))?[]:['لقطة الاختبار لسه ما نجحتش (سجّل المحاولة من جوه اللقطة)']},
 G5(P){if(!P.shots.length)return['اللقطات'];const L=P.shots.map((s,i)=>F.ok(P,s)?'':lbl(i)).filter(Boolean);return L.length?['لقطات ما تمتش أو محتاجة مراجعة: '+L.slice(0,12).join('، ')+(L.length>12?'…':'')]:[]},
 G6:P=>CHK.filter(x=>!(P.g6||{})[x[0]]).map(x=>x[1])};
const gt=P=>P.gates&&typeof P.gates==='object'?P.gates:(P.gates={});
/* الحالة من محرك الخطوات المشترك (CORE.flow)، نفس اللي بتقراه الرئيسية و«أعمالي» والخريطة */
const state=(P,k)=>{const f=F.eval('film',P),s=f?f.g[k]:F.state('film',P,k);return s==='na'?'ok':s};
/* اعتمادات من قبل المحرك: الستوديو كان بيسجل h بالبصمة القديمة. لو لسه مطابقة بتتنقل، ولو لأ بترجع «محتاج مراجعة». واللي جاي من حكّاء بيتربط بالنص اللي وصل معاه */
function migrate(P){const q=gt(P);let n=0;for(const k in q){const x=q[k];if(!x||x.v||x.na||x.s==='old')continue;if(MINE.includes(k)&&(!x.h||x.h!==hash(KEY[k](P))))x.s='old';else x.v=F.key('film',P,k);n++}return n}
const cur=P=>MINE.find(k=>state(P,k)!=='ok')||null,name=k=>G.find(g=>g[0]===k)[1];
const stTxt=(P,k)=>{const q=gt(P)[k],s=state(P,k);return q&&q.na?'➖ مش مطلوب (قرارك)':s==='ok'?'✅ معتمد '+(q.d||'')+(q.miss?' (بناقص '+q.miss+')':''):s==='old'?'⚠️ اتعدّل بعد الاعتماد':'▫️ لسه'};
/* ---------- نسخ القسم كله ---------- */
function pack(k){const P=p(),g=G.find(x=>x[0]===k),M=MISS[k](P),L=['مدير الفريق | '+(c(P.wname)||'فيلم')+' | '+k+' '+g[1],'',
  'راجع القسم ده حسب بوابته. سؤال الاعتماد: '+g[2]+' وما ننتقلش لو: '+g[3]+'.',
  'أول سطر في ردك: يتعتمد أو يتعدل. لو يتعدل: أهم التعديلات بالترتيب، ولكل واحد رقم اللقطة والخانة والمشكلة ونص بديل جاهز للصق. ما تخترعش معلومة ناقصة، اسألني عنها بمثال.','',
  'البوابات: '+G.filter(x=>x[0]<k).map(x=>x[0]+' '+stTxt(P,x[0])).join(' | ')];
 const idea=[c(P.goal)&&'الهدف: '+c(P.goal),c(P.aud)&&'الجمهور: '+c(P.aud),c(P.logline||P.idea)&&'الفكرة: '+c(P.logline||P.idea)].filter(Boolean).join('\n');if(idea)L.push('','=== الفكرة ===',idea);
 const ct=c(C.castTxt(P));if(ct&&k!=='G6')L.push('','=== الأصول ===',ct);
 if(k==='G3'&&c(P.script))L.push('','=== السيناريو ===',c(P.script));
 const lk=k!=='G6'?links(P):[];if(lk.length)L.push('','=== ربط المشاهد من حكّاء ===',lk.join('\n'));
 L.push('','=== القسم المطلوب مراجعته: '+k+' '+g[1]+' ===',TXT[k](P)||'(فاضي)');if(M.length)L.push('','الناقص حسب الاستوديو: '+M.join('، '));return L.join('\n')}
const url=()=>{let u='';try{u=localStorage.getItem(URLK)||''}catch(e){}return/^https:\/\/claude\.ai\//.test(u)?u:''};
const lst=M=>'- '+M.slice(0,8).join('\n- ')+(M.length>8?'\n… و'+(M.length-8)+' كمان':'');
/* من غير سطر «دور الخبير» اللي بيتحط أول كل أمر: أول سطر لازم يفضل «مدير الفريق» */
const raw=f=>window.HSROLE&&HSROLE.raw?HSROLE.raw(f):f();
async function review(k){const M=MISS[k](p());if(M.length&&!confirm('لسه ناقص:\n'+lst(M)+'\n\nأنسخه للمراجعة كده؟'))return;const ok=await raw(()=>C.copy(pack(k),'📋 القسم كله اتنسخ. الصقه لمدير الفريق')),u=url();if(ok&&u)window.open(u,'_blank','noopener')}
/* أصعب لقطة: فيها تلامس، وبعدها الأطول */
function hardest(P){let b=0,v=-1;P.shots.forEach((s,i)=>{const t=[s.desc,s.act,s.move].join(' '),x=(C.sch&&C.sch.isHit&&C.sch.isHit(t)?100:0)+(+s.dur||0);if(x>v){v=x;b=i}});return b}
function next(k){const P=p();close();
 if(k==='G3'){if(!P.shots.length)return;let t=tests(P)[0];if(!t){const i=hardest(P);if(!confirm('أصعب لقطة شكلها لقطة '+lbl(i)+'. أعلّمها لقطة اختبار 🧪؟')){render();return}P.shots[i].test=true;st.save();t=[P.shots[i],i]}goFocus(t[1]);C.toast('🧪 جرّب اللقطة دي الأول وسجّل المحاولة',4000);return}
 if(k==='G4'){const i=P.shots.findIndex(s=>!F.ok(P,s));if(i>=0){goFocus(i);return}k='G5'}
 if(k==='G5'){P.focus=null;P.step=3;st.save();render();window.scrollTo(0,0);return}
 render();C.toast('🎉 كل البوابات اتعتمدت، الفيلم جاهز للتسليم',5000)}
function approve(k){const P=p(),X=F.need('film',P,k);
 /* الإلزامي ما بيتعدّاش */if(X.length){if(k==='G3'&&P.shots.length&&window.FLOWUI){close();FLOWUI.ask('G3');return}alert('ما ينفعش تعتمد '+k+' '+name(k)+' ولسه ناقص:\n'+lst(X));return}
 const M=MISS[k](P),B=['G1','G2',...MINE].filter(x=>x<k&&state(P,x)!=='ok').map(x=>x+' '+name(x));
 if(k==='G6'&&B.length){alert('قبل التسليم لازم يخلص: '+B.join('، '));return}
 if((M.length||B.length)&&!confirm((B.length?'قبلها لسه مش معتمد: '+B.join('، ')+'\n\n':'')+(M.length?'لسه ناقص:\n'+lst(M)+'\n\n':'')+'تعتمد برضه؟ (هيتسجل إنه اتعتمد بالناقص)'))return;
 if(!F.sign('film',P,k,{miss:M.length})){alert('ما اتعتمدش: فيه حاجة قبلها لسه ناقصة');return}st.save();C.toast('✅ '+k+' '+name(k)+' اتعتمد');next(k)}
/* ---------- آخر كل قسم ---------- */
function bar(P,k){const g=G.find(x=>x[0]===k);return `<div class="c" id="gate${k}" style="border-color:#38bdf8"><h3>🚪 ${k} ${g[1]}</h3><div class="m">${g[2]}<br>${esc(stTxt(P,k))}</div>${k==='G3'&&links(P).length?`<details><summary style="cursor:pointer;padding:6px 0">🔗 ربط المشاهد من حكّاء</summary><div class="m" style="white-space:pre-line">${esc(links(P).join('\n'))}</div></details>`:''}${k==='G6'?'<div class="m">ورقة التسليم (عدّل لو المنصة طالبة غير كده)</div>'+DLV.map(x=>`<label class="l">${x[1]}</label><input data-dlv="${x[0]}" dir="ltr" value="${esc(dlv(P)[x[0]])}">`).join(''):''}${k==='G6'?CHK.map(x=>`<label style="display:flex;gap:8px;align-items:center;padding:5px 0;font-size:14px"><input type="checkbox" data-g6="${x[0]}" ${(P.g6||{})[x[0]]?'checked':''} style="width:22px;height:22px;flex:none">${x[1]}</label>`).join(''):''}
 <button class="b bl" data-tm="rev:${k}" style="width:100%;margin:8px 0 0">🧑‍💼 مراجعة مدير الفريق (انسخ القسم كله)</button><button class="b g" data-tm="ok:${k}" style="width:100%;margin:6px 0 0">✅ اعتمد${AFTER[k]?'، وانقلني '+AFTER[k]:''}</button></div>`}
const _s=C.stage;C.stage=(P,S,html)=>{let x='';try{
 if(P.step===1&&gt(P).G0)x=`<div class="c" style="border-color:#38bdf8"><b>🧭 جاي من حكّاء: ${['G0','G1','G2'].map(k=>k+' '+(state(P,k)==='ok'?'✅':state(P,k)==='old'?'⚠️':'▫️')).join(' ')}</b><label class="l">اختار الشكل البصري قبل التقسيم</label><select data-f="visual">${C.opts(C.VISUALS.map(v=>[v[0],v[1]]),P.visual)}</select></div>`+html;
 else if(P.step===2&&P.shots.length&&P.focus==null){const k=cur(P);x=html+bar(P,k&&k!=='G6'?k:'G5')}
 else if(P.step===3&&P.shots.length)x=html+bar(P,'G6')}catch(e){C.log('team',e)}return _s(P,S,x||html)};
/* ---------- زرار المدير فوق: في أي وقت ---------- */
let O=null;function close(){if(O)O.remove();O=null}
function sheet(){close();const P=p(),k=cur(P);O=document.createElement('div');O.id='tmBox';O.style.cssText='position:fixed;inset:0;z-index:90;background:#000b;display:flex;align-items:flex-end';
 O.innerHTML=`<div style="background:#0f172a;border:1px solid #38bdf8;border-radius:16px 16px 0 0;width:100%;max-height:82vh;overflow:auto;padding:12px"><div class="hd"><b>🧑‍💼 مدير الفريق</b><button class="b" data-tm="x" style="margin:0">✕</button></div>
 <div style="font-size:14px;line-height:2">${G.map(g=>`<div>${g[0]===k?'👉 ':''}${g[0]} ${g[1]} — ${esc(stTxt(P,g[0]))}</div>`).join('')}</div><a class="b" href="${HK}" style="display:inline-block;text-decoration:none">✍️ افتح حكّاء (G0 لـG2)</a>
 ${k?bar(P,k).replace('id="gate','id="sgate'):''}<label class="l">لينك محادثة مدير الفريق (اختياري)</label><input data-nt data-tmurl dir="ltr" placeholder="https://claude.ai/chat/…" value="${esc(url())}"><div class="m">لو حطيته، زرار المراجعة بينسخ القسم ويفتح المحادثة، وإنت بس تلصق.</div></div>`;
 document.body.appendChild(O)}
{const h=document.querySelector('header'),t=h.querySelector('h1');t.style.cssText='font-size:15px;line-height:1.35';const b=document.createElement('button');b.className='b';b.style.margin='0';b.textContent='🧑‍💼';b.title='مدير الفريق';b.setAttribute('aria-label','مدير الفريق');b.dataset.tm='open';h.insertBefore(b,h.querySelector('[data-a="castGo"]'))}
document.addEventListener('click',e=>{if(O&&e.target===O){close();return}const b=e.target.closest('[data-tm]');if(!b)return;const [a,k]=b.dataset.tm.split(':');if(a==='open')sheet();else if(a==='x')close();else if(a==='rev')review(k);else if(a==='ok')approve(k)});
document.addEventListener('change',e=>{const d=e.target.dataset||{};
 if(d.g6!==undefined){const P=p();P.g6=P.g6||{};P.g6[d.g6]=e.target.checked?1:0;st.save();const s=O;render();if(s)sheet()}
 if(d.dlv!==undefined){const P=p();P.dlv=Object.assign({},dlv(P),{[d.dlv]:c(e.target.value)});st.save();const s=O;render();if(s)sheet()}
 if(d.tmurl!==undefined){const v=c(e.target.value);if(v&&!/^https:\/\/claude\.ai\//.test(v)){C.toast('اللينك لازم يبدأ بـ https://claude.ai/',3500);return}try{localStorage.setItem(URLK,v)}catch(x){}C.toast(v?'✓ اتحفظ اللينك':'اتمسح اللينك')}});
/* ---------- 📤 اسأل تطبيق: طلب جاهز لأي خانة كتابة ---------- */
const SKIP=/^(paste|teamR|teamB|extraR|epSum)$/;
C.fieldAsk={want:el=>!!(el.dataset&&(el.dataset.sf||el.dataset.f&&!SKIP.test(el.dataset.f))),
 ask(el){const P=p(),l=el.closest('.shot,.c'),L=[...(l?l.querySelectorAll('label.l,h3'):[])].filter(x=>x.compareDocumentPosition(el)&4).pop(),i=el.dataset.si,s=i!==undefined&&P.shots[+i],nm=(L?L.textContent:'').replace(/\s+/g,' ').trim()||'النص';
  const t='أنت من فريق إنتاج فيلم. ساعدني في خانة واحدة: «'+nm+'»'+(s?' في لقطة '+lbl(+i):'')+'.\n'+[c(P.wname)&&'العمل: '+c(P.wname),c(P.goal)&&'الهدف: '+c(P.goal),c(P.logline||P.idea)&&'الفكرة: '+c(P.logline||P.idea).slice(0,600)].filter(Boolean).join('\n')+(s?'\n\n'+shotFull(s,+i):'')+'\n\nالمكتوب دلوقتي في الخانة:\n"""\n'+(c(el.value)||'(فاضية)')+'\n"""\n\nاكتب نسخة أقوى وأوضح للخانة دي بس، من غير ما تغيّر الأحداث أو تخترع معلومة. ارجع بنص الخانة فقط، جاهز للصق.';
  raw(()=>C.send(t))}};
/* ---------- استلام الشخصيات والأماكن من حكّاء ---------- */
async function take(){const h=p().hkCast;if(!h)return;await C.libReady();const P=p();if(!P.hkCast)return;const T=Date.now(),ov=[];let n=0;
 const put=(t,a)=>{const v=c(a.name);if(!v)return null;let x=C.lib[t].find(y=>c(y.name)===v);if(!x){x={id:(t==='chars'?'c':'p')+T+(n++),name:v,img:''};C.lib[t].push(x)}
  /* اللي مكتوب في المكتبة قبل كده ما بيتغيّرش: بنملا الفاضي، والوصف المختلف بيتسجل «هنا بس» للفيلم ده */
  const f=t==='chars'?'look':'desc';if(c(x[f])&&c(a[f])&&c(x[f])!==c(a[f]))ov.push({id:'o'+T+(n++),who:t+':'+x.id,sc:'',text:a[f]});
  Object.keys(a).forEach(k=>{if(k!=='name'&&c(a[k])&&!c(x[k]))x[k]=a[k]});x._ts=T;return x.id};
 const ch=(h.chars||[]).map(a=>put('chars',a)).filter(Boolean),pl=(h.places||[]).map(a=>put('places',a)).filter(Boolean);
 C.libSave();P.cast=Object.assign({},P.cast,{chars:ch,places:pl,frames:[],props:[],ov,ver:{}});P.place='';P.singer='';delete P.hkCast;st.save();render();if(ch.length||pl.length)C.toast('👥 وصل من حكّاء: '+ch.length+' شخصية و'+pl.length+' مكان'+(ov.length?'. '+ov.length+' ليهم وصف مختلف في المكتبة، اتسجل للفيلم ده بس':''),5500)}
const mig=()=>{const P=p();if(migrate(P)){st.save();render()}};
window.addEventListener('hs-store',e=>{if(e.detail==='film')setTimeout(()=>{mig();take()},0)});
window.TEAM={pickTest:()=>next('G3'),pack,review,migrate,state:k=>state(p(),k),cur:()=>cur(p()),take};
mig();render();take();
})();
