/* film-status.js — 📊 حالة المشروع والخطوة التالية.
   سطر واحد فوق الصفحة، ويتفتح بالضغط. بيقرا بس، ومش بيغيّر أي حاجة في العمل.
   بيشتغل فوق film.html: بيستخدم p و st و render و imgNeed و thumb و goFocus و SLBL و esc. */
(function(){
const app=document.getElementById('app');
const box=document.createElement('div');box.id='stBox';box.style.cssText='padding:0 12px';app.parentNode.insertBefore(box,app);
let open=false,last='';
const lbl=i=>typeof SLBL==='function'?SLBL(i):i+1;
const nums=a=>a.slice(0,6).map(lbl).join('، ')+(a.length>6?'…':'');

/* كل سطر: [العلامة, الاسم, الحالة, نص الزر, المكان] — أول سطر مش تمام هو «الخطوة التالية» */
function rows(){const P=p(),sh=P.shots||[],n=sh.length,R=[];
 const cast=[...(CORE.castChars(P)||[]),...(CORE.castPlaces(P)||[])].filter(x=>x&&x.name),miss=cast.filter(x=>!x.img);
 const script=!!(P.script||'').trim();
 const sug=(P.sug||[]).length,reply=(P.teamB||'').trim();
 if(sug)R.push(['⚠️','تعديلات','فيه '+sug+' اقتراح مستني قرارك','راجع الاقتراحات','sug']);
 else if(reply)R.push(['⚠️','تعديلات','رد الفريق ملصوق ولسه ما اتطبقش','افتح الرد','team']);
 R.push(script?['✅','السيناريو','جاهز']:n?['➖','السيناريو','مش مكتوب هنا (اللقطات موجودة)']:['⚠️','السيناريو','لسه ناقص','اكتب السيناريو','script']);
 R.push(!cast.length?['➖','الشخصيات والأماكن','لسه ما اخترتش من المكتبة','اختار الشخصيات','cast']:
  miss.length?['⚠️','الشخصيات والأماكن','من غير صورة مرجع: '+miss.map(x=>x.name).join('، '),'ارفع الصور','cast']:['✅','الشخصيات والأماكن','كلها ليها صور ('+cast.length+')']);
 if(!n){R.push(['⚠️','اللقطات','لسه ما اتقسمتش',script?'قسّم السيناريو':'',script?'split':'']);return R}
 const noImg=sh.map((s,i)=>i).filter(i=>!sh[i].done&&(window.SHOTNEED?SHOTNEED.miss(i).some(x=>!x.ref&&!x.wait):imgNeed(i).n&&!thumb(sh[i])));
 R.push(noImg.length?['⚠️','صور البداية والنهاية','ناقصة '+noImg.length+': لقطة '+nums(noImg),'روح للقطة '+lbl(noImg[0]),'shot:'+noImg[0]]:['✅','صور البداية والنهاية','مفيش ناقص']);
 const T=sh.reduce((a,s)=>a+(+s.dur||0),0),off=P.sec&&Math.abs(T-P.sec)>Math.max(5,P.sec*.15);
 R.push(off?['⚠️','المدة',T+' ث، والمطلوب '+P.sec+' ث','اضبط المدة','dur']:['✅','المدة',T+' ث']);
 const left=sh.map((s,i)=>i).filter(i=>!sh[i].done);
 R.push(left.length?['🎬','التنفيذ','اتنفذ '+(n-left.length)+' من '+n,'نفّذ لقطة '+lbl(left[0]),'shot:'+left[0]]:['✅','التنفيذ','كل اللقطات اتنفذت']);
 return R}

/* خريطة الإنتاج بتتحرك لوحدها مع الشغل. لو حركتها بإيدك بتفضل مكانها لحد ما المرحلة نفسها تتغيّر */
function mapSync(){const P=p(),sh=P.shots||[],dn=sh.filter(s=>s.done).length;if(!sh.length&&!(P.script||'').trim()&&!(P.idea||'').trim())return;
 const ps=CORE.pubStatus(P),k=ps?9:sh.length&&dn===sh.length?8:dn?5:sh.length?3:(P.script||'').trim()?2:1,v=(P.wname||'')+'|'+k;
 try{if(localStorage.getItem('hs_map_auto')!==v){localStorage.setItem('hs_map_auto',v);localStorage.setItem('hs_map_step',k)}}catch(e){}}
function draw(){mapSync();const R=rows(),next=R.find(r=>r[4]&&r[0]!=='➖')||(p().shots.length?null:R.find(r=>r[4]));
 const head=next?next[0]+' '+next[1]+': '+next[2]:'✅ المشروع كله تمام';
 const btn=(r,cls)=>`<button class="b ${cls}" data-st="${r[4]}" style="margin:0;flex:none;font-size:13px;padding:6px 10px">${esc(r[3])}</button>`;
 const html=`<div class="c" style="padding:8px 10px;margin:4px 0">
 <div style="display:flex;align-items:center;gap:8px"><div data-st="toggle" role="button" aria-expanded="${open}" style="flex:1;min-width:0;cursor:pointer;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${open?'▲ حالة المشروع':'▼ '+esc(head)}</div>${!open&&next?btn(next,'g'):''}</div>
 ${open?R.map(r=>`<div style="display:flex;align-items:center;gap:8px;border-top:1px dashed var(--border);padding:6px 0;margin-top:4px"><div style="flex:1;min-width:0;font-size:13px;line-height:1.6">${r[0]} <b>${r[1]}:</b> ${esc(r[2])}</div>${r[4]?btn(r,r===next?'g':''):''}</div>`).join(''):''}</div>`;
 if(html!==last){box.innerHTML=html;last=html}}

const to=(find,block)=>setTimeout(()=>{const el=find();if(!el)return;const d=el.closest('details');if(d)d.open=true;el.scrollIntoView({block:block||'start'})},150);
const step=k=>{const P=p();P.step=k;P.sendMode=false;P.focus=null;st.save();render()};
box.addEventListener('click',e=>{const b=e.target.closest('[data-st]');if(!b)return;const a=b.dataset.st;
 if(a==='toggle'){open=!open;draw();return}
 open=false;
 if(a==='script'){step(0);to(()=>document.querySelector('[data-f="script"]'),'center')}
 else if(a==='cast'){step(0);to(()=>[...app.querySelectorAll('.c')].find(x=>/الشخصيات والأماكن/.test(x.textContent.slice(0,80))))}
 else if(a==='split')step(1);
 else if(a==='sug'){step(3);to(()=>document.getElementById('sugCard'))}
 else if(a==='team'){step(3);to(()=>document.querySelector('[data-f="teamB"]'),'center')}
 else if(a==='dur'){step(2);to(()=>{const d=[...app.querySelectorAll('details')].find(x=>/المدة والمنصة/.test((x.querySelector('summary')||{}).textContent||''));return d&&d.querySelector('summary')})}
 else if(a.startsWith('shot:')){const P=p();P.step=2;P.sendMode=false;goFocus(+a.slice(5))}
 draw()});

/* يتحدّث لوحده مع أي تغيير في الصفحة */
let t;const later=()=>{clearTimeout(t);t=setTimeout(draw,120)};
new MutationObserver(later).observe(app,{childList:true,subtree:true});
app.addEventListener('change',later);
draw();
})();
