/* mapbtn.js — زرار 🗺️ جنب زرار الرئيسية يفتح خريطة خطوات الصفحة دي (map.html) */
(function(){
var f=(location.pathname.split('/').pop()||'').toLowerCase(),k=f.replace(/\.html$/,'');
if(!k||k==='index'||k==='map'||k==='trail')return;
function add(){if(document.getElementById('mapBtn'))return;
 var a=document.createElement('a');a.id='mapBtn';a.href='map.html#'+k;a.textContent='🗺️';a.title='خريطة الخطوات';a.setAttribute('aria-label','خريطة الخطوات');
 var h=document.querySelector('[data-a="home"],a[href="index.html"]');
 if(h&&h.closest('header,nav,.top,.bar,.hd')){a.className=h.className;a.style.cssText=(h.getAttribute('style')||'')+';margin:0 4px;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;min-width:40px';h.insertAdjacentElement('afterend',a)}
 else{a.style.cssText='position:fixed;right:10px;bottom:14px;z-index:50;background:#111827;border:1px solid #38bdf8;border-radius:50%;width:46px;height:46px;display:flex;align-items:center;justify-content:center;font-size:22px;text-decoration:none;box-shadow:0 2px 10px #0008';document.body.appendChild(a)}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add);else add();
})();
/* الوصول من «خطوة بخطوة» */
if(/[?&]go=/.test(location.search)&&!document.querySelector('script[src="go.js"]')){var _g=document.createElement('script');_g.src='go.js';document.head.appendChild(_g)}
