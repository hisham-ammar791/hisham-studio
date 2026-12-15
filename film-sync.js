/* film-sync.js — مزامنة اللقطة مع الصورة المعتمدة، واقتراحات بزرار «نفّذ»، وفاحص تعارض من غير ذكاء اصطناعي.
   بيشتغل فوق film.html: بيستخدم p و st و render و PR و parseShots و HDR و shotFull و SHOTFMT و imgNeed و esc و toast. */
(function(){
const SF=[['dur','المدة'],['lyric','الحوار'],['desc','المشهد'],['cam','الكاميرا'],['move','الحركة'],['light','الإضاءة'],['dmove','حركة الكاميرا'],['dlens','العدسة'],['emo','الإحساس'],['start','البداية'],['act','الفعل'],['sec2','ثانوي'],['end','النهاية'],['env','البيئة'],['sfx','الصوت'],['look','تغيير الشكل']];
const KEYS=SF.map(x=>x[0]),LB=Object.fromEntries(SF);
const nm=(L,k)=>((L||[]).find(x=>x[0]===k)||[])[1]||'';
const emoTxt=o=>Object.entries(o||{}).filter(([,v])=>v).map(([n,v])=>n+': '+nm(CORE.DEMO,v)).join('، ');
const show=(f,v)=>f==='dmove'?nm(CORE.DMOVES,v):f==='dlens'?nm(CORE.DLENS,v):f==='emo'?emoTxt(v):String(v==null?'':v);
const nrm=v=>String(v==null?'':v).replace(/[«»"]/g,'').replace(/\s+/g,' ').trim();
const same=(f,a,b)=>f==='emo'?emoTxt(a)===emoTxt(b):nrm(show(f,a))===nrm(show(f,b));
const mineOf=s=>s.mine||(s.mine={});

/* ---------- تعديلاتك بإيدك ---------- */
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.si===undefined||!KEYS.includes(t.dataset.sf))return;const s=p().shots[+t.dataset.si];if(!s)return;mineOf(s)[t.dataset.sf]=1;st.save()});

/* ---------- قراية الرد: كل لقطة برقمها ---------- */
function blocks(t){const re=new RegExp(HDR.source,'gim'),out=[];let m;const pos=[];
 while((m=re.exec(t))){const d=(m[0].replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).match(/\d+/)||[0])[0];pos.push({k:m.index,n:+d})}
 pos.forEach((x,j)=>{const raw=t.slice(x.k,j+1<pos.length?pos[j+1].k:t.length),sh=parseShots(raw)[0],why=(raw.match(/^[\s\-•*]*السبب\s*[:：]\s*(.+)$/m)||[])[1]||'',hd=raw.split('\n')[0].replace(HDR,'').replace(/^[\s:|\-–*]+/,'').split('|')[0];if(sh)out.push({n:x.n,sh,why:why.trim(),hasDur:/[\d٠-٩]/.test(hd)})});return out}
function revised(v){const m=v.search(/\(3\)|٣\)|النسخة المعدّلة|النسخة المعدلة/);let t=m>=0?v.slice(m).replace(/^[^\n]*\n?/,''):v;return t.trim()}

function build(v){const P=p(),t=revised(v),bl=blocks(t),out=[];
 bl.forEach(({n,sh,why,hasDur})=>{const i=n-1,s=P.shots[i];if(!s)return;
  KEYS.forEach(f=>{const nv=sh[f];if(f==='dur'&&!hasDur)return;
   const empty=f==='emo'?!Object.keys(nv||{}).length:!nrm(nv);if(empty)return;if(same(f,s[f],nv))return;
   out.push({i,f,o:show(f,s[f]),n:nv,why})})});
 const lib=CORE.libFromText?CORE.libFromText(P,v):[];
 return {out,lib,bl}}

/* ---------- الاقتراحات بزرار «نفّذ» ---------- */
function take(v){const P=p();v=(v||'').trim();if(!v){alert('الصق الرد الأول');return}
 const {out,lib,bl}=build(v),max=bl.reduce((a,b)=>Math.max(a,b.n),0);
 if(max>P.shots.length||(bl.length&&bl.length>P.shots.length)){if(confirm('الرد فيه '+bl.length+' لقطة وإنت عندك '+P.shots.length+'. ده تقسيم جديد مش تعديل خانات.\n\nتحب تستبدل كل اللقطات بيه زي الأول؟ (القديم بيتحفظ في سجل النسخ 🕘)')){P.teamB=v;st.save();applyTeam('teamB')}return}
 if(!out.length&&!lib.length){alert(bl.length?'مفيش اختلاف بين الرد واللقطات الحالية ✓':'ما لقيتش لقطات بالصيغة «لقطة 1 | ...» في الرد');return}
 P.sug=out.concat(lib.map(x=>({lib:x})));P.teamB='';st.save();render();
 toast('📝 '+P.sug.length+' اقتراح مستنيك. مفيش حاجة اتغيّرت لحد ما تضغط «نفّذ»',5000);window.scrollTo(0,0)}
function apply1(k,quiet){const P=p(),x=(P.sug||[])[k];if(!x)return;
 if(x.lib){CORE.libSync([x.lib])}else{const s=P.shots[x.i];if(s){s[x.f]=x.f==='dur'?(+x.n||s.dur):x.n;mineOf(s)[x.f]=1;if(typeof ED!=='undefined')ED.delete(x.i)}}
 P.sug.splice(k,1);if(!quiet){st.save();render()}}
function sugCard(){const P=p(),L=P.sug||[];if(!L.length)return '';
 const row=(x,k)=>{if(x.lib)return `<div style="border:1px solid #334155;border-radius:10px;padding:8px;margin-top:6px"><b>📚 المكتبة: ${esc(x.lib.name)}</b><div class="m">هيتحدّث: ${esc(x.lib.labels.join('، '))}</div><div class="m">${esc(Object.values(x.lib.set).join(' • ')).slice(0,400)}</div><div class="row" style="margin:4px 0 0"><button class="b g" data-sg="ok" data-k="${k}" style="margin:0;flex:2">✓ نفّذ</button><button class="b" data-sg="no" data-k="${k}" style="margin:0;flex:1">✗ سيبه</button></div></div>`;
  const s=p().shots[x.i]||{},mine=s.mine&&s.mine[x.f];
  return `<div style="border:1px solid ${mine?'#f59e0b':'#334155'};background:${mine?'#2a1a05':'transparent'};border-radius:10px;padding:8px;margin-top:6px">
  <b>لقطة ${SLBL(x.i)} • ${LB[x.f]}</b>${mine?'<div style="color:#fbbf24;font-size:13px">⚠️ ده كان تعديلك بإيدك. اتأكد قبل ما تنفّذ</div>':''}
  ${x.why?`<div class="m">السبب: ${esc(x.why)}</div>`:''}
  <div style="font-size:13px;margin-top:4px;color:#fca5a5"><s>${esc(x.o)||'(فاضي)'}</s></div><div style="font-size:14px;color:#86efac">${esc(show(x.f,x.n))}</div>
  <div class="row" style="margin:4px 0 0"><button class="b g" data-sg="ok" data-k="${k}" style="margin:0;flex:2">✓ نفّذ</button><button class="b" data-sg="no" data-k="${k}" style="margin:0;flex:1">✗ سيبه</button><button class="b" data-sg="go" data-k="${k}" style="margin:0;flex:1">👁️</button></div></div>`};
 const minec=L.filter(x=>!x.lib&&(p().shots[x.i]||{}).mine&&p().shots[x.i].mine[x.f]).length;
 return `<div class="c" id="sugCard" style="border-color:#22c55e"><h3>📝 اقتراحات مستنياك (${L.length})</h3><div class="m">مفيش حاجة بتتغيّر غير لما تضغط «نفّذ».${minec?' البرتقالي ('+minec+') بيغيّر حاجة إنت عدّلتها بإيدك.':''}</div>
 <div class="row" style="margin:6px 0"><button class="b g" data-sg="all" style="margin:0;flex:2">✓✓ نفّذ الكل${minec?' (ما عدا البرتقالي)':''}</button><button class="b r" data-sg="clear" style="margin:0;flex:1">🗑️ امسح الاقتراحات</button></div>${L.map(row).join('')}</div>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-sg]');if(!b)return;const P=p(),k=+b.dataset.k,a=b.dataset.sg;
 if(a==='ok'){st.snap('قبل تنفيذ اقتراح',true);apply1(k);toast('✓ اتنفّذ',1500);return}
 if(a==='no'){P.sug.splice(k,1);st.save();render();return}
 if(a==='go'){const x=P.sug[k];if(x&&!x.lib)goFocus(x.i);return}
 if(a==='clear'){if(confirm('تمسح كل الاقتراحات من غير ما تنفّذها؟')){P.sug=[];st.save();render()}return}
 if(a==='all'){st.snap('قبل تنفيذ كل الاقتراحات',true);let n=0;for(let j=P.sug.length-1;j>=0;j--){const x=P.sug[j],s=!x.lib&&P.shots[x.i];if(s&&s.mine&&s.mine[x.f])continue;apply1(j,true);n++}st.save();render();toast('✓ اتنفّذ '+n+' اقتراح'+(P.sug.length?' • فاضل '+P.sug.length+' برتقالي تقرر فيه':''),4000)}});

/* لصق رد الفريق أو رد المزامنة ← اقتراحات بدل ما يتبدّل كله */
document.addEventListener('click',e=>{const b=e.target.closest('[data-a="teamBApply"]');if(!b)return;e.stopImmediatePropagation();e.preventDefault();take(p().teamB)},true);

/* ---------- المزامنة مع الصورة ---------- */
PR.sync=function(i){const P=p(),s=P.shots[i],pv=P.shots[i-1],nx=P.shots[i+1];
 return `أنت مشرف راكور ومصمم كادرات في فيلم عالمي. الصورة المرفقة هي صورة اللقطة ${i+1} اللي المخرج اعتمدها، وهي المرجع الحاكم: اللي في الصورة هو الصح، والنص هو اللي يتعدّل عشان يوصفها.
قارن الصورة بمواصفات اللقطة وبثوابت الشخصيات والمكان تحت. عدّل بس الخانات اللي بتختلف عن الصورة (المكان والديكور، اللبس والشعر، مين يمين ومين شمال، اتجاه النظر، حجم اللقطة والزاوية، الإضاءة، الأشياء الظاهرة). سيب الفعل والصوت والحركة زي ما هي إلا لو الصورة بتعارضهم. ما تضيفش أحداث جديدة.

ارجع بالشكل ده بالظبط ومن غير أي كلام قبله:
لقطة ${i+1} | المدة | الحوار أو بدون
(كل الخانات بنفس الصيغة اللي تحت، كاملة)
السبب: سطر واحد بالفرق اللي لقيته في الصورة
${pv||nx?`
لو التعديل بيأثّر على ${pv?'نهاية اللقطة '+i:''}${pv&&nx?' أو ':''}${nx?'بداية اللقطة '+(i+2):''}، رجّعها كمان بنفس الصيغة ومعاها «السبب:».`:''}
ولو الصورة بتغيّر حاجة ثابتة في شكل شخصية أو مكان (لبس، لون، شعر، نوع شباك، أثاث)، اكتب في الآخر:
الشخصيات:
- اسم الشخصية بالظبط زي ما هو تحت: الوصف الجديد كامل
الأماكن:
- اسم المكان بالظبط: الوصف الجديد كامل
(اكتب بس اللي اتغيّر، ولو مفيش تغيير في الثوابت ما تكتبش القسم ده)

${PR.ctx()}
${pv?'اللقطة اللي قبلها:\n'+shotFull(pv,i-1)+'\n\n':''}اللقطة المطلوب مزامنتها:
${shotFull(s,i)}${nx?'\n\nاللقطة اللي بعدها:\n'+shotFull(nx,i+1):''}`};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a="syncSend"]');if(!b)return;e.stopImmediatePropagation();const P=p(),i=+b.dataset.i,s=P.shots[i],im=s&&(s.img||CORE.frameImg(s.frame));
 if(!im){toast('ارفع صورة اللقطة المعتمدة الأول (🖼️ ارفع صورة البداية)',4500);return}
 P.syncFrom=i;st.save();CORE.sendFiles(PR.sync(i),[CORE.dataFile(im,'shot'+(i+1))]);
 setTimeout(()=>toast('ابعته مع الصورة لـ ChatGPT أو Gemini، وارجع الصق الرد في «📥 الصق رد الفريق أو المزامنة»',6000),1200)},true);

/* ---------- مراجعة الفريق: آخر خطوة، ومعاها قراراتك ---------- */
function decisions(){const P=p(),L=[];P.shots.forEach((s,i)=>{Object.keys(s.mine||{}).forEach(f=>{const v=show(f,s[f]);if(nrm(v))L.push('- لقطة '+(i+1)+' • '+LB[f]+': '+v)})});return L}
{const _tb=PR.teamBoard;PR.teamBoard=function(){const t=_tb.apply(this,arguments);if(!t)return t;const D=decisions();
 return t+(D.length?`\n\nقرارات المخرج المعتمدة (عدّلها بنفسه، وممنوع ترجّعها للأصل ولا تعتبرها غلط):\n${D.join('\n')}\nصحّح بس اللي بيتعارض مع القرارات دي (زي لقطة تانية لسه بتوصف الشكل القديم)، واذكر في (2) أي تعديل بيلمس قرار منهم مع السبب.`:'')}}

/* ---------- فاحص التعارض (من غير ذكاء اصطناعي) ---------- */
const COL=[['أسود','أسود|اسود|سودا|سوداء|السودا'],['أبيض','أبيض|ابيض|بيضا|بيضاء'],['بيج','بيج'],['أحمر','أحمر|احمر|حمرا|حمراء'],['أزرق','أزرق|ازرق|زرقا|زرقاء'],['سماوي','سماوي|لبني'],['كحلي','كحلي|نيلي'],['أخضر','أخضر|اخضر|خضرا|خضراء'],['زيتي','زيتي|زيتوني'],['أصفر','أصفر|اصفر|صفرا|صفراء|خردلي'],['رمادي','رمادي|رصاصي'],['بني','بني|بنية'],['دهبي','دهبي|ذهبي|دهبية|ذهبية'],['فضي','فضي|فضية'],['نبيتي','نبيتي|عنابي|بورجوندي'],['برتقالي','برتقالي'],['وردي','وردي|بمبي'],['بنفسجي','بنفسجي|موف']];
const CRX=new RegExp('([\\u0621-\\u064A]{2,})\\s+(?:ال)?('+COL.map(c=>c[1]).join('|')+')(?![\\u0621-\\u064A])','g');
const canon=w=>(COL.find(c=>new RegExp('^(?:'+c[1]+')$').test(w))||[w])[0];
const SKIP=/^(ضوء|نور|إضاءة|اضاءة|توهج|لمعة|ضل|ظل|شمس|خطوط|بقع|سماء|لون|لونه|لونها)$/;
const noun=w=>w.replace(/^[وب]?ال/,'').replace(/^[وبل](?=ال)/,'').replace(/^ال/,'');
function conflicts(){const P=p(),sh=P.shots||[],out=[],seen={};
 const add=(src,txt,i)=>{String(txt||'').replace(CRX,(m,w,c)=>{const n=noun(w);if(n.length<2||SKIP.test(n))return m;(seen[n]=seen[n]||{})[canon(c)]=(seen[n][canon(c)]||[]).concat(src);return m})};
 try{(CORE.castChars?CORE.castChars(P):[]).filter(Boolean).forEach(c=>add('ثوابت '+c.name,CORE.charLook(c)+' '+(c.lock||'')));(CORE.castPlaces?CORE.castPlaces(P):[]).filter(Boolean).forEach(x=>add('ثوابت '+x.name,[x.ar,x.desc,x.lock].join(' ')))}catch(e){}
 sh.forEach((s,i)=>{const lk=nrm(s.look);[s.desc,s.start,s.act,s.sec2,s.end,s.env].forEach(t=>add('لقطة '+(i+1),t,i));if(lk)add('لقطة '+(i+1)+' (تغيير مقصود)',lk,i)});
 Object.entries(seen).forEach(([n,m])=>{const cs=Object.keys(m);if(cs.length<2)return;const all=[].concat(...Object.values(m));if(all.some(x=>/مقصود/.test(x)))return;
  const firstShot=all.map(x=>(x.match(/لقطة (\d+)/)||[])[1]).filter(Boolean).map(Number).sort((a,b)=>a-b)[0];
  out.push({t:'«'+n+'» مكتوب بأكتر من لون: '+cs.map(c=>c+' ('+[...new Set(m[c])].slice(0,3).join('، ')+')').join(' • ')+'. لو هي نفس الحاجة، وحّدها.',i:firstShot?+firstShot-1:null})});
 const cast=(CORE.castChars?CORE.castChars(P):[]).filter(c=>c&&c.name);
 sh.forEach((s,i)=>{const d=[s.desc,s.start].join(' '),keys=Object.keys(s.emo||{});
  cast.forEach(c=>{const base=c.name.replace(/\s*\(.*?\)\s*/g,'').trim();if(base.length<2||!d.includes(base))return;if(keys.some(k=>k.includes(base)||base.includes(k.replace(/\s*\(.*?\)\s*/g,'').trim())))return;out.push({t:'لقطة '+(i+1)+': «'+c.name+'» ظاهر في المشهد ومالوش إحساس في لوحة المخرج.',i})});
  if(s.fm==='end'&&!s.endImg)out.push({t:'لقطة '+(i+1)+': مختار لها «بداية ونهاية» ومفيش صورة نهاية مرفوعة.',i});
  const nx=sh[i+1];if(nx&&nrm(s.end)&&!nrm(nx.start))out.push({t:'لقطة '+(i+2)+': وضع البداية فاضي، فمش هتتوصل بنهاية اللقطة '+(i+1)+'.',i:i+1})});
 return out}
function confCard(){const L=conflicts();if(!L.length)return `<div class="c m" style="border-color:#16a34a;color:#86efac;padding:8px 12px">✅ فاحص التعارض: مفيش تعارض واضح بين اللقطات والثوابت</div>`;
 return `<details class="c" style="border-color:#ef4444" ${L.length<=6?'open':''}><summary style="font-weight:700;cursor:pointer;color:#fca5a5">⚠️ فاحص التعارض: ${L.length}</summary><div class="m">بيقارن الكلام بس (ألوان، إحساس ناقص، بداية ونهاية). التعارض في المعنى بيمسكه «راجع بالفريق».</div>${L.map(x=>`<div style="border-top:1px solid #334155;padding:6px 0;font-size:14px">${esc(x.t)}${x.i!=null?` <button class="b" data-a="fGo" data-i="${x.i}" style="margin:0;padding:2px 10px;font-size:12px">افتح</button>`:''}</div>`).join('')}</details>`}

/* ---------- بداية بس ولا بداية ونهاية: السبب جنب كل لقطة ---------- */
function fmWhy(i){const sh=p().shots,s=sh[i],nx=sh[i+1];if(!s)return '';const mc=/ماتش|match/i.test([s.cam,s.desc,s.move].join(' '));
 if(s.fm==='end'){const w=mc?'ماتش كت: لازم تخلص على كادر محدد بالظبط':CORE.needEnd&&CORE.needEnd(s)?'فيها تحوّل لازم يخلص على وضع محدد':nx&&!imgNeed(i+1).n?'اللقطة اللي بعدها بتكمّل من آخر كادر فيها':'إنت اخترتها';return `🎞️ بداية ونهاية: ${w}${s.endImg?'':'. ارفع صورة النهاية'}`}
 return `🎞️ بداية بس: ${!nx?'آخر لقطة':imgNeed(i+1).n?'اللقطة اللي بعدها بزاوية أو كادر تاني، والقطع بيخبّي الفرق':'النموذج بيتحرك براحته، واللي بعدها هتاخد آخر كادر'}`}

/* ---------- تركيب في الصفحة ---------- */
{const _sc=shotCard;shotCard=function(s,i){const h=_sc(s,i),k=h.indexOf('<button class="b" data-a="split2"');
 const add=`<div class="m" style="color:#c4b5fd;margin-top:6px">${esc(fmWhy(i))}</div><button class="b bl" data-a="syncSend" data-i="${i}" style="width:100%;margin-top:6px">🔄 مزامنة اللقطة مع صورتها المعتمدة</button>`;
 return k>=0?h.slice(0,k)+add+h.slice(k):h+add}}
{const _s2=s2;s2=function(){const P=p();let h=_s2();if(P.sendMode||!P.shots.length)return h;
 const re=/<details style="margin-top:6px"><summary[^>]*>👥 مراجعة الفريق[\s\S]*?<\/details>/,m=h.match(re);let tb='';
 if(m){h=h.replace(re,'');tb=m[0].replace('👥 مراجعة الفريق','👥 مراجعة الفريق (آخر خطوة، بعد تعديلاتك)').replace('📥 رد الفريق (بيملا كل اللقطات ويحدّث المكتبة)','📥 الصق رد الفريق أو المزامنة (بيطلع اقتراحات، ومفيش حاجة بتتغيّر غير بـ«نفّذ»)').replace('✅ املا كل اللقطات من النسخة المعدّلة','📝 طلّع الاقتراحات').replace('<details style="margin-top:6px">','<details class="c" style="margin-top:10px;border-color:#38bdf8"'+(P.teamB?' open':'')+'>')}
 return sugCard()+confCard()+h+tb}}
/* ---------- ترقيم 5أ و5ب ---------- */
function SLBL(i){const sh=p().shots||[];let n=0;for(let j=0;j<=i&&j<sh.length;j++){if(!(sh[j].half==='b'&&sh[j-1]&&sh[j-1].half==='a'))n++}
 const s=sh[i]||{};return n+(s.half==='a'&&sh[i+1]&&sh[i+1].half==='b'?'أ':s.half==='b'&&sh[i-1]&&sh[i-1].half==='a'?'ب':'')}
window.__slbl=SLBL;

/* ---------- تقسيم لنصفين: صورة المنتصف = نهاية الأول وبداية التاني ---------- */
let splitAt=null;
function doSplit(i,mid){const P=p(),s0=P.shots[i];if(!s0||!mid)return;st.snap('قبل تقسيم لقطة',true);
 const d=+s0.dur||4,wholeEnd=s0.fm==='end'&&!s0.endImg&&(s0.endDesc||'').trim(),cl=o=>JSON.parse(JSON.stringify(o||{}));
 const A=Object.assign({},s0,{dur:Math.max(1,Math.ceil(d/2)),end:mid,fm:'end',endDesc:mid,endImg:s0.endImg||'',done:false,half:'a',emo:cl(s0.emo),mine:cl(s0.mine),lookKeep:!!(s0.look||s0.lookKeep)});
 const B=Object.assign({},s0,{dur:Math.max(1,Math.floor(d/2)),start:mid,contLock:false,img:'',imgMode:'',frame:s0.frame||'',look:'',lookKeep:s0.lookKeep,fm:wholeEnd?'end':'',endDesc:wholeEnd?s0.endDesc:'',endImg:'',done:false,half:'b',emo:cl(s0.emo),mine:cl(s0.mine)});
 if(s0.refC)B.refC=s0.refC.slice();if(s0.refP)B.refP=s0.refP.slice();
 P.shots.splice(i,1,A,B);splitAt=null;if(typeof ED!=='undefined')ED.clear();st.save();goFocus(i);
 toast(A.endImg?'✂️ اتقسمت لـ '+SLBL(i)+' و'+SLBL(i+1)+'. صورة النهاية اللي كانت مرفوعة بقت صورة المنتصف':'✂️ اتقسمت لـ '+SLBL(i)+' و'+SLBL(i+1)+'. اطلب صورة المنتصف أو ارفعها',6000)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a="split2"],[data-a="splitGo"],[data-a="splitNo"]');if(!b)return;e.stopImmediatePropagation();e.preventDefault();const i=+b.dataset.i,a=b.dataset.a;
 if(a==='split2'){splitAt=i;render();setTimeout(()=>{const t=document.querySelector('[data-splitmid="'+i+'"]');if(t){t.scrollIntoView({block:'center'});t.focus()}},60);return}
 if(a==='splitNo'){splitAt=null;render();return}
 const t=document.querySelector('[data-splitmid="'+i+'"]'),v=(t&&t.value||'').trim();if(!v){toast('اكتب لحظة المنتصف الأول',3000);return}doSplit(i,v)},true);
document.addEventListener('change',e=>{const t=e.target;if(t.dataset&&t.dataset.si!==undefined&&t.dataset.sf==='endDesc'){const s=p().shots[+t.dataset.si];if(s){s.endDesc=t.value;st.save()}}});

/* تسميات النصفين */
{const _sc2=shotCard;shotCard=function(s,i){let h=_sc2(s,i);const L=SLBL(i);
 h=h.replace(/<b>لقطة \d+<\/b>/,'<b>لقطة '+L+'</b>');
 const box=`<div style="border:1px dashed #a78bfa;border-radius:10px;padding:8px;margin-top:6px"><label class="l" style="margin-top:0">✂️ لحظة المنتصف (النص ${L}أ بيخلص عليها، و${L}ب بيبدأ منها)</label><textarea rows="3" data-splitmid="${i}" placeholder="مثال: الشباك اتقفل على صوابعه والولد قاعد على الأرض ماسك إيده">${esc((s.sec2||s.act||'').slice(0,140))}</textarea><div class="row" style="margin:6px 0 0"><button class="b g" data-a="splitGo" data-i="${i}" style="margin:0;flex:2">✂️ قسّم</button><button class="b" data-a="splitNo" data-i="${i}" style="margin:0;flex:1">إلغاء</button></div></div>`;
 h=h.replace(/<button class="b" data-a="split2"[^>]*>[^<]*<\/button>/,splitAt===i?box:`<button class="b" data-a="split2" data-i="${i}" style="width:100%;margin-top:6px">✂️ قسّم لنصفين (${L}أ و${L}ب) بصورة منتصف</button>`);
 if(s.half==='a')h=h.replace('آخر لحظة في اللقطة (هتخلص على إيه بالظبط)','لحظة المنتصف (النص ده بيخلص عليها والتاني بيبدأ منها)').replace('📤 اطلب صورة النهاية (مع صورة البداية والمراجع)','📤 اطلب صورة المنتصف').replace(/🖼️ (غيّر|ارفع) صورة النهاية/,'🖼️ $1 صورة المنتصف');
 if(s.half==='b')h=h.replace('🎞️ مراجع الإطار','🎞️ مراجع الإطار • اختار: بداية بس، أو بداية ونهاية');
 const sh=p().shots,pa=sh[i-1],nb=sh[i+1];
 if(s.half==='a'&&nb&&nb.half==='b'){h=h.replace(/<button class="b" data-a="split2"[^>]*>[^<]*<\/button>/,'').replace(/<div class="m" style="color:#c4b5fd;margin-top:6px">🎞️[^<]*<\/div>/,`<div class="m" style="color:#c4b5fd;margin-top:6px">✂️ ده النص الأول: بيخلص على صورة المنتصف.</div><button class="b" data-a="fGo" data-i="${i+1}" style="width:100%;margin-top:6px">⬅️ روح للقطة ${SLBL(i+1)}</button>`)}
 if(s.half==='b'&&pa&&pa.half==='a'){h=h.replace(/<button class="b" data-a="split2"[^>]*>[^<]*<\/button>/,'');
  const mid=!s.img&&s.imgMode!=='new'&&pa.endImg;h=h.replace(/<div class="m" style="color:#c4b5fd;margin-top:6px">🎞️/,`${mid?`<div class="m" style="margin-top:6px">🖼️ صورة البداية = صورة المنتصف من لقطة ${SLBL(i-1)}:</div><img src="${pa.endImg}" alt="" style="max-width:100%;border-radius:8px">`:`<div class="m" style="color:#fcd34d;margin-top:6px">🖼️ لسه مفيش صورة منتصف في لقطة ${SLBL(i-1)}. ارفعها هناك وهتبقى بداية النص ده.</div>`}<button class="b" data-a="fGo" data-i="${i-1}" style="width:100%;margin-top:6px">➡️ ارجع للقطة ${SLBL(i-1)}</button>$&`)}
 return h}}
{const _fh=focusHTML;focusHTML=function(i){const n=p().shots.length;return _fh(i).replace(new RegExp('لقطة '+(i+1)+' من '+n,'g'),'لقطة '+SLBL(i)).replace(/>▶ (\d+)</,(m,k)=>'>▶ '+SLBL(+k-1)+'<').replace(/>(\d+) ◀</,(m,k)=>'>'+SLBL(+k-1)+' ◀<')}}
{const _gh=gridHTML;gridHTML=function(){return _gh().replace(/(data-gi="(\d+)"[\s\S]*?font-size:12px">)(\d+)/g,(m,a,gi)=>a+SLBL(+gi))}}

/* حذف لقطة بصندوق تأكيد جوه الصفحة (مش نافذة المتصفح اللي ممكن تتحجب على الموبايل فيبان إن «أوك» ما عملتش حاجة) */
document.addEventListener('click',e=>{const b=e.target.closest('[data-a="del"]');if(!b)return;e.stopImmediatePropagation();e.preventDefault();
 const i=+b.dataset.i,P=p(),s=P.shots[i];if(!s)return;const old=document.getElementById('delBox');old&&old.remove();
 const o=document.createElement('div');o.id='delBox';o.style.cssText='position:fixed;inset:0;background:#000a;z-index:99999;display:flex;align-items:center;justify-content:center;padding:18px';
 const t=String(s.desc||s.start||'').replace(/\s+/g,' ').slice(0,60);
 o.innerHTML='<div style="background:#1b1b22;color:#fff;border-radius:14px;padding:16px;max-width:360px;width:100%;direction:rtl;text-align:right;font-size:15px;line-height:1.7"><b>تمسح لقطة '+SLBL(i)+'؟</b><div style="opacity:.7;font-size:13px;margin:6px 0 12px">'+esc(t)+'</div><div style="display:flex;gap:8px"><button data-dok style="flex:1;padding:12px;border:0;border-radius:10px;background:#e5484d;color:#fff;font-size:15px">🗑️ امسح</button><button data-dno style="flex:1;padding:12px;border:0;border-radius:10px;background:#444;color:#fff;font-size:15px">إلغاء</button></div></div>';
 document.body.appendChild(o);
 o.onclick=ev=>{const k=ev.target;if(k.closest('[data-dok]')){const P2=p(),lb=SLBL(i);o.remove();st.snap('قبل حذف لقطة',true);if(typeof ED!=='undefined')ED.clear();P2.shots.splice(i,1);if(P2.focus!=null)P2.focus=P2.shots.length?Math.min(i,P2.shots.length-1):null;st.save();render();toast('🗑️ اتمسحت لقطة '+lb+' — فاضل '+P2.shots.length+' لقطة (فيه نسخة في سجل النسخ 🕘)',4500)}else if(k===o||k.closest('[data-dno]'))o.remove()}
},true);

render();
})();
