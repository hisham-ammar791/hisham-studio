/* trail.js — خطوة بخطوة: محطات ملونة لكل جزء في الاستوديو (البيانات في trail-data.js، والاستقبال في mapbtn.js) */
(async function(){
const C=CORE,E=C.esc,$=i=>document.getElementById(i),rd=async k=>{try{return JSON.parse(localStorage.getItem(k)||(await C.restoreBig(k))||'{}')||{}}catch(e){return {}}};
let K=location.hash.slice(1);if(!TRAILS.some(t=>t.k===K))try{K=localStorage.getItem('hs_trail')||''}catch(e){}if(!TRAILS.some(t=>t.k===K))K='film';
const A='<svg aria-hidden="true" width="9" height="16" viewBox="0 0 9 16"><path d="M7 2 2 8l5 6" fill="none" stroke="currentColor" stroke-width="3"/></svg>',cnt=n=>n===1?'لقطة واحدة':n===2?'لقطتين':n+(n<11?' لقطات':' لقطة');let seq=0;
async function draw(){
 const me=++seq,t=TRAILS.find(x=>x.k===K),TI=TRAILS.indexOf(t),st={},ix={img:0,vid:0,rev:0};let nm='',wid='',X=null,go='',fl=null,at=-1;try{localStorage.setItem('hs_trail',K)}catch(e){}
 if(t.ns){const P=await rd('hs_'+t.ns),M=await rd('hs_montage');try{await C.libReady()}catch(e){}
  const S=P.shots||[],N=S.length,f=C.flow.eval(t.ns,P),yes=k=>!!f&&(f.g[k]==='ok'||f.g[k]==='na'),ids=(P.cast&&P.cast.places)||[],PL=(C.lib.places||[]).filter(x=>ids.includes(x.id));X=PL.find(x=>x.maket)||PL[0];nm=P.wname||P.series||'';wid=C.hasWork(P)&&P.wid||'';
  let V=new Set();try{if(P.wid&&window.WF)V=new Set((await WF.files(P.wid)).filter(f=>f.cat==='vid'&&!f.gone&&f.sid).map(f=>f.sid))}catch(e){}
  const im=s=>!!s.img||s.imgMode==='last',vd=s=>!!(s.done||s.okVid||s.sid&&V.has(s.sid)),ok=s=>C.flow.ok(P,s),cn=f=>S.filter(f).length,nx=f=>Math.max(0,S.findIndex(s=>!f(s))),tx=v=>!!(v||'').trim(),of=k=>N?k+' من '+N:'',a=cn(im),b=cn(vd),c=cn(ok);
  ix.img=nx(im);ix.vid=nx(vd);ix.rev=Math.max(0,S.findIndex(s=>vd(s)&&!ok(s)));
  const text=tx(P.script)||tx(P.lyrics),cut=!!(P.wid&&M.fromWork===P.wid&&M.edl);
  Object.assign(st,{text:[yes('G1'),text?(yes('G1')?'':'مكتوب، مستني اعتمادك'):(P.idea||P.topic)?'الفكرة مكتوبة':''],brand:[tx(P.bName),P.bName||''],research:[tx(P.research),P.topic?String(P.topic).slice(0,30):''],split:[N>0&&yes('G3'),N?cnt(N)+(yes('G3')?'':'، مستنية اعتمادك'):''],place:[!!(X&&X.maket),X?X.name:'اختياري'],img:[N>0&&a===N,of(a)],vid:[N>0&&b===N,of(b)],rev:[N>0&&c===N,N?c+' معتمدة من '+N:''],cut:[cut,cut?'النسخة الأولى معمولة':''],pub:[!!f&&f.act==='done','']});
  /* مكانك من المحرك: أول شرط ناقص، مش بعد آخر محطة خلصت */
  if(f){fl=f;const z=S[f.shot],k={idea:t.k==='ad'&&!tx(P.bName)?'brand':t.k==='doc'?'research':'text',research:'research',write:'text',okText:'text',media:'text',cast:'text',okCast:'text',split:'split',okPlan:'split',make:'split',test:'vid',testRun:'vid',stale:'rev',shot:!z||!im(z)?'img':vd(z)?'rev':'vid',cut:'cut',final:'cut',done:'pub'}[f.act];at=t.r.findIndex(r=>r[1]===k)}}
 if(me!==seq)return;
 const href=(i,j,o)=>{let p=o.p,q='go='+t.k+'.'+i+'.'+j;if(p==='place'){p='library.html?tab=places'+(X?'&kit='+encodeURIComponent(X.id):'')}else{const m=p.split('?');p=m[0]+'.html'+(m[1]?'?'+m[1]:'')}if(o.sh)q+='&n='+ix[o.sh];if(o.t!=null)q+='&tab='+o.t;/* رابط صفحة العمل نفسه بياخد رقمه */if(wid&&p.split('?')[0]===t.ns+'.html')p+=(p.includes('?')?'&':'?')+'resume='+encodeURIComponent(wid);return !o.q?p:p+(p.includes('?')?'&':'?')+q};
 const cur=t.ns?Math.max(0,at):-1;
 $('tabs').innerHTML=TRAILS.map((x,i)=>`<button data-k="${x.k}" aria-pressed="${x.k===K}" style="--c:${TRAILS.C[i%8]};--i:${i%8>=1&&i%8<=4?'#1d1433':'#fff'}">${x.n}</button>`).join('');
 $('h').textContent=t.h;$('h').style.setProperty('--t',['#ff8fa8','#ffa766','#ffd866','#9be383','#6fe0d8','#8fb8ff','#b9a6ff','#eaa0f7'][TI%8]);$('now').textContent=t.ns?(nm?'«'+nm+'»: ':'')+(fl?C.flow.label(fl)+' • التالي: '+fl.title:'الخطوة الجاية «'+t.r[cur][0]+'»'):t.sub||'';
 $('m').innerHTML=t.r.map((r,i)=>{const s=st[r[1]]||[],c=i%8,ok=!!s[0];return `<section class="r${ok?' ok':''}${i===cur?' cur':''}" style="--c:${TRAILS.C[c]};--i:${c>=1&&c<=4?'#1d1433':'#fff'}"><div class="n">${ok?'✓':t.k==='more'?'•':i+1}</div><div class="b"><div class="h"><b>${r[0]}</b>${s[1]?`<span>${E(s[1])}</span>`:''}${i===cur?'<i>إنت هنا</i>':''}</div><div class="s">${r[2].map((x,j)=>`<a href="${E(href(i,j,x[1]))}">${x[0]}</a>`).join(t.k==='more'?'':A)}</div></div></section>${r[1]==='rev'?`<a class="fix" href="${E(href(i,0,r[2][0][1]))}"><b>طلعت غلط؟</b> خد «الأمر المصحّح» أو «أسهل»، وارجع لمحطة الفيديو</a>`:''}`}).join('')+(t.tip||t.ns?`<div class="tip">${t.tip?t.tip+(t.ns?'<br>':''):''}${t.ns?'مشهد صعب؟ رتّبه بالدمى في <a href="director.html">لوحة الإخراج</a>. ومتنساش «حفظ» بعد كل جلسة.':''}</div>`:'');
 const on=document.querySelector('#tabs [aria-pressed=true]');on&&on.scrollIntoView({block:'nearest',inline:'center'})}
$('tabs').onclick=e=>{const b=e.target.closest('[data-k]');if(b){K=b.dataset.k;history.replaceState(null,'','#'+K);draw();scrollTo(0,0)}};
await draw();addEventListener('pageshow',e=>{if(e.persisted)draw()});addEventListener('hashchange',()=>{const k=location.hash.slice(1);if(TRAILS.some(t=>t.k===k)){K=k;draw()}});window.TRAIL=1;
})().catch(e=>{document.getElementById('now').textContent='⚠️ الخريطة ما اتفتحتش: '+e.message});
