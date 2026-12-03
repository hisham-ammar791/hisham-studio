/* ===== 🎭 دور الخبير العالمي في أول كل أمر =====
   بيشتغل لوحده على كل نسخ أو مشاركة لأمر من أي استوديو:
   بيعرف نوع الأمر (صورة، فيديو، سيناريو، صوت، مونتاج، إضاءة، إعلان) ويحط في أوله سطر الدور المناسب،
   بالعربي لو الأمر عربي، وبالإنجليزي لو الأمر إنجليزي.
   مش بيلمس: النصوص القصيرة، والكابشن والهاشتاجات، والأوامر اللي بتبدأ بدور جاهز («أنت…» / «You are…»).
   يتقفل ويتفتح من الصفحة الرئيسية (localStorage: hs_roleOn). */
(function(){
 if(window.HSROLE)return;
 const KEY='hs_roleOn';
 const on=()=>{try{return localStorage.getItem(KEY)!=='0'}catch(e){return true}};
 const R={
  img:   {ar:'مصمم ومصوّر محترف عالمي',               en:'a world-class professional designer and photographer',
          re:/\b(image|photo|photograph|poster|thumbnail|illustration|character (reference )?sheet|logo|carousel|portrait|start frame|first frame|still)\b|صور[ةه]|بوستر|تصميم|كاروسيل|غلاف|لوجو|ثامبنيل|كادر/gi},
  video: {ar:'مخرج ومدير تصوير ومصمم إضاءة عالمي',     en:'a world-class film director, cinematographer and lighting designer',
          re:/\b(video|shot|camera|scene|veo|flow|kling|sora|higgsfield|grok|dolly|close-?up|tracking|pan|reel)\b|لقط[ةه]|لقطات|فيديو|كاميرا|مشهد|ريلز|كليب/gi},
  script:{ar:'سيناريست وكاتب محتوى عالمي',              en:'a world-class screenwriter and content writer',
          re:/\b(script|screenplay|dialogue|story|episode|narration|voice-?over|storyboard|hook)\b|سيناريو|اسكريبت|سكريبت|حوار|قص[ةه]|حلق[ةه]|راوي|تعليق|هوك|ستوري ?بورد/gi},
  sound: {ar:'مهندس صوت ومنتج موسيقي عالمي',            en:'a world-class sound engineer and music producer',
          re:/\b(music|song|suno|lyrics|vocals?|mix|mastering|audio|sound|sfx|beat|melody)\b|موسيقى|أغني[ةه]|اغني[ةه]|صوت|ميكس|مؤثرات|لحن|مقام/gi},
  edit:  {ar:'مونتير عالمي',                             en:'a world-class film editor',
          re:/\b(edit|editing|montage|cuts?|transitions?|timeline|capcut|pacing)\b|مونتاج|مونتير|القطع|انتقال|إيقاع|ايقاع/gi},
  light: {ar:'مصمم إضاءة عالمي',                         en:'a world-class lighting designer',
          re:/\b(lighting|backlight|rim light|golden hour)\b|إضاء[ةه]|اضاء[ةه]/gi},
  ads:   {ar:'خبير إعلان وتسويق عالمي',                  en:'a world-class advertising and marketing expert',
          re:/\b(ad|advert|advertising|marketing|campaign|brand|audience|cta)\b|إعلان|اعلان|تسويق|حمل[ةه]|براند|جمهور|عميل/gi}
 };
 const count=(t,re)=>{re.lastIndex=0;const m=t.match(re);return m?m.length:0};
 const isAr=t=>{const a=(t.match(/[؀-ۿ]/g)||[]).length,l=(t.match(/[A-Za-z]/g)||[]).length;return a>=l*0.5};
 const MARK_AR='وبتشتغل بمستوى أفضل الأعمال العالمية',MARK_EN='working at the level of the best international productions';
 function skip(t){
  const s=t.trim();
  if(s.length<150)return true;                                   // نص قصير (اسم، هوك، سطر)
  if(s.includes(MARK_AR)||s.includes(MARK_EN))return true;       // اتحط قبل كده
  if(/^(أنت|انت|إنت|you are|act as|you're)(\s|:|،|,|$)/i.test(s))return true; // الأمر بيبدأ بدور جاهز
  if((s.match(/(^|\s)#[^\s#]+/g)||[]).length>=3&&s.length<3000)return true; // كابشن وهاشتاجات للنشر
  if(/^\s*[\[{]/.test(s))return true;                            // JSON أو بيانات
  return false}
 function line(t){
  const head=t.slice(0,4000),sc=[];
  for(const k in R){const n=count(head,R[k].re);if(n)sc.push([k,n])}
  if(!sc.length)return '';
  sc.sort((a,b)=>b[1]-a[1]);
  let ks=sc.filter(x=>x[1]>=Math.max(2,sc[0][1]*0.25)).map(x=>x[0]);
  if(!ks.length)ks=[sc[0][0]];
  if(ks.includes('video'))ks=ks.filter(k=>k!=='light');           // الإضاءة جوا دور المخرج
  ks=ks.slice(0,4);
  const ar=isAr(t);
  const names=ks.map(k=>R[k][ar?'ar':'en']);
  if(ar){const j=names.length>1?names.slice(0,-1).join('، و')+'، و'+names[names.length-1]:names[0];
   return 'أنت '+j+'، '+MARK_AR+'. نفّذ كل المطلوب تحت بدقة كاملة، وطلّع أحسن نتيجة ممكنة.\n\n'}
  const j=names.length>1?names.slice(0,-1).join(', ')+' and '+names[names.length-1]:names[0];
  return 'You are '+j+', '+MARK_EN+'. Follow every instruction below precisely and deliver the best possible result.\n\n'}
 function apply(t){if(typeof t!=='string'||!on()||HSROLE._raw||skip(t))return t;const l=line(t);return l?l+t:t}
 window.HSROLE={apply,line,on,_raw:0,
  /* تشغيل حاجة من غير دور (زي نسخ كابشن أو رد واتساب) */
  raw:async fn=>{HSROLE._raw++;try{return await fn()}finally{HSROLE._raw--}},
  set:v=>{try{localStorage.setItem(KEY,v?'1':'0')}catch(e){}},
  card:function(el){if(!el)return;const draw=()=>{const o=on();el.innerHTML='<b>🎭 دور الخبير العالمي في أول كل أمر</b><span>كل أمر بتنسخه أو تبعته بيبدأ بالدور المناسب: مصمم عالمي للصور، سيناريست للاسكريبت، مخرج ومدير تصوير وإضاءة للفيديو، مهندس صوت للموسيقى، مونتير للمونتاج. الكابشن والهاشتاجات مش بتتلمس.</span><label style="display:flex;gap:8px;align-items:center;margin-top:8px;font-size:15px"><input type="checkbox" id="roleTg" style="width:auto"'+(o?' checked':'')+'> '+(o?'شغّال ✓':'مقفول')+'</label>';
   el.querySelector('#roleTg').onchange=e=>{HSROLE.set(e.target.checked);draw()}};draw()}};
 /* نسخ */
 try{const cb=navigator.clipboard;if(cb&&cb.writeText){const w=cb.writeText.bind(cb);cb.writeText=t=>w(apply(t))}}catch(e){}
 /* نسخ احتياطي (execCommand) */
 try{const ex=document.execCommand.bind(document);document.execCommand=function(c,...a){if(String(c).toLowerCase()==='copy'&&on()&&!HSROLE._raw){const el=document.activeElement;if(el&&el.style&&el.style.opacity==='0'&&('value' in el)&&typeof el.value==='string'&&el.value){const v=apply(el.value);if(v!==el.value){el.value=v;try{el.select()}catch(_){}}}}return ex(c,...a)}}catch(e){}
 /* مشاركة لتطبيق */
 try{if(navigator.share){const sh=navigator.share.bind(navigator);navigator.share=d=>{if(d&&typeof d.text==='string')d=Object.assign({},d,{text:apply(d.text)});return sh(d)}}}catch(e){}
})();
