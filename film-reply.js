/* استلام رد الذكاء: من قائمة «مشاركة» أو بزرار «الصق ونفّذ»، وتقليل الأزرار.
   بيشتغل فوق film.html بعد film-sync.js: بيستخدم p و st و render و pair و s2 و applyTeam و applyParse و HDR و toast و esc. */
(()=>{
const NAMES={ideas:'الأفكار',write:'السيناريو',team:'رد الفريق',teamBoard:'رد الفريق',shots:'اللقطات',epSum:'ملخص الحلقة'};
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
const _send=CORE.send;CORE.send=function(txt){if(want){p().pend={fn:want.fn,k:want.k,tail:String(txt).trim().slice(-120)};want=null;st.save();bar()}return _send(txt)};

/* الزرار العائم */
function bar(){const P=p();let d=document.getElementById('rpBar');
 if(!P.pend){if(d)d.remove();return}
 if(!d){d=document.createElement('div');d.id='rpBar';d.style.cssText='position:fixed;right:10px;bottom:14px;z-index:49;display:flex;gap:4px;box-shadow:0 2px 10px #0008;border-radius:22px';document.body.appendChild(d)}
 d.innerHTML=`<button class="b g" data-rp="paste" style="margin:0;border-radius:22px;padding:10px 16px">📥 الصق ونفّذ: ${NAMES[P.pend.fn]}</button><button class="b" data-rp="x" style="margin:0;border-radius:22px" title="إخفاء">✕</button>`}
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
 if(fn==='team'){P.step=0;P.teamR=t;P.pend=null;st.save();render();applyTeam('teamR');return}
 if(fn==='teamBoard'){P.step=2;P.teamB=t;P.pend=null;st.save();render();const b=document.querySelector('[data-a="teamBApply"]');if(b)b.click();return}
 const f={ideas:'idea',write:'script',epSum:'epSum'}[fn];
 if((P[f]||'').trim()&&!confirm('الخانة فيها كلام. أبدّله بالرد؟ (القديم بيتحفظ في السجل 🕘)'))return;
 st.snap('قبل لصق رد الذكاء',true);P.step=0;P[f]=t;done();toast('✓ الرد اتحط في خانة '+NAMES[fn],3500);
 setTimeout(()=>{const x=document.querySelector('[data-f="'+f+'"]');x&&x.scrollIntoView({block:'center'})},60)}

function deliver(t){t=String(t||'').trim();if(!t){toast('مفيش نص');return}
 const P=p(),w=P.pend;
 if(/^[^\n]{0,80}https?:\/\/\S+$/.test(t)){alert('اللي وصل لينك مش نص الرد.\nفي تطبيق الذكاء اضغط «نسخ» تحت الرد، وارجع هنا اضغط «📥 الصق ونفّذ».');return}
 if(w&&w.tail&&t.includes(w.tail)){alert('ده الأمر نفسه مش الرد.\nانسخ رد الذكاء الأول وبعدين اضغط الزرار.');return}
 if(w){put(w.fn,w.k,t);return}
 if(new RegExp(HDR.source,'im').test(t)){put('shots',0,t);return}
 const o=sheet('<h3>الرد ده أحطه فين؟</h3>'+['write','ideas','team'].map(f=>`<button class="b bl" data-to="${f}" style="width:100%">${NAMES[f]}</button>`).join(''));
 o.querySelectorAll('[data-to]').forEach(b=>b.onclick=()=>{o.remove();put(b.dataset.to,0,t)})}

document.addEventListener('click',async e=>{const b=e.target.closest('[data-rp]');if(!b)return;
 if(b.dataset.rp==='x'){p().pend=null;st.save();bar();return}
 let t='';try{t=await navigator.clipboard.readText()}catch(x){}
 if(t.trim())deliver(t);else manual()});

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
