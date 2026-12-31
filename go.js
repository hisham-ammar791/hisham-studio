/* الوصول من «خطوة بخطوة» (trail.html): ?go=film.0.1 يفتح المكان ويعلّم على الزرار */
(function(){
var q=new URLSearchParams(location.search),k=q.get('go');if(!k||!/^[a-z]+\.\d+\.\d+$/.test(k))return;var n=+(q.get('n')||0)||0;
q.delete('go');q.delete('n');var rest=q.toString();history.replaceState(null,'',location.pathname+(rest?'?'+rest:''));
function find(s){if(!s)return null;if(s==='@')return document.querySelector('#focusWrap')||document.getElementById('shot'+n);s=s.replace(/#(?="\]|!"\])/g,n);var ok=function(e){return e.tagName!=='INPUT'||e.type!=='file'||true};
 if(s.indexOf('label:')===0){var r=new RegExp(s.slice(6)),box=document.querySelector('#focusWrap')||document.getElementById('shot'+n)||document;return [].find.call(box.querySelectorAll('label,button'),function(e){return r.test(e.textContent)&&!/أمر/.test(e.textContent)})}
 var L=s.split(',');for(var i=0;i<L.length;i++){var e=[].find.call(document.querySelectorAll(L[i]),ok);if(e)return e.tagName==='INPUT'&&(e.type==='file'||e.hidden)&&e.closest('label')||e}return null}
function show(o){var t=0;(function f(){var e=find(o.q);if(!e){if(++t<14)return setTimeout(f,250);window.GOT=0;if(o.m)CORE.toast(o.m,5000);return}
 for(var d=e.parentElement;d;d=d.parentElement)if(d.tagName==='DETAILS')d.open=true;if(e.tagName==='DETAILS')e.open=true;
 setTimeout(function(){e=find(o.q)||e;e.scrollIntoView({block:e.offsetHeight>innerHeight*.6?'start':'center'});var st=document.createElement('style');st.textContent='@keyframes goP{50%{outline-color:#ffd86600}}.goP{outline:4px solid #ffd866!important;outline-offset:4px;border-radius:12px;animation:goP .8s 5}@media(prefers-reduced-motion:reduce){.goP{animation:none}}';document.head.appendChild(st);e.classList.add('goP');window.GOT=1;setTimeout(function(){e.classList.remove('goP')},5000)},120)})()}
function run(o){var S=window.CORE&&CORE._page;
 if(S&&(o.s!=null||o.sh)){var P=S.st.get(),sv=function(){S.st.save();S.render()};
  if(o.sh){P.step=2;P.sendMode=false;if(!(P.shots||[])[n]){sv();CORE.toast('لسه مفيش لقطات. اعمل خطوة التقسيم الأول، والصق الرد هنا',4500);return show({q:'[data-rp="paste"],[data-f="paste"]'})}
   if(typeof goFocus==='function')goFocus(n);else{P.grid=false;sv()}
   if(o.cw)return setTimeout(function(){CORE.crewOpen(n,'rev');show(o)},400);return setTimeout(function(){show(o)},300)}
  P.step=o.s;if('sendMode' in P)P.sendMode=false;if(location.pathname.indexOf('film')>0){P.focus=null;P.view='board'}sv()}
 if(o.c){var b=document.querySelector(o.c);b&&b.click()}
 show(o)}
function go(){var s=document.createElement('script');s.src='trail-data.js';s.onload=function(){var a=k.split('.'),t=TRAILS.find(function(x){return x.k===a[0]}),r=t&&t.r[a[1]],c=r&&r[2][a[2]];if(!c)return;var o=c[1],f=function(){setTimeout(function(){run(o)},o.p==='place'?900:450)};if(o.p==='place'&&/[?&]tab=places$/.test('?'+rest))o={q:'[data-ca="add:places"]'};var w=function(){window.CORE&&CORE.libReady?CORE.libReady().then(f,f):f()};/* العمل المطلوب ما اتفتحش؟ ما نعلّمش على زرار في عمل غيره */window.CORE&&CORE._resuming?CORE._resuming.then(function(ok){if(ok!==false)w()}):w()};document.head.appendChild(s)}
if(document.readyState==='complete')go();else addEventListener('load',go);
})();
