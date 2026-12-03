/* ===== 🎭 دور الخبير العالمي في أول كل أمر =====
   بيشتغل لوحده على كل نسخ أو مشاركة لأمر من أي استوديو:
   بيعرف نوع الأمر (صورة، فيديو، سيناريو، صوت، مونتاج، إضاءة، إعلان) ويحط في أوله سطر الفريق المناسب من غير تكرار،
   بالعربي لو الأمر عربي، وبالإنجليزي لو الأمر إنجليزي.
   مش بيلمس: النصوص القصيرة، والكابشن والهاشتاجات، والأوامر اللي بتبدأ بدور جاهز («أنت…» / «You are…»).
   يتقفل ويتفتح من الصفحة الرئيسية (localStorage: hs_roleOn). */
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
 function line(t){
  const head=t.slice(0,4000),lead=t.trim().slice(0,260),sc=[];
  /* أول سطور الأمر (المطلوب نفسه) وزنها 4 أضعاف باقي الأمر */
  for(const k in R){const nl=count(lead,R[k].re),n=count(head,R[k].re);if(n)sc.push([k,n+nl*3,nl])}
  if(!sc.length)return '';
  sc.sort((a,b)=>b[1]-a[1]);
  let ks=sc.filter(x=>x[2]>0).map(x=>x[0]);                     // كل نوع مذكور في المطلوب نفسه
  sc.forEach(x=>{if(!ks.includes(x[0])&&x[1]>=Math.max(3,sc[0][1]*0.4))ks.push(x[0])}); // ونوع تقيل في باقي الأمر
  if(!ks.length)ks=[sc[0][0]];
  ks=ks.slice(0,4);
  if(ks.includes('ads')&&!ks.includes('video')&&!ks.includes('sound')&&/\b(video|audio|radio|voice)\b|فيديو|صوت|راديو|ريلز/i.test(head))ks.push('sound');
  const rs=[];ks.forEach(k=>R[k].roles.forEach(r=>{if(!rs.includes(r))rs.push(r)}));   // من غير تكرار
  /* أمر صورة (حتى لو صورة أول كادر للقطة فيديو): فريق الصورة بس + مدير التصوير لو فيه لقطة + خبير الإعلان لو إعلان */
  const lt=sc.filter(x=>x[2]>0).sort((a,b)=>b[2]-a[2]);
  if(lt.length&&lt[0][0]==='img'){rs.length=0;R.img.roles.forEach(r=>rs.push(r));if(ks.includes('video'))rs.push('dop');if(ks.includes('ads'))rs.push('ads')}
  const ar=isAr(t),names=rs.map(r=>ROLE[r][ar?0:1]);
  if(ar){
   const who=names.length===1?names[0]+' عالمي':'فريق عالمي محترف: '+(names.length===2?names.join(' و'):names.slice(0,-1).join('، و')+'، و'+names[names.length-1]);
   return 'أنت '+who+'، '+MARK_AR+'. نفّذ كل المطلوب تحت بدقة كاملة، وطلّع أحسن نتيجة ممكنة.\n\n'}
  const who=names.length===1?'a world-class '+names[0]:'a world-class team: '+(names.length===2?names.join(' and '):names.slice(0,-1).join(', ')+' and '+names[names.length-1]);
  return 'You are '+who+', '+MARK_EN+'. Follow every instruction below precisely and deliver the best possible result.\n\n'}
 function apply(t){if(typeof t!=='string'||!on()||HSROLE._raw||skip(t))return t;const l=line(t);return l?l+t:t}
 window.HSROLE={apply,line,on,_raw:0,
  /* تشغيل حاجة من غير دور (زي نسخ كابشن أو رد واتساب) */
  raw:async fn=>{HSROLE._raw++;try{return await fn()}finally{HSROLE._raw--}},
  set:v=>{try{localStorage.setItem(KEY,v?'1':'0')}catch(e){}},
  card:function(el){if(!el)return;const draw=()=>{const o=on();el.innerHTML='<b>🎭 دور الخبير العالمي في أول كل أمر</b><span>كل أمر بتنسخه أو تبعته بيبدأ بالفريق المناسب: الصور (مصمم ومصوّر ومصمم إضاءة)، الاسكريبت (سيناريست وكاتب محتوى)، الفيديو (مخرج ومدير تصوير ومصمم إضاءة ومهندس صوت ومؤثرات)، الصوت والأغاني (مهندس صوت ومؤثرات ومنتج موسيقي)، المونتاج (مونتير ومهندس صوت)، الإعلانات (خبير إعلان ومهندس صوت ومؤثرات). الكابشن والهاشتاجات مش بتتلمس.</span><label style="display:flex;gap:8px;align-items:center;margin-top:8px;font-size:15px"><input type="checkbox" id="roleTg" style="width:auto"'+(o?' checked':'')+'> '+(o?'شغّال ✓':'مقفول')+'</label>';
   el.querySelector('#roleTg').onchange=e=>{HSROLE.set(e.target.checked);draw()}};draw()}};
 /* نسخ */
 try{const cb=navigator.clipboard;if(cb&&cb.writeText){const w=cb.writeText.bind(cb);cb.writeText=t=>w(apply(t))}}catch(e){}
 /* نسخ احتياطي (execCommand) */
 try{const ex=document.execCommand.bind(document);document.execCommand=function(c,...a){if(String(c).toLowerCase()==='copy'&&on()&&!HSROLE._raw){const el=document.activeElement;if(el&&el.style&&el.style.opacity==='0'&&('value' in el)&&typeof el.value==='string'&&el.value){const v=apply(el.value);if(v!==el.value){el.value=v;try{el.select()}catch(_){}}}}return ex(c,...a)}}catch(e){}
 /* مشاركة لتطبيق */
 try{if(navigator.share){const sh=navigator.share.bind(navigator);navigator.share=d=>{if(d&&typeof d.text==='string')d=Object.assign({},d,{text:apply(d.text)});return sh(d)}}}catch(e){}
})();
