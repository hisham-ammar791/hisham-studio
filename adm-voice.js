/* adm-voice.js — 🎧 الصوت في ماكينة الإعلانات: برومبت التعليق والموسيقى، رفع النتيجة، والدمج مع الإعلان.
   الملفات المرفوعة بتتحفظ على الجهاز (IndexedDB) عشان ما تضيعش لما تخرج للتطبيق التاني وترجع. مفيش اتصال بأي خدمة. */
(function(){
const A=window.ADM_PRO,S=window.ADM_SMART,cl=(a,b,c)=>Math.max(b,Math.min(c,a)),wc=A.wc;
const vo=()=>P.vo=P.vo||{};

/* ===== الأرقام بتتكتب زي ما بتتقال ===== */
const U=['صفر','واحد','اتنين','تلاتة','أربعة','خمسة','ستة','سبعة','تمانية','تسعة','عشرة','حداشر','اتناشر','تلتاشر','أربعتاشر','خمستاشر','ستاشر','سبعتاشر','تمنتاشر','تسعتاشر'],T=['','','عشرين','تلاتين','أربعين','خمسين','ستين','سبعين','تمانين','تسعين'],H=['','مية','ميتين','تلتمية','ربعمية','خمسمية','ستمية','سبعمية','تمنمية','تسعمية'],TH=['','','','تلات','أربع','خمس','ست','سبع','تمن','تسع','عشر'];
function say(n){n=Math.floor(n);if(n<20)return U[n];if(n<100)return(n%10?U[n%10]+' و':'')+T[Math.floor(n/10)];if(n<1000)return H[Math.floor(n/100)]+(n%100?' و'+say(n%100):'');if(n<1e6){const k=Math.floor(n/1000),r=n%1000;return(k===1?'ألف':k===2?'ألفين':k<=10?TH[k]+' تلاف':say(k)+' ألف')+(r?' و'+say(r):'')}return String(n)}
function speak(s){return String(s||'').replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/\*/g,'').replace(/\[[^\]]*\]/g,'').replace(/\p{Extended_Pictographic}|\uFE0F/gu,'')
 .replace(/\+?\d[\d\s-]{6,}\d/g,'').replace(/(\d{1,2}):(\d{2})/g,(m,h,q)=>say(+h)+(+q?(+q===30?' ونص':+q===15?' وربع':' و'+say(+q)+' دقيقة'):''))
 .replace(/(\d),(?=\d{3})/g,'$1').replace(/(\d+)\.(\d+)\s*[%٪]/g,(m,a,b)=>say(+a)+(b==='5'?' ونص':' ونقطة '+say(+b))+' في المية').replace(/(\d+)\.(\d+)/g,(m,a,b)=>say(+a)+' ونقطة '+say(+b)).replace(/(\d+)\s*[%٪]/g,(m,n)=>say(+n)+' في المية').replace(/(\d+)\s*(?:ج\.م|جم|ج|EGP)(?![\u0621-\u064A])/g,(m,n)=>say(+n)+' جنيه').replace(/\d+/g,n=>say(+n)).replace(/\s+/g,' ').trim()}
/* جملة لكل مشهد */
function lineOf(s){const c=extract(s),k=s.layout,it=(c.items||[]).filter(Boolean),j=(...a)=>a.filter(Boolean).join(' ');let t;
 if(k==='pro_num')t=j(c.title,c.num,c.sub);else if(k==='pro_vs')t=(c.title?c.title+'. ':'')+'بدل '+c.before+'، بقى '+c.after;
 else if(k==='pro_menu')t=(c.title?c.title+': ':'')+it.map(x=>x.replace(/\s*[:：=]\s*/,' بـ ')).join('، ');else if(k==='pro_ui')t=c.title;else if(k==='pro_steps')t=(c.title?c.title+': ':'')+it.map((x,i)=>['أول حاجة','وبعدها','وبعدين'][Math.min(i,2)]+' '+x).join('، ');
 else if(it.length)t=(c.title?c.title+': ':'')+it.join('، ');else if(k==='pro_end')t=[c.title,c.cta].filter(Boolean).join('. ');else t=[c.title,c.sub,c.cta].filter(Boolean).join('، ');return speak(t)}
const auto=()=>P.scenes.map(lineOf).filter(Boolean).join('\n');
const text=()=>vo().edit&&vo().base===auto()?vo().edit:auto();
const secs=t=>wc(t)/2.2+t.split('\n').length*.25;

/* ===== 🎙️ برومبت التعليق ===== */
const FEEL={hype:['حماسي','[excited]','بحماس وطاقة، سريع وواضح، من غير زعيق','energetic, upbeat, confident, fast but clear'],warm:['دافي وقريب','[warmly]','دافي وودود، كأنه بيكلم صاحبه','warm, friendly, conversational, close to the mic'],lux:['هادي وفخم','[calm]','هادي وواثق وعميق، بسكتات قصيرة','deep, calm, luxurious, slow confident pacing'],fun:['كوميدي خفيف','[playfully]','خفيف الدم ومبتسم، بمبالغة بسيطة','playful, witty, smiling delivery'],info:['موثوق ومعلوماتي','[confidently]','واثق وواضح وهادي','trustworthy, clear, professional']};
const feel=()=>FEEL[vo().feel]?vo().feel:{'هادئ وفخم':'lux','كوميدي خفيف':'fun','معلوماتي وموثوق':'info','عاطفي':'warm'}[P.tone]||(P.motion==='hot'?'hype':'warm');
const TOOLS={eleven:'ElevenLabs',gem:'Gemini (AI Studio)',me:'هسجّل بصوتي'};
const tool=()=>TOOLS[vo().tool]?vo().tool:'eleven',girl=()=>vo().g==='f';
const design=()=>`${girl()?'Egyptian woman':'Egyptian man'}, around ${girl()?30:35} years old, native Cairo accent (Egyptian Arabic). ${FEEL[feel()][3]}. Professional advertising voice-over, clean studio recording, no background music or noise.`;
function voice(){const L=text().split('\n').filter(Boolean),f=FEEL[feel()],t=tool();
 if(t==='eleven')return L.map((x,i)=>(i===0?f[1]+' ':i===L.length-1&&L.length>1?'[confidently] ':'')+x).join('\n\n');
 if(t==='gem')return`اقرا النص ده كتعليق صوتي لإعلان، بصوت ${girl()?'ست مصرية':'راجل مصري'}، بلهجة قاهرية طبيعية. الأداء: ${f[2]}. سكتة قصيرة واضحة بين كل سطر والتاني. المدة حوالي ${Math.round(total())} ثانية. اقرا الكلام اللي بين العلامتين بس، من غير موسيقى ولا مقدمة:\n"""\n${L.join('\n')}\n"""`;
 let a=0;const M=P.scenes.map(s=>{const l=lineOf(s),b=a;a+=s.dur;return[l,b,a]}),own=vo().edit&&vo().base===auto();
 return`الأداء: ${f[2]}.\nاسكت نص ثانية بين كل جملة والتانية (الماكينة بتقطع المشاهد على السكتات دي).\nسجّل في مكان هادي، والموبايل على بعد شبر.\n\n`+(own?L.map((x,i)=>(i+1)+') '+x):M.filter(x=>x[0]).map((x,i)=>(i+1)+') '+x[1].toFixed(1)+'–'+x[2].toFixed(1)+' ث: '+x[0])).join('\n')}

/* ===== 🎵 برومبت الموسيقى ===== */
const MOOD={hype:['حماسية','upbeat modern pop electronic, punchy drums, bright synths, claps',124],lux:['هادية فخمة','elegant cinematic, soft piano, warm strings, deep sub bass',76],fun:['مرحة','playful quirky, pizzicato strings, ukulele, finger snaps, light percussion',108],east:['شرقي مودرن','modern Egyptian oriental pop, darbuka, oud riff, qanun, tight electronic beat',104],epic:['ملحمية','epic cinematic trailer, big drums, brass hits, rising strings',92],soft:['دافية','warm acoustic, gentle guitar, soft pads, light percussion',88],tech:['تقنية','clean minimal tech house, pulsing bass, plucky synth',118]};
const mood=()=>MOOD[vo().mood]?vo().mood:{hype:'hype',warm:'soft',lux:'lux',fun:'fun',info:'tech'}[feel()];
const jin=()=>vo().jin==='1';
function music(){const m=MOOD[mood()],D=Math.round(total()),c=P.scenes.length>1?Math.round(startOf(P.scenes.length-1)):0,h=P.scenes[0]?Math.round(P.scenes[0].dur):3;
 return`${jin()?'Short advertising jingle, '+(girl()?'female':'male')+' vocal in Egyptian Arabic (Cairo dialect), catchy hook':'Instrumental advertising background music, no vocals'}. ${m[1]}. ${m[2]} BPM. About ${D} seconds. Strong start in the first ${h} seconds, steady groove${c>h?`, big accent at ${c} seconds`:''}, clean ending without fade.${AU.voice||!jin()?' Leave space in the mid range for a voice-over.':''}`}
function lyrics(){const L=text().split('\n').filter(Boolean),e=P.scenes[P.scenes.length-1],b=(P.biz||'').trim(),body=e&&e.layout==='pro_end'?L.slice(0,-1):L;return`[Intro]\n\n[Verse]\n${body.join('\n')}\n\n[Hook]\n${[b,b,e?speak(extract(e).cta):''].filter(Boolean).join('\n')}\n\n[End]`}

/* ===== حفظ الملفات ورجوعها ===== */
const key=k=>'aud_'+k,DEC=b=>new OfflineAudioContext(2,44100,44100).decodeAudioData(b);
async function take(file,k){const s=$('aStatus');if(!file)return;s.className='status';s.textContent='بقرا الملف…';let raw,buf;try{raw=await file.arrayBuffer();buf=await DEC(raw.slice(0))}catch(e){s.className='status err';s.textContent='الملف ده مش مقروء. نزّله mp3 أو wav أو m4a وارفعه تاني.';ui();return}
 AU[k]=buf;AU[k+'N']=file.name;dbPut(key(k),{n:file.name,b:raw});stopPlay();
 if(k==='voice'){vo().sig=auto();P.mediaFor=P.biz;pushUndo();const old=total(),hit=window.ADM_FLOW.fitVoice(buf,+P.audio.voiceOff||0),n=P.scenes.length-1;renderStrip();buildSceneUI();s.className='status ok';s.textContent=`✓ اتدمج التعليق (${buf.duration.toFixed(1)} ث)، والمشاهد اتظبطت عليه: من ${old.toFixed(1)} لـ ${total().toFixed(1)} ث.${hit<n?' لقيت '+hit+' سكتة من '+n+'، فاسمعه وعدّل لو محتاج.':''}`}
 else{P.audio.musicOff=lead(buf);$('aMusicOff').value=P.audio.musicOff;s.className='status ok';s.textContent=`✓ اتدمجت الموسيقى (${buf.duration.toFixed(1)} ث).${buf.duration<total()-.5?' أقصر من الإعلان، فهتتكرر.':''} بتوطى لوحدها وقت الكلام وبتقفل بهدوء في الآخر.`}
 toast(s.textContent,5500);save();refresh();ui()}
/* سكتة أول الملف بتتشال */
function lead(b){const d=b.getChannelData(0),h=Math.round(b.sampleRate*.02);for(let i=0;i<d.length&&i<b.sampleRate*8;i+=h){let m=0;for(let j=i;j<i+h&&j<d.length;j+=4)m=Math.max(m,Math.abs(d[j]));if(m>.02)return Math.round(Math.max(0,i/b.sampleRate-.03)*100)/100}return 0}
function drop(k){AU[k]=null;AU[k+'N']='';dbDel(key(k));if(k==='voice')vo().sig='';else{P.audio.musicOff=0;$('aMusicOff').value=0}save();ui()}
(async()=>{for(const k of['voice','music']){const r=await dbGet(key(k));if(r&&r.b&&!AU[k])try{AU[k]=await DEC(r.b.slice(0));AU[k+'N']=r.n}catch(e){}}ui()})();

/* ===== 🎚️ الدمج: مستوى موحّد، والموسيقى توطى وقت الكلام بس ===== */
function level(b,to){if(b._g)return b._g;const d=b.getChannelData(0),h=Math.round(b.sampleRate*.05),e=[];let pk=0;for(let i=0;i+h<d.length;i+=h){let s=0;for(let j=0;j<h;j+=4){const v=d[i+j];s+=v*v;if(v>pk)pk=v;else if(-v>pk)pk=-v}e.push(Math.sqrt(s/(h/4)))}e.sort((x,y)=>x-y);const r=e[Math.floor(e.length*.8)]||.1;return b._g=cl(Math.min(to/Math.max(r,.001),.97/Math.max(pk,.05)*1.35),.25,5)}
function talk(b){if(b._t)return b._t;const d=b.getChannelData(0),h=Math.round(b.sampleRate*.03),e=[];for(let i=0;i+h<=d.length;i+=h){let s=0;for(let j=0;j<h;j+=4)s+=d[i+j]*d[i+j];e.push(Math.sqrt(s/(h/4)))}const q=[...e].sort((x,y)=>x-y),th=Math.max((q[Math.floor(q.length*.95)]||0)*.12,.002),o=[];let a=-1,l=0;e.forEach((v,i)=>{const t=i*.03;if(v>th){if(a<0)a=t;l=t}else if(a>=0&&t-l>.45){o.push([a,l+.03]);a=-1}});if(a>=0)o.push([a,l+.03]);return b._t=o}
window.ADM_MIX={voice:b=>level(b,.17),music:b=>level(b,.15),
 /* بيتنادى من audioStart: عقدة صوت بين الموسيقى والمخرج */
 bus(c,out,from,to,at){const g=c.createGain(),D=total(),off=+P.audio.voiceOff||0,lo=.28,G=g.gain;G.setValueAtTime(1,at(from));if(AU.voice&&P.audio.duck!==false){const L=talk(AU.voice).map(([a,b])=>[a-off,b-off]).filter(([a,b])=>b>from&&a<to);if(L.some(([a])=>a-.15<=from))G.setValueAtTime(lo,at(from));L.forEach(([a,b],i)=>{if(a-.15>from)G.setTargetAtTime(lo,at(a-.15),.07);if(!L[i+1]||L[i+1][0]-b>.7)G.setTargetAtTime(1,at(b+.12),.22)})}
  const f=c.createGain();f.gain.setValueAtTime(1,at(from));if(to>=D-.05&&D>2){const s=Math.max(from,D-1);f.gain.setValueAtTime(1,at(s));f.gain.linearRampToValueAtTime(.0001,at(D))}g.connect(f);f.connect(out);return g}};

/* ===== الواجهة ===== */
const tab=$('tab-audio'),host=document.createElement('div');host.id='sndHost';host.style.cssText='display:flex;flex-direction:column;gap:9px;margin-bottom:9px';tab.prepend(host);
['aScript','aScriptBox','aFit'].forEach(i=>$(i).style.display='none');
const opt=(o,v)=>Object.entries(o).map(([k,n])=>`<option value="${k}"${k===v?' selected':''}>${Array.isArray(n)?n[0]:n}</option>`).join(''),mm=t=>t.toFixed(1)+' ث';
async function copy(t,m){try{await navigator.clipboard.writeText(t);toast(m,4500)}catch(e){prompt('انسخ:',t)}}
function pack(){const R=['إعلان: '+(P.biz||''),'المدة: '+total().toFixed(1)+' ثانية','','===== التعليق الصوتي ('+TOOLS[tool()]+') =====',voice()];if(tool()==='eleven')R.push('','--- وصف الصوت (Voice Design أو لاختيار صوت جاهز) ---',design());R.push('','===== الموسيقى (Suno) — '+(jin()?'أغنية قصيرة':'فعّل Instrumental')+' =====',music());if(jin())R.push('','--- الكلمات (Lyrics) ---',lyrics());return R.join('\n')}
/* 🧰 أدوات ظاهرة تحت الإعلان في كل التبويبات */
function quick(){const h=$('quick');if(!h)return;const lg=P.brand.logoId,b=(k,n,on)=>`<button data-q="${k}" style="padding:10px 4px;font-size:13px;white-space:normal;line-height:1.35${on?';border-color:var(--green)':''}">${on?'✅ ':''}${n}</button>`;
 h.innerHTML='<div style="border:1px solid var(--line);border-radius:12px;padding:9px;margin:8px 0"><div style="font-weight:800;font-size:13px;margin-bottom:7px">🧰 أدوات الإعلان</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:7px">'+b('logo',lg?'غيّر الشعار':'🏷️ ارفع الشعار',lg)+b('exp','⬇️ صدّر الفيديو')+b('vo','📤 برومبت الصوت')+b('vi',AU.voice?'غيّر الصوت':'📥 استورد الصوت',AU.voice)+b('mo','📤 برومبت الموسيقى')+b('mi',AU.music?'غيّر الموسيقى':'📥 استورد الموسيقى',AU.music)+'</div><button data-q="lib" style="width:100%;margin-top:7px;padding:11px 4px">🎵 مكتبة الموسيقى وترشيح المخرج</button></div>';
 const has=f=>()=>{if(!P.scenes.length){toast('ابنِ الإعلان الأول من «① الفكرة»',4000);showTab('idea');return}f()},Q={lib:has(()=>ADM_MUS.lib()),logo:()=>$('adLogo').click(),exp:has(()=>{showTab('export');$('rec').scrollIntoView({block:'center',behavior:'smooth'})}),vo:has(()=>{if(S.staleStop('البرومبت'))return;copy(voice(),'اتنسخ برومبت صوت «'+(P.biz||'')+'» ✓ الصقه في '+TOOLS[tool()]+'، ونزّل الملف، وارجع دوس «استورد الصوت»')}),vi:has(()=>$('aVoiceFile').click()),mo:has(()=>{if(S.staleStop('البرومبت'))return;copy(music(),'اتنسخ برومبت موسيقى «'+(P.biz||'')+'» ✓ الصقه في Suno، ونزّل الملف، وارجع دوس «استورد الموسيقى»')}),mi:has(()=>$('aMusicFile').click())};
 h.querySelectorAll('[data-q]').forEach(e=>e.onclick=Q[e.dataset.q])}
function ui(){quick();if(!tab.classList.contains('on'))return;const F0=document.activeElement;if(F0&&F0.id==='voTxt')return;if(!P.scenes.length){host.innerHTML='<div class="note">ابنِ الإعلان الأول، وبعدها برومبت الصوت والموسيقى يظهر هنا.</div>';return}
 const t=text(),n=secs(t),D=total(),old=AU.voice&&vo().sig&&vo().sig!==auto();
 const file=(k,l)=>AU[k]?`<div class="g"><b>✅</b><span>${l}: ${String(AU[k+'N']||'ملفك').replace(/[<&]/g,'')} (${mm(AU[k].duration)})</span><button class="sm danger" data-x="${k}">شيله</button></div>`:'';
 host.innerHTML=`<h3>🎙️ ① التعليق الصوتي</h3><div class="grid2"><label>هتعمله فين؟<select data-v="tool">${opt(TOOLS,tool())}</select></label><label>الصوت<select data-v="g">${opt({m:'راجل',f:'ست'},girl()?'f':'m')}</select></label></div><label>الإحساس<select data-v="feel">${opt(FEEL,feel())}</select></label>
 <label>الكلام (سطر لكل مشهد، وعدّله براحتك)<textarea id="voTxt" rows="6"></textarea></label><div class="m">حوالي ${mm(n)} كلام، والإعلان ${mm(D)}. ${n>D*1.35?'الكلام أطول، فالمشاهد هتطول عليه بعد الرفع.':'المشاهد هتتظبط على التسجيل لوحدها بعد الرفع.'}${vo().edit?' <button class="sm" id="voRe">↩️ رجّع كلام المشاهد</button>':''}</div>
 <button class="pri" id="voCp" style="width:100%">📤 صدّر ${tool()==='me'?'ورقة التسجيل':'برومبت الصوت'} (نسخ)</button>${tool()==='eleven'?'<button class="sm" id="voDs" style="width:100%">📋 انسخ وصف الصوت (لو هتصمم صوت جديد)</button>':''}
 ${old?'<div class="note" style="border-color:var(--red)">⚠️ التعليق المرفوع متسجل على كلام قديم. انسخ البرومبت الجديد وارفع تسجيل جديد.</div>':''}${file('voice','التعليق')}<button id="upV" style="width:100%">📥 ${AU.voice?'غيّر الصوت':'استورد الصوت الجاهز'}</button>
 <hr><h3>🎵 ② الموسيقى</h3><div class="grid2"><label>النوع<select data-v="mood">${opt(MOOD,mood())}</select></label><label>شكلها<select data-v="jin">${opt({0:'موسيقى بس',1:'أغنية إعلان قصيرة'},jin()?'1':'0')}</select></label></div>
 <button class="pri" id="muCp" style="width:100%">📤 صدّر برومبت الموسيقى لـ Suno (نسخ)</button>${jin()?'<button class="sm" id="muLy" style="width:100%">📋 انسخ كلمات الأغنية (خانة Lyrics)</button>':'<div class="m">في Suno فعّل Instrumental عشان ما يغنيش.</div>'}
 ${jin()&&AU.voice?'<div class="m">⚠️ أغنية فيها غنا مع تعليق صوتي هيتلخبطوا. اختار واحد فيهم.</div>':''}${file('music','الموسيقى')}<button id="upM" style="width:100%">📥 ${AU.music?'غيّر الموسيقى':'استورد الموسيقى الجاهزة'}</button>
 <button class="sm" id="sndAll" style="width:100%;margin-top:8px">📤 شارك الاتنين أو نزّلهم في ملف</button><hr><h3>🎚️ ③ الدمج</h3>`;
 $('voTxt').value=t;$('voTxt').oninput=e=>{const v=vo();v.base=auto();v.edit=e.target.value;if(!v.edit.trim())v.edit='';save()};$('voTxt').onblur=()=>setTimeout(ui,150);
 host.querySelectorAll('[data-v]').forEach(e=>e.onchange=()=>{vo()[e.dataset.v]=e.value;save();ui()});host.querySelectorAll('[data-x]').forEach(e=>e.onclick=()=>drop(e.dataset.x));
 const go=f=>()=>{if(S.staleStop('البرومبت'))return;f()};
 if($('voRe'))$('voRe').onclick=()=>{vo().edit='';save();ui()};
 $('voCp').onclick=go(()=>copy(voice(),tool()==='me'?'اتنسخت ورقة التسجيل ✓':'اتنسخ صوت «'+(P.biz||'')+'» ✓ الصقه في '+TOOLS[tool()]+'، ونزّل الصوت، وارجع ارفعه هنا'));if($('voDs'))$('voDs').onclick=go(()=>copy(design(),'اتنسخ وصف الصوت ✓'));
 $('muCp').onclick=go(()=>copy(music(),'اتنسخت موسيقى «'+(P.biz||'')+'» ✓ الصقه في Suno في خانة Style'+(jin()?'، والكلمات في Lyrics':'')+'، وارجع ارفع الملف هنا'));if($('muLy'))$('muLy').onclick=go(()=>copy(lyrics(),'اتنسخت الكلمات ✓'));
 $('sndAll').onclick=go(async()=>{const t=pack();if(navigator.share)try{await navigator.share({title:'برومبت الصوت والموسيقى',text:t});return}catch(e){if(e&&e.name==='AbortError')return}await saveFile('برومبت الصوت والموسيقى - '+((P.biz||'إعلان').replace(/[\\/:*?"<>|#&]/g,' ').trim())+'.txt',new Blob([t],{type:'text/plain;charset=utf-8'}))});
 $('upV').onclick=()=>$('aVoiceFile').click();$('upM').onclick=()=>$('aMusicFile').click()}
/* الخانات القديمة: الرفع من الزراير الجديدة، والباقي تحت */
{const lab=i=>$(i).closest('label');lab('aMusicFile').style.display='none';lab('aVoiceFile').style.display='none';const h=[...tab.querySelectorAll(':scope>h3')];if(h[1])h[1].style.display='none';if(h[0])h[0].style.display='none';$('aMusic').closest('label').firstChild.textContent='موسيقى الماكينة (لو ما رفعتش موسيقى)';const hr=tab.querySelector(':scope>hr');if(hr)hr.style.display='none'}
const _b=bindAudioUI;bindAudioUI=function(){_b();$('aMusicFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';await take(f,'music')};$('aVoiceFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';await take(f,'voice')};$('aClearMusic').onclick=()=>drop('music');$('aClearVoice').onclick=()=>drop('voice')};
$('newAd2').addEventListener('click',()=>{if(!P.scenes.length){drop('voice');drop('music');P.vo={};$('aStatus').textContent=''}});
const _t=showTab;showTab=function(n){_t(n);if(n==='audio')ui()};
const _r=rebuildAll;rebuildAll=function(){_r();ui()};
quick();
window.ADM_VOICE={quick,voice,design,music,lyrics,text,speak,say,pack,take,drop,talk,stale:()=>!!(AU.voice&&vo().sig&&vo().sig!==auto())};
})();
