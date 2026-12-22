/* copyopt.js — قبل أي إرسال لأمر مكتوب: «ابعت لتطبيق» ولا «انسخ الأمر فقط» (في كل الاستوديوهات) */
(function(){
if(!navigator.share)return;
const real=navigator.share.bind(navigator);
async function copy(t){try{await navigator.clipboard.writeText(t);return true}catch(e){}
 try{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();const ok=document.execCommand('copy');a.remove();return ok}catch(e){return false}}
function note(m){const n=document.createElement('div');n.textContent=m;n.style.cssText='position:fixed;left:50%;bottom:70px;transform:translateX(-50%);background:#0f172a;border:1px solid #38bdf8;color:#fff;padding:9px 14px;border-radius:12px;z-index:101;font-size:14px;max-width:90vw;text-align:center;pointer-events:none';document.body.appendChild(n);setTimeout(()=>n.remove(),2500)}
const stop=()=>new DOMException('cancelled','AbortError');
function ask(d){return new Promise((res,rej)=>{const old=document.getElementById('copyOpt');if(old)old.__cancel();
 const o=document.createElement('div');o.id='copyOpt';o.dir='rtl';o.style.cssText='position:fixed;inset:0;z-index:100;background:#000b;display:flex;align-items:flex-end';
 const btn='display:block;width:100%;margin-top:8px;padding:13px;border-radius:12px;font-family:inherit;font-size:15px;font-weight:700;';
 o.innerHTML='<div style="background:#0f172a;border:1px solid #10b981;border-radius:16px 16px 0 0;width:100%;padding:14px">'
  +'<button type="button" data-co="copy" style="'+btn+'border:1px solid #38bdf8;background:#0c4a6e;color:#fff">📋 انسخ الأمر فقط</button>'
  +'<button type="button" data-co="app" style="'+btn+'border:0;background:#10b981;color:#04130d">📤 ابعت لتطبيق</button>'
  +'<button type="button" data-co="x" style="'+btn+'border:1px solid #334155;background:#1e293b;color:#fff;font-weight:400">إلغاء</button></div>';
 o.__cancel=()=>{o.remove();rej(stop())};
 o.addEventListener('click',async e=>{e.stopPropagation();const b=e.target.closest('[data-co]');if(!b&&e.target!==o)return;const a=b?b.dataset.co:'x';
  if(a==='app'){o.remove();real(d).then(res,rej);return}
  if(a==='x'){o.__cancel();return}
  /* لو الأمر طويل فالنص هنا مجرد تنبيه، والأمر الكامل اتنسخ قبل كده */
  const short=d.text.indexOf('الصق الأمر هنا')===0,ok=short||await copy(d.text);o.remove();note(ok?'اتنسخ الأمر ✓':'النسخ اتمنع، جرّب تاني');rej(stop())});
 document.body.appendChild(o)})}
const share=d=>d&&d.text?ask(d):real(d);
share.raw=real;
try{navigator.share=share}catch(e){}
})();
