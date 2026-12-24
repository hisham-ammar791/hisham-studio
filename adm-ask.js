/* adm-ask.js — ✍️ «اطلب تعديل»: هشام يكتب طلبه بالعامية، والماكينة تنفّذه بالكود من غير إنترنت ولا ذكاء اصطناعي.
   كل طلب بيرجع بنتيجة صريحة: اتنفّذ، أو ليه لأ. ما بنقولش «تم» لحاجة ما اتغيّرتش. بيتحمّل بعد adm-voice.js */
(function(){
const A=window.ADM_PRO,S=window.ADM_SMART,F=window.ADM_FRAMES,{isPro,DIR,ART,CR,FAM}=A,DK=Object.keys(DIR);
const cl=(a,b,c)=>Math.max(b,Math.min(c,a)),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const N=s=>String(s||'').replace(/[\u064B-\u0652ـ*]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/\s+/g,' ').trim();
/* كلمة كاملة مع و/ف/ل/ب/ال والضمائر */
const w=l=>new RegExp('(?:^|[^\\u0621-\\u064A])[وف]?(?:لل|بال|ال|ل|ب)?(?:'+l+')(?:ه|ها|هم|ي|ك|نا)?(?![\\u0621-\\u064A])');
const COL=[['ابيض|بيضا|بيضاء','#ffffff','أبيض'],['اسود|سودا|سوداء','#16171b','أسود'],['احمر|حمرا|حمراء','#d62f2f','أحمر'],['ازرق|زرقا|زرقاء','#1f5fd6','أزرق'],['اخضر|خضرا|خضراء','#1f9d55','أخضر'],['اصفر|صفرا|صفراء','#ffd23f','أصفر'],['دهبي|ذهبي|دهبيه|ذهبيه','#e0a92e','دهبي'],['فضي|فضيه','#c3cad3','فضي'],['رمادي|رماديه|رصاصي','#7d8794','رمادي'],['وردي|ورديه|بمبي|بينك|روز','#f28ab2','وردي'],['بنفسجي|بنفسجيه|موف','#7b3fc4','بنفسجي'],['برتقالي|برتقاليه|برتقاني|اورانج','#f5822a','برتقالي'],['بني|بنيه','#7a4a2b','بني'],['بيج','#ead9bd','بيج'],['كحلي|كحليه','#1b3a6e','كحلي'],['سماوي|سماويه|لبني|لبنيه','#8fcdf5','سماوي'],['تركواز|تركوازي|فيروزي|فيروزيه','#1fb5b0','فيروزي'],['نبيتي|نبيتيه|عنابي','#74203a','نبيتي'],['زيتي|زيتيه|زيتوني','#66702e','زيتي'],['نعناعي|منت','#8fd3c4','نعناعي'],['مرجاني|كورال','#f4806a','مرجاني']].map(r=>[w(r[0]),r[1],r[2],r[0]]);
const mixc=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-t)+parseInt(b.substr(i,2),16)*t).toString(16).padStart(2,'0')).join('');
/* اللون المطلوب = آخر لون في الجملة («من أحمر لأزرق») */
function color(t){const h=t.match(/#[0-9a-f]{6}\b/i);if(h)return{c:h[0].toLowerCase(),n:h[0]};let b=null;COL.forEach(([r,c,n,l])=>{const m=[...t.matchAll(new RegExp(r.source,'g'))].pop();if(m&&(!b||m.index>b.i))b={i:m.index,c,n}});if(!b)return null;if(w('غامق|غامقه|غامج').test(t)){b.c=mixc(b.c,'#000000',.35);b.n+=' غامق'}else if(w('فاتح|فاتحه').test(t)){b.c=mixc(b.c,'#ffffff',.45);b.n+=' فاتح'}return b}
const RM=w('شيل|شيلي|امسح|احذف|الغي|الغ|بلاش|حذف|شال'),/* اتجاه المقاس: الفعل في الآخر هو المقصود، و«كبير أوي» لوحدها شكوى معناها صغّره */
dir=t=>{const v=(l)=>{let i=-1;for(const m of t.matchAll(new RegExp(w(l).source,'g')))i=m.index;return i},u=v('كبر|كبري|تكبير|اكبر|زود'),d=v('صغر|صغري|تصغير|اصغر|قلل');if(u>=0||d>=0)return u>d?1:-1;if(w('كبير|كبيره').test(t))return/اوي|قوي|جدا|زياده|وحش|مش مظبوط|مش حلو/.test(t)?-1:1;if(w('صغير|صغيره').test(t))return/اوي|قوي|جدا|زياده|وحش|مش مظبوط|مش حلو/.test(t)?1:-1;return DIM.test(t)?1:0},DIM=/مش باين|مش واضح|مش ظاهر|مش مقري|مش بيتقري|يبان|تبان|اوضح|باهت/;
const ORD={'اول':1,'الاول':1,'تاني':2,'التاني':2,'الثاني':2,'تالت':3,'التالت':3,'الثالث':3,'رابع':4,'الرابع':4,'خامس':5,'الخامس':5,'سادس':6,'السادس':6,'سابع':7,'السابع':7};
const FONTS=[['بالو','Baloo Bhaijaan 2','بالو'],['مسيري','El Messiri','المسيري'],['ريدكس','Readex Pro','ريدكس'],['اسكندريه','Alexandria','إسكندرية'],['قاهره|كايرو','Cairo','القاهرة']].map(r=>[w(r[0]),r[1],r[2]]);
const STY=[['ليل|سينمائي|سينما|غامض','noir'],['ورق|ورقي|مقصوص','paper'],['زجاج|زجاجي','glass'],['زخرفه|زخارف|اسلامي|تراثي','girih'],['بوستر|جريء|جريئ','swiss'],['ستوديو|استوديو','studio']].map(r=>[w(r[0]),r[1]]);
const FRM=[['موبايل|تليفون','phone'],['لوحه|بيلبورد|يافطه','billboard'],['سينما','cinema'],['فاترينه|محل','shop'],['اوتوبيس|محطه','bus'],['تلفزيون|تليفزيون','tv'],['متحف','museum'],['جرنان|جريده','news'],['بولارويد|صور فوريه','polaroid'],['كتاب','book'],['شريط فيلم','film'],['ستوري','story']].map(r=>[w(r[0]),r[1]]);
const ok=t=>({ok:1,t}),no=t=>({ok:0,t});
const pro=()=>P.scenes.some(isPro),near=(a,b)=>{const v=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)),p=v(a),q=v(b);return Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])<55};
const set=o=>{P.pro=Object.assign({},P.pro,o)},redo=()=>{P.scenes.forEach(s=>{if(isPro(s))s.content=extract(s)});A.relayAll(true)};
const base=()=>{const q=A.curPal(),u=A.isCu()?P.pro.cu:null;return{bg:q.bg,acc:u&&u.x?u.acc:P.pro.d==='studio'?q.k||q.e:q.acc,ink:u?u.ink||'':'',f:0,x:1}};
const cols=o=>{A.setCu(Object.assign(base(),o),true);P.cPin=1};
const PRO='ده بيشتغل على الإعلان الاحترافي بس، مش على النوع ده. جرّب «② الشكل».';
/* الرسمة اللي يقصدها: بالاسم، أو «الرسمة» = اللي ظاهرة */
const shown=()=>[...new Set(P.scenes.filter(isPro).flatMap(s=>(s.layers||[]).filter(l=>l.type==='art'&&!l.hidden&&!l.imgId&&ART[l.art]).map(l=>l.art)))];
const EX={phone:'موبايل|تليفون',door:'باب',tag:'تاج|تيكت',clock:'ساعه',heart:'قلب',shield:'درع',pin:'علامه المكان|دبوس',clip:'ورقه|نوته',cal:'نتيجه|تقويم|كالندر',thermo:'ترمومتر',moon:'قمر|هلال',drop:'نقطه|قطره',scooter:'سكوتر|موتوسيكل|موتسيكل',bottle:'علبه|ازازه|زجاجه',jar:'برطمان|علبه',tooth:'ضرس|سنه|سن|اسنان|ضروس',cup:'كوبايه|فنجان|مج',cloche:'طبق|صينيه',orbit:'كوره|كره|دايره',bag:'شنطه|كيس',glasses:'نظاره|نضاره'};
const bare=s=>COL.reduce((a,x)=>a.replace(new RegExp(x[0].source,'g'),' '),s);
function which(t,raw){t=bare(t);raw=t;const sh=shown(),hit=k=>EX[k]&&w(EX[k]).test(t)||(ADM_ART.CATS.find(c=>c.k===k)||{r:/$^/}).r.test(raw);return sh.find(hit)||Object.keys(ART).find(hit)||''}
function artColor(t,raw,named){if(!pro())return no(PRO);const sh=shown(),k=named||sh[0];if(!k)return no(A.prods().length?'الإعلان فيه صورة حقيقية مش رسمة، وألوان الصور ما بتتغيّرش من هنا.':'مفيش رسمة ظاهرة في الإعلان.');if(!sh.includes(k)&&!(P.scenes.some(s=>s.layout==='pro_end')&&!P.brand.logoId))return no('رسمة «'+ART[k].n+'» مش ظاهرة في الإعلان ده. الظاهر: '+(sh.map(x=>ART[x].n).join('، ')||'مفيش رسومات')+'.');
 const m=A.artMain(k);if(!m)return no('رسمة «'+ART[k].n+'» ألوانها ثابتة ومش بتتغيّر.');const q=A.curPal(),old=(P.pro.ac||{})[k]||q[m];let c=color(t),auto='';
 if(!c){const L=COL.filter(x=>!near(x[1],old)&&CR(x[1],q.bg)>=1.8).sort((a,b)=>CR(b[1],q.bg)-CR(a[1],q.bg)),pick=[...L.filter(x=>[q.acc,q.e,q.m].some(z=>z&&/^#/.test(z)&&near(x[1],z))),...L][DIM.test(t)?0:Math.min(1,L.length-1)]||L[0];c={c:pick[1],n:pick[2]};auto=' (إنت ما حددتش لون، فاخترته يبان على الخلفية. لو عايز غيره اكتب اسمه)'}
 set({ac:Object.assign({},P.pro.ac,{[k]:c.c})});return ok('«'+ART[k].n+'» بقى '+c.n+auto+(CR(c.c,q.bg)<1.35?'. ⚠️ قريب من لون الخلفية وممكن ما يبانش':''))}
/* «الشعار شكله وحش»: كل مرة خطوة أقوى. ① شيل الخلفية مع نور خفيف ② من غير أي توهّج ③ الشعار الأصلي في كارت بحواف ناعمة */
const UGLY=/وحش|مش حلو|مش عاجب|مش مظبوط|مش نضيف|مش احتراف|باحتراف|احترافي|مقرف|سيء|سيئ|بشع|بقع|بقعه|سواد|محروق|مشوه|مقطع|نضف|نظف|ظبط|اظبط|اضبط|صلح|حسن/;
function fixLogo(im,o){const z=Math.max(1,o.size),big=z!==o.size?' ورجّعته لحجمه الطبيعي':'',more=' لو لسه مش عاجبك اطلبها تاني وهجرّب حل أقوى.';
 if(!o.cut&&o.fx!==3||o.cut===true&&o.plate==='white'){A.setLogo({cut:true,plate:'auto',size:z,fx:1});if(!A.logoIm(im,true).solid)return ok('شلت خلفية الشعار ونضّفت حوافه'+big+'.'+more)}
 if(o.cut!=='x'&&o.fx!==3){const q=A.logoIm(im,'x');if(!q.solid&&q.dark){A.setLogo({cut:'x',plate:'auto',size:z,fx:2});return ok('نضّفت الشعار من أي سواد أو توهّج حواليه'+big+'.'+more)}}
 if(o.fx!==3){A.setLogo({cut:false,plate:'none',size:z,fx:3});return ok('حطيت الشعار بخلفيته الأصلية في كارت بحواف ناعمة'+big+'. لو عايزه من غير خلفية اكتب «الشعار بدون خلفية».')}
 return no('جرّبت كل الحلول على الملف ده. ارفع الشعار PNG شفاف من المصمم، وهيطلع أنضف.')}
function doLogo(t){const im=P.brand.logoId&&IMGS[P.brand.logoId];if(!im)return no('مفيش شعار مرفوع. ارفعه الأول وبعدين اطلب.');const o=A.LG();
 if(/خلفي|شفاف|مفرغ/.test(t)){if(w('ابيض|بيضا|بيضاء').test(t)&&!/(من غير|بدون|شيل|بلاش)/.test(t)){A.setLogo({plate:'white'});return ok('حطيت خلفية بيضا ورا الشعار')}
  const q=A.logoIm(im,true);A.setLogo({cut:true,plate:'none',fx:0});if(q.solid)return no('خلفية الشعار مش لون واحد سادة، فما اتشالتش. ارفع نسخة PNG شفافة.');const bg=A.curPal().bg,bad=q.px.length?q.px.filter(h=>CR(h,bg)<1.75).length/q.px.length:0;return ok('الشعار بقى من غير خلفية'+(bad>.3?'. ⚠️ جزء منه لونه قريب من خلفية الإعلان. لو مش باين اكتب «خلفية بيضا للشعار»':''))}
 if(UGLY.test(t)&&!dir(t)&&!/فوق|تحت|يمين|شمال|يسار|ختام/.test(t))return fixLogo(im,o);
 if(RM.test(t)){P.brand.logoId='';return ok('اتشال الشعار، واسم النشاط هيظهر مكانه')}
 if(/لون|الوان/.test(t)||color(t))return no('لون الشعار نفسه ما بغيّروش، عشان ده هوية صاحبه. ارفع نسخة باللون اللي عايزه.');
 if(dir(t)){const DW=dir(t)<0,z=cl(Math.round((o.size+(DW?-.3:.3))*10)/10,.6,1.9);if(z===o.size)return no('الشعار وصل لآخر حجم مسموح.');A.setLogo({size:z,plate:DIM.test(t)?'auto':o.plate});return ok(DW?'صغّرت الشعار':'كبّرت الشعار')}
 if(/ختام|اخر/.test(t)){A.setLogo({pos:'end'});return ok('الشعار هيظهر في الختام بس')}
 const v=/تحت/.test(t)?'b':/فوق/.test(t)?'t':o.pos[0]==='b'?'b':'t',h=/شمال|يسار/.test(t)?'l':/يمين/.test(t)?'r':/وسط|النص|نص/.test(t)?'c':'';if(h||/فوق|تحت/.test(t)){const p=v+(h||(o.pos==='end'?'r':o.pos[1]));A.setLogo({pos:p});return ok('نقلت الشعار '+(v==='b'?'تحت':'فوق')+' '+({l:'شمال',r:'يمين',c:'في الوسط'}[p[1]]))}
 return null}
const FLEX={'ا':'[اأإآ]','ه':'[هة]','ي':'[يى]'},flex=s=>new RegExp(N(s).split('').map(c=>c===' '?'\\s+':(FLEX[c]||c.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'))+'[\\u064B-\\u0652*]*').join(''),'g');
function swap(a,b){const r=flex(a);let n=0;const f=s=>typeof s==='string'?s.replace(r,()=>{n++;return b}).replace(/\s{2,}/g,' ').trim():s;P.scenes.forEach(s=>{const c=extract(s),z=n;['title','sub','num','before','after','cta'].forEach(k=>{if(c[k])c[k]=f(c[k])});if(c.items)c.items=c.items.map(f);if(n!==z){s.content=c;relayout(s,true)}});if(n){P.idea=String(P.idea||'').split('\n').map(l=>l.replace(r,b)).join('\n');$('idea').value=P.idea}return n?ok(b?'غيّرت «'+a+'» لـ«'+b+'» في '+n+' مكان':'شلت «'+a+'»'):no('مش لاقي «'+a+'» في كلام الإعلان. اكتبها زي ما هي ظاهرة.')}
const endSc=()=>P.scenes.find(s=>s.layout==='pro_end');
function endSet(k,v){const s=endSc();if(!s)return false;s.content=extract(s);s.content[k]=v;relayout(s,true);return true}
/* طلب واحد. بيرجع null لو مش مفهوم */
function one(raw){const t=N(raw);if(!t)return undefined;const c=color(t);let m;
 if(m=raw.match(/[«"“'](.+?)[»"”']\s*(?:ب|بـ|ل|لـ|إلى|الى|←|تبقى|يبقى)?\s*[«"“'](.+?)[»"”']/))return swap(m[1],m[2]);
 if(m=raw.match(/(?:غي?ّ?ر|بد?ّ?ل|استبدل)\s+(?:كلمة|كلمه|جملة|جمله)\s+(.+?)\s+(?:لـ|ل|إلى|الى|بـ|ب)\s*(.+)$/))return swap(m[1].trim(),m[2].trim());
 if((m=raw.match(/(?:شيل|امسح|احذف)\s+(?:كلمة|كلمه|جملة|جمله)\s+[«"“']?(.+?)[»"”']?$/)))return swap(m[1].trim(),'');
 if(w('شعار|لوجو|لوغو|اللوجو').test(t))return doLogo(t);
 if(w('مشهد|المشهد').test(t)){let i=(m=t.match(/(\d+)(?!\s*(?:ث|ثواني|ثانيه))/))?+m[1]:0;if(!i)for(const k in ORD)if(t.split(' ').includes(k))i=ORD[k];if(/اخير|الاخر/.test(t))i=P.scenes.length;if(!i)return no('اكتب رقم المشهد. مثال: «المشهد 2 أطول».');const s=P.scenes[i-1];if(!s)return no('مفيش مشهد رقم '+i+'. الإعلان '+P.scenes.length+' مشاهد.');
  if(RM.test(t)){if(P.scenes.length<2)return no('ده المشهد الوحيد.');P.scenes.splice(i-1,1);cur.scene=0;return ok('حذفت المشهد '+i)}
  const sec=t.match(/(\d+(?:\.\d+)?)\s*(?:ث|ثواني|ثانيه)/),up=/اطول|طول|ابطا|زود|بطا/.test(t),dn=/اقصر|قصر|اسرع|سرع|قلل/.test(t);if(sec||up||dn){const o=s.dur;s.dur=cl(sec?+sec[1]:o+(up?1:-1),1.2,12);s.durU=1;return s.dur===o?no('المشهد '+i+' مدته كده بالفعل.'):ok('المشهد '+i+' بقى '+s.dur.toFixed(1).replace('.0','')+' ث')}return null}
 const num=raw.match(/\+?[\d٠-٩][\d٠-٩\s-]{6,}[\d٠-٩]/);if(num&&w('رقم|تليفون|واتساب|واتس|موبايل|الرقم|نمره').test(t)){P.brand.phone=num[0].trim();P.phoneFor=P.biz||'';$('adPhone').value=P.brand.phone;return endSet('sub',P.brand.phone)?ok('حطيت الرقم '+P.brand.phone+' في الختام. راجعه'):ok('اتحفظ الرقم، وهيظهر في الختام لما تبني')}
 if(w('زرار|زر|دعوه').test(t)&&!w('بلاش').test(t)){if(c){if(!pro())return no(PRO);cols({acc:c.c});return ok('الزرار والكلمات البارزة بقوا '+c.n)}m=raw.match(/(?:اكتب(?:\s+(?:على|في|فى)\s+الزر(?:ار)?)?|خل[يى]ه?ا?|يبقى|تبقى|[:：])\s*[«"“']?([^«»"“”']{3,40})[»"”']?\s*$/);if(m)m[1]=m[1].replace(/^[\s:：]+/,'');if(m&&!/زر/.test(m[1])){P.ctaText=m[1].trim();$('adCta').value=P.ctaText;return endSet('cta',P.ctaText)?ok('الزرار بقى مكتوب عليه «'+P.ctaText+'»'):no('مفيش مشهد ختام فيه زرار.')}return no('اكتب الكلام الجديد كده: «اكتب على الزرار: احجز دلوقتي».')}
 if(w('موسيقي|مزيكا|الموسيقي').test(t)&&RM.test(t)){if(!AU.music)return no('مفيش موسيقى مرفوعة.');ADM_VOICE.drop('music');return ok('شلت الموسيقى (دي ما بترجعش بالتراجع)')}
 if(w('صوت|تعليق|راوي').test(t)&&RM.test(t)){if(!AU.voice)return no('مفيش تعليق صوتي مرفوع.');ADM_VOICE.drop('voice');return ok('شلت التعليق الصوتي (ده ما بيرجعش بالتراجع)')}
 if(/صور/.test(t)&&/خلفي/.test(t))return no('شيل خلفية صورة المنتج مش متاح هنا. ارفعها PNG شفافة، وهتظهر من غير خلفية.');
 const nm=/الوان/.test(t)?'':which(t,raw),pic=w('رسمه|الرسمه|رسم|الرسومات').test(t);
 if(w('خلفيه|الخلفيه|ارضيه').test(t)){if(!pro())return no(PRO);if(c){cols({bg:c.c});const q=A.curPal().bg;return ok('الخلفية بقت '+c.n+(near(q,c.c)?'':'، بس بدرجة قريبة'))}return nextFam('الخلفية والألوان')}
 if(w('اطار|برواز|فريم').test(t)||FRM.some(f=>f[0].test(t))&&/جوه|حطه|حطها|داخل|شكل/.test(t)){if(RM.test(t)||/من غير|بدون/.test(t)){if((P.frame||'none')==='none')return no('الإعلان من غير إطار أصلًا.');P.frame='none';P.frPin=1;return ok('شلت الإطار، والإعلان مالي الشاشة')}const f=FRM.find(f=>f[0].test(t));if(!f)return no('اكتب اسم الإطار. مثال: «حطه جوه تلفزيون».');P.frame=f[1];P.frameFx=F.ALL[f[1]].fx||'all';P.frPin=1;return ok('الإعلان بقى جوه «'+F.ALL[f[1]].n+'»'+(F.readable(f[1])?'':'. ⚠️ الكلام هيصغر فيه'))}
 if(w('كلام|الكلام|خط|الخط|عنوان|العنوان|كتابه|الكتابه|نص|النص|العناوين').test(t)&&!/لون.*(زرار|بارز)/.test(t)){if(!pro())return no(PRO);
  if(c){cols({ink:c.c});return ok('الكلام بقى '+c.n+(CR(c.c,A.curPal().bg)<3?'. ⚠️ قريب من الخلفية ومش هيتقري كويس':''))}
  if(dir(t)){const DW=dir(t)<0,o=P.pro.ts||1,z=cl(+(o+(DW?-.12:.15)).toFixed(2),.75,1.5),sz=()=>P.scenes.flatMap(s=>(s.layers||[]).filter(l=>l.role==='title'&&l.pro).map(l=>l.size)).join();const b4=sz();set({ts:z});if(DIM.test(t)&&A.isCu()&&P.pro.cu.ink)cols({ink:''});redo();if(sz()===b4){set({ts:o});redo();return no(DW?'العناوين وصلت لأصغر حجم مقروء.':'العناوين واخدة أكبر مساحة ممكنة. قصّر الجملة عشان تكبر.')}return ok(DW?'صغّرت العناوين':'كبّرت العناوين'+(DIM.test(t)?'، ولونها بقى الأوضح على الخلفية':''))}
  const f=FONTS.find(x=>x[0].test(t));if(f||/غير|بدل|خط/.test(t)){const cu0=P.pro.fnt||DIR[P.pro.d].font,g=f||FONTS[(FONTS.findIndex(x=>x[1]===cu0)+1)%FONTS.length];set({fnt:g[1]});return ok('الخط بقى «'+g[2]+'»')}return null}
 if(nm&&(c||/لون/.test(t)||DIM.test(t)))return artColor(t,raw,nm);
 if(pic&&(c||/لون/.test(t)||DIM.test(t)))return artColor(t,raw,'');
 if((nm||pic)&&dir(t)){if(!pro())return no(PRO);const DW=dir(t)<0,o=P.pro.as||1,z=cl(+(o+(DW?-.15:.15)).toFixed(2),.7,1.3);if(z===o)return no('الرسمة وصلت لآخر حجم مسموح.');set({as:z});return ok(DW?'صغّرت الرسمة':'كبّرت الرسمة')}
 if(pic&&RM.test(t))return no('الإعلان محتاج رسمة أو صورة عشان ما يبقاش فاضي. ارفع صورة منتجك وهتاخد مكانها.');
 if(pic&&/غير|بدل|حط|خلي/.test(t)){if(!pro())return no(PRO);const k=nm&&ADM_ART.CATS.some(q=>q.k===nm)?nm:'';if(!k){setTimeout(S.artPick,60);return ok('فتحتلك الرسومات، اختار منها')}P.prod=k;S.fixArts(true);return ok('الرسمة بقت «'+ART[k].n+'»')}
 if(w('بارز|البارز|المهمه').test(t)&&c){if(!pro())return no(PRO);cols({acc:c.c});return ok('اللون البارز بقى '+c.n)}
 if(w('مربع').test(t))return ratio('1:1','مربع');if(w('عرضي|بالعرض|يوتيوب').test(t))return ratio('16:9','عرضي');if(w('طولي|بالطول|ريلز|ستوري').test(t))return ratio('9:16','طولي');
 if(/اسلوب|ستايل|استايل/.test(t)||STY.some(s=>s[0].test(t))&&/خلي|غير|عايز/.test(t)){if(!pro())return no(PRO);const s=STY.find(s=>s[0].test(t)),d=s?s[1]:DK[(DK.indexOf(P.pro.d)+1)%DK.length];if(d===P.pro.d)return no('الأسلوب «'+DIR[d].n+'» شغال بالفعل.');A.applyPro({d,rc:0});P.cPin=1;return ok('الأسلوب بقى «'+DIR[d].n+'»')}
 if(w('حركه|الحركه|انتقالات').test(t)){const k=/هاد|اهد|بسيط|ناعم/.test(t)?'calm':/سريع|حماس|اسرع/.test(t)?'hot':'cine';S.setMotion(k,true);P.moPin=1;return ok('الحركة بقت '+S.MO[k][0])}
 if(/اسرع|سرع|ابطا|بطا|اقصر|اطول|سريع|بطيء|بطئ/.test(t)){if(AU.voice)return no('المشاهد متظبطة على التعليق الصوتي. غيّر التسجيل الأول.');const up=/ابطا|بطا|اطول/.test(t)&&!/قوي بطي/.test(t)||/سريع (?:قوي|اوي|جدا)/.test(t),b4=P.scenes.reduce((a,s)=>a+s.dur,0);P.scenes.forEach(s=>{s.dur=cl(Math.round(s.dur*(up?1.2:.85)*10)/10,1.4,12);s.durU=1});const d=P.scenes.reduce((a,s)=>a+s.dur,0);return ok('المدة بقت '+d.toFixed(1)+' ث (كانت '+b4.toFixed(1)+')')}
 if(/لون|الوان/.test(t)||c){if(!pro())return no(PRO);const f=Object.entries(FAM).find(([,v])=>w(N(v[0])).test(t));if(f){A.applyPro(A.famPro(f[0]));P.cPin=1;return ok('الألوان بقت «'+f[1][0]+'»')}if(c)return no('عايز '+c.n+' لإيه بالظبط: الخلفية، الكلام، الزرار، ولا الرسمة؟');return nextFam('الألوان')}
 return null}
function nextFam(n){const k=Object.keys(FAM),i=k.indexOf(P.pro.fam),f=k[(i+1)%k.length];A.applyPro(Object.assign({rc:0},A.famPro(f)));P.cPin=1;return ok(n+' بقت «'+FAM[f][0]+'». لو عايز لون معيّن اكتب اسمه')}
function ratio(r,n){if(P.ratio===r)return no('الإعلان '+n+' بالفعل.');$('ratio').value=r;$('ratio').dispatchEvent(new Event('change'));return ok('المقاس بقى '+n)}
/* تقسيم: سطر، فاصلة، أو «و» قبل فعل. الكلام بين علامتي تنصيص ما بيتقسمش */
const VB='غير|غيّر|شيل|كبر|كبّر|صغر|صغّر|خلي|خلّي|حط|امسح|احذف|انقل|زود|بدل|بدّل|اكتب|سرع|سرّع|بطأ|اعمل';
function split(s){const q=[];let x=String(s).replace(/[«"“][^»"”\n]*[»"”]/g,m=>{q.push(m);return'\u0001'+(q.length-1)+'\u0002'});return x.split(new RegExp('\\n+|[،,؛;]|\\.(?=\\s|$)|\\s+(?:وبعدين|وكمان|كمان)\\s+|\\s+و(?=(?:'+VB+')(?:ه|ها)?(?:\\s|$))')).map(p=>p.replace(/\u0001(\d+)\u0002/g,(m,i)=>q[i]).trim()).filter(p=>N(p).length>2&&!/^و?(?:غيره|غيرها|كده|شكرا|لو سمحت|من فضلك|الخ)$/.test(N(p)))}
function run(text){const L=split(text);if(!L.length)return[];pushUndo();const pu=pushUndo;pushUndo=()=>{};const R=[];let topic='';
 try{L.forEach(r=>{let z;try{z=one(r);/* «من غير خلفية» بعد «الشعار…» يقصد نفس الحاجة */if(!z&&topic)z=one(topic+' '+r)}catch(e){z=no('حصل خطأ في التنفيذ: '+e.message)}const m=N(r).match(/(?:ال|لل)(شعار|لوجو|خلفيه|كلام|عنوان|زرار|رسمه)/);if(m)topic='ال'+m[1];R.push(Object.assign({r},z||{ok:0,un:1,t:'مش فاهم الطلب ده'}))})}finally{pushUndo=pu}
 if(R.some(x=>x.ok)){redo();if(cur.scene>=P.scenes.length)cur.scene=0;cur.layer=null;rebuildAll();A.panel();save()}else{undoStack.pop();updateUndoUI()}return R}
/* ===== الواجهة ===== */
const box=document.createElement('div');box.id='askBox';box.style.cssText='border:1px solid #2fd3a4;border-radius:12px;padding:10px;margin:8px 0;display:flex;flex-direction:column;gap:8px';
box.innerHTML='<div style="font-weight:800;font-size:15px">✍️ اطلب تعديل</div><textarea id="askTxt" rows="3" placeholder="مثال: الشعار بدون خلفية، غير لون الضرس لأزرق" aria-label="اكتب التعديل اللي عايزه"></textarea><div class="btns"><button id="askGo" style="flex:2;background:#2fd3a4;color:#06251c;border-color:#2fd3a4;font-weight:800">نفّذ</button><button id="askUndo" style="flex:1" hidden>↶ رجّعه</button></div><div id="askOut" role="status" style="display:flex;flex-direction:column;gap:5px;font-size:14px"></div><details><summary style="cursor:pointer;font-size:13px">أقدر أعمل إيه؟</summary><div class="m" id="askEx" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:7px"></div></details>';
$('quick').before(box);
['الشعار شكله وحش، ظبطه','الشعار بدون خلفية','كبّر الشعار','الشعار تحت شمال','غير لون الرسمة لأزرق','كبّر الرسمة','الخلفية كحلي','لون الكلام أبيض','الزرار أصفر','كبّر الكلام','غير الخط','المشهد 2 أطول','احذف المشهد 3','غير كلمة «القديمة» لـ «الجديدة»','اكتب على الزرار: احجز دلوقتي','الإعلان أسرع','غير الأسلوب','خليه مربع','شيل الإطار'].forEach(s=>{const b=document.createElement('button');b.className='sm';b.textContent=s;b.onclick=()=>{const e=$('askTxt');e.value=(e.value.trim()?e.value.trim()+'\n':'')+s;e.focus()};$('askEx').appendChild(b)});
$('askGo').onclick=()=>{const v=$('askTxt').value.trim(),o=$('askOut');if(!v){$('askTxt').focus();return}if(!P.scenes.length){o.textContent='ابنِ الإعلان الأول من «① الفكرة»، وبعدها اطلب التعديل.';return}
 const R=run(v),un=R.filter(x=>!x.ok);o.innerHTML=R.length?R.map(x=>`<div>${x.ok?'✅':'⚠️'} ${x.un?'<b>'+esc(x.r)+'</b>: مش فاهم الطلب ده. جرّب صيغة من «أقدر أعمل إيه؟»':esc(x.t)}</div>`).join(''):'اكتب طلب واحد على الأقل.';$('askUndo').hidden=!R.some(x=>x.ok);
 $('askTxt').value=un.map(x=>x.r).join('\n');if(un.some(x=>x.un)){const b=document.createElement('button');b.className='sm';b.textContent='📋 انسخ الطلب عشان تبعته لـ Claude';b.onclick=async()=>{const s='في ماكينة الإعلانات ('+(P.biz||'')+'، نوع '+P.mode+'، أسلوب '+((P.pro||{}).d||'')+') عايز أضيف طلب مش مدعوم: '+un.filter(x=>x.un).map(x=>x.r).join('، ');try{await navigator.clipboard.writeText(s);toast('اتنسخ ✓')}catch(e){prompt('انسخ:',s)}};o.appendChild(b)}};
$('askUndo').onclick=()=>{$('btnUndo').click();$('askUndo').hidden=true;$('askOut').textContent='رجّعت آخر تعديل.'};
window.ADM_ASK={run,split,one};
})();
