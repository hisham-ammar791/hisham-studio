/* film-refs.js — 📎 المطلوب للقطة: بيقول إيه الصور المطلوبة (بداية، نهاية، شخصيات، مكان، أغراض)، الجاهز والناقص،
   وينسخ أمر الفيديو ويحفظ الصور مرقمة بترتيب رفعها، وبينبّه لو فيه صورة أو توليد ناقص.
   بيشتغل في استوديوهات الأفلام والإعلانات والأغاني والوثائقي: بيستخدم p و PR و render و imgNeed و esc و toast. */
(function(){
const C=CORE,lbl=i=>typeof SLBL==='function'?SLBL(i):i+1;
const has=(t,n)=>{n=String(n||'').replace(/\s*\(.*?\)\s*/g,' ').trim();return n.length>1&&t.includes(n)};
/* كل عنصر: t العنوان، en وصفه في الأمر، img الصورة، why سبب النقص، fix طريقة إكماله، wait مستني توليد لقطة قبله، over سبب إنها مش بتترفع مع الفيديو، mk محتاجينها عشان نعمل صورة البداية */
function need(i){const P=p(),sh=P.shots||[],s=sh[i];if(!s)return [];
 const u=C.vPlat&&C.vPlat(),pv=sh[i-1],L=[],refs=[];
 if(!u||u.start!==false){
  const k=imgNeed(i),x={t:'صورة البداية',en:'the exact FIRST frame of the shot',img:s.img||''};
  if(!x.img&&i===0&&P.cont&&s.imgMode!=='new'){x.img=P.cont;x.t+=' (آخر كادر من الحلقة السابقة)'}
  if(!x.img&&pv&&pv.endImg&&C.contPrev(P,i)){x.img=pv.endImg;x.t+=' (نهاية لقطة '+lbl(i-1)+')'}
  if(!x.img&&s.frame&&C.frameImg(s.frame)){x.img=C.frameImg(s.frame);x.t+=' (مرجع الكادر)'}
  if(!x.img){if(!k.n&&i>0){x.fix='vid';x.t+=' (آخر كادر من لقطة '+lbl(i-1)+')';x.wait=!pv.done;x.why=pv.done?'ارفع فيديو لقطة '+lbl(i-1)+' وآخر كادر هيتاخد لوحده':'لقطة '+lbl(i-1)+' لسه ما اتولدتش. ولّدها الأول وارفع الفيديو بتاعها هنا'}
   else{x.fix='img';x.why='لسه ما اتولدتش. ولّدها بأمر الصورة وارفعها هنا'}}
  L.push(x)}
 if(s.fm==='end')L.push({t:'صورة النهاية',en:'the exact LAST frame; the shot must land on it',img:s.endImg||'',fix:'end',why:'لسه ما اتولدتش. ولّدها بأمر الصورة وارفعها هنا'});
 const r=C.shotCast(P,s),txt=[s.desc,s.start,s.act,s.sec2,s.end,s.props].join(' ');
 r.chars.forEach(c=>refs.push({k:'chars',id:c.id,t:'الشخصية: '+c.name,n:c.name,en:'identity reference for the character "'+c.name+'" (same face, body and clothes; do not copy its pose or background)',img:c.img||'',fix:'lib',why:'من غير صورة مرجع في المكتبة'}));
 r.places.forEach(c=>refs.push({k:'places',id:c.id,t:'المكان: '+c.name,n:c.name,en:'location reference for "'+c.name+'"',img:c.img||'',fix:'lib',why:'من غير صورة مرجع في المكتبة'}));
 C.selOf(P).props.map(id=>(C.lib.props||[]).find(x=>x.id===id)).filter(x=>x&&x.img&&has(txt,x.name)).forEach(c=>refs.push({k:'props',id:c.id,t:'الغرض: '+c.name,n:c.name,en:'reference for the object "'+c.name+'"',img:c.img}));
 /* قواعد التطبيق: Flow بيبدأ من صورة أو من مراجع، وSeedance ما بيجمعش بداية ونهاية مع المراجع */
 const v=C.target().v,fl=v==='flow'||v==='flowo',st0=L.find(x=>/^صورة البداية/.test(x.t)),ends=s.fm==='end',max=u?+u.refs||0:99,
  solo=st0&&(fl?'Flow بيشتغل من صورة البداية أو من المراجع، مش الاتنين':u&&u.sd&&ends?'Seedance ما بياخدش صورة نهاية ومراجع في نفس الأمر':max===0?'المنصة ما بتقبلش مراجع':'');
 refs.forEach((x,k)=>{x.ref=1;if(solo){if(st0.img||st0.wait||st0.fix==='vid')x.over=solo+'، والشكل واخدينه من صورة البداية';else x.mk=1}else if(k>=max)x.over='المنصة بتقبل '+max+' مرجع بس'});
 L.push(...refs);
 if(s.vrec&&s.vrecOn)L.push({t:'الجملة المسجلة ('+(s.vrec.d||'?')+' ث)',en:'the exact recorded speech line',aud:1,img:'🎙️',over:u&&u.audio?undefined:'التطبيق ده مش متسجل إنه بيقبل ملف صوت، اختار Seedance 2.5'});
 if(C.mrefOn&&C.mrefOn(s))L.push({t:'فيديو الحركة',en:'motion reference video',mot:1,img:'🎥'});
 let n=0;L.forEach(x=>{if(x.img&&x.over===undefined&&!x.mk&&!x.mot)x.no=++n});return L}
const miss=i=>need(i).filter(x=>!x.img&&x.over===undefined),ready=i=>need(i).filter(x=>x.no);
window.SHOTNEED={need,miss,ready};

const thumbS='width:52px;height:52px;object-fit:cover;border-radius:8px;margin:0;flex:none';
function fixBtn(x,i){const up=(a,t,acc)=>`<label class="b g" style="margin:0;flex:none;font-size:13px">${t}<input type="file" accept="${acc}" ${a}="${i}" hidden></label>`;
 return x.fix==='vid'?up('data-vid','🎞️ ارفع','video/*'):x.fix==='img'?up('data-img','🖼️ ارفع','image/*'):x.fix==='end'?up('data-endimg','🖼️ ارفع','image/*'):`<label class="b g" style="margin:0;flex:none;font-size:13px">🖼️ ارفع<input type="file" accept="image/*" data-rup="${x.k}:${x.id}" hidden></label>`}
window.needCard=function(i){const L=need(i);if(!L.length)return '';const ok=L.filter(x=>x.no).length,no=L.filter(x=>!x.img&&x.over===undefined).length;
 return `<div data-need="${i}" style="background:#0b1220;border:1px solid ${no?'#f59e0b':'#10b981'};border-radius:12px;padding:10px;margin-top:10px"><b>📎 المطلوب للقطة ${lbl(i)}</b> <span class="m" style="color:${no?'#fcd34d':'#86efac'}">${no?'⚠️ ناقص '+no+' • جاهز '+ok:'✅ كله جاهز ('+ok+')'}</span>
 ${L.map((x,k)=>`<div style="display:flex;gap:8px;align-items:center;border-top:1px dashed #334155;padding:7px 0;margin-top:6px${x.over!==undefined?';opacity:.5':''}">${x.img&&x.img.length<9?`<div style="${thumbS};display:grid;place-items:center;font-size:24px;background:#1e293b">${x.img}</div>`:x.img?`<img src="${x.img}" alt="" style="${thumbS}">`:`<div style="${thumbS};display:grid;place-items:center;border:1px dashed #f59e0b">❌</div>`}
 <div style="flex:1;min-width:0;font-size:14px;line-height:1.5">${x.no?'<b>'+x.no+'.</b> ':''}${esc(x.t)}${x.over!==undefined?`<div class="m">مش هتترفع: ${esc(x.over)}</div>`:x.mk?`<div class="m" style="color:${x.img?'#7dd3fc':'#fcd34d'}">${x.img?'ارفعها مع أمر صورة البداية، مش مع الفيديو':'ناقصة، ومحتاجينها عشان نعمل صورة البداية'}</div>`:x.mot?'<div class="m">احفظه من كارت فيديو الحركة وارفعه مع الأمر</div>':x.img?'':`<div class="m" style="color:#fcd34d">${esc(x.why)}</div>`}</div>
 ${x.no?`${x.aud?'':`<button class="b" data-nd="c:${i}:${k}" title="انسخ الصورة" aria-label="انسخ الصورة" style="margin:0;flex:none">📋</button>`}<button class="b" data-nd="s:${i}:${k}" title="احفظ الصورة" aria-label="احفظ الصورة" style="margin:0;flex:none">💾</button>`:x.img||x.over!==undefined?'':(window.WF&&!x.wait?`<button class="b" data-rpk="${i}:${k}" style="margin:0;flex:none" title="اختار من ملفات العمل" aria-label="اختار من ملفات العمل">🗂️</button>`:'')+fixBtn(x,i)}</div>`).join('')}
 <button class="b g" data-nd="go:${i}" style="width:100%;margin-top:6px;padding:12px">📋💾 انسخ الأمر واحفظ الصور (${ok})</button>
 ${window.viewCard?window.viewCard(i):''}${window.refPickBox?window.refPickBox(i):''}${window.pickLine?window.pickLine(i):''}</div>`};

/* التنبيه: بيرجع true لو اختار يكمّل برضه */
function warn(i){const M=miss(i);if(!M.length)return Promise.resolve(true);return new Promise(res=>{const old=document.getElementById('ndWarn');if(old)old.remove();
 const o=document.createElement('div');o.id='ndWarn';o.style.cssText='position:fixed;inset:0;z-index:99;background:#000b;display:flex;align-items:flex-end';
 o.innerHTML=`<div role="alertdialog" style="background:#0f172a;border:1px solid #f59e0b;border-radius:16px 16px 0 0;width:100%;max-height:80vh;overflow:auto;padding:14px;color:#fff"><b>⚠️ لقطة ${lbl(i)} ناقصها ${M.length}</b>${M.map(x=>`<div style="border-top:1px dashed #334155;padding:7px 0;margin-top:6px;font-size:14px">❌ ${esc(x.t)}<div class="m" style="color:#fcd34d">${esc(x.why)}</div></div>`).join('')}
 <button class="b g" data-w="fix" style="width:100%;margin-top:8px;padding:12px">🔧 أكمّل الناقص الأول</button><button class="b" data-w="go" style="width:100%;margin-top:8px">كمّل من غيره</button></div>`;
 o.onclick=e=>{const b=e.target.closest('[data-w]');if(!b&&e.target!==o)return;o.remove();const go=!!b&&b.dataset.w==='go';if(!go){const c=document.querySelector('[data-need="'+i+'"]');c&&c.scrollIntoView({block:'center'})}res(go)};document.body.appendChild(o)})}

const copyCmd=(t,m)=>(C.vArabic()?C.copy:C.copyEn)(t,m);
const nameOf=(x,i)=>('لقطة '+lbl(i)+' - '+x.no+' - '+(x.n||x.t.replace(/ \(.*/,''))).replace(/[\\/:*?"<>|]/g,' ').trim();
async function save(x,i){let f;if(x.aud){const s=p().shots[i],r=await C.idb.get('vrec:'+s.vrec.id);f=r&&r.blob&&new File([r.blob],nameOf(x,i)+'.wav',{type:'audio/wav'})}else f=await C.fullOf(C.dataFile(x.img,nameOf(x,i)));if(!f)return false;const u=URL.createObjectURL(f),a=document.createElement('a');a.href=u;a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);return true}
async function copyImg(x){const png=(async()=>{const im=new Image(),f=await C.fullOf(C.dataFile(x.img,'x')),u=f&&URL.createObjectURL(f);im.src=u||x.img;await im.decode();if(u)setTimeout(()=>URL.revokeObjectURL(u),9000);const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;c.getContext('2d').drawImage(im,0,0);return new Promise(r=>c.toBlob(r,'image/png'))})();
 try{await navigator.clipboard.write([new ClipboardItem({'image/png':png})]);toast('✓ اتنسخت الصورة: '+x.t,3000)}catch(e){toast('المتصفح ما نسخش الصورة. احفظها بـ💾',4000)}}
const order=L=>{if(!L.length)return '';const sd=(C.vPlat()||{}).sd;let a=0;return '\n\nATTACHED FILES (in upload order):\n'+L.map(x=>x.aud?(sd?'@Audio'+(++a):'Audio')+' = '+x.en+'.':(sd?'@Image':'Image ')+x.no+' = '+x.en+'.').join('\n')};
let busy=false;
async function go(i){if(busy)return;busy=true;try{if(!await warn(i))return;const L=ready(i);await copyCmd(PR.shotP(i)+order(L),'اتنسخ الأمر ✓');
 let n=0;for(const x of L){if(await save(x,i))n++;await new Promise(r=>setTimeout(r,450))}
 toast('✓ الأمر اتنسخ'+(n?' و'+n+' ملف اتحفظ في التنزيلات مترقم. ارفعها بالترتيب':'')+(n<L.length?' • ⚠️ '+(L.length-n)+' ملف ما اتحفظش':''),6000);
 C.openTarget()}finally{busy=false}}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-nd]');if(!b)return;const [a,i,k]=b.dataset.nd.split(':');if(a==='go'){go(+i);return}
 const x=need(+i)[+k];if(!x||!x.img)return;if(a==='c')copyImg(x);else toast(await save(x,+i)?'✓ اتحفظت في التنزيلات':'الصورة ما اتحفظتش',3000)});
/* «أمر الفيديو» العادي كمان بينبّه لو فيه ناقص (window عشان يسبق أي مستمع تاني) */
window.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('[data-fo]');if(!b)return;const i=+b.dataset.fo;if(!miss(i).length)return;e.preventDefault();e.stopImmediatePropagation();
 if(!await warn(i))return;await copyCmd(PR.shotP(i),'اتنسخ أمر لقطة '+lbl(i)+' ✓');C.openTarget()},true);
render();
})();
