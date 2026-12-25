/* seam.js — قراية كادرات الفيديو، واتجاه الحركة، وأنسب نقطة قص بين فيديوهين. بيستخدمه فريق الإخراج والمونتاج */
(function(){
const C=CORE;
function openV(blob){return new Promise((ok,no)=>{const v=document.createElement('video'),u=URL.createObjectURL(blob),t=setTimeout(()=>no(new Error('الفيديو ما اتفتحش')),12000);v.muted=true;v.playsInline=true;v.preload='auto';v._u=u;v.onerror=()=>{clearTimeout(t);URL.revokeObjectURL(u);no(new Error('الموبايل مش قادر يفتح الفيديو ده'))};v.onloadeddata=()=>{clearTimeout(t);isFinite(v.duration)&&v.duration>0?ok(v):no(new Error('مدة الفيديو مش مقروءة'))};v.src=u})}
const closeV=v=>{v.removeAttribute('src');v.load();URL.revokeObjectURL(v._u)};
const seek=(v,t)=>new Promise((ok,no)=>{t=Math.max(0,Math.min(v.duration-.04,t));const m=setTimeout(()=>no(new Error('الفيديو وقف أثناء القراءة')),6000),f=()=>{clearTimeout(m);v.onseeked=null;ok()};if(Math.abs(v.currentTime-t)<.002&&v.readyState>=2)return f();v.onseeked=f;v.currentTime=t});
const draw=(v,w)=>{const k=w/v.videoWidth,c=document.createElement('canvas');c.width=w;c.height=Math.round(v.videoHeight*k);c.getContext('2d',{willReadFrequently:true}).drawImage(v,0,0,c.width,c.height);return c};
const GW=96;
function gray(c){const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,g=new Float32Array(c.width*c.height);let r=0,gr=0,b=0;for(let i=0,k=0;k<g.length;i+=4,k++){g[k]=.3*d[i]+.59*d[i+1]+.11*d[i+2];r+=d[i];gr+=d[i+1];b+=d[i+2]}const n=g.length;return {g,w:c.width,h:c.height,rgb:[r/n,gr/n,b/n]}}
/* اتجاه وسرعة الحركة الغالبة بين كادرين: مطابقة مربعات على الأجزاء اللي اتغيّرت بس */
function flow(A,B,dt){const W=A.w,H=A.h,K=8,M=9,X=[],Y=[];for(let y=0;y+K<=H;y+=K)for(let x=0;x+K<=W;x+=K){let d=0,mi=255,ma=0;for(let j=0;j<K;j++)for(let i=0;i<K;i++){const q=(y+j)*W+x+i,a=A.g[q];d+=Math.abs(a-B.g[q]);if(a<mi)mi=a;if(a>ma)ma=a}
  if(d/64<5||ma-mi<14)continue;let best=1e9,bx=0,by=0;for(let v=-3;v<=3;v++)for(let u=-M;u<=M;u++){if(x+u<0||y+v<0||x+u+K>W||y+v+K>H)continue;let c=0;for(let j=0;j<K&&c<best;j++)for(let i=0;i<K;i++)c+=Math.abs(A.g[(y+j)*W+x+i]-B.g[(y+v+j)*W+x+u+i]);c+=(Math.abs(u)+Math.abs(v))*4;if(c<best){best=c;bx=u;by=v}}
  if(best<d*.7){X.push(bx);Y.push(by)}}
 const md=a=>{if(!a.length)return 0;a=[...a].sort((p,q)=>p-q);return a[a.length>>1]};return {x:md(X)/W/dt,y:md(Y)/H/dt,n:X.length}}
async function strip(v,from,to,st){const o=[];for(let t=from;t<=to+1e-6;t+=st){await seek(v,t);const c=draw(v,GW);o.push(Object.assign(gray(c),{t}))}for(let k=0;k<o.length;k++){const a=k?o[k-1]:o[0],b=k?o[k]:o[1]||o[0];o[k].m=flow(a,b,st)}return o}
const rgbD=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const mv=m=>{const q=Math.hypot(m.x,m.y);return m.n<2||q<.06?'ثابتة تقريبًا':(Math.abs(m.x)>=Math.abs(m.y)?(m.x>0?'رايحة يمين الشاشة':'رايحة شمال الشاشة'):(m.y>0?'نازلة لتحت':'طالعة لفوق'))+(q>.6?' بسرعة':q>.25?' بسرعة متوسطة':' ببطء')};
const avg=(L)=>{const G=L.filter(x=>x.m.n>=2);if(!G.length)return {x:0,y:0,n:0};const md=k=>{const a=G.map(x=>x.m[k]).sort((p,q)=>p-q);return a[a.length>>1]};return {x:md('x'),y:md('y'),n:G.length*2}};
/* فحص وصلة: آخر ثانية ونص من الأول مع أول ثانية ونص من التاني، وأنسب نقطة قص */
C.seamCheck=async function(ba,bb){const a=await openV(ba);let b;try{b=await openV(bb)}catch(e){closeV(a);throw e}try{const st=.125,wa=Math.min(1.5,a.duration*.45),wb=Math.min(1.5,b.duration*.45),ea=a.duration-.06;
 const A=await strip(a,ea-wa,ea,st),B=await strip(b,0,wb,st),mA=avg(A.slice(-5)),mB=avg(B.slice(0,5)),qa=Math.hypot(mA.x,mA.y),qb=Math.hypot(mB.x,mB.y),sA=mA.n<2||qa<.06,sB=mB.n<2||qb<.06,cos=qa&&qb?(mA.x*mB.x+mA.y*mB.y)/qa/qb:0,col=rgbD(A[A.length-1].rgb,B[0].rgb);
 let lv='ok',t='الحركة مكمّلة في نفس الاتجاه',fix='';
 if(sA&&sB){t='الاتنين ثابتين عند الوصلة، فالقطع عادي'}
 else if(sA!==sB){lv='mid';t=sB?'الأولى بتتحرك والتانية بادئة من السكون':'الأولى خلصت على سكون والتانية بادئة بحركة';fix=sB?'قص من بداية التانية لحد ما الحركة تشتغل، أو ولّدها تاني وهي بادئة من نص الحركة.':'قص آخر الأولى قبل ما الحركة تقف.'}
 else if(cos<-.3){lv='bad';t='الاتجاه معكوس: '+mv(mA)+'، وبعدها '+mv(mB);fix='ولّد التانية والكاميرا على نفس ناحية الحركة. قلب الصورة أفقيًا في المونتاج ينفع بس لو مفيش كتابة ولا قلب في الهدوم أو المكان.'}
 else if(cos<.5){lv='mid';t='الاتجاه بيتغيّر: '+mv(mA)+'، وبعدها '+mv(mB);fix='قص في أسرع لحظة، أو حط بينهم لقطة قريبة على تفصيلة.'}
 else if(Math.max(qa,qb)>2.2*Math.min(qa,qb)){lv='mid';t='نفس الاتجاه بس السرعة مختلفة';fix=(qa>qb?'سرّع بداية التانية':'بطّأ بداية التانية')+' شوية في المونتاج.'}
 const cl=col>38;if(cl){if(lv==='ok')lv='mid';fix+=(fix?' ':'')+'الإضاءة أو اللون مختلفين: وحّدهم في المونتاج.'}
 let best=null;A.forEach(x=>B.forEach(y=>{if(x===A[0])return;const dm=Math.hypot(x.m.x-y.m.x,x.m.y-y.m.y),still=(x.m.n<2||y.m.n<2)&&!(sA&&sB)?.5:0,c=dm+still+rgbD(x.rgb,y.rgb)/160+(ea-x.t)*.12+y.t*.12;if(!best||c<best.c)best={c,a:x.t,b:y.t}}));
 await seek(a,ea);const ia=draw(a,240).toDataURL('image/jpeg',.75);await seek(b,0);const ib=draw(b,240).toDataURL('image/jpeg',.75);
 return {lv,t,fix,col:Math.round(col),cl,ma:mv(mA),mb:mv(mB),ia,ib,cutA:Math.round(best.a*100)/100,cutB:Math.round(best.b*100)/100,da:a.duration,db:b.duration}}finally{closeV(a);closeV(b)}};
C.vk={openV,closeV,seek,draw,gray,GW};
})();
