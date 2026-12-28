/* 🎯 أنواع الإعلانات في الماكينة: اختيار النوع، بناء مشهد لكل لقطة بقالبها ومدتها، تركيب ناتج كل لقطة في مكانه،
   تأثيرات الأنواع (فيلم، موبايل، منتج 3D، بخار، قصاصات)، ورجوع التعديلات للاستوديو.
   بيتحمّل بعد adm-safe.js وقبل بدء التشغيل. */
(function(){
const A=window.ADM_PRO,S=window.ADM_SMART,G=window.ADM_SAFE,isPro=A.isPro,ty=()=>ADT.get(P.adType),cl=(a,b=0,c=1)=>Math.max(b,Math.min(c,a)),esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cx=s=>String(s==null?'':s).trim();

/* ---------- اختيار النوع ---------- */
const box=document.createElement('div');box.id='typeBox';box.innerHTML='<label>🎯 نوع الإعلان<select id="adType"><option value="">تلقائي (المخرج يختار)</option>'+ADT.L.map(t=>`<option value="${t.k}">${esc(t.n)}</option>`).join('')+'</select></label><div class="m" id="typeHint"></div>';
$('modePills').previousElementSibling.before(box);
function ui(){const t=ty();$('adType').value=t?t.k:'';$('typeHint').textContent=t?t.d+(t.fx==='p3'&&!A.prods().length?'. ارفع صورة المنتج (الأحسن بخلفية شفافة) عشان يلف':''):''}
function setType(k){const t=ADT.get(k);P.adType=t?t.k:'';if(t){P.mode=t.mode;P.moPin=P.frPin=0;P.motion=t.mo;if(t.aspect&&RATIOS[t.aspect])P.ratio=t.aspect;P.pro=Object.assign({p:0},P.pro,{d:t.dir})}}
$('adType').onchange=e=>{pushUndo();const old=P.ratio;readIdeaForm();setType(e.target.value);const src=(P.src||{}).shots;syncTopControls();
 if(src&&src.length&&P.scenes.some(s=>s.si!==undefined))build(true);
 else{if(P.ratio!==old)P.scenes.forEach(s=>relayout(s,true));if(P.scenes.length&&ty()&&ty().mode==='pro'&&P.scenes.some(isPro)){A.applyPro({d:ty().dir});S.setMotion(ty().mo,true)}rebuildAll();if(P.scenes.length&&ty())toast('اتغيّر النوع. دوس «ابنِ الإعلان من جديد» عشان المشاهد تتوزع عليه',4500)}
 A.panel();ui();save()};
/* اختيار وضع بالإيد بيلغي النوع لو مش متوافق معاه */
document.querySelectorAll('#modePills [data-mode]').forEach(b=>b.addEventListener('click',()=>{const t=ty();if(t&&t.mode!==b.dataset.mode){P.adType='';ui();save()}}));
$('newAd2').addEventListener('click',()=>{if(!P.scenes.length){P.adType='';ui();save()}});
const _sy=syncTopControls;syncTopControls=function(){const r=_sy.apply(this,arguments);ui();return r};
const _as=applySnapshot;applySnapshot=function(s){P.adType='';return _as(s)};
const _rm=renderMediaList;renderMediaList=function(){_rm();ui()};

/* ---------- صورة محفوظة ← الذاكرة ---------- */
async function load(id){if(!id)return'';if(IMGS[id])return id;const d=await dbGet(id);if(!d)return'';const im=new Image();await new Promise(r=>{im.onload=im.onerror=r;im.src=d});if(!im.naturalWidth)return'';const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;c.getContext('2d').drawImage(im,0,0);IMGS[id]=c;return id}

/* ---------- هوية البراند من الاستوديو: الألوان والشعار ---------- */
async function brand(src){const b=(src||{}).brand||{},C=ADT.colors(b.identity),lg=((src||{}).refs||[]).find(r=>r.imgId&&/شعار|لوجو|logo/i.test(r.name||''));
 if(C.length){const bg=C[0],acc=C[1]||(A.LU(bg)<.4?'#ffffff':'#141414');P.pro=Object.assign({d:'studio'},P.pro,{p:3,fam:'',rc:0,cu:{bg,acc,ink:'',f:1}})}
 if(lg&&!P.brand.logoId&&await load(lg.imgId))P.brand.logoId=lg.imgId;return{colors:C.length,logo:!!lg}}

/* ---------- البناء ---------- */
const textOf=s=>cx(s.screen)||cx(s.lyric).replace(/^(بدون|لا يوجد)$/,'');
function scene(s,i,n,img){const t=ty()||{mode:'pro'},tx=textOf(s),d=cl(+s.dur||3,.5,30),X=A.DIR[(P.pro||{}).d]||A.DIR.studio,hole='[ركّب ناتج لقطة '+(i+1)+']';let sc;
 if(t.mode==='toon')sc=makeScene({title:cx(s.lyric)||tx||hole,toon:'1'},'toon',{dur:d,vi:0,pat:'none',trans:'fade',fx:'none'});
 else if(t.mode==='whiteboard'){const p=ADT.parts(tx),last=i===n-1&&n>1;sc=makeScene({title:p[0]||hole,items:p.slice(1,5),sub:'',cta:last?P.ctaText||'':''},'whiteboard',{dur:d,vi:0,pat:'none',trans:'fade',fx:'none'})}
 else if(t.mode==='audiogram')sc=makeScene({title:tx||P.biz||hole,sub:P.biz||'',cta:'',icon:'🎙️'},'audiogram',{dur:d,vi:0,pat:'rings',fx:'none',trans:'fade'});
 else{let k=s.tpl||ADT.auto(P.adType,tx,i,n,!!img);const r=ADT.content(k,tx);k=r.k;const c=r.c;
  if(k==='shot'&&!img)k=i?'hero':'hook';if(img&&['say'].includes(k))k=t.k==='prod3d'?'hero':'shot';if(img)c.img=img;
  if(k==='end'){const w=ADT.parts(tx);c.title=w.length>1?w[0]:(P.brand.name||P.biz||'').trim();c.cta=P.ctaText||(w.length>1?w[w.length-1]:w[0]||'');c.sub=w.length>2?w.slice(1,-1).join('  ·  '):[P.brand.phone,P.brand.handle].filter(Boolean).join('  ·  ');delete c.img}
  else if(!img&&![c.title,c.sub,c.num,c.before,...(c.items||[])].some(Boolean))c.title=hole;
  c.art=ADM_ART.pick([c.title,c.sub,...(c.items||[])].join(' '));sc=makeScene(c,'pro_'+k,{dur:d,vi:0,pat:'none',trans:X.tr,fx:'none',cam:'none'});sc.pi=i;sc.alt=i%2===1}
 sc.dur=t.mode==='whiteboard'?Math.max(sc.dur,d):d;sc.durU=1;sc.si=i;return sc}
let busy=false;
async function build(quiet){const src=P.src||{},Q=src.shots||[];if(busy)return;
 if(!Q.length){$('goLocal').click();return}
 if(!quiet&&P.scenes.length&&!confirm('المشاهد الحالية هتتبدل بمشهد لكل لقطة. تقدر ترجع بزرار ↶'))return;
 busy=true;try{pushUndo();const t=ty(),media={};P.scenes.forEach(s=>{if(s.si!==undefined&&s.content&&(s.content.vid||s.content.img))media[s.si]=s.content.vid?{vid:s.content.vid}:{img:s.content.img}});
 if(t)setType(t.k);else{P.mode='pro';P.pro=P.pro||{d:'studio',p:0};if(!P.pro.cu)P.pro=Object.assign({},P.pro,{d:S.recommend().dir})}
 const ids=[];for(const s of Q)ids.push(await load(s.imgId));
 ids.forEach((id,i)=>{const m=media[i]&&media[i].img;if(m&&IMGS[m])ids[i]=m;if(ids[i]&&!P.images.includes(ids[i]))P.images.push(ids[i])});
 cur.scene=0;cur.layer=null;cur.mode='edit';cur.t=0;P.scenes=[];const out=Q.map((s,i)=>scene(s,i,Q.length,ids[i]));P.scenes=out;P.mediaFor=P.biz||'';
 if(out.some(isPro))A.relayAll(true);
 out.forEach((sc,i)=>{const v=media[i]&&media[i].vid;if(v&&VIDS[v]&&isPro(sc))put(sc,v,'vid')});
 syncTopControls();renderMediaList();P.typed=0;S.autoDir();rebuildAll();A.panel();showTab('scene');
 const long=out.filter((s,i)=>s.dur>(+Q[i].dur||3)+.05).length;toast('اتبنى '+out.length+' مشهد'+(t?' بنوع «'+t.n.replace(/^\S+\s/,'')+'»':'')+(long?'. '+long+' مشهد طوّلناه عشان الكتابة تلحق تخلص':''),5000);G.panel()}finally{busy=false}}

/* ---------- تركيب ناتج لقطة (صورة أو فيديو) في مشهدها ---------- */
function put(sc,id,kind){sc.content=extract(sc);const c=sc.content;delete c.img;delete c.vid;c[kind]=id;if(/^\[ركّب ناتج/.test(c.title||''))c.title='';const d=sc.dur;
 if(isPro(sc)&&(kind==='vid'||!(ty()&&ty().k==='prod3d'))&&['pro_hook','pro_hero','pro_say','pro_shot'].includes(sc.layout))sc.layout='pro_shot';relayout(sc,true);sc.dur=d}
async function attach(i,f){if(!f)return;let sc=P.scenes.find(s=>s.si===i);if(!sc){await build();sc=P.scenes.find(s=>s.si===i);if(!sc)return}
 if(!isPro(sc)){toast('النوع ده مرسوم بالكود بالكامل، ومش بيركّب عليه فيديو أو صورة',4500);return}
 if(['pro_list','pro_steps','pro_menu','pro_bars','pro_chat','pro_ui','pro_vs','pro_quote','pro_end','pro_num'].includes(sc.layout)&&!confirm('المشهد ده فيه نص منظم. تركيب الناتج هيخليه لقطة كاملة وعليها العنوان بس. تكمّل؟'))return;
 const v=/^video\//.test(f.type);let id;try{id=v?await loadVideoFile(f):await loadImgFile(f,true)}catch(e){toast('الملف ده ما اتقراش. جرّب mp4 أو صورة',4500);return}
 pushUndo();if(!/pro_(hook|hero|say|shot)/.test(sc.layout)){sc.content=extract(sc);sc.layout='pro_shot'}put(sc,id,v?'vid':'img');P.mediaFor=P.biz||'';cur.scene=P.scenes.indexOf(sc);cur.layer=null;cur.mode='edit';renderMediaList();rebuildAll();save();G.panel();
 const vd=v&&VIDS[id].dur;toast(v?'✓ الفيديو اتركّب في لقطة '+(i+1)+(vd<sc.dur-.2?'. ⚠️ الفيديو '+vd.toFixed(1)+' ث أقصر من اللقطة، فهيتكرر':'')+'':'✓ الصورة اتركّبت في لقطة '+(i+1),6500)}

/* تركيب من غير أسئلة: بيرجع true أو سبب الرفض */
async function place(sc,f){if(!sc)return'المشهد مش موجود';if(!isPro(sc))return'النوع ده مرسوم بالكود';const v=/^video\//.test(f.type);if(!/^pro_(hook|hero|say|shot)$/.test(sc.layout))return'المشهد فيه نص منظم، ركّبه من لقطته لو عايز';put(sc,v?await loadVideoFile(f):await loadImgFile(f,true),v?'vid':'img');return true}

/* ---------- رجوع التعديلات للاستوديو ---------- */
const join=sc=>{const c=extract(sc),k=sc.layout,L=k==='pro_vs'?[c.title,c.before,c.after]:k==='pro_num'?[c.num,c.title,c.sub]:k==='pro_end'?[c.title,c.sub,c.cta]:[c.title,c.sub,...(c.items||[])];return L.map(q=>cx(q).replace(/\*/g,'')).filter(Boolean).join(' / ')};
async function back(){const Q=(P.src||{}).shots||[],o=[];P.scenes.forEach(s=>{if(s.si===undefined||!Q[s.si]||o.some(x=>x.i===s.si))return;const t=join(s),r={i:s.si,dur:Math.round(s.dur*10)/10};if(!/\[ركّب ناتج/.test(t)&&s.layout!=='toon')r.screen=t;if(/^pro_/.test(s.layout))r.tpl=s.layout.slice(4);o.push(r)});
 if(!o.length){toast('ابنِ المشاهد الأول، وبعدها ابعت التعديلات');return}
 if(!await dbPut('adm_back',{ts:Date.now(),name:((P.src||{}).brand||{}).name||'',n:Q.length,sig:Q.map(s=>cx(s.lyric)).join('|'),adType:P.adType||'',shots:o}))return;clearTimeout(saveT);if(!G.write()){toast('المشروع اتحفظ احتياطي. نزّل نسخة قبل ما تخرج',5000);return}location.href='ad.html'}

/* ---------- تأثيرات الأنواع ---------- */
let GR=null;const grain=()=>{if(GR)return GR;GR=document.createElement('canvas');GR.width=GR.height=220;const x=GR.getContext('2d'),d=x.createImageData(220,220);let r=7;for(let i=0;i<d.data.length;i+=4){r=(r*16807)%2147483647;const v=r%256;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}x.putImageData(d,0,0);return GR};
let PF=null;const puff=()=>{if(PF)return PF;PF=document.createElement('canvas');PF.width=PF.height=128;const x=PF.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(.5,'rgba(255,255,255,.18)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return PF};
const rnd=(i,k)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v)},HOT=/شاي|قهوة|قهوه|نسكافيه|شوربة|مشوي|مشويات|كباب|كفتة|فراخ|برجر|بيتزا|كشري|طاجن|فطير|سخن|سخنة|فرن|لحمة|شاورما|حواوشي/;
const FX={
 film(x,sc,t,w,h){const g=x.createRadialGradient(w/2,h/2,Math.min(w,h)*.45,w/2,h/2,Math.hypot(w,h)*.58);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.34)');x.fillStyle=g;x.fillRect(0,0,w,h);const q=grain(),n=Math.floor(t*12),ox=rnd(n,1)*220|0,oy=rnd(n,2)*220|0;x.globalAlpha=.075;x.globalCompositeOperation='overlay';for(let X=-ox;X<w;X+=220)for(let Y=-oy;Y<h;Y+=220)x.drawImage(q,X,Y)},
 hand(x,sc,t,w,h){const c=x.canvas,a=(Math.sin(t*1.7)*.5+Math.sin(t*2.9+1)*.3)*.006,dx=(Math.sin(t*1.3+2)+Math.sin(t*3.1)*.35)*w*.006,dy=(Math.cos(t*1.1)+Math.sin(t*2.3+1)*.4)*h*.0035;x.globalCompositeOperation='copy';x.translate(w/2+dx,h/2+dy);x.rotate(a);x.scale(1.032,1.032);x.drawImage(c,-w/2,-h/2,w,h)},
 steam(x,sc,t,w,h){if(!['pro_hook','pro_hero','pro_shot'].includes(sc.layout)||!HOT.test([P.idea,P.biz,(sc.content||{}).title].join(' ')))return;const L=(sc.layers||[]).find(l=>l.type==='art'),W=dims()[0],k=w/W,X=L?L.x*k:w/2,Y=L?(L.y-L.h*.12)*k:h*.48,R=(L?L.w*k:w*.7);x.globalCompositeOperation='screen';for(let i=0;i<14;i++){const u=(t*.22+rnd(i,3))%1,s=R*(.16+.3*u);x.globalAlpha=.5*Math.sin(Math.PI*u);x.drawImage(puff(),X+(rnd(i,4)-.5)*R*.5+Math.sin(t*1.1+i+u*5)*R*.06*u-s/2,Y-u*R*.72-s/2,s,s*1.25)}},
 conf(x,sc,t,w,h){if(sc.layout!=='pro_num'||t<.35)return;const q=A.curPal(),C=[q.acc,q.s,q.m,'#ffffff'],u=t-.35;for(let i=0;i<46;i++){const vx=(rnd(i,5)-.5)*w*1.15,vy=-h*(.35+.5*rnd(i,6)),X=w/2+vx*Math.min(1.4,u)*.9,Y=h*.42+vy*u+h*.62*u*u;if(Y>h*1.05||u>3.4)continue;const s=w*(.011+.012*rnd(i,7));x.save();x.globalAlpha=cl(3.4-u);x.translate(X,Y);x.rotate(u*(2+5*rnd(i,8))+i);x.scale(1,Math.cos(u*(4+4*rnd(i,9))));x.fillStyle=C[i%4];x.fillRect(-s/2,-s*.3,s,s*.6);x.restore()}}
};
let live=false;const _rt=renderTime;renderTime=function(t){live=true;try{return _rt(t)}finally{live=false}};
const _ds=drawScene;drawScene=function(x,sc,t,i){_ds(x,sc,t,i);const f=(ty()||{}).fx;if(!FX[f]||!isPro(sc)||f==='hand'&&!live||sc.layout==='pro_end'&&f==='hand')return;const c=x.canvas;x.save();try{x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;FX[f](x,sc,t,c.width,c.height)}finally{x.restore()}};

/* 📦 منتج 3D من صورة واحدة: سُمك وعمق ومنظور وانعكاس. مش مجسم كامل: ضهر المنتج ما بيبانش */
const C3=new WeakMap();
function prep(im){let q=C3.get(im);if(q)return q;const k=Math.min(1,900/Math.max(im.width,im.height)),mk=()=>{const c=document.createElement('canvas');c.width=Math.max(2,Math.round(im.width*k));c.height=Math.max(2,Math.round(im.height*k));return c},f=mk(),b=mk(),fx=f.getContext('2d'),bx=b.getContext('2d');fx.drawImage(im,0,0,f.width,f.height);bx.drawImage(im,0,0,b.width,b.height);bx.globalCompositeOperation='source-atop';bx.fillStyle='rgba(0,0,0,.5)';bx.fillRect(0,0,b.width,b.height);q={f,b,m:document.createElement('canvas')};C3.set(im,q);return q}
function turn(x,im,w,h,a){const n=40,s=Math.sin(a),c=Math.cos(a),D=w*3.2;for(let i=0;i<n;i++){const u0=(i/n-.5)*w,u1=((i+1)/n-.5)*w,p=u=>{const z=u*s,f=D/(D+z);return[u*c*f,f]},[X0,f0]=p(u0),[X1,f1]=p(u1),f=(f0+f1)/2;if(X1<=X0)continue;x.drawImage(im,im.width*i/n,0,im.width/n,im.height,X0,-h*f/2,X1-X0+.8,h*f)}}
window.ADM_3D={on:()=>(ty()||{}).fx==='p3',draw(x,im,w,h,by,t){const q=prep(im),a=.62*Math.sin(t*1.05-.55),th=w*.075,N=9,y=by-h/2+Math.sin(t*1.4)*h*.008;
 x.save();x.shadowColor='transparent';
 /* اللمعة جزء من الوش نفسه، والوش بيتلف مرة واحدة على لوحة جانبية عشان ما تبانش فواصل */
 const m=q.m,o=q.o||(q.o=document.createElement('canvas')),W=q.f.width,H=q.f.height,k=W/w,OW=Math.ceil(W*1.2),OH=Math.ceil(H*1.24);if(m.width!==W||m.height!==H){m.width=W;m.height=H}if(o.width!==OW||o.height!==OH){o.width=OW;o.height=OH}
 const g=m.getContext('2d'),p=(.5+a/1.24)*W,r=g.createLinearGradient(p-W*.22,0,p+W*.22,H*.12);r.addColorStop(0,'rgba(255,255,255,0)');r.addColorStop(.5,'rgba(255,255,255,.34)');r.addColorStop(1,'rgba(255,255,255,0)');g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);g.drawImage(q.f,0,0);g.globalCompositeOperation='source-atop';g.fillStyle=r;g.fillRect(0,0,W,H);
 const z=o.getContext('2d');z.setTransform(1,0,0,1,0,0);z.clearRect(0,0,OW,OH);z.translate(OW/2,OH/2);turn(z,m,W,H,a);const front=()=>x.drawImage(o,-OW/2/k,-OH/2/k,OW/k,OH/k);
 /* الانعكاس على الأرض */x.save();x.translate(0,y+h);x.scale(1,-1);x.globalAlpha*=.2;x.beginPath();x.rect(-w,h*.5-h*.26,w*2,h*.26);x.clip();front();x.restore();
 x.translate(0,y);for(let i=N;i>0;i--){x.save();x.translate(Math.sin(a)*th*i/N,0);x.scale(1-.004*i,1-.004*i);turn(x,q.b,w,h,a);x.restore()}front();x.restore()}};

window.ADM_TYPES={build,attach,place,back,brand,setType,ui,load,FX};
ui();
})();
