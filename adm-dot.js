/* 🤖 طلب Dot: أمر واحد منظم بكل خامات الإعلان (صور، تعليق، موسيقى، مؤثرات، برومبتات الفيديو)،
   واستقبال الملفات وتركيبها في أماكنها من أسمائها. النقل بإيد هشام: مفيش ربط آلي مع ChatGPT.
   ومعاه: حفظ لقطات الفيديو على الجهاز، ومؤثر صوتي خاص بكل مشهد. بيتحمّل بعد adm-types.js. */
(function(){
const T=window.ADM_TYPES,V=window.ADM_VOICE,G=window.ADM_SAFE,A=window.ADM_PRO,cx=s=>String(s==null?'':s).trim(),esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),p2=n=>String(n).padStart(2,'0');

/* ---------- 🎥 الفيديو بيتحفظ على الجهاز ويرجع بعد قفل الصفحة ---------- */
const _lv=loadVideoFile;loadVideoFile=async function(f){const id=await _lv(f);VIDS[id].sv=1;dbPut(id,f);return id};
let vb=null;
function backVids(){return vb||(vb=(async()=>{const L=(P.videos||[]).filter(id=>!VIDS[id]);let n=0;for(const id of L){const f=await dbGet(id);if(!f)continue;try{const k=P.videos.slice(),t=await _lv(f);VIDS[id]=VIDS[t];VIDS[id].sv=1;delete VIDS[t];P.videos=k;n++}catch(e){}}
 if(n)P.scenes.forEach(s=>{const v=s.content&&s.content.vid;if(v&&L.includes(v)&&VIDS[v]){const d=s.dur;relayout(s,true);s.dur=d}});return n})().finally(()=>{vb=null}))}
const _ri=restoreImages;restoreImages=async function(){const n=await backVids();await backFx();await _ri();if(n)rebuildAll()};
/* فيديوهات ومؤثرات مش مستخدمة في المشروع ولا في نسخ الرجوع بتتمسح عشان المساحة */
async function sweep(){const db=await openDB();if(!db)return;const keys=await new Promise(r=>{try{const q=db.transaction('media','readonly').objectStore('media').getAllKeys();q.onsuccess=()=>r(q.result||[]);q.onerror=()=>r([])}catch(e){r([])}}),old=keys.filter(k=>/^(vid_|fx_)/.test(k));if(!old.length)return;const used=snapshot()+JSON.stringify((await dbGet('xfer_backups')||[]).map(b=>b.json))+((await dbGet('project_fallback')||{}).json||'');for(const k of old)if(!used.includes(k)&&!undoStack.some(u=>u.includes(k)))await dbDel(k)}
G.readyP.then(()=>setTimeout(sweep,4000));

/* ---------- 🔊 مؤثر خاص بكل مشهد ---------- */
const FX={};
async function backFx(){for(const s of P.scenes||[]){if(!s.fxId||FX[s.fxId])continue;const r=await dbGet(s.fxId);if(r&&r.b)try{FX[s.fxId]=await new OfflineAudioContext(2,44100,44100).decodeAudioData(r.b.slice(0))}catch(e){}}}
async function setFx(sc,file){const raw=await file.arrayBuffer(),b=await new OfflineAudioContext(2,44100,44100).decodeAudioData(raw.slice(0)),id='fx_'+uid();FX[id]=b;await dbPut(id,{n:file.name,b:raw});sc.fxId=id;P.audio.sfx=true;$('aSfx').checked=true}
const _ss=scheduleSfx;scheduleSfx=function(c,o,l,from,to,at){_ss(c,o,l,from,to,at);let a=0;P.scenes.forEach(sc=>{const s=a;a+=sc.dur;const b=sc.fxId&&FX[sc.fxId];if(!b)return;const st=Math.max(s,from),of=st-s,en=Math.min(s+Math.min(b.duration,sc.dur+.25),to);if(en-st<.03||of>=b.duration)return;const n=c.createBufferSource(),g=c.createGain();n.buffer=b;g.gain.setValueAtTime(1.25,at(st));g.gain.setValueAtTime(1.25,at(Math.max(st,en-.12)));g.gain.linearRampToValueAtTime(.0001,at(en));n.connect(g);g.connect(o);n.start(at(st),of);n.stop(at(en)+.02);l.push(n)})};

/* ---------- المشاهد واللي ناقص كل مشهد ---------- */
const Q=()=>(P.src||{}).shots||[],ad=()=>P.scenes.filter(s=>!s.endCard);
const sceneOf=n=>Q().length&&P.scenes.some(s=>s.si!==undefined)?P.scenes.find(s=>s.si===n-1):ad()[n-1];
const code=()=>{if(!P.dotCode){const S='ABCDEFGHJKMNPQRSTUVWXYZ23456789';P.dotCode='AD'+Array.from({length:4},()=>S[Math.random()*S.length|0]).join('');save()}return P.dotCode};
const has=sc=>{const c=(sc||{}).content||{};return c.vid&&VIDS[c.vid]?'vid':c.img&&IMGS[c.img]?'img':''};
function rows(){const q=Q(),n=q.length||ad().length;return Array.from({length:n},(_,i)=>{const s=q[i]||{},sc=sceneOf(i+1),e=sc?extract(sc):{};return{n:i+1,s,sc,dur:sc?sc.dur:+s.dur||3,ex:q.length?ADT.exec(Object.assign({},s,{img:s.imgId}),P.adType):has(sc)?'code':'code',say:cx(s.lyric),scr:cx(s.screen)||cx(e.title).replace(/\*/g,''),desc:cx(s.desc),m:has(sc)}})}
const OPT={img:'الصور',vid:'برومبتات الفيديو',voice:'التعليق الصوتي',music:'الموسيقى',fx:'المؤثرات'};
const on=k=>!P.dotOff||!P.dotOff[k];
/* كل ملف مطلوب: الاسم ووصفه */
function want(){const C=code(),R=rows(),L=[],t=ADT.get(P.adType)||{};
 if(on('img')){if(t.k==='prod3d'&&!A.prods().length)L.push({f:C+'-product.png',k:'img',t:'صورة المنتج الحقيقي من الصورة المرفقة: نفس العبوة والاسم بالحرف، خلفية شفافة، من الأمام، إضاءة استوديو. لو مفيش صورة مرفقة اطلبها من هشام وما تخترعش عبوة.'});
  R.forEach(r=>{if(!['img','ai','blender'].includes(r.ex)||r.m)return;L.push({f:C+'-'+p2(r.n)+'.png',k:'img',r,t:(r.ex==='img'?'صورة اللقطة':'صورة بداية الفيديو (أول كادر)')+': '+(r.desc||'مشهد يخدم الكلام «'+(r.say||r.scr)+'»')+[r.s.cam&&' | الكاميرا: '+r.s.cam,r.s.light&&' | الإضاءة: '+r.s.light,r.s.look&&' | اللبس: '+r.s.look].filter(Boolean).join('')})})}
 if(on('vid'))R.forEach(r=>{if(!['ai','blender'].includes(r.ex)||r.m==='vid')return;L.push({f:C+'-'+p2(r.n)+'.mp4',k:'vid',r,t:Math.max(1,Math.round(r.dur))+' ثواني، حركة واحدة'+(r.s.move?': '+r.s.move:'')+'. اكتب البرومبت من صورة البداية'+(r.ex==='blender'?' ومرجع حركة Blender لو متاح عندك':'')})});
 if(on('voice')&&words().length)L.push({f:C+'-voice.mp3',k:'voice',t:'التعليق الصوتي'});
 if(on('music')&&(P.vo||{}).jin!=='1')L.push({f:C+'-music.mp3',k:'music',t:'موسيقى من غير غناء'});
 if(on('fx'))R.forEach(r=>{const x=cx(r.s.sfx);if(x||r.desc&&!['toon','board','audio','carousel'].includes(t.k))L.push({f:C+'-sfx-'+p2(r.n)+'.mp3',k:'fx',r,t:(x||'صوت المكان والفعل اللي في اللقطة: '+r.desc)+' | لحد '+r.dur.toFixed(1)+' ث'})});
 return L}
function words(){const L=Q().map(s=>cx(s.lyric)).filter(x=>x&&!/^(بدون|لا يوجد)$/.test(x));return L.length?L:P.scenes.length?V.text().split('\n').map(cx).filter(Boolean):[]}
const plan=R=>{if(!Q().some(s=>cx(s.lyric)))return'';let a=0,k=0;return R.map(r=>{const s=a;a+=r.dur;return r.say&&!/^(بدون|لا يوجد)$/.test(r.say)?'  سطر '+(++k)+': من '+(s+.2).toFixed(1)+' إلى '+Math.max(s+.6,a-.4).toFixed(1)+' ث':''}).filter(Boolean).join('\n')};
const got=f=>{const k=f.k,r=f.r;if(k==='voice')return!!AU.voice;if(k==='music')return!!AU.music;if(k==='fx')return!!(r.sc&&r.sc.fxId&&FX[r.sc.fxId]);return false};

/* ---------- الطلب ---------- */
function order(){const L=want(),R=rows(),t=ADT.get(P.adType),b=(P.src||{}).brand||{},[W,H]=dims(),hl=t&&t.health||/صيدل|دوا|عياد|طب|أسنان|اسنان/.test((P.biz||'')+' '+(P.idea||'')),pick=k=>L.filter(x=>x.k===k&&!got(x)),line=x=>'- '+x.f+'\n  '+x.t,tot=P.scenes.length?total():R.reduce((a,r)=>a+r.dur,0),C=code(),real=R.filter(r=>r.ex==='real'&&!r.m),o=[];
 o.push(`أنت Dot، المدير الإبداعي ومنفّذ الخامات في فريق هشام عمار. المطلوب منك تنفيذ ملفات حقيقية تتنزّل، مش وصف ليها.`,`كود الإعلان: ${C}`,`النشاط: ${P.biz||b.name||'[اسم النشاط]'}${t?'\nنوع الإعلان: '+t.n.replace(/^\S+\s/,'')+' ('+t.d+')':''}\nالمقاس: ${P.ratio} (${W}×${H})\nالمدة: ${tot.toFixed(1)} ثانية${b.identity?'\nهوية البراند: '+b.identity:''}${b.audience?'\nالجمهور: '+b.audience:''}${b.offer?'\nالعرض (بالحرف، من غير زيادة): '+b.offer:''}`);
 const rf=((P.src||{}).refs||[]).filter(r=>r.imgId);if(rf.length)o.push('المراجع المرفقة: '+rf.map((r,i)=>(i+1)+') '+r.name).join('، ')+'\nالتزم بيها بالحرف: نفس الوشوش واللبس والمكان والمنتج في كل الصور.');
 o.push('===== الإعلان لقطة بلقطة =====\n'+R.map(r=>`${p2(r.n)} | ${r.dur.toFixed(1)}ث | الكلام: ${r.say||'بدون'}${r.scr&&r.scr!==r.say?' | على الشاشة: '+r.scr:''}${r.desc?'\n   المشهد: '+r.desc:''}`).join('\n'));
 let s=pick('img');if(s.length)o.push('===== 🖼️ الصور =====\n'+s.map(line).join('\n')+'\nمن غير أي كلام أو لوجو أو علامة مائية جوه الصورة: النص والشعار بيتحطوا في الماكينة. سيب التلت اللي تحت هادي عشان الكلام يتقري. نفس الإضاءة والألوان في كل الصور.\nاعمل أول صورة بس وخد موافقة هشام، وبعدها كمّل الباقي.');
 s=pick('vid');if(s.length)o.push('===== 🎥 برومبتات الفيديو =====\n'+s.map(line).join('\n')+'\nلو عندك أداة توليد فيديو متوصلة نفّذ بيها. لو مفيش، قول كده صراحة، وسلّم برومبت لكل لقطة وهشام يولّدها في Seedance أو Flow ويسمّي الفيديو بنفس الاسم. ما تعملش سلايد شو بدل الفيديو.\nالبرومبت بالعربي الأول في خانات: مين بيعمل إيه وفين / الكاميرا / الإضاءة / اللبس / الإحساس. كل سطر حركة واحدة، واقطع قبل أي تلامس. الإنجليزي بعد موافقة هشام. لو حاجة مش واضحة اسأله.');
 s=pick('voice');if(s.length)o.push('===== 🎙️ التعليق الصوتي =====\n- '+s[0].f+'\n  الصوت: '+V.design()+''+(plan(R)?'\n  ملف واحد طوله '+tot.toFixed(1)+' ثانية بالظبط، وكل سطر يبدأ في وقته والباقي سكوت (الماكينة بتقطع المشاهد على السكوت، ولازم نص ثانية على الأقل بين السطور):\n'+plan(R):'\n  ملف واحد، ونص ثانية سكوت بين كل سطر والتاني (الماكينة بتقطع المشاهد على السكوت).')+'\n  من غير موسيقى. التوقيتات ما تتقريش. اقرا الكلام ده بس:\n"""\n'+words().join('\n')+'\n"""\nالنطق مصري قاهري. لو النطق طلع فصحى أو خواجة، قول كده لهشام وهيسجّله أو يعمله في ElevenLabs.');
 s=pick('music');if(s.length)o.push('===== 🎵 الموسيقى =====\n- '+s[0].f+'\n  '+V.music().replace(/About \d+ seconds/,'About '+Math.ceil(tot)+' seconds')+'\n  موسيقى أصلية من غير غناء، ومن غير تقليد أغنية أو فنان.');
 s=pick('fx');if(s.length)o.push('===== 🔊 المؤثرات =====\n'+s.map(line).join('\n')+'\nكل مؤثر في ملف لوحده، من غير موسيقى ولا كلام، ويبدأ من أول ثانية.');
 o.push('===== قواعد التسليم =====\n1) أسماء الملفات بالحرف زي ما هي فوق، والأحسن كلها في ملف مضغوط واحد: '+C+'.zip\n2) ممنوع سعر أو رقم أو رأي عميل أو معلومة مش مكتوبة هنا. الناقص اسأل عنه.'+(hl?'\n3) مجال صحي: ممنوع وعد بنتيجة أو علاج، وممنوع صور قبل وبعد، وممنوع دكتور أو مريض متولّد يتقدّم كأنه حقيقي.':'')+'\n'+(hl?4:3)+') أي حاجة مش متاحة عندك قولها صراحة، وما تسلّمش بديل من غير ما تقول.\n'+(hl?5:4)+') في الآخر جدول: اسم الملف | اتنفّذ ولا لأ | المدة أو المقاس | ملاحظة. وسمّع واتفرّج على اللي عملته قبل التسليم.');
 if(real.length)o.push('لقطات هشام هيصوّرها بنفسه وما تتولدش: '+real.map(r=>p2(r.n)).join('، '));
 return o.join('\n\n')}
async function refFiles(){const o=[];const add=async(id,n)=>{const c=await T.load(id);if(!c)return;const b=await new Promise(r=>IMGS[c].toBlob(r,'image/png'));if(b)o.push(new File([b],n+'.png',{type:'image/png'}))};let i=0;for(const r of (P.src||{}).refs||[])if(r.imgId&&i<8)await add(r.imgId,'ref-'+(++i)+'-'+cx(r.name).replace(/[\\/:*?"<>|]+/g,' '));if(!i)for(const id of A.prods().slice(0,2))await add(id,'product-'+(++i));return o}
const ready=()=>{if(!P.scenes.length&&!Q().length){toast('ابنِ الإعلان الأول، أو انقله من الاستوديو',4000);return false}if(window.ADM_SMART.isStale()&&!Q().length){ADM_SMART.staleStop('طلب Dot');return false}if(!want().some(x=>!got(x))){toast('مفيش حاجة ناقصة تتطلب. كل الخامات موجودة ✓',4000);return false}return true};
async function copyIt(t){try{await navigator.clipboard.writeText(t);return true}catch(e){prompt('انسخ:',t);return true}}
async function send(){if(!ready())return;const t=order(),F=await refFiles();await copyIt(t);if(F.length&&navigator.canShare&&navigator.canShare({files:F})){try{await navigator.share({files:F,text:t.length<=15000?t:'الصق الطلب هنا (اتنسخ)'});return}catch(e){if(e&&e.name==='AbortError')return}}toast('الطلب اتنسخ ✓ الصقه لـDot'+(F.length?'، وارفق صور المراجع بإيدك':''),5000)}

/* ---------- الاستقبال: ملفات أو ZIP ---------- */
const MIME={png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',mp4:'video/mp4',webm:'video/webm',mov:'video/quicktime',mp3:'audio/mpeg',wav:'audio/wav',m4a:'audio/mp4',ogg:'audio/ogg',aac:'audio/aac',flac:'audio/flac'},ext=n=>(/\.([a-z0-9]+)$/i.exec(n)||['',''])[1].toLowerCase();
async function unzip(f){const b=new Uint8Array(await f.arrayBuffer()),v=new DataView(b.buffer),o=[];let e=b.length-22;while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw new Error('zip');let n=v.getUint16(e+10,true),q=v.getUint32(e+16,true),sum=0;
 for(;n-->0;){if(v.getUint32(q,true)!==0x02014b50)break;const m=v.getUint16(q+10,true),cs=v.getUint32(q+20,true),us=v.getUint32(q+24,true),nl=v.getUint16(q+28,true),nm=new TextDecoder().decode(b.subarray(q+46,q+46+nl)),lo=v.getUint32(q+42,true);q+=46+nl+v.getUint16(q+30,true)+v.getUint16(q+32,true);const base=nm.split('/').pop();if(!MIME[ext(base)]||/^\._|__MACOSX/.test(nm))continue;if((sum+=us)>6e8)throw new Error('big');
  const st=lo+30+v.getUint16(lo+26,true)+v.getUint16(lo+28,true),d=b.subarray(st,st+cs);let blob;if(m===0)blob=new Blob([d]);else if(m===8)blob=await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob();else continue;o.push(new File([blob],base,{type:MIME[ext(base)]}))}return o}
/* الاسم ← مكانه. (1) والمسافات اللي بيضيفها الموبايل بتتشال */
function slot(f){const e=ext(f.name),mt=(f.type||MIME[e]||'').split('/')[0],kind=mt==='image'?'img':mt==='video'?'vid':mt==='audio'?'aud':'';let n=f.name.replace(/\.[^.]+$/,'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\s*\(\d+\)\s*$/,'').trim(),c='';const m=/^(AD[A-HJ-NP-Z2-9]{4})[-_ ]+/i.exec(n);if(m){c=m[1].toUpperCase();n=n.slice(m[0].length)}let to='';
 if(kind==='aud')to=/voice|تعليق|صوت|narrat/i.test(n)?'voice':/music|موسيق/i.test(n)?'music':(/(?:sfx|fx|مؤثر)\D*(\d{1,2})\b/i.exec(n)||[])[1]?'fx:'+ +/(?:sfx|fx|مؤثر)\D*(\d{1,2})\b/i.exec(n)[1]:'';
 else if(kind==='img'&&/product|منتج/i.test(n))to='product';else if(kind==='img'&&/^(logo|شعار)$/i.test(n))to='logo';else if(kind){const q=/^(?:shot|لقطة|scene)?[-_ ]*(\d{1,2})$/i.exec(n);if(q)to='shot:'+ +q[1]}
 if(/:/.test(to)&&!sceneOf(+to.split(':')[1]))to='';return{f,kind,c,to}}
async function take(files){let L=[];for(const f of files){if(ext(f.name)==='zip'||/zip/.test(f.type)){try{L.push(...await unzip(f))}catch(e){toast(e.message==='big'?'الملف المضغوط كبير جدًا. فكّه وارفع الملفات على مرتين':'الملف المضغوط ده ما اتفتحش. فكّه وارفع الملفات نفسها',5000)}}else L.push(f)}
 L=L.map(slot).filter(x=>x.kind);if(!L.length){toast('مفيش صور أو فيديو أو صوت في اللي اخترته',4000);return}
 if(!P.scenes.length||Q().length&&!P.scenes.some(s=>s.si!==undefined)){await T.build(!P.scenes.length);if(!P.scenes.length)return;L=L.map(x=>slot(x.f))}
 const bad=L.filter(x=>x.c&&P.dotCode&&x.c!==P.dotCode);if(bad.length&&!confirm(bad.length+' ملف عليه كود إعلان تاني ('+bad[0].c+')، والإعلان المفتوح كوده '+P.dotCode+'.\nموافق = ركّبهم هنا برضه، إلغاء = سيبهم.'))L=L.filter(x=>!bad.includes(x));if(!L.length)return;
 if(L.some(x=>!x.to))ask(L);else await put(L)}
function ask(L){const N=rows().length,o=k=>[['','سيبه'],...(k==='aud'?[['voice','التعليق الصوتي'],['music','الموسيقى'],...Array.from({length:N},(_,i)=>['fx:'+(i+1),'مؤثر لقطة '+(i+1)])]:[...Array.from({length:N},(_,i)=>['shot:'+(i+1),'لقطة '+(i+1)]),...(k==='img'?[['product','صورة المنتج'],['logo','الشعار']]:[])])].map(x=>`<option value="${x[0]}">${x[1]}</option>`).join('');
 openModal('📥 كل ملف مكانه فين؟',b=>{b.innerHTML='<div class="m">الملفات اللي اسمها واضح اتحددت لوحدها. حدّد الباقي.</div>'+L.map((x,i)=>`<label>${esc(x.f.name)}<select data-sl="${i}">${o(x.kind)}</select></label>`).join('')+'<button class="pri" id="dotPut" style="width:100%">ركّبهم</button>';L.forEach((x,i)=>{b.querySelector(`[data-sl="${i}"]`).value=x.to});b.querySelector('#dotPut').onclick=()=>{L.forEach((x,i)=>x.to=b.querySelector(`[data-sl="${i}"]`).value);$('modalBg').classList.remove('open');put(L)}})}
async function put(L){L=L.filter(x=>x.to);if(!L.length)return;/* نفس المكان مرتين: الفيديو يغلب صورة البداية، والأخير يغلب */const M=new Map();L.forEach(x=>{const o=M.get(x.to);if(!o||!(o.kind==='vid'&&x.kind==='img'))M.set(x.to,x)});L=[...M.values()];
 const rep=L.filter(x=>x.to==='voice'&&AU.voice||x.to==='music'&&AU.music||/^shot:/.test(x.to)&&has(sceneOf(+x.to.slice(5))));if(rep.length&&!confirm('هيتبدّل الموجود في: '+rep.map(x=>x.to==='voice'?'التعليق':x.to==='music'?'الموسيقى':'لقطة '+x.to.slice(5)).join('، ')+'. تكمّل؟'))L=L.filter(x=>!rep.includes(x));if(!L.length)return;
 pushUndo();const ok=[],no=[],ord={product:0,logo:1,shot:2,fx:3,music:4,voice:5},w=x=>ord[x.to.split(':')[0]];L.sort((a,b)=>w(a)-w(b));
 for(const x of L){const[k,n]=x.to.split(':'),nm=k==='shot'?'لقطة '+n:k==='fx'?'مؤثر '+n:{product:'المنتج',logo:'الشعار',voice:'التعليق',music:'الموسيقى'}[k];try{
  if(k==='shot'){const r=await T.place(sceneOf(+n),x.f);if(r!==true){no.push(nm+' ('+r+')');continue}}
  else if(k==='fx')await setFx(sceneOf(+n),x.f);
  else if(k==='product'){const id=await loadImgFile(x.f,true);P.scenes.forEach(s=>{if(A.isPro(s)&&['pro_hook','pro_hero'].includes(s.layout)){const d=s.dur;s.content=extract(s);s.content.img=id;relayout(s,true);s.dur=d}})}
  else if(k==='logo'){const id=await loadImgFile(x.f,true);P.images=P.images.filter(q=>q!==id);P.brand.logoId=id}
  else{const b0=AU[k];await V.take(x.f,k);if(AU[k]===b0){no.push(nm+' (الملف مش مقروء)');continue}}
  ok.push(nm)}catch(e){no.push(nm+' (الملف مش مقروء)')}}
 P.mediaFor=P.biz||'';cur.layer=null;cur.mode='edit';cur.scene=Math.min(cur.scene,P.scenes.length-1);renderMediaList();rebuildAll();save();G.panel();ui((ok.length?'✓ اتركّب: '+ok.join('، '):'')+(no.length?(ok.length?'\n':'')+'⚠️ ما اتركّبش: '+no.join('، '):''));toast(ok.length?'✓ اتركّب '+ok.length+' ملف'+(no.length?'، و'+no.length+' لأ':''):'مفيش ملف اتركّب',4500)}

/* ---------- الواجهة ---------- */
const box=document.createElement('details');box.id='dotBox';box.style.cssText='border:1px solid var(--line);border-radius:12px;padding:9px;margin:8px 0;font-size:13px';$('quick').after(box);let note='';
function ui(n){if(n!==undefined)note=n;const any=P.scenes.length||Q().length;let L=[];try{L=any?want():[]}catch(e){console.warn('dot',e)}const left=L.filter(x=>!got(x)),c=k=>left.filter(x=>x.k===k).length;
 box.innerHTML='<summary style="font-weight:800;cursor:pointer">🤖 تنفيذ الخامات مع Dot'+(left.length?' <span class="tagon">ناقص '+left.length+'</span>':'')+'</summary>'+(!any?'<div class="m">ابنِ الإعلان الأول، أو انقله من الاستوديو.</div>':
 '<div class="m" style="margin:6px 0">طلب واحد بكل الناقص. Dot ينفّذ، وترجع بالملفات هنا تتركّب لوحدها من أسمائها.</div>'+Object.entries(OPT).map(([k,v])=>`<label class="row">${v}${c(k)?' ('+c(k)+')':''}<input type="checkbox" data-dk="${k}"${on(k)?' checked':''}></label>`).join('')+'<div class="btns"><button data-d="send" class="pri" style="flex:1">📤 ابعت الطلب والمراجع</button><button data-d="copy" style="flex:1">📋 انسخ الطلب</button></div><label class="btnl" style="display:block;text-align:center;margin-top:7px;cursor:pointer">📥 ركّب ملفات Dot (ملفات أو ZIP)<input type="file" multiple accept="image/*,video/*,audio/*,.zip,application/zip" id="dotPick" style="display:none"></label>'+(note?'<div class="note" style="white-space:pre-line;margin-top:7px">'+esc(note)+'</div>':'')+((P.vo||{}).jin==='1'?'<div class="m">اخترت أغنية بغناء: دي لـSuno، لأن ChatGPT مش بيغنّي.</div>':''));
 box.querySelectorAll('[data-dk]').forEach(e=>e.onchange=()=>{P.dotOff=Object.assign({},P.dotOff,{[e.dataset.dk]:!e.checked});save();ui()});const q=s=>box.querySelector(s);if(q('[data-d=send]')){q('[data-d=send]').onclick=send;q('[data-d=copy]').onclick=async()=>{if(!ready())return;await copyIt(order());toast('الطلب اتنسخ ✓ الصقه لـDot',4000)};q('#dotPick').onchange=e=>{const f=[...e.target.files];e.target.value='';if(f.length)take(f)}}}
const _rb=rebuildAll;rebuildAll=function(){_rb();ui()};const _gp=G.panel;G.panel=async function(){const r=await _gp.apply(this,arguments);ui();return r};
$('newAd2').addEventListener('click',()=>{if(!P.scenes.length){P.dotCode='';P.dotOff=null;ui('');save()}});
const _as=applySnapshot;applySnapshot=function(s){_as(s);backFx()};
window.ADM_DOT={order,want,take,slot,unzip,setFx,FX,backVids,code};ui();
})();
