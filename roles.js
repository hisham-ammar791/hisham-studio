/* ===== 🎭 دور الخبير العالمي في أول كل أمر =====
   بيشتغل لوحده على كل نسخ أو مشاركة لأمر من أي استوديو:
   بيعرف نوع الأمر (صورة، فيديو، سيناريو، صوت، مونتاج، إضاءة، إعلان) ويحط في أوله سطر الفريق المناسب من غير تكرار،
   بالعربي لو الأمر عربي، وبالإنجليزي لو الأمر إنجليزي.
   مش بيلمس: النصوص القصيرة، والكابشن والهاشتاجات، والأوامر اللي بتبدأ بدور جاهز («أنت…» / «You are…»).
   وبيحط سطر جودة في آخر أوامر الصور والفيديو، وأسماء الأدوار تتعدّل من الرئيسية.
   يتقفل ويتفتح من الصفحة الرئيسية (hs_roleOn / hs_qualOn / hs_roleNames). */
(function(){
 if(window.HSROLE)return;
 const KEY='hs_roleOn';
 const on=()=>{try{return localStorage.getItem(KEY)!=='0'}catch(e){return true}};
 /* الأدوار الأساسية */
 const ROLE={designer:['مصمم محترف','professional designer'],photo:['مصوّر','photographer'],light:['مصمم إضاءة','lighting designer'],
  director:['مخرج','film director'],dop:['مدير تصوير','cinematographer'],sound:['مهندس صوت ومؤثرات صوتية','sound engineer & sound-effects designer'],
  music:['منتج موسيقي','music producer'],writer:['سيناريست','screenwriter'],content:['كاتب محتوى','content writer'],
  editor:['مونتير','film editor'],ads:['خبير إعلان وتسويق','advertising and marketing expert']};
 /* نوع الأمر ← الأدوار اللي بتتحط له */
 const R={
  img:   {roles:['designer','photo','light'],
          re:/\b(image|photo|photograph|poster|thumbnail|illustration|character (reference )?sheet|logo|carousel|portrait|start frame|first frame|still)\b|صور[ةه]|بوستر|تصميم|كاروسيل|غلاف|لوجو|ثامبنيل|كادر/gi},
  video: {roles:['director','dop','light','sound'],
          re:/\b(video|shot|camera|scene|veo|flow|kling|sora|higgsfield|grok|dolly|close-?up|tracking|pan|reel)\b|لقط[ةه]|لقطات|فيديو|كاميرا|مشهد|ريلز|كليب/gi},
  script:{roles:['writer','content'],
          re:/\b(script|screenplay|dialogue|story|episode|narration|voice-?over|storyboard|hook|caption|copy|post)\b|سيناريو|اسكريبت|سكريبت|حوار|قص[ةه]|حلق[ةه]|راوي|تعليق|هوك|ستوري ?بورد|بوست|منشور|كابشن|نص |عنوان/gi},
  sound: {roles:['sound','music'],
          re:/\b(music|song|suno|lyrics|vocals?|mix|mastering|audio|sound|sfx|beat|melody)\b|موسيقى|أغني[ةه]|اغني[ةه]|صوت|ميكس|مؤثرات|لحن|مقام/gi},
  edit:  {roles:['editor','sound'],
          re:/\b(edit|editing|montage|cuts?|transitions?|timeline|capcut|pacing)\b|مونتاج|مونتير|القطع|انتقال|إيقاع|ايقاع/gi},
  light: {roles:['light'],
          re:/\b(lighting|backlight|rim light|golden hour)\b|إضاء[ةه]|اضاء[ةه]/gi},
  ads:   {roles:['ads'],   /* مهندس الصوت بيتضاف لو الإعلان فيديو أو صوتي */
          re:/\b(ads?|advert|advertising|marketing|campaign|brand|audience|cta)\b|إعلان|اعلان|تسويق|حمل[ةه]|براند|جمهور|عميل|عرض|خصم/gi}
 };
 const count=(t,re)=>{re.lastIndex=0;const m=t.match(re);return m?m.length:0};
 const isAr=t=>{const a=(t.match(/[؀-ۿ]/g)||[]).length,l=(t.match(/[A-Za-z]/g)||[]).length;return a>=l*0.5};
 const MARK_AR='بمستوى أفضل الأعمال العالمية',MARK_EN='working at the level of the best international productions';
 function skip(t){
  const s=t.trim();
  if(s.length<150)return true;                                   // نص قصير (اسم، هوك، سطر)
  if(s.includes(MARK_AR)||s.includes(MARK_EN))return true;       // اتحط قبل كده
  if(/^(أنت|انت|إنت|you are|act as|you're)(\s|:|،|,|$)/i.test(s))return true; // الأمر بيبدأ بدور جاهز
  if((s.match(/(^|\s)#[^\s#]+/g)||[]).length>=3&&s.length<3000)return true; // كابشن وهاشتاجات للنشر
  if(/^\s*[\[{]/.test(s))return true;                            // JSON أو بيانات
  return false}
 /* أسماء الأدوار: الافتراضي، أو اللي هشام كتبه بإيده من الرئيسية */
 const NK='hs_roleNames',QK='hs_qualOn';
 const myNames=()=>{try{return JSON.parse(localStorage.getItem(NK)||'{}')}catch(e){return {}}};
 const nm=(r,ar)=>{const m=myNames()[r];const v=m&&(m[ar?0:1]||'').trim();return v||ROLE[r][ar?0:1]};
 const qOn=()=>{try{return localStorage.getItem(QK)!=='0'}catch(e){return true}};
 function analyze(t){
  const head=t.slice(0,4000),lead=t.trim().slice(0,260),sc=[];
  /* أول سطور الأمر (المطلوب نفسه) وزنها 4 أضعاف باقي الأمر */
  for(const k in R){const nl=count(lead,R[k].re),n=count(head,R[k].re);if(n)sc.push([k,n+nl*3,nl])}
  if(!sc.length)return null;
  sc.sort((a,b)=>b[1]-a[1]);
  let ks=sc.filter(x=>x[2]>0).map(x=>x[0]);                     // كل نوع مذكور في المطلوب نفسه
  sc.forEach(x=>{if(!ks.includes(x[0])&&x[1]>=Math.max(3,sc[0][1]*0.4))ks.push(x[0])}); // ونوع تقيل في باقي الأمر
  if(!ks.length)ks=[sc[0][0]];
  ks=ks.slice(0,4);
  if(ks.includes('ads')&&!ks.includes('video')&&!ks.includes('sound')&&/\b(video|audio|radio|voice)\b|فيديو|صوت|راديو|ريلز/i.test(head))ks.push('sound');
  const rs=[];ks.forEach(k=>R[k].roles.forEach(r=>{if(!rs.includes(r))rs.push(r)}));   // من غير تكرار
  /* أمر صورة (حتى لو صورة أول كادر للقطة فيديو): فريق الصورة بس + مدير التصوير لو فيه لقطة + خبير الإعلان لو إعلان */
  const lt=sc.filter(x=>x[2]>0).sort((a,b)=>b[2]-a[2]),primary=lt.length?lt[0][0]:sc[0][0];
  if(primary==='img'){rs.length=0;R.img.roles.forEach(r=>rs.push(r));if(ks.includes('video'))rs.push('dop');if(ks.includes('ads'))rs.push('ads')}
  return {ks,rs,primary,ar:isAr(t)}}
 function line(t){const a=analyze(t);if(!a)return '';const ar=a.ar,names=a.rs.map(r=>nm(r,ar));
  if(ar){
   const who=names.length===1?names[0]+' عالمي':'فريق عالمي محترف: '+(names.length===2?names.join(' و'):names.slice(0,-1).join('، و')+'، و'+names[names.length-1]);
   return 'أنت '+who+'، '+MARK_AR+'. نفّذ كل المطلوب تحت بدقة كاملة، وطلّع أحسن نتيجة ممكنة.\n\n'}
  const who=names.length===1?'a world-class '+names[0]:'a world-class team: '+(names.length===2?names.join(' and '):names.slice(0,-1).join(', ')+' and '+names[names.length-1]);
  return 'You are '+who+', '+MARK_EN+'. Follow every instruction below precisely and deliver the best possible result.\n\n'}
 /* سطر الجودة: بيتحط في آخر أوامر الصور والفيديو بس */
 const QAR='قواعد الجودة (إلزامية): من غير أي كتابة مشوّهة أو حروف غلط، من غير صوابع زيادة أو ناقصة أو إيدين مشوّهة، من غير وشوش مشوّهة، كل شخصية تفضل بنفس ملامح وشها وتسريحتها ولبسها زي المرجع بالظبط، ومن غير علامة مائية.';
 const QEN='Quality rules (mandatory): no distorted or misspelled text, no extra or missing fingers, no deformed hands or faces; every character keeps exactly the same facial features, hairstyle and outfit as in the references; no watermark.';
 function quality(t,a){
  if(!qOn()||!a||!['img','video'].includes(a.primary))return t;
  if(t.includes(QAR)||t.includes(QEN))return t;
  const q=a.ar?QAR:QEN,m=t.match(/\n+Negative prompt:[^\n]*\s*$/i);   // لو فيه سطر Negative prompt في الآخر يفضل هو الأخير
  return m?t.slice(0,m.index)+'\n'+q+t.slice(m.index):t.replace(/\s*$/,'')+'\n'+q}
 function apply(t){
  /* 📚 أكواد المكتبة (@فهيم، @الصيدلية.بالليل): الكود يتبدل بالاسم ووصفه الكامل يتحط في آخر الأمر */
  if(typeof t==='string'&&!HSROLE._raw&&t.indexOf('@')>=0){try{if(window.CORE&&CORE.expandCodes)t=CORE.expandCodes(t)}catch(e){}}
  if(typeof t!=='string'||HSROLE._raw||skip(t))return t;
  if(/(^|\s)--(ar|v|style|no)\s/.test(t))return t;                // أمر Midjourney: الإعدادات لازم تفضل في الآخر ومن غير مقدمة
  const a=analyze(t);if(!a)return t;
  let out=quality(t,a);
  if(on()){const l=line(t);if(l)out=l+out}
  return out}
 window.HSROLE={apply,line,on,qOn,_raw:0,ROLE,
  /* تشغيل حاجة من غير دور (زي نسخ كابشن أو رد واتساب) */
  raw:async fn=>{HSROLE._raw++;try{return await fn()}finally{HSROLE._raw--}},
  set:v=>{try{localStorage.setItem(KEY,v?'1':'0')}catch(e){}},
  card:function(el){if(!el)return;const E=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
   const draw=()=>{const o=on(),q=qOn(),my=myNames();
   el.innerHTML='<b>🎭 دور الخبير العالمي + سطر الجودة</b><span>كل أمر بتنسخه أو تبعته بيبدأ بالفريق المناسب: الصور (مصمم ومصوّر ومصمم إضاءة)، الاسكريبت (سيناريست وكاتب محتوى)، الفيديو (مخرج ومدير تصوير ومصمم إضاءة ومهندس صوت ومؤثرات)، الصوت والأغاني (مهندس صوت ومؤثرات ومنتج موسيقي)، المونتاج (مونتير ومهندس صوت)، الإعلانات (خبير إعلان، ومعاه مهندس صوت لو فيديو أو صوتي). الكابشن والهاشتاجات وردود الواتساب مش بتتلمس.</span>'
    +'<label style="display:flex;gap:8px;align-items:center;margin-top:8px;font-size:15px"><input type="checkbox" id="roleTg" style="width:auto"'+(o?' checked':'')+'> 🎭 دور الخبير: '+(o?'شغّال ✓':'مقفول')+'</label>'
    +'<label style="display:flex;gap:8px;align-items:center;margin-top:6px;font-size:15px"><input type="checkbox" id="qualTg" style="width:auto"'+(q?' checked':'')+'> ✨ سطر الجودة في آخر أوامر الصور والفيديو: '+(q?'شغّال ✓':'مقفول')+'</label>'
    +'<details style="margin-top:8px"><summary style="font-size:14px;color:#c4b5fd">✏️ عدّل اسم كل دور بإيدك</summary><div style="font-size:12px;color:#94a3b8;margin:4px 0">اكتب الدور بالصيغة اللي تعجبك. لو سبت الخانة فاضية بيرجع للافتراضي.</div>'
    +Object.keys(ROLE).map(r=>'<div style="display:flex;gap:6px;margin-top:6px"><input data-rn="'+r+':0" value="'+E((my[r]&&my[r][0])||'')+'" placeholder="'+E(ROLE[r][0])+'" style="flex:1;padding:7px;border-radius:8px;border:1px solid #334155;background:#0b1220;color:#fff;font-family:inherit"><input data-rn="'+r+':1" value="'+E((my[r]&&my[r][1])||'')+'" placeholder="'+E(ROLE[r][1])+'" style="flex:1;direction:ltr;padding:7px;border-radius:8px;border:1px solid #334155;background:#0b1220;color:#fff;font-family:inherit"></div>').join('')
    +'<div style="display:flex;gap:6px;margin-top:8px"><button id="rnSave" style="flex:2;padding:9px;border-radius:10px;border:0;background:#8b5cf6;color:#fff;font-family:inherit;font-weight:700">💾 حفظ الأسماء</button><button id="rnReset" style="flex:1;padding:9px;border-radius:10px;border:1px solid #334155;background:#1e293b;color:#fff;font-family:inherit">↩️ الافتراضي</button></div></details>';
   el.querySelector('#roleTg').onchange=e=>{HSROLE.set(e.target.checked);draw()};
   el.querySelector('#qualTg').onchange=e=>{try{localStorage.setItem(QK,e.target.checked?'1':'0')}catch(_){}draw()};
   el.querySelector('#rnSave').onclick=()=>{const m={};el.querySelectorAll('[data-rn]').forEach(i=>{const [r,j]=i.dataset.rn.split(':');const v=i.value.trim();if(v){m[r]=m[r]||['',''];m[r][+j]=v}});try{localStorage.setItem(NK,JSON.stringify(m))}catch(_){}alert('اتحفظت ✓')};
   el.querySelector('#rnReset').onclick=()=>{if(!confirm('ترجّع كل الأدوار للأسماء الافتراضية؟'))return;try{localStorage.removeItem(NK)}catch(_){}draw()}};
   draw()}};
 /* نسخ */
 try{const cb=navigator.clipboard;if(cb&&cb.writeText){const w=cb.writeText.bind(cb);cb.writeText=t=>w(apply(t))}}catch(e){}
 /* نسخ احتياطي (execCommand) */
 try{const ex=document.execCommand.bind(document);document.execCommand=function(c,...a){if(String(c).toLowerCase()==='copy'&&!HSROLE._raw){const el=document.activeElement;if(el&&el.style&&el.style.opacity==='0'&&('value' in el)&&typeof el.value==='string'&&el.value){const v=apply(el.value);if(v!==el.value){el.value=v;try{el.select()}catch(_){}}}}return ex(c,...a)}}catch(e){}
 /* مشاركة لتطبيق */
 try{if(navigator.share){const sh=navigator.share.bind(navigator);navigator.share=d=>{if(d&&typeof d.text==='string')d=Object.assign({},d,{text:apply(d.text)});return sh(d)}}}catch(e){}
})();
