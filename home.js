/* home.js — الرئيسية: أربع وجهات، ومعالج «عمل جديد»، وآخر عمل. الأدوات القديمة كلها في #tools */
(function(){
const C=CORE,E=C.esc,$=i=>document.getElementById(i),V=[...document.querySelectorAll('[data-v]')];
/* ---------- الشاشات ---------- */
function view(){const h=location.hash.slice(1),q=new URLSearchParams(location.search).get('v'),el=h&&document.getElementById(h),k=V.some(x=>x.dataset.v===h)?h:el&&el.closest('[data-v]')?el.closest('[data-v]').dataset.v:!h&&V.some(x=>x.dataset.v===q)?q:'home';
 V.forEach(x=>{x.hidden=x.dataset.v!==k});if(el&&!V.some(x=>x.dataset.v===h)){for(let d=el;d;d=d.parentElement)if(d.tagName==='DETAILS')d.open=true;el.scrollIntoView()}else scrollTo(0,0);if(k==='home')last();if(k==='new')draw()}
addEventListener('hashchange',view);
/* ---------- آخر عمل ---------- */
async function last(){let L=[];try{L=await HS2.Works.list()}catch(e){C.log('home',e);$('last').innerHTML='<p class="hint">⚠️ معرفتش أقرا أعمالك من الجهاز. افتح «أعمالي» وجرّب تاني.</p>';return}
 const w=L.find(x=>x.src==='open'||x.src==='saved');$('last').innerHTML=w?HS2.Works.card(w,L):'';$('wkSub').textContent=L.length?L.length+(L.length>10?' عمل على الجهاز':L.length===1?' — عمل واحد على الجهاز':' أعمال على الجهاز')+'، وأعمال Drive':'لسه مفيش أعمال على الجهاز ده';
 let t=0;try{t=+localStorage.getItem('hs_lastbk')||0}catch(e){}const d=t?Math.floor((Date.now()-t)/864e5):-1;$('tlSub').textContent=d<0?'⚠️ لسه ما عملتش نسخة احتياطية':d>=3?'⚠️ آخر نسخة احتياطية من '+d+' يوم':'كل الأدوات، والنسخ الاحتياطية، والدليل'}
/* ---------- عمل جديد: تلات قرارات ---------- */
const T=[
 {k:'film',n:'🎬 فيلم أو مسلسل',ns:'film',sec:60,sub:[['short','فيلم قصير',{form:'short'}],['episode','حلقة مسلسل',{form:'episode'}],['sketch','سكتش كوميدي',{form:'sketch'}],['film','فيلم طويل',{form:'film'}]],idea:'idea',text:'script',tn:'السيناريو'},
 {k:'ad',n:'📣 إعلان',ns:'ad',sec:30,sub:[['video','فيديو',{kind:'video'}],['audio','صوتي',{kind:'audio'}],['post','بوست',{kind:'post'}],['poster','بوستر',{kind:'poster'}]],idea:'idea',text:'script',tn:'نص الإعلان'},
 {k:'song',n:'🎼 أغنية أو كليب',ns:'song',sec:180,sub:[['story','كليب',{clip:'story'}],['lyric','كلمات متحركة',{clip:'lyric'}]],idea:'idea',text:'lyrics',tn:'الكلمات'},
 {k:'doc',n:'🎙️ وثائقي أو شرح',ns:'doc',sec:180,sub:[['doc','وثائقي',{form:'doc'}],['explainer','شرح',{form:'explainer'}],['podcast','بودكاست',{form:'podcast'}]],idea:'topic',text:'script',tn:'النص',step:1},
 {k:'content',n:'⚡ محتوى سريع',ns:'content',from:['idea'],idea:'idea'},
 {k:'montage',n:'🎞️ مونتاج مادة جاهزة',ns:'montage',sec:30,from:['media']}];
const FR={idea:'💡 عندي فكرة، أو عايز اقتراحات',text:'📝 عندي سيناريو أو نص جاهز',media:'🎞️ عندي صور أو فيديو أو صوت'};
const PK='hs_newpref',pref=(()=>{try{return JSON.parse(localStorage.getItem(PK)||'{}')||{}}catch(e){return{}}})();
let S={t:'film',s:'short',f:'idea'},touched={};const cur=()=>T.find(x=>x.k===S.t),froms=t=>t.from||['idea','text','media'];
const chips=(id,L,v)=>{$(id).innerHTML=L.map(([k,n])=>`<button type="button" role="radio" aria-checked="${k===v}" data-k="${k}">${n}</button>`).join('')};
function draw(){const t=cur(),fr=froms(t);if(!fr.includes(S.f))S.f=fr[0];if(t.sub&&!t.sub.some(x=>x[0]===S.s))S.s=t.sub[0][0];
 chips('nType',T.map(x=>[x.k,x.n]),S.t);chips('nSub',t.sub||[],S.s);$('nSub').hidden=!t.sub;chips('nFrom',fr.map(k=>[k,FR[k]]),S.f);
 const still=t.k==='ad'&&(S.s==='post'||S.s==='poster');$('nTxtBox').hidden=S.f==='media';$('nTxtL').textContent=S.f==='text'?'الصق '+t.tn+' هنا (أو سيبه فاضي والصقه جوه)':'الفكرة (سيبها فاضية لو عايز اقتراحات)';
 $('nHint').textContent=S.f==='text'?'النص بيدخل زي ما هو، وبيفضل منه نسخة أصلية ما بتتغيّرش.':S.f==='media'?(t.k==='montage'?'هنفتح المونتاج على خطوة رفع الملفات.':'هنفتح ملفات العمل على طول عشان ترفع اللي عندك.'):t.k==='film'||t.k==='doc'||t.k==='ad'?'جوه العمل هتلاقي زرار اقتراح أفكار.':'';
 $('nSpec').hidden=t.k==='content';$('nSecBox').hidden=!t.sec||still;$('nGoalBox').hidden=!['film','ad'].includes(t.k);
 const p=pref[S.t]||{};if(!touched.a)$('nAsp').value=p.aspect||(still?'4:5':'9:16');if(!touched.s)$('nSec').value=p.sec||t.sec||''}
for(const [id,k] of [['nType','t'],['nSub','s'],['nFrom','f']])$(id).onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;S[k]=b.dataset.k;if(k==='t')touched={};draw();const n=$(id).querySelector('[data-k="'+S[k]+'"]');n&&n.focus({preventScroll:true})};
$('nAsp').onchange=()=>{touched.a=1};$('nSec').oninput=()=>{touched.s=1};
$('nf').onsubmit=e=>{e.preventDefault();const t=cur(),name=$('nName').value.trim(),err=m=>{$('nErr').textContent=m;return false};err('');
 if(!name){$('nName').focus();return err('اكتب اسم العمل الأول. تقدر تغيّره بعدين.')}
 const sec=Math.round(+$('nSec').value);if(!$('nSpec').hidden&&!$('nSecBox').hidden&&!(sec>0)){$('nSec').focus();return err('اكتب المدة بالثواني، مثال: 30')}
 const x=$('nTxt').value.trim(),set=Object.assign({wname:name,wid:C.uid('w'),step:0,start:S.f},((t.sub||[]).find(q=>q[0]===S.s)||[])[2]||{});
 if(!$('nSpec').hidden){set.aspect=$('nAsp').value;if(!$('nSecBox').hidden)set.sec=sec;pref[S.t]={aspect:set.aspect,sec:set.sec};try{localStorage.setItem(PK,JSON.stringify(pref))}catch(q){}}
 const goal=$('nGoal').value.trim();if(goal&&!$('nGoalBox').hidden)set.goal=goal;if(t.k==='song'&&S.f==='text')set.title=name;
 const H={ns:t.ns,at:Date.now(),neu:1,set};
 if(S.f==='idea'){if(x)set[t.idea]=x;H.focus='[data-f="'+t.idea+'"]';H.say=x?'فكرتك اتكتبت، كمّل من هنا.':'اكتب الفكرة هنا.'}
 if(S.f==='text'){if(x){set[t.text]=x;set.src0=x}if(t.step)set.step=t.step;H.focus='[data-f="'+t.text+'"]';H.say=x?'راجع '+t.tn+'، وبعدها كمّل.':'الصق '+t.tn+' هنا.'}
 if(S.f==='media'&&t.k!=='montage')H.files=1;
 if(t.k==='content'&&x)H.say='فكرتك في خانة «الفكرة».';
 try{localStorage.setItem('hs_handoff',JSON.stringify(H))}catch(q){return err('⚠️ مساحة الجهاز مليانة، فما بدأناش. اعمل نسخة على Drive وفضّي مساحة، وجرّب تاني.')}
 $('nGo').disabled=true;location.href=t.ns+'.html'};
addEventListener('pageshow',()=>{$('nGo').disabled=false;view()});view();
})();
