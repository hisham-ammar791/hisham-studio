/* scheme.js — 📐 السكيم الموحّد لكل برومبتات الفيديو والصور: خانات ثابتة، كل فعل في سطر، قطع قبل التلامس وتكملة بعده،
   وأي حاجة مش واضحة بتتسأل قبل النسخ بدل ما الذكاء الاصطناعي يخمّنها. الأساس للكل، وجزء الصفحات (فيلم/إعلان/أغنية/وثائقي) بيشتغل لو PR موجودة. */
(function(){
const C=window.CORE,X=C.sch={},esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const one=t=>String(t||'').replace(/\s*\n+\s*/g,' / ').replace(/\s+/g,' ').trim(),blank=v=>{v=String(v||'').trim();return !v||/^[؟?…\-–—.\s]+$/.test(v)?'':v};
/* ---------- القوايم ---------- [المفتاح، الاسم، الإنجليزي، كلمات بتدل عليه] (الأدق الأول) */
X.SIZE=[['xc','قريبة جدًا (تفصيلة)','extreme close-up of one detail',/قريبة?\s*(جدا|جدًا|اوي|أوي)|ماكرو|تفصيل|macro|extreme close/i],['mc','قريبة متوسطة (للصدر)','medium close-up, from the chest up',/قريبة?\s*متوسطة|متوسطة\s*قريبة|للصدر|medium close/i],['xw','واسعة جدًا','extreme wide shot, people small in the place',/واسعة?\s*(جدا|جدًا|اوي|أوي)|extreme wide/i],
['c','قريبة (الوش)','close-up, the face fills the frame',/قريب|كلوز|close/i],['m','متوسطة (للوسط)','medium shot, from the waist up',/متوسط|medium/i],['w','واسعة (الجسم كله والمكان)','wide shot, full bodies and the place visible',/واسع|عام[ةه]|كامل|wide|full/i]];
X.ANG=[['ots','من فوق الكتف','over-the-shoulder',/كتف|over.the.shoulder/i],['top','من فوق خالص','top-down overhead angle',/من فوق خالص|من السقف|راسي[ةه]|top.?down|overhead/i],['low','من تحت لفوق','low angle, looking up',/من تحت|منخفض|low angle/i],['high','من فوق لتحت','high angle, looking down',/من فوق|مرتفع|زاوي[ةه] عالي[ةه]|high angle/i],['pov','بعين الشخصية','point-of-view shot',/بعين|وجه[ةه] نظر|pov/i],['back','من ورا','from behind',/من (ورا|الخلف|خلف)|from behind/i],['q','ثلاثة أرباع','three-quarter front view, eye level',/ثلاث[ةه] [أا]رباع|three.?quarter|3\/4/i],['side','من الجنب','side view, eye level',/جانب|من الجنب|بروفايل|profile|side view/i],['front','من قدام','front view, eye level',/من قدام|أمامي|امامي|مستوى العين|front|eye.?level/i]];
X.POS=[['l','شمال الكادر','on the left of the frame'],['c','نص الكادر','in the center of the frame'],['r','يمين الكادر','on the right of the frame'],['fl','قدام شمال (قريب من الكاميرا)','in the foreground on the left, close to the camera'],['fr','قدام يمين (قريب من الكاميرا)','in the foreground on the right, close to the camera'],['b','ورا في العمق','in the background'],['o','بره الكادر','outside the frame, not visible']];
const by=(L,k)=>L.find(x=>x[0]===k)||null,find=(L,t)=>L.find(x=>x[3].test(String(t||'')))||null;X.by=by;X.find=find;
/* ---------- تقسيم الكلام لأفعال: كل فعل في سطر ---------- */
const NOTV=new Set('تحت تاني تانية تليفون تليفونه يمين يمينه يد يده ترابيزة تربيزة توتر يوم يومها بيت بيته بيضا بيضاء بين بينهم بينما بينه تماما تمامًا تلقائي تقريبا تقريبًا يعني تفاصيل تعبير تركيز تفكير تيشيرت تلت تتبع تقريب يسار يساره تذكرة تعب تحية تردد ياقة ياقته'.split(' ')),VB=w=>{w=String(w||'').replace(/[^\u0621-\u0652]/g,'');return /^(بي|بت|هي|هت|ي|ت)[\u0621-\u064A]{2,}$/.test(w)&&!NOTV.has(w)};
const verb1=f=>VB(f.split(/\s+/)[0]);
X.verb1=verb1;
const CAMF=/^(حرك[ةه] )?(ال)?كاميرا|^(ثابت[ةه]?|تقر[ّ]?ب( بطيء)?|تقريب|زووم|بان|تلت|تيلت|تتب[ّ]?ع|ابتعاد|لف[ّ]?[ةه] حوالين|دولي|رافع[ةه]|محمول[ةه])(\s|$)/;
X.split=function(t){t=String(t||'').replace(/\r/g,'').trim();if(!blank(t))return [];
 const a=t.split(/\n+|\s*\/\s*|\s*[؛;!]\s*|\.(?=\s|$)|(?:^|\s)[\d٠-٩]{1,2}\s*[).\-]\s+|\s+(?:ثم|وبعدين|وبعدها|وبعد كد[هة]|بعد كد[هة])\s+/),o=[];
 a.forEach(f=>{let cur='';f.split(/\s*[،,]\s*/).forEach(g=>{g=g.trim();if(!g)return;const w=g.split(/\s+/),starts=verb1(g)||/^و/.test(w[0])&&VB(w[0].slice(1))||w.length>2&&VB(w[1])||w.length>3&&VB(w[2]);if(cur&&!starts)cur+='، '+g;else{if(cur)o.push(cur);cur=g}});if(cur)o.push(cur)});
 const r=[];o.forEach(f=>{const w=f.split(/\s+/);let c=[];w.forEach((x,k)=>{if(k&&/^و/.test(x)&&VB(x.slice(1))){r.push(c.join(' '));c=[x.slice(1)]}else c.push(k?x:/^و/.test(x)&&VB(x.slice(1))?x.slice(1):x)});r.push(c.join(' '))});
 return r.map(x=>x.replace(/^[\s\-•:]+|[\s:،]+$/g,'')).filter(x=>x.length>1)};
/* تلامس: ضربة أو رمية على حد أو زقّة */
const HIT=/(^|\s)(و|ف)?(هي|بي|ي|هت|بت|ت)?(ضرب|لكم|صفع|لطش|ركل|شوط|رفس|زق|طعن|خبط|صطدم|نطح)(ه|ها|هم)?(\s|$)|بوكس|بالقلم|شلوت|(رمي|يحدف|بيحدف|تحدف|قذف)(ه|ها)?\s.*(على|علي|في وش|ناحي[ةه])\s/,NOHIT=/(ضرب|زق|خبط|يدفع)\S*\s+(على\s+)?(ال)?(باب|جرس|زرار|نار|كاونتر|مكتب|ترابيز[ةه]|رقم|كيبورد|حساب)/;
X.isHit=t=>{t=String(t||'').replace(/ى(?=\s|$)/g,m=>m);return HIT.test(t)&&!NOHIT.test(t)};
/* ---------- رمز ثابت لكل شخصية، عشان اسمها ما يتترجمش كل مرة بشكل ---------- */
const TT='عمو|عم|دكتور[ةه]?|د|[أا]ستاذ[ةه]?|حاج[ةه]?|طنط|خالو|مدام|[آا]نس[ةه]|مستر|مهندس[ةه]?|شيخ|كابتن',fz=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/[اأإآ]/g,'[اأإآ]').replace(/[هة]/g,'[هة]').replace(/[يىئ]/g,'[يىئ]').replace(/\s+/g,'\\s+');
X.tagger=function(chars){const R=[];chars.forEach((c,k)=>{const tag='CHAR'+(c.no||k+1),n=String(c.name||'').replace(/\(.*?\)/g,' ').replace(/[\/«»"]/g,' ').replace(/\s+/g,' ').trim();if(!n)return;const bare=n.replace(new RegExp('^(ال)?('+TT+')\\s+'),'').trim();
  const L=[n];if(bare!==n&&bare.length>1)L.push(bare);const f=bare.split(' ')[0];if(f&&f.length>2&&!L.includes(f)&&!chars.some(o=>o!==c&&String(o.name).includes(f)))L.push(f);
  L.forEach(x=>R.push([x.length,new RegExp('(^|[^\\u0600-\\u06FFA-Za-z])([وفبلك]?)(?:(?:ال)?(?:'+TT+')\\s+)?(?:ال)?'+fz(x)+'(?![\\u0621-\\u064AA-Za-z])','g'),tag]));
  const tt=(n.match(new RegExp('^(?:ال)?('+TT+')\\s'))||[])[1];if(tt&&tt.length>2&&!chars.some(o=>o!==c&&new RegExp('^(?:ال)?'+fz(tt)).test(String(o.name))))R.push([1,new RegExp('(^|[^\\u0600-\\u06FFA-Za-z])([وفبلك]?)(?:ل|ال)?'+fz(tt)+'(?![\\u0621-\\u064AA-Za-z])(?!\\s+CHAR)','g'),tag])});
 R.sort((a,b)=>b[0]-a[0]);const PX={'':'','و':'و ','ف':'ف ','ب':'بـ ','ل':'إلى ','ك':'زي '};
 return t=>R.reduce((s,[,rx,tag])=>s.replace(rx,(m,a,p)=>a+PX[p||'']+tag),String(t||''))};
/* سطور مرقمة، وكل سطر فيه مين بيعمل إيه. who = اللي مالوش فاعل واضح */
X.acts=function(frags,tag,tags){let sub=tags.length===1?tags[0]:'';const lost=[];return{L:frags.map(f=>{let t=one(tag(f)),w=t.split(' '),h=(w.slice(0,4).join(' ').match(/CHAR\d+/)||[])[0];if(h)sub=h;else if(verb1(t)){if(sub&&!new RegExp(sub+'(?!\\d)').test(t))t=sub+' '+t;else if(tags.length>1)lost.push(f)}return t.replace(/[.،]+$/,'')+'.'}),lost}};
/* ---------- كتابة اللقطة ---------- */
const row=(k,v)=>v?k+': '+v+'\n':'',num=L=>L.map((x,k)=>(k+1)+'. '+x).join('\n');
X.block=function(m,no,t0,t1){return `SHOT ${no}${t1!=null?` (${t0}-${t1}s)`:''}\n`+row('SCENE',m.scene)+row('SIZE',m.size)+row('ANGLE',m.angle)+row('FRAME',m.frame)+row('LENS',m.lens)+row('MOVE',m.move)+row('CAMERA NOTE',m.camNote)+row('LIGHT IN THIS SHOT',m.light)+row('EMOTION',m.emo)+row('LOOK',m.gaze)+row('START',m.start)+(m.acts&&m.acts.length?'ACTION (one at a time, in this order):\n'+num(m.acts)+'\n':'')+row('SECONDARY',m.sec)+row('BACKGROUND MOTION',m.env)+row('END',m.end)+
 (m.say&&m.say.length?(m.sayHead||'DIALOGUE (Egyptian Arabic, spoken exactly as written, only the named speaker moves their lips)')+':\n'+m.say.join('\n')+'\n':m.noSay||'DIALOGUE: none. Nobody speaks, mouths stay closed.\n')+row('SOUND',m.sound)+row('DIRECTOR ANSWERS',m.ans)+row('NOT IN THIS SHOT',m.not)};
X.RULES=o=>`[RULES]\n- Follow the lines above exactly. Anything not written stays still and unchanged: do not invent actions, people, objects, words or camera moves.\n- One action at a time, in the numbered order. Do not merge, skip or repeat actions.\n- Same faces, ages, hair, clothes, place, light and left/right positions from the first frame to the last${o&&o.chg?', except the change written above':''}.\n${o&&o.crowd?'':'- Only the people listed here. No extra or duplicated people.\n'}- Any hit, push or thrown object is cut just before contact and continues just after it. The contact itself is heard, never shown.\n- Natural hands with five fingers, natural faces, natural physics.\nAVOID: on-screen text, captions, letters, logos, watermark, morphing, flicker, extra limbs, distorted hands or faces, changed clothes${o&&o.one?', cuts inside the shot':''}.`;
X.CUTB='cut just before contact, nobody and nothing has touched yet';X.CUTA='a split second after the contact, which is not shown';
/* نص ثابت بيدخل في أي طلب «اكتبلي برومبت فيديو» */
C.SCHREQ=`WRITE EVERY VIDEO PROMPT IN EXACTLY THIS SCHEME, in English, one item per line:
[FORMAT] duration, aspect ratio, real-time speed
[STYLE] ...
[CAST + WARDROBE] one line per person: name, fixed look, clothes
[PLACE] ...
[LIGHT] source, direction, color
[PROPS] who holds what
SHOT 1 (0-4s)
SIZE: / ANGLE: / FRAME: who is left, right, front, back / LENS: / MOVE: one camera move only
EMOTION: each person / LOOK: who looks at whom
START: opening pose
ACTION: numbered lines, ONE action per line, each line starts with who does it
END: closing pose
DIALOGUE: name: "exact words in the original language" (only the speaker's lips move), or none
SOUND: ...
[RULES] nothing that is not written may happen; no extra people; same faces, clothes, place, light and left/right positions; no on-screen text.
CONTACT RULE: any hit, push or thrown object is cut just before contact (END: cut before contact), and the next shot starts just after it.
DO NOT GUESS: if anything is unclear (who looks at whom, who stands where, clothes, emotion, who speaks), do not write the prompt yet. Ask me short numbered questions in Egyptian Arabic first, then write it after my answers.`;
/* صيغة السكيم اللي بتتطلب من شات التقسيم */
X.FMT=KIND=>`\n\n📐 سكيم اللقطة (إلزامي): زوّد السطور دي تحت كل لقطة، كل خانة في سطر واحد:
الشخصيات في الكادر: الأسماء، أو «مفيش»
حجم اللقطة: واحد من (${X.SIZE.map(x=>x[1]).join(' / ')})
زاوية الكاميرا: واحد من (${X.ANG.map(x=>x[1]).join(' / ')})
مكان كل شخصية: الاسم: واحد من (${X.POS.map(x=>x[1]).join(' / ')})، وافصل بفاصلة
النظرات: الاسم: بيبص لمين أو على إيه
${KIND==='film'?'':'إحساس كل شخصية: الاسم: إحساس واحد\nحركة الكاميرا: اختيار واحد بالظبط من ('+(C.DMOVES||[]).filter(x=>x[0]).map(x=>x[1]).join(' / ')+')\nالعدسة: اختيار واحد بالظبط من ('+(C.DLENS||[]).filter(x=>x[0]).map(x=>x[1]).join(' / ')+')\n'}الأفعال: 1) الاسم + فعل واحد 2) الاسم + فعل واحد
${KIND==='film'?'':'وضع البداية: ...\nوضع النهاية: ...\nالأغراض: مين ماسك إيه\nالصوت: المؤثرات\n'}التلامس: قبل / بعد / بدون
أسئلة لهشام: أي حاجة مش مذكورة في النص ومحتاجة قراره، أو «مفيش»
قواعد السكيم:
- كل رقم في «الأفعال» فعل واحد بس، وبيبدأ باسم اللي بيعمله. فعلين في الثانية ونص ممنوع.
- أي تلامس (ضربة، زقّة، حاجة بتترمي على حد) لازم يبقى لقطتين: الأولى «التلامس: قبل» وتقف قبل اللمسة، والتانية «التلامس: بعد» وتبدأ بعدها بلحظة.
- حجم اللقطة والزاوية اختيارك كمخرج. لكن مين بيبص لمين، والإحساس، ومكان الشخصيات، واللبس: خدهم من النص بس. لو مش واضحين اكتب «؟» وحط السؤال في «أسئلة لهشام»، وما تخمّنش.
- اللي على يمين الكادر يفضل على اليمين طول المشهد.`;
/* ---------- نافذة ---------- */
X.sheet=function(html,cls){const old=document.getElementById('schSh');if(old)old.remove();const o=document.createElement('div');o.id='schSh';o.style.cssText='position:fixed;inset:0;z-index:99;background:#000c;display:flex;align-items:flex-end';o.innerHTML=`<div role="dialog" aria-modal="true" style="background:#0f172a;border:1px solid ${cls||'#38bdf8'};border-radius:16px 16px 0 0;width:100%;max-height:88vh;overflow:auto;padding:14px;color:#fff;box-sizing:border-box">${html}</div>`;document.body.appendChild(o);return o};
/* 🇪🇬 نفس البرومبت اللي هيتبعت، معروض بالعربي للمراجعة. بيتقري من النص نفسه، فاللي هشام يوافق عليه هو اللي بيتبعت */
const LBA={SCENE:'المشهد',SIZE:'حجم اللقطة',ANGLE:'الزاوية',FRAME:'الأماكن',LENS:'العدسة',MOVE:'حركة الكاميرا','CAMERA NOTE':'ملاحظة كاميرا','LIGHT IN THIS SHOT':'إضاءة اللقطة',EMOTION:'الإحساس',LOOK:'النظرات',START:'البداية',SECONDARY:'حركات ثانوية','BACKGROUND MOTION':'حركة الخلفية',END:'النهاية',SOUND:'الصوت','DIRECTOR ANSWERS':'إجاباتك','NOT IN THIS SHOT':'ممنوع في اللقطة','WARDROBE CHANGE (intentional, wins over the references)':'تغيير مقصود في الشكل',VIEW:'اتجاه الكاميرا في المكان',BACKGROUND:'الخلفية'},
HDA={FORMAT:'المدة والمقاس',STYLE:'الستايل','CAST + WARDROBE':'الشخصيات واللبس',PLACE:'المكان',LIGHT:'الإضاءة',PROPS:'الأغراض',PRODUCT:'المنتج','APPROVED LOOK':'الشكل المعتمد',CONTINUITY:'الاستمرارية',REFERENCES:'الصور المرجعية'};
let DIC=null;const dic=()=>DIC||(DIC=[...X.SIZE,...X.ANG,...X.POS,...(C.DMOVES||[]),...(C.DLENS||[]),...(C.DEMO||[])].filter(x=>x[0]&&x[2]).map(x=>[x[2],x[1]]).concat([
 ['ACTION (one at a time, in this order):','الأفعال بالترتيب:'],['DIALOGUE: none. Nobody speaks, mouths stay closed.','الحوار: مفيش، محدش بيتكلم'],['DIALOGUE (Egyptian Arabic, spoken exactly as written, only the named speaker moves their lips):','الحوار:'],['SUNG LINE (exact words in the original language; the visible singer lip-syncs only if they are written as singing):','الغنا:'],
 [X.CUTB,'تقف قبل التلامس بلحظة'],[X.CUTA,'تبدأ بعد التلامس بلحظة، والتلامس نفسه مش باين'],['the impact is heard exactly on the cut','الضربة بتتسمع على القطع'],['The impact is heard exactly on the cut','الضربة بتتسمع على القطع'],['. This one move only, slow and even','، حركة واحدة بس وبهدوء'],['static camera, no pan, tilt, zoom or shake','ثابتة تمامًا'],
 ['is the main subject','هو الأساسي في الكادر'],['comes into the frame during the shot','يدخل الكادر أثناء اللقطة'],['looks at the camera','بيبص للكاميرا'],['looks straight ahead','بيبص قدامه'],['looks down at what is in their hands','بيبص على اللي في إيده'],['looks at','بيبص لـ'],['is sitting','قاعد'],
 ['one continuous take','لقطة واحدة متصلة'],['shots with clean cuts','لقطات بينها قطع'],['seconds in total','ثانية'],['exactly','بالظبط'],['seconds','ثواني'],['real-time speed','سرعة طبيعية'],['vertical 9:16','طولي 9:16'],['vertical 4:5','طولي 4:5'],['horizontal 16:9','عرضي 16:9'],['square 1:1','مربع 1:1'],
 ['same art style as the attached reference images','نفس ستايل الصور المرفقة'],['same as the attached references','زي الصور المرفقة'],['exactly as in the attached reference image','زي صورته المرفقة بالظبط'],['exactly the light of the attached place image','زي صورة المكان بالظبط'],['DIRECTOR NOTE (TOP PRIORITY, WINS OVER EVERYTHING):','⚠️ رأيك (أولوية أولى):'],['NEVER CHANGES:','🔒 ثوابت:'],['IDENTITY (EXACT WORDS):','🧬 وصف الهوية:'],['. The clothes written here replace the clothes in the reference image','. اللبس المكتوب هنا بيغلب لبس الصورة المرجعية'],['Clothes: as in the attached reference image, with only this change:','اللبس: زي صورته المرفقة، والتغيير ده بس:'],['Not wearing here:','من غير:'],['as in the attached reference image','زي صورته المرفقة'],['Clothes:','اللبس:'],['Others:','شخصيات تانية:'],['Wardrobe here:','اللبس هنا:'],
 ['every piece of furniture and decor keeps its place, shape and size','ثابتة زي ما هي'],['except this intended change:','ما عدا:'],['Brand look:','شكل البراند:'],['Brand colors go on decor and signs only, never on clothes','ألوان البراند للديكور بس مش للبس'],
 ['The attached first image is the last frame of the previous shot. Start exactly from it: same positions, pose, framing and light.','تبدأ من آخر كادر في اللقطة اللي قبلها'],['CONTINUITY LOCK: the very first frame is identical to the attached frame. Only the motion continues.','استمرارية تامة من أول كادر'],['Follow the attached framing reference for where people and furniture stand.','الأماكن زي مرجع الكادر المرفق'],['Same screen direction as the previous shot (180-degree rule).','نفس الاتجاه على الشاشة زي اللقطة اللي قبلها'],
 ['falls to the ground','يقع على الأرض'],['jolts back from the impact','يتهز لورا من الضربة'],['keeps moving:','لسه مكمّل:'],['already in motion:','الحركة شغالة من الأول:'],['the movement is still going:','الحركة لسه مكمّلة:'],['the action continues','الحركة مكمّلة'],['(off-screen voice, nobody on screen moves their lips)','(من بره الصورة)'],['NARRATOR','الراوي'],['SINGER','المغني'],['SPEAKER','المتكلم'],[' the place',' المكان'],[' says:',' يقول:'],[' sings:',' يغني:'],
 ['smooth tracking shot, following the subject at a steady distance','بتتابع الشخصية بهدوء'],['tracking shot from behind the subject','ماشية ورا الشخصية'],['slow zoom in to the face','زووم بطيء على الوش'],['slow zoom out to reveal the place','زووم لبره يبيّن المكان'],['slow, steady push-in','تقرّب بطيء'],['slow pan from one person to the other','تلف من واحد للتاني'],['handheld, subtle natural shake','محمولة بهزة خفيفة'],['handheld at eye height, very subtle','محمولة بعين الشخصية'],['in the background','ورا'],['in the foreground','قدام'],
 [' shots',' لقطات'],[' shot',' لقطة'],['Shot ','لقطة '],[' of ',' من ']]).sort((a,b)=>b[0].length-a[0].length));
X.toAr=function(t){const N={};t=String(t||'').replace(/\n*\[RULES\][\s\S]*$/,'').replace(/\n\[BLOCKING FROM[\s\S]*$/,'\n\n🎬 معاه حركة لوحة الإخراج زي ما ظبطتها.').replace(/\nMOTION REFERENCE:[^\n]*/,'\n🎥 معاه فيديو مرجع للحركة.');
 (t.match(/^CHAR\d+ = [^\n]*/gm)||[]).forEach(l=>{const m=l.match(/^(CHAR\d+) = (.*?)(?::\s|\. (?=Clothes)|$)/);if(m)N[m[1]]=m[2].trim()});
 return t.split('\n').map(l=>{const id=l.match(/^(CHAR\d+) IDENTITY \(EXACT WORDS\): (.*)$/);if(id)return (N[id[1]]||id[1])+' 🧬 وصف الهوية: '+id[2];if(/ (says|sings): "/.test(l)){const k=l.indexOf('"'),h=l.slice(0,k);return dic().reduce((s,[a,b])=>s.split(a).join(b),h).replace(/CHAR\d+/g,x=>N[x]||x)+'«'+l.slice(k+1).replace(/"$/,'')+'»'}
  let x=l.replace(/^(CHAR\d+) = /,'• ');x=dic().reduce((s,[a,b])=>s.split(a).join(b),x);x=x.replace(/^\[([A-Z +]+)\]/,(m,k)=>HDA[k]?'▪️ '+HDA[k]+':':m).replace(/^SHOT (\S+)(?: \(([\d.]+)-([\d.]+)s\))?/,(m,n,a,b)=>'🎬 لقطة '+n+(a!=null?' (من '+a+' لـ '+b+' ث)':''));
  const k=Object.keys(LBA).find(q=>x.startsWith(q+':'));if(k)x=LBA[k]+x.slice(k.length);return x.replace(/CHAR\d+/g,q=>N[q]||q).replace(/[;,] /g,'، ').replace(/(@Image\d+) = /g,(m,k)=>k.replace('@Image','صورة ')+': ')}).join('\n').replace(/\n{3,}/g,'\n\n').trim()};
const PRE='white-space:pre-wrap;background:#0b1220;border:1px solid #334155;border-radius:10px;padding:10px;margin-top:6px;font-size:15px;line-height:1.8;color:#fff;direction:rtl;text-align:right;unicode-bidi:plaintext';X.PRE=PRE;
X.show=function(title,parts){const st='width:100%;box-sizing:border-box;direction:ltr;text-align:left;font-size:13px;min-height:220px;background:#0b1220;color:#fff;border:1px solid #334155;border-radius:10px;padding:8px',bt='width:100%;margin-top:6px;padding:12px;border-radius:12px;border:0;font-family:inherit;font-weight:700;font-size:15px;';
 const o=X.sheet(`<b>${esc(title)}</b>${parts.map((x,k)=>`<div style="margin-top:10px">${parts.length>1||x.t?`<b style="font-size:14px">${esc(x.t||'')}</b>`:''}${x.n?`<div style="font-size:13px;color:#94a3b8">${esc(x.n)}</div>`:''}<div style="${PRE}">${esc(X.toAr(x.x))}</div><button data-sc="${k}" style="${bt}background:#10b981;color:#04130d">✓ موافق، انسخ بالإنجليزي</button><details style="margin-top:6px"><summary style="font-size:13px;color:#94a3b8;cursor:pointer">النص الأصلي</summary><textarea readonly style="${st}">${esc(x.x)}</textarea></details></div>`).join('')}<button data-sc="x" style="${bt}background:#1e293b;color:#fff">إغلاق</button>`);
 o.addEventListener('click',e=>{const b=e.target.closest('[data-sc]');if(e.target===o||b&&b.dataset.sc==='x'){o.remove();return}if(b){const x=parts[+b.dataset.sc].x;(C.vArabic&&C.vArabic()?C.copy:C.copyEn)(x,'اتنسخ البرومبت ✓')}})};

/* ================= صفحات اللقطات ================= */
if(typeof PR==='undefined'||!PR.shotP||typeof p!=='function')return;
const KIND=/film/.test(location.pathname)?'film':/song/.test(location.pathname)?'song':/doc/.test(location.pathname)?'doc':'ad';
const G=(f,...a)=>{try{return f(...a)||''}catch(e){return ''}},sty=()=>one([G(()=>visName()),G(()=>visRules())].filter(Boolean).join('. ')),lk=i=>one(G(()=>lookAt(i))),lbl=i=>typeof SLBL==='function'?SLBL(i):i+1;
const save=()=>C._page.st.save(),rr=()=>C._rerender?C._rerender():C._page.render();
/* ترقيم ثابت للشخصيات في العمل كله */
const allCh=P=>(C.castChars(P)||[]).filter(c=>c&&c.name);
/* اسم المكان ممكن يكون جواه اسم شخصية («صيدلية دكتور اتش»)، فبيتشال الأول */
const tagger=(P,A)=>{const f=X.tagger(A),N=(G(()=>C.castPlaces(P))||[]).filter(x=>x&&x.name&&x.name.length>3).map(x=>x.name).sort((a,b)=>b.length-a.length);return t=>f(N.reduce((s,n)=>s.split(n).join('المكان'),String(t||'')))};
const txtOf=s=>[s.desc,s.start,s.act,s.move,s.sec2,s.end,s.lyric].filter(Boolean).join(' . ');
function cast(P,s){const A=allCh(P),r=C.shotCast(P,s),man=Array.isArray(s.refC);let L=(man?r.chars:[]).filter(c=>c&&c.name),known=man;
 if(!man){if(s.who!=null&&blank(s.who)){known=true;if(!/^\s*(مفيش|بدون|لا يوجد|محدش)/.test(s.who)){const t=tagger(P,A)(s.who);L=A.filter((c,k)=>new RegExp('CHAR'+(k+1)+'(?!\\d)').test(t))}}
  else{const ids=new Set(r.chars.map(c=>c.id)),t=tagger(P,A)(txtOf(s));L=A.filter((c,k)=>new RegExp('CHAR'+(k+1)+'(?!\\d)').test(t));if(L.length&&L.some(c=>ids.has(c.id)))L=L.filter(c=>ids.has(c.id));known=L.length>0||A.length<2;if(!L.length&&A.length===1&&X.split([s.act,s.desc].join('\n')).some(verb1))L=A}}
 const o=L.map(c=>{const q=r.chars.find(x=>x.id===c.id)||c,k=A.findIndex(x=>x.id===c.id);return Object.assign({},q,{no:k>=0?k+1:0})});let n=A.length;o.forEach(c=>{if(!c.no)c.no=++n});return{chars:o,known,places:(r.places||[]).filter(x=>x&&x.name),all:A}}
const tagOf=c=>'CHAR'+c.no;
/* ---------- لبس الشخصية ----------
   القاعدة: ما بيتشالش غير اسم قطعة معروفة والصفات المعروفة اللي بعدها (لون، خامة، شكل). أي كلمة تانية بتفضل وبيطلع تنبيه.
   وذكر قطعة في «تغيير هنا بس» مش تغيير لبس إلا بفعل لبس أو قلع صريح. */
const nw=w=>String(w||'').replace(/[\u064B-\u0652\u0640]/g,'').replace(/^[^\u0621-\u064AA-Za-z0-9]+|[^\u0621-\u064AA-Za-z0-9]+$/g,'').replace(/[أإآ]/g,'ا').replace(/ى$/,'ي').replace(/ة$/,'ه').toLowerCase();
const GARM={full:'جلابيه جلباب بدله فستان عبايه عباءه قفطان يونيفورم بيجامه سالوبيت افرول galabeya galabia suit dress abaya robe uniform pajamas',top:'قميص تيشيرت بلوزه بلوفر سويتر سويتشيرت هودي فانله shirt t-shirt tshirt blouse sweater hoodie',bottom:'بنطلون بنطال سروال جينز شورت جيبه تنوره pants trousers jeans shorts skirt',outer:'جاكيت جاكته جاكيته معطف بالطو صديري كارديجان روب jacket coat vest cardigan',shoes:'جزمه حذاء شبشب كوتشي صندل بوت shoes boots sneakers sandals slippers',head:'طاقيه عمامه كاب قبعه برنيطه طرحه حجاب طربوش hat cap turban hijab fez',neck:'كرافته كرفته كرافت جرافته ببيون شال كوفيه وشاح سكارف tie scarf shawl',glass:'نضاره نظاره نضارات نظارات glasses sunglasses',belt:'حزام belt',ring:'خاتم دبله ring',chain:'سلسله necklace'};
const GS=Object.entries(GARM).map(([k,v])=>[k,new RegExp('^(?:[وف]?[بلك]?(?:ال|لل)?)(?:'+v.split(' ').map(x=>/^[a-z]/.test(x)?x:/ه$/.test(x)?x.slice(0,-1)+'(?:ه|ت(?:ه|ها|ي|هم))':x+'(?:ه|ها|ي|هم|ين)?').join('|')+')$')]);
const gk=(w,n)=>{const q=nw(w);if(/^[وف]?شال$/.test(q)&&/^ال/.test(nw(n))||/جيبه$/.test(q)&&!/ة[^\u0621-\u064A]*$/.test(w))return '';const x=GS.find(z=>z[1].test(q));return x?x[0]:''};
const MODS=new Set(('لونه لونها ابيض بيضا بيضاء اسود سودا سوداء سوده احمر حمرا حمراء ازرق زرقا زرقاء اخضر خضرا خضراء اصفر صفرا صفراء بني بنيه بيج رمادي رماديه رصاصي كحلي كحليه لبني سماوي نبيتي عنابي موف بنفسجي وردي بمبي روز برتقالي برتقاني دهبي دهبيه ذهبي ذهبيه فضي فضيه تركواز زيتي زيتوني كريمي اوف وايت عسلي بترولي خمري غامق غامقه فاتح فاتحه ساده كاروهات مخطط مخططه مقلم مقلمه منقوش منقوشه مشجر مشجره مطرز مطرزه مورد جلد قطن صوف كتان حرير جينز قطيفه ستان شيفون واسع واسعه ضيق ضيقه طويل طويله قصير قصيره قديم قديمه جديد جديده بسيط بسيطه انيق انيقه رسمي رسميه كلاسيك كلاسيكي كلاسيكيه تقليدي تقليديه شعبي بلدي صعيدي فلاحي رياضي رياضيه مكوي مكويه مقطع مقطعه متقطع نضيف نضيفه طبي طبيه شتوي صيفي خفيف خفيفه تقيل تقيله مفتوح مفتوحه مقفول مقفوله شمس نظر كامل كامله اللون لون '+
 'beige black white red blue green yellow brown grey gray navy gold golden silver dark light orange purple pink cream long short old new plain striped checkered leather cotton wool linen silk denim formal casual traditional loose tight round elegant simple tailored fitted flowing three-piece').split(' '));
/* طويل/قصير بعد قطعة مؤنثة من غير تاء = وصف للشخص، و«بني العينين» وصف لملامحه */
const isMod=(w,n,g)=>{const q=nw(w).replace(/^ال(?!ل?ون$)/,'');return MODS.has(q)&&!/[a-z]/.test(q)/* الصفة الإنجليزي بتيجي قبل الاسم، فاللي بعد القطعة مش ليها */&&!(/^ال/.test(nw(n))&&!/^ال/.test(nw(w))&&nw(n)!=='اللون')&&!(/^(?:طويل|قصير|انيق|بسيط|خفيف|تقيل)$/.test(q)&&/(?:ه|ته|تها|تي)$/.test(nw(g)))};
const WEARW=/^[وف]?(?:لابس|لابسه|لبس|يرتدي|ترتدي|مرتدي|مرتديا|مرتديه|بيلبس|بتلبس|هيلبس|يلبس|تلبس|wearing|in|a|an|the)$/;
/* «وش» و«وردي» مش «و» + كلمة */
const pcs=t=>String(t||'').split(/(\s*[،,؛;\/\n|]+\s*|\.\s+|\s+(?=و(?!(?:ش|شه|شها|جه|جهه|جهها|ردي|ردية|اسع|اسعة|سط|سيم|زن|زنه|لد|احد|ي)(?:\s|$))[\u0621-\u064A]{2,})|\s+(?=and\s))/).filter(x=>x!==undefined);
const SEP=/^(?:\s*[،,؛;\/|]+\s*|\.\s+|\s*\n\s*)$/,ws=q=>q.trim().split(/\s+/);
const HOLDW=/^[وف]?ب?(?:يمسك|تمسك|ماسك|ماسكه|شايل|شايله|يشيل|تشيل|يحمل|تحمل|يعلق|تعلق|يكوي|تكوي|يطوي|تطوي)$/;
/* وصف لبس صريح (لبس العمل أو النسخة): كل قطعة مكتوبة محسوبة، إلا اللي ماسكها */
const cats=t=>{const o=new Set();pcs(t).forEach(q=>{let h=false;ws(q).forEach((x,k,w)=>{if(HOLDW.test(nw(x)))h=true;const g=gk(x,w[k+1]);if(g&&!h)o.add(g)})});return o};
/* «تغيير هنا بس»: فعل لبس أو قلع لكل قطعة، أو النص كله أسماء لبس. no = قطع مذكورة وما اتحسبتش */
const PUT=/^[وف]?(?:لابس|لابسه|لبس|لبست|بيلبس|بتلبس|هيلبس|هتلبس|يلبس|تلبس|يلبسش|لبسش|يرتدي|ترتدي|مرتدي|مرتديا|مرتديه|ارتدي|wearing|wears)$/,OFF=/^[وف]?(?:قالع|قالعه|قلع|قلعت|بيقلع|بتقلع|يقلع|تقلع|خلع|خلعت|يخلع|تخلع|غير|غيرت|يغير|تغير|بيغير|بدل|بدلت|يبدل|شال|شالت|without)$/,
 NEG=/^[وف]?(?:ما|مش|لا|لم|لن|ولا|مبي|not)$/,STILL=/^[وف]?(?:لسه|مازال|لازال|زال|still)$/,ADP=/^[وف]?(?:الي|علي|جنب|قدام|ورا|مع|عند|عن|من|في|لل\S+|at|to|with|near)$/;
/* «نفس القميص»، «القميص نفسه»، «القميص زي ما هو» = تثبيت. وكمان «لابس القميص» أو «لابس القميص الأبيض» لو ده لبسه أصلًا */
const SAMEB=/^[وفب]{0,2}(?:نفس|ذات|same)$/,SAMEA=/^(?:نفسه|نفسها|ذاته|ذاتها|بنفسه|المعتاد|المعتاده|itself|unchanged|زي ما (?:هو|هي|كان|كانت)|كما (?:هو|هي|كان|كانت)|(?:من غير|بدون|بلا|دون) (?:اي )?(?:تغيير|تعديل)|(?:من غير|بدون) ما يتغير|as is)(?: |$)/,ORIG=/^الاصلي(?:ه)?(?: |$)/,SAMEALL=/(?:^| )(?:نفسهم|زي ما (?:هم|هما|كانوا)|كما (?:هم|هما|كانوا))(?: |$)/;
const preG=x=>nw(x).replace(/^[وف]?[بلك]?(?:ال|لل)/,'').replace(/^[وف]?ب(?=قميص|بنطلون|جلابي|بدل|جاكيت|فستان)/,'').replace(/^و(?=قميص|بنطلون|جلابي|بدل|جاكيت|فستان|نضار|نظار)/,''),bareG=x=>preG(x).replace(/ت(?:ه|ها|ي|هم)$/,'ه').replace(/(قميص|بنطلون|فستان|حذاء|جاكيت|معطف|حزام|خاتم|شال|حجاب)(?:ه|ها|ي|هم)$/,'$1').replace('نظار','نضار');
const defG=x=>/^[وف]?[بلك]?(?:ال|لل)/.test(nw(x))||bareG(x)!==preG(x).replace('نظار','نضار'),ONN=/^(?:مفتوح|مقفول|مكوي|مقطع|نضيف)ه?$|^متقطع$/,
 cl=x=>nw(x).replace(/^و(?=ال)/,'').replace(/^ال(?!لون)/,'');
/* صفات القطعة نفسها بس: اللي بعدها على طول في العربي، واللي قبلها في الإنجليزي */
const ownMods=(w,k)=>{const M=[];if(/[a-z]/i.test(w[k])){for(let j=k-1;j>=0&&MODS.has(nw(w[j]));j--)M.push(nw(w[j]));return M}
 for(let j=k+1;j<w.length;j++){if(isMod(w[j],w[j+1],w[k]))M.push(nw(w[j]));else if(!/^ب?(?:كم|نص|كمام)$/.test(nw(w[j])))break}return M};
/* same: هي هي القطعة اللي لابسها فعلًا. diff: نفس الاسم بصفة مختلفة. none: مش في لبسه. أول مصدر فيه القطعة هو الحكم (اللبس الفعلي، بعده الثوابت، بعده الوصف) */
const sameAs=(w,k,src)=>{const q=bareG(w[k]),def=defG(w[k]),M=ownMods(w,k).filter(m=>!(def&&!/^ال/.test(m)&&ONN.test(m))).map(cl);
 for(const t of src){const H=[];pcs(t).forEach(z=>{const b=ws(z);b.forEach((x,i)=>{if(gk(x,b[i+1])&&bareG(x)===q)H.push(ownMods(b,i).map(cl))})});if(H.length)return H.some(h=>M.every(m=>h.includes(m)))?'same':'diff'}return 'none'};
const ovCats=(t,src,chg)=>{const on=new Set(),rmv=new Set(),keep=new Set(),no=[],put=[],rem=[],BUT=new Set(),P=[],only=q=>{const w=ws(q);return !!gk(w[0],w[1])&&w.every((x,k)=>gk(x,w[k+1])||isMod(x,w[k+1],w[0]))},bare=()=>P.length>0&&P.every(only);let act=false,rm=false,ctx=false;
 /* «بس/لكن» بين قطعتين: بداية جزء جديد مكمّل لكلام اللبس اللي قبله */
 pcs(t).filter(q=>q.trim()&&!SEP.test(q)).forEach(q=>{let c=[],b=false;const end=()=>{if(c.length){if(b)BUT.add(P.length);P.push(c.join(' '));b=false}c=[]};ws(q).forEach(x=>{if(/^(?:و?بس|و?لكن|انما|but)$/.test(nw(x))){end();b=true}else c.push(x)});end()});
 const all=bare();
 /* «النظارة والبنطلون زي ما هما»: بتثبّت القطع المذكورة دي بس، وبتقف عند أول فعل أو قطعة بصفة جديدة */
 const FX=new Set();P.forEach((q,i)=>{const w=ws(q),n=w.map(nw),m=n.join(' ').match(SAMEALL);if(!m)return;const end=n.join(' ').slice(0,m.index).split(' ').filter(Boolean).length;let verb=false;
  for(let k=end-1;k>=0;k--){if(PUT.test(n[k])||OFF.test(n[k])){verb=true;if(OFF.test(n[k]))FX.forEach(x=>x.startsWith(i+':')&&FX.delete(x));break}if(gk(w[k],w[k+1]))FX.add(i+':'+k)}
  for(let j=i-1;!verb&&j>=0&&!BUT.has(j+1)&&only(P[j]);j--){const v=ws(P[j]);if(v.some((x,k)=>gk(x,v[k+1])&&(sameAs(v,k,src)==='diff'||!defG(x)&&sameAs(v,k,src)==='none')))break;v.forEach((x,k)=>{if(gk(x,v[k+1]))FX.add(j+':'+k)})}});
 P.forEach((q,pi)=>{const w=ws(q);const cont=BUT.has(pi)&&ctx&&only(q);act=all||cont||act&&only(q);if(all||cont)rm=false;ctx=false;let bad=false,own=false,gap=0,seen=false,swap=false;w.forEach((x,k)=>{const n=nw(x),pv=w.slice(0,k).map(nw),last=pv[k-1]||'',g=gk(x,w[k+1]);
  const out=/^[وف]?(?:بدون|بلا|without)$/.test(n)||/^[وف]?من$/.test(last)&&n==='غير',wr=PUT.test(n),off=!out&&OFF.test(n);
  if(wr||off||out){const keepIt=pv.some(z=>STILL.test(z))&&!out||off&&(pv.some(z=>NEG.test(z))||/^[وف]?من غير ما$/.test(pv.slice(-3).join(' ')))||/ش$/.test(n)&&off;act=!bad&&!keepIt;rm=!wr||pv.some(z=>NEG.test(z))||/ش$/.test(n);if(out&&/^ما$/.test(nw(w[k+1])))act=false;gap=0;seen=false;swap=/^[وف]?(?:غير|غيرت|يغير|تغير|بيغير|بدل|بدلت|يبدل)$/.test(n);if(!act)bad=true;return}
  if(g){let j=k+1;while(j<w.length&&isMod(w[j],w[j+1],w[k]))j++;const aft=w.slice(j).map(nw).join(' '),fx=FX.has(pi+':'+k),fixed=fx||SAMEB.test(last)||SAMEA.test(aft)||!chg&&ORIG.test(aft),eq=sameAs(w,k,src);if((fx||!(act&&rm))&&(fixed&&eq!=='diff'||act&&eq==='same'&&!(chg&&ORIG.test(aft))))keep.add(g);else if(act&&rm){rmv.add(g);rem.push(w.slice(k,j).join(' '))}else if(fixed&&!bad&&!rm||act){on.add(g);put.push(w.slice(k,j).join(' '))}else no.push(x);if(!bad&&(act||fixed))own=true;seen=true;return}
  if(seen&&isMod(x,w[k+1],w[0]))return;
  if(/^[وف]?من$/.test(n)&&nw(w[k+1])==='غير')return;
  if(verb1(x)||HOLDW.test(n)||ADP.test(n)&&!(/^[وف]?من$/.test(n)&&nw(w[k+1])==='غير')||seen&&!(swap&&n==='ب')||++gap>2){if(!NEG.test(n)){act=false;if(!NEG.test(n)&&!STILL.test(n))bad=bad||verb1(x)||HOLDW.test(n)||ADP.test(n)}}});
  /* السياق بيكمّل بعد «بس» لو الجزء ده لبس الشخصية نفسها: قطعة اتحسبت له، أو «نفس اللبس» من غير فعل أو حرف جر قبلها */
  ctx=own||!bad&&w.some(x=>/^(?:ال)?(?:لبس|هدوم|ملابس)(?:ه|ها)?$/.test(nw(x)))&&(w.some(x=>SAMEB.test(nw(x)))||w.some((x,k)=>SAMEA.test(w.slice(k).map(nw).join(' '))))&&!w.some(x=>verb1(x)||HOLDW.test(nw(x))||ADP.test(nw(x)));});
 /* القلع بيشيل القطعة نفسها بس، والقطعة اللي اتقال إنها باقية ما بتتشالش مع غيرها */const L=lift(on);keep.forEach(x=>{if(!on.has(x))L.delete(x)});rmv.forEach(x=>L.add(x));return{on:L,no,put,rem,raw:new Set([...on,...rmv])}};
const MAIN=['full','top','bottom','outer'],lift=c=>{const o=new Set(c);if(c.has('full'))MAIN.forEach(x=>o.add(x));if(c.has('top')||c.has('bottom'))o.add('full');return o};
/* cut = اللي اتشال، left = كلام بعد القطعة مش معروف فاتساب */
const strip=(t,S,hit)=>{const cut=[],left=[];if(!hit&&!S.size||!blank(t))return{t:String(t||''),cut,left};
 const P=pcs(t).map(q=>{if(!q.trim()||SEP.test(q))return q;const w=ws(q),keep=[],d=[];let on='',tail=false;const un=[];w.forEach((x,k)=>{const g=gk(x,w[k+1]);
   if(g&&(hit?hit(w,k):S.has(g))){const lat=/[a-z]/i.test(x);if(lat){while(keep.length&&MODS.has(nw(keep[keep.length-1])))d.unshift(keep.pop());const z=nw(keep[keep.length-1]);if(/^[a-z-]+$/.test(z)&&!WEARW.test(z)&&/^(?:a|an|in|wearing)$/.test(nw(keep[keep.length-2])))left.push(z)}
    while(keep.length&&WEARW.test(nw(keep[keep.length-1])))keep.pop();d.push(x);on=x;return}
   if(on&&!g&&isMod(x,w[k+1],on)){d.push(x);return}
   if(on)tail=!g;on='';if(g)tail=false;if(tail)un.push(x);keep.push(x)});
  if(!d.length)return q;cut.push(d.map(x=>x.replace(/[.،,]+$/,'')).join(' '));if(un.length)left.push(un.join(' '));return keep.join(' ')});
 if(!cut.length)return{t,cut,left};
 return{t:P.map((q,i)=>SEP.test(q)&&P.slice(0,i).every(x=>!x.trim()||SEP.test(x))?'':q).join(' ').replace(/\s+([،,؛;.])/g,'$1').replace(/[،,](?:\s*[،,])+/g,'،').replace(/\s+/g,' ').replace(/^[\s،,؛;\/|.]+|[\s،,؛;\/|]+$/g,'').replace(/^و(?=(?:شنب|دقن|ذقن|لحي|شعر|نضار|نظار|عين))/,''),cut,left}};
/* لبس جديد فوق لبس أصلي: النوع اللي اتغيّر بس يتبدّل، وباقي القطع تفضل */
const over=(set,base)=>{const K=cats(set);if(!K.size||!base)return{t:set,kept:'',lost:set&&base&&base!==set?base:''};/* لبس كامل باسم مش معروف */const L=lift(K);let gone=false;const k=pcs(base).filter(q=>q.trim()&&!SEP.test(q)).filter(q=>{const w=ws(q);if(w.some((x,i)=>gk(x,w[i+1]))){gone=w.some((x,i)=>L.has(gk(x,w[i+1])));return true}return !(gone&&w.every(x=>MODS.has(nw(x).replace(/^و(?!ايت|اسع|ردي)/,''))))/* صفة تابعة لقطعة اتشالت */}).map(q=>strip(q,L).t.replace(/^و(?=\S)/,(m,i,z)=>gk(ws(z)[0].slice(1))?'':m)).filter(Boolean).join('، ');return{t:[set,k].filter(Boolean).join('، '),kept:k}};
const verIn=(P,c)=>C.verOf?C.verOf(c,(P.cast&&P.cast.ver||{})[c.id]):null;
/* ---------- اللبس بالاختيار: قطعة قطعة، من غير تخمين ---------- */
/* النص لقطع مستقلة. known: أسماء اللبس المعروفة بس (من وصف فيه ملامح كمان) */
const items=(t,known)=>{const o=[];let sp='';pcs(t).forEach(q=>{if(!q.trim()||SEP.test(q)){sp=q;return}let w=ws(q);const soft=!sp.trim();sp='';
  if(o.length&&w.every(x=>MODS.has(nw(x).replace(/^و(?!ايت|اسع|ردي)/,'')))){if(!known||o.last)o[o.length-1]+=(soft?' ':'، ')+w.join(' ');return}
  const G=w.map((x,k)=>gk(x,w[k+1])?k:-1).filter(k=>k>=0);o.last=false;
  if(!G.length){if(!known)o.push(w.join(' ').replace(soft&&o.length?/^و(?=\S{2})/:/^$/,''));return}
  const st=G.map(k=>{let j=k;if(/[a-z]/i.test(w[k]))while(j>0&&MODS.has(nw(w[j-1])))j--;return j});
  if(!known&&st[0]>0){const h=w.slice(0,st[0]).filter(x=>!WEARW.test(nw(x)));if(h.length){st[0]=0;w=w.slice()}}
  st.forEach((a,n)=>{let z=n+1<st.length?st[n+1]:w.length;if(known){let e=G[n]+1;while(e<z&&isMod(w[e],w[e+1],w[G[n]]))e++;z=e}let v=w.slice(a,z);while(v.length>1&&/^(?:مع|فوق|تحت|علي|عليه|عليها|وعليه|وعليها|تحته|وتحته|فوقه|وفوقه|with|and|over|under|on)$/.test(nw(v[v.length-1])))v.pop();while(v.length>1&&WEARW.test(nw(v[0])))v.shift();
   o.push(v.join(' ').replace(/^و?ب?(?=\S{3})/,m=>m&&gk(v[0].slice(m.length),v[1])?'':m[0]==='و'&&gk(v[0].slice(1),v[1])?m.slice(1):m).replace(/[.،,:;)\]]+$/,'').replace(/^[(\[]+/,''));o.last=true})});return [...o]};
const gOf=t=>{const w=ws(t),k=w.findIndex((x,i)=>gk(x,w[i+1]));if(k<0)return null;let n=bareG(w[k]);for(const q of [/^[وف]/,/^[بلك]/])if(q.test(n)&&gk(n.slice(1)+(/ة/.test(w[k])?'ة':''),''))n=n.slice(1);return{n,m:ownMods(w,k).map(cl)}};
/* القطعة المقصودة جوه نص تاني (الثوابت والوصف): نفس الاسم، وصفاتها مش عكس بعض */
const hitOf=t=>{const a=gOf(t);return a&&((w,k)=>{const b=gOf(w.slice(Math.max(0,/[a-z]/i.test(w[k])?k-4:k)).join(' '));if(!b||b.n!==a.n)return false;const m=ownMods(w,k).map(cl);return m.every(x=>a.m.includes(x))||a.m.every(x=>m.includes(x))})};
const cutLit=(t,x)=>{const i=x?String(t||'').indexOf(x):-1;return i<0?{t:String(t||''),cut:[]}:{t:(t.slice(0,i)+t.slice(i+x.length)).replace(/[،,]\s*و?\s*(?=[،,]|$)/g,'').replace(/\s+/g,' ').replace(/^[\s،,]+|[\s،,]+$/g,''),cut:[x]}};
const allItems=f=>{const L=items(f.W);[f.lock,f.look].forEach(t=>items(t,1).forEach(x=>{const h=hitOf(x);if(!L.some(y=>{const w=ws(y);return h&&w.some((q,k)=>gk(q,w[k+1])&&h(w,k))}))L.push(x)}));return L.filter((x,i)=>x&&L.indexOf(x)===i)};
const sameG=(a,b)=>{const h=hitOf(b),w=ws(a);return !!h&&w.some((x,k)=>gk(x,w[k+1])&&h(w,k))};
C.ovNetFix=O=>C.ovNet(O,t=>{const L=items(t);return L.length>1&&L.every(x=>gOf(x))?L:[t]},sameG);
/* بيطبّق المحصلة مرة واحدة على اللبس والثوابت والوصف */
const pickAll=(f,N)=>{if(!N.length)return;const L=allItems(f),same=t=>{if(L.includes(t))return t;const a=gOf(t),z=a?L.filter(x=>{const b=gOf(x);return b&&b.n===a.n}):[];return z.length===1?z[0]:''};let W=items(f.W);if(!f.W)f.bare=true;
 N.forEach(e=>{const x=e.g?same(e.g):'';if(x){const i=W.indexOf(x);if(i>=0)W.splice(i,1,...(e.t&&!W.includes(e.t)?[e.t]:[]));else if(e.t&&!W.includes(e.t))W.push(e.t);const h=hitOf(x);['lock','look'].forEach(k=>{const z=h?strip(f[k],new Set(),h):cutLit(f[k],x);if(z.cut.length){f[k]=z.t;f.cutP[k].push(...z.cut);if(z.left)f.left.push(...z.left)}});f.gone.push(x)}else{if(e.g&&!e.x)f.lostP.push(e.g);if(e.t&&!W.includes(e.t))W.push(e.t)}
  if(e.t)f.add.push(e.t);else if(x||e.x)f.not.push(x||e.g)});
 f.not=f.not.filter(x=>!f.add.some(t=>t===x||sameG(t,x)));f.W=W.join('، ');f.chg=true;
 const nm=items(f.W).map(x=>(gOf(x)||{}).n).filter(Boolean);f.dup=[...new Set(nm.filter((x,i)=>nm.indexOf(x)!==i))]};
/* ملاحظة مكتوبة بتطلب لبس غير المختار؟ ما بنغيّرش بيها اللبس: بنسأله قبل الإرسال. old: تغيير قديم مكتوب كلام جنب اختيار بالقطعة */
const clash1=(f,N,c,o)=>{const t=String(o.text||'').trim();if(!t||o.nok===t)return false;const O=ovCats(t,[f.W,f.lock,f.look].filter(x=>blank(x)),false),all=allItems(f);
 if(!C.ovPick(o)){const K=new Set();N.forEach(e=>[e.g,e.t].forEach(z=>cats(z).forEach(k=>K.add(k))));return [...O.raw].some(k=>K.has(k))&&(O.put.length>0||O.rem.some(x=>all.some(y=>sameG(y,x))))}
 return O.put.length>0||O.rem.some(x=>all.some(y=>sameG(y,x))||c.img&&!N.some(e=>!e.t&&(e.g===x||sameG(e.g,x)))&&!N.some(e=>e.g&&sameG(e.g,x)))};
/* W: اللبس النهائي، وS: الأنواع اللي اتغيّرت، وref: صورته المرفقة لسه باللبس القديم */
function fit(P,c){const own=blank((P.wear||{})[c.id]),v=verIn(P,c),vt=v?blank(v.desc)||blank(v.name):'',set=own||vt,base=blank(c.costume),S=new Set();let W=base,kept='',lost='';
 if(vt){const r=v.img?{t:vt,kept:''}:over(vt,base);W=r.t;kept=r.kept;lost=r.lost||''}if(own){const r=over(own,W);W=r.t;kept=r.kept;lost=r.lost||lost}
 [vt,own].filter(Boolean).forEach(t=>{const K=cats(t);lift(K.size?K:new Set(['full'])).forEach(x=>S.add(x))});
 const un=set&&base&&!cats(base).size&&!cats(set).size&&!set.includes(base),raw=t=>un?String(t||'').split(base).join('').replace(/[،,]\s*[،,]/g,'،').replace(/^[\s،,]+|[\s،,]+$/g,''):t,
 k0=strip(raw(C.charLook(Object.assign({},c,{costume:'',_ov:''}))),S),l0=strip(raw(blank(c.lock)),S),f={W,lock:l0.t,look:k0.t,left:k0.left.concat(l0.left),cutP:{look:k0.cut.slice(),lock:l0.cut.slice()},gone:[],add:[],not:[],lostP:[],no:[]};
 /* المكتوب كلام بيتفهم بالقواعد، وبعده محصلة الاختيارات، وهي اللي بتحكم */
 const Q=c._ovs||(c._ov?[{text:c._ov}]:[]),pkd=C.ovPick&&Q.some(C.ovPick);let words=false;const T=Q.filter(o=>!(C.ovPick&&C.ovPick(o))).map(o=>String(o.text||'').trim()).filter(Boolean);
 if(T.length){const O=ovCats(T.join('، '),[f.W,f.lock,f.look].filter(x=>blank(x)),!!set);f.no.push(...O.no);if(O.on.size){words=true;O.on.forEach(x=>S.add(x));f.W=blank(strip(f.W,O.on).t);['look','lock'].forEach(k=>{const z=strip(f[k],O.on);f[k]=z.t;f.cutP[k].push(...z.cut);f.left.push(...z.left)})}}
 if(pkd){const N=C.ovNetFix(Q);pickAll(f,N);f.bad=Q.filter(o=>clash1(f,N,c,o))}
 const hits=f.gone.map(hitOf).filter(Boolean),any=(w,k)=>hits.some(h=>h(w,k));
 return{W:f.W,S,kept:set?kept:'',lost,no:f.no,look:f.look,lock:blank(f.lock),left:f.left,lostP:f.lostP,bad:f.bad||[],dup:f.dup||[],not:[...new Set(f.not)],add:f.add,only:!!(f.bare&&f.chg&&c.img),cut:[['وصفه',f.cutP.look],['ثوابته',f.cutP.lock]].filter(x=>x[1].length),ref:!!(c.img&&((own||v&&!v.img||words)&&S.size||f.chg)),clash:[['رأيك',c.op],['وصف الهوية',c.dna]].map(([n,t])=>[n,strip(t,S).cut.concat(hits.length?strip(t,new Set(),any).cut:[])]).filter(x=>x[1].length)}}
const wear=(P,c)=>fit(P,c).W;
/* قطع لبس الشخصية قبل التغيير o: المكتبة، ثم لبس العمل، ثم التغييرات اللي قبله (تغيير المشهد فوق تغيير العمل كله) */
C.wearItems=(P,o)=>{const c=(C.lib.chars||[]).find(x=>x.id===o.who.slice(6));if(!c)return[];const A=C.ovList(P).filter(x=>x!==o&&x.who===o.who&&(!x.sc||o.sc&&String(x.sc)===String(o.sc))),all=P.cast.ov,bf=x=>!x.sc&&o.sc||!x.sc===!o.sc&&all.indexOf(x)<all.indexOf(o),L=A.filter(bf).sort((a,b)=>!!a.sc-!!b.sc);try{return allItems(fit(P,Object.assign({},c,{_ov:'',_ovs:L})))}catch(e){C.log&&C.log('wearItems',e);return[]}};
/* سطر لكل حاجة: الترجمة بتمشي سطر سطر، ووصف الهوية بيفضل بالحرف */
function castLine(P,c){const f=fit(P,c),w=f.W,ovT=c._ovs?c._ovs.map(o=>String(o.text||'').trim()).filter(Boolean).join('، '):c._ov||'',L=[blank(f.look),ovT?C.charLook({_ov:ovT}).replace(/^[\s|]+/,''):''].filter(Boolean).join(' | '),T=tagOf(c),op=blank(c.op),dna=blank(c.dna);return `${T} = ${one(c.name)}${L?': '+one(L):''}${f.only&&f.add.length?'. Clothes: as in the attached reference image, with only this change: '+one(f.add.join('، ')):w&&!f.only?'. Clothes: '+one(w):f.only&&f.not.length?'. Clothes: as in the attached reference image':c.img&&(!f.ref||f.only)?'. Clothes: exactly as in the attached reference image':''}${f.not.length?'. Not wearing here: '+one(f.not.join('، ')):''}${f.ref&&!f.only?'. The clothes written here replace the clothes in the reference image':''}`
 +(op?`\n${T} DIRECTOR NOTE (TOP PRIORITY, WINS OVER EVERYTHING): ${one(op)}`:'')+(f.lock?`\n${T} NEVER CHANGES: ${one(f.lock)}`:'')+(dna?`\n${T} IDENTITY (EXACT WORDS): ${one(dna)}`:'')}
X.castLine=castLine;/* الستوري بورد بيستخدم نفس السطر */
const FACE=/بيبص|يبص|ينظر|بتبص|تبص|باصص|باصة|نظر|عين[هي]|يحدق|يبحلق|يتأمل|يراقب/,EMOT=/غضب|زعل|حزن|حزين|خوف|خايف|توتر|متوتر|قلق|فرح|سعيد|مبسوط|سخري|ساخر|هادي|هدوء|مندهش|دهش|صدم|مفاج|حنان|شوق|ندم|ثق[ةه]|يضحك|يبتسم|ابتسام|يبكي|يعيط|عصبي|حيران|ملل|قرف/;
const near=(t,tag,rx,n)=>{const k=new RegExp(tag+'(?!\\d)[^.؛/]{0,'+(n||45)+'}','g');let m;while((m=k.exec(t))){const x=m[0].slice(tag.length).split(/CHAR\d+\s+(?=\S*(?:ي|ت))/)[0];if(rx.test(x))return x}return ''};
/* «فهيم يطلع المسدس ودكتور اتش يرفع إيده» = سطرين */
const byName=(L,tag)=>L.flatMap(f=>{const w=f.split(' '),o=[];let c=[];w.forEach((x,k)=>{if(k&&/^و/.test(x)){const t=tag((x==='و'?'':x.slice(1)+' ')+w.slice(k+1).join(' ')).trim().split(/\s+/);if(/^CHAR\d+$/.test(t[0])&&VB(t[1])){o.push(c.join(' '));c=x==='و'?[]:[x.slice(1)];return}}c.push(x)});o.push(c.join(' '));return o.filter(Boolean)});
function actSrc(s,tag){const camOnly=x=>CAMF.test(x.replace(/^و/,'')),sp=t=>byName(X.split(t),tag),raw=sp(s.act),mv=sp(s.move),mc=mv.filter(camOnly),ma=raw.length&&s.size?[]:mv.filter(x=>!camOnly(x)&&(!raw.length||x.split(' ').slice(0,3).some(VB)));let L=raw.slice(),fromDesc=false;ma.forEach(x=>{if(!L.some(y=>y===x||y.includes(x)||x.includes(y)))L.push(x)});
 if(!L.length){const d=sp(s.desc),v=d.filter(f=>{const w=f.split(' ');return VB(w[0])||VB(w[1])||VB(w[2])||VB(w[3])});if(v.length){L=v;fromDesc=v.length===d.length}}
 return{L,cam:mc,fromDesc}}
const SAY=/^\s*([^:：«"]{2,32}?)\s*[:：]\s*(.+)$/;
function lines(s){const t=blank(s.lyric);if(!t||/^بدون/.test(t))return [];return t.split(/\n+|\s+\/\s+/).map(x=>x.trim()).filter(Boolean).map(x=>{const m=x.match(SAY);return m?{n:m[1].trim(),t:m[2].trim()}:{n:'',t:x}})}
const LT=(P,s,pl)=>blank(s.light)||(C.lockOf&&(()=>{const l=C.lockOf(P);return l&&l.on&&blank(l.light)})())||pl.map(x=>blank(x.light)).filter(Boolean)[0]||'';
/* ---------- كل بيانات اللقطة ---------- */
function model(P,i){const s=P.shots[i],K=cast(P,s),tag=tagger(P,K.all.concat(K.chars.filter(c=>!K.all.some(a=>a.id===c.id)))),tags=K.chars.map(tagOf),src=actSrc(s,tag),A=X.acts(src.L,tag,tags),camT=[s.cam,src.cam.join('، ')].join(' '),
 size=by(X.SIZE,s.size)||find(X.SIZE,s.cam),ang=by(X.ANG,s.ang)||find(X.ANG,s.cam),dm=C.DMOVES.find(x=>x[0]&&x[0]===s.dmove)||null,ln=C.DLENS.find(x=>x[0]&&x[0]===s.dlens)||null,all=one(tag(txtOf(s)));
 let mv=dm;if(!mv){const L=C.DMOVES.filter(x=>x[0]).sort((a,b)=>b[1].length-a[1].length);mv=L.find(x=>camT.includes(x[1]))||(/تقر[ّ]?ب|تقريب|push/i.test(camT)?by(C.DMOVES,'push'):/ابتعاد|تبعد|pull/i.test(camT)?by(C.DMOVES,'pull'):/تتب[ّ]?ع|تتابع|track|follow/i.test(camT)?by(C.DMOVES,'track'):/لف[ّ]?[ةه]|تلف|orbit/i.test(camT)?by(C.DMOVES,'orbit'):/محمول|handheld/i.test(camT)?by(C.DMOVES,'hand'):/رافع|كرين|crane/i.test(camT)?by(C.DMOVES,'crane'):null)}
 const left=String(s.cam||'').split(/[،,.؛]|\s+مع\s+/).map(x=>x.trim()).filter(x=>x&&!X.SIZE.some(q=>q[3].test(x))&&!X.ANG.some(q=>q[3].test(x))&&!/ثابت|تقر|ابتعاد|تبعد|تتب|تتابع|لف|محمول|رافع|كرين|بان|تلت|زووم/.test(x)&&(!dm||!x.includes(dm[1])));
 const pos=s.pos||{},gz=s.gz||{},emo=s.emo||{},nmTag=n=>one(tag(n)).replace(/^(إلى|على|بـ)\s+/,''),SD=/(?:على|علي|في|ع)\s+(?:ال)?(يمين|شمال|يسار)/;
 const F=K.chars.map(c=>{const q=by(X.POS,pos[c.name]);if(q)return tagOf(c)+' '+q[2];const m=near(all,tagOf(c),SD,32).match(SD);return m?tagOf(c)+(m[1]==='يمين'?' on the right of the frame':' on the left of the frame'):''});
 const Z=K.chars.map(c=>{const v=blank(gz[c.name]);if(v){const t=v==='cam'?'the camera':v==='fwd'?'straight ahead':v==='down'?'down at what is in their hands':'';return tagOf(c)+(v==='fwd'||v==='down'?' looks ':' looks at ')+(t||nmTag(v))}return near(all,tagOf(c),FACE)?'*':''});
 const E=K.chars.map(c=>{const d=C.DEMO.find(x=>x[0]&&x[0]===emo[c.name]);if(d)return tagOf(c)+' '+d[2];const t=blank((s.emoT||{})[c.name]);if(t)return tagOf(c)+' '+one(t);return near(all,tagOf(c),EMOT)?'*':''});
 const hitAt=src.L.findIndex(X.isHit),say=lines(s),dur=Math.max(1,+s.dur||4),spk=s.spk||'';
 const off=/راوي|تعليق|معلق|narrat|voice/i;
 const D=say.map(x=>{let n=x.n||spk;if(!n&&KIND==='doc')n='راوي';if(!n&&KIND==='film'&&K.chars.length===1)n=K.chars[0].name;const T=n?nmTag(n):'';return{who:!n?'':off.test(n)?'NARRATOR':/^CHAR\d+$/.test(T)?T:T||n,t:x.t}});
 return{s,i,P,K,tag,src,A,size,ang,mv,ln,F,Z,E,hitAt,D,dur,left,cont:!!(s.contLock&&i>0)}}
/* ---------- الناقص: أسئلة، مش تخمين ---------- */
const st0=(P,i)=>model(P,i);
X.gaps=function(P,i){let m;try{m=model(P,i)}catch(e){return []}const s=m.s,g=[];m.K.chars.forEach(c=>fit(P,c).bad.forEach(o=>g.push({k:'note',id:o.id,stop:1,val:o.text,area:1,q:c.name+': الملاحظة «'+String(o.text).trim().slice(0,90)+'» بتطلب لبس غير اللي '+(C.ovPick(o)?'اخترته بالقطعة. صلّحها هنا، أو غيّر الاختيار من «تغييرات هنا بس».':'في اختيار القطع. امسح اللبس منها هنا، أو حوّلها بزرار «👕 اختار اللبس بالقطعة».'),opts:[['ok','الكلام ده مش عن لبسه، سيبه زي ما هو']]})));const opt=L=>L.filter(x=>x[0]).map(x=>[x[0],x[1]]),N=m.K.chars.filter(c=>(s.pos||{})[c.name]!=='o');
 if(!m.K.known)g.push({k:'who',q:'مين ظاهر في اللقطة دي؟',many:m.K.all.map(c=>[c.id,c.name])});
 if(!m.src.L.length&&KIND!=='doc')g.push({k:'act',q:'إيه اللي بيحصل في اللقطة؟ (كل فعل في سطر)',area:1});
 m.A.lost.slice(0,3).forEach(f=>g.push({k:'sub',f,q:'مين اللي «'+f.slice(0,60)+'»؟',opts:m.K.chars.map(c=>[c.name,c.name])}));
 if(m.hitAt>=0&&!s.hit)g.push({k:'hit',q:'فيه تلامس: «'+m.src.L[m.hitAt].slice(0,60)+'». نعمل إيه؟',opts:[['split','اقسمها لقطتين: قبل التلامس وبعده'],['before','لقطة واحدة وتقف قبل التلامس'],['no','ده مش تلامس، سيبها']]});
 if(!m.cont){if(!m.size)g.push({k:'size',q:'حجم اللقطة؟',opts:opt(X.SIZE)});if(!m.ang)g.push({k:'ang',q:'زاوية الكاميرا؟',opts:opt(X.ANG)});
  if(N.length>1)m.K.chars.forEach((c,k)=>{if(!m.F[k])g.push({k:'pos',n:c.name,q:c.name+': مكانه فين في الكادر؟',opts:X.POS.map(x=>[x[0],x[1]])})});
  if(!LT(P,s,m.K.places))g.push({k:'light',q:'الإضاءة جاية منين ولونها إيه؟',txt:'مثال: نور السقف أبيض دافي، نهار'})}
 N.forEach(c=>{const k=m.K.chars.indexOf(c);if(!m.Z[k])g.push({k:'gz',n:c.name,q:c.name+': بيبص لمين أو على إيه؟',opts:[...m.K.chars.filter(x=>x!==c).map(x=>[x.name,'بيبص لـ '+x.name]),['down','على اللي في إيده'],['fwd','قدامه'],['cam','للكاميرا']],txt:'أو اكتب: للباب، للرف…'});
  if(!m.E[k])g.push({k:'emo',n:c.name,q:c.name+': إحساسه إيه؟',opts:opt(C.DEMO),txt:'أو اكتب: متوتر، بيسخر…'});
  if(!wear(P,c)&&!c.img&&!blank(c.look))g.push({k:'wear',id:c.id,q:c.name+': لابس إيه؟ (بيتحفظ للعمل كله)',txt:'مثال: صديري بني وقميص كاروهات'})});
 if(m.D.some(d=>!d.who)&&!(KIND==='song'&&m.K.chars.length<2))g.push({k:'spk',q:'مين اللي بيقول الكلام؟',opts:[...m.K.chars.map(c=>[c.name,c.name]),['راوي','راوي من بره الصورة']]});
 if(blank(s.ask)&&!blank(s.ansT))g.push({k:'ans',q:'سؤال من الذكاء الاصطناعي: '+s.ask,area:1});
 return g};
X.warns=function(P,i){let m;try{m=model(P,i)}catch(e){return []}const w=[];m.K.chars.forEach(c=>{const f=fit(P,c);f.cut.forEach(([n,L])=>w.push(c.name+': شلت من '+n+' «'+L.join('، ')+'» لأن لبسه هنا مختلف.'));if(f.left.length)w.push(c.name+': سيبت «'+f.left.join('، ')+'» لأني مش متأكد إنه لبس. لو من اللبس القديم عدّل الوصف من المكتبة.');if(f.kept)w.push(c.name+': كمّلت لبسه من الأصلي: «'+f.kept+'».');(P.cast.ov||[]).filter(o=>C.ovPick&&C.ovPick(o)&&o.who==='chars:'+c.id&&(!o.sc||String(o.sc)===String(m.s.sc))).forEach(o=>o.pk.forEach(q=>{if(q.s==='on'&&!blank(q.t))w.push(c.name+': اخترت «لابس» وما كتبتش إيه'+(q.x?'.':' بدل «'+q.g+'». القطعة فاضلة زي ما هي.'))}));if(f.dup.length)w.push(c.name+': عليه قطعتين «'+f.dup.join('، ')+'» في نفس الوقت. لو قصدك تبدّلها، اختار «لابس بدلها» مش «لابس كمان».');if(f.lostP.length)w.push(c.name+': «'+f.lostP.join('، ')+'» ما بقتش في لبسه. راجع اختيار القطع في «تغييرات هنا بس».');if(f.lost)w.push(c.name+': بدّلت لبسه كله «'+f.lost+'» باللبس الجديد. لو فيه حاجة منه لسه عليه، اكتبها مع الجديد.');if(f.no.length)w.push(c.name+': «'+c._ov+'» فيه لبس، وما اعتبرتوش تغيير في لبسه. لو هو لابسه اكتب «لابس …».');f.clash.forEach(([n,L])=>w.push(c.name+': '+n+' فيه «'+L.join('، ')+'» وده عكس لبسه هنا. ما غيّرتش كلامك، عدّله من المكتبة.'));if(/[\u0621-\u064A]/.test(c.dna||''))w.push(c.name+': وصف الهوية فيه كلام عربي، وبيتبعت زي ما هو من غير ترجمة. الأحسن يبقى إنجليزي.')});const n=m.A.L.length,W=m.D.reduce((a,d)=>a+d.t.split(/\s+/).length,0),need=Math.ceil(W/2);if(n>Math.max(1,Math.ceil(m.dur/1.5)))w.push(n+' أفعال على '+m.dur+' ث كتير. زوّد المدة أو قسّم اللقطة.');if(W&&need>m.dur)w.push('الكلام '+W+' كلمة محتاج حوالي '+need+' ث، واللقطة '+m.dur+' ث.');
 else if(W){const acts=m.A.L.filter(t=>!TALK.test(t)).length,total=need+acts*1.5+(acts?1:0);if(acts&&total>m.dur+.5)w.push('الكلام حوالي '+need+' ث، ومعاه الفعل والوقفة حوالي '+Math.ceil(total)+' ث، واللقطة '+m.dur+' ث. لو الفعل مش أثناء الكلام، زوّد المدة أو قسّم.')}
 if(m.hitAt>=0&&m.s.hit!=='no'||FIGHT.test(txtOf(m.s))){if(m.dur>4)w.push('لقطة معركة أو مطاردة '+m.dur+' ث. الأثبت من 2 لـ4 ث.');const movers=new Set(m.A.L.map(t=>(t.match(/^CHAR\d+/)||[])[0]).filter(Boolean));if(movers.size>2)w.push(movers.size+' شخصيات بتتحرك في معركة. خليهم اتنين بالكتير، والباقي في لقطة تانية.')}
 return w};
const TALK=/(^|\s)(و|ف)?(ب)?(يقول|تقول|يتكلم|تتكلم|يرد|ترد|يسأل|تسأل|يصرخ|تصرخ|يهمس|تهمس)|\b(says|speaks|asks|replies|shouts|whispers)\b/,FIGHT=/خناق[ةه]|مشاجر[ةه]|معرك[ةه]|مطارد[ةه]|(^|\s)(و|ف)?(ب|بي|بت)?(يتخانق|تتخانق|يطارد|تطارد)/;
/* ---------- تجميع البرومبت ---------- */
const CROWD=/زباين|زبائن|ناس|جمهور|حشد|كومبارس|زحم[ةه]|مار[ةه]\b|أطفال|طلاب/;
function body(m,img){const{P,s,i,tag,K}=m,o={},star=L=>L.filter(x=>x&&x!=='*').join('; ');
 o.scene=m.src.fromDesc&&!img?'':one(tag(s.desc));o.size=m.size?m.size[2]:'';o.angle=m.ang?m.ang[2]:'';o.frame=star(m.F)||(K.chars.length===1?tagOf(K.chars[0])+' is the main subject':'');o.lens=m.ln?m.ln[2]:'';o.camNote=one(tag(m.left.join('، ')));
 o.move=m.mv?m.mv[2]+(m.mv[0]==='static'?'':'. This one move only, slow and even'):'static camera, no pan, tilt, zoom or shake';o.emo=star(m.E);o.gaze=star(m.Z);
 const H=(s.hout||'').trim(),HI=(s.hin||'').trim(),after=s.hit==='after',before=s.hit==='before';
 o.start=[after?X.CUTA:'',one(tag(s.start)),HI?'already in motion: '+one(tag(HI)):''].filter(Boolean).join('. ');
 o.acts=m.A.L;if(before&&m.hitAt>=0)o.acts=o.acts.slice(0,m.hitAt+1);
 o.sec=one(tag(blank(s.sec2)));o.env=one(tag(blank(s.env)));o.end=[before?X.CUTB:'',one(tag(blank(s.end))),H?'the movement is still going: '+one(tag(H)):''].filter(Boolean).join('. ');
 o.say=m.D.map(d=>(d.who||'SPEAKER')+(d.who==='NARRATOR'?' (off-screen voice, nobody on screen moves their lips)':'')+' says: "'+d.t.replace(/^[«"“(]+|[»"”)]+$/g,'')+'"');
 if(KIND==='song')o.sayHead='SUNG LINE (exact words in the original language; the visible singer lip-syncs only if they are written as singing)',o.say=m.D.map(d=>(d.who||'SINGER')+' sings: "'+d.t+'"');
 o.sound=one(tag(blank(s.sfx)))||(before?'the impact is heard exactly on the cut':'');if(before&&blank(s.sfx))o.sound+='. The impact is heard exactly on the cut';o.ans=blank(s.ask)&&blank(s.ansT)?one(tag(s.ask))+' → '+one(tag(s.ansT)):'';o.not=one(tag(blank(s.restr)));return o}
function header(P,ms,fmt,img){const chars=[],pl=[],ids=new Set();ms.forEach(m=>{m.K.chars.forEach(c=>{if(!ids.has(c.id)){ids.add(c.id);chars.push(c)}});m.K.places.forEach(x=>{const n=x.base||x.name;if(!pl.some(q=>(q.base||q.name)===n))pl.push(x)})});chars.sort((a,b)=>a.no-b.no);
 const m0=ms[0],s0=m0.s,extra=blank(P.singer),lights=[...new Set(ms.map(m=>one(LT(P,m.s,m.K.places))).filter(Boolean))],props=[...new Set(ms.map(m=>one(m.tag(blank(m.s.props)))).filter(Boolean))],lock=one(C.lockTxt?C.lockTxt(P):''),chg=[...new Set(ms.map(m=>lk(m.i)).filter(Boolean))],bg=[...new Set(ms.map(m=>one(blank(m.s.bgChg))).filter(Boolean))];
 const plT=pl.map(x=>one((x.base||x.name)+(blank(x.desc)?': '+x.desc:'')+(blank(x.layout)?'. '+x.layout:''))).join(' / ')||one(P.place);
 let t='[FORMAT] '+fmt+'\n[STYLE] '+(sty()||'same as the attached references')+'\n';
 if(chars.length||extra)t+='[CAST + WARDROBE]\n'+chars.map(c=>castLine(P,c)).concat(extra?['Others: '+one(extra)]:[]).join('\n')+'\n';
 if(chg.length)t+='WARDROBE CHANGE (intentional, wins over the references): '+chg.map(x=>m0.tag(x)).join(' / ')+'\n';
 if(plT)t+='[PLACE] '+plT+'\n';if(ms.length===1&&C.viewTxt){const v=one(G(()=>C.viewTxt(P,s0)));if(v)t+='VIEW: '+m0.tag(v)+'\n'}
 t+='BACKGROUND: every piece of furniture and decor keeps its place, shape and size'+(bg.length?', except this intended change: '+bg.join(' / '):'')+'.\n';
 if(lights.length===1)t+='[LIGHT] '+lights[0]+'\n';if(props.length)t+='[PROPS] '+props.join(' / ')+'\n';
 if(blank(P.bName))t+='[PRODUCT] '+one(P.bName)+(blank(P.bIdentity)?'. Brand look: '+one(P.bIdentity)+'. Brand colors go on decor and signs only, never on clothes':'')+'\n';
 if(lock)t+='[APPROVED LOOK] '+lock+'\n';return{t,chars,pl,many:lights.length>1}}
const wd=a=>({'9:16':'vertical 9:16','16:9':'horizontal 16:9','1:1':'square 1:1','4:5':'vertical 4:5'}[a]||a||'vertical 9:16');
const crowd=ms=>ms.some(m=>CROWD.test(txtOf(m.s)));
const less=()=>{const l=(C.lessons?C.lessons():[]).slice(0,10);return l.length?'\nLEARNED FROM PAST MISTAKES, avoid:\n'+l.map(x=>'- '+one(x)).join('\n'):''};
X.video=function(i){const P=p(),m=model(P,i),s=m.s,need=G(()=>imgNeed(i)),F=s.frame&&C.castFrames(P).find(f=>f.id===s.frame),h=header(P,[m],`Shot ${lbl(i)} of ${P.shots.length}, one continuous take, exactly ${m.dur} seconds, ${wd(P.aspect)}, real-time speed`),b=body(m),c=[];
 if(need&&!need.n)c.push('The attached first image is the last frame of the previous shot. Start exactly from it: same positions, pose, framing and light.');
 if(m.cont||i===0&&P.contLock&&P.cont)c.push('CONTINUITY LOCK: the very first frame is identical to the attached frame. Only the motion continues.');
 if(F)c.push('Follow the attached framing reference for where people and furniture stand.');
 if(i>0)c.push('Same screen direction as the previous shot (180-degree rule).');
 const doll=G(()=>C.dollMot(P,i)),mref=G(()=>C.mrefTxt(P,i)),fr=G(()=>C.frameTxt(P,i));
 let t=h.t+'\n'+X.block(b,lbl(i),0,m.dur)+(c.length||fr?'\n[CONTINUITY]\n'+c.concat(fr?[one(fr)]:[]).map(x=>'- '+x).join('\n')+'\n':'')+(doll?'\n[BLOCKING FROM THE DIRECTOR BOARD] (positions, looks and order; it wins over the block above)\n'+doll.trim().replace(/^[\s\S]*?(?=^SHOT )/m,'').replace(/\n\[RULES\][\s\S]*$/,'').split('\n').map(l=>/ says: "/.test(l)?l:m.tag(l)).join('\n').trim()+'\n':'')+(mref?'\n'+mref.trim()+'\n':'')+'\n'+X.RULES({one:1,crowd:crowd([m]),chg:lk(i)||blank(s.bgChg)})+less();
 return C.fitVideo(t,s).replace(/^(قواعد ثابتة للقطة|ممنوع أي كتابة)[^\n]*\n?/gm,'').replace(/\n{3,}/g,'\n\n').trim()};
X.image=function(i,w){const P=p(),m=model(P,i),s=m.s,b=body(m,1),end=w==='b',h=header(P,[m],`ONE single still image: the exact ${end?'LAST':'first'} frame of shot ${lbl(i)}, ${wd(P.aspect)}`,1),F=s.frame&&C.castFrames(P).find(f=>f.id===s.frame);
 const pose=end?one(m.tag(blank(s.endDesc)||blank(s.end)))||'the moment right after the last action: '+(m.A.L[m.A.L.length-1]||b.scene):b.start||'the moment just before the first action, nobody has moved yet'+(m.A.L[0]?'. The next action will be: '+m.A.L[0]+' Do not show it yet':'');
 const doll=G(()=>C.dollPose(P,i,end?'b':'a')),ref=G(()=>C.refNote(P,s));
 const B=(end?'':`SCENE: ${b.scene}\n`)+row('SIZE',b.size)+row('ANGLE',b.angle)+row('FRAME',b.frame)+row('LENS',b.lens)+row('CAMERA NOTE',b.camNote)+row('EMOTION',b.emo)+row('LOOK',b.gaze)+row('POSE',pose)+row('NOT IN THIS IMAGE',b.not);
 return C.fitImage(h.t+(ref?'[REFERENCES] '+m.tag(one(ref))+'\n':'')+(F?'Follow the attached framing reference for positions and angle.\n':'')+(end?'The attached start image is the first frame of the same shot: same people, clothes, place, light and style. Only the result of the action is different.\n':'')+'\nFRAME CONTENT\n'+B+(doll?'\n'+doll.trim()+'\n':'')+`\n[RULES]\n- Show one frozen moment only, no motion blur.\n- Show only what is written. Do not invent people, objects or details.\n- Same faces, ages, hair and clothes as the references${m.K.chars.some(c=>fit(P,c).ref)?', except the clothes written above':''}.\n${crowd([m])?'':'- Only the people listed here.\n'}- One picture: no collage, no split screen, no borders.\nAVOID: text, letters, logos, watermark, distorted hands or faces, extra fingers, extra people.`,P.aspect).replace(/^ممنوع أي كتابة[^\n]*\n?/gm,'').replace(/\n{3,}/g,'\n\n').trim()};
/* كل اللقطات في أمر واحد، متقسمة على حد المنصة */
X.all=function(){const P=p(),mx=Math.min(30,Math.max(8,C.vt()[2]||15)),g=[];let cur=[],T=0;P.shots.forEach((s,i)=>{const d=Math.max(1,+s.dur||4);if(cur.length&&T+d>mx){g.push(cur);cur=[];T=0}cur.push(i);T+=d});if(cur.length)g.push(cur);
 for(let k=1;k<g.length;k++)if(P.shots[g[k][0]].hit==='after'&&g[k-1].length>1)g[k].unshift(g[k-1].pop());/* قبل التلامس وبعده في نفس الفيديو */
 return g.map((L,k)=>{const ms=L.map(i=>model(P,i)),tot=ms.reduce((a,m)=>a+m.dur,0),h=header(P,ms,`${L.length} shots with clean cuts, ${tot} seconds in total, ${wd(P.aspect)}, real-time speed`),refs=[...h.chars.filter(c=>c.img).map(c=>[tagOf(c),c.name]),...h.pl.filter(x=>x.img).map(x=>['the place',x.base||x.name])];let t=0;
  const tx=h.t+(refs.length?'[REFERENCES] '+refs.map((r,n)=>'@Image'+(n+1)+' = '+r[0]).join(', ')+'\n':'')+'\n'+ms.map((m,n)=>{const b=body(m);if(h.many)b.light=one(LT(P,m.s,m.K.places));const c=lk(m.i);if(c)b.scene=[b.scene,'Wardrobe here: '+m.tag(c)].filter(Boolean).join('. ');const r=X.block(b,n+1,t,t+=m.dur);return r}).join('\n')+'\n'+X.RULES({crowd:crowd(ms),chg:ms.some(m=>lk(m.i)||blank(m.s.bgChg))})+less();
  return{t:'الجزء '+(k+1)+': لقطات '+lbl(L[0])+(L.length>1?' لـ '+lbl(L[L.length-1]):'')+' ('+tot+' ث)',n:refs.length?'ارفع الصور بالترتيب: '+refs.map((r,n)=>(n+1)+') '+r[1]).join('، '):'',x:tx}})};
/* ---------- نركّبه مكان الأوامر القديمة، والقديم احتياطي لو حصل خطأ ---------- */
const oV=PR.shotP,oI=PR.imgP;
PR.shotP=i=>{const s=p().shots[i];try{if(s&&s.crew&&s.crew.on&&C.crewOn&&C.crewOn(s))return oV(i);return X.video(i)}catch(e){C.log&&C.log('scheme',e);return oV(i)}};
if(oI)PR.imgP=i=>{try{return X.image(i,'a')}catch(e){C.log&&C.log('scheme',e);return oI(i)}};
const oE=C.endImgP;if(oE)C.endImgP=i=>{try{return X.image(i,'b')}catch(e){return oE(i)}};
/* ---------- قراءة الخانات من رد التقسيم ---------- */
const pick=(L,v)=>{v=blank(v).replace(/[«»"]/g,'');if(!v)return '';const x=L.filter(q=>q[0]).sort((a,b)=>b[1].length-a[1].length).find(q=>v.includes(q[1].replace(/\s*\(.*/,'')))||L.find(q=>q[3]&&q[3].test(v));return x?x[0]:''};
const pairs=(v,f)=>{const o={},A=allCh(p());blank(v).split(/[،,؛;\n]|\s\/\s/).forEach(q=>{const k=q.search(/[:：]/);if(k<1)return;const n=q.slice(0,k).trim(),val=blank(q.slice(k+1)),c=A.find(x=>x.name===n)||A.find(x=>/CHAR/.test(X.tagger([x])(n))),r=val&&f(val);if(r)o[c?c.name:n]=r});return o};
C.schParse=g=>{const o={},z=(k,v)=>{if(v&&(typeof v!=='object'||Object.keys(v).length))o[k]=v};z('who',blank(g('الشخصيات في الكادر')));z('size',pick(X.SIZE,g('حجم اللقطة')));z('ang',pick(X.ANG,g('زاوية الكاميرا')));z('pos',pairs(g('مكان كل شخصية'),v=>pick(X.POS,v)||(/قدام/.test(v)?(/يمين/.test(v)?'fr':'fl'):/يمين/.test(v)?'r':/شمال|يسار/.test(v)?'l':/نص|وسط/.test(v)?'c':/ورا|عمق|خلف/.test(v)?'b':'')));
 z('gz',pairs(g('النظرات'),v=>/كاميرا/.test(v)?'cam':v.replace(/^(بيبص|يبص|ينظر|بتبص)\s*(لـ|ل(?=\s)|على|إلى|الى|في)?\s*/,'')));const e=pairs(g('إحساس كل شخصية'),v=>v),em={},et={};Object.entries(e).forEach(([n,v])=>{const k=pick(C.DEMO,v);if(k)em[n]=k;else et[n]=v});if(KIND!=='film'||!blank(g('الإحساس')))z('emo',em);z('emoT',et);
 if(KIND!=='film'){z('act',blank(g('الأفعال')));z('start',blank(g('وضع البداية')));z('end',blank(g('وضع النهاية')));z('props',blank(g('الأغراض')))}else{const a=blank(g('الأفعال'));if(a)o.act=a}
 if(KIND!=='film'){z('dmove',pick(C.DMOVES,g('حركة الكاميرا')));z('dlens',pick(C.DLENS,g('العدسة')))}
 const h=g('التلامس');if(/قبل/.test(h))o.hit='before';else if(/بعد/.test(h))o.hit='after';const q=blank(g('أسئلة لهشام'));if(q&&!/^(مفيش|بدون|لا يوجد)/.test(q))o.ask=q;return o};
const oX=C.splitExtra;C.splitExtra=P=>oX(P)+X.FMT(KIND);
/* ---------- الأسئلة على الشاشة ---------- */
const FS='width:100%;box-sizing:border-box;min-height:46px;font-size:16px;font-family:inherit;padding:8px;border-radius:10px;border:1px solid #334155;background:#0b1220;color:#fff;margin-top:4px';
function put(P,i,g,v,t){const s=P.shots[i];if(g.k==='who'){const pl=C.shotCast(P,s).places.map(x=>String(x.id).split('#')[0]);s.refC=v;if(!Array.isArray(s.refP))s.refP=[...new Set(pl)];return}
 if(g.k==='pos'){if(v)s.pos=Object.assign({},s.pos,{[g.n]:v})}else if(g.k==='gz'){const x=t||v;if(x)s.gz=Object.assign({},s.gz,{[g.n]:x})}else if(g.k==='emo'){if(t)s.emoT=Object.assign({},s.emoT,{[g.n]:t});else if(v)s.emo=Object.assign({},s.emo,{[g.n]:v})}
 else if(g.k==='note'){const n=(P.cast.ov||[]).find(x=>x.id===g.id);if(n){if(v==='ok')n.nok=String(n.text||'').trim();else n.text=t}}else if(g.k==='wear'){if(t)P.wear=Object.assign({},P.wear,{[g.id]:t})}else if(g.k==='light'){if(t)s.light=t}else if(g.k==='act'){if(t)s.act=t}else if(g.k==='ans'){if(t)s.ansT=t}else if(g.k==='sub'){if(v)['act','move','desc'].some(k=>{if(s[k]&&s[k].includes(g.f)){s[k]=s[k].replace(g.f,v+' '+g.f);return true}return false})}
 else if(g.k==='hit'){if(v==='split')hitSplit(P,i);else if(v)s.hit=v}else if(v)s[g.k]=v}
function hitSplit(P,i){const s=P.shots[i],L=model(P,i).src.L,k=L.findIndex(X.isHit);if(k<0)return;const d=Math.max(2,+s.dur||4),A=Object.assign({},s,{act:L.slice(0,k+1).join('\n'),move:'',hit:'before',end:'',dur:Math.max(2,Math.ceil(d/2)),done:false});
 const B=Object.assign({},s,{act:L.slice(k+1).join('\n'),move:'',hit:'after',start:'',lyric:'',ask:'',desc:'بعد التلامس بلحظة، نفس المكان ونفس أماكن الشخصيات',dur:Math.max(2,Math.floor(d/2)),contLock:false,img:'',imgMode:'new',endImg:'',takes:[],revs:undefined,okVid:undefined,crew:undefined,dolls:undefined,bvid:undefined,vrec:undefined,vrecOn:false,hin:'',done:false});
 const c=cast(P,s).chars.map(x=>x.id);B.refC=c;B.refP=[...new Set(C.shotCast(P,s).places.map(x=>String(x.id).split('#')[0]))];if(!Array.isArray(A.refC)){A.refC=c.slice();A.refP=B.refP.slice()}
 if(A.pos)B.pos=Object.assign({},A.pos);B.emo={};B.emoT={};B.gz={};P.shots.splice(i,1,A,B)}
X.ask=function(list,done){const P=p(),i=list[0];if(i===undefined){done&&done();return}const g=X.gaps(P,i);if(!g.length){X.ask(list.slice(1),done);return}const pv=P.shots[i-1],ps=pv&&[pv.pos,pv.gz,pv.emo,pv.emoT].some(x=>x&&Object.keys(x).length);
 const o=X.sheet(`<b>❓ لقطة ${lbl(i)}: ${g.length} حاجة محتاجة قرارك</b><div class="m" style="margin:4px 0">${esc(String(P.shots[i].desc||'').slice(0,160))}</div>${ps?'<button class="b" data-q="prev" style="width:100%">↩️ زي اللقطة اللي قبلها (أماكن ونظرات وإحساس)</button>':''}${g.map((x,k)=>`<div style="border-top:1px dashed #334155;padding:9px 0"><label for="sq${k}" style="font-size:15px">${esc(x.q)}</label>${x.many?`<div>${x.many.map(a=>`<label style="display:flex;gap:8px;align-items:center;padding:6px 0"><input type="checkbox" data-m="${k}" value="${esc(a[0])}" style="width:22px;height:22px">${esc(a[1])}</label>`).join('')}<label style="display:flex;gap:8px;align-items:center;padding:6px 0"><input type="checkbox" data-m0="${k}" style="width:22px;height:22px">محدش (مكان أو تفصيلة بس)</label></div>`:''}${x.opts?`<select id="sq${k}" style="${FS}"><option value="">— اختار</option>${x.opts.map(a=>`<option value="${esc(a[0])}">${esc(a[1])}</option>`).join('')}</select>`:''}${x.area?`<textarea id="${x.opts?'sx':'sq'}${k}" data-t="${k}" rows="3" style="${FS}">${esc(x.val||'')}</textarea>`:x.txt?`<input id="${x.opts?'sx':'sq'}${k}" data-t="${k}" aria-label="${esc(x.q)}" placeholder="${esc(x.txt)}" style="${FS}">`:''}</div>`).join('')}
 <button class="b g" data-q="ok" style="width:100%;padding:13px">✓ احفظ وكمّل</button><button class="b" data-q="go" style="width:100%;margin-top:8px">${g.some(x=>x.stop)?'كمّل من غير باقي الأسئلة':'كمّل من غير الناقص'}</button><button class="b" data-q="x" style="width:100%;margin-top:8px">إلغاء</button>`,'#f59e0b');
 o.addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(e.target===o){o.remove();return}if(!b)return;const a=b.dataset.q;if(a==='x'){o.remove();return}if(a==='go'){if(g.some(x=>x.stop)&&X.gaps(P,i).some(x=>x.stop)){C.toast('صلّح الملاحظة الأول، أو اختار «مش عن لبسه». من غير كده البرومبت هيطلب لبسين عكس بعض',5000);return}o.remove();X.ask(list.slice(1),done);return}
  if(a==='prev'){const s=P.shots[i],N=cast(P,s).chars.map(c=>c.name),cp=k=>{const v=Object.fromEntries(Object.entries(pv[k]||{}).filter(([n])=>N.includes(n)));if(Object.keys(v).length)s[k]=Object.assign(v,s[k])};['pos','gz','emo','emoT'].forEach(cp);save();o.remove();rr();X.ask(list,done);return}
  const A=g.map((x,k)=>{const q=o.querySelector('select#sq'+k),t=o.querySelector('[data-t="'+k+'"]'),M=[...o.querySelectorAll('[data-m="'+k+'"]:checked')].map(y=>y.value),z=o.querySelector('[data-m0="'+k+'"]:checked');return[x,x.many?(M.length?M:z?[]:null):q?q.value:'',t?t.value.trim():'']}).filter(([x,v,t])=>x.many?v!==null:x.k==='note'||v||t);
  if(!A.length){C.toast('جاوب على سؤال واحد على الأقل، أو كمّل من غيره');return}const n0=P.shots.length;C._page.st.snap&&C._page.st.snap('قبل إجابات السكيم',true);A.sort((x,y)=>(x[0].k==='hit')-(y[0].k==='hit')).forEach(([x,v,t])=>put(P,i,x,v,t));if(C.viewDrop)C.viewDrop();save();o.remove();rr();
  const add=P.shots.length-n0;let rest=list.slice(1);if(add){rest=[i,i+1,...rest.map(k=>k+add)];C.toast('✂️ اللقطة اتقسمت: قبل التلامس وبعده',3500)}else if(A.some(([x])=>x.k==='who'||x.k==='act')||g.some(x=>x.stop))rest=[i,...rest];X.ask(rest,done)})};
/* بوابة: قبل نسخ أو إرسال أي أمر، لو فيه ناقص نسأل */
/* ثم المراجعة بالعربي: ما يتنسخش ولا يتبعتش غير بعد موافقته. اللقطة اللي وافق عليها وما اتغيرتش ما بيتسألش عنها تاني */
const core1=i=>{const s=p().shots[i];return s&&s.crew&&s.crew.on?'':X.block(body(model(p(),i)),lbl(i),0,Math.max(1,+s.dur||4))+'|'+sty()+'|'+lk(i)+'|'+LT(p(),s,[])+'|'+cast(p(),s).chars.map(c=>castLine(p(),c)).join('|')},
 sig=i=>{let h=5381;const t=core1(i);for(let k=0;k<t.length;k++)h=(h*33^t.charCodeAt(k))>>>0;return h.toString(36)};
X.ok=i=>{try{return p().shots[i].arOk===sig(i)}catch(e){return true}};
X.review=function(list,done){const P=p();if(!list.length){done&&done();return}const one1=list.length===1,i=list[0];
 const act=k=>model(P,k).src.L.join('\n'),o=X.sheet(`<b>👀 راجع البرومبت بالعربي${one1?': لقطة '+lbl(i):' ('+list.length+' لقطات)'}</b><div class="m">لو موافق، نفس الكلام ده بيتترجم ويتنسخ بالإنجليزي. الترجمة آلية.</div>${list.map(k=>`<div style="${PRE}">${esc(X.toAr(X.video(k)))}</div>${X.warns(P,k).map(w=>`<div class="m" style="color:#fcd34d">⚠️ ${esc(w)}</div>`).join('')}<details style="margin-top:6px"><summary style="cursor:pointer;padding:8px 0;font-weight:700">✏️ عدّل لقطة ${lbl(k)}</summary><label class="l">الأفعال (كل فعل في سطر)</label><textarea data-ea="${k}" rows="4" style="${FS}">${esc(act(k))}</textarea><label class="l">الحوار</label><textarea data-el="${k}" rows="2" style="${FS}">${esc(P.shots[k].lyric||'')}</textarea></details>`).join('')}
 <button class="b g" data-rv="ok" style="width:100%;padding:13px;margin-top:10px">✓ موافق، كمّل بالإنجليزي</button><button class="b" data-rv="save" style="width:100%;margin-top:8px">💾 احفظ التعديل واعرضه تاني</button><button class="b" data-rv="x" style="width:100%;margin-top:8px">إلغاء</button>`,'#10b981');
 const keep=()=>{let n=0;o.querySelectorAll('[data-ea]').forEach(t=>{const k=+t.dataset.ea,v=t.value.trim(),s=P.shots[k];if(v&&v!==act(k)){s.act=v;const mv=X.split(s.move).filter(x=>!CAMF.test(x));if(mv.length)s.move=X.split(s.move).filter(x=>CAMF.test(x)).join('، ');n++}});o.querySelectorAll('[data-el]').forEach(t=>{const s=P.shots[+t.dataset.el],v=t.value.trim();if(v!==String(s.lyric||'').trim()){s.lyric=v;n++}});return n};
 o.addEventListener('click',e=>{const b=e.target.closest('[data-rv]');if(e.target===o){o.remove();return}if(!b)return;const a=b.dataset.rv;if(a==='x'){o.remove();return}const n=keep();
  if(n||a==='save'){save();o.remove();rr();if(!n)C.toast('مفيش تعديل جديد');X.ask(list.filter(k=>X.gaps(P,k).length),()=>X.review(list,done));return}
  list.forEach(k=>P.shots[k].arOk=sig(k));save();o.remove();rr();done&&done()})};
let pass=false;const SEL='[data-fo],[data-fa],[data-schall],[data-nd^="go:"],[data-a^="shotP:"],[data-a^="imgP:"],[data-a^="imgsP:"],[data-a="pkgSend"],[data-a="kfSend"]';
C.schGate=e=>{if(pass||!e.isTrusted&&!X.test)return;const b=e.target.closest&&e.target.closest(SEL);if(!b)return;const d=b.dataset,P=p();if(!P.shots||!P.shots.length)return;const every=d.fa!==undefined||d.schall!==undefined,i=d.fo!==undefined?+d.fo:d.nd?+d.nd.split(':')[1]:/^(pkgSend|kfSend)$/.test(d.a||'')?+d.i:every?-1:parseInt(d.a.split(':')[1]);
 const all=(every?P.shots.map((s,k)=>k):P.shots[i]?[i]:[]).filter(k=>!(P.shots[k].crew&&P.shots[k].crew.on)),L=all.filter(k=>X.gaps(P,k).length),RV=d.schall!==undefined?[]:all.filter(k=>!X.ok(k));if(!L.length&&!RV.length)return;e.preventDefault();e.stopImmediatePropagation();
 const at=d.fo!==undefined?`[data-fo="${i}"]`:d.fa!==undefined?'[data-fa]':d.schall!==undefined?'[data-schall]':d.nd?`[data-nd="${d.nd}"]`:d.i!==undefined&&/Send$/.test(d.a)?`[data-a="${d.a}"][data-i="${i}"]`:`[data-a="${d.a}"]`;
 X.ask(L,()=>{const now=d.schall!==undefined?[]:every?P.shots.map((s,k)=>k).filter(k=>!(P.shots[k].crew&&P.shots[k].crew.on)&&!X.ok(k)):[i].filter(k=>!X.ok(k));X.review(now,()=>{const q=document.querySelector(at);if(!q)return;pass=true;try{q.click()}finally{pass=false}})})};
/* كارت الحالة جوه كل لقطة */
X.card=i=>{const P=p(),g=X.gaps(P,i),w=X.warns(P,i);return `<div style="border:1px solid ${g.length?'#f59e0b':'#10b981'};border-radius:12px;padding:10px;margin-top:8px"><b>📐 البرومبت: ${g.length?'ناقصه '+g.length:X.ok(i)?'وافقت عليه ✓':'كامل، ومستني موافقتك'}</b>${g.length?`<div class="m" style="color:#fcd34d">${g.slice(0,4).map(x=>esc(x.q)).join('<br>')}${g.length>4?'<br>و'+(g.length-4)+' كمان':''}</div>`:''}${w.map(x=>`<div class="m" style="color:#fcd34d">⚠️ ${esc(x)}</div>`).join('')}<div style="display:flex;gap:6px;margin-top:6px">${g.length?`<button class="b g" data-schq="${i}" style="margin:0;flex:1">❓ جاوب</button>`:''}<button class="b" data-schv="${i}" style="margin:0;flex:1">👀 راجع بالعربي</button></div></div>`};
const oN=window.needCard;window.needCard=i=>{let c='';try{c=X.card(i)}catch(e){C.log&&C.log('scheme card',e)}return c+(oN?oN(i):'')};
const oB=C.boardBar;if(oB)C.boardBar=P=>(P.shots||[]).length?`<button class="b g" data-schall="1" style="width:100%">🎬 برومبت واحد لكل اللقطات (متقسم على حد ${esc(C.targetName())})</button>`+oB(P):oB(P);
/* تعديل الخانات بالاختيار جوه لوحة المخرج */
const oD=C.dirUI;if(oD)C.dirUI=(P,s,i)=>{let K={chars:[]};try{K=cast(P,s)}catch(e){}const S=(k,L,v,l)=>`<div style="min-width:45%"><label class="l">${l}</label><select data-si="${i}" data-sf="${k}">${C.opts([['','— من المكتوب'],...L.map(x=>[x[0],x[1]])],v||'')}</select></div>`;
 return `<details style="margin-top:8px"${s.size||s.ang||s.pos||s.gz?' open':''}><summary style="font-weight:700">📐 حجم اللقطة والزاوية والأماكن والنظرات</summary><div class="row" style="flex-wrap:wrap">${S('size',X.SIZE,s.size,'حجم اللقطة')}${S('ang',X.ANG,s.ang,'زاوية الكاميرا')}${S('hit',[['before','تقف قبل التلامس'],['after','تبدأ بعد التلامس'],['no','مفيش تلامس']],s.hit,'التلامس')}</div>${K.chars.map(c=>`<div class="row"><div><label class="l">${esc(c.name)}: مكانه</label><select data-sp="${i}|pos|${esc(c.name)}">${C.opts([['','—'],...X.POS.map(x=>[x[0],x[1]])],(s.pos||{})[c.name]||'')}</select></div><div><label class="l">بيبص على</label><input data-sp="${i}|gz|${esc(c.name)}" value="${esc(({cam:'الكاميرا',fwd:'قدامه',down:'اللي في إيده'})[(s.gz||{})[c.name]]||(s.gz||{})[c.name]||'')}"></div></div>`).join('')}</details>`+oD(P,s,i)};
document.addEventListener('change',e=>{const t=e.target;if(!t.dataset||t.dataset.sp===undefined)return;const [i,k,n]=t.dataset.sp.split('|'),s=p().shots[+i];if(!s)return;const v=t.value.trim(),z=Object.assign({},s[k]);if(v)z[n]=k==='gz'?({'الكاميرا':'cam','قدامه':'fwd','اللي في إيده':'down'}[v]||v):v;else delete z[n];s[k]=z;save()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-schq],[data-schv],[data-schall]');if(!b)return;if(b.dataset.schall!==undefined){X.show('🎬 كل اللقطات',X.all());return}if(b.dataset.schq!==undefined){X.ask([+b.dataset.schq]);return}const i=+b.dataset.schv;const s1=p().shots[i];if(s1.crew&&s1.crew.on)X.show('📐 برومبت لقطة '+lbl(i),[{x:PR.shotP(i)}]);else X.review([i],()=>C.toast('✓ وافقت على لقطة '+lbl(i)+'. دوس «أمر الفيديو» للنسخ',3500))});
/* أي سطر بيتضاف بعد السكيم (زي ترقيم الصور) ياخد نفس رموز الشخصيات */
C.schTagAll=t=>{try{const f=tagger(p(),allCh(p()).map((c,k)=>Object.assign({},c,{no:k+1})));return t.split('\n').map(l=>/ (says|sings): "/.test(l)||/^(CHAR\d+ = |CHAR\d+ IDENTITY |\[PLACE\])/.test(l)?l:f(l)).join('\n')}catch(e){return t}};
X.model=model;rr();
})();
