/* exact.js — 📐 الزاوية المظبوطة: المجسم يصوّر الكادر، ومعاه خريطة عمق من نفس الكاميرا، وأمر بيقول للذكاء «لبّس بس وما تحركش حاجة».
   ولما الصورة ترجع: حدود المجسم بتتحط فوقها وبيتقاس قد إيه ركبت. كله على الموبايل ومن غير نت. */
window.EXACT=(function(){
const MAXD=60;let TM=null;
const mk=T=>TM||(TM=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:'varying float vz;void main(){\n#include <begin_vertex>\n#include <project_vertex>\nvz=-mvPosition.z;}',fragmentShader:`varying float vz;void main(){float d=clamp(vz/${MAXD}.,0.,1.)*65535.;float h=floor(d/256.);gl_FragColor=vec4(h/255.,(d-h*256.)/255.,0.,1.);}`}));
const flat=o=>{if(o.isSprite||o.isLine||o.isLineSegments||o.isPoints)return true;if(!o.isMesh)return false;const m=Array.isArray(o.material)?o.material[0]:o.material;return !m||m.isShaderMaterial||m.transparent||m.depthWrite===false};
/* المسافة الحقيقية بالمتر لكل نقطة في الكادر */
function raw({T,R,scene,cam,w,h}){const hid=[];scene.traverse(o=>{if(o.visible&&flat(o)){hid.push(o);o.visible=false}});const rt=new T.WebGLRenderTarget(w,h,{minFilter:T.NearestFilter,magFilter:T.NearestFilter}),bg=scene.background,ov=scene.overrideMaterial,cc=new T.Color(),ca=R.getClearAlpha(),sh=R.shadowMap.autoUpdate,tone=R.toneMapping,b=new Uint8Array(w*h*4),z=new Float32Array(w*h);R.getClearColor(cc);
 try{scene.background=null;scene.overrideMaterial=mk(T);R.toneMapping=T.NoToneMapping;R.shadowMap.autoUpdate=false;R.setRenderTarget(rt);R.setClearColor(0xffffff,1);R.clear();R.render(scene,cam);R.readRenderTargetPixels(rt,0,0,w,h,b)}
 finally{R.setRenderTarget(null);R.setClearColor(cc,ca);R.toneMapping=tone;R.shadowMap.autoUpdate=sh;scene.background=bg;scene.overrideMaterial=ov;hid.forEach(o=>o.visible=true);rt.dispose()}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=((h-1-y)*w+x)*4;z[y*w+x]=(b[i]*256+b[i+1])/65535*MAXD}return z}
/* القريب فاتح والبعيد غامق، على مدى المكان نفسه */
function gray(z,w,h){const s=[];for(let i=0;i<z.length;i+=37)if(z[i]<MAXD*.98)s.push(z[i]);s.sort((a,b)=>a-b);const lo=s[Math.floor(s.length*.005)]||0,hi=Math.max(lo+.5,s[Math.floor(s.length*.995)]||10),c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),d=g.createImageData(w,h);for(let i=0;i<z.length;i++){const v=z[i]>=MAXD*.98?0:Math.round(18+237*(1-Math.min(1,Math.max(0,(z[i]-lo)/(hi-lo)))));d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=v;d.data[i*4+3]=255}g.putImageData(d,0,0);return c.toDataURL('image/png')}
/* رقم كل قطعة في كل نقطة: عشان نعرف حدودها ومكانها في الكادر بالظبط، حتى لو مفرودة على الأرض */
function ids({T,R,scene,cam,w,h}){const hid=[],sw=[],keys=[],mats={},B=scene.background,rt=new T.WebGLRenderTarget(w,h,{minFilter:T.NearestFilter,magFilter:T.NearestFilter}),b=new Uint8Array(w*h*4),out=new Uint8Array(w*h),cc=new T.Color(),ca=R.getClearAlpha(),sh=R.shadowMap.autoUpdate,tone=R.toneMapping;R.getClearColor(cc);
 const M=n=>mats[n]||(mats[n]=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{n:{value:n/255}},vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float n;void main(){gl_FragColor=vec4(n,0.,0.,1.);}'}));
 const go=(o,n)=>{if(o.userData&&o.userData.pid!=null){let i=keys.indexOf(o.userData.pid);if(i<0){keys.push(o.userData.pid);i=keys.length-1}n=Math.min(250,i+1)}if(o.visible&&(flat(o)||o.isInstancedMesh)){hid.push(o);o.visible=false}else if(o.isMesh&&o.visible){sw.push([o,o.material]);o.material=M(n)}o.children.forEach(c=>go(c,n))};
 try{go(scene,0);scene.background=null;R.toneMapping=T.NoToneMapping;R.shadowMap.autoUpdate=false;R.setRenderTarget(rt);R.setClearColor(0,1);R.clear();R.render(scene,cam);R.readRenderTargetPixels(rt,0,0,w,h,b)}
 finally{R.setRenderTarget(null);R.setClearColor(cc,ca);R.toneMapping=tone;R.shadowMap.autoUpdate=sh;scene.background=B;sw.forEach(([o,m])=>o.material=m);hid.forEach(o=>o.visible=true);rt.dispose();Object.values(mats).forEach(m=>m.dispose())}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)out[y*w+x]=b[((h-1-y)*w+x)*4];return {id:out,keys}}
/* حدود القطع، ومعاها أركان الحيطان والسقف */
function edges(z,I,w,h){const W=360,H=Math.round(W*h/w),q=new Float32Array(W*H),n=new Uint8Array(W*H),e=new Uint8Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=Math.min(h-1,Math.floor((y+.5)*h/H))*w+Math.min(w-1,Math.floor((x+.5)*w/W));q[y*W+x]=1/Math.max(.05,z[i]);n[y*W+x]=I.id[i]}
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(n[i]!==n[i+1]||n[i]!==n[i+W]){e[i]=1;continue}if(n[i])continue;const a=Math.abs(q[i-1]+q[i+1]-2*q[i]),b=Math.abs(q[i-W]+q[i+W]-2*q[i]);if(Math.max(a,b)>q[i]*.022)e[i]=1}return {e,W,H}}
const load=u=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=u});
/* بيقص الصورة الراجعة على نفس نسبة الكادر */
async function fit(u,ratio,W){const im=await load(u),c=document.createElement('canvas');c.width=W;c.height=Math.round(W/ratio);const k=Math.max(c.width/im.width,c.height/im.height),w=im.width*k,h=im.height*k;c.getContext('2d').drawImage(im,(c.width-w)/2,(c.height-h)/2,w,h);return {c,r0:im.width/im.height}}
/* قد إيه حدود المجسم ليها حدود في الصورة: مقارنة بنفس الحدود وهي مزحزحة، عشان الصورة المليانة تفاصيل ما تضحكش على القياس */
function grad(c,W,H){const t=document.createElement('canvas');t.width=W;t.height=H;const g=t.getContext('2d');g.filter='blur(.6px)';g.drawImage(c,0,0,W,H);const d=g.getImageData(0,0,W,H).data,o=new Float32Array(W*H);for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=(y*W+x)*4;let m=0;for(let k=0;k<3;k++)m=Math.max(m,Math.hypot(d[i+4+k]-d[i-4+k],d[i+W*4+k]-d[i-W*4+k]));o[y*W+x]=m}
 /* أعلى نقطة في الجيران: سماح بكسلين */
 const n=new Float32Array(W*H);for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){let m=0;for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)m=Math.max(m,o[(y+a)*W+x+b]);n[y*W+x]=m}return n}
/* حد مش باين في المجسم نفسه (أبيض على أبيض) ما ينفعش نحاسب الصورة عليه */
function clean(E,c){const g=grad(c,E.W,E.H);for(let i=0;i<E.e.length;i++)if(E.e[i]&&g[i]<26)E.e[i]=0;return E}
function match(E,c){const {e,W,H}=E,g=grad(c,W,H),P=[];for(let y=4;y<H-4;y++)for(let x=4;x<W-4;x++)if(e[y*W+x])P.push([x,y]);const sc=(dx,dy,F)=>{let s=0,n=0;for(const[x,y]of P){if(F&&!F(x,y))continue;const a=x+dx,b=y+dy;if(a<3||b<3||a>=W-3||b>=H-3)continue;s+=Math.min(1,g[b*W+a]/60);n++}return n?s/n:0},off=F=>{const L=[[14,0],[-14,0],[0,14],[0,-14],[11,11],[-11,-11],[11,-11],[-11,11]].map(([a,b])=>sc(a,b,F));return L.reduce((a,b)=>a+b)/L.length},rel=F=>{const a=sc(0,0,F),b=off(F);return (a-b)/Math.max(.12,1-b)};
 const bad=[],C3=3,all=rel();for(let r=0;r<C3;r++)for(let k=0;k<C3;k++){const F=(x,y)=>Math.floor(x*C3/W)===k&&Math.floor(y*C3/H)===r,n=P.filter(p=>F(...p)).length;if(n<40)continue;const v=rel(F);if(v<Math.max(.22,all*.55))bad.push([k,r,v])}return {score:all,bad}}
/* إيه اللي باين في الكادر وفين: بعدّ نقط كل قطعة */
function list({z,I,w,h,props}){const A=I.keys.map(()=>[0,0,0,0,new Array(9).fill(0)]);for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){const i=y*w+x,k=I.id[i];if(!k||!A[k-1])continue;const a=A[k-1];a[0]++;a[1]+=x;a[2]+=y;a[3]+=z[i];a[4][Math.floor(y*3/h)*3+Math.floor(x*3/w)]++}const o=[],min=w*h/4*.0012;A.forEach((a,i)=>{const p=(props||[]).find(q=>q.id===I.keys[i]);if(p&&a[0]>min)o.push({n:p.n,en:p.en,x:a[1]/a[0]/w,y:a[2]/a[0]/h,z:a[3]/a[0],q:a[4].map(v=>v/a[0])})});return o.sort((a,b)=>a.x-b.x)}
const zone=(x,y)=>(y<.34?'top ':y>.67?'bottom ':'middle ')+(x<.34?'left':x>.67?'right':'center'),ZA=(k,r)=>['فوق','في النص','تحت'][r]+' '+['شمال','في الوسط','يمين'][k];
function group(L){const o=[];for(const q of L){const g=o.find(a=>a.n===q.n&&Math.abs(a.X-q.x)<.4);if(g){g.c++;g.X=(g.X*(g.c-1)+q.x)/g.c}else o.push({n:q.n,en:q.en,c:1,X:q.x,y:q.y,z:q.z})}return o.slice(0,22).map(g=>`- ${g.en&&g.en!==g.n?g.en+' ('+g.n+')':g.n}${g.c>1?' x'+g.c:''}: ${zone(g.X,g.y)} of the frame, about ${g.z.toFixed(1)} m from the camera`).join('\n')}
const LT={day:'soft natural daylight plus the ceiling lights that are on',golden:'warm low sunset light from the openings plus warm interior lamps',night:'night outside, warm interior lamps only',fluor:'cool white fluorescent ceiling light, night outside',rain:'overcast rainy daylight, soft and grey',horror:'very dark, weak cold light, deep shadows'};
function prompt({ratio,items,look,light,name,photos,extra}){return `TASK: Turn Image 1 into ONE photorealistic photograph of this place, ${ratio} format. Image 1 is an exact 3D model render. This is a re-texturing job, not a redesign.

ATTACHED IMAGES
Image 1: render of the 3D model from the final camera. It is the ONLY source for camera position, angle, lens, perspective, and for the place, size and number of every object.
Image 2: depth map of exactly the same frame (white = near, black = far). It confirms the distances and shapes in Image 1. It must not appear in the result.${photos?`\nImage 3${photos>1?' to '+(2+photos):''}: real photo${photos>1?'s':''} of the same place. Take only materials, colors, product style, sign design and light mood from ${photos>1?'them':'it'}. Ignore ${photos>1?'their':'its'} camera angle.`:''}

LOCKED, DO NOT CHANGE
- The camera, the crop and the vanishing points: every wall line, shelf edge, counter edge and door frame stays on the same pixels as in Image 1.
- Every object stays in its place with the same size, orientation and count. Nothing added, removed, moved, mirrored or merged.
- Walls, doors, windows and ceiling grid stay where they are.

VISIBLE OBJECTS (measured from the model, left to right)
${items||'- as shown in Image 1'}

CHANGE ONLY
- Replace the simple 3D surfaces with real materials, real products on the shelves, real glass, real fabric, soft real shadows and reflections.
- Light: ${light}.
- Look: ${look||'as in the real photos'}.
${extra?'- Director note (Arabic, apply it only if it does not move anything): '+extra+'\n':''}
RULES: one single image, no collage, no text, labels or watermark that is not in the photos, no people unless they are in Image 1. If anything conflicts with Image 1, Image 1 wins. Before you finish, compare your image with Image 1 and correct every object that moved.`}
const fixP=(ratio,bad,L)=>`The attached Image 1 is the exact 3D model frame, Image 2 is its depth map, and Image 3 is the picture you made. Correct Image 3 so that its geometry matches Image 1 exactly, ${ratio} format. Keep the materials, colors and light of Image 3.
Areas that do not line up:
${bad.map(([k,r])=>{const q=L.filter(o=>o.q&&o.q[r*3+k]>.08).sort((a,b)=>b.q[r*3+k]-a.q[r*3+k]).map(o=>o.en&&o.en!==o.n?o.en+' ('+o.n+')':o.n);return '- '+zone((k+.5)/3,(r+.5)/3)+' of the frame'+(q.length?': '+[...new Set(q)].slice(0,5).join(', '):'')}).join('\n')||'- the whole frame: camera angle and object positions'}
Same camera, same crop, same number of objects. Do not redesign anything. Return one image only.`;
return {clean,raw,gray,ids,edges,fit,match,list,group,prompt,fixP,ZA,LT}})();
