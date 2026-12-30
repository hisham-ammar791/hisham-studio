/* استلام رد الذكاء: من قائمة «مشاركة» أو بزرار «الصق ونفّذ»، وتقليل الأزرار.
   بيشتغل فوق film.html بعد film-sync.js: بيستخدم p و st و render و pair و s2 و applyTeam و applyParse و HDR و toast و esc. */
(()=>{
const NAMES={ideas:'الأفكار',write:'السيناريو',team:'رد الفريق',teamBoard:'رد الفريق',shots:'اللقطات',epSum:'ملخص الحلقة',fix:'توحيد الخانات'};
let want=null;

/* زرار واحد للأمر: بينسخه ويفتح قائمة المشاركة */
pair=(a,label)=>`<div class="pair"><button class="b bl" data-a="${a}!">📤 ${label}</button></div>`;

/* خانات اللصق اليدوي تستخبى تحت ⋯ */
const hide=(h,open)=>`<details style="margin-top:6px"${open?' open':''}><summary style="cursor:pointer;color:#c4b5fd">⋯ لصق يدوي</summary>${h}</details>`;
const _teamBox=CORE.teamBox;CORE.teamBox=P=>hide(_teamBox(P),(P.teamR||'').trim());
const _s2=s2;s2=function(){const P=p(),h=_s2();if(P.shots.length)return h;
 return h.replace(/<h3>📥 رد الذكاء الاصطناعي<\/h3>([\s\S]*?)<\/div><div class="c m">/,(m,box)=>`<h3>📥 رد الذكاء الاصطناعي</h3><button class="b g" data-rp="paste" style="width:100%">📥 الصق ونفّذ</button>${hide(box,(P.paste||'').trim())}</div><div class="c m">`)};

/* نفتكر آخر أمر اتبعت عشان الرد يروح مكانه */
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');want=null;if(!b||!b.dataset.a.endsWith('!'))return;
 const [fn,arg]=b.dataset.a.slice(0,-1).split(':');if(NAMES[fn])want={fn,k:+arg||0}},true);
/* الطلب المعلق بيتسجل بس لما الإرسال يتأكد (مش لو قفلت النافذة) */
/* بصمة اللقطات: لو اتغيرت (أو العمل نفسه اتبدّل) الرد ما يتسجلش عليها */
const sig=P=>JSON.stringify((P.shots||[]).map(s=>[s.dur,s.lyric,s.desc,s.cam,s.move,s.light,s.start,s.act,s.sec2,s.end]));
let H=0;const hash=t=>{H=0;for(const ch of t)H=(H*31+ch.charCodeAt(0))|0;return H};
CORE.sendMark=txt=>{const w=want;want=null;if(!w)return ()=>{};const P0=p(),v=hash(sig(P0));let done=0;
 return name=>{if(done)return;if(p()!==P0||hash(sig(p()))!==v){toast('⚠️ العمل أو اللقطات اتغيرت بعد تجهيز الأمر. اتقفل من غير تسجيل، جهّز الأمر تاني',6000);return}
  done=1;P0.pend={fn:w.fn,k:w.k,v,w:name||'',tail:String(txt).trim().slice(-120)};st.save();bar()}};

/* الزرار العائم */
function bar(){const P=p();let d=document.getElementById('rpBar');
 if(!P.pend){if(d)d.remove();return}
 if(!d){d=document.createElement('div');d.id='rpBar';d.style.cssText='position:fixed;right:10px;bottom:14px;z-index:49;display:flex;gap:4px;box-shadow:0 2px 10px #0008;border-radius:22px';document.body.appendChild(d)}
 d.innerHTML=`<button class="b g" data-rp="paste" style="margin:0;border-radius:22px;padding:10px 16px">📥 الصق ونفّذ: ${NAMES[P.pend.fn]}${P.pend.w?' («'+esc(P.pend.w)+'»)':''}</button><button class="b" data-rp="x" style="margin:0;border-radius:22px" title="إخفاء">✕</button>`}
const _render=render;render=function(){_render();bar()};

function sheet(html){const o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:99;background:#000c;display:flex;align-items:flex-end';
 o.innerHTML=`<div class="c" style="width:100%;margin:0">${html}<button class="b" data-x style="width:100%">إلغاء</button></div>`;
 o.addEventListener('click',e=>{if(e.target===o||e.target.closest('[data-x]'))o.remove()});document.body.appendChild(o);return o}

function manual(){const o=sheet('<h3>الصق الرد هنا</h3><textarea rows="8"></textarea><button class="b g" data-go style="width:100%">✅ نفّذ</button>');
 o.querySelector('[data-go]').onclick=()=>{const v=o.querySelector('textarea').value;o.remove();deliver(v)}}

function put(fn,k,t){const P=p(),done=()=>{P.pend=null;st.save();render();window.scrollTo(0,0)};
 P.sendMode=false;
 if(fn==='shots'){const add=k>0&&P.shots.length>0;
  if(!add&&P.shots.length&&!confirm('هتتبدّل الـ'+P.shots.length+' لقطة باللي في الرد. القديم بيتحفظ في السجل 🕘. كمّل؟'))return;
  P.step=2;P.paste=t;st.save();render();applyParse(add);if(!P.paste){P.pend=null;st.save();bar()}return}
 if(fn==='fix'){applyFix(t);return}
 if(fn==='team'){P.step=0;P.teamR=t;P.pend=null;st.save();render();applyTeam('teamR');return}
 if(fn==='teamBoard'){P.step=3;P.teamB=t;P.pend=null;st.save();render();const b=document.querySelector('[data-a="teamBApply"]');if(b)b.click();return}
 const f={ideas:'idea',write:'script',epSum:'epSum'}[fn];
 if((P[f]||'').trim()&&!confirm('الخانة فيها كلام. أبدّله بالرد؟ (القديم بيتحفظ في السجل 🕘)'))return;
 st.snap('قبل لصق رد الذكاء',true);P.step=0;P[f]=t;done();toast('✓ الرد اتحط في خانة '+NAMES[fn],3500);
 setTimeout(()=>{const x=document.querySelector('[data-f="'+f+'"]');x&&x.scrollIntoView({block:'center'})},60)}

/* تنظيف تنسيق الماركداون اللي بيبوّظ القراءة (أسوار الكود، النجوم، العناوين #) */
function clean(t){return String(t||'').replace(/```[a-zA-Z]*\n?/g,'').replace(/\*\*|__/g,'').replace(/^[ \t]*#{1,6}[ \t]+/gm,'').replace(/\r/g,'').trim()}

/* معاينة قبل أي تطبيق: بتقول الرد رايح فين وفيه إيه، ومفيش حاجة بتتغيّر إلا بعد «اعتمد» */
function review(fn,k,t){
 const P=p(),warn=[],info=[];
 const hs=[...t.matchAll(new RegExp(HDR.source,'gim'))].map(m=>(m[0].replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).match(/\d+/)||[0])[0]);
 let block=false;
 info.push('المكان: <b>'+esc(NAMES[fn]||fn)+'</b>');
 info.push('الطول: '+t.length+' حرف');
 if(fn==='shots'||fn==='fix'){
  if(!hs.length){warn.push('مفيش لقطات بأرقامها («لقطة 1 | ...») في الرد، فمفيش حاجة تتطبّق.');block=true}
  else info.push('اللقطات في الرد: '+hs.length+(fn==='fix'?' (رقم '+hs.join('، ')+')':''));
  if(fn==='fix'){const bad=hs.filter(n=>+n<1||+n>P.shots.length);if(bad.length)warn.push('أرقام برا مدى لقطاتك ('+P.shots.length+') وهتتتجاهل: '+bad.join('، '))}
  if(fn==='shots'&&P.shots.length)info.push('هتتبدّل الـ'+P.shots.length+' لقطة الحالية، والقديم بيتحفظ في السجل 🕘');
 }else if(fn==='ideas'||fn==='write'||fn==='epSum'){
  const f={ideas:'idea',write:'script',epSum:'epSum'}[fn];
  if((P[f]||'').trim())info.push('الخانة فيها كلام وهيتبدّل، والقديم بيتحفظ في السجل 🕘');
 }
 if(fn==='fix'&&P.pend&&P.pend.fn==='fix'&&P.pend.v!==undefined&&P.pend.v!==hash(sig(P)))warn.push('اللقطات اتغيرت بعد ما بعت الأمر. راجع الرد قبل ما تعتمده.');
 if(t.length<30){warn.push('الرد قصير جدًا، يمكن اتقطع.');}
 if(/^\s*\|?\s*:?-{3,}/m.test(t)||/^\|.+\|\s*$/m.test(t))warn.push('فيه جدول (خطوط |)، ويمكن يبوّظ القراءة. اطلب من الذكاء رد بدون جداول.');
 if(/(لا أستطيع|لا يمكنني|آسف|I can[’']?t|I'm sorry|cannot assist)/i.test(t.slice(0,200)))warn.push('بداية الرد شكلها اعتذار أو رفض مش محتوى.');
 const o=sheet('<h3>معاينة قبل التطبيق</h3><div style="font-size:13px;line-height:1.7">'+info.map(x=>'<div>'+x+'</div>').join('')+'</div>'
  +(warn.length?'<div style="margin:8px 0;padding:8px;border:1px solid #f59e0b;border-radius:8px;color:#fcd34d;font-size:13px">'+warn.map(x=>'<div>⚠️ '+esc(x)+'</div>').join('')+'</div>':'')
  +'<div style="margin:8px 0;padding:8px;background:#0006;border-radius:8px;font-size:12px;max-height:160px;overflow:auto;white-space:pre-wrap;direction:rtl">'+esc(t.slice(0,400))+(t.length>400?'…':'')+'</div>'
  +(block?'':'<button class="b g" data-ok style="width:100%">✅ اعتمد ونفّذ</button>'));
 const ok=o.querySelector('[data-ok]');if(ok)ok.onclick=()=>{o.remove();put(fn,k,t)};
}

function deliver(t){t=clean(t);if(!t){toast('مفيش نص');return}
 const P=p(),w=P.pend;
 if(/^[^\n]{0,80}https?:\/\/\S+$/.test(t)){alert('اللي وصل لينك مش نص الرد.\nفي تطبيق الذكاء اضغط «نسخ» تحت الرد، وارجع هنا اضغط «📥 الصق ونفّذ».');return}
 if(w&&w.tail&&t.includes(w.tail)){alert('ده الأمر نفسه مش الرد.\nانسخ رد الذكاء الأول وبعدين اضغط الزرار.');return}
 if(w){review(w.fn,w.k,t);return}
 if(new RegExp(HDR.source,'im').test(t)){review('shots',0,t);return}
 const o=sheet('<h3>الرد ده أحطه فين؟</h3>'+['write','ideas','team'].map(f=>`<button class="b bl" data-to="${f}" style="width:100%">${NAMES[f]}</button>`).join(''));
 o.querySelectorAll('[data-to]').forEach(b=>b.onclick=()=>{o.remove();review(b.dataset.to,0,t)})}

document.addEventListener('click',async e=>{const b=e.target.closest('[data-rp]');if(!b)return;
 if(b.dataset.rp==='x'){p().pend=null;st.save();bar();return}
 let t='';try{t=await navigator.clipboard.readText()}catch(x){}
 if(t.trim())deliver(t);else manual()});

/* زرار المزامنة مع الصورة اتشال (مش شغال) */
{const _sc=shotCard;shotCard=function(s,i){return _sc(s,i).replace(/<button class="b bl" data-a="syncSend"[^>]*>[^<]*<\/button>/,'')}}

/* أي تعديل في خانة: باقي الخانات (في اللقطة واللقطات التانية) تتظبط عليه */
const FL=[['dur','المدة'],['lyric','الحوار'],['desc','المشهد'],['cam','الكاميرا'],['move','الحركة'],['light','الإضاءة'],['start','البداية'],['act','الفعل'],['sec2','ثانوي'],['end','النهاية'],['env','البيئة'],['sfx','الصوت'],['look','تغيير الشكل'],['bgChg','تعديل الخلفية'],['fn','الوظيفة الدرامية'],['props','الأغراض المرجعية'],['restr','القيود']];
const SNAP={};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a="edOn"],[data-a="edOff"]');if(!b)return;const i=+b.dataset.i,s=p().shots[i];if(!s)return;
 if(b.dataset.a==='edOn'){SNAP[i]=JSON.parse(JSON.stringify(s));return}
 const o=SNAP[i];delete SNAP[i];if(!o)return;
 const ch=FL.filter(([k])=>String(o[k]??'').trim()!==String(s[k]??'').trim());if(!ch.length)return;
 const P=p(),all=P.shots.map((x,j)=>shotFull(x,j)).join('\n\n');
 const txt=`أنت مشرف راكور وسيناريست في فيلم عالمي. المخرج عدّل خانات في لقطة ${i+1}، والتعديل ده قرار نهائي ممنوع يرجع:
${ch.map(([k,l])=>'- '+l+': كانت «'+String(o[k]??'').trim()+'» وبقت «'+String(s[k]??'').trim()+'»').join('\n')}

المطلوب بالترتيب:
1) افهم التعديل ونتايجه الدرامية: مين بيعمل إيه لمين، ومين بيتأثر، وإيه اللي اتقلب (الفاعل والمفعول، رد الفعل، الإحساس، الحوار، سبب الصراع، اللي بيحصل بعده).
2) ظبّط كل خانات لقطة ${i+1} على التعديل.
3) راجع كل لقطة تانية وكل مشهد في السيناريو الأصلي: أي حاجة بتتعارض مع التعديل أو بتترتب عليه (رد فعل، حوار، إحساس، بداية بتكمّل من نهاية، مين في الكادر، حدث لاحق) عدّلها بأقل تغيير يخلّي القصة متماسكة ومنطقية.
4) ممنوع تغيّر أي حاجة مالهاش علاقة بالتعديل، وممنوع ترجّع التعديل.

ارجع بالشكل ده بس، من غير أي كلام تاني:
أولًا: اللقطات اللي اتغيّرت بس (لقطة ${i+1} دايمًا معاهم)، بنفس أرقامها، كل واحدة كاملة بالصيغة دي:
لقطة رقمها | المدة | الحوار أو بدون
المشهد: ...
الكاميرا: ...
الحركة: ...
الإضاءة: ...
حركة الكاميرا: ...
العدسة: ...
الإحساس: ...
البداية: ...
الفعل: ...
ثانوي: ...
النهاية: ...
البيئة: ...
الصوت: ...
تغيير الشكل: ...

ثانيًا: لو السيناريو اتأثر، اكتب السيناريو كله بعد التعديل بين ===السيناريو=== و===نهاية===. لو ما اتأثرش ما تكتبش الجزء ده.

${PR.ctx()}${(P.script||'').trim()?'السيناريو الأصلي:\n"""\n'+P.script.trim()+'\n"""\n\n':''}
كل اللقطات (بعد التعديل):
${all}`;
 want={fn:'fix',k:i};CORE.toGPT(txt);setTimeout(()=>toast('ابعته لـ ChatGPT، وانسخ الرد، وارجع اضغط «📥 الصق ونفّذ»',6000),900)},true);

function applyFix(t){const P=p(),sc=(t.match(/===\s*السيناريو\s*===([\s\S]*?)===\s*نهاية\s*===/)||[])[1];if(sc)t=t.replace(/===\s*السيناريو\s*===[\s\S]*?===\s*نهاية\s*===/,'');const re=new RegExp(HDR.source,'gim'),idx=[];let m;while((m=re.exec(t)))idx.push([m.index,m[0]]);
 const L=idx.map(([a,h],k)=>{const n=+((h.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).match(/\d+/)||[0])[0]);return [n,parseShots(t.slice(a,(idx[k+1]||[t.length])[0]))[0]]}).filter(([n,x])=>x&&n>=1&&n<=P.shots.length);
 if(!L.length&&!(sc||'').trim()){alert('ما لقيتش لقطات بأرقامها في الرد («لقطة 5 | ...»)');return}
 st.snap('قبل توحيد الخانات',true);if((sc||'').trim().length>10)P.script=sc.trim();
 L.forEach(([n,x])=>{const o=P.shots[n-1];['img','frame','done','fm','endImg','endDesc','test','imgMode','lookKeep','refC','refP','bgChg','half','mine','sc'].forEach(q=>{if(o[q]!==undefined)x[q]=o[q]});['fn','props','restr'].forEach(q=>{if(!x[q]&&o[q])x[q]=o[q]});
  if(!x.dmove&&o.dmove)x.dmove=o.dmove;if(!x.dlens&&o.dlens)x.dlens=o.dlens;if(!Object.keys(x.emo||{}).length&&o.emo)x.emo=o.emo;P.shots[n-1]=x});
 P.pend=null;P.step=2;st.save();render();toast('✓ اتظبطت '+L.map(([n])=>'لقطة '+n).concat((sc||'').trim().length>10?['السيناريو']:[]).join('، ')+' (القديم في السجل 🕘)',5000)}

/* رد وصل من قائمة «مشاركة» (بيخزنه sw.js) */
let busy=false;
async function takeShared(){if(busy||!window.caches)return;busy=true;
 try{const c=await caches.open('hs-share'),r=await c.match('shared-reply');if(r){const t=await r.text();await c.delete('shared-reply');
  try{await CORE.restoreBig('hs_film')}catch(x){}
  setTimeout(()=>deliver(t),300)}}catch(x){}
 if(location.search.includes('shared'))history.replaceState(history.state,'','film.html');busy=false}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)takeShared()});
render();takeShared();
})();
