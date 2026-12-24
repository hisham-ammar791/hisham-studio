/* adm-music.js — 🎵 موسيقى الماكينة: بتتألف وتتحسب بالكود على مقاس الإعلان، من غير إنترنت ولا ملفات ولا حقوق حد.
   السرعة بتتظبط لحد ما أول مشهد الختام يقع على أول ميزان، والآلات بتزيد بعد الهوك، وآخر نغمة بتقفل مع آخر الإعلان. */
(function(){
/* bpm، تتابع الأكوردات (بعد النغمة بالنص تون من الأساس)، والطابع */
const M7=[0,4,7,11],m7=[0,3,7,10],MA=[0,4,7],mi=[0,3,7],S9=[0,4,7,14];
const ST={
 warm:{n:'دافية ومتفائلة',bpm:98,ch:[[0,S9],[7,MA],[9,mi],[5,S9]],lead:'piano',drum:'soft',bass:'round',root:48},
 energetic:{n:'حماسية',bpm:118,ch:[[0,MA],[7,MA],[9,mi],[5,MA]],lead:'pluck',drum:'four',bass:'drive',root:48},
 calm:{n:'هادية وفخمة',bpm:76,ch:[[0,M7],[9,m7],[5,M7],[7,MA]],lead:'piano',drum:'air',bass:'long',root:46},
 epic:{n:'ملحمية',bpm:92,ch:[[9,mi],[5,MA],[0,MA],[7,MA]],lead:'strings',drum:'big',bass:'long',root:46},
 fun:{n:'مرحة',bpm:108,ch:[[0,MA],[5,MA],[9,mi],[7,MA]],lead:'mallet',drum:'snap',bass:'bounce',root:50},
 groove:{n:'رايقة (لو-فاي)',bpm:84,ch:[[2,m7],[7,[0,4,7,10]],[0,M7],[9,m7]],lead:'ep',drum:'lofi',bass:'round',root:46},
 tech:{n:'تقنية حديثة',bpm:120,ch:[[9,mi],[5,MA],[0,MA],[7,MA]],lead:'pluck',drum:'four',bass:'pulse',root:46},
 trust:{n:'ثقة وشركات',bpm:110,ch:[[5,MA],[7,MA],[9,mi],[0,MA]],lead:'piano',drum:'soft',bass:'drive',root:48},
 happy:{n:'مبهجة صيفية',bpm:104,ch:[[0,MA],[9,mi],[5,MA],[7,MA]],lead:'uke',drum:'snap',bass:'bounce',root:48},
 kids:{n:'أطفال وألعاب',bpm:112,ch:[[0,MA],[7,MA],[5,MA],[7,MA]],lead:'box',drum:'snap',bass:'bounce',root:53},
 orient:{n:'شرقي مودرن',bpm:104,ch:[[0,MA],[1,MA],[0,MA],[10,mi]],lead:'oud',drum:'maqsum',bass:'round',root:50,sc:[0,1,4,5,7,8,10,12]},
 ramadan:{n:'رمضان وروحانيات',bpm:80,ch:[[0,mi],[5,mi],[7,MA],[0,mi]],lead:'oud',drum:'daf',bass:'long',root:50,sc:[0,2,3,5,7,8,11,12]},
 lux:{n:'سينمائية فاخرة',bpm:70,ch:[[9,m7],[5,M7],[0,M7],[7,MA]],lead:'ep',drum:'air',bass:'long',root:46},
 mystery:{n:'تشويق وغموض',bpm:88,ch:[[0,mi],[8,MA],[5,mi],[7,MA]],lead:'strings',drum:'big',bass:'pulse',root:45}};
/* وصف قصير، وكلمة بحث للمكتبات الحرة */
const TXT={warm:['بيانو وتصفيق خفيف. للعيادات والصيدليات والخدمات','uplifting corporate'],energetic:['إيقاع راقص سريع. للعروض والجيم','energetic upbeat'],calm:['بيانو هادي وصدى واسع. للعناية والسبا','calm piano'],epic:['طبول كبيرة ووتريات. للافتتاحات','epic cinematic'],fun:['ماريمبا وفرقعة صوابع. للأكل والكوميديا','quirky funny'],groove:['كيبورد دافي وإيقاع بطيء. للكافيهات والكتب','lofi'],tech:['نبض إلكتروني. للتطبيقات والموبايلات','technology'],trust:['ثابتة وواثقة. للشركات والمحامين والعقار','corporate'],happy:['أوتار خفيفة ومرحة. للسفر والملابس والعروض','happy ukulele'],kids:['صندوق موسيقى. للحضانات والألعاب وأسنان الأطفال','kids'],orient:['عود وإيقاع مقسوم. للمطاعم الشرقي والبراند المصري','arabic oriental'],ramadan:['عود ودف هادي. لرمضان والمواسم الدينية','ramadan'],lux:['بطيئة وعميقة. للعطور والمجوهرات','luxury'],mystery:['نبض منخفض ووتريات. لهوك المشكلة والقصص','suspense']};
const K=Object.keys(ST),hz=m=>440*Math.pow(2,(m-69)/12),cl=(a,b,c)=>Math.max(b,Math.min(c,a));
K.forEach(k=>{if(!MUSIC[k])MUSIC[k]={bpm:ST[k].bpm,ch:MUSIC.calm.ch}});
{const s=$('aMusic');[...s.options].forEach(o=>{if(ST[o.value])o.textContent=ST[o.value].n});K.forEach(k=>{if([...s.options].some(o=>o.value===k))return;const o=document.createElement('option');o.value=k;o.textContent=ST[k].n;s.appendChild(o)});if(!P.audio.auto&&ST[P.audio.music])s.value=P.audio.music}

async function compose(k,D,cuts,seed){const s=ST[k],sr=44100,c=new OfflineAudioContext(2,Math.ceil((D+.2)*sr),sr),r=mulberry(seed||777),E=cuts.length>1?cuts[cuts.length-1]:0;
 /* الختام على أول ميزان، وإلا على أول ضربة */
 let bt=60/s.bpm;if(E>2){const b=Math.round(E/(bt*4)),x=E/(b*4);if(b>0&&Math.abs(x/bt-1)<.075)bt=x;else bt=E/Math.max(1,Math.round(E/bt))}
 const bar=bt*4,A1=cuts[1]||0,key=s.root+Math.floor(r()*4),end=Math.max(D-Math.min(1.5,D*.12),0);
 const out=c.createGain(),cmp=c.createDynamicsCompressor();cmp.threshold.value=-16;cmp.ratio.value=3;cmp.attack.value=.006;cmp.release.value=.16;/* توضيح للموبايل: باص أخف ونص وحواف أوضح */{const q=(ty,f,g,Q)=>{const n=c.createBiquadFilter();n.type=ty;n.frequency.value=f;n.gain.value=g;if(Q)n.Q.value=Q;return n},A=[q('lowshelf',130,-6.5),q('peaking',320,-2.5,.8),q('peaking',2600,5,.7),q('highshelf',5200,9)];let x=out;A.forEach(n=>{x.connect(n);x=n});x.connect(cmp);cmp.connect(c.destination)}
 /* صدى قاعة */
 const ir=c.createBuffer(2,sr*2,sr);for(let q=0;q<2;q++){const d=ir.getChannelData(q);let l=0;for(let i=0;i<d.length;i++){const x=(r()*2-1)*Math.pow(1-i/d.length,2.6);l+=(x-l)*(.55-.35*i/d.length);d[i]=l}}const rv=c.createConvolver(),wet=c.createGain(),hp=c.createBiquadFilter();rv.buffer=ir;wet.gain.value=.5;hp.type='highpass';hp.frequency.value=220;hp.connect(rv);rv.connect(wet);wet.connect(out);
 const nb=c.createBuffer(1,sr,sr);{const d=nb.getChannelData(0);for(let i=0;i<sr;i++)d[i]=r()*2-1}
 const pan=(p,dst)=>{const n=c.createStereoPanner();n.pan.value=p;n.connect(dst);return n},ch=(v,send,p=0)=>{const g=c.createGain();g.gain.value=v;const q=pan(p,out);g.connect(q);if(send){const w=c.createGain();w.gain.value=send;g.connect(w);w.connect(hp)}return g};
 const padB=ch(1,.35),pL=pan(-.75,padB),pR=pan(.75,padB),dL=ch(1,.45,-.42),dR=ch(1,.45,.42);let side=0;const ldB=c.createGain();/* النغمات بتتوزع يمين وشمال */const spread=()=>(side^=1)?dL:dR;ldB.connect(ch(1,.45));const bsB=ch(1,0),drB=ch(1,.07),duck=c.createGain();duck.connect(padB);const dkL=c.createGain(),dkR=c.createGain();dkL.connect(pL);dkR.connect(pR);
 const eg=(t,a,d,v,dst)=>{const g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);g.connect(dst);return g},
 os=(ty,f,t,d,dst,det)=>{const o=c.createOscillator();o.type=ty;o.frequency.value=f;if(det)o.detune.value=det;o.connect(dst);o.start(t);o.stop(t+d+.05);return o},
 ns=(t,d,ty,f,Q,v,a=.001,dst=drB)=>{const n=c.createBufferSource(),q=c.createBiquadFilter();n.buffer=nb;n.loop=true;q.type=ty;q.frequency.value=f;q.Q.value=Q;n.connect(q);q.connect(eg(t,a,d,v,dst));n.start(t,r()*.5);n.stop(t+a+d+.05);return q};
 const ok=t=>t>=0&&t<D-.02;
 const I={
  piano(f,t,d,v){[[1,1,1],[2,.42,.7],[3,.2,.5],[4,.1,.36],[5.02,.05,.25]].forEach(([m,a,k])=>f*m<9000&&os('sine',f*m,t,d*1.5*k,eg(t,.005,d*1.5*k,v*a*.2,spread())));ns(t,.02,'bandpass',2400,1,v*.02,.001,spread())},
  ep(f,t,d,v){const g=eg(t,.008,d*1.6,v*.2,spread()),o=os('sine',f,t,d*1.6,g),m=c.createOscillator(),mg=c.createGain();m.frequency.value=f*2;mg.gain.setValueAtTime(f*1.3*v,t);mg.gain.exponentialRampToValueAtTime(1,t+d*.6);m.connect(mg);mg.connect(o.frequency);m.start(t);m.stop(t+d*1.65);os('sine',f*1.003,t,d*1.2,eg(t,.01,d*1.2,v*.07,spread()))},
  mallet(f,t,d,v){os('sine',f,t,.5,eg(t,.002,.45,v*.24,spread()));os('sine',f*3.98,t,.12,eg(t,.001,.09,v*.09,spread()));os('sine',f*9.9,t,.05,eg(t,.001,.03,v*.03,spread()))},
  pluck(f,t,d,v){const l=c.createBiquadFilter();l.type='lowpass';l.Q.value=1.5;l.frequency.setValueAtTime(Math.min(9000,f*7),t);l.frequency.exponentialRampToValueAtTime(f*1.4,t+.24);l.connect(eg(t,.004,.34,v*.13,spread()));os('sawtooth',f,t,.36,l,-7);os('sawtooth',f,t,.36,l,7)},
  strings(f,t,d,v){const l=c.createBiquadFilter();l.type='lowpass';l.frequency.value=Math.min(5200,f*5);l.connect(eg(t,.022,.24,v*.12,spread()));[-9,0,9].forEach(x=>os('sawtooth',f,t,.28,l,x))}};
 I.box=(f,t,d,v)=>{os('sine',f*2,t,.9,eg(t,.001,.85,v*.15,spread()));os('sine',f*5.4,t,.2,eg(t,.001,.14,v*.022,spread()))};
 I.uke=(f,t,d,v)=>{const l=c.createBiquadFilter();l.type='lowpass';l.frequency.setValueAtTime(3600,t);l.frequency.exponentialRampToValueAtTime(700,t+.3);l.connect(eg(t,.003,.42,v*.2,spread()));os('triangle',f,t,.45,l);os('sawtooth',f,t,.45,eg(t,.002,.09,v*.05,l))};
 I.oud=(f,t,d,v)=>{const l=c.createBiquadFilter();l.type='lowpass';l.Q.value=2;l.frequency.setValueAtTime(2900,t);l.frequency.exponentialRampToValueAtTime(420,t+.38);l.connect(eg(t,.003,.62,v*.2,spread()));os('sawtooth',f,t,.66,l,-5);os('sawtooth',f,t,.66,l,6);ns(t,.012,'bandpass',1700,1.2,v*.06,.001,spread())};
 const pad=(ns_,t,d,v)=>{const l=c.createBiquadFilter();l.type='lowpass';l.frequency.setValueAtTime(420,t);l.frequency.linearRampToValueAtTime(1150,t+d*.6);l.frequency.linearRampToValueAtTime(600,t+d);const g=c.createGain(),a=Math.min(.35,d*.25);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.setValueAtTime(v,t+d-.05);g.gain.linearRampToValueAtTime(.0001,t+d+.3);const l2=c.createBiquadFilter(),g2=c.createGain();l2.type='lowpass';l2.frequency.value=950;g2.gain.setValueAtTime(.0001,t);g2.gain.linearRampToValueAtTime(v,t+a);g2.gain.setValueAtTime(v,t+d-.05);g2.gain.linearRampToValueAtTime(.0001,t+d+.3);l.connect(g);l2.connect(g2);g.connect(dkL);g2.connect(dkR);ns_.forEach(m=>{os('sawtooth',hz(m),t,d+.3,l,-9);os('sawtooth',hz(m),t,d+.3,l2,9)})};
 const kick=(t,v)=>{if(!ok(t))return;const g=eg(t,.002,.26,.62*v,drB),o=os('sine',120,t,.3,g);o.frequency.setValueAtTime(135,t);o.frequency.exponentialRampToValueAtTime(46,t+.09);ns(t,.012,'highpass',2500,.5,.07*v);[dkL,dkR].forEach(n=>{n.gain.setTargetAtTime(1-.42*v,t,.012);n.gain.setTargetAtTime(1,t+.1,.11)})},
 clap=(t,v)=>{if(ok(t)){[0,.011,.023].forEach((x,i)=>ns(t+x,i===2?.15:.012,'bandpass',1500,.9,(i===2?.34:.22)*v))}},snap=(t,v)=>ok(t)&&ns(t,.05,'bandpass',2300,3,.5*v),hat=(t,v,d=.035)=>ok(t)&&ns(t,d,'highpass',8200,.6,.11*v),
 snare=(t,v)=>{if(ok(t)){ns(t,.15,'highpass',1500,.6,.2*v);os('triangle',185,t,.1,eg(t,.001,.09,.22*v,drB))}},tom=(t,f,v)=>{if(ok(t)){const o=os('sine',f,t,.45,eg(t,.002,.42,.5*v,drB));o.frequency.setValueAtTime(f*1.5,t);o.frequency.exponentialRampToValueAtTime(f,t+.09)}},
 dum=(t,v)=>{if(ok(t)){const o=os('sine',82,t,.34,eg(t,.002,.32,.6*v,drB));o.frequency.setValueAtTime(118,t);o.frequency.exponentialRampToValueAtTime(76,t+.06)}},tak=(t,v)=>{if(ok(t)){ns(t,.045,'bandpass',3400,2.2,.42*v);os('triangle',420,t,.05,eg(t,.001,.04,.12*v,drB))}},
 crash=(t,v)=>ok(t)&&ns(t,1.5,'highpass',5200,.4,.1*v),rise=(t,d,v)=>{if(!ok(t))return;const q=ns(t,.06,'bandpass',500,1.1,.13*v,d);q.frequency.setValueAtTime(400,t);q.frequency.exponentialRampToValueAtTime(6500,t+d)};
 const bass=(f,t,d,v)=>{if(!ok(t))return;const g=eg(t,.008,d,.36*v,bsB),l=c.createBiquadFilter();l.type='lowpass';l.frequency.value=s.bass==='pulse'||s.bass==='drive'?620:340;l.connect(g);os('sine',f,t,d,g);os('sawtooth',f,t,d,l).detune.value=4};
 /* ميزان واحد. L: صفر = هوك، 1 = كامل، 2 = ختام */
 const one=(T,n,L,lim)=>{const[deg,q]=s.ch[n%4],R0=key+deg,ro=R0>key+7?R0-12:R0,N=q.map(x=>{let m=ro+12+x;while(m>key+24)m-=12;return m}).sort((a,b)=>a-b),b=(x,f)=>{const t=T+x*bt;if(t<lim-.03&&ok(t))f(t)},ld=I[s.lead],top=N.map(m=>m+12),len=Math.min(bar,lim-T);if(len<.1)return;
  pad(N,T,len,(s.lead==='strings'?.05:.034)*(L?1:.85));
  if(s.lead==='piano'){const P0=[0,1.5,2,3,3.5],v=L?.9:.75;[N[0],N[1],N[2]].forEach((m,i)=>b(0,t=>ld(hz(m),t+i*.012,bar*.6,v*.8)));(k==='calm'?[0,1,2,3].flatMap(x=>[x,x+.5]):P0).forEach((x,i)=>b(x,t=>ld(hz(top[[0,2,1,2,q.length-1,1,2,1][i%8]%top.length]),t,bt*1.2,v*(i?.62:.8))));if(L&&k==='warm')b(2,t=>[N[1],N[2]].forEach(m=>ld(hz(m),t,bt*1.4,.45)))}
  else if(s.lead==='ep'){[0,1.75].forEach((x,i)=>b(x,t=>N.forEach((m,j)=>ld(hz(m),t+j*.01,bt*(i?1.6:1.4),.5))));if(L)[2.5,3,3.5].forEach((x,i)=>b(x,t=>ld(hz(top[(n+i*2)%top.length]),t,bt,.42)))}
  else if(s.lead==='mallet')[0,.75,1.5,2,2.75,3.5].forEach((x,i)=>b(x,t=>ld(hz(top[[0,1,2,1,2,0][i]]),t,bt,i%3?.7:1)));
  else if(s.lead==='box')[0,.5,1,1.5,2,3].forEach((x,i)=>b(x,t=>ld(hz(top[[0,2,1,2,0,1][(i+n)%6]]),t,bt,i%2?.7:1)));
  else if(s.lead==='uke')[0,1,1.5,2.5,3,3.5].forEach((x,i)=>b(x,t=>N.concat(top[0]).forEach((m,j,A)=>ld(hz(m),t+(i%2?A.length-1-j:j)*.014,bt,i%3?.5:.75))));
  else if(s.lead==='oud'){const PH=[[0,4,2,1,0,2,3],[4,5,4,3,2,1,2],[7,5,4,3,4,2,1],[3,2,1,2,1,0,0]][n%4];(k==='ramadan'?[0,1,1.5,2,3]:[0,.75,1.5,2,2.5,3,3.5]).forEach((x,i)=>b(x,t=>ld(hz(key+12+s.sc[PH[i]]),t,bt,i?.75:1)));if(L)b(0,t=>N.forEach((m,j)=>ld(hz(m),t+j*.012,bt,.3)))}
  else if(s.lead==='strings')for(let i=0;i<8;i++)b(i/2,t=>ld(hz(N[[0,0,2,0,1,0,2,1][i]%N.length]),t,.3,(i%4?.7:1)*(L?1:.7)));
  else for(let i=0;i<(L?16:8);i++){const x=L?i/4:i/2;b(x,t=>ld(hz(top[[0,1,2,1][i%4]]+(i%8===6?12:0)),t,.3,i%4?.55:.9))}
  /* لحن بسيط فوق في الختام */
  if(L===2&&!s.sc)[[0,2],[1.5,1],[2,2],[3,0]].forEach(([x,i])=>b(x,t=>I[['strings','uke','oud'].includes(s.lead)?'piano':s.lead](hz(top[i%top.length]+12),t,bt*1.3,.5)));
  const f=hz(ro-12<33?ro:ro-12);if(L||n%2===0||s.bass==='long'){if(s.bass==='long'||!L)b(0,t=>bass(f,t,len*.85,.8));else if(s.bass==='drive')for(let i=0;i<8;i++)b(i/2,t=>bass(i%2?f*2:f,t,bt*.36,i%2?.55:.85));else if(s.bass==='pulse')for(let i=0;i<16;i++)i%4&&b(i/4,t=>bass(f,t,bt*.18,.75));else if(s.bass==='bounce')[0,1.5,2,3].forEach((x,i)=>b(x,t=>bass(i%2?f*1.4983:f,t,bt*.4,.9)));else[0,1.5,2.5].forEach((x,i)=>b(x,t=>bass(i===2?f*1.4983:f,t,bt*(i?.8:1.3),.85)))}
  const X=(a,fn,v)=>a.forEach(x=>b(x,t=>fn(t,v)));
  if(!L){if(s.sc)X([0],dum,.6);else if(s.drum!=='air')X([0],kick,.55);if(['four','snap'].includes(s.drum))X([1,3],snap,.35);return}
  if(s.drum==='maqsum'){X([0,2],dum,.95);X([.5,1.5,3],tak,.75);X([.25,1,2.5,3.5,3.75],tak,.25);X([1,3],clap,.25)}
  else if(s.drum==='daf'){X([0,2.5],dum,.6);X([1,3],tak,.3);X([1.5,3.5],tak,.16)}
  else if(s.drum==='four'){X([0,1,2,3],kick,.95);X([1,3],clap,.7);X([.5,1.5,2.5,3.5],hat,1);X([.25,1.25,2.25,3.25],hat,.4)}
  else if(s.drum==='soft'){X([0,2],kick,.78);X([2.5],kick,.4);X([1,3],clap,.42);X([0,.5,1,1.5,2,2.5,3,3.5],hat,.42)}
  else if(s.drum==='snap'){X([0,1.5,2],kick,.7);X([1,3],snap,.75);X([.5,1.5,2.5,3.5],hat,.45)}
  else if(s.drum==='lofi'){X([0,1.75,2],kick,.75);X([1,3],snare,.6);[0,.56,1,1.56,2,2.56,3,3.56].forEach((x,i)=>b(x,t=>hat(t,i%2?.35:.55)))}
  else if(s.drum==='big'){X([0],t=>{tom(t,55,1);kick(t,.8)},1);[1.5,2,3.5].forEach((x,i)=>b(x,t=>tom(t,[82,65,98][i],.75)));X([3],snare,.5)}
  else X([0],kick,.4)};
 /* كل ميزان بيتجهز قبل وقته بشوية، بدل ما آلاف النغمات تتحسب من أول ثانية (أسرع كتير على الموبايل) */
 const ev=[];const run=(from,to,L0)=>{let n=0;for(let T=from;T<Math.min(to,end)-.05;T+=bar,n++){const q=n;ev.push([T,()=>one(T,q,L0===2?2:T>=A1-bt*1.01||!A1?1:0,Math.min(to,end))])}};
 if(E>2){run(0,E,0);ev.push([Math.max(0,E-bar/2-.1),()=>{rise(Math.max(0,E-bar/2),Math.min(E,bar/2)-.03,k==='calm'?.5:1);if(!['air','lofi','daf'].includes(s.drum))for(let i=0;i<4;i++){const t=E-bt+i*bt/4;(s.sc?x=>tak(x,.25+i*.18):s.drum==='big'?x=>tom(x,70+i*14,.5+i*.12):x=>snare(x,.2+i*.14))(t)}crash(E,k==='calm'?.5:1);if(s.sc)dum(E,.9);else kick(E,.9)}]);run(E,D,2)}else run(0,D,0);
 /* قفلة: أكورد أخير بيسيب صداه */
 ev.push([end,()=>{const N=[key+12,key+16,key+19,key+24],m=s.ch[0][1]===mi?[key+21-12,key+24-12,key+28-12,key+21]:N;m.forEach((x,i)=>I.piano(hz(x),end+i*.014,1.6,.95));pad(m.slice(0,3),end,Math.max(.3,D-end-.3),.045);bass(hz(m[0]-24<33?m[0]-12:m[0]-24),end,1.1,.9);if(s.drum!=='air')kick(end,.8);crash(end,.6)}]);
 /* همسة نور عند كل قطع في النص */
 cuts.slice(1,-1).forEach(t=>{if(t<D)ev.push([t,()=>crash(t,.32)])});
 ev.sort((a,b)=>a[0]-b[0]);{const G={};ev.forEach(([t,f])=>{const w=Math.floor(Math.max(0,t-.3)*2)/2;(G[w]=G[w]||[]).push(f)});Object.keys(G).map(Number).sort((a,b)=>a-b).forEach(w=>{if(w<=0||!c.suspend)G[w].forEach(f=>f());else c.suspend(w).then(()=>{G[w].forEach(f=>f());c.resume()})})}
 const B=await c.startRendering();let pk=0;for(let q=0;q<2;q++){const d=B.getChannelData(q);for(let i=0;i<d.length;i++){const v=Math.abs(d[i]);if(v>pk)pk=v}}let e=0,n0=0;{const d=B.getChannelData(0),x=B.getChannelData(1);for(let i=0;i<d.length;i+=3){e+=d[i]*d[i]+x[i]*x[i];n0+=2}}
 /* مستوى إعلان ثابت لكل الأنواع، وتنعيم للقمم بدل القص */
 if(pk>0){const g=Math.min(.17/Math.sqrt(e/n0+1e-9),2.6/pk),T=.6;for(let q=0;q<2;q++){const d=B.getChannelData(q);for(let i=0;i<d.length;i++){const v=d[i]*g,a=Math.abs(v);d[i]=a<=T?v:Math.sign(v)*(T+.33*Math.tanh((a-T)/.33))}}}B._bt=bt;return B}

let last=null,wait=null,wk='';
const now=()=>{const k=P.audio.music;if(AU.music||!ST[k]||!P.scenes.length)return null;const cuts=P.scenes.map((s,i)=>+startOf(i).toFixed(2));return{k,D:total(),cuts,seed:P.audio.seed,id:[k,total().toFixed(2),cuts.join(),P.audio.seed].join('|')}};
/* بيجهّز الموسيقى للإعلان الحالي (بيرجع فورًا لو جاهزة) */
function ready(){const n=now();if(!n)return Promise.resolve(null);if(last&&last.id===n.id)return Promise.resolve(last.b);if(wait&&wk===n.id)return wait;wk=n.id;return wait=compose(n.k,n.D,n.cuts,n.seed).then(b=>{last={id:n.id,b};if(wk===n.id)wait=null;return b}).catch(e=>{console.warn('music',e);if(wk===n.id)wait=null;return null})}
const buf=()=>{const n=now();return n&&last&&last.id===n.id?last.b:null};
/* الأنسب للنشاط */
function rank(){const t=[P.biz,P.idea,P.tone].join(' '),S={},add=(k,n,w)=>{S[k]=S[k]||{k,s:0,w:[]};S[k].s+=n;if(w&&!S[k].w.includes(w))S[k].w.push(w)};
 if(/رمضان|عيد|سحور|فطار|كعك|حج|عمرة|مولد/.test(t))add('ramadan',9,'الإعلان مرتبط بموسم ديني');if(/أطفال|اطفال|حضانة|لعب أطفال|طفلك|ابنك|بنتك/.test(t))add('kids',7,'الكلام موجّه للأطفال وأهلهم');
 if(window.ADM_ART&&ADM_ART.med()){add('warm',6,'نشاط طبي محتاج طمأنينة وثقة');add('calm',3.5,'هادية ومناسبة لمكان طبي');add('trust',3,'بتدي إحساس بالخبرة')}
 if(/عطر|عطور|برفان|دهب|مجوهرات|فخم|فاخر/.test(t)){add('lux',7,'منتج فاخر محتاج إيقاع بطيء');add('calm',4,'هادية وراقية')}if(/شقق|عقار|محامي|محاسب|شركة|استشار/.test(t)){add('trust',6,'النشاط محتاج صوت واثق');add('warm',3,'قريبة ومتفائلة')}
 if(/مطعم|كشري|مشويات|كباب|حواوشي|كبدة|فطير|بلدي|شرقي/.test(t)){add('orient',6,'أكل ونكهة مصرية');add('fun',4,'خفيفة وتفتح النفس')}if(/كافيه|قهوة|كتب|مكتبة/.test(t))add('groove',6,'رايقة زي جو المكان');if(/جيم|رياض|كورة|تمرين/.test(t)){add('energetic',7,'محتاج طاقة');add('epic',3,'قوة وتحدي')}
 if(/برمج|تطبيق|تقني|موبايلات|كمبيوتر|ذكاء/.test(t))add('tech',6,'منتج تقني');if(/سفر|سياحة|مصيف|ملابس|أزياء|فستان/.test(t))add('happy',5,'منتج مبهج وصيفي');if(/خصم|عرض|عروض|تخفيض|٪|%/.test(t)){add('energetic',3,'عرض محتاج استعجال');add('happy',2.5,'عرض مبهج')}
 if(P.motion==='hot')add('energetic',2.5,'حركة الإعلان سريعة');if(P.motion==='calm')add('calm',2.5,'حركة الإعلان هادية');const d=(P.pro||{}).d;if(d==='noir')add('lux',2,'أسلوب ليل سينمائي');if(d==='girih')add('orient',2.5,'أسلوب الزخرفة الشرقي');if(d==='paper')add('happy',1.5,'أسلوب ورق مرح');if(d==='swiss')add('energetic',1.5,'أسلوب بوستر جريء');
 if(/كوميدي/.test(P.tone||''))add('fun',4,'نبرة كوميدية');if(/فخم/.test(P.tone||''))add('lux',2,'نبرة فخمة');if(/حماسي/.test(P.tone||''))add('energetic',1.5,'نبرة حماسية');add('warm',1.6,'اختيار آمن مع أي نشاط');add('happy',1.2,'خفيفة ومبهجة');add('trust',1,'ثابتة ومحترفة');return Object.values(S).sort((a,b)=>b.s-a.s).slice(0,3)}
const best=()=>rank()[0].k;
/* التشغيل: لو الموسيقى لسه بتتجهز، استنى لحظة وبعدها شغّل */
const _pf=playFrom;playFrom=function(t0,o={}){if(o._m||!now()||buf())return _pf(t0,o);const b=$('play'),n=b.textContent;b.textContent='🎵 بجهّز الموسيقى…';let went=false;const go=()=>{if(went)return;went=true;b.textContent=n;_pf(t0,Object.assign({},o,{_m:1}))};ready().then(go);setTimeout(go,9000)};
let tm=0;const pre=()=>{clearTimeout(tm);tm=setTimeout(()=>{if(!playing&&!document.hidden)ready()},1200)};const _sv=save;save=function(){const r=_sv.apply(this,arguments);if(now()&&!buf())pre();return r};
/* ===== 🎵 المكتبة ===== */
let pv=null;const hush=()=>{if(pv){try{pv.n.stop()}catch(e){}pv.b.textContent='▶ اسمع';pv=null}};const PC={};
async function hear(k,b){const same=pv&&pv.k===k;hush();if(same)return;if(playing)stopPlay();const a=audioCtx();if(!a)return;b.textContent='⏳';const B=PC[k]||(PC[k]=await compose(k,11,[0,2.5,8],P.audio.seed));if(!b.isConnected)return;hush();const n=a.createBufferSource(),g=a.createGain();n.buffer=B;g.gain.value=.55;n.connect(g);g.connect(a.destination);n.start();b.textContent='■ وقف';pv={k,n,b};n.onended=()=>{if(pv&&pv.n===n){b.textContent='▶ اسمع';pv=null}}}
function use(k){hush();const a=P.audio;pushUndo();a.auto=false;a.music=k;if(a.mv<.3)a.mv=.48;$('aMusic').value=k;$('aMv').value=Math.round(a.mv*100);save();$('modalBg').classList.remove('open');toast(AU.music?'اختارت «'+ST[k].n+'»، بس الموسيقى اللي رفعتها هي اللي شغالة. شيلها الأول من تبويب الصوت.':'اتحطت موسيقى «'+ST[k].n+'» ✓ دوس «تشغيل» تسمعها مع الإعلان',4500)}
function lib(){openModal('🎵 مكتبة الموسيقى',body=>{const R=rank(),top=R[0],on=P.audio.music,row=(k,why,star)=>`<div style="border:1px solid ${star?'var(--gold)':on===k&&!AU.music?'var(--green)':'var(--line)'};border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:7px"><div style="font-weight:800">${star?'🎬 المخرج يرشّح: ':''}${ST[k].n}${on===k&&!AU.music?' ✅':''}</div><div class="m">${why}</div><div style="display:flex;gap:7px"><button class="sm" data-hr="${k}" style="flex:1">▶ اسمع</button><button class="sm${star?' pri':''}" data-us="${k}" style="flex:1">استخدمها</button></div></div>`;
 body.innerHTML='<div style="display:flex;flex-direction:column;gap:8px">'+row(top.k,'السبب: '+top.w.slice(0,2).join('، و')+'.',1)+R.slice(1).map(r=>row(r.k,'بديل: '+r.w[0]+'.')).join('')+'<h3>كل الأنواع</h3>'+K.filter(k=>!R.some(r=>r.k===k)).map(k=>row(k,TXT[k][0]+'.')).join('')+`<h3>موسيقى مسجّلة من مكتبات حرة</h3><div class="note">دي عازفين حقيقيين، وأغنى من موسيقى الماكينة. نزّل المقطع وارجع استورده. راجع ترخيص كل مقطع قبل النشر.</div><div class="grid2"><a class="btnl" style="text-align:center" target="_blank" rel="noopener" href="https://pixabay.com/music/search/${encodeURIComponent(TXT[top.k][1])}/">Pixabay</a><a class="btnl" style="text-align:center" target="_blank" rel="noopener" href="https://mixkit.co/free-stock-music/">Mixkit</a></div><button data-im>📥 استورد موسيقى من الموبايل</button></div>`;
 body.querySelectorAll('[data-hr]').forEach(b=>b.onclick=()=>hear(b.dataset.hr,b));body.querySelectorAll('[data-us]').forEach(b=>b.onclick=()=>use(b.dataset.us));body.querySelector('[data-im]').onclick=()=>{hush();$('modalBg').classList.remove('open');$('aMusicFile').click()}});
 const w=setInterval(()=>{if(!$('modalBg').classList.contains('open')){hush();clearInterval(w)}},400)}
window.ADM_MUS={ST,K,TXT,ready,buf,best,rank,lib,compose};
})();
