/* mapbtn.js — زرار 🗺️ جنب زرار الرئيسية يفتح خريطة خطوات الصفحة دي (map.html) */
(function(){
var f=(location.pathname.split('/').pop()||'').toLowerCase(),k=f.replace(/\.html$/,'');
if(!k||k==='index'||k==='map'||k==='trail')return;
function add(){if(document.getElementById('mapBtn'))return;
 var a=document.createElement('a');a.id='mapBtn';a.href='map.html#'+k;a.textContent='🗺️';a.title='خريطة الخطوات';a.setAttribute('aria-label','خريطة الخطوات');
 var h=document.querySelector('[data-a="home"],a[href="index.html"]');
 if(h&&h.closest('header,nav,.top,.bar,.hd')){a.className=h.className;a.style.cssText=(h.getAttribute('style')||'')+';margin:0 4px;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;min-width:40px';h.insertAdjacentElement('afterend',a)}
 else{a.style.cssText='position:fixed;right:10px;bottom:14px;z-index:50;background:#111827;border:1px solid #38bdf8;border-radius:50%;width:46px;height:46px;display:flex;align-items:center;justify-content:center;font-size:22px;text-decoration:none;box-shadow:0 2px 10px #0008';document.body.appendChild(a)}}
/* من جوه عمل: الرابط بياخد رقم العمل اللي على الشاشة في التبويب ده، مش «المفتوح في القسم» (ممكن يكون عمل تاني في تبويب تاني) */
function cur(){var g=window.CORE&&CORE._page;return g&&g.ns===k&&CORE.flow&&CORE.flow.T[k]?g:null}
function link(){var g=cur();if(!g)return 'map.html#'+k;var P=g.st.get();if(!P.wid&&CORE.hasWork(P,g.st.def)){P.wid=CORE.uid('w');g.st.save()}return 'map.html?ns='+k+'&w='+encodeURIComponent(P.wid&&(CORE.hasWork(P,g.st.def)||P.wname)?P.wid:'-')+'#'+k}
/* آخر تعديل على الشاشة يتكتب برقم العمل، عشان الخريطة تقراه حتى لو تبويب تاني كتب فوق «المفتوح» */
function keep(){var g=cur();if(!g||!g.st.get().wid||!CORE.hasWork(g.st.get(),g.st.def))return Promise.resolve(true);
 /* تبويب قديم؟ بياخد الأحدث الأول. الخريطة عمرها ما بتكتب نسخة قديمة فوق أحدث منها */
 return g.st.sync(1).then(function(ok){return ok===false?'x':CORE.WK.put(k,g.st.get())})}
function btn(e){return e.target.closest&&e.target.closest('#mapBtn')}
['pointerdown','focusin','contextmenu'].forEach(function(v){document.addEventListener(v,function(e){var a=btn(e);if(a)a.href=link()},true)});
document.addEventListener('click',function(e){var a=btn(e);if(!a)return;var u=a.href=link();if(!cur())return;if(e.ctrlKey||e.metaKey||e.shiftKey){keep();return}
 e.preventDefault();keep().catch(function(){return false}).then(function(ok){if(ok==='x'||ok==='clash')return;u=link();if(!ok){CORE.toast('⚠️ آخر تعديل ما اتحفظش على الجهاز (المساحة مليانة)، ففضلنا هنا. احفظ على Drive الأول',7000);return}
  /* زرار الرجوع في المتصفح يرجّع لنفس العمل */var w=(cur().st.get()||{}).wid;if(w&&/w=[^-]/.test(u))history.replaceState(history.state,'',location.pathname+'?resume='+encodeURIComponent(w)+location.hash);location.href=u})});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add);else add();
})();
/* الوصول من «خطوة بخطوة» */
if(/[?&]go=/.test(location.search)&&!document.querySelector('script[src="go.js"]')){var _g=document.createElement('script');_g.src='go.js';document.head.appendChild(_g)}
