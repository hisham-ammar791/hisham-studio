/* adm-pro.js — 🎬 وضع «إخراج احترافي» في ماكينة الإعلانات: 6 أساليب إخراج كاملة × 6 مشاهد، ورسومات بالكود بدل الإيموجي.
   كل إعلان له اتجاه واحد ثابت (خط وألوان وحركة وانتقال) من أول مشهد لآخره.
   بيتحمّل بعد كود adm.html وقبل بدء التشغيل، وبيضيف تخطيطات اسمها pro_* من غير ما يغيّر الأوضاع القديمة. */
(function(){
/* ===== أدوات ===== */
const TAU=Math.PI*2,cl=(a,b=0,c=1)=>Math.max(b,Math.min(c,a)),eo=p=>1-Math.pow(1-cl(p),4),io=p=>{p=cl(p);return p<.5?8*p*p*p*p:1-Math.pow(-2*p+2,4)/2},back=p=>{p=cl(p);const c=1.4;return 1+(c+1)*Math.pow(p-1,3)+c*Math.pow(p-1,2)};
const rgb=h=>{h=h.replace('#','');return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))};
const mix=(a,b,t)=>{const A=rgb(a),B=rgb(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const lt=(c,t)=>mix(c,'#ffffff',t),dk=(c,t)=>mix(c,'#000000',t);
const ra=(c,a)=>{const[r,g,b]=rgb(c);return`rgba(${r},${g},${b},${a})`};
const R=(x,y,w,h,r)=>{const p=new Path2D();p.roundRect(x,y,w,h,r);return p};
const El=(x,y,a,b)=>{const p=new Path2D();p.ellipse(x,y,a,b===undefined?a:b,0,0,TAU);return p};
const D=s=>new Path2D(s);

/* ===== الأساليب ===== */
/* bg/bg2 الخلفية، ink الكلام، mut كلام خفيف، acc اللون البارز، on فوق البارز، m/s/l/d ألوان الرسومات */
const DIR={
 studio:{n:'ستوديو المنتج',d:'للمنتجات والعناية',font:'Readex Pro',w:700,body:'Readex Pro',tr:'p-rise',fin:'soft',em:'color',pals:[
  {bg:'#f3b9a2',bg2:'#e58a6c',ink:'#3b1410',mut:'#6d2f22',acc:'#fff6ee',on:'#8a2f1c',e:'#a82a12',m:'#c9432b',s:'#fff1e6',l:'#ffffff',d:'#5a1c12'},
  {bg:'#9fd8cb',bg2:'#4fa899',ink:'#06312d',mut:'#0d4f48',acc:'#ffffff',on:'#0b5a50',e:'#0b7365',m:'#0e7c6d',s:'#f4fffb',l:'#ffffff',d:'#07423b'},
  {bg:'#cfd3ee',bg2:'#8f97d6',ink:'#191c4a',mut:'#363b7d',acc:'#ffffff',on:'#333a94',e:'#3f49b8',m:'#3f49b8',s:'#ffe3a8',l:'#ffffff',d:'#1d2260'}]},
 swiss:{n:'بوستر جريء',d:'للعروض والهوك القوي',font:'Alexandria',w:900,body:'Alexandria',tr:'p-block',fin:'flat',em:'box',pals:[
  {bg:'#ff4b2b',bg2:'#f4efe6',ink:'#14110f',mut:'#14110f',acc:'#14110f',on:'#ffffff',m:'#14110f',s:'#ffffff',l:'#ffffff',d:'#14110f',alt:{ink:'#14110f',acc:'#ff4b2b',e:'#d13616',on:'#14110f',m:'#ff4b2b',s:'#14110f'}},
  {bg:'#0a5cff',bg2:'#eaf0fb',ink:'#ffffff',mut:'#ffffff',acc:'#ffe14a',on:'#0a1a3f',m:'#ffe14a',s:'#ffffff',l:'#ffffff',d:'#0a1a3f',alt:{ink:'#0a1a3f',acc:'#0a5cff',on:'#ffffff',m:'#0a5cff',s:'#ffe14a',mut:'#0a1a3f'}},
  {bg:'#0a7f4f',bg2:'#f3f1e4',ink:'#ffffff',mut:'#ffffff',acc:'#ffd1e0',on:'#063d27',m:'#ffd1e0',s:'#ffffff',l:'#ffffff',d:'#063d27',alt:{ink:'#063d27',acc:'#0a7f4f',on:'#ffffff',m:'#0a7f4f',s:'#ff9dbd',mut:'#063d27'}}]},
 noir:{n:'ليل سينمائي',d:'للعطور والفخم',font:'Alexandria',w:400,body:'Readex Pro',tr:'p-dip',fin:'soft',em:'color',pals:[
  {bg:'#07130f',bg2:'#12352b',ink:'#eef7f1',mut:'#a9c7ba',acc:'#8ff0c0',on:'#062418',m:'#2f9d74',s:'#dff5ea',l:'#ffffff',d:'#0b2a20'},
  {bg:'#130a0c',bg2:'#4a1620',ink:'#fff0ec',mut:'#d9aaa5',acc:'#ff8f78',on:'#3a0d10',m:'#b8323a',s:'#ffe2d6',l:'#ffffff',d:'#2a0c12'},
  {bg:'#0a0d1a',bg2:'#1f2d5c',ink:'#eef2ff',mut:'#a9b5df',acc:'#9db8ff',on:'#0d1738',m:'#4a66d8',s:'#e6ecff',l:'#ffffff',d:'#121a3d'}]},
 paper:{n:'ورق مقصوص',d:'للعيلة والأطفال والأكل',font:'Baloo Bhaijaan 2',w:800,body:'Baloo Bhaijaan 2',tr:'p-sheet',fin:'paper',em:'color',pals:[
  {bg:'#fbe7c6',bg2:'#f6b26b',ink:'#3a2350',mut:'#5d4377',acc:'#cf3a29',on:'#ffffff',m:'#d8402f',s:'#ffd166',l:'#fffaf0',d:'#3a2350',h:['#f28f5b','#e86a5a','#7a3f86','#3a2350']},
  {bg:'#d9f0f2',bg2:'#8fd0d6',ink:'#0f3b4c',mut:'#2b5c6d',acc:'#c9421c',on:'#ffffff',m:'#e4572e',s:'#ffd45e',l:'#fbffff',d:'#0f3b4c',h:['#6cc0c4','#349aa3','#1b6f7f','#0f3b4c']},
  {bg:'#ffe0e6',bg2:'#f7a3b5',ink:'#4a1537',mut:'#7a3a63',acc:'#0d7f64',on:'#ffffff',m:'#0f8a6d',s:'#ffc94d',l:'#fffafb',d:'#4a1537',h:['#f58aa3','#dd5c86','#99376f','#4a1537']}]},
 glass:{n:'زجاج وضوء',d:'للخدمات والتطبيقات',font:'Readex Pro',w:700,body:'Readex Pro',tr:'p-focus',fin:'soft',em:'color',pals:[
  {bg:'#0b2a4a',bg2:'#0fb5ae',ink:'#ffffff',mut:'#d8f3f5',acc:'#7ff0dc',on:'#06302c',m:'#19c3b5',s:'#eaffff',l:'#ffffff',d:'#0a2038',b:['#0fa39e','#1f6fc4','#1488a8','#073a63']},
  {bg:'#3a0f3f',bg2:'#ff6a5b',ink:'#ffffff',mut:'#ffe0e0',acc:'#ffd36a',on:'#4a1a1a',m:'#ff6a5b',s:'#fff0ea',l:'#ffffff',d:'#2c0b31',b:['#ff6a5b','#ff9f45','#c2347f','#5a1a6b']},
  {bg:'#dfe9f3',bg2:'#b9d3ff',ink:'#10264a',mut:'#38517a',acc:'#1f5eff',on:'#ffffff',m:'#1f5eff',s:'#ffffff',l:'#ffffff',d:'#10264a',b:['#a8c8ff','#ffd0c2','#c9f0e2','#ffffff'],light:1}]},
 girih:{n:'زخرفة معاصرة',d:'للمواسم والبراند المصري',font:'El Messiri',w:700,body:'Readex Pro',nf:'Alexandria',tr:'p-star',fin:'soft',em:'color',pals:[
  {bg:'#0f4c4a',bg2:'#0a3432',ink:'#fdf4e3',mut:'#d6e2d3',acc:'#f2a65a',on:'#3a1c05',m:'#e2703a',s:'#fdf4e3',l:'#ffffff',d:'#072625'},
  {bg:'#f4e9d8',bg2:'#e6d3b5',ink:'#43201a',mut:'#6d4438',acc:'#b3402c',on:'#ffffff',m:'#b3402c',s:'#2b6f6a',l:'#fffaf0',d:'#43201a'},
  {bg:'#2b1a5a',bg2:'#1b0f3d',ink:'#fbf3ff',mut:'#d5c8ef',acc:'#ffcf5c',on:'#3b2500',m:'#e2559a',s:'#fbf3ff',l:'#ffffff',d:'#140a30'}]}
};
const DK=Object.keys(DIR),KINDS={pro_hook:'احترافي: هوك',pro_hero:'احترافي: المنتج',pro_say:'احترافي: جملة',pro_list:'احترافي: نقاط',pro_num:'احترافي: رقم أو عرض',pro_steps:'احترافي: خطوات',pro_vs:'احترافي: مقارنة',pro_quote:'احترافي: رأي عميل',pro_chat:'احترافي: محادثة',pro_menu:'احترافي: منيو وأسعار',pro_bars:'احترافي: أرقام ونسب',pro_ui:'احترافي: شاشة تطبيق',pro_shot:'احترافي: صورة أو فيديو كامل',pro_end:'احترافي: الختام'};
const isPro=sc=>!!(sc&&KINDS[sc.layout]);
const dirK=()=>DIR[(P.pro||{}).d]?P.pro.d:'studio';
/* ===== 🎨 ألوانك: خلفية ولون بارز (ولون كلام اختياري)، والباقي بيتحسب بحيث الكلام يفضل مقروء ===== */
const LU=h=>{const v=rgb(h).map(a=>{a/=255;return a<=.03928?a/12.92:Math.pow((a+.055)/1.055,2.4)});return .2126*v[0]+.7152*v[1]+.0722*v[2]},CR=(a,b)=>{const x=LU(a),y=LU(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const best=(bg,a,b)=>CR(bg,a)>=CR(bg,b)?a:b,push=(c,bg,min)=>{const to=best(bg,'#ffffff','#000000');for(let i=0;i<=20;i++){const q=mix(c,to,i/20);if(CR(q,bg)>=min)return q}return to};
/* شعار دافي (برتقاني، دهبي) على أسود: كحلي بدل البني المحروق */
const NAVY='#0e3054';
const _cp0={};function custom(d,u){const key=d+u.bg+u.acc+(u.ink||'')+(u.f||'')+(u.x?'x':'');if(_cp0[key])return _cp0[key];const f=u.f,dkA=LU(u.acc)<LU(u.bg),deep=dkA?u.acc:u.bg,lite=dkA?u.bg:u.acc,sw=f&&(d==='noir'||d==='glass');
 /* العائلات: الأساليب الغامقة بتاخد اللون الغامق أرضية والفاتح بارز، بدل ما لون غامق يضيع على غامق */
 const b=sw?deep:u.bg,a=sw?lite:u.acc,L9=lt(b,.93),D0=f?dk(deep,.62):dk(b,.82),d9=f?dk(deep,.5):dk(mix(a,b,.4),.72),dn=(c,m)=>{let i=0;while(LU(c)>m&&i++<20)c=dk(c,.12);return c};let q;
 /* لون بارز مش باين على الخلفية: خد لون الخلفية الأصلي لو باين، بدل ما نغمّق الأصفر لحد ما يبقى بني */
 const pop=(bg,n)=>CR(a,bg)>=n?a:CR(b,bg)>=n?b:push(a,bg,n);
 const mk=(bg,o)=>{const i0=best(bg,D0,lt(b,.95)),ink=u.ink||(CR(i0,bg)<4.5?best(bg,'#000000','#ffffff'):i0),dark=LU(bg)<.3,e=pop(bg,3);return Object.assign({bg,ink,mut:mix(ink,bg,.2),acc:e,on:best(e,'#ffffff',f?D0:dk(b,.85)),e,m:CR(a,bg)>=1.6?a:pop(bg,1.6),s:dark?'#ffffff':mix('#ffffff',a,.06),l:'#ffffff',d:d9},o)};
 const low=dkA?mix(b,a,.24):dk(b,.2);
 if(d==='swiss'){const b2=LU(b)>.7?dk(b,.86):L9,al=mk(b2),bx=push(b,b2,2.2);q=mk(b,{bg2:b2});q.s=b2;q.alt={ink:al.ink,mut:al.ink,acc:f?al.acc:bx,e:f?al.e:bx,on:f?al.on:best(bx,'#ffffff','#111111'),m:a,s:b,d:al.d};q.mut=q.ink}
 else if(d==='noir')q=f?mk(dn(b,.004),{bg2:dn(b,.045)}):mk(dk(b,.88),{bg2:dk(b,.45)});
 else if(d==='paper')q=mk(lt(b,.8),{bg2:lt(b,.35),l:'#fffaf3',s:CR(a,lt(b,.8))>=3?lt(mix('#ffd166',b,.12),.1):lt(a,.08),h:dkA?[lt(b,.12),mix(b,a,.22),mix(b,a,.55),a]:[lt(b,.42),lt(b,.2),b,dk(b,.35)]});
 else if(d==='glass')q=f?mk(dn(b,.03),{bg2:b,b:[dn(b,.13),dn(lt(b,.12),.16),u.bg===NAVY?'#12708c':dn(mix(b,a,.3),.14),dn(b,.03)]}):mk(dk(b,.5),{bg2:b,b:[b,lt(b,.22),a,dk(b,.65)]});
 else if(d==='girih')q=mk(b,{bg2:f?low:dk(b,.3)});
 else{q=mk(b,{bg2:f?low:dk(b,.16)});if(LU(b)<.3)q.mut=mix(q.ink,b,.08);const w=CR(b,'#ffffff')>1.25?'#ffffff':q.e;q.acc=w;q.k=CR(a,'#ffffff')>=3.2?a:push(b,'#ffffff',4.5);q.on=w==='#ffffff'?push(q.k,'#ffffff',4.5):best(w,'#ffffff','#111111')}
 /* x = لون طلبه هشام بالاسم: يتنفّذ زي ما هو في كل الأساليب، من غير تفتيح أو تغميق */
 if(u.x){const L0=LU(b)>.35,ex=mk(b,{bg2:L0?dk(b,.12):dk(b,.32)}),e=pop(b,3);q=Object.assign({},q,ex,{l:'#ffffff',acc:CR(a,b)>=1.5?a:e,e,m:CR(a,b)>=1.6?a:pop(b,1.6)});q.on=CR('#ffffff',q.acc)>=3.2?'#ffffff':best(q.acc,'#ffffff',D0);if(d==='swiss'){let b2=L0?dk(b,.82):lt(b,.9);if(u.ink&&CR(u.ink,b2)<4)b2=L0?dk(b,.13):lt(b,.12);const al=mk(b2),ab=CR(a,b2)>=1.5?a:al.acc;q.bg2=b2;q.alt={ink:al.ink,mut:al.ink,acc:ab,e:CR(ab,b2)>=3?ab:al.e,on:CR('#ffffff',ab)>=3.2?'#ffffff':best(ab,'#ffffff','#111111'),m:ab,s:b,d:al.d}}if(d==='glass'){q.b=[b,lt(b,.2),mix(b,a,.25),dk(b,L0?.12:.35)];q.light=L0?1:0}if(d==='studio')q.k=push(a,'#ffffff',3)}
 return _cp0[key]=q}
/* 🎨 عائلات ألوان متناسقة: لونين بس لكل عائلة، وcustom() بيطلع منهم درجات كل أسلوب. فاللون يفضل ثابت لما الأسلوب يتغيّر */
const FAM={mint:['نعناعي','#8fd3c4','#0b6b60'],teal:['زمردي','#0b635c','#ffc46b'],sky:['سماوي','#a9d3f2','#1b4fb8'],navy:['كحلي','#1b3a6e','#ffb84d'],plum:['بنفسجي','#4f2f84','#ffc857'],rose:['وردي','#f6c3cf','#a5265b'],wine:['نبيتي','#74203a','#f8bda4'],coral:['مرجاني','#f4a58c','#9c2618'],sand:['رملي','#e3cba4','#8c3f1a']};
const PN={'studio': ['خوخي', 'فيروزي', 'لافندر'], 'swiss': ['برتقالي', 'أزرق', 'أخضر'], 'noir': ['زمرد', 'ياقوت', 'كوبالت'], 'paper': ['غروب', 'بحر', 'حلوى'], 'glass': ['محيط', 'شفق', 'فجر'], 'girih': ['تراثي', 'بردي', 'ليلكي']};
const isCu=()=>!!(P.pro&&P.pro.p===3&&P.pro.cu);
const pal=(d,sc)=>{const X=DIR[d],q=isCu()?custom(d,P.pro.cu):X.pals[((P.pro||{}).p||0)%X.pals.length];if(d==='swiss'&&sc&&sc._alt)return Object.assign({},q,{bg:q.bg2,bg2:q.bg},q.alt);return q};
/* البوستر بيبدّل بين اللونين مشهد ومشهد */
const altOf=sc=>{const i=(P.scenes||[]).indexOf(sc);return i>=0?i%2===1:!!(sc&&sc.alt)};

/* ===== الرسومات (مربع 400×400، الأرض عند y=180) ===== */
function kit(x,fin){
 const g=(b,c,v)=>{if(fin!=='soft')return c;const q=v||b[0]===b[2]?x.createLinearGradient(0,b[1],0,b[3]):x.createLinearGradient(b[0],0,b[2],0);q.addColorStop(0,lt(c,.3));q.addColorStop(.28,lt(c,.1));q.addColorStop(.7,c);q.addColorStop(1,dk(c,.28));return q};
 const f=(p,c,b,v)=>{x.save();if(fin==='paper'){x.shadowColor='rgba(40,15,30,.34)';x.shadowBlur=16*KS;x.shadowOffsetY=8*KS;x.shadowOffsetX=3*KS}x.fillStyle=b?g(b,c,v):c;x.fill(p);x.restore()};
 const n=(p,c)=>{x.fillStyle=c;x.fill(p)};
 const s=(p,c,w)=>{x.strokeStyle=c;x.lineWidth=w;x.lineCap='round';x.lineJoin='round';x.stroke(p)};
 const hi=(p,a)=>{if(fin==='soft'){x.fillStyle=`rgba(255,255,255,${a||.35})`;x.fill(p)}};
 return{f,n,s,hi}}
let KS=1;
const tick=(x,cx,cy,r,c,w)=>{const p=new Path2D();p.moveTo(cx+r*.55,cy-r*.42);p.lineTo(cx-r*.12,cy+r*.36);p.lineTo(cx-r*.5,cy-r*.02);x.strokeStyle=c;x.lineWidth=w;x.lineCap=x.lineJoin='round';x.stroke(p)};
const ART={
 phone:{n:'موبايل ورسائل',f(x,c,k,t){x.save();x.rotate(-.1);
  k.f(R(-96,-196,206,384,34),dk(c.d,.15));k.f(R(-108,-200,206,384,34),c.d,[-108,-200,98,184]);k.n(R(-96,-188,182,360,24),c.l);
  k.n(R(-96,-188,182,58,[24,24,0,0]),c.m);k.n(El(58,-159,16),c.s);k.n(R(-46,-165,84,12,6),ra(c.l,.85));
  const b=(y,w,r,col,d,ln)=>{const p=back((t-d)/.4);if(t<d)return;x.save();x.translate(r?-84+0:74,y);x.scale(p,p);k.n(R(r?0:-w,0,w,ln*20+22,[16,16,r?16:4,r?4:16]),col);for(let i=0;i<ln;i++)k.n(R(r?14:-w+14,15+i*20,(w-28)*(i===ln-1&&ln>1?.6:1),9,5),ra(r?c.l:c.d,r?.9:.42));x.restore()};
  b(-112,126,0,mix(c.l,c.d,.13),.35,2);b(-36,112,1,c.m,.8,1);b(20,136,0,mix(c.l,c.d,.13),1.25,2);b(98,96,1,c.m,1.7,1);x.restore()}},
 scooter:{n:'توصيل',f(x,c,k,t){const y=Math.sin(t*9)*2.2,w=(cx)=>{k.f(El(cx,128,52),c.d,[cx-52,76,cx+52,180]);k.n(El(cx,128,30),mix(c.l,c.d,.18));k.n(El(cx,128,9),c.d);x.save();x.translate(cx,128);x.rotate(-t*7);for(let i=0;i<5;i++){x.rotate(TAU/5);k.n(R(-3,8,6,20,3),c.d)}x.restore()};
  x.save();x.globalAlpha*=.75;for(let i=0;i<4;i++){const q=(t*1.6+i*.27)%1;k.n(R(190+q*70-40,-60+i*52,70*(1-q),7,4),c.s)}x.restore();
  w(-112);w(112);x.save();x.translate(0,y);
  k.f(D('M-150,60 C-158,-6 -128,-22 -118,-84 L-88,-90 C-86,-30 -62,58 -28,72 L50,72 C52,34 74,12 118,12 C156,12 176,44 178,84 L150,96 C140,70 90,64 74,118 L-66,118 C-70,84 -96,70 -122,74 Z'),c.m,[-150,-90,178,118]);
  k.f(R(24,-8,128,28,14),c.d);k.f(R(44,-132,132,122,14),c.s,[44,-132,176,-10]);k.n(R(44,-132,132,26,[14,14,0,0]),ra(c.m,.9));if(ADM_ART.med()){k.n(R(100,-84,20,56,4),c.m);k.n(R(82,-66,56,20,4),c.m)}else k.s(D('M86,-60 C98,-42 122,-42 134,-60'),c.m,8);
  k.s(D('M-104,-88 L-98,-126 L-58,-138'),c.d,11);k.f(El(-132,-46,17,20),c.s);k.hi(D('M-112,-70 C-104,-10 -80,50 -40,80 L-52,84 C-94,56 -116,0 -122,-66 Z'),.28);x.restore()}},
 door:{n:'باب البيت',f(x,c,k,t){const o=eo((t-.35)/.9);
  k.f(R(-140,-196,280,376,[140,140,8,8]),c.m,[-140,-196,140,180]);k.n(R(-106,-162,212,342,[106,106,0,0]),mix(c.l,'#ffcf70',.5));
  x.save();x.beginPath();x.rect(-106,-170,212,350);x.clip();x.translate(-106,0);x.transform(1-.62*o,-.1*o,0,1,0,0);k.f(R(0,-162,212,342,[106,106,0,0]),c.d,[0,-162,212,180]);k.n(R(36,-104,140,100,[70,70,10,10]),lt(c.d,.16));k.n(R(36,26,140,110,10),lt(c.d,.16));k.n(El(186,20,10),c.s);x.restore();
  k.f(R(-176,176,352,20,6),dk(c.m,.3));
  const b=back((t-.9)/.5);if(t>.9){x.save();x.translate(62,178);x.scale(b,b);k.s(D('M-26,-104 C-26,-146 26,-146 26,-104'),c.d,8);k.f(R(-52,-108,104,108,8),c.s,[-52,-108,52,0]);if(ADM_ART.med()){k.n(R(-8,-78,16,48,3),c.m);k.n(R(-24,-62,48,16,3),c.m)}else k.s(D('M-20,-62 C-10,-44 10,-44 20,-62'),c.m,7);x.restore()}}},
 bottle:{n:'علبة دواء',f(x,c,k,t){k.f(R(-84,-110,168,290,30),c.m,[-84,-110,84,180]);k.f(R(-98,-190,196,86,16),c.s,[-98,-190,98,-104]);for(let i=0;i<9;i++)k.n(R(-84+i*20,-178,5,62,3),ra(c.d,.14));
  k.n(R(-84,-46,168,160,0),c.l);k.n(R(-13,-22,26,84,5),c.m);k.n(R(-42,7,84,26,5),c.m);k.n(R(-50,82,100,9,4),ra(c.d,.3));k.hi(R(-68,-96,16,262,8),.4);
  const cap=(X,Y,r,a)=>{x.save();x.translate(X,Y);x.rotate(r);k.f(R(-42,-18,84,36,18),a,[0,-18,0,18]);k.n(R(0,-18,42,36,[0,18,18,0]),c.s);k.hi(R(-30,-12,60,7,4),.5);x.restore()};cap(130,160,.12,c.d);cap(-136,162,-.35,c.m)}},
 jar:{n:'كريم وعناية',f(x,c,k,t){const y=-14*eo((t-.3)/.8)+Math.sin(t*1.6)*4;
  k.f(R(-150,-20,300,200,[26,26,54,54]),c.s,[-150,-20,150,180]);k.n(R(-150,52,300,70,0),c.m);k.n(R(-62,72,124,12,6),c.l);k.n(R(-38,94,76,8,4),ra(c.l,.7));k.f(El(0,-20,150,30),lt(c.s,.4));
  k.n(D('M-104,-22 C-96,-66 -40,-52 -30,-84 C-22,-112 24,-110 18,-78 C56,-84 60,-50 40,-44 C92,-52 112,-30 104,-20 C60,2 -60,2 -104,-22 Z'),c.l);k.s(D('M-66,-32 C-30,-56 10,-44 22,-68'),ra(c.d,.13),7);
  x.save();x.translate(70,-120+y);x.rotate(.24);k.f(R(-140,-34,280,70,20),c.m,[-140,-34,140,36]);k.hi(R(-122,-24,220,12,6),.4);x.restore();k.hi(R(-130,0,16,156,8),.65)}},
 drop:{n:'ترطيب / مياه',f(x,c,k,t){const d=(X,Y,S,p)=>{x.save();x.translate(X,Y+Math.sin(t*1.8+p)*7);x.scale(S,S);k.f(D('M0,-190 C70,-90 128,-22 128,58 A128,128 0 0 1 -128,58 C-128,-22 -70,-90 0,-190 Z'),c.m,[-128,-190,128,186]);k.hi(D('M-84,60 C-86,24 -66,-14 -40,-50 C-54,0 -58,40 -44,86 C-50,112 -82,92 -84,60 Z'),.55);k.n(El(46,108,26,14),ra(c.l,.45));x.restore()};d(0,-6,.98,0);d(140,96,.34,1.6);d(-146,60,.26,3)}},
 clock:{n:'مواعيد',f(x,c,k,t){k.f(El(0,0,184),c.m,[-184,-184,184,184]);k.n(El(0,0,150),c.l);for(let i=0;i<12;i++){x.save();x.rotate(i*TAU/12);k.n(R(-5,-138,10,i%3?16:32,5),i%3?ra(c.d,.35):c.d);x.restore()}
  const q=eo(t/1.6);x.save();x.rotate(-1.05+q*2.1);k.n(R(-9,-84,18,98,9),c.d);x.restore();x.save();x.rotate(q*TAU*2);k.n(R(-6,-124,12,142,6),c.m);x.restore();k.n(El(0,0,16),c.d);k.hi(D('M-150,-60 A160,160 0 0 1 -20,-168 A190,190 0 0 0 -150,-60 Z'),.6)}},
 tag:{n:'خصم',f(x,c,k,t){x.save();x.translate(60,-150);x.rotate(.2+Math.sin(t*2.2)*.09*Math.exp(-t*.25));k.s(D('M0,0 C20,-40 60,-46 90,-30'),c.d,7);x.translate(-60,150);
  k.f(D('M34,-186 L96,-152 Q110,-144 110,-126 L110,150 Q110,178 82,178 L-82,178 Q-110,178 -110,150 L-110,-126 Q-110,-144 -96,-152 L-34,-186 Q0,-204 34,-186 Z'),c.m,[-110,-190,110,178]);k.n(El(0,-140,19),c.d);k.s(El(0,-140,26),c.s,7);
  k.s(D('M44,-52 L-44,96'),c.s,20);k.n(El(-42,-26,30),c.s);k.n(El(-42,-26,12),c.m);k.n(El(44,70,30),c.s);k.n(El(44,70,12),c.m);k.hi(R(-94,-110,14,262,7),.35);x.restore()}},
 tooth:{n:'أسنان',f(x,c,k,t){k.f(D('M0,-138 C46,-186 150,-178 158,-74 C164,4 124,44 112,114 C104,162 92,186 68,180 C38,172 48,72 0,72 C-48,72 -38,172 -68,180 C-92,186 -104,162 -112,114 C-124,44 -164,4 -158,-74 C-150,-178 -46,-186 0,-138 Z'),c.l,[-158,-180,158,180]);
  k.n(D('M-126,-94 C-120,-130 -92,-146 -66,-142 C-96,-122 -108,-88 -104,-46 C-122,-50 -130,-70 -126,-94 Z'),'rgba(255,255,255,.95)');k.s(D('M-40,-112 C-16,-94 18,-94 42,-112'),ra(c.d,.13),8);
  const s=(X,Y,S,d)=>{const q=(Math.sin(t*2.4+d)+1)/2;x.save();x.translate(X,Y);x.scale(S*(.6+.4*q),S*(.6+.4*q));k.n(D('M0,-40 C5,-10 10,-5 40,0 C10,5 5,10 0,40 C-5,10 -10,5 -40,0 C-10,-5 -5,-10 0,-40 Z'),c.m);x.restore()};s(150,-140,1.1,0);s(178,-60,.55,2);s(-172,40,.7,4)}},
 cup:{n:'قهوة',f(x,c,k,t){for(let i=0;i<3;i++){const p=new Path2D();for(let j=0;j<=14;j++){const y=-86-j*8,X=-50+i*44+Math.sin(j*.55+t*2.4+i)*9;j?p.lineTo(X,y):p.moveTo(X,y)}k.s(p,ra(c.s,.55),9)}
  k.f(El(-8,164,186,22),c.s,[-190,140,180,186]);k.s(D('M116,-22 C186,-30 184,76 96,70'),c.m,26);k.f(D('M-134,-60 L118,-60 C118,60 84,152 -8,152 C-100,152 -134,60 -134,-60 Z'),c.m,[-134,-60,118,152]);k.f(El(-8,-60,126,26),lt(c.m,.25));k.n(El(-8,-56,108,19),dk(c.d,.1));k.hi(D('M-116,-30 C-114,40 -98,92 -70,120 C-86,70 -94,20 -96,-28 Z'),.4)}},
 bag:{n:'شنطة تسوق',f(x,c,k,t){k.s(D('M-54,-96 C-54,-196 54,-196 54,-96'),c.d,15);k.f(D('M-124,-104 L124,-104 L146,180 L-146,180 Z'),c.m,[-146,-104,146,180]);k.n(D('M84,-104 L124,-104 L146,180 L104,180 Z'),ra(c.d,.18));k.n(El(-54,-74,9),c.d);k.n(El(54,-74,9),c.d);k.s(D('M-54,30 C-30,80 30,80 54,30'),c.s,15);k.hi(D('M-112,-90 L-94,-90 L-108,166 L-130,166 Z'),.35)}},
 shield:{n:'ثقة وأمان',f(x,c,k,t){k.f(D('M0,-192 C52,-150 104,-140 152,-136 C158,20 118,130 0,188 C-118,130 -158,20 -152,-136 C-104,-140 -52,-150 0,-192 Z'),c.m,[-152,-192,152,188]);k.n(D('M0,-154 C42,-122 82,-112 120,-108 C122,12 92,100 0,150 C-92,100 -122,12 -120,-108 C-82,-112 -42,-122 0,-154 Z'),c.s);const q=eo((t-.4)/.6);x.save();x.beginPath();x.rect(110-220*q,-120,240*q+8,240);x.clip();tick(x,0,0,104,c.m,30);x.restore()}},
 heart:{n:'اهتمام',f(x,c,k,t){const q=1+.05*Math.pow(Math.max(0,Math.sin(t*4)),3);x.scale(q,q);k.f(D('M0,176 C-60,120 -186,46 -186,-60 C-186,-160 -58,-190 0,-94 C58,-190 186,-160 186,-60 C186,46 60,120 0,176 Z'),c.m,[-186,-176,186,176]);k.hi(D('M-150,-58 C-150,-108 -110,-136 -74,-128 C-112,-112 -126,-80 -124,-34 C-140,-30 -150,-40 -150,-58 Z'),.55)}},
 pin:{n:'مكان',f(x,c,k,t){const y=-Math.abs(Math.sin(t*2.6))*16*Math.exp(-t*.5);k.n(El(0,176,78,15),ra(c.d,.25));x.translate(0,y);k.f(D('M0,176 C-34,96 -132,28 -132,-62 A132,132 0 0 1 132,-62 C132,28 34,96 0,176 Z'),c.m,[-132,-194,132,176]);k.n(El(0,-62,60),c.s);k.hi(D('M-106,-66 C-104,-120 -66,-160 -20,-166 C-62,-140 -84,-104 -82,-52 C-94,-44 -106,-50 -106,-66 Z'),.5)}},
 clip:{n:'مراجعة الطلب',f(x,c,k,t){x.rotate(.05);k.f(R(-132,-168,264,348,24),c.m,[-132,-168,132,180]);k.n(R(-108,-136,216,292,10),c.l);k.f(R(-58,-192,116,56,16),c.d,[-58,-192,58,-136]);k.n(El(0,-172,9),c.s);
  for(let i=0;i<3;i++){const y=-78+i*82,q=eo((t-.45-i*.35)/.35);k.n(R(-84,y-9,110-i*14,12,6),ra(c.d,.5));k.n(R(-84,y+13,76,9,5),ra(c.d,.2));k.n(R(48,y-22,44,44,12),mix(c.l,c.m,.2));if(q>0){x.save();x.translate(70,y);x.scale(q,q);k.n(R(-22,-22,44,44,12),c.m);tick(x,0,0,20,c.s,7);x.restore()}}}},
 cloche:{n:'أكل',f(x,c,k,t){const o=eo((t-.4)/.8);k.f(El(0,154,190,24),c.s,[-190,130,190,178]);k.f(D('M-96,146 C-96,70 96,70 96,146 Z'),mix(c.m,'#ffb347',.45),[-96,80,96,146]);k.n(R(-104,120,208,22,11),c.d);k.n(R(-98,104,196,18,9),'#5fae4e');x.save();x.translate(164,140);x.rotate(.62*o);x.translate(-164,-140);k.f(D('M-164,140 C-164,-60 164,-60 164,140 Z'),c.m,[-164,-20,164,140]);k.f(El(0,-24,18),c.s);k.hi(D('M-134,116 C-128,46 -90,8 -44,-2 C-86,28 -104,70 -106,116 Z'),.5);x.restore()}},
 perfume:{n:'عطر',f(x,c,k,t){k.f(R(-54,-194,108,84,12),c.d,[-54,-194,54,-110]);k.f(R(-34,-112,68,24,4),c.s,[-34,0,34,0]);k.f(R(-124,-90,248,270,34),mix(c.m,c.l,.25),[-124,-90,124,180]);k.n(R(-104,-10,208,172,22),ra(c.m,.85));k.n(R(-104,-10,208,14,7),ra(c.l,.4));k.n(R(-58,40,116,68,6),c.l);k.n(R(-36,62,72,8,4),c.d);k.n(R(-22,80,44,6,3),ra(c.d,.5));k.hi(R(-108,-70,16,230,8),.7);k.hi(R(88,-70,8,230,4),.4)}},
 cal:{n:'حجز موعد',f(x,c,k,t){k.f(R(-160,-150,320,330,30),c.l,[-160,-150,160,180]);k.f(R(-160,-150,320,92,[30,30,0,0]),c.m,[-160,-150,160,-58]);[-80,80].forEach(X=>k.f(R(X-11,-186,22,70,11),c.d));for(let r=0;r<3;r++)for(let q=0;q<5;q++)k.n(R(-130+q*56,-30+r*66,38,38,10),mix(c.l,c.d,.13));const p=back((t-.6)/.45);if(t>.6){x.save();x.translate(-130+56*3+19,-30+66+19);x.scale(p,p);k.n(El(0,0,40),c.m);tick(x,0,0,28,c.s,9);x.restore()}}},
 thermo:{n:'تعب وحرارة',f(x,c,k,t){x.rotate(.32);k.f(R(-46,-196,92,300,46),c.l,[-46,-196,46,104]);k.f(El(0,116,74),c.l,[-74,42,74,190]);k.f(El(0,116,52),c.m,[-52,64,52,168]);const h=210*eo((t-.2)/1.4);k.n(R(-17,96-h,34,h+20,17),c.m);for(let i=0;i<6;i++)k.n(R(24,-140+i*36,i%2?14:24,7,3),ra(c.d,.4));k.hi(El(-20,96,13,18),.7)}},
 moon:{n:'آخر الليل',f(x,c,k,t){k.f(D('M60,-180 C-80,-190 -186,-90 -180,30 C-174,140 -60,206 60,176 C110,164 150,130 170,88 C60,130 -50,70 -50,-36 C-50,-104 -4,-160 60,-180 Z'),c.s,[-180,-180,170,180]);[[96,-96,34,0],[150,-10,18,2],[30,-10,14,4]].forEach(([X,Y,s,d])=>{const q=.65+.35*Math.sin(t*2.6+d);x.save();x.translate(X,Y);x.scale(q*s/40,q*s/40);k.n(D('M0,-40 C5,-10 10,-5 40,0 C10,5 5,10 0,40 C-5,10 -10,5 -40,0 C-10,-5 -5,-10 0,-40 Z'),c.m);x.restore()})}},
 orbit:{n:'شكل مجرد',f(x,c,k,t){k.f(El(0,0,118),c.m,[-118,-118,118,118]);k.hi(El(-44,-50,30,20),.5);x.save();x.rotate(-.4);const p=new Path2D();p.ellipse(0,0,192,60,0,-.12,Math.PI+.12);k.s(p,c.s,20);const a=t*1.4;k.f(El(Math.cos(a)*192,Math.sin(a)*60,24),c.d);x.restore()}}
};
window.__admP=()=>P;Object.assign(ART,ADM_ART.arts({R,El,D,ra,lt,dk,mix,eo,back,tick}));
const AK=Object.keys(ART);
const prods=()=>P.images.filter(k=>k!==P.brand.logoId&&IMGS[k]);
/* اختيار الرسمة حسب النشاط: adm-art.js */
const artFor=(s,b,n)=>ADM_ART.pick(s,n);

/* هل الصورة مقصوصة (خلفية شفافة)؟ */
function cutout(im){if(im._cut!==undefined)return im._cut;try{const c=document.createElement('canvas');c.width=c.height=24;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,24,24);const d=x.getImageData(0,0,24,24).data;let n=0;[[0,0],[23,0],[0,23],[23,23],[12,0],[0,12],[23,12]].forEach(([a,b])=>{if(d[(b*24+a)*4+3]<40)n++});im._cut=n>=4}catch(e){im._cut=false}return im._cut}
/* على الخلفية الغامقة: الأجزاء الغامقة اللي بترسم حدود المنتج بتفتح عشان تبان */
const EDGE=new Set('glasses watch scissors steth suitcase brief camera laptop shoe car spray bag scooter syringe eye scales hammer plug tap roller sewing mic truck code caps micro helmet calc fish dumbbell house wrench toy'.split(' ')),lumi=h=>{const[r,g,b]=rgb(h).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*r+.7152*g+.0722*b},ctr=(a,b)=>{const p=lumi(a),q=lumi(b);return(Math.max(p,q)+.05)/(Math.min(p,q)+.05)},APC={};
function artPal(k,c){if(!EDGE.has(k)||!/^#/.test(c.bg)||lumi(c.bg)>.18)return c;const key=[k,c.bg,c.d,c.m,c.s].join();if(APC[key])return APC[key];const to=k==='glasses'||k==='steth'?c.s:c.m;let d=c.d,i=0;while(ctr(d,c.bg)<(k==='glasses'?6:2.6)&&i++<18)d=mix(d,to,.14);return APC[key]=Object.assign({},c,{d})}
/* البوستر: الرسمة قاعدة على شكل لونه bg2، فأي جزء بنفس اللون بيختفي. بنبدّله بلون باين */
const SWP={},near=(a,b)=>{const p=rgb(a),q=rgb(b);return Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])<64};function swArt(c){const key=[c.bg,c.bg2,c.m,c.s,c.d].join();if(SWP[key])return SWP[key];const f=c.bg2,q=Object.assign({},c),pk=(L,no)=>L.find(a=>!near(a,f)&&!no.some(n=>near(a,n)));if(near(q.d,f))q.d=pk([c.bg,'#ffffff','#111111'],[])||best(f,'#ffffff','#111111');if(near(q.m,f))q.m=pk(['#ffffff',c.bg,c.d],[])||q.d;if(near(q.s,f)||near(q.s,q.m))q.s=pk([c.bg,c.acc,c.s,c.d,'#ffffff'],[q.m])||q.s;return SWP[key]=q}
/* لون طلبه هشام لرسمة بعينها (P.pro.ac): نعرف الجزء الأساسي في الرسمة بالتجربة، ونغيّر لونه هو بس */
const MK={};function artMain(k){if(MK[k]!==undefined)return MK[k];MK[k]='';if(!ART[k])return'';const go=o=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d',{willReadFrequently:true});x.translate(32,32);x.scale(.15,.15);try{ART[k].f(x,Object.assign({bg:'#808080',bg2:'#808080',ink:'#000000',acc:'#808080',on:'#ffffff',m:'#d02020',s:'#20c020',l:'#e0e0f0',d:'#202040'},o),kit(x,'flat'),1.7)}catch(e){}return x.getImageData(0,0,64,64).data};
 const b=go({});let all=0,bn=0;for(let i=3;i<b.length;i+=4)if(b[i]>60)all++;['m','l','s','d'].forEach(q=>{const r=go({[q]:'#ff00ff'});let n=0;for(let i=0;i<b.length;i+=4)if(Math.abs(r[i]-b[i])+Math.abs(r[i+1]-b[i+1])+Math.abs(r[i+2]-b[i+2])>90)n++;if(n>bn&&n>all*.22){bn=n;MK[k]=q}});return MK[k]}
function drawArt(x,L,t){
 const d=L.dk||dirK(),X=DIR[d],c=L.pc||pal(d),T0=t-(L.delay||0),im=L.imgId&&IMGS[L.imgId];
 const yy=Math.sin(t*1.7+1)*(X.fin==='flat'?0:5);
 if(im){const cu=cutout(im),k=(cu?Math.min(L.w/im.width,L.h/im.height):Math.min(L.w*.94/im.width,L.h*1.04/im.height)),w=im.width*k,h=im.height*k;x.save();
  const by=L.h*.45;if(window.ADM_3D&&ADM_3D.on()){const e=.9;x.save();x.translate(0,L.ground?by:h*e/2);x.scale(1,.16);const g=x.createRadialGradient(0,0,0,0,0,w*.55);g.addColorStop(0,ra(c.d,.5));g.addColorStop(1,ra(c.d,0));x.fillStyle=g;x.fillRect(-w,-w,w*2,w*2);x.restore();ADM_3D.draw(x,im,w*e,h*e,L.ground?by:h*e/2,Math.max(0,T0));x.restore();return}if(L.ground&&cu){x.save();x.translate(0,by);x.scale(1,.16);const g=x.createRadialGradient(0,0,0,0,0,w*.55);g.addColorStop(0,ra(c.d,.5));g.addColorStop(1,ra(c.d,0));x.fillStyle=g;x.fillRect(-w,-w,w*2,w*2);x.restore()}
  if(cu){x.shadowColor=ra(c.d,.35);x.shadowBlur=30*KS;x.shadowOffsetY=16*KS;x.drawImage(im,-w/2,(L.ground?by-h:-h/2)+yy*.4,w,h);x.restore();if(X.fin==='soft')shine(x,im,-w/2,(L.ground?by-h:-h/2)+yy*.4,w,h,T0)}
  else{const r=X.fin==='flat'?0:Math.min(w,h)*.07,y=(L.ground?by-h:-h/2);if(X.fin!=='flat'){x.shadowColor=ra(c.d,.4);x.shadowBlur=44*KS;x.shadowOffsetY=20*KS}x.rotate(X.fin==='paper'?-.035:0);const pd=X.fin==='paper'?w*.035:0;x.fillStyle=X.fin==='paper'?'#fffdf8':c.d;x.fill(R(-w/2-pd,y-pd,w+pd*2,h+pd*2,X.fin==='paper'?8:r));x.shadowColor='transparent';x.clip(R(-w/2,y,w,h,X.fin==='paper'?3:r));const z=1.03+Math.min(t,8)*.008;x.drawImage(im,-w*z/2,y-(h*z-h)/2,w*z,h*z);x.restore()}
  return}
 const a=ART[L.art]||ART.orbit,s=L.w/400,ac0=d==='swiss'&&!L.bare?swArt(c):artPal(L.art,c),oc=((P.pro||{}).ac||{})[L.art],ac=oc&&artMain(L.art)?Object.assign({},ac0,{[artMain(L.art)]:oc}):ac0;x.save();
 if(L.ground){x.save();x.translate(0,L.h*.45);x.scale(1,.14);const g=x.createRadialGradient(0,0,0,0,0,L.w*.5);g.addColorStop(0,ra(c.d,.45));g.addColorStop(1,ra(c.d,0));x.fillStyle=g;x.fillRect(-L.w,-L.w,L.w*2,L.w*2);x.restore()}
 x.translate(0,L.ground?0:yy);x.scale(s,s);const ks=KS;KS=ks*s;a.f(x,ac,kit(x,X.fin),Math.max(0,T0));KS=ks;x.restore()}
const _sh=document.createElement('canvas');
function shine(x,im,X,Y,w,h,t){const p=(t-.7)/1.1;if(p<=0||p>=1)return;const s=300/Math.max(w,h);_sh.width=Math.max(2,w*s);_sh.height=Math.max(2,h*s);const g=_sh.getContext('2d');g.drawImage(im,0,0,_sh.width,_sh.height);g.globalCompositeOperation='source-in';const q=(io(p)*1.8-.4)*_sh.width,gr=g.createLinearGradient(q-60,0,q+60,50);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.5,'rgba(255,255,255,.6)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,_sh.width,_sh.height);x.drawImage(_sh,X,Y,w,h)}

/* ===== الخلفيات ===== */
const star=(n,r,k)=>{const p=new Path2D();for(let i=0;i<n*2;i++){const a=i*Math.PI/n-Math.PI/2,q=i%2?r*k:r;p[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}p.closePath();return p};
const rad=(x,cx,cy,r,c,a)=>{const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,ra(c,a));g.addColorStop(1,ra(c,0));x.fillStyle=g;x.fillRect(cx-r,cy-r,r*2,r*2)};
function glassCard(x,cd,c,t,W,H){if(!cd)return;const[X,Y,w,h]=cd,p=eo((t-.05)/.7),y=Y+(1-p)*H*.06;x.save();x.globalAlpha=p;x.shadowColor=ra(c.d,.35);x.shadowBlur=60*KS;x.shadowOffsetY=26*KS;x.fillStyle=c.light?'rgba(255,255,255,.62)':ra(mix(c.bg,c.b[0],.35),.55);const q=R(X-w/2,y-h/2,w,h,Math.min(W,H)*.06);x.fill(q);x.shadowColor='transparent';const g=x.createLinearGradient(X-w/2,y-h/2,X+w/2,y+h/2);g.addColorStop(0,'rgba(255,255,255,.34)');g.addColorStop(.4,'rgba(255,255,255,.06)');g.addColorStop(1,'rgba(255,255,255,.14)');x.fillStyle=g;x.fill(q);const s=x.createLinearGradient(0,y-h/2,0,y+h/2);s.addColorStop(0,'rgba(255,255,255,.85)');s.addColorStop(1,'rgba(255,255,255,.12)');x.strokeStyle=s;x.lineWidth=3;x.stroke(q);x.restore()}
let _dust=null;const dust=()=>{if(_dust)return _dust;const r=mulberry(77);return _dust=Array.from({length:46},()=>[r(),r(),r(),r()])};
/* الألوان السايحة والضوء بيترسموا صغيرين ويتكبّروا: نفس الشكل وأخف على الموبايل وقت التصدير */
const _lo=document.createElement('canvas');const low=(x,W,H,f)=>{const k=.16;_lo.width=Math.round(W*k);_lo.height=Math.round(H*k);const y=_lo.getContext('2d');y.setTransform(k,0,0,k,0,0);const o=KS;KS=k;f(y);KS=o;x.imageSmoothingQuality='high';x.drawImage(_lo,0,0,W,H)};
const BG={
 studio(x,W,H,c,t,z,kd){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,c.bg);g.addColorStop(.62,mix(c.bg,c.bg2,.35));g.addColorStop(1,c.bg2);x.fillStyle=g;x.fillRect(0,0,W,H);
  rad(x,W*.5,(z.art?z.art[1]:.5*H)-H*.04,Math.max(W,H)*.5,lt(c.bg,LU(c.bg)<.3?.24:.7),.75);
  /* ظل شباك على الحيطة */x.save();x.globalAlpha=.16*eo(t/1.2);x.fillStyle=lt(c.bg,.95);x.translate(W*(.12+.015*t),H*.02);x.transform(1,.18,-.42,1,H*.2,0);const u=Math.min(W,H);for(let i=0;i<2;i++)for(let j=0;j<3;j++)x.fillRect(u*.3*i,u*.3*j,u*.27,u*.27);x.restore();
  if(z.art&&z.ped){const[ax,ay,as]=z.art,y=ay+as*.45,w=as*.62*(.7+.3*eo(t/.7)),e=w*.17,h=H-y+e;
   const col=(yy,ww,hh,cc)=>{const ee=ww*.17,q=x.createLinearGradient(ax-ww,0,ax+ww,0);q.addColorStop(0,lt(cc,.25));q.addColorStop(.45,cc);q.addColorStop(1,dk(cc,.22));x.fillStyle=q;x.beginPath();x.ellipse(ax,yy+hh,ww,ee,0,0,Math.PI);x.lineTo(ax-ww,yy);x.ellipse(ax,yy,ww,ee,0,Math.PI,0,true);x.fill();const q2=x.createLinearGradient(0,yy-ee,0,yy+ee);q2.addColorStop(0,lt(cc,.28));q2.addColorStop(1,lt(cc,.5));x.fillStyle=q2;x.beginPath();x.ellipse(ax,yy,ww,ee,0,0,TAU);x.fill()};
   x.save();x.translate(ax,y+e+as*.2);x.scale(1,.2);const s=x.createRadialGradient(0,0,0,0,0,w*1.9);s.addColorStop(0,ra(c.d,.4));s.addColorStop(1,ra(c.d,0));x.fillStyle=s;x.fillRect(-w*2,-w*2,w*4,w*4);x.restore();
   col(y+as*.1,w*1.32,as*.1,mix(c.bg2,c.bg,.3));col(y,w,as*.1,mix(c.bg2,c.bg,.6))}},
 swiss(x,W,H,c,t,z,kd,i){x.fillStyle=c.bg;x.fillRect(0,0,W,H);const p=eo(t/.9),u=Math.min(W,H*.62);x.save();
  if(z.art){const[ax,ay,as]=z.art;x.translate(ax,ay);const m=i%3;x.fillStyle=ra(c.bg2,1);if(m===0){x.fill(El(0,0,as*.62*p))}else if(m===1){x.rotate((1-p)*.8+.12);x.fillRect(-as*.58*p,-as*.58*p,as*1.16*p,as*1.16*p)}else{x.beginPath();x.arc(0,-as*.02,as*.6*p,Math.PI,0);x.lineTo(as*.6*p,as*.6*p);x.lineTo(-as*.6*p,as*.6*p);x.fill()}}
  else if(kd==='pro_end'){x.fillStyle=c.bg2;x.fillRect(0,H-H*.1*p,W,H*.1*p)}else{x.fillStyle=ra(c.bg2,1);x.beginPath();x.arc(i%2&&!z.wide?W:0,H,u*.3*p,0,TAU);x.fill()}x.restore();
  x.fillStyle=c.ink;x.fillRect(W*.07,H*.115,W*.86*p,Math.max(4,u*.007))},
 noir(X0,W,H,c,t,z){const p=eo(t/1.3),[ax,ay,as]=z.art||[W*.5,H*.5,Math.min(W,H)*.6];low(X0,W,H,x=>{x.fillStyle=c.bg;x.fillRect(0,0,W,H);rad(x,ax,ay,Math.max(W,H)*.52,c.bg2,.95*p);
  x.save();x.globalAlpha=.34*p;const sw=Math.sin(t*.5)*.02,tx=ax+as*.55+W*sw*4,g=x.createLinearGradient(tx,-H*.05,ax,ay+as*.5);g.addColorStop(0,ra(c.acc,.95));g.addColorStop(1,ra(c.acc,.02));x.fillStyle=g;if('filter'in x)x.filter=`blur(${18*KS}px)`;x.beginPath();x.moveTo(tx-as*.05,-H*.05);x.lineTo(tx+as*.09,-H*.05);x.lineTo(ax+as*.7,ay+as*.5);x.lineTo(ax-as*.7,ay+as*.5);x.fill();x.restore();
  if(z.art){x.save();x.globalAlpha=p;x.translate(ax,ay+as*.47);x.scale(1,.17);const q=x.createRadialGradient(0,0,0,0,0,as*.85);q.addColorStop(0,ra(c.acc,.5));q.addColorStop(.6,ra(c.m,.25));q.addColorStop(1,ra(c.m,0));x.fillStyle=q;x.fillRect(-as,-as,as*2,as*2);x.restore()}});const x=X0;
  dust().forEach(([a,b,s,q])=>{const y=((b-t*.012*(1+s))%1+1)%1;x.fillStyle=ra(c.ink,(.1+.4*q)*(.5+.5*Math.sin(t*1.3+q*9))*p);x.beginPath();x.arc(a*W+Math.sin(t*.6+q*8)*14,y*H,1.5+s*3.2,0,TAU);x.fill()})},
 paper(x,W,H,c,t,z,kd,i){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,c.bg);g.addColorStop(1,mix(c.bg,c.bg2,.5));x.fillStyle=g;x.fillRect(0,0,W,H);const u=Math.min(W,H*.62),p=eo(t/.9);
  const sh=(b,y)=>{x.shadowColor='rgba(50,20,40,.32)';x.shadowBlur=b*KS;x.shadowOffsetY=y*KS};
  const wq=kd==='pro_quote'&&z.wide;if((z.art||!LISTY[kd])&&!wq){x.save();sh(26,10);const[ax,ay,as]=z.art||(kd==='pro_end'?[z.logo[0],z.logo[1],z.logo[2]*(z.wide?1.3:1.02)]:[W*(z.wide&&kd!=='pro_quote'?.27:.5),H*.5,(kd==='pro_quote'?Math.min(W,H*.92):u)*.74]);x.translate(ax,ay);x.rotate(t*.05);x.fillStyle=mix(c.bg,c.s,.75);x.fill(star(14,as*.74*p,.88));x.fillStyle=lt(c.bg,.55);sh(16,6);x.fill(El(0,0,as*(kd==='pro_quote'?.64:.55)*p));x.restore()}
  const base=kd==='pro_list'&&!z.art?.9:kd==='pro_end'?.8:.8;c.h.forEach((h,k)=>{const q=eo((t-k*.08)/.8),yb=H*(base+k*.055)+(1-q)*H*.25;x.save();sh(24,-7);x.fillStyle=h;x.beginPath();x.moveTo(-60,H+80);for(let X=-60;X<=W+60;X+=24)x.lineTo(X,yb+Math.sin(X/W*4.6+k*1.9+i)*H*.018*(1+k*.2)+Math.sin(X/W*9+k)*H*.005);x.lineTo(W+60,H+80);x.fill();x.restore()});
  [[.16,.14,1,.5],[.93,.485,.62,.8]].forEach(([a,b,s,v],k)=>{if(k&&(W>H*1.2||H/W<1.5||!['pro_hook','pro_hero','pro_say'].includes(kd)))return;x.save();sh(16,7);x.translate(W*a+Math.sin(t*.4+k*2)*22,H*(b-.055));x.scale(u/1080*s*1.05,u/1080*s*1.05);x.fillStyle='#fffdf8';x.fill(D('M-110,40 C-150,40 -150,-16 -104,-16 C-100,-66 -30,-78 -8,-38 C24,-70 84,-46 80,-4 C130,-4 128,40 90,40 Z'));x.restore()})},
 glass(X0,W,H,c,t,z){low(X0,W,H,x=>{x.fillStyle=c.bg;x.fillRect(0,0,W,H);const m=Math.max(W,H);[[.15,.16,.52,0],[.92,.42,.5,2],[.2,.86,.36,4],[.8,1,.55,1]].forEach(([a,b,r,q],k)=>{const X=W*(a+.09*Math.sin(t*.5+q)),Y=H*(b+.05*Math.cos(t*.42+q));const g=x.createRadialGradient(X,Y,0,X,Y,m*r);const cc=c.b[k],o=k===2?.6:.95;g.addColorStop(0,ra(cc,o));g.addColorStop(.45,ra(cc,o*.55));g.addColorStop(1,ra(cc,0));x.fillStyle=g;x.fillRect(0,0,W,H)})});const x=X0;
  if(z.card){glassCard(x,z.card,c,t,W,H);if(z.logo&&LG().blend)edgeRun(x,z.card,t,W,H)}},
 girih(x,W,H,c,t,z,kd){const g=x.createRadialGradient(W/2,H*.42,0,W/2,H*.42,Math.hypot(W,H)*.6);g.addColorStop(0,lt(c.bg,.06));g.addColorStop(1,c.bg2);x.fillStyle=g;x.fillRect(0,0,W,H);const p=eo(t/1.2),u=Math.min(W,H*.62);
  /* شبكة النجمة الثمانية */const s=u*.25,q8=k=>{const P8=new Path2D();const a=k*.5;P8.rect(-a,-a,k,k);return P8};x.save();x.strokeStyle=c.acc;x.lineWidth=Math.max(1.6,u*.0024);x.globalAlpha=.15*p;for(let r=-1;r<=Math.ceil(H/s)+1;r++)for(let q=-1;q<=Math.ceil(W/s)+1;q++){const X=q*s+(W%s)/2,Y=r*s+(H%s)/2;x.save();x.translate(X,Y);const k=s*.707*(.5+.5*p);x.stroke(q8(k));x.rotate(Math.PI/4);x.stroke(q8(k));x.restore()}x.restore();
  const[ax,ay,as]=z.art||(kd==='pro_end'?[z.logo[0],z.logo[1],z.logo[2]*1.12]:[W*.5,H*.36,u*.62]);if(z.art||kd==='pro_end'){x.save();x.translate(ax,ay);[[.78,c.acc,1],[.72,mix(c.bg,c.bg2,.6),1],[.6,c.acc,.28],[.56,lt(c.bg,.08),1]].forEach(([k,cc,a],n)=>{const e=eo((t-n*.07)/1),w=as*k*1.18*e;x.save();x.globalAlpha=a;x.rotate((n<2?1:-1)*(1-e)*1.1+(n<2?1:-1)*t*.03);x.fillStyle=cc;x.fill(q8(w));x.rotate(Math.PI/4);x.fill(q8(w));x.restore()});x.restore()}}
};

/* ===== التكوينات: أماكن العناصر لكل أسلوب ومشهد =====
   art:[x,y,size] title:[x,y,w,h,align,max] (x حافة الكلام اليمين لو right) */
const LISTY={pro_list:1,pro_steps:1,pro_menu:1,pro_bars:1,pro_chat:1,pro_vs:1,pro_ui:1};
function zones(d,kd0,W,H,i,c){const kd=LISTY[kd0]?'pro_list':kd0;
 if(kd==='pro_quote'||kd==='pro_shot'){const u=Math.min(W,H)/1080,wd=W>H*1.2,z={u,S:Math.min(W,H*.62),wide:wd,art:null},al=d==='swiss'?'right':'center',X=al==='right'?.93:.5,has=!!(c&&c.sub);
  if(kd==='pro_quote'){z.q=[(al==='right'?.82:.5)*W,(wd?.2:.225)*H,Math.min(W,H)*.2];z.title=[X*W,(wd?.5:.46)*H,(wd?.72:.84)*W,(wd?.42:.32)*H,al,(wd?96:112)*u];z.sub=[X*W,(wd?.8:.69)*H,.8*W,.07*H,al,58*u];if(d==='glass')z.card=[.5*W,(wd?.49:.465)*H,(wd?.8:.92)*W,(wd?.84:.66)*H],z.title[2]=(wd?.7:.78)*W;if(d==='paper'&&!wd){z.q[1]=.3*H;z.q[2]*=.85;z.title=[X*W,.49*H,.74*W,.27*H,al,100*u];z.sub=[X*W,.675*H,.62*W,.06*H,al,54*u]}}
  else{const y=wd?.74:.675;z.title=[X*W,(has?y:y+.03)*H,(wd?.8:.86)*W,(wd?.24:.17)*H,al,(wd?104:132)*u];z.sub=[X*W,(wd?.9:.81)*H,.82*W,.06*H,al,50*u];if(d==='glass')z.card=[.5*W,(wd?.79:.735)*H,(wd?.86:.92)*W,(wd?.34:.25)*H]}
  return z}
 const u=Math.min(W,H)/1080,sq=H/W<1.5,S=Math.min(W,H*.62)*(sq?d==='swiss'?.7:.82:1),wide=W>H*1.2,z={u,S};
 const A=(x,y,s)=>[x*W,y*H,s*S],B=(x,y,w,h,al,mx)=>[x*W,y*H,w*W,h*H,al||'center',mx*u];const has=!!(c&&c.sub);
 if(wide){const sW=H*.72;const L=d==='swiss'||d==='studio'?1:1;z.wide=1;const TX=.72,al='center';
  if(kd==='pro_end'){z.logo=[.27*W,.5*H,H*.46];z.title=B(TX,.36,.46,.3,al,128);z.sub=B(TX,.585,.46,.1,al,54);z.cta=[TX*W,.76*H,.44*W];if(d==='glass')z.card=[TX*W,.53*H,.5*W,.74*H];z.art=null;return z}
  z.art=[(d==='paper'||d==='swiss'||d==='girih'?.25:.27)*W,.5*H,sW*({glass:.86,swiss:.74,paper:.7,girih:.8}[d]||.94)];z.ped=1;
  if(d==='studio')z.art=[.27*W,.46*H,sW*.86];
  z.title=kd==='pro_num'?B(TX,.24,.46,.2,al,84):kd==='pro_list'?B(TX,.24,.46,.26,al,92):B(TX,has?.44:.5,.46,has?.44:.56,al,kd==='pro_hook'?150:124);
  z.sub=kd==='pro_num'?B(TX,.76,.46,.16,al,58):B(TX,.76,.46,.16,al,50);z.num=B(TX,.5,.46,.36,al,330);z.items=[TX*W,.42*H,.44*W,.48*H];if(d==='glass')z.card=[TX*W,.51*H,.51*W,.8*H];return z}
 if(kd==='pro_end'){z.logo=[.5*W,.315*H,S*.44];z.title=B(.5,.535,.84,.15,'center',138);z.sub=B(.5,.635,.8,.05,'center',60);z.cta=[.5*W,.725*H,.8*W];
  if(d==='swiss'){z.logo=[.74*W,.24*H,S*.36];z.title=B(.93,.47,.86,.24,'right',190);z.sub=B(.93,.635,.86,.06,'right',62);z.cta=[.5*W,.755*H,.86*W]}
  if(d==='glass'){z.card=[.5*W,.6*H,.88*W,.42*H];z.logo=[.5*W,.235*H,S*.38];if(LG().blend&&!sq&&P.brand.logoId&&IMGS[P.brand.logoId]){const tp=Math.max(.025*H,z.logo[1]-S*.19-.045*H);z.card=[.5*W,(tp+.81*H)/2,.88*W,.81*H-tp]}z.title=B(.5,.51,.76,.15,'center',124);z.sub=B(.5,.61,.76,.05,'center',58);z.cta=[.5*W,.715*H,.74*W]}
  if(d==='paper'){z.logo=[.5*W,.275*H,S*.4];z.title=B(.5,.52,.86,.14,'center',140);z.sub=B(.5,.61,.8,.05,'center',62);z.cta=[.5*W,.7*H,.78*W]}
  if(d==='girih'){z.logo=[.5*W,.29*H,S*.36];z.title=B(.5,.525,.84,.13,'center',134)}
  if(d==='swiss'){z.logo=[.76*W,.225*H,S*.3];z.title=B(.93,.45,.86,.22,'right',180);z.sub=B(.93,.605,.86,.06,'right',64);z.cta=[.5*W,.72*H,.86*W]}
  if(sq&&d!=='swiss')z.logo[1]-=.035*H;return z}
 const hook=kd==='pro_hook',list=kd==='pro_list',num=kd==='pro_num',mx=hook?158:kd==='pro_say'?136:124;
 if(d==='studio'){z.ped=1;z.art=A(.5,.6,hook?.68:.72);z.title=B(.5,has?.225:.25,.88,has?.17:.22,'center',mx);z.sub=B(.5,.35,.8,.06,'center',56);
  if(list){z.art=null;z.ped=0;z.title=B(.5,.24,.86,.18,'center',112);z.items=[.5*W,.37*H,.86*W,.42*H]}
  if(num){z.art=A(.5,.665,.5);z.title=B(.5,.16,.86,.08,'center',84);z.num=B(.5,.295,.9,.19,'center',390);z.sub=B(.5,.425,.84,.08,'center',62)}}
 else if(d==='swiss'){const top=i%2===0;z.art=top?A(.4,.68,.66):A(.42,.345,.58);z.title=top?B(.93,has?.23:.25,.86,has?.19:.24,'right',mx*1.12):B(.93,has?.65:.69,.86,has?.17:.24,'right',mx*1.12);z.sub=top?B(.93,.37,.86,.06,'right',58):B(.93,.785,.86,.06,'right',58);
  if(list){z.art=null;z.title=B(.93,.24,.86,.2,'right',128);z.items=[.5*W,.38*H,.86*W,.42*H]}
  if(num){z.art=A(.32,.725,.5);z.title=B(.93,.175,.86,.08,'right',92);z.num=B(.93,.33,.9,.23,'right',470);z.sub=B(.93,.5,.86,.1,'right',72)}}
 else if(d==='noir'){z.art=A(.5,.37,hook?.62:.66);z.title=B(.5,has?.655:.69,.86,has?.16:.22,'center',mx);z.sub=B(.5,.785,.8,.07,'center',54);
  if(list){z.art=null;z.title=B(.5,.24,.86,.18,'center',112);z.items=[.5*W,.37*H,.84*W,.42*H]}
  if(num){z.art=A(.5,.27,.42);z.title=B(.5,.47,.86,.08,'center',80);z.num=B(.5,.595,.9,.18,'center',360);z.sub=B(.5,.73,.84,.08,'center',60)}}
 else if(d==='paper'){z.art=A(.5,.62,.52);z.title=B(.5,has?.22:.24,.86,has?.16:.2,'center',mx*1.04);z.sub=B(.5,.34,.8,.055,'center',56);
  if(list){z.art=A(.5,.62,.01);z.title=B(.5,.24,.86,.18,'center',120);z.items=[.5*W,.365*H,.86*W,.42*H];z.noart=1}
  if(num){z.art=A(.5,.64,.46);z.title=B(.5,.16,.8,.08,'center',90);z.num=B(.5,.285,.9,.18,'center',380);z.sub=B(.5,.41,.84,.08,'center',66)}}
 else if(d==='glass'){z.art=A(.5,.335,.6);z.card=[.5*W,.665*H,.88*W,.3*H];z.title=B(.5,has?.63:.665,.76,has?.15:.23,'center',mx*.88);z.sub=B(.5,.76,.74,.06,'center',52);
  if(list){z.art=null;z.card=[.5*W,.48*H,.9*W,.68*H];z.title=B(.5,.26,.78,.15,'center',104);z.items=[.5*W,.365*H,.78*W,.41*H]}
  if(num){z.art=A(.5,.255,.4);z.card=[.5*W,.6*H,.88*W,.4*H];z.title=B(.5,.46,.76,.07,'center',76);z.num=B(.5,.59,.8,.17,'center',330);z.sub=B(.5,.725,.76,.08,'center',56)}}
 else{z.art=A(.5,.37,.5);z.title=B(.5,has?.665:.695,.86,has?.15:.2,'center',mx);z.sub=B(.5,.785,.8,.07,'center',56);
  if(list){z.art=null;z.title=B(.5,.24,.86,.18,'center',116);z.items=[.5*W,.37*H,.84*W,.42*H]}
  if(num){z.art=A(.5,.27,.36);z.title=B(.5,.475,.86,.08,'center',84);z.num=B(.5,.6,.9,.18,'center',360);z.sub=B(.5,.73,.84,.08,'center',62)}}
 if(z.noart)z.art=null;
 const n=kd0==='pro_chat'||kd0==='pro_vs'||kd0==='pro_ui'?9:((c&&c.items)||[]).filter(Boolean).length;
 if(list&&!sq){z.title[1]=.225*H;z.title[3]=.15*H;z.items[1]=.335*H;z.items[3]=.45*H}
 if((kd0==='pro_chat'||kd0==='pro_vs')&&z.items){z.art=null;z.ped=0;if(kd0==='pro_vs'&&!sq){z.items[3]=.4*H;if(d==='glass')z.card=[.5*W,.455*H,.9*W,.64*H]}}
 if(kd0==='pro_ui'&&z.items&&!wide){z.art=null;z.ped=0;z.items=sq?[.5*W,.35*H,.8*W,.53*H]:[.5*W,.325*H,.74*W,.48*H];if(!sq)z.title[1]=.205*H;if(d==='glass')z.card=[.5*W,sq?.53*H:.475*H,.9*W,sq?.82*H:.71*H]}
 if(list&&n<=3&&!sq){const k=n<3?.18:.27,ay=(n<3?.68:.728)+(d==='swiss'?.02:d==='paper'?.012:0),as=(n<3?.46:.4)*(d==='girih'||d==='paper'?.82:d==='swiss'?.8:1);z.items[3]=k*H;z.art=A(d==='swiss'?.3:.5,ay,as);z.ped=d==='studio';if(d==='glass'){const h=(k+.245)*H;z.card=[.5*W,.13*H+h/2,.9*W,h];z.art=A(.5,.13+k+.245+as*S/H*.5+.012,as)}}
 return z}

/* ===== النص ===== */
/* *كلمة* = كلمة بارزة. من غير نجوم: الرقم أو آخر كلمة في الجملة */
function parseEm(s){const e=[];const r=String(s||'').replace(/\*([^*]+)\*/g,(m,a)=>{a.split(/\s+/).forEach(w=>e.push(w));return a});if(e.length)return[r,e];const w=r.trim().split(/\s+/);if(w.length<3)return[r,[]];const n=w.find(q=>/\d|[٠-٩]/.test(q));return[r,[n||w[w.length-1]]]}
function PT(role,s,z,o){if(!z||!String(s||'').trim())return null;const[r,e]=o.em?parseEm(s):[String(s).replace(/\*/g,''),[]];
 const L=T(role,r,z[0],z[1],z[5],{font:o.font,weight:o.w,color:o.c,maxW:z[2],align:z[4],anim:'pmask',delay:o.d||0,dur:.55,lh:o.lh||1.28});L.pro=1;L.em=e;L.emS=o.emS||'color';L.emC=o.emC;L.emO=o.emO;L.lk=o.lk||0;
 if(o.one){const s0=L.size;for(let k=0;k<12;k++){L._mk='';if(measure(L).lines.length<2)break;L.size*=.965}L._mk='';if(measure(L).lines.length>1)L.size=s0}
 for(let k=0;k<40;k++){L._mk='';const m=measure(L);if(m.h<=z[3]&&m.w<=z[2]*1.004)break;L.size*=.95}L.size=Math.round(L.size);L._mk='';return L}
/* الرسمة العريضة (نظارة، عربية…) لازم تبان كاملة جوه الكادر */
const WIDE=new Set('glasses car shoe dumbbell book sofa laptop camera brief basket shirt house scooter gift toy cup cloche door caps syringe brush eye bone mind apple scales helmet plug tap roller sewing chef bread meat fish ac mic truck code micro'.split(' '));
const inFr=(z,a,W)=>{if(!WIDE.has(a))return z;const m=W*.06,w=Math.min(z[2],W-m*2),h=w*.49;return[Math.max(m+h,Math.min(W-m-h,z[0])),z[1],w]};
const artL=(z,o)=>({id:uid(),role:'pic',type:'art',art:o.art||'orbit',imgId:o.img||'',x:z[0],y:z[1],w:z[2],h:z[2],color:'#ffffff',alpha:1,rot:0,anim:o.anim||'pbig',delay:o.d||.12,dur:.75,idle:'',dir:1,ground:o.g?1:0,hidden:false,locked:false,pro:1});
let CSC=null,CDX=null;
function lay(kd){return function(c,v,F,Bf,W,H){
 const sc=CSC,d=CDX||dirK(),fo=(P.pro||{}).fnt,X=fo?Object.assign({},DIR[d],{font:fo,body:fo}):DIR[d],ts=(P.pro||{}).ts||1,i=sc?Math.max(0,P.scenes.indexOf(sc)<0?(sc.pi||0):P.scenes.indexOf(sc)):0;if(sc)sc._alt=altOf(sc);
 const q=pal(d,sc),z=zones(d,kd,W,H,i+(sc&&sc.flip?1:0),c),u=z.u,out=[],img=c.img&&IMGS[c.img]?c.img:'';if(ts!==1&&z.title){z.title=z.title.slice();z.title[5]*=ts;if(ts>1)z.title[3]*=1.12}{const k=(P.pro||{}).as||1;if(k!==1&&z.art)z.art=[z.art[0],z.art[1],z.art[2]*k]}
 const base={font:X.font,w:X.w,c:q.ink},ttl=Object.assign({},base,{em:1,emS:X.em,emC:q.e||q.acc,emO:q.on,one:!!LISTY[kd],d:kd==='pro_hook'?.04:.18,lh:d==='swiss'?1.2:1.28});
 const on=(d==='studio'||d==='girih')?q.on:q.on;
 if(kd==='pro_end'){
  const lg={id:uid(),role:'plogo',type:'art',art:'__logo',imgId:'',x:z.logo[0],y:z.logo[1],w:z.logo[2],h:z.logo[2],color:'#fff',alpha:1,rot:0,anim:'pbig',delay:.05,dur:.7,idle:'',dir:1,hidden:false,locked:false,pro:1,nm:c.title||''};
  out.push(lg,PT('title',c.title,z.title,Object.assign({},ttl,{em:0,d:.25})),PT('sub',c.sub,z.sub,{font:X.body,w:600,c:q.ink,d:.45}));
  if(c.cta){if(!c.sub&&!z.wide)z.cta[1]-=.045*H;const L=PT('cta',c.cta,[z.cta[0],z.cta[1],z.cta[2]-150*u,130*u,'center',72*u],{font:X.font,w:Math.max(600,X.w),c:q.on,d:.6,lh:1.15});L.anim='pop';L.dur=.5;L.pill={c:q.acc,p:60*u};L.btn={w:z.cta[2],h:Math.max(150*u,measure(L).h+52*u),r:d==='swiss'?0:999};out.push(L)}
  return out.filter(Boolean)}
 if(z.art)out.push(artL(img?z.art:inFr(z.art,c.art,W),{art:c.art||(kd==='pro_chat'?'phone':''),img,g:d==='studio',d:kd==='pro_hook'?0:.1}));
 const HX=d==='studio'||d==='paper'?q.d:d==='swiss'?onC(swP(q)):q.ink;
 if(kd==='pro_quote'){out.push({id:uid(),role:'pq',type:'art',art:'__q',imgId:'',x:z.q[0],y:z.q[1],w:z.q[2],h:z.q[2]*.8,color:'#fff',alpha:1,rot:0,anim:'pbig',delay:.05,dur:.6,idle:'',dir:1,hidden:false,locked:false,pro:1},PT('title',c.title,z.title,Object.assign({},ttl,{lh:1.42,w:Math.min(X.w,d==='swiss'?800:700),em:/\*/.test(c.title||'')?1:0})),PT('sub',c.sub,z.sub,{font:X.body,w:600,c:q.e||q.acc,d:.7}));return out.filter(Boolean)}
 if(kd==='pro_shot'){const md=c.vid&&VIDS[c.vid]?VID(c.vid,.5*W,.5*H,W,H,{cover:true}):img?I(img,.5*W,.5*H,W,H,{cover:true,anim:'none',idle:'kb'}):null;if(md){md.pro=1;out.push(md);if(d!=='glass')out.push(Object.assign(S('shade',.5*W,.68*H,W,.64*H,d==='swiss'?'#000000':q.d,{role:'pshade',anim:'none',alpha:d==='swiss'?.55:.95}),{pro:1}))}
  const ink=md&&d!=='glass'?'#ffffff':q.ink,ec=md&&d!=='glass'?push(q.e||q.acc,'#0a0a0a',8.5):q.e||q.acc;out.push(PT('title',c.title,z.title,Object.assign({},ttl,{c:ink,emC:ec,emO:md?best(ec,'#ffffff','#111111'):q.on})),PT('sub',c.sub,z.sub,{font:X.body,w:500,c:ink,d:.5}));return out.filter(Boolean)}
 if(kd==='pro_num')out.push(PT('title',c.title,z.title,Object.assign({},ttl,{em:0,d:.1})),PT('num',c.num,z.num,{font:X.nf||X.font,w:d==='noir'?500:X.w,c:d==='swiss'||d==='studio'?q.ink:q.acc,d:.2,lh:1.12}),PT('sub',c.sub,z.sub,{font:X.body,w:d==='noir'?500:700,c:q.ink,d:.5}));
 else out.push(PT('title',c.title,z.title,ttl),PT('sub',c.sub,z.sub,{font:X.body,w:500,c:q.mut,d:.5}));
 if(z.items&&LISTY[kd]){const[ix,iy,iw,ih]=z.items,A=(role,art,x,y,w,h,dl,o)=>Object.assign({id:uid(),role,type:'art',art,imgId:'',x,y,w,h,color:'#fff',alpha:1,rot:0,anim:'prow',delay:dl,dur:.5,idle:'',dir:1,hidden:false,locked:false,pro:1},o),
   it=(c.items||[]).filter(Boolean).slice(0,kd==='pro_menu'||kd==='pro_ui'?6:5),n=it.length,fw=Math.min(X.w,800);
  if(kd==='pro_ui')out.push(A('pui','__ui',ix,iy+ih/2,iw,ih,.12,{anim:'pbig',it}));
  else if(kd==='pro_vs'){const gp=26*u,h=(ih-gp)/2;[['before',c.before,0],['after',c.after,1]].forEach(([r,s,k])=>{if(!String(s||'').trim())return;const y=iy+h/2+k*(h+gp),dl=.35+k*.75;out.push(A('pv'+k,'__vs',ix,y,iw,h,dl,{k}));const L=PT(r,s,[ix-h*.16,y,iw-h*.66,h*.76,'center',80*u],{font:X.font,w:k?X.w:Math.min(fw,600),c:k?q.on:HX,d:dl+.14});if(L)out.push(L)});const vs=out.filter(l=>l&&/^(before|after)$/.test(l.role)),mn=Math.min(...vs.map(l=>l.size));vs.forEach(l=>{l.size=mn;l._mk=''})}
  else if(kd==='pro_chat'){if(n){const gp=24*u,bw=iw*.78,sz=Math.min(58*u,(ih-gp*(n-1))/n*.4);let y=iy;const B=[];it.forEach((s,k)=>{const me=k%2===1,x=me?ix-iw/2+bw/2:ix+iw/2-bw/2,L=PT('item'+k,s,[x+bw/2-44*u,0,bw-88*u,(ih-gp*(n-1))/n-20*u,'right',sz],{font:X.body,w:600,c:me?q.on:d==='swiss'?HX:d==='glass'&&!q.light||d==='noir'||d==='girih'&&LU(q.bg)<.3?q.ink:q.d,d:.45+k*.62,lh:1.4});L._mk='';const m=measure(L),w=Math.min(bw,m.w+92*u),h=m.h+44*u;B.push([L,me,w,h,k])});const tot=B.reduce((a,b)=>a+b[3],0)+gp*(n-1);y+=Math.max(0,(ih-tot)/2)*(z.wide?1:.35);B.forEach(([L,me,w,h,k])=>{const x=me?ix-iw/2+w/2:ix+iw/2-w/2;L.x=x+w/2-46*u;L.y=y+h/2;out.push(A('pb'+k,'__bub',x,y+h/2,w,h,.35+k*.62,{k:me?1:0,anim:'pbig',dur:.4}),L);y+=h+gp})}}
  else if(n){const val=kd==='pro_menu'||kd==='pro_bars',gp=(n>4?16:22)*u,rh=Math.min((ih-gp*(n-1))/n,232*u);it.forEach((s,k)=>{const y=iy+rh/2+k*(rh+gp),dl=.4+k*.22,mv=val&&s.match(/^(.+?)\s*[:：=]\s*(.+)$/),nm=mv?mv[1]:s,vl=mv?mv[2]:'',c0=d==='swiss'?(k%2?'#ffffff':onC(q.bg2)):d==='paper'||d==='studio'?q.d:q.ink,pad=val?rh*.3:rh*.98;
   out.push(A('prow'+k,'__row',ix,y,iw,rh,dl,{k,mk:kd==='pro_steps'?'n':val?'':'t',bar:kd==='pro_bars'?cl(parseFloat(vl.replace(/[٠-٩]/g,g=>'٠١٢٣٤٥٦٧٨٩'.indexOf(g)))/100||0):undefined}));
   const vw=vl?iw*.3:0,L=PT((val?'nm':'item')+k,nm,[ix+iw/2-pad,y-(kd==='pro_bars'?rh*.1:0),iw-pad-rh*.3-vw,rh*.8,'right',Math.min(84*u,rh*(kd==='pro_bars'?.36:.42))],{font:X.font,w:fw,c:c0,d:dl+.12,one:1});if(L)out.push(L);
   if(vl){const V=PT('vl'+k,vl,[ix-iw/2+rh*.3+vw/2,y-(kd==='pro_bars'?rh*.1:0),vw,rh*.7,'center',Math.min(92*u,rh*.44)],{font:X.nf||X.font,w:d==='noir'?500:X.w,c:d==='swiss'?c0:d==='paper'?q.acc:d==='studio'?q.k||q.m:q.acc,d:dl+.2});if(V)out.push(V)}});const R0=out.filter(l=>l&&/^(item|nm)\d+$/.test(l.role)),mn=Math.min(...R0.map(l=>l.size));R0.forEach(l=>{l.size=mn;l._mk=''})}}
 return out.filter(Boolean)}}
Object.keys(KINDS).forEach(k=>{LM[k]={n:KINDS[k],f:k==='pro_end'?['title','sub','cta']:k==='pro_num'?['title','num','sub','art','img']:k==='pro_vs'?['title','before','after']:k==='pro_quote'?['title','sub']:k==='pro_shot'?['title','sub','vid','img']:k==='pro_chat'||k==='pro_ui'?['title','items']:LISTY[k]?['title','items','art','img']:['title','sub','art','img']};LAYOUTS[k]=lay(k);LAYOUT_KEYS.push(k)});
FL.art='الرسمة (لو مفيش صورة)';
['Alexandria','Readex Pro','Baloo Bhaijaan 2'].forEach(f=>{if(!ALLFONTS.includes(f))ALLFONTS.push(f)});
Object.assign(ANIMS,{pmask:'كشف سطر سطر',pbig:'ظهور كبير',prow:'كارت يدخل'});
Object.assign(TRANS,{'p-rise':'احترافي: صعود ناعم','p-block':'احترافي: ستارة لون','p-dip':'احترافي: عتمة وضوء','p-sheet':'احترافي: ورقة فوق ورقة','p-focus':'احترافي: تركيز','p-star':'احترافي: نجمة'});

fillSelect($('scTrans'),TRANS);fillSelect($('lAnim'),ANIMS);$('lFont').innerHTML=ALLFONTS.map(f=>`<option value="${f}">${f}</option>`).join('');

/* ===== ربط المحرك ===== */
const logoGo=()=>{const im=P.brand.logoId&&IMGS[P.brand.logoId];if(!im)return false;const o=LG(),q=logoIm(im,o.cut),c=CP||pal(dirK());return mvOf(o,q,o.plate==='white'||o.plate==='auto'&&!q.solid&&lost(q,c.bg)>.3)!=='calm'};
const _an=animState;animState=function(L,t){const s=_an(L,t);if(s.alpha===0)return s;if(L.anim==='pbig'&&L.art==='__logo'&&t>=0&&logoGo()){s.s=1;s.alpha=1;s.dy=0;s.dx=0}else if(L.anim==='pbig'){const e=back((t-(L.delay||0))/(L.dur||.7));s.s=.55+.45*e;s.alpha=cl(s.p*3);s.dy=(1-eo(s.p))*60}else if(L.anim==='prow'){const e=eo(s.p);s.dx=(1-e)*160;s.alpha=e}return s};
const _dl=drawLayer;drawLayer=function(x,L,t){if(L.type!=='art')return _dl(x,L,t);if(L.hidden)return;const a=animState(L,t);if(a.alpha<=.002)return;x.save();x.globalAlpha=cl((L.alpha??1)*a.alpha);x.translate(L.x+a.dx,L.y+a.dy);if(L.rot)x.rotate(L.rot*Math.PI/180);x.scale(a.s,a.s);if(L.ink){x.beginPath();x.rect(-L.w*.75,-L.h*.6,L.w*1.5,L.h*1.2*a.p);x.clip()}
 try{if(L.art==='__row')row(x,L,t);else if(L.art==='__vs')vsCard(x,L);else if(L.art==='__bub')bub(x,L);else if(L.art==='__ui')uiCard(x,L,t);else if(L.art==='__q')qm(x,L);else if(L.art==='__logo')logo(x,L,t);else drawArt(x,L,t)}finally{x.restore()}};
let CP=null,CD='studio';
const swP=c=>c.acc===c.d?c.bg2:c.d;
const plate=(x,w,h,r,c,d)=>{if(d==='paper'){x.shadowColor='rgba(50,20,40,.3)';x.shadowBlur=20*KS;x.shadowOffsetY=9*KS;x.fillStyle='#fffdf8'}else if(d==='studio'){x.shadowColor=ra(c.d,.22);x.shadowBlur=36*KS;x.shadowOffsetY=16*KS;x.fillStyle='rgba(255,255,255,.94)'}else if(d==='glass')x.fillStyle=c.light?'rgba(255,255,255,.75)':'rgba(255,255,255,.16)';else if(d==='swiss')x.fillStyle=swP(c);else x.fillStyle=mix(c.bg,c.ink,.12);x.fill(r);x.shadowColor='transparent'};
/* مقارنة: الأول باهت، والتاني باللون البارز */
function vsCard(x,L){const c=CP,d=CD,w=L.w,h=L.h,r=R(-w/2,-h/2,w,h,d==='swiss'?0:Math.min(h*.3,w*.045));x.save();if(L.k){if(d!=='swiss'){x.shadowColor='rgba(0,0,0,.28)';x.shadowBlur=40*KS;x.shadowOffsetY=16*KS}x.fillStyle=c.acc;x.fill(r);x.shadowColor='transparent'}else{x.globalAlpha*=.86;plate(x,w,h,r,c,d)}
 const X=w/2-h*.2,q=h*.115;x.fillStyle=L.k?c.on:mix(c.d,'#888888',.5);if(d==='swiss')x.fillRect(X-q,-q,q*2,q*2);else x.fill(El(X,0,q));if(L.k)tick(x,X,0,q*.8,c.acc,q*.26);else{x.strokeStyle='#ffffff';x.lineWidth=q*.26;x.lineCap='round';x.beginPath();x.moveTo(X-q*.38,-q*.38);x.lineTo(X+q*.38,q*.38);x.moveTo(X+q*.38,-q*.38);x.lineTo(X-q*.38,q*.38);x.stroke()}x.restore()}
function bub(x,L){const c=CP,d=CD,w=L.w,h=L.h,k=Math.min(h*.42,46*KS/KS),s=d==='swiss'?0:k,z=d==='swiss'?0:8,r=R(-w/2,-h/2,w,h,L.k?[s,s,s,z]:[s,s,z,s]);x.save();if(L.k){if(d==='paper'||d==='studio'){x.shadowColor='rgba(0,0,0,.2)';x.shadowBlur=18*KS;x.shadowOffsetY=8*KS}x.fillStyle=c.acc;x.fill(r)}else plate(x,w,h,r,c,d);x.restore()}
/* 📱 شاشة تطبيق مرسومة: «اكتب: …» خانة بتتكتب، «زرار: …» بيتضغط بمؤشر، «تم: …» علامة صح، وأي سطر تاني صف في القايمة */
const UIT=s=>{const m=String(s).replace(/\*/g,'').match(/^(اكتب|كتابة|زرار|زر|تم)\s*[:：]\s*(.*)$/);return m?[{'اكتب':'in','كتابة':'in','زرار':'btn','زر':'btn','تم':'ok'}[m[1]],m[2].trim()]:['row',String(s).replace(/\*/g,'').replace(/^[-•]\s*/,'')]};
const uiHas=s=>UIT(s)[0]!=='row'||/^[-•]\s*\S/.test(s);
function uiCard(x,L,t){const c=CP,d=CD,W=L.w,H=L.h,it=(L.it||[]).map(UIT),X=DIR[d],sd=L.sd||4,st=L.st||[1,3],WB='#ffffff',ink=LU(c.d)<.2?c.d:'#1b2230',a=push(c.k||c.e||c.acc,WB,3),gr='#128a62',mut=mix(ink,WB,.42),line=mix(ink,WB,.86);
 const F=(z,w)=>{x.font=`${w||700} ${z}px "${X.body}","Cairo",sans-serif`},rtl=s=>/[\u0600-\u06ff]/.test(s),wr=(s,z,mw)=>{F(z,600);const o=[];let l='';s.split(' ').forEach(w=>{const q=l?l+' '+w:w;if(l&&x.measureText(q).width>mw){o.push(l);l=w}else l=q});o.push(l);return o};
 x.save();const hb=.95,pb=.42,pad=W*.055,w=W-pad*2,sum=k=>it.reduce((s,[y,v])=>s+({btn:1.12,ok:2.5,row:1.02}[y]||(wr(v,k*.4,w-k*.7).length>1?2.15:1.4))+.2,0)+hb+pb+.3;let U=W*.165;for(let i=0;i<14&&sum(U)*U>H;i++)U*=.95;const h=Math.min(H,sum(U)*U),y0=-H/2+(H-h)*.3,r=d==='swiss'?0:U*.5;
 x.shadowColor='rgba(0,0,0,.34)';x.shadowBlur=60*KS;x.shadowOffsetY=26*KS;x.fillStyle=WB;x.fill(R(-W/2,y0,W,h,r));x.shadowColor='transparent';x.beginPath();x.roundRect(-W/2,y0,W,h,r);x.clip();
 const tx=(s,X0,Y,z,col,al,wt,mw)=>{F(z,wt);const q=x.measureText(s).width;if(mw&&q>mw){z*=mw/q;F(z,wt)}x.direction=rtl(s)?'rtl':'ltr';x.textAlign=al;x.textBaseline='middle';x.fillStyle=col;x.fillText(s,X0,Y)};
 tx((P.brand.name||P.biz||'').trim()||'التطبيق',0,y0+U*hb*.52,U*.33,mut,'center',600,w);x.fillStyle=line;x.fillRect(-W/2,y0+U*hb,W,Math.max(1,U*.02));
 let y=y0+U*(hb+.22);const n=Math.max(1,st[1]),g=U*.14,bw=(w-g*(n-1))/n;for(let i=0;i<n;i++){const R1=w/2-i*(bw+g),p=i<st[0]-1?1:i===st[0]-1?eo((t-.25)/.6):0;x.fillStyle=line;x.fill(R(R1-bw,y,bw,U*.09,U*.05));if(p>.03){x.fillStyle=a;x.fill(R(R1-bw*p,y,bw*p,U*.09,U*.05))}}y+=U*(pb-.1);
 const tot=it.reduce((s,[k,v])=>s+(k==='in'?v.length:0),0),bi=it.map(q=>q[0]).lastIndexOf('btn'),ck=bi<0?99:Math.max(1.3,sd-.95),T0=.65,T1=Math.max(T0+.2,Math.min(T0+tot*.06,(bi<0?sd-.8:ck-.55)));let left=t<T0?0:Math.round(tot*cl((t-T0)/(T1-T0))),tg=null;
 it.forEach(([k,v],i)=>{const e=eo((t-.2-i*.1)/.4),dy=(1-e)*U*.3;x.save();x.globalAlpha*=e;const yy=y+dy;
  if(k==='in'){const ls=wr(v,U*.4,w-U*.7),bh=(ls.length>1?2.15:1.4)*U,on=t>=T0&&left<=v.length&&left>=0&&t<ck;x.fillStyle='#fbfcfd';x.fill(R(-w/2,yy,w,bh,d==='swiss'?0:U*.24));x.strokeStyle=on?a:line;x.lineWidth=U*(on?.055:.035);x.stroke(R(-w/2,yy,w,bh,d==='swiss'?0:U*.24));let rm=Math.max(0,Math.min(v.length,left)),Rr=rtl(v),ex=Rr?w/2-U*.32:-w/2+U*.32,cx=ex,cy=yy+bh/2-(ls.length-1)*U*.3;
   ls.forEach((l,j)=>{const q=l.slice(0,Math.max(0,rm));rm-=l.length+1;if(q){const Y=yy+bh/2+(j-(ls.length-1)/2)*U*.6;tx(q,ex,Y,U*.4,ink,Rr?'right':'left',600,w-U*.6);F(U*.4,600);cx=ex+(Rr?-1:1)*(x.measureText(q).width+U*.06);cy=Y}});if(on&&Math.floor(t*2.4)%2===0){x.fillStyle=a;x.fillRect(cx-U*.02,cy-U*.24,U*.045,U*.48)}left-=v.length;y+=bh+U*.2}
  else if(k==='btn'){const bh=U*1.12,hit=i===bi&&t>=ck,sq=i===bi&&t>=ck&&t<ck+.2?.95:1;F(U*.42,700);const Bw=Math.min(w,Math.max(w*.5,x.measureText(v).width+U*1.2));x.save();x.translate(0,yy+bh/2);x.scale(sq,sq);x.fillStyle=hit?gr:ink;x.fill(R(-Bw/2,-bh/2,Bw,bh,d==='swiss'?0:bh/2));tx(v,0,U*.02,U*.42,'#ffffff','center',700,Bw-U*.7);x.restore();if(i===bi)tg=[Bw*.12,yy+bh*.62];y+=bh+U*.2}
  else if(k==='ok'){const q=back((t-.45)/.5);if(q>0){x.save();x.translate(0,yy+U*.85);x.scale(q,q);x.fillStyle=gr;x.fill(El(0,0,U*.72));tick(x,0,0,U*.55,'#ffffff',U*.16);x.restore()}tx(v,0,yy+U*2.05,U*.46,ink,'center',800,w);y+=U*2.7}
  else{const bh=U*1.02;x.fillStyle=mix(a,WB,.88);x.fill(R(-w/2,yy,w,bh,d==='swiss'?0:U*.24));const q=back((t-.5-i*.14)/.35);if(q>0){x.save();x.translate(w/2-U*.52,yy+bh/2);x.scale(q,q);x.fillStyle=a;x.fill(El(0,0,U*.25));tick(x,0,0,U*.2,best(a,'#ffffff',ink),U*.07);x.restore()}tx(v,w/2-U*.98,yy+bh/2,U*.42,ink,'right',700,w-U*1.3);y+=bh+U*.2}
  x.restore()});
 if(tg&&t>ck-.85){const p=io((t-ck+.75)/.65),q=(t-ck)/.4,cs=U*.0105*(t>=ck&&t<ck+.15?.88:1);if(q>0&&q<1){x.globalAlpha*=1;x.save();x.globalAlpha*=1-q;x.strokeStyle=a;x.lineWidth=U*.08;x.stroke(El(tg[0],tg[1],U*(.25+.55*eo(q))));x.restore()}x.save();x.globalAlpha*=cl((t-ck+.85)*5);x.translate(tg[0]+(1-p)*U*1.3,tg[1]+(1-p)*U*1.5);x.scale(cs,cs);const k=D('M0,0 L0,68 L17,53 L29,80 L42,74 L30,48 L53,47 Z');x.strokeStyle='#ffffff';x.lineWidth=10;x.lineJoin='round';x.stroke(k);x.fillStyle='#10131a';x.fill(k);x.restore()}
 x.restore()}
function qm(x,L){const c=CP,s=L.w/100;x.save();x.scale(s,s);x.fillStyle=CD==='studio'?c.m:c.e||c.acc;[-28,26].forEach(X=>{x.fill(new Path2D(`M${X-20},-34 h40 v34 c0,26 -14,38 -34,42 l-4,-13 c11,-3 17,-10 17,-23 h-19 z`))});x.restore()}
function row(x,L,t){const c=CP||pal(dirK()),w=L.w,h=L.h,d=CD,r=d==='swiss'?0:Math.min(h*.3,w*.045);x.save();
 if(d==='swiss'){x.fillStyle=L.k%2?c.d:c.bg2;x.fillRect(-w/2,-h/2,w,h)}
 else{if(d==='paper'){x.shadowColor='rgba(50,20,40,.3)';x.shadowBlur=20*KS;x.shadowOffsetY=9*KS;x.fillStyle='#fffdf8'}else if(d==='studio'){x.shadowColor=ra(c.d,.22);x.shadowBlur=36*KS;x.shadowOffsetY=16*KS;x.fillStyle='rgba(255,255,255,.92)'}else if(d==='glass')x.fillStyle=c.light?'rgba(255,255,255,.75)':'rgba(255,255,255,.15)';else x.fillStyle=ra(c.ink,.08);x.fill(R(-w/2,-h/2,w,h,r));x.shadowColor='transparent';if(d==='noir'||d==='girih'){x.strokeStyle=ra(c.acc,.55);x.lineWidth=2.5;x.stroke(R(-w/2,-h/2,w,h,r))}}
 if(L.bar!==undefined){const bw=w-h*.6,p=eo(((t||9)-(L.delay||0)-.25)/1.1)*L.bar,bh=h*.11,y=h*.28;x.fillStyle=d==='swiss'?'rgba(0,0,0,.2)':ra(d==='studio'||d==='paper'?c.d:c.ink,.16);x.fill(R(-bw/2,y,bw,bh,d==='swiss'?0:bh/2));x.fillStyle=d==='swiss'?(L.k%2?'#ffffff':onC(c.bg2)):d==='paper'?c.acc:d==='studio'?c.k||c.m:c.acc;if(p>.004)x.fill(R(bw/2-bw*p,y,bw*p,bh,d==='swiss'?0:bh/2));x.restore();return}
 if(L.mk===''){x.restore();return}
 const X=w/2-h*.5,q=h*.29,m=d==='swiss'?(L.k%2?'#ffffff':onC(c.bg2)):d==='paper'?c.acc:d==='studio'?c.k||c.m:c.acc,k=d==='swiss'?(L.k%2?c.d:c.bg2):d==='paper'||d==='studio'?'#ffffff':c.on;x.fillStyle=m;if(d==='swiss')x.fillRect(X-q,-q,q*2,q*2);else if(d==='girih'){x.save();x.translate(X,0);x.fillRect(-q*.78,-q*.78,q*1.56,q*1.56);x.rotate(Math.PI/4);x.fillRect(-q*.78,-q*.78,q*1.56,q*1.56);x.restore()}else x.fill(El(X,0,q));if(L.mk==='n'){x.fillStyle=k;x.font=`800 ${q*1.15}px "Alexandria","Cairo",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.direction='ltr';x.fillText(String(L.k+1),X,q*.06)}else tick(x,X,0,q*.8,k,q*.26);x.restore()}
/* ===== 🏷️ الشعار: مكان وحجم، وشيل الخلفية السادة، ولوحة وراه لو مش هيبان ===== */
const LG=()=>Object.assign({pos:'tr',size:1,plate:'auto',cut:true,blend:1,mv:'gather'},(P.pro||{}).logo);
const LPOS={tr:'فوق يمين',tc:'فوق وسط',tl:'فوق شمال',br:'تحت يمين',bc:'تحت وسط',bl:'تحت شمال',end:'في الختام بس'};
/* شعار على خلفية سودا فيها توهّج: الشيل بالدرجة لوحدها بيسيب بقع محروقة. هنا بنمشي ورا التدرّج الناعم لحد حد الشعار نفسه،
   ونحوّل التوهّج القريب لنور شفاف (glow)، ونشيل البعيد، ونفضّي جوه الحروف، وننضّف الحافة السودا */
function cutDark(d,w,h,glow){const N=w*h,V=new Uint8Array(N),S=new Uint8Array(N),F=new Uint8Array(N),st=new Int32Array(N);let sp=0,i;for(i=0;i<N;i++)V[i]=Math.max(d[i*4],d[i*4+1],d[i*4+2]);
 for(let Y=0;Y<h;Y++)for(let X=0;X<w;X++){let a=0,c=0;for(let j=-1;j<2;j++)for(let k=-1;k<2;k++){const y=Y+j,x=X+k;if(y>=0&&y<h&&x>=0&&x<w){a+=V[y*w+x];c++}}S[Y*w+X]=a/c}
 /* حد حاد حوالين النقطة = ده حرف أو رسمة مش توهّج، فما نعدّيش */
 const soft=n=>{const X=n%w,Y=(n-X)/w;let a=255,b=0;for(let j=-2;j<3;j+=2)for(let k=-2;k<3;k+=2){const y=Y+j,x=X+k;if(y<0||y>=h||x<0||x>=w)continue;const v=S[y*w+x];if(v<a)a=v;if(v>b)b=v}return b-a<=34},
 near4=(n,f)=>{const X=n%w;if(X)f(n-1);if(X<w-1)f(n+1);if(n>=w)f(n-w);if(n<N-w)f(n+w)},seed=n=>{if(!F[n]&&S[n]<40){F[n]=1;st[sp++]=n}},
 grow=()=>{while(sp){const n=st[--sp];near4(n,m=>{if(!F[m]&&(S[m]<40||S[m]<190&&Math.abs(S[m]-S[n])<=12&&soft(m))){F[m]=1;st[sp++]=m}})}};
 for(i=0;i<w;i++){seed(i);seed(N-w+i)}for(i=0;i<h;i++){seed(i*w);seed(i*w+w-1)}grow();
 /* لو الشعار لوحة مليانة، السواد اللي جواها رسم مقصود ومش بيتفرّغ */
 const C=new Uint8Array(N);let A0=w,B0=h,A1=0,B1=0,plate=false;const cs=[];for(i=0;i<N;i++)if(!F[i]&&!C[i]&&S[i]>=40){let a=w,b=h,e=0,f=0,k=0,top=0;const at0=[];C[i]=1;st[sp++]=i;while(sp){const n=st[--sp],X=n%w,Y=(n-X)/w;k++;if(V[n]>top)top=V[n];if(top<85)at0.push(n);if(X<a)a=X;if(X>e)e=X;if(Y<b)b=Y;if(Y>f)f=Y;near4(n,m=>{if(!F[m]&&!C[m]&&S[m]>=40){C[m]=1;st[sp++]=m}})}if(top<85)at0.forEach(n=>F[n]=1);else if(k>N*.0002){cs.push([(e-a+1)*(f-b+1),k]);A0=Math.min(A0,a);A1=Math.max(A1,e);B0=Math.min(B0,b);B1=Math.max(B1,f)}}
 if(!cs.length)return false;const all=(A1-A0+1)*(B1-B0+1);plate=cs.some(([a,k])=>a>all*.35&&k/a>.55);if(!plate){for(i=0;i<N;i++)seed(i);grow()}
 /* بُعد كل نقطة توهّج عن جسم الشعار */
 const D=new Uint16Array(N).fill(9999);for(i=0;i<N;i++)if(!F[i]&&V[i]>120)D[i]=0;for(i=0;i<N;i++){const X=i%w;if(X&&D[i-1]+1<D[i])D[i]=D[i-1]+1;if(i>=w&&D[i-w]+1<D[i])D[i]=D[i-w]+1}for(i=N-1;i>=0;i--){const X=i%w;if(X<w-1&&D[i+1]+1<D[i])D[i]=D[i+1]+1;if(i<N-w&&D[i+w]+1<D[i])D[i]=D[i+w]+1}
 const Q=d.slice(),R=Math.max(w,h)*.06;for(i=0;i<N;i++){const q=i*4,X=i%w,Y=(i-X)/w;if(F[i]&&(D[i]>2||V[i]<30)){const v=V[i],k=1-D[i]/R,a=glow&&v>14&&k>0?(v-14)/241*k*k*.8:0;d[q+3]=Math.round(a*255);if(v)for(let j=0;j<3;j++)d[q+j]=Math.min(255,Q[q+j]*255/v);continue}
  const G=!plate&&V[i]<135?6:3;let edge=!!F[i],lm=V[i],lq=q;for(let j=-G;j<=G;j++)for(let k=-G;k<=G;k++){const y=Y+j,x=X+k;if(y<0||y>=h||x<0||x>=w)continue;const n=y*w+x;if(F[n]&&Math.abs(j)<3&&Math.abs(k)<3)edge=true;if(V[n]>lm){lm=V[n];lq=n*4}}
  if(edge&&V[i]<lm*.85||G>3&&lm>=185&&V[i]<lm*.62){const a=Math.max(0,Math.min(1,(V[i]/lm-.12)/.73));d[q+3]=Math.round(a*255);d[q]=Q[lq];d[q+1]=Q[lq+1];d[q+2]=Q[lq+2]}}return true}
/* الصورة بعد شيل الخلفية (لو أركانها كلها لون واحد) + متوسط لونها + قص الفراغ حواليها */
function logoIm(im,cut,mx){const k=(cut?cut==='x'?'_lgx':'_lgc':'_lgn')+(mx||'');if(im[k])return im[k];const s=Math.min(1,(mx||900)/Math.max(im.width,im.height)),w=Math.max(1,Math.round(im.width*s)),h=Math.max(1,Math.round(im.height*s)),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,w,h);const D0=x.getImageData(0,0,w,h),d=D0.data,at=(X,Y)=>(Y*w+X)*4,cs=[at(0,0),at(w-1,0),at(0,h-1),at(w-1,h-1)];let removed=false,wasDark=false;
 const o=cs[0],same=cs.every(q=>d[q+3]>240&&Math.abs(d[q]-d[o])+Math.abs(d[q+1]-d[o+1])+Math.abs(d[q+2]-d[o+2])<36);
 const dark=cs.every(q=>d[q+3]>240&&Math.max(d[q],d[q+1],d[q+2])<70);
 if(cut&&dark&&cutDark(d,w,h,cut!=='x')){removed=wasDark=true;x.putImageData(D0,0,0)}
 else if(cut&&same){const R0=d[o],G0=d[o+1],B0=d[o+2],df=q=>Math.max(Math.abs(d[q]-R0),Math.abs(d[q+1]-G0),Math.abs(d[q+2]-B0)),seen=new Uint8Array(w*h),st=[];for(let X=0;X<w;X++)st.push(X,(h-1)*w+X);for(let Y=0;Y<h;Y++)st.push(Y*w,Y*w+w-1);
  while(st.length){const n=st.pop();if(seen[n])continue;seen[n]=1;const f=df(n*4);if(f>70)continue;d[n*4+3]=f<=26?0:Math.round((f-26)/44*255);removed=true;if(f>26)continue;const X=n%w;if(X)st.push(n-1);if(X<w-1)st.push(n+1);if(n>=w)st.push(n-w);if(n<w*(h-1))st.push(n+w)}x.putImageData(D0,0,0)}
 let a=w,b=h,e=-1,f=-1,r=0,g=0,bl=0,n=0;for(let Y=0;Y<h;Y++)for(let X=0;X<w;X++){const q=at(X,Y);if(d[q+3]>40){if(X<a)a=X;if(X>e)e=X;if(Y<b)b=Y;if(Y>f)f=Y;r+=d[q];g+=d[q+1];bl+=d[q+2];n++}}
 if(e<a){a=b=0;e=w-1;f=h-1;n=1}const O=document.createElement('canvas');O.width=e-a+1;O.height=f-b+1;O.getContext('2d').drawImage(c,-a,-b);const hx=v=>Math.round(v/n).toString(16).padStart(2,'0');O.avg='#'+hx(r)+hx(g)+hx(bl);O.solid=n/(O.width*O.height)>.97&&!removed;O.dark=wasDark;const S0=document.createElement('canvas');S0.width=S0.height=20;const sx=S0.getContext('2d');sx.drawImage(O,0,0,20,20);const sd=sx.getImageData(0,0,20,20).data;O.px=[];for(let i=0;i<1600;i+=4)if(sd[i+3]>120)O.px.push('#'+[0,1,2].map(j=>sd[i+j].toString(16).padStart(2,'0')).join(''));return im[k]=O}
/* يرسم الشعار في مستطيل متوسطه (X,Y) وأقصى مقاسه (mw,mh) */
/* نسبة الشعار اللي بتضيع على خلفية معينة */
const lost=(q,bg)=>{const k='_l'+bg;if(q[k]===undefined)q[k]=q.px.length?q.px.filter(h=>CR(h,bg)<1.75).length/q.px.length:0;return q[k]};
/* ===== دمج الشعار في المشهد: ظل بلون الخلفية، ونور من ألوان الشعار نفسه على اللي وراه، ولمعة بتعدّي عليه. ألوان الشعار نفسها ما بتتغيّرش ===== */
/* نسخة منعّمة من الشعار (col = ظل بلون واحد). بتتحسب مرة وتتحفظ */
function halo(q,col,sz){const key='_h'+(col||'')+sz;if(q[key])return q[key];const P0=.4,w=Math.max(8,Math.round(sz)),h=Math.max(8,Math.round(sz*q.height/q.width)),pw=Math.ceil(w*P0),W=w+pw*2,H=h+pw*2,mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c};let a=mk(),g=a.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(q,pw,pw,w,h);if(col){g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,W,H)}
 for(let r=1;r<=3;r++){const b=mk(),y=b.getContext('2d');let n=0;for(let j=-1;j<2;j++)for(let k=-1;k<2;k++){n++;y.globalAlpha=1/n;y.globalCompositeOperation='source-over';if(n===1)y.drawImage(a,k*r,j*r);else{y.globalCompositeOperation='destination-out';y.fillStyle='#000';y.fillRect(0,0,W,H);y.globalCompositeOperation='lighter';y.drawImage(a,k*r,j*r)}}a=b}
 a.kx=W/w;a.ky=H/h;return q[key]=a}
const SHN=document.createElement('canvas');
function shine(x,q,X,Y,w,h,t){const p=((t-.95)%4.2)/.95;if(!(p>0&&p<1))return;const m=x.getTransform(),sc=Math.min(2,Math.hypot(m.a,m.b)||1),W=Math.max(1,Math.round(w*sc)),H=Math.max(1,Math.round(h*sc));SHN.width=W;SHN.height=H;const y=SHN.getContext('2d'),b=W*.16,cx=-b*2+(W+b*4+H*.4)*(p*p*(3-2*p));const g=y.createLinearGradient(cx-b,0,cx+b,b*.7);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,255,.62)');g.addColorStop(1,'rgba(255,255,255,0)');y.fillStyle=g;y.fillRect(0,0,W,H);y.globalCompositeOperation='destination-in';y.drawImage(q,0,0,W,H);x.drawImage(SHN,X-w/2,Y-h/2,w,h)}
function under(x,q,X,Y,w,h,c,big,k){const dark=LU(c.bg)<.3,dr=(b,s,a,dy)=>{x.save();x.globalAlpha*=a;x.drawImage(b,X-w*b.kx*s/2,Y-h*b.ky*s/2+dy,w*b.kx*s,h*b.ky*s);x.restore()};
 if(dark){x.save();x.globalCompositeOperation='screen';dr(halo(q,'',26),1.12,(big?.5:.3)*k,0);x.restore()}
 dr(halo(q,mix(c.d||'#101010','#000000',.35),64),1,(dark?.5:.26)*(big?1:.8),h*(big?.045:.05))}
/* ===== حركة دخول الشعار: gather = جزيئات نور بألوانه بتتجمّع وتكوّنه، light = بيتكشف بشعاع نور، calm = ظهور بسيط ===== */
const LMV={gather:'تجمّع جزيئات نور',light:'كشف بشعاع ضوء',calm:'ظهور هادي'};
/* نقط الشعار بألوانها + ألمع نقطة ناحية فوق (زي النجمة) عشان اللمعة تطلع منها */
function dots(q){if(q._dt)return q._dt;const n=56,m=Math.max(6,Math.round(n*q.height/q.width)),c=document.createElement('canvas');c.width=n;c.height=m;const y=c.getContext('2d',{willReadFrequently:true});y.imageSmoothingQuality='high';y.drawImage(q,0,0,n,m);const d=y.getImageData(0,0,n,m).data,r=mulberry(4177),L=[];let h=null;for(let j=0;j<m;j++)for(let i=0;i<n;i++){const k=(j*n+i)*4;if(d[k+3]<110)continue;const px=(i+.5)/n-.5,py=(j+.5)/m-.5,lum=(d[k]*.3+d[k+1]*.59+d[k+2]*.11)/255,sc=lum+(1-(py+.5))*.75+Math.abs(px)*.25;if(!h||sc>h.s)h={s:sc,x:px,y:py};L.push({x:px,y:py,c:`rgb(${d[k]},${d[k+1]},${d[k+2]})`,a:r()*TAU,d:.55+r()*.75,o:r(),z:.6+r()*.8})}
 return q._dt={L,h:h||{x:0,y:-.4},r:Array.from({length:12},()=>[r(),r(),r(),r()])}}
/* نجمة لمعان بأربع أطراف */
function glint(x,X,Y,s,a,col){if(a<=.01||s<=.5)return;x.save();x.translate(X,Y);x.globalAlpha*=cl(a);const g=x.createRadialGradient(0,0,0,0,0,s*.55);g.addColorStop(0,col||'rgba(255,240,205,.85)');g.addColorStop(1,'rgba(255,220,160,0)');x.fillStyle=g;x.fillRect(-s*.55,-s*.55,s*1.1,s*1.1);x.fillStyle='#ffffff';x.beginPath();const n=s*.045;for(let i=0;i<8;i++){const an=i*Math.PI/4,rr=i%2?n:i%4?s*.62:s;x[i?'lineTo':'moveTo'](Math.cos(an)*rr,Math.sin(an)*rr)}x.closePath();x.fill();x.restore()}
const LOF=document.createElement('canvas');
/* جسم الشعار وقت الدخول: كشف بحافة منوّرة، أو ومضة بيضا بتهدى */
function bodyIn(x,q,X,Y,w,h,t,mv){const m=x.getTransform(),sc=Math.min(2,Math.hypot(m.a,m.b)||1),W=Math.max(1,Math.round(w*sc)),H=Math.max(1,Math.round(h*sc)),t0=mv==='gather'?.62:.12,p=cl((t-t0)/(mv==='gather'?.6:.95));if(p<=0)return;if(p>=1&&t>t0+1.5){x.drawImage(q,X-w/2,Y-h/2,w,h);return}
 LOF.width=W;LOF.height=H;const y=LOF.getContext('2d'),S=W*.3,e=io(p)*(W+S*2+H*.35)-S;y.imageSmoothingQuality='high';y.drawImage(q,0,0,W,H);
 const fl=mv==='gather'?cl(1-(t-t0-.12)/.75)*.85:0;if(fl>0){y.globalCompositeOperation='source-atop';y.fillStyle=`rgba(255,255,255,${fl})`;y.fillRect(0,0,W,H)}
 if(p<1){const L=(a,b,st)=>{const g=y.createLinearGradient(a,0,b,(b-a)*.35);st.forEach(([k,v])=>g.addColorStop(k,v));return g};y.globalCompositeOperation='source-atop';y.fillStyle=L(e-S,e,[[0,'rgba(255,255,255,0)'],[.6,'rgba(255,255,255,.9)'],[1,'#fff']]);y.fillRect(0,0,W,H);y.globalCompositeOperation='destination-in';y.fillStyle=L(e-S*.35,e,[[0,'#000'],[1,'rgba(0,0,0,0)']]);y.fillRect(0,0,W,H)}
 x.drawImage(LOF,X-w/2,Y-h/2,w,h)}
/* اللي حوالين الشعار: جزيئات، نبضة نور، لمعة النجمة، وشرر خفيف طاير */
function aura(x,q,X,Y,w,h,t,mv,dark){const D=dots(q),hx=X+D.h.x*w,hy=Y+D.h.y*h,t1=mv==='gather'?1.18:1.02;x.save();
 if(mv==='gather'&&t<1.5){const out=1-cl((t-.86)/.4);if(dark)x.globalCompositeOperation='lighter';const G=x.globalAlpha;for(const o of D.L){const p=cl((t-.02-o.o*.3)/.85);if(p<=0)continue;const e=1-Math.pow(1-p,3),k=1-e,an=o.a+k*2.1,rr=o.d*w*.62*k,PX=X+o.x*w+Math.cos(an)*rr,PY=Y+o.y*h+Math.sin(an)*rr*.9,s=w/56*.5*o.z*(1+k*1.1);x.globalAlpha=G*cl(p*4)*out*.92;x.fillStyle=o.c;x.beginPath();x.arc(PX,PY,s,0,TAU);x.fill();if(k>.04){x.globalAlpha*=.35;x.strokeStyle=o.c;x.lineWidth=s*.9;x.beginPath();x.moveTo(PX,PY);x.lineTo(PX+Math.cos(an+.5)*w*.075*k,PY+Math.sin(an+.5)*w*.075*k);x.stroke()}}x.globalAlpha=G;x.globalCompositeOperation='source-over'}
 const b=(t-t1)/.95;if(b>0&&b<1){x.save();x.globalAlpha*=(1-b)*(dark?.5:.35);x.strokeStyle='#fff';x.lineWidth=w*.012*(1-b)+.5;x.beginPath();x.arc(hx,hy,w*(.05+.42*eo(b)),0,TAU);x.stroke();x.restore()}
 const f=t-t1+.12;if(f>0){const a=f<.9?Math.sin(Math.PI*Math.pow(cl(f/.9),.6)):0;glint(x,hx,hy,w*.24*a,a);const u=(f-1.6)%2.4;if(f>1.6&&u<.7){const v=Math.sin(Math.PI*u/.7);glint(x,hx,hy,w*.13*v,v*.9)}}
 if(t>t1){const g=cl((t-t1)/.6);D.r.forEach(([a,b0,c0,d0],i)=>{const u=((t*(.16+.12*c0)+d0)%1),v=Math.sin(Math.PI*u);glint(x,X+(a-.5)*w*1.25+Math.sin(t*1.3+i)*w*.012,Y+(b0-.35)*h*1.05-u*h*.32,w*(.018+.026*c0)*v,g*v*(dark?.8:.55))})}x.restore()}
/* نقطة نور بتجري على إطار لوح الزجاج */
function edgeRun(x,cd,t,W,H){const p=((t-.55)%4.6)/1.7;if(!(p>0&&p<1))return;const[X,Y,w,h]=cd,r=Math.min(W,H)*.06,per=2*(w+h)-8*r+TAU*r,q=R(X-w/2,Y-h/2,w,h,r),pos=io(p)*per*.98,a=Math.sin(Math.PI*p);x.save();x.lineCap='round';x.globalCompositeOperation='lighter';[[.2,2.5,.16],[.165,2.8,.16],[.13,3.2,.18],[.1,3.6,.2],[.07,4,.24],[.045,4.6,.3],[.022,5.4,.55]].forEach(([l,lw,al])=>{const L=per*l;x.globalAlpha=al*a;x.strokeStyle='#fff';x.lineWidth=lw;x.setLineDash([L,per*2]);x.lineDashOffset=-(pos-L);if(pos>L)x.stroke(q)});x.restore()}
/* لمعة بتعدّي على زرار الختام */
function btnShine(x,L,w,h,t){const p=((t-(L.delay||0)-1.1)%3.2)/.8;if(!(p>0&&p<1))return;x.save();x.clip(R(-w/2,-h/2,w,h,Math.min(L.btn.r,h/2)));const c=w/2+h-(w+h*2)*io(p),g=x.createLinearGradient(c-h*.5,-h*.2,c+h*.5,h*.2);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(-w/2,-h/2,w,h);x.restore()}
/* الحركة الفعلية للشعار ده (اللوحة والكارت بيدخلوا بالظهور العادي) */
const mvOf=(o,q,need)=>CD==='swiss'||!o.blend||!LMV[o.mv]||q.solid||need?'calm':o.mv;
function putLogo(x,X,Y,mw,mh,c,big,rx,t,own){const im=IMGS[P.brand.logoId];if(!im)return null;const o=LG(),q=logoIm(im,o.cut),need=o.plate==='white'||o.plate==='auto'&&!q.solid&&lost(q,c.bg)>.3,pd=need?.13:0,k=Math.min(mw/(q.width*(1+pd)+q.height*pd),mh/(q.height*(1+pd*2))),w=q.width*k,h=q.height*k,p=h*pd+(need?w*pd*.35:0);if(rx!==undefined)X=rx-w/2-p;const r=CD==='swiss'?0:Math.min(w,h)*.16;x.save();x.imageSmoothingQuality='high';
 if(need){x.save();x.shadowColor='rgba(0,0,0,.22)';x.shadowBlur=(big?34:14)*KS;x.shadowOffsetY=(big?12:4)*KS;x.fillStyle=o.plate==='white'||lost(q,'#ffffff')<=lost(q,'#101010')?'#ffffff':[c.d&&mix(c.d,'#000000',.12),c.d&&mix(c.d,'#000000',.45)].find(v=>o.blend&&v&&LU(v)<.12&&lost(q,v)<=.12)||'#101010';x.fill(R(X-w/2-p,Y-h/2-h*pd,w+p*2,h*(1+pd*2),r));x.restore()}
 const bl=CD==='swiss'?0:+o.blend||0;
 if(q.solid){if(bl){x.save();x.shadowColor=ra(c.d||'#101010',.45);x.shadowBlur=(big?46:16)*KS;x.shadowOffsetY=(big?18:5)*KS;x.fillStyle=q.avg;x.fill(R(X-w/2,Y-h/2,w,h,r));x.restore()}x.save();x.clip(R(X-w/2,Y-h/2,w,h,r));x.drawImage(q,X-w/2,Y-h/2,w,h);x.restore();if(bl&&CD==='glass'){x.strokeStyle='rgba(255,255,255,.4)';x.lineWidth=big?2.5:1.2;x.stroke(R(X-w/2,Y-h/2,w,h,r))}}
 else{const mv=big&&own&&t!==undefined?mvOf(o,q,need):'calm',go=mv!=='calm',dk1=LU(c.bg)<.3;if(go&&t>1.4)Y+=Math.sin((t-1.4)*1.5)*h*.014;
  if(bl&&!need){x.save();if(go)x.globalAlpha*=eo((t-(mv==='gather'?.7:.75))/.8);under(x,q,X,Y,w,h,c,big,bl);x.restore()}
  if(go)bodyIn(x,q,X,Y,w,h,t,mv);else x.drawImage(q,X-w/2,Y-h/2,w,h);if(bl&&big&&t!==undefined)shine(x,q,X,Y,w,h,go?t-1.1:t);if(go)aura(x,q,X,Y,w,h,t,mv,dk1)}
 x.restore();return[w+p*2,h*(1+pd*2)]}
function brandMark(x,W,H,c,z){const o=LG(),u=z.u,im=P.brand.logoId&&IMGS[P.brand.logoId],nm=(P.brand.name||P.biz||'').trim(),e=o.pos;if(e==='end'||P.frame==='story'&&e[0]==='t')return;const top=e[0]==='t',sd=e[1],Y=top?H*(z.wide?.058:.072):H*(z.wide?.93:.905);
 if(im){const mw=Math.min(370*u*o.size,W*.5),mh=Math.min(128*u*o.size,H*(z.wide?.1:CD==='swiss'?.075:.092)),q=logoIm(im,o.cut),k=Math.min(mw/q.width,mh/q.height),w=q.width*k;putLogo(x,sd==='c'?W/2:sd==='r'?W*.93-w/2:W*.07+w/2,Y,mw,mh,top?c:Object.assign({},c,{bg:CD==='paper'?c.h[2]:CD==='studio'||CD==='girih'?c.bg2:c.bg}))}
 else if(nm){x.font=`700 ${46*u*Math.min(1.5,o.size)}px "${DIR[CD].body}","Cairo",sans-serif`;x.direction='rtl';x.textAlign=sd==='c'?'center':sd==='r'?'right':'left';x.textBaseline='middle';x.fillStyle=c.ink;x.fillText(nm,sd==='c'?W/2:sd==='r'?W*.93:W*.07,Y)}}
function logo(x,L,t){const c=CP||pal(dirK()),s=L.w;const[W]=dims();if(putLogo(x,0,0,s*1.7,s,c,1,CD==='swiss'&&L.x>W*.6&&W<=dims()[1]*1.2?W*.93-L.x:undefined,t,L.anim==='pbig'))return;
 /* من غير شعار: رسمة مجال النشاط */const a=artFor(P.biz||'',P.idea||'');drawArt(x,{art:a,imgId:prods()[0]||'',w:s*1.05,h:s*1.05,dk:CD,pc:c,delay:L.delay,bare:1},t)}

const _dt=drawText;drawText=function(x,L,a,t){if(!L.pro)return _dt(x,L,a,t);const m=measure(L);setFont(x,L);x.textBaseline='middle';const isN=/^[\d٠-٩.,:%٪+\-–\s]+$/.test(L.text);
 if(L.btn&&L.pill){const w=Math.max(L.btn.w,m.w+80),h=Math.max(L.btn.h,m.h+36),b=1+.018*Math.sin(t*3.4);x.save();x.scale(b,b);x.fillStyle=L.pill.c;if(CD!=='swiss'){x.shadowColor='rgba(0,0,0,.28)';x.shadowBlur=34*KS;x.shadowOffsetY=14*KS}x.fill(R(-w/2,-h/2,w,h,Math.min(L.btn.r,h/2)));x.shadowColor='transparent';if(CD!=='swiss'&&LG().blend)btnShine(x,L,w,h,t);x.restore()}
 const lt0=t-(L.delay||0),em=new Set(L.em||[]),pm=L.anim==='pmask',sp=x.measureText(' ').width;
 m.lines.forEach((ln,i)=>{const p=pm?cl((lt0-i*.1)/(L.dur||.55)):1;if(p<=0)return;const e=eo(p),y=(i-(m.lines.length-1)/2)*m.lh,lw=m.widths[i],xr=L.align==='right'?0:L.align==='left'?lw:lw/2;x.save();if(p<1){x.beginPath();x.rect(xr-lw-60,y-m.lh*.66,lw+120,m.lh*1.32);x.clip()}const yy=y+(1-e)*m.lh*1.25;
  if(isN){x.direction='ltr';x.textAlign='center';x.fillStyle=L.color;x.fillText(ln,xr-lw/2,yy);x.restore();return}
  x.textAlign='right';let X=xr;const ws=ln.split(' ');
  if(!ws.some(w=>em.has(w))){x.fillStyle=L.color;x.fillText(ln,xr,yy)}
  else ws.forEach(w=>{const ww=x.measureText(w).width,h=em.has(w);if(h&&L.emS==='box'){const b=eo((lt0-.35-i*.1)/.4),pd=L.size*.12;if(b>0){x.fillStyle=L.emC;x.fillRect(X+pd-(ww+pd*2)*b,yy-L.size*.56,(ww+pd*2)*b,L.size*1.16)}x.fillStyle=b>.5?L.emO:L.color}else x.fillStyle=h?L.emC:L.color;x.fillText(w,X,yy);X-=ww+sp});x.restore()})};

const _ft=fitText;fitText=function(ls,W,H){if(ls&&ls.some(l=>l&&l.pro))return;return _ft(ls,W,H)};
const _ex=extract;extract=function(sc){const c=_ex(sc);if(sc.layout==='pro_ui')c.items=((sc.content||{}).items||[]).slice();if(sc.layout==='pro_menu'||sc.layout==='pro_bars'){const N={},V={};(sc.layers||[]).forEach(L=>{let m=/^nm(\d+)$/.exec(L.role||'');if(m)N[m[1]]=L.text;m=/^vl(\d+)$/.exec(L.role||'');if(m)V[m[1]]=L.text});const k=Object.keys(N);if(k.length)c.items=k.map(i=>N[i]+(V[i]?' : '+V[i]:''))}return c};
const _rl=relayout;relayout=function(sc,keep){if(!isPro(sc)){CSC=null;return _rl(sc,keep)}const c=keep?sc.content:extract(sc);sc.content=c;const[W,H]=dims();CSC=sc;try{sc.layers=LAYOUTS[sc.layout](Object.assign({title:'',sub:'',items:[]},c),null,'','',W,H)}finally{CSC=null}sc._fv=FV};
/* ♻️ أي مشهد أو قالب قديم ← مشهد احترافي بنفس الكلام */
const CONV={bignum:'num',burst:'num',ticket:'num',countdown:'num',clock:'num',loyalty:'num',cards:'list',checks:'list',grid:'list',callouts:'list',team:'list',crossout:'list',equation:'list',steps:'steps',route:'steps',versus:'vs',split2:'vs',myth:'vs',quote:'quote',review:'quote',chat:'chat',menu:'menu',chart:'bars',rings3:'list',cta:'end',lockup:'end',logoEnd:'end',photobg:'shot',videobg:'shot',product:'hero',split:'say',frame:'say',stackwords:'say',echo:'say',marquee:'say'};
function toPro(sc,i,n){const c=Object.assign({},extract(sc)),cx=s=>String(s||'').trim();let k=CONV[sc.layout]||(i===0?'hook':'hero');c.items=(c.items||[]).filter(Boolean);
 if(k==='end'&&i<n-1)k=i===0?'hook':'hero';if(i===0&&['hero','say'].includes(k))k='hook';if(k==='num'&&!cx(c.num)||['list','steps','menu','bars','chat'].includes(k)&&c.items.length<2||k==='vs'&&!(cx(c.before)&&cx(c.after))||k==='shot'&&!(IMGS[c.img]||VIDS[c.vid]))k=i?'hero':'hook';
 if(k==='quote'&&sc.layout==='quote'&&!cx(c.sub))k='say';c.art=ART[c.art]&&ADM_ART.ok(c.art)?c.art:artFor([c.title,c.sub].join(' '),(P.biz||'')+' '+(P.idea||''));if(k==='end'){c.cta=cx(c.cta)||ctaOf(P.idea||'')}return makeScene(c,'pro_'+k,{dur:Math.max(2.2,sc.dur||3),trans:DIR[dirK()].tr,pat:'none'})}
function convertAll(L){P.pro=P.pro||{d:'studio',p:0};if(!UNI[P.mode])P.mode='pro';const S0=L.filter(s=>!s.endCard),o=S0.map((s,i)=>isPro(s)?s:toPro(s,i,S0.length));if(o.length&&o[o.length-1].layout!=='pro_end')o.push(makeScene({title:(P.brand.name||P.biz||'[اسم نشاطك]').trim(),sub:P.brand.phone||'',cta:ctaOf(P.idea||'')},'pro_end',{dur:3.2}));P.scenes=o;P.endLogo=false;relayAll(true);return o}
/* الفيديو وهو بيتحرك لمكان جديد بيبقى فاضي لحظة: نرسم آخر كادر سليم بدل الرمادي */
const _dv=drawVideoLayer;drawVideoLayer=function(x,L,t){const vd=VIDS[L.vidId],e=vd&&vd.el;if(!e)return _dv(x,L,t);if(e.readyState>=2&&!e.seeking&&e.videoWidth){_dv(x,L,t);const n=performance.now();if(!vd._f||n-(vd._ft||0)>350){const k=Math.min(1,720/Math.max(e.videoWidth,e.videoHeight));vd._f=vd._f||document.createElement('canvas');vd._f.width=e.videoWidth*k;vd._f.height=e.videoHeight*k;vd._f.getContext('2d').drawImage(e,0,0,vd._f.width,vd._f.height);vd._ft=n}return}if(!vd._f)return _dv(x,L,t);const f=vd._f,k=Math.max(L.w/f.width,L.h/f.height);x.save();x.beginPath();x.rect(-L.w/2,-L.h/2,L.w,L.h);x.clip();x.drawImage(f,-f.width*k/2,-f.height*k/2,f.width*k,f.height*k);x.restore()};
const _lv=loadVideoFile;loadVideoFile=async function(f){const id=await _lv(f),e=VIDS[id].el;await new Promise(r=>{const z=setTimeout(r,1500);e.onseeked=()=>{clearTimeout(z);r()};try{e.currentTime=Math.min(.1,(e.duration||1)/2)}catch(x){r()}});e.onseeked=()=>{if(!playing)refresh()};try{const c=document.createElement('canvas'),k=Math.min(1,720/Math.max(e.videoWidth,e.videoHeight));c.width=e.videoWidth*k;c.height=e.videoHeight*k;c.getContext('2d').drawImage(e,0,0,c.width,c.height);VIDS[id]._f=c}catch(x){}return id};
const _ds=drawScene;drawScene=function(x,sc,t,si){if(!isPro(sc))return _ds(x,sc,t,si);
 const[W,H]=dims(),d=CDX||dirK();sc._alt=altOf(sc);const c=pal(d,sc),i=typeof si==='number'?si:(sc.pi||0),z=zones(d,sc.layout,W,H,i+(sc.flip?1:0),sc.content);CP=c;CD=d;const m=x.getTransform();KS=Math.hypot(m.a,m.b);
 const pp=cl(t/Math.max(.5,sc.dur)),zm=d==='swiss'?1:1+.035*pp;x.save();x.translate(W/2,H/2);x.scale(zm,zm);x.translate(-W/2,-H/2);{const md=sc.layout==='pro_shot'&&sc.layers.find(l=>l.pro&&(l.type==='video'||l.type==='image'));if(md&&!md.hidden){const cz=z.card;x.fillStyle='#000';x.fillRect(0,0,W,H);if(d==='glass'){drawLayer(x,md,t);glassCard(x,cz,c,t,W,H)}}else BG[d](x,W,H,c,t,z,LISTY[sc.layout]?'pro_list':sc.layout,i)}x.restore();
 CUR_LAYERS=sc.layers;for(const L of sc.layers){if(d==='glass'&&sc.layout==='pro_shot'&&L.pro&&(L.type==='video'||L.type==='image'))continue;if(L.type==='art'){L.dk=d;L.pc=c;if(L.art==='__ui'){const S1=(P.scenes||[]).filter(s=>s.layout==='pro_ui'),j=S1.indexOf(sc);L.sd=sc.dur;L.st=j<0?[1,3]:[j+1,S1.length]}}drawLayer(x,L,t);if(L.type==='art'){delete L.pc;delete L.dk}}
 if(d==='noir'){const g=x.createRadialGradient(W/2,H/2,Math.min(W,H)*.4,W/2,H/2,Math.hypot(W,H)*.6);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.5)');x.fillStyle=g;x.fillRect(0,0,W,H)}
 if(sc.layout!=='pro_end'){x.save();if(sc.layout==='pro_shot'&&sc.layers.some(l=>l.pro&&!l.hidden&&(l.type==='video'||l.type==='image'))){const g=x.createLinearGradient(0,0,0,H*.2);g.addColorStop(0,'rgba(0,0,0,.5)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,W,H*.2);brandMark(x,W,H,Object.assign({},c,{ink:'#ffffff',bg:'#3a3a3a',bg2:'#3a3a3a',h:['#3a3a3a','#3a3a3a','#3a3a3a','#3a3a3a']}),z)}else brandMark(x,W,H,c,z);x.restore()}
 drawCarouselBadge(x,W,H,{},i)};

/* الانتقالات */
const _cp=comp;comp=function(x,A,B,p,type,w,h,seed){if(!/^p-/.test(type))return _cp(x,A,B,p,type,w,h,seed);const e=io(p),c=pal(dirK()),im=(k,X,Y)=>x.drawImage(k,X,Y,w,h);x.save();x.fillStyle=c.bg;x.fillRect(0,0,w,h);
 if(type==='p-rise'){im(A,0,-e*h);im(B,0,(1-e)*h)}
 else if(type==='p-block'){im(A,0,0);const X=w*(1-e*1.62),b=w*.31;x.save();x.beginPath();x.rect(X+b*2-1,0,w*2,h);x.clip();im(B,0,0);x.restore();x.fillStyle=c.d;x.fillRect(X,0,b+1,h);x.fillStyle=c.d===c.ink?'#ffffff':c.acc;x.fillRect(X+b,0,b,h)}
 else if(type==='p-dip'){im(p<.5?A:B,0,0);x.fillStyle=`rgba(0,0,0,${1-Math.abs(p*2-1)})`;x.fillRect(0,0,w,h);const g=x.createLinearGradient(w*(1.4-p*1.9),0,w*(1.9-p*1.9),h*.2);g.addColorStop(0,ra(c.acc,0));g.addColorStop(.5,ra(c.acc,.35*Math.sin(Math.PI*p)));g.addColorStop(1,ra(c.acc,0));x.fillStyle=g;x.fillRect(0,0,w,h)}
 else if(type==='p-sheet'){im(A,0,0);x.fillStyle=`rgba(40,15,30,${.3*e})`;x.fillRect(0,0,w,h);x.translate(0,(1-e)*h*1.06);x.rotate((1-e)*.05);x.shadowColor='rgba(40,15,30,.5)';x.shadowBlur=w*.05;x.shadowOffsetY=-w*.01;im(B,0,0)}
 else if(type==='p-focus'){const f='filter'in x,z=(k,s,a,b)=>{x.save();x.globalAlpha=a;if(f&&b>.4)x.filter=`blur(${b}px)`;x.translate(w/2,h/2);x.scale(s,s);x.drawImage(k,-w/2,-h/2,w,h);x.restore()};z(A,1+.12*e,1,e*w*.02);z(B,1.12-.12*e,e,(1-e)*w*.02)}
 else{im(A,0,0);const s=e*Math.hypot(w,h)*1.12;x.save();x.translate(w/2,h*.42);x.rotate((1-e)*.9);const q=new Path2D();q.rect(-s/2,-s/2,s,s);const m=new Path2D();m.addPath(q);m.addPath(q,new DOMMatrix().rotate(45));x.fillStyle=c.acc;x.save();x.scale(1.07,1.07);x.fill(m,'nonzero');x.restore();x.clip(m,'nonzero');x.rotate(-(1-e)*.9);x.translate(-w/2,-h*.42);im(B,0,0);x.restore()}
 x.restore()};

/* ===== الخطة: من السكريبت لمشاهد بقصة واحدة ===== */
const UNI={pro:1,carousel:1,chat:1,menu:1,chart:1,howto:1};
const wc=s=>String(s).split(/\s+/).filter(Boolean).length,NUM=/\d+(?:[.,]\d+)?\s*[%٪]|[٠-٩]+\s*[%٪]/;
function proBeats(idea){const out=[];String(idea).split(/\n+/).forEach(l=>(/^\s*[«"“]/.test(l)?[l]:l.split(/(?<=[^\s.]{2}[.…]|[!؟?])\s+/)).forEach(s=>{s=s.trim().replace(/[.،,]+$/,'').trim();if(s.length>1)out.push(s)}));return out.slice(0,14)}
function toScene(s,i,biz){const c={title:s,sub:'',art:artFor(s,'',i)},n=s.match(NUM);
 {const v=s.match(/^(?:قبل|من غير|بدل)\s*[:：]\s*(.+?)\s*(?:[|\/،]|→|←|-)\s*(?:بعد|مع|بقى)\s*[:：]\s*(.+)$/);if(v)return['pro_vs',Object.assign(c,{title:'',before:v[1],after:v[2]})];const q=s.match(/^[«"“](.+?)[»"”]\s*(?:[-–—:]\s*(.+))?$/);if(q&&wc(q[1])>2)return['pro_quote',Object.assign(c,{title:q[1],sub:q[2]||'[اسم العميل بعد إذنه]'})]}
 if(n){const a=s.slice(0,n.index).trim(),b=s.slice(n.index+n[0].length).trim();if(wc(a)<=6&&wc(b)<=9)return['pro_num',Object.assign(c,{num:n[0].replace(/\s/g,''),title:a,sub:b,art:'tag'})]}
 if(i===0)return['pro_hook',c];
 const it=s.split(/[،,؛]\s*/).map(q=>q.trim()).filter(Boolean);
 if(it.length>=3){const cln=q=>q.replace(/^و(?=\S{2,})/,'');return['pro_list',Object.assign(c,wc(it[0])>=3?{title:it[0],items:it.slice(1).map(cln)}:{title:'',items:it.map(cln)})]}
 if(it.length===2&&wc(it[0])>=2)return['pro_hero',Object.assign(c,{title:it[0],sub:it[1]})];
 const col=s.match(/^([^:：]{3,40})[:：]\s*(.{3,})$/);if(col)return['pro_hero',Object.assign(c,{title:col[1],sub:col[2]})];
 return[i%2?'pro_hero':'pro_say',c]}
const CTA=/^(اطلب|احجز|كلمنا|كلّمنا|ابعت|اتصل|تواصل|سجل|سجّل|زورنا|راسلنا)/;
function ctaOf(t){return/احجز|حجز|عيادة|كشف|جلسة/.test(t)?'احجز دلوقتي':/واتس|رسالة|ابعت/.test(t)?'ابعت لنا على واتساب':/اطلب|توصيل|يوصل|خصم|عرض/.test(t)?'اطلب دلوقتي':'كلّمنا دلوقتي'}
/* 1- / 2- / 3- ورا بعض = مشهد خطوات */
function group(b){const o=[];b.forEach(s=>{const m=s.match(/^(?:[1-9١-٩]\s*[-.):،]|خطوة\s*\S+\s*[:：])\s*(.+)$/),l=o[o.length-1];if(m){if(l&&l.st)l.st.push(m[1]);else o.push({st:[m[1]]})}else o.push({s})});return o}
const lines=s=>String(s).split(/\n+/).map(q=>q.trim()).filter(Boolean);
function proPlan(idea,biz,target){PLAN_NOTE='';const md=P.mode,X=DIR[dirK()],L0=lines(idea);let b=proBeats(idea);if(!b.length)b=[biz||'اكتب فكرة إعلانك هنا'];let cta='';if(b.length>1&&CTA.test(b[b.length-1])&&wc(b[b.length-1])<=5)cta=b.pop();
 let sc=[];const dur=(s,x)=>cl(wc(s)/2.7+1.15+(x||0),2.2,7);
 if(md==='chat'){const it=L0.length>1?L0:['لو سمحت، المنتج متوفر؟','[اكتب ردك الحقيقي]'];for(let i=0;i<it.length;i+=4){const g=it.slice(i,i+4);sc.push({k:'pro_chat',c:{title:i?'':'محادثة '+(biz?'مع '+biz:'العميل'),items:g,art:'phone'},dur:cl(1.6+g.length*.62+wc(g.join(' '))/4.5,4,9)})}cta=''}
 else if(md==='howto'){cta='';const B=String(idea).split(/\n\s*\n+/).map(lines).filter(q=>q.length),mx=dims()[1]/dims()[0]<1.5?4:5;if(B.length>1&&B[B.length-1].length===1&&CTA.test(B[B.length-1][0]))cta=B.pop()[0];
  B.forEach((q,i)=>{const t=q[0].replace(/^(?:[1-9١-٩]\s*[-.):،]|خطوة\s*\S+\s*[:：])\s*/,''),it=q.slice(1);if(!it.length){sc.push({k:i?'pro_say':'pro_hook',c:{title:t,sub:'',art:ART.phone?'phone':artFor(t,biz)},dur:dur(t)});return}for(let j=0;j<it.length;j+=mx){const g=it.slice(j,j+mx),ch=g.reduce((s,v)=>s+(UIT(v)[0]==='in'?UIT(v)[1].length:0),0);sc.push({k:'pro_ui',c:{title:t,items:g,art:artFor(t,(biz||'')+' '+idea)},dur:cl(2.3+g.length*.35+ch*.06+(g.some(v=>UIT(v)[0]==='btn')?.7:0),3,7)})}});
  if(!sc.some(q=>q.k==='pro_ui'))PLAN_NOTE='اكتب تحت كل خطوة اللي بيظهر على الشاشة: «اكتب: …» أو «زرار: …». وبين كل خطوة والتانية سطر فاضي.'}
 else if(md==='menu'||md==='chart'){const row=L0.filter(s=>/[:：=]/.test(s)),oth=L0.filter(s=>!/[:：=]/.test(s)),it=row.length>1?row:md==='menu'?['[الصنف الأول] : [السعر]','[الصنف الثاني] : [السعر]']:['[البند الأول] : 80%','[البند الثاني] : 60%','[البند الثالث] : 40%'],n=md==='menu'?6:5;if(row.length<2)PLAN_NOTE='اكتب كل سطر كده: الاسم : '+(md==='menu'?'السعر':'النسبة');if(oth[0]&&row.length>1)sc.push({k:'pro_hook',c:{title:oth[0],sub:'',art:artFor(oth[0],biz)},dur:dur(oth[0])});for(let i=0;i<it.length;i+=n)sc.push({k:md==='menu'?'pro_menu':'pro_bars',c:{title:md==='menu'?(biz||'القائمة'):(oth[1]||biz||'بالأرقام'),items:it.slice(i,i+n),art:artFor(it.join(' '),biz)},dur:cl(2+it.slice(i,i+n).length*.75,3.5,7)});cta=md==='menu'&&!cta?'اطلب دلوقتي':cta}
 else{const G=prods(),ph=G.filter(k=>!cutout(IMGS[k])),V=P.videos.filter(k=>VIDS[k]);let im=0,vi=0;
  sc=group(b).map((o,i,all)=>{if(o.st){return{k:'pro_steps',c:{title:'',items:o.st,art:artFor(o.st.join(' '),(biz||'')+' '+idea)},dur:cl(1.8+o.st.length*.4+wc(o.st.join(' '))/3,3.5,7)}}
   const s=o.s;let[k,c]=toScene(s,i,biz||'');const txt=['pro_hook','pro_hero','pro_say'].includes(k);
   if(vi<V.length&&txt&&(i>0||all.length===1)){k='pro_shot';c.vid=V[vi++]}
   else if(G.length&&!['pro_vs','pro_quote'].includes(k)&&(i>0||all.length===1)){const q=G[im++%G.length];c.img=q;if(txt&&ph.includes(q)&&Math.min(IMGS[q].width,IMGS[q].height)>=600)k='pro_shot'}
   return{k,c,dur:dur(s,k==='pro_list'?.6:0)}});
  /* عنوان الخطوات من الجملة اللي قبلها لو منتهية بنقطتين أو سؤال */
  sc.forEach((x,i)=>{if((x.k==='pro_steps'||x.k==='pro_vs')&&!x.c.title&&i&&/[:：؟?]$/.test(sc[i-1].c.title||'')&&i>1){x.c.title=sc[i-1].c.title.replace(/[:：]$/,'');sc[i-1].del=1}});sc=sc.filter(x=>!x.del)}
 const end={k:'pro_end',c:{title:(P.brand.name||biz||'[اسم نشاطك]').trim(),sub:[P.brand.phone,P.brand.handle].filter(Boolean).join('  ·  '),cta:cta||(md==='carousel'?'احفظ البوست وشاركه':ctaOf(idea))},dur:3.2};
 if(target>0){const room=target-end.dur,sum=sc.reduce((a,x)=>a+x.dur,0),k=room/sum;if(k>=.8&&k<=1.6)sc.forEach(x=>x.dur*=k);else PLAN_NOTE=k<.8?'الكلام أطول من '+target+' ثانية، فسبته كامل من غير قص.':'الكلام أقصر من '+target+' ثانية. زوّد جملة أو اختر «تلقائي».'}
 return sc.concat(end).map((x,i)=>{const s=makeScene(x.c,x.k,{dur:Math.round(x.dur*10)/10,vi:0,pat:'none',trans:X.tr,fx:'none',cam:'none'});s.pi=i;s.alt=i%2===1;return s})}
function relayAll(keep){P.scenes.forEach((s,i)=>{if(isPro(s)){s.pi=i;s.trans=DIR[dirK()].tr;relayout(s,!!keep)}})}
const _lp=localPlan;localPlan=function(a,b,c){if(!UNI[P.mode])return _lp(a,b,c);P.pro=P.pro||{d:'studio',p:0};const s=proPlan(a,b,c);P.scenes=s;relayAll(true);return s};
const _ns=normScenes;normScenes=function(a,tg){if(!UNI[P.mode])return _ns(a,tg);P.pro=P.pro||{d:'studio',p:0};const S=(x,n)=>typeof x==='string'?x.trim().slice(0,n):'',X=DIR[dirK()];const out=(Array.isArray(a)?a:[]).filter(o=>o&&typeof o==='object').slice(0,12).map((o,i,all)=>{
  const c={title:S(o.title,90),sub:S(o.sub,110),cta:S(o.cta,40),num:S(o.num,10),before:S(o.before,60),after:S(o.after,60),items:(Array.isArray(o.items)?o.items:[]).map(q=>S(q,70)).filter(Boolean).slice(0,6)};c.art=ART[o.art]&&ADM_ART.ok(o.art)?o.art:artFor(c.title+' '+c.sub,P.biz+' '+P.idea);
  let k=KINDS['pro_'+o.layout]?'pro_'+o.layout:i===0?'pro_hook':i===all.length-1?'pro_end':'pro_hero';if(k==='pro_num'&&!c.num||LISTY[k]&&k!=='pro_vs'&&c.items.length<(k==='pro_ui'?1:2)||k==='pro_vs'&&!(c.before&&c.after)||k==='pro_shot')k='pro_hero';if(!c.title&&!c.num&&!c.items.length&&!c.before)return null;if(k==='pro_end'){c.cta=c.cta||ctaOf(P.idea);if(!c.sub)c.sub=P.brand.phone||''}const G=prods();if(G.length&&!['pro_end','pro_hook'].includes(k))c.img=G[i%G.length];
  return makeScene(c,k,{dur:cl(+o.dur||3,2,7),trans:X.tr,pat:'none'})}).filter(Boolean);P.scenes=out;relayAll(true);return out};
const _bp=buildAiPrompt;buildAiPrompt=function(){let t=_bp();if(!UNI[P.mode])return t;
 return t.replace(/القوالب المتاحة \(layout\):.*$/m,'أنواع المشاهد (layout): hook (أول مشهد فقط)، hero (المنتج مع جملة)، say (جملة قوية)، list (title وitems من 2 إلى 4)، num (رقم أو عرض مذكور في الفكرة: num وtitle وsub)، steps (title وitems خطوات من 2 إلى 4)، vs (title وbefore وafter، بلا وعود علاجية)، quote (رأي عميل مذكور في الفكرة فقط: title وsub للاسم)، chat (items رسائل بالتبادل: العميل ثم أنت)، menu (items بصيغة «الاسم : السعر» من الفكرة فقط)، ui (شاشة تطبيق لخطوة مذكورة في الفكرة: title أمر قصير، وitems من 1 إلى 4 كل واحد بصيغة «اكتب: نص» أو «زرار: اسم الزرار» أو «تم: نتيجة» أو اسم بند. بلا اختراع شاشات أو أزرار)، end (آخر مشهد: اسم النشاط وcta)\nالرسومات (art، اختر الأقرب لمعنى الجملة): '+AK.join(', ')+'\nضع نجمتين حول الكلمة الأهم في العنوان: *كلمة*')
  .replace(/^- نوّع القوالب.*\n/m,'- العنوان من 3 إلى 7 كلمات، وsub اختياري وقصير جدًا.\n').replace(/^- الحركات \(اختيارية.*\n/m,'').replace(/^- للافتتاح يمكن.*\n/m,'').replace(/\{"scenes":[\s\S]*$/,'{"scenes":[{"layout":"hook","dur":2.6,"title":"","sub":"","cta":"","num":"","art":"phone","items":[],"before":"","after":""}],"hooks":["هوك بديل بزاوية مختلفة","هوك بديل تاني","هوك بديل تالت"]}')};
const _rr=rerollScene;rerollScene=function(sc,i,n,k){if(!isPro(sc))return _rr(sc,i,n,k);sc.content=extract(sc);if(sc.layout==='pro_hero')sc.layout='pro_say';else if(sc.layout==='pro_say')sc.layout='pro_hero';sc.flip=!sc.flip;relayout(sc,true)};
$('reroll').onclick=(o=>function(e){if(!P.scenes.some(isPro))return o.call(this,e);pushUndo();const q=P.pro||(P.pro={d:'studio',p:0});const cu=isCu();q.p=cu?3:(q.p||0)+1;if(cu)q.d=DK[(DK.indexOf(dirK())+1)%DK.length];else if(q.p>=3){q.p=0;q.d=DK[(DK.indexOf(dirK())+1)%DK.length]}P.scenes.forEach(s=>s.content=extract(s));relayAll(true);cur.layer=null;rebuildAll();panel();toast(DIR[q.d].n+(cu?q.fam?' · '+FAM[q.fam][0]:' · ألوانك':' · '+PN[q.d][q.p]))})($('reroll').onclick);
const _ee=ensureEndCard;ensureEndCard=function(){const l=P.scenes[P.scenes.length-1];if(l&&l.layout==='pro_end')return;return _ee()};
const _lf=loadFonts;loadFonts=async function(){try{await Promise.allSettled(['Alexandria','Readex Pro','Baloo Bhaijaan 2'].flatMap(f=>[600,700,800,900].flatMap(w=>[document.fonts.load(`${w} 40px "${f}"`,'مرحبا'),document.fonts.load(`${w} 40px "${f}"`,'30% A')])))}catch(e){}await _lf();
 let n=0;P.scenes.forEach(s=>{if(isPro(s)&&s._fv!==undefined&&s._fv!==FV){relayout(s,true);n++}});if(n){refresh();renderStrip()}panel()};

/* ===== الواجهة ===== */
const _bu=buildSceneUI;buildSceneUI=function(){_bu();const sc=curScene();if(!isPro(sc))return;[...$('sceneFields').querySelectorAll('label')].forEach(l=>{const inp=l.querySelector('input,select,textarea'),tx=l.firstChild&&l.firstChild.textContent;
  if(tx===FL.art&&inp){const s=document.createElement('select');s.innerHTML=AK.map(k=>`<option value="${k}">${ART[k].n}</option>`).join('');s.value=(sc.content||{}).art||'orbit';s.onchange=()=>{pushUndo();sc.content=extract(sc);sc.content.art=s.value;sc.content.artU=1;relayout(sc,true);buildLayerList();refresh();schedStrip()};inp.replaceWith(s)}
  if(tx===FL.img&&inp){inp.insertAdjacentHTML('afterbegin','<option value="">من غير صورة</option>');inp.value=(sc.content||{}).img||''}
  if(tx===FL.title)inp.title='حط نجمتين حوالين الكلمة المهمة: *كلمة*'})};
/* أي تغيير في نص مشهد احترافي بيعيد قياسه عشان ما يخرجش */
const _of=onField;onField=function(key,val){const sc=curScene();if(!isPro(sc)||key==='img')return _of(key,val);sc.content=extract(sc);sc.content[key]=key==='items'?val.split('\n').map(s=>s.trim()).filter(Boolean):val;relayout(sc,true);buildLayerList();refresh();schedStrip()};
const SMP={pro_hook:{title:'عنوان *الهوك* هنا',art:'phone'},pro_hero:{title:'المنتج هو *البطل*',sub:'سطر توضيحي قصير',art:'jar'},pro_say:{title:'جملة واحدة *قوية*',art:'scooter'},pro_list:{title:'ليه تختارنا؟',items:['الميزة الأولى','الميزة الثانية','الميزة الثالثة']},pro_num:{title:'خصم',num:'[٪]',sub:'مدة العرض هنا',art:'tag'},pro_steps:{title:'اطلب في *3 خطوات*',items:['الخطوة الأولى','الخطوة الثانية','الخطوة الثالثة'],art:'phone'},pro_vs:{title:'الفرق',before:'الوضع من غيرنا',after:'الوضع معانا'},pro_quote:{title:'هنا كلام العميل الحقيقي زي ما قاله',sub:'اسم العميل بعد إذنه'},pro_chat:{title:'محادثة العميل',items:['سؤال العميل؟','ردك عليه','سؤال تاني؟','رد تاني']},pro_menu:{title:'القائمة',items:['الصنف الأول : 00 ج','الصنف الثاني : 00 ج','الصنف الثالث : 00 ج'],art:'cloche'},pro_bars:{title:'بالأرقام',items:['البند الأول : 80%','البند الثاني : 60%','البند الثالث : 40%'],art:'orbit'},pro_ui:{title:'ابعت *طلبك*',items:['اكتب: اسم المنتج والعنوان','زرار: إرسال']},pro_shot:{title:'صورة أو *فيديو كامل*',art:'orbit'},pro_end:{title:'اسم نشاطك',sub:'رقم التواصل',cta:'اطلب دلوقتي'}};
function thumb(cv,d,p,kd,i,cu,ct){const o=P.pro;try{P.pro={d,p,cu:cu||o&&o.cu,logo:o&&o.logo};CDX=d;const sc={layout:kd,dur:3,content:ct||SMP[kd],layers:[],pi:i||0,alt:!!(i%2)};relayout(sc,true);const[W]=dims(),x=cv.getContext('2d');x.setTransform(cv.width/W,0,0,cv.width/W,0,0);drawScene(x,sc,2.4,i||0)}finally{P.pro=o;CDX=null}}
let box=null;
function panel(){if(!box){box=document.createElement('div');box.id='proBox';($('proHost')||$('modePills')).append(box)}const on=!!UNI[P.mode]||P.scenes.some(isPro);box.style.display=on?'':'none';if(!on)return;P.pro=P.pro||{d:'studio',p:0};
 box.innerHTML='<h3>الأسلوب</h3><div class="galgrid"></div><h3 id="proCol">الألوان</h3>';const g=box.children[1],[W,H]=dims();
 DK.forEach(k=>{const b=document.createElement('button');b.className='galitem'+(k===dirK()?' on':'');b.dataset.pd=k;const c=document.createElement('canvas');c.width=150;c.height=Math.round(150*H/W);thumb(c,k,isCu()?3:k===dirK()?P.pro.p||0:0,'pro_hero',0);b.appendChild(c);b.insertAdjacentHTML('beforeend','<small><b>'+DIR[k].n+'</b><br>'+DIR[k].d+'</small>');b.onclick=()=>setDir(k,isCu()?3:0);g.appendChild(b)});
 box.append(swatches(dirK(),o=>o.fam?setFam(o.fam):setDir(dirK(),o.p)),extraUI())}
/* مربعات اللون: شكل واحد في كل مكان. الخلفية والكلام واللون البارز زي ما هيظهروا في الإعلان */
const curCol=()=>isCu()?{fam:P.pro.fam||'own'}:{p:(P.pro||{}).p||0};
function swatches(d,pick,cur){const w=document.createElement('div');cur=cur||curCol();const grp=t=>{const g=document.createElement('div');w.insertAdjacentHTML('beforeend','<div class="m">'+t+'</div>');g.className='palgrid';w.appendChild(g);return g},add=(g,q,n,o)=>{const b=document.createElement('button'),on=o.fam?cur.fam===o.fam:!cur.fam&&cur.p===o.p;b.className='pal'+(on?' on':'');b.setAttribute('aria-pressed',on);b.dataset.pal=o.fam||'p'+o.p;b.innerHTML=`<span class="ps" style="background:linear-gradient(160deg,${q.bg},${d==='swiss'?q.bg:q.bg2})"><i style="color:${q.ink}">أب</i><u style="background:${d==='studio'?q.e||q.m:q.acc}"></u></span><small>${n}</small>`;b.onclick=()=>pick(o);g.appendChild(b)};
 let g=grp('ألوان «'+DIR[d].n+'»');DIR[d].pals.forEach((q,i)=>add(g,q,PN[d][i],{p:i}));g=grp('ألوان بتفضل معاك مهما غيّرت الأسلوب');Object.entries(FAM).forEach(([k,[n,bg,acc]])=>add(g,custom(d,{bg,acc,ink:'',f:1}),n,{fam:k}));return w}
const famPro=k=>({p:3,fam:k,cu:{bg:FAM[k][1],acc:FAM[k][2],ink:'',f:1}});
function setFam(k){setCu(famPro(k).cu);P.pro.fam=k;panel();save()}
/* لونين من الشعار: الأكتر انتشارًا، وأبعد واحد عنه */
function fromLogo(){const o=logoPairs();return o.length?Object.assign({f:1},o[0].cu):null}
/* لون متوسط لا الأبيض ولا الأسود بيبان عليه كويس: نغمّقه درجة لحد ما الأبيض يتقري */
const push2=c=>{let i=0;while(CR(c,'#ffffff')<4.6&&i++<20)c=dk(c,.05);return c};
/* ألوان الشعار: اللون الأساسي (الأكتر والأشبع) والتاني البعيد عنه. الأبيض والرمادي ما بيتحسبوش. شعار أبيض وأسود بس = مفيش اقتراح */
function logoPairs(){const im=IMGS[P.brand.logoId];if(!im)return[];if(im._prs)return im._prs;const q=logoIm(im,false),c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(q,0,0,64,64);const d=x.getImageData(0,0,64,64).data,m={};let all=0,blk=0;for(let i=0;i<d.length;i+=4){if(d[i+3]<180)continue;all++;const mx=Math.max(d[i],d[i+1],d[i+2]),sat=mx-Math.min(d[i],d[i+1],d[i+2]);if(sat<42){if(mx<70)blk++;continue}const k=[d[i]>>5,d[i+1]>>5,d[i+2]>>5].join(),e=m[k]||(m[k]=[0,0,0,0]);e[0]+=d[i];e[1]+=d[i+1];e[2]+=d[i+2];e[3]++}
 const L=Object.values(m).map(e=>{const v=[0,1,2].map(i=>e[i]/e[3]),sat=Math.max(...v)-Math.min(...v);return{h:'#'+v.map(a=>Math.round(a).toString(16).padStart(2,'0')).join(''),n:e[3],w:e[3]*(.35+sat/150),v}}).sort((a,b)=>b.w-a.w);if(!L.length||L.reduce((a,e)=>a+e.n,0)<all*.03)return im._prs=[];
 const A=L[0],far=e=>Math.hypot(...e.v.map((a,i)=>a-A.v[i])),blkL=blk>all*.25,B=L.slice(1).find(e=>/* توهّج غامق على خلفية سودا مش لون هوية */!(blkL&&Math.max(...e.v)<150)&&!(blkL&&Math.max(...A.v)-Math.max(...e.v)>60)&&far(e)>90&&e.n>A.n*.08&&CR(e.h,A.h)>=2.2),mid=LU(A.h)>.18&&LU(A.h)<.4&&!B,main=mid?push2(A.h):A.h,dark=LU(main)<.35,o=[];
 /* دافي على أسود، والدهبي والبرتقاني عيلة واحدة */const warm=e=>e.v[0]>e.v[2]+40&&e.v[0]>=e.v[1];if((!B||warm(A)&&warm(B))&&blkL&&CR(A.h,'#14110f')>=3)o.push({k:'logo',n:'ألوان الشعار',cu:{bg:warm(A)?NAVY:'#1b1714',acc:A.h,ink:''}});
 else o.push({k:'logo',n:'ألوان الشعار',cu:{bg:main,acc:B?B.h:dark?lt(A.h,.8):dk(A.h,.68),ink:''}});
 o.push({k:'soft',n:'لون الشعار على فاتح',cu:{bg:lt(A.h,.8),acc:push(A.h,lt(A.h,.8),4.5),ink:''}});return im._prs=o}
/* الشعار نفسه باين على خلفية الأسلوب ده بالألوان دي؟ */
const logoOk=(d,cu)=>{const im=IMGS[P.brand.logoId];return!im||lost(logoIm(im,LG().cut),custom(d,cu).bg)<=.3};
/* يطبّق أسلوب وألوان مرة واحدة من غير خطوات تراجع زيادة */
function applyPro(o){P.scenes.forEach(s=>{if(isPro(s))s.content=extract(s)});P.pro=Object.assign({},P.pro,o);relayAll(true);cur.layer=null}
async function fromRefs(files){const L=await paletteFrom(files);if(!L.length)return null;const sat=h=>{const v=rgb(h);return Math.max(...v)-Math.min(...v)},S0=L.slice().sort((a,b)=>sat(b)-sat(a)),bg=L[0],acc=S0.find(h=>h!==bg&&CR(h,bg)>1.6)||S0.find(h=>h!==bg)||push(bg,bg,4);return{bg,acc,ink:'',f:1}}
function setCu(o,quiet){if(!quiet)pushUndo();P.pro=Object.assign({},P.pro,{p:3,fam:'',cu:Object.assign({bg:'#0e7c6d',acc:'#ffc94d',ink:''},(P.pro||{}).cu,o),rc:0});P.scenes.forEach(s=>{if(isPro(s))s.content=extract(s)});relayAll(true);if(quiet){refresh();return}if(P.scenes.length)rebuildAll();panel();save()}
function setLogo(o){pushUndo();P.pro=Object.assign({},P.pro,{logo:Object.assign(LG(),o)});refresh();schedStrip();panel();save()}
function extraUI(){const u=(P.pro&&P.pro.cu)||{bg:pal(dirK()).bg,acc:pal(dirK()).e||pal(dirK()).acc,ink:''},o=LG(),im=P.brand.logoId&&IMGS[P.brand.logoId],w=document.createElement('div');w.id='proX';w.style.cssText='display:flex;flex-direction:column;gap:8px;margin-top:8px';
 const col=(k,l,v)=>`<label style="align-items:center;text-align:center">${l}<input type="color" data-cu="${k}" value="${v}" style="width:100%;height:40px"></label>`,low=u.ink&&CR(u.ink,custom(dirK(),u).bg)<3;
 const own=isCu()&&!P.pro.fam;w.innerHTML=`<details class="sec"${own||P.colOpen?' open':''} data-own><summary>ألوان البراند بتاعتك${own?' <span class="tagon">شغالة</span>':''}</summary><div class="grid3">${col('bg','الخلفية',u.bg)}${col('acc','اللون البارز',u.acc)}${col('ink','الكلام',u.ink||pal(dirK()).ink)}</div>
 ${low?'<div class="note" style="color:var(--gold)">⚠️ لون الكلام قريب من الخلفية ومش هيتقري كويس.</div>':''}<div class="actgrid">${im?'<button data-px="from">خد ألوان الشعار</button>':''}<label class="btnl">خد ألوان صورة<input type="file" accept="image/*" multiple data-ref style="display:none"></label>${u.ink?'<button data-px="ink">كلام تلقائي</button>':''}</div></details>
 <h3 id="proLogo">الشعار</h3><div class="actgrid"${im?' style="grid-template-columns:repeat(3,1fr)"':''}><canvas id="lgPrev" width="120" height="60" style="${im?'':'display:none;'}width:100%;height:44px;object-fit:contain;border-radius:9px;background:var(--bg)"></canvas><label class="btnl">${im?'غيّر الشعار':'ارفع الشعار'}<input type="file" accept="image/*" data-lg="file" style="display:none"></label>${im?'<button class="danger" data-px="rm">شيل الشعار</button>':''}</div>
 <div class="grid2"><label>المكان<select data-lg="pos">${Object.entries(LPOS).map(([k,n])=>`<option value="${k}"${k===o.pos?' selected':''}>${n}</option>`).join('')}</select></label><label>الحجم<input type="range" data-lg="size" min=".6" max="1.9" step=".1" value="${o.size}"></label></div>
 ${im?`<label>حركة دخول الشعار في الختام<select data-lg="mv">${Object.entries(LMV).map(([k,n])=>`<option value="${k}"${k===o.mv?' selected':''}>${n}</option>`).join('')}</select></label><div class="grid2"><label>خلفية ورا الشعار<select data-lg="plate">${[['auto','تلقائي لو مش باين'],['none','من غير'],['white','أبيض']].map(([k,n])=>`<option value="${k}"${k===o.plate?' selected':''}>${n}</option>`).join('')}</select></label><label class="row">شيل خلفية الشعار السادة<input type="checkbox" data-lg="cut"${o.cut?' checked':''}></label></div>`:'<div class="note">من غير شعار بيظهر اسم النشاط مكانه. الشعار بيظهر صغير في المشاهد وكبير في الختام.</div>'}`;
 w.querySelectorAll('[data-cu]').forEach(e=>{let first=1;e.oninput=()=>{if(first){pushUndo();first=0}setCu({[e.dataset.cu]:e.value},true)};e.onchange=()=>{first=1;if(P.scenes.length)rebuildAll();panel();save()}});
 w.querySelectorAll('[data-px]').forEach(b=>b.onclick=()=>{const k=b.dataset.px;if(k==='ink')setCu({ink:''});else if(k==='from'){const f=fromLogo();if(f){setCu(Object.assign({ink:''},f));toast('اتاخدت ألوان الشعار. تقدر تعدّلها')}else toast('ما عرفتش أطلع ألوان من الشعار')}else if(k==='rm'){pushUndo();P.brand.logoId='';if(P.scenes.length)rebuildAll();panel();save()}});
 w.querySelector('[data-own]').ontoggle=e=>{P.colOpen=e.target.open};
 w.querySelector('[data-ref]').onchange=async e=>{const f=[...e.target.files].slice(0,4);if(!f.length)return;try{const r=await fromRefs(f);if(r){setCu(r);toast('اتاخدت ألوان الصورة')}}catch(x){toast('الصورة ما اتقرتش')}};
 w.querySelectorAll('[data-lg]').forEach(e=>{const k=e.dataset.lg;e.onchange=async()=>{if(k==='file'){const f=e.files[0];if(!f)return;try{const id=await loadImgFile(f,true);pushUndo();P.images=P.images.filter(q=>q!==id);P.brand.logoId=id;if(P.pro&&P.pro.logo)P.pro.logo=Object.assign({},P.pro.logo,{fx:0,cut:true,plate:P.pro.logo.fx?'auto':P.pro.logo.plate});if(P.scenes.length)rebuildAll();renderMediaList();panel();save();toast('اتحط الشعار ✓')}catch(x){toast('الصورة ما اتقرتش، جرّب PNG أو JPG')}return}setLogo({fx:0,[k]:k==='cut'?e.checked:k==='size'?+e.value:e.value})}});
 if(im){const v=w.querySelector('#lgPrev'),y=v.getContext('2d'),c=pal(dirK());y.fillStyle=c.bg;y.fillRect(0,0,120,60);KS=1;CD=dirK();putLogo(y,60,30,104,46,c)}return w}
function setDir(d,p){pushUndo();P.scenes.forEach(s=>{if(isPro(s))s.content=extract(s)});P.pro=Object.assign({},P.pro,{d,p},p===3?{}:{rc:0});relayAll(true);cur.layer=null;if(P.scenes.length)rebuildAll();panel();save()}
document.querySelectorAll('#modePills [data-mode]').forEach(b=>{if(UNI[b.dataset.mode])b.addEventListener('click',()=>{P.pro=P.pro||{d:'studio',p:0}})});
document.querySelectorAll('#modePills [data-mode]').forEach(b=>b.addEventListener('click',()=>setTimeout(panel,0)));
$('ratio').addEventListener('change',()=>setTimeout(()=>{P.scenes.forEach(s=>isPro(s)&&relayout(s,true));if(P.scenes.some(isPro))rebuildAll();panel()},0));
/* إعلان جديد = عميل جديد: ألوان وشعار القديم ما يفضلوش */
$('newAd2').addEventListener('click',()=>{if(P.scenes.length||!P.pro)return;P.pro={d:dirK(),p:P.pro.p===3?0:P.pro.p||0};panel();save()});
const _as=applySnapshot;applySnapshot=function(s){_as(s);panel()};
/* معرض القوالب: كل أسلوب × كل مشهد × كل لون */
window.buildPro=function(body){const n=document.createElement('div');n.className='m';n.textContent='اختار الأسلوب واللون، وبعدين دوس على المشهد يتضاف لإعلانك.';const chips=document.createElement('div');chips.className='galchips';const ph=document.createElement('div'),g=document.createElement('div');g.className='galgrid';body.append(n,chips,ph,g);const[W,H]=dims();let q=[],run=0,d=dirK(),o=isCu()&&!P.pro.fam?{own:1,fam:'own'}:curCol();
 const step=()=>{const j=q.shift();if(!j){run=0;return}if(j[0].isConnected)thumb(...j);requestAnimationFrame(step)};
 const fill=()=>{ph.innerHTML='';ph.appendChild(swatches(d,x=>{o=x;fill()},o));g.innerHTML='';q=[];const cu=o.own?P.pro.cu:o.fam?famPro(o.fam).cu:null;Object.keys(KINDS).filter(k=>k!=='pro_shot').forEach((k,i)=>{const b=document.createElement('button');b.className='galitem';b.dataset.pk=k;const c=document.createElement('canvas');c.width=210;c.height=Math.round(210*H/W);b.appendChild(c);b.insertAdjacentHTML('beforeend','<small><b>'+KINDS[k].split(': ')[1]+'</b></small>');const pick=o;b.onclick=()=>add(d,pick,k);g.appendChild(b);q.push([c,d,cu?3:o.p,k,i,cu])});if(!run){run=1;requestAnimationFrame(step)}};
 DK.forEach(k=>{const b=document.createElement('button');b.className=k===d?'on':'';b.textContent=DIR[k].n;b.onclick=()=>{d=k;[...chips.children].forEach(x=>x.classList.toggle('on',x===b));fill()};chips.appendChild(b)});fill()};
function add(d,o,k){pushUndo();const had=P.scenes.some(isPro);if(!had&&P.scenes.length&&!confirm('ده هيبدأ إعلان احترافي جديد مكان المشاهد الحالية (وتقدر تتراجع). تكمّل؟'))return;if(!UNI[P.mode])P.mode='pro';if(!had)P.scenes=[];P.scenes.forEach(s=>{if(isPro(s))s.content=extract(s)});P.pro=Object.assign({},P.pro,{d},o.fam?famPro(o.fam):o.own?{}:{p:o.p,fam:''},{rc:0});const c=JSON.parse(JSON.stringify(SMP[k]));if(c.num)c.num='[%]';const at=had?cur.scene+1:0;P.scenes.splice(at,0,makeScene(c,k,{dur:3,trans:DIR[d].tr,pat:'none'}));if(c.items&&k==='pro_menu')c.items=c.items.map(s=>s.replace('00 ج','[السعر]'));relayAll(true);cur.scene=at;cur.layer=null;cur.mode='edit';syncTopControls();rebuildAll();panel();$('modalBg').classList.remove('open');toast('اتضاف. غيّر الكلام من «③ المشاهد»')}
const _ri=restoreImages;restoreImages=async function(){await _ri();panel()};
window.ADM_PRO={/* إعلان محفوظ ألوانه اتاخدت تلقائي من توهّج الشعار البني: خد الألوان الصح */fixGlow(){const p=P.pro;if(!p||!p.cu||!p.cu.f||p.fam||P.glowOk)return false;const im=IMGS[P.brand.logoId];if(!im)return false;P.glowOk=1;const n=logoPairs()[0];if(!n||n.cu.bg!==NAVY)return false;const w=h=>rgb(h)[0]>rgb(h)[2]+6,dn=LU(p.cu.bg)<LU(p.cu.acc)?p.cu.bg:p.cu.acc;if(!w(p.cu.bg)&&p.cu.bg!=='#1b1714'||!w(p.cu.acc)||LU(dn)>.06)return false;P.pro=Object.assign({},p,{cu:Object.assign({f:1},n.cu)});return true},artMain,LG,LMV,logoGo,isCu,drawArt,UIT,uiHas,curPal:()=>pal(dirK()),UNI,convertAll,relayAll,panel,cutout,logoIm,prods,wc,LISTY,DIR,ART,KINDS,setDir,setCu,setFam,FAM,PN,famPro,thumb,logoPairs,logoOk,applyPro,artFor,LU,setLogo,fromLogo,custom,CR,isPro};
})();
