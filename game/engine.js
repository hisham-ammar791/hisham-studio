/* محرك لعبة الإخراج: الشخصيات والمكان والكاميرا، وكل حاجة محسوبة من الوقت فبتطلع نفسها في كل إعادة.
   المكان بيتقري من مجسم الاستوديو {rooms,props,customs}. الحركات من Quaternius Universal Animation Library (CC0) */
const THREE=window.THREE,{GLTFLoader,clone,mergeBufferGeometries}=window.GAMELIB;
import BASE from './props.js';
import {VERBS,camDur} from './verbs.js';
for(const k in BASE)DOLL.PROPS[k]??=BASE[k];
THREE.ColorManagement.enabled=true;
const V=(x,y,z)=>new THREE.Vector3(x,y,z), cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), sm=v=>{v=cl(v);return v*v*(3-2*v)};
const angLerp=(a,b,k)=>{let d=(b-a)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;return a+d*k};

/* ---------- المكان: بيتقري من مجسم الاستوديو {rooms,props,customs} ---------- */
export let L=null;const G=.1,PAD=.25;let grid,GX,GZ,NX,NZ,BL=[],dyn=null;const inDyn=(x,z)=>!!dyn&&dyn.some(d=>Math.hypot(x-d[0],z-d[1])<d[2]);
const DEG=Math.PI/180,spec=(M,p)=>{const c=(M.customs||{})[p.type]||{},b=DOLL.PROPS[c.base||p.type]||{};return{w:.5,h:.5,d:.5,...b,...c,k:c.base||p.type}};
/* نقطة بالنسبة للكاونتر: s بطوله، وn ناحية الزباين */
const W=(s,n)=>[L.C[0]+L.s[0]*s+L.n[0]*n,L.C[1]+L.s[1]*s+L.n[1]*n],toL=(x,z)=>[(x-L.C[0])*L.s[0]+(z-L.C[1])*L.s[1],(x-L.C[0])*L.n[0]+(z-L.C[1])*L.n[1]];
export function setPlace(M){
  const rooms=M.rooms,P=(M.props||[]).filter(p=>!p.on),X0=Math.min(...rooms.map(r=>r.x-r.w/2)),X1=Math.max(...rooms.map(r=>r.x+r.w/2)),Z0=Math.min(...rooms.map(r=>r.z-r.d/2)),Z1=Math.max(...rooms.map(r=>r.z+r.d/2));
  GX=X0-3;GZ=Z0-3;NX=Math.ceil((X1-X0+6)/G)+1;NZ=Math.ceil((Z1-Z0+6)/G)+1;grid=new Uint8Array(NX*NZ);BL=[];
  const fill=(x0,x1,z0,z1,v,pad)=>{for(let j=Math.max(0,Math.ceil((z0-pad-GZ)/G));j<=Math.min(NZ-1,(z1+pad-GZ)/G);j++)for(let i=Math.max(0,Math.ceil((x0-pad-GX)/G));i<=Math.min(NX-1,(x1+pad-GX)/G);i++)grid[j*NX+i]=v};
  for(const r of rooms)if(!r.out)for(const s of[-1,1]){fill(r.x-r.w/2,r.x+r.w/2,r.z+s*r.d/2-.05,r.z+s*r.d/2+.05,1,PAD);fill(r.x+s*r.w/2-.05,r.x+s*r.w/2+.05,r.z-r.d/2,r.z+r.d/2,1,PAD)}
  let door=null;for(const r of rooms)for(const o of r.open||[]){if(!/door|gap/.test(o.type))continue;const al=/front|back/.test(o.wall),sg=/front|right/.test(o.wall)?1:-1,x=al?r.x+o.at:r.x+sg*r.w/2,z=al?r.z+sg*r.d/2:r.z+o.at,w=(o.dw||o.w)/2-PAD+.02;
    al?fill(x-w,x+w,z-.35,z+.35,0,0):fill(x-.35,x+.35,z-w,z+w,0,0);
    const n=al?[0,sg]:[sg,0],ox=x+n[0]*.5,oz=z+n[1]*.5,ext=!rooms.some(q=>Math.abs(ox-q.x)<q.w/2&&Math.abs(oz-q.z)<q.d/2),sc=(ext?10:0)+(o.glass?5:0)+o.w;if(!door||sc>door.sc)door={x,z,n,al,sc,w:(o.dw||o.w)}}
  door??={x:rooms[0].x,z:rooms[0].z+rooms[0].d/2-.8,n:[0,1],al:true,w:1,in:1};
  let cn=null;const put=(p,d,pad=PAD)=>{const a=(p.rot||0)*DEG,c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a)),hw=(d.w*c+d.d*s)/2,hd=(d.w*s+d.d*c)/2;fill(p.x-hw,p.x+hw,p.z-hd,p.z+hd,1,pad);const tr=d.k==='tree'?1.0:0;BL.push([p.x-hw-tr,p.x+hw+tr,p.z-hd-tr,p.z+hd+tr,(p.y||0)+d.h+tr])};
  for(const p of P){const d=spec(M,p);if((p.y||0)>1.7||d.h<.12||/pendant|cassette|mat$/.test(d.k))continue;put(p,d,/chair/.test(d.k)?.13:PAD);if(/counter|desk/.test(d.k)&&(!cn||(/counter/.test(d.k)-/counter/.test(cn.d.k)||d.w-cn.d.w)>0))cn={p,d}}
  const shelves=P.map(p=>({p,d:spec(M,p)})).filter(o=>/shel|rack|رف/.test(o.d.k+o.p.type+(o.d.ar||''))&&o.d.h>1).map(({p,d})=>{const a=(p.rot||0)*DEG;return{c:[p.x,p.z],w:d.w,d:d.d,al:[Math.cos(a),-Math.sin(a)],f:[Math.sin(a),Math.cos(a)]}});
  const fw=p=>{const a=(p.rot||0)*DEG;return[Math.sin(a),Math.cos(a)]},seats=[],objs=[];
  for(const p of P){const d=spec(M,p),f=fw(p);if(/^(chair|sofa|bench|armchair)$/.test(d.k)){const n=d.w>1.3?2:1;for(let i=0;i<n;i++){const o=n>1?(i-.5)*d.w*.45:0;seats.push({id:p.id+i,name:d.ar,p:[p.x+f[1]*o+f[0]*(d.d>.6?.1:0),p.z-f[0]*o+f[1]*(d.d>.6?.1:0)],ry:(p.rot||0)*DEG})}}
    if((p.y||0)<1.7&&!/column|signpanel|mat$|cassette|pendant/.test(d.k))objs.push({id:p.id,name:d.ar||d.n||d.k,k:d.k,p:[p.x,p.z],w:d.w,d:d.d,f,ry:(p.rot||0)*DEG,h:d.h})}
  L={M,rooms,door,shelves,seats,objs,X0,X1,Z0,Z1,H:rooms[0].h||2.8,street:[door.x+door.n[0]*(door.in?0:1.8),door.z+door.n[1]*(door.in?0:1.8)],inRy:Math.atan2(-door.n[0],-door.n[1])};
  const room=rooms.find(r=>cn&&Math.abs(cn.p.x-r.x)<=r.w/2&&Math.abs(cn.p.z-r.z)<=r.d/2)||rooms[0];L.room=room;
  if(cn){const a=(cn.p.rot||0)*DEG,al=[Math.cos(a),-Math.sin(a)],dp=[Math.sin(a),Math.cos(a)],far=s=>{let n=0;while(n<20&&Math.abs(cn.p.x+dp[0]*s*n-room.x)<room.w/2&&Math.abs(cn.p.z+dp[1]*s*n-room.z)<room.d/2)n+=.1;return n},k=far(1)>=far(-1)?1:-1;
    Object.assign(L,{C:[cn.p.x,cn.p.z],n:[dp[0]*k,dp[1]*k],s:[dp[1]*k,-dp[0]*k],hw:cn.d.w/2,hd:cn.d.d/2,h:cn.d.h,counter:true});L.ry=Math.atan2(L.n[0],L.n[1]);
    L.on=(M.props||[]).filter(p=>p.on===cn.p.id).map(p=>{const d=spec(M,p),[s]=toL(p.x,p.z);return[s-d.w/2,s+d.w/2]});
    /* كرسي الدكتور: الموجود ورا الكاونتر، وإلا واحد جديد في أفضى مكان */
    const c0=P.map(p=>({p,d:spec(M,p),q:toL(p.x,p.z)})).find(o=>/chair/.test(o.d.k)&&o.q[1]<0&&o.q[1]>-2.2&&Math.abs(o.q[0])<L.hw+.3);
    let cs=0;if(!c0){const seen=s=>Math.min(1,...L.on.map(([a,b])=>s>a-.2&&s<b+.2?0:1));cs=[0,.2,-.2,.35,-.35,.5,-.5,.7,-.7].filter(s=>Math.abs(s)<L.hw-.2&&seen(s));const slot=q=>{for(let v=-L.hw+.35;v<=L.hw-.35;v+=.05)if(Math.abs(v-q)>.52&&!L.on.some(([a,b])=>v>a-.24&&v<b+.24))return true;return false};cs=cs.find(slot)??cs[0]??0}else cs=c0.q[0];
    const cnN=c0?c0.q[1]:-(L.hd+.55);L.chair={own:!c0,p:W(cs,cnN),s:cs,n:cnN};if(!c0)put({x:L.chair.p[0],z:L.chair.p[1],rot:L.ry/DEG},{w:.46,h:.9,d:.46},.13);if(!c0)L.seats.unshift({id:'dr',name:'كرسي',p:L.chair.p,ry:L.ry,own:1});L.cname=/desk/.test(cn.d.k)?'المكتب':'الكاونتر';for(const q of L.seats){const[a,b]=toL(...q.p);q.behind=b<0&&Math.abs(a)<L.hw+.5&&b>-2.2}
    L.spots=[cs,cs+1.1,cs-1.1,cs+2.1,cs-2.1].filter(s=>Math.abs(s)<L.hw+.2).map(s=>W(s,L.hd+.52));L.head=null}
  else{const ch=P.map(p=>({p,d:spec(M,p)})).find(o=>/chair|sofa|bench/.test(o.d.k));Object.assign(L,{C:[room.x,room.z],n:[door.n[0],door.n[1]],hw:1,hd:.3,h:0,on:[],counter:false});L.s=[L.n[1],-L.n[0]];L.ry=Math.atan2(L.n[0],L.n[1]);L.chair=null;L.spots=[]}
  return L}
const cell=(x,z)=>[cl(Math.round((x-GX)/G),0,NX-1),cl(Math.round((z-GZ)/G),0,NZ-1)];
const free=(x,z)=>{const[i,j]=cell(x,z);return!grid[j*NX+i]&&!inDyn(x,z)};
export function nearestFree(x,z,seg){if(free(x,z))return[x,z];for(let r=1;r<30;r++){let b=null,bd=9;for(let a=0;a<32;a++){const X=x+Math.cos(a/16*Math.PI)*r*G,Z=z+Math.sin(a/16*Math.PI)*r*G;
  if(free(X,Z)&&(!seg||seg(X,Z))){const d=Math.hypot(X-x,Z-z);if(d<bd){bd=d;b=[X,Z]}}}if(b)return b}return[x,z]}
const los=(a,b)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.05);for(let k=1;k<n;k++)if(!free(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n))return false;return true};
export function findPath(a,b){
  const s=nearestFree(...a),e=nearestFree(...b),[si,sj]=cell(...s),[ei,ej]=cell(...e),S=sj*NX+si,E=ej*NX+ei;
  const g=new Float32Array(NX*NZ).fill(1e9),from=new Int32Array(NX*NZ).fill(-1),open=[[0,S]];g[S]=0;
  while(open.length){let m=0;for(let k=1;k<open.length;k++)if(open[k][0]<open[m][0])m=k;const[,c]=open.splice(m,1)[0];if(c===E)break;const ci=c%NX,cj=c/NX|0;
    for(let dj=-1;dj<2;dj++)for(let di=-1;di<2;di++){if(!di&&!dj)continue;const i=ci+di,j=cj+dj;if(i<0||j<0||i>=NX||j>=NZ)continue;const n=j*NX+i;if(grid[n]||inDyn(GX+i*G,GZ+j*G))continue;
      const w=g[c]+Math.hypot(di,dj);if(w<g[n]-1e-4){g[n]=w;from[n]=c;open.push([w+Math.hypot(ei-i,ej-j),n])}}}
  let p=[];for(let c=E;c>=0;c=from[c])p.unshift([GX+(c%NX)*G,GZ+(c/NX|0)*G]);
  if(from[E]<0&&E!==S)return null;
  p[0]=s;p[p.length-1]=e;const o=[p[0]];let k=0;while(k<p.length-1){let q=p.length-1;while(q>k+1&&!los(p[k],p[q]))q--;o.push(p[q]);k=q}
  let c=[a,...o.slice(a[0]===s[0]&&a[1]===s[1]?1:0)];if(c.length<2)c.push(e);
  /* تنعيم اللفات */
  for(let it=0;it<2;it++){const n=[c[0]];for(let i=0;i<c.length-1;i++){const A=c[i],B=c[i+1],L=Math.hypot(B[0]-A[0],B[1]-A[1])||1,t=Math.min(.25,.3/L);
    if(i)n.push([A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t]);if(i<c.length-2)n.push([B[0]-(B[0]-A[0])*t,B[1]-(B[1]-A[1])*t])}n.push(c[c.length-1]);c=n}
  return c}
const plen=p=>{let l=0;for(let i=1;i<p.length;i++)l+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return l};
const pat=(p,d)=>{if(d<=0)return p[0];for(let i=1;i<p.length;i++){const l=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(d<=l&&l>0)return[p[i-1][0]+(p[i][0]-p[i-1][0])*d/l,p[i-1][1]+(p[i][1]-p[i-1][1])*d/l];d-=l}return p[p.length-1]};

/* ---------- الممثل: خط زمن من مقاطع، والوضع في أي لحظة محسوب مش متخمّن ---------- */
let clips={},dur={},spd={},SEAT=null,proto;
export class Actor{
  constructor(id,name,look,start){Object.assign(this,{id,name,look,start,k:look.k||1});
    this.obj=clone(proto);this.mix=new THREE.AnimationMixer(this.obj);this.acts={};this.b={};
    this.obj.traverse(o=>{if(o.isBone)this.b[o.name]=o;if(o.isSkinnedMesh){o.frustumCulled=false;o.castShadow=true;o.receiveShadow=true}});
    dress(this);this.obj.scale.setScalar(this.k);this.reset()}
  reset(){this.flies=[];this.segs=[{t0:0,dur:0,clip:this.start.seated?'Sitting_Idle_Loop':'Idle_Loop',loop:1,p:this.start.p,ry:this.start.ry,fade:0,seated:!!this.start.seated,seat:this.start.seat,hold:1}]}
  get last(){return this.segs[this.segs.length-1]}
  get end(){const s=this.last;return s.t0+(s.hold?0:s.dur)}
  posOf(s,t){const u=cl((t-s.t0)/(s.dur||1));
    if(s.path){const d=Math.min(plen(s.path),Math.max(0,t-s.t0)*s.v),q=pat(s.path,d),L=plen(s.path),a=pat(s.path,Math.max(0,d-.18)),b=pat(s.path,Math.min(L,d+.22));
      return{x:q[0],y:0,z:q[1],ry:L>.05?Math.atan2(b[0]-a[0],b[1]-a[1]):null}}
    if(s.to){return{x:s.p[0]+(s.to[0]-s.p[0])*u,z:s.p[1]+(s.to[1]-s.p[1])*u,y:s.jump?s.jump*(1-Math.abs(2*u-1)**3):0,ry:s.ry}}
    return{x:s.p[0],y:s.hop?s.hop*Math.abs(Math.sin(u*Math.PI*(s.hops||1))):0,z:s.p[1],ry:s.spin?s.ry+s.spin*sm(u):s.ry}}
  idx(t){let i=this.segs.length-1;while(i&&this.segs[i].t0>t)i--;return i}
  at(t){const i=this.idx(t),s=this.segs[i],q=this.posOf(s,t);if(i){const p=this.segs[i-1],e=this.posOf(p,s.t0);const k=sm((t-s.t0)/.38);if(q.ry==null)q.ry=e.ry;if(k<1)q.ry=angLerp(e.ry??0,q.ry??0,k)}q.ry??=0;return q}
  ctime(s,t){const e=Math.max(0,t-s.t0),D=dur[s.clip];if(s.path)return((s.ph||0)+Math.min(e*s.v,plen(s.path))/spd[s.clip])%D;const c=(s.ph||0)+e*(s.rate||1);return s.loop?((c%D)+D)%D:Math.min(D-.001,Math.max(0,c))}
  add(s){s.tg=this.tg;const L=this.last,e=this.at(s.t0);s.p??=[e.x,e.z];s.ry??=s.path?null:e.ry;s.fade??=.22;
    if(L.hold)L.dur=s.t0-L.t0;if(L.clip===s.clip&&(s.loop||s.path))s.ph=this.ctime(L,s.t0);this.segs.push(s);return s}
  rest(t,x={}){const pr=this.last;return this.add({t0:t,dur:0,hold:1,loop:1,clip:pr.seated?'Sitting_Idle_Loop':'Idle_Loop',seated:pr.seated,seat:pr.seat,gun:pr.gun,up:pr.up,...(pr.gun&&!pr.seated?{clip:'Pistol_Idle_Loop'}:{}),fade:.28,...x})}
  pose(t){const i=this.idx(t),s=this.segs[i],p=i?this.segs[i-1]:null,k=p&&s.fade?sm((t-s.t0)/s.fade):1;
    for(const n in this.acts)this.acts[n].weight=0;
    const put=(q,w)=>{const a=this.acts[q.clip]??=(()=>{const a=this.mix.clipAction(clips[q.clip]);a.play();return a})();a.enabled=true;a.time=this.ctime(q,t);a.weight=w};
    if(p&&k<1&&p.clip!==s.clip)put(p,1-k);put(s,p&&k<1&&p.clip!==s.clip?k:1);
    /* نرجّع العضم لوضع الحركة الأصلي قبل ما نزوّد عليه، وإلا الميل يتجمّع كادر ورا كادر */
    const cb=this.clean??=Object.fromEntries(Object.entries(this.b).map(([n,b])=>[n,b.quaternion.clone()]));for(const n in cb)this.b[n].quaternion.copy(cb[n]);
    this.mix.update(0);for(const n in cb)cb[n].copy(this.b[n].quaternion);this.clipNow=s.clip;const q=this.at(t);this.obj.position.set(q.x,q.y+(this.k<1?(1-this.k)*SEAT.h*(THREE.MathUtils.lerp(p?.seated?1:0,s.seated?1:0,p?sm((t-s.t0)/.9):1)):0),q.z);this.obj.rotation.set(0,q.ry,0);this.obj.updateMatrixWorld(true);
    const up=THREE.MathUtils.lerp(p?.up?1:0,s.up?1:0,p?sm((t-s.t0)/.45):1);
    if(up>0)for(const S of['L','R']){const d=S==='L'?1:-1;this.aim('DEF-upper_arm'+S,'DEF-forearm'+S,V(d*.85,.42,.28),up,q.ry);this.aim('DEF-forearm'+S,'DEF-hand'+S,V(d*.12,1,.12),up,q.ry)}
    if(s.jump){const u=cl((t-s.t0)/s.dur),w=sm(u/.32)*sm((1-u)/.3),g=s.side||1;
      this.aim('DEF-spine001','DEF-spine003',V(-g*.38,1,.12),w*.8,q.ry);
      for(const S of['L','R']){this.aim('DEF-thigh'+S,'DEF-shin'+S,V(g*.8,S==='L'?.16:.02,.55),w,q.ry);this.aim('DEF-shin'+S,'DEF-foot'+S,V(g*.75,.0,S==='L'?.7:.45),w,q.ry)}
      const A=g>0?'R':'L',h=sm(u/.22)*sm((.8-u)/.25);this.aim('DEF-upper_arm'+A,'DEF-forearm'+A,V(-g*.5,-.85,.1),h,q.ry);this.aim('DEF-forearm'+A,'DEF-hand'+A,V(-g*.05,-1,-.02),h,q.ry)}
    const gr=THREE.MathUtils.lerp(p?.grab?1:0,s.grab?1:0,p?sm((t-s.t0)/.3):1);if(gr>0&&this.w){const o=this.w.ac[s.tg]||this.w.other(this),e=o.at(t),c=V(e.x,1.36*o.k,e.z),sd=V(Math.cos(q.ry),0,-Math.sin(q.ry));
      for(const S of['L','R']){const T=c.clone().addScaledVector(sd,S==='L'?.13:-.13),f=this.b['DEF-upper_arm'+S].getWorldPosition(V()),d=T.clone().sub(f);d.y-=.16;this.aim('DEF-upper_arm'+S,'DEF-forearm'+S,d,gr,0);this.aim('DEF-forearm'+S,'DEF-hand'+S,T.sub(this.b['DEF-forearm'+S].getWorldPosition(V())),gr,0)}}
    /* يمد إيده يدفع الباب وهو معدّي */
    const D_=L.door;if(D_&&!D_.in&&(s.path||s.to)){const side=p_=>(p_.x-D_.x)*D_.n[0]+(p_.z-D_.z)*D_.n[1],u=side(q),v=(q.x-D_.x)*D_.n[1]-(q.z-D_.z)*D_.n[0],au=Math.abs(u),toward=Math.abs(side(this.at(t+.12)))<au;
      if(Math.abs(v)<1.1){const k_=au<.5?1:toward?cl((1.35-au)/.6):cl((.9-au)/.4);if(k_>0){this.aim('DEF-upper_armR','DEF-forearmR',V(-.12,-.12,1),k_,q.ry);this.aim('DEF-forearmR','DEF-handR',V(.02,.12,1),k_,q.ry)}}}
    const tk=/Talking/.test(s.clip)||s.talk?Math.abs(Math.sin(t*10.7)*Math.sin(t*3.9+1)):0,F={open:tk,wide:0,mood:0,brow:0,tilt:0};
    if(s.g){const e=t-s.t0,w=sm(e/.32)*sm((s.dur-e)/.3);const K=this.kit(q.ry,w);if(s.up||s.gun)K.reach=()=>{};GEST[s.g](K,e,F,s)}this.face(F);
    const pr=s.prop&&t-s.t0>.18&&s.dur-(t-s.t0)>.12?s.prop:null;for(const n in this.props)this.props[n].visible=n===pr;
    this.gun.visible=!!s.gun&&(t-s.t0>.25||!!p?.gun);
    /* العلبة الطايرة: من الإيد لصدر التاني، وبعدين تقع على الأرض */
    let F_=null;for(const f of this.flies)if(t>=f.t0)F_=f;if(this.box)this.box.visible=!!F_;
    if(F_){if(this.box&&this.boxP!==F_.pr){this.obj.remove(this.box);this.box=null}if(!this.box){this.boxP=F_.pr;this.box=this.props[F_.pr].clone();this.obj.add(this.box)}const b=this.box,e=t-F_.t0,air=e<F_.d,k=cl(air?e/F_.d:(e-F_.d)/.4),A_=air?F_.from:F_.to,B_=air?F_.to:F_.down;
      const w=V(A_[0]+(B_[0]-A_[0])*k,A_[1]+(B_[1]-A_[1])*(air?k:k*k)+(air?.35*4*k*(1-k):0),A_[2]+(B_[2]-A_[2])*k);this.obj.updateMatrixWorld(true);b.position.copy(this.obj.worldToLocal(w));b.scale.setScalar(1.8/this.k);b.quaternion.identity();if(air||k<1)b.rotation.set(e*9,e*5,0);b.visible=true}}
  aim(a,b,dir,w,ry){if(w<=0)return;const A=this.b[a],B=this.b[b],pa=A.getWorldPosition(V()),pb=B.getWorldPosition(V());
    const want=dir.clone().normalize().applyAxisAngle(V(0,1,0),ry),q=new THREE.Quaternion().setFromUnitVectors(pb.sub(pa).normalize(),want);
    const wq=A.getWorldQuaternion(new THREE.Quaternion()),pq=A.parent.getWorldQuaternion(new THREE.Quaternion()).invert(),t=pq.multiply(q.multiply(wq));A.quaternion.slerp(t,w);A.updateMatrixWorld(true)}
  /* أدوات التمثيل: توجيه الإيد لنقطة، ولف الراس والوسط */
  kit(ry,w){const A=this,ax=(x,y,z)=>V(x,y,z).applyAxisAngle(V(0,1,0),ry),wp=n=>A.b[n].getWorldPosition(V());
    const reach=(S,T,k=1,out=.5)=>{const d=S==='L'?1:-1,a=wp('DEF-upper_arm'+S),e=wp('DEF-forearm'+S),h=wp('DEF-hand'+S),l1=a.distanceTo(e),l2=e.distanceTo(h),v=T.clone().sub(a),D=cl(v.length(),.08,l1+l2-.004);v.normalize();const c=cl((l1*l1+D*D-l2*l2)/(2*l1*D),-1,1),pole=ax(d*out,-1,-.25);pole.addScaledVector(v,-pole.dot(v)).normalize();
      const el=a.clone().addScaledVector(v,l1*c).addScaledVector(pole,l1*Math.sqrt(1-c*c));A.aim('DEF-upper_arm'+S,'DEF-forearm'+S,el.sub(a),w*k,0);A.aim('DEF-forearm'+S,'DEF-hand'+S,a.addScaledVector(v,D).sub(wp('DEF-forearm'+S)),w*k,0)};
    const rot=(n,x,y,z,g)=>{const B=A.b[n],Q=new THREE.Quaternion().setFromAxisAngle(ax(x,y,z).normalize(),g*w),W0=B.getWorldQuaternion(new THREE.Quaternion()),P=B.parent.getWorldQuaternion(new THREE.Quaternion()).invert();B.quaternion.copy(P.multiply(Q.multiply(W0)));B.updateMatrixWorld(true)};
    return{w,A,ax,wp,reach,rot,
      nod:g=>rot('DEF-head',1,0,0,g),yaw:g=>rot('DEF-head',0,1,0,g),roll:g=>rot('DEF-head',0,0,1,g),bend:g=>{rot('DEF-spine001',1,0,0,g*.5);rot('DEF-spine003',1,0,0,g*.5)},twist:g=>rot('DEF-spine002',0,1,0,g),
      /* نقط بالنسبة للراس وللصدر: x ناحية شماله، y لفوق، z لقدام */
      H:(x,y,z)=>wp('DEF-head').add(ax(x,y,z)),C:(x,y,z)=>wp('DEF-spine003').add(ax(x,y,z)),seat:/Sitting/.test(A.segs.length?A.clipNow:'')}}
  face(F){const M=this.mouth,u=M.userData;M.scale.set(u.x*(1+F.wide*.5-F.open*.12),u.y*(1+F.open*4.6),u.z);M.visible=!F.mood||F.open>.12;this.arc.visible=!!F.mood&&F.open<=.12;const k=this.arc.userData;this.arc.scale.set(k.s,k.s*(F.mood<0?-.7:.8),k.s);
    this.brows.forEach((b,i)=>{const U=b.userData,d=i?1:-1;b.quaternion.copy(U.q).multiply(new THREE.Quaternion().setFromAxisAngle(V(0,0,1),d*F.tilt));b.position.copy(U.p).addScaledVector(U.up,F.brow*U.r)})}
  head(){return this.b['DEF-head'].getWorldPosition(V())}
}
/* ---------- قاموس الحركات: k أدوات، e الوقت من أول الحركة، F الوش ---------- */
const S_=Math.sin,both=(k,x,y,z,b='C',o)=>{k.reach('L',k[b](x,y,z),1,o);k.reach('R',k[b](-x,y,z),1,o)};
const table=(k,x,z,y=0)=>k.C(x,(k.seat?-.12:-.2)+y,z);
const GEST={
  lift:(k,e,F)=>{F.brow=.1;k.nod(-.08);k.reach('R',k.C(-.2,.18,.38))},
  windup:(k,e,F)=>{F.tilt=.4;F.brow=-.08;k.twist(-.35);k.reach('R',k.H(-.28,.1,-.18),1,1)},
  fling:(k,e,F)=>{F.open=.4;F.tilt=.4;const s=cl(e/.18);k.twist(-.3+.55*s);k.bend(.12*s);k.reach('R',k.C(-.14,.28-.2*s,.25+.4*s),1,1)},
  smile:(k,e,F)=>{F.mood=1;F.brow=.12;k.roll(.08)},
  laugh:(k,e,F)=>{const s=S_(e*19);F.open=.55+.35*Math.abs(s);F.wide=1;F.brow=.18;k.bend(-.08+.05*s);k.nod(-.16+.05*s);k.reach('R',k.C(-.03,-.1+.012*s,.2))},
  roar:(k,e,F)=>{const s=S_(e*17),b=S_(e*2.1);F.open=.95;F.wide=1.2;F.brow=.25;k.bend(b>0?-.28*b:.55*-b);k.nod(b>0?-.35*b:.1);k.rot('DEF-spine003',1,0,0,.04*s);both(k,.08,-.22+.012*s,.2)},
  giggle:(k,e,F)=>{const s=S_(e*22);F.mood=1;F.brow=.15;k.bend(.18+.03*s);k.nod(.14);k.yaw(.25);k.reach('R',k.H(-.02,.02,.16))},
  smirk:(k,e,F)=>{const s=S_(e*14);F.mood=1;F.open=Math.max(F.open,.18*Math.abs(s));F.tilt=.25;F.brow=.1;k.nod(-.14);k.roll(-.14);k.yaw(.12);k.reach('R',k.C(-.42,-.02+.03*S_(e*3),.3))},
  cheer:(k,e,F)=>{const s=Math.abs(S_(e*6));F.open=.7;F.wide=1;F.brow=.25;both(k,.32,.42+.14*s,.08,'C',1);k.nod(-.15)},
  clap:(k,e,F)=>{const s=.03+.13*Math.abs(S_(e*9));F.mood=1;both(k,s,.02,.34)},
  dance:(k,e,F)=>{const s=S_(e*5);F.mood=1;k.rot('DEF-hips',0,0,1,.12*s);k.twist(.3*s);k.roll(-.15*s);k.reach('L',k.C(.36,.28+.18*s,.2),1,1);k.reach('R',k.C(-.36,.28-.18*s,.2),1,1)},
  sad:(k,e,F)=>{F.mood=-1;F.tilt=-.35;k.bend(.22);k.nod(.38);k.roll(.06*S_(e*1.2))},
  cry:(k,e,F)=>{const s=S_(e*15);F.mood=-1;F.open=.3;F.tilt=-.45;k.bend(.3+.03*s);k.nod(.3+.03*s);both(k,.045,.04,.15,'H')},
  angry:(k,e,F)=>{const s=S_(e*24);F.open=Math.max(F.open,.35);F.tilt=.5;F.brow=-.12;k.bend(.1);k.nod(.06+.015*s);both(k,.3,-.22,.2,'C',1.4)},
  fear:(k,e,F)=>{const s=S_(e*38);F.open=Math.max(F.open,.3);F.tilt=-.4;F.brow=.28;k.bend(-.1+.012*s);k.nod(.02+.02*s);both(k,.13+.008*s,.08+.008*s,.27)},
  shock:(k,e,F)=>{F.open=1;F.wide=-.4;F.brow=.45;k.bend(-.16);k.nod(-.1);both(k,.13,-.0,.12,'H',1)},
  think:(k,e,F)=>{F.brow=.12;F.tilt=.15;k.roll(.12);k.nod(-.08);k.yaw(.18*S_(e*1.3));k.reach('R',k.H(-.01,-.09,.15));k.reach('L',k.C(-.1,-.17,.22))},
  scratch:(k,e,F)=>{F.tilt=-.2;F.brow=.2;k.roll(.14);k.reach('R',k.H(-.1+.012*S_(e*16),.2+.014*S_(e*16),.02),1,1.4)},
  sigh:(k,e,F)=>{const u=Math.min(1,e/1);F.open=e>.7&&e<1.7?.4:0;F.mood=-1;k.bend(u<1?-.12*S_(u*3.14):.2);k.nod(e>1?.25:-.18);k.roll(.08)},
  facepalm:(k,e,F)=>{F.mood=-1;k.nod(.3+.03*S_(e*4));k.bend(.14);k.reach('R',k.H(-.01,.13,.13))},
  shout:(k,e,F)=>{F.open=.75+.25*Math.abs(S_(e*8));F.tilt=.45;k.bend(.18);k.nod(-.12);k.reach('R',k.C(-.24,.1+.1*S_(e*8),.42));k.reach('L',k.C(.32,-.2,.1),1,1.3)},
  whisper:(k,e,F)=>{F.open=.18*Math.abs(S_(e*9));k.bend(.26);k.yaw(-.15);k.reach('R',k.H(-.1,-.03,.17))},
  call:(k,e,F)=>{F.open=.6+.4*Math.abs(S_(e*4));k.nod(-.12);both(k,.09,-.02,.17,'H',1)},
  wave:(k,e,F)=>{F.mood=1;k.reach('R',k.H(-.3+.1*S_(e*9),.17,.16),1,1.3);k.roll(.06)},
  point:(k,e,F)=>{F.tilt=.2;k.reach('R',k.C(-.08,.1,.7));k.nod(-.04)},
  nod:(k,e,F)=>{F.mood=1;k.nod(.12+.2*S_(e*9))},
  no:(k,e,F)=>{F.tilt=.15;k.yaw(.42*S_(e*8))},
  shrug:(k,e,F)=>{F.brow=.3;F.mood=-1;k.roll(.14);both(k,.36,-.02,.26,'C',.2);for(const S of['L','R'])k.rot('DEF-shoulder'+S,0,0,1,S==='L'?.3:-.3)},
  thanks:(k,e,F)=>{F.mood=1;k.bend(.14);k.nod(.16);k.reach('R',k.C(.03,.0,.17))},
  beg:(k,e,F)=>{F.tilt=-.45;F.brow=.2;F.open=Math.max(F.open,.25*Math.abs(S_(e*7)));k.bend(.24);k.nod(-.14);both(k,.025,.06+.03*S_(e*7),.3)},
  bow:(k,e,F)=>{k.bend(.75);k.nod(.12);k.reach('R',k.C(.04,-.02,.17))},
  write:(k,e)=>{k.bend(.2);k.nod(.34);k.reach('R',table(k,-.07-.05*S_(e*.9)+.008*S_(e*21),.38+.01*S_(e*26)));k.reach('L',table(k,.15,.34))},
  calc:(k,e)=>{k.bend(.18);k.nod(.32);const n=Math.floor(e*4);k.reach('R',table(k,-.08+.035*((n*7)%3-1),.36+.03*((n*5)%3-1),.035*Math.abs(S_(e*4*3.14))));k.reach('L',table(k,.17,.33));k.yaw(.1*S_(e*1.4))},
  type:(k,e)=>{k.bend(.1);k.nod(.1);k.reach('R',table(k,-.09+.02*S_(e*7),.4,.05+.014*S_(e*23)));k.reach('L',table(k,.09+.02*S_(e*6),.4,.05+.014*S_(e*19+1)))},
  read:(k,e,F)=>{F.brow=.12;k.nod(.3);k.yaw(.12*S_(e*1.8));k.reach('R',k.C(-.05,-.0,.3));k.reach('L',k.C(.09,.02,.3))},
  count:(k,e)=>{k.nod(.36);k.reach('R',k.C(-.05-.05*Math.abs(S_(e*7)),-.04,.29));k.reach('L',k.C(.05,-.05,.28))},
  wipe:(k,e)=>{k.bend(.32);k.nod(.2);k.reach('R',table(k,-.05+.24*S_(e*4),.46+.06*Math.cos(e*4)))},
  phone:(k,e,F)=>{F.open=.6*Math.abs(S_(e*10)*S_(e*2.7));k.roll(-.12);k.reach('R',k.H(-.12,-.0,.05),1,1.1);k.reach('L',k.C(.25,-.12+.05*S_(e*3),.28))},
  watch:(k,e,F)=>{F.tilt=.12;k.nod(.4);k.yaw(.2);k.reach('L',k.C(.0,.02,.27),1,1.1)},
  drink:(k,e,F)=>{const u=S_(Math.min(1,Math.max(0,(e-.3)/2))*Math.PI);k.reach('R',k.C(-.14,-.05,.3).lerp(k.H(-.02,-.03,.17),sm(u*1.6)));k.nod(-.3*sm(u*1.6-.4))},
  eat:(k,e,F)=>{const u=Math.max(0,S_(e*3.2));k.reach('R',k.C(-.12,-.04,.28).lerp(k.H(-.01,-.03,.16),sm(u*1.3)));F.open=u>.7?.5:.25*Math.abs(S_(e*13))},
  pill:(k,e,F)=>{const u=sm((e-.3)/.6)*sm((2-e)/.5);k.reach('R',k.C(-.1,.0,.28).lerp(k.H(-.01,-.02,.15),u));k.nod(-.32*u);F.open=u*.4},
  cough:(k,e,F)=>{const s=Math.max(0,S_(e*8));F.open=.4*s;F.tilt=-.2;k.bend(.15+.2*s);k.nod(.12*s);k.reach('R',k.H(0,-.02,.14))},
  sneeze:(k,e,F)=>{const b=e<.9?e/.9:0,h=e>=.9?Math.exp(-(e-.9)*3):0;F.open=b*.6+h*.3;F.brow=.3*b;k.bend(-.16*b+.6*h);k.nod(-.3*b+.25*h);if(e>.6)k.reach('R',k.H(0,-.02,.14))},
  yawn:(k,e,F)=>{const u=S_(Math.min(1,e/2.6)*Math.PI);F.open=u;F.wide=-.2;F.brow=.2*u;k.nod(-.25*u);k.bend(-.1*u);k.reach('R',k.H(-.02,-.03,.17));k.reach('L',k.C(.45,.2*u,.02),u,1)},
  sleep:(k,e)=>{k.bend(.3);k.nod(.5+.03*S_(e*1.8));k.roll(.14)},
  belly:(k,e,F)=>{F.mood=-1;F.tilt=-.35;k.bend(.5+.04*S_(e*4));k.nod(.05);both(k,.05,-.24,.15)},
  headache:(k,e,F)=>{F.mood=-1;F.tilt=-.3;k.bend(.18);k.nod(.25+.03*S_(e*3));k.yaw(.08*S_(e*2));both(k,.13,.12,.04,'H',1.4)},
  sweat:(k,e,F)=>{F.open=.2;k.nod(-.06);k.reach('R',k.H(.08-.16*sm(e/1.6),.17,.12),1,1.2)},
  guard:(k,e,F)=>{F.tilt=-.3;k.bend(.14);k.nod(.12);both(k,.07,.03,.2,'H',.7)},
  warn:(k,e,F)=>{F.tilt=.4;F.open=Math.max(F.open,.4*Math.abs(S_(e*8)));k.nod(.04);k.reach('R',k.C(-.16+.05*S_(e*9),.17,.36))},
  shake:(k,e,F)=>{F.mood=1;k.bend(.06);k.reach('R',k.C(-.02,-.1+.035*S_(e*9),.47))},
  hug:(k,e,F)=>{F.mood=1;k.bend(.08);k.roll(.2);both(k,.17,-.02,.42,'C',1.2)},
  give:(k,e,F)=>{k.bend(.12);k.reach('R',k.C(-.1,-.02,.6))},
  take:(k,e,F)=>{const u=sm((e-.7)/.6);k.reach('R',k.C(-.1,-.02,.56).lerp(k.C(-.1,-.1,.26),u))},
  pick:(k,e)=>{const u=sm(e/.7)*sm((1.5-e)/.4);k.reach('R',k.C(-.1,-.08,.28).lerp(k.H(-.12,.1,.42),u));k.nod(-.12*u)},
  tidy:(k,e)=>{const s=S_(e*3.2);k.reach('R',k.H(-.15,.06+.1*s,.4));k.reach('L',k.H(.15,.06-.1*s,.4));k.yaw(.15*s)},
  slap:(k,e,F)=>{F.tilt=.45;const u=cl((e-.15)/.34);k.twist(-.4+.9*sm(u));k.reach('R',k.C(-.5+.62*sm(u),.2,.28+.24*S_(u*3.14)),1,1)},
  kick:(k,e,F)=>{F.tilt=.45;const u=sm((e-.1)/.3)*sm((.85-e)/.35),A=k.A;k.bend(-.2);A.aim('DEF-thighR','DEF-shinR',k.ax(-.05,-1+.85*u,1.1*u),k.w,0);A.aim('DEF-shinR','DEF-footR',k.ax(0,-1+.9*u,-.4+1.4*u),k.w,0);both(k,.3,-.05,.12)},
};
/* ---------- لبس الشخصيات ---------- */
function dress(a){const L=a.look,m=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.8,envMapIntensity:.42,...o});
  const part=n=>/head|neck/.test(n)?L.skin:/hand|f_|thumb/.test(n)?L.skin:/foot|toe/.test(n)?L.shoe:/thigh/.test(n)&&L.coat?L.coat:/thigh|shin/.test(n)?L.leg:/arm/.test(n)?L.arm:/hips/.test(n)?L.hip:L.body;
  let box=new THREE.Box3(),ck=a.chest=new THREE.Box3();a.obj.updateMatrixWorld(true);
  a.obj.traverse(o=>{if(!o.isSkinnedMesh)return;o.geometry=o.geometry.clone();const g=o.geometry,n=g.attributes.position.count,c=new Float32Array(n*3),si=g.attributes.skinIndex,sw=g.attributes.skinWeight,C=new THREE.Color(),p=V();
    for(let i=0;i<n;i++){let b=0,w=-1;for(let k=0;k<4;k++){const q=sw['get'+'XYZW'[k]](i);if(q>w){w=q;b=si['get'+'XYZW'[k]](i)}}const nm=o.skeleton.bones[b].name;C.set(part(nm));C.toArray(c,i*3);
      if(nm==='DEF-spine003'){p.fromBufferAttribute(g.attributes.position,i);o.boneTransform(i,p);p.applyMatrix4(o.matrixWorld);if(Math.abs(p.x)<.05)ck.expandByPoint(p)}if(nm==='DEF-head'){p.fromBufferAttribute(g.attributes.position,i);o.boneTransform(i,p);p.applyMatrix4(o.matrixWorld);box.expandByPoint(p)}}
    g.setAttribute('color',new THREE.BufferAttribute(c,3));o.material=m('#fff',{vertexColors:true})});
  const H=a.b['DEF-head'],c=box.getCenter(V()),s=box.getSize(V()),add=(geo,mat,x,y,z,rx=0,rz=0,sc)=>{const o=new THREE.Mesh(geo,mat);o.position.set(c.x+x*s.x,c.y+y*s.y,c.z+z*s.z);o.rotation.set(rx,0,rz);if(sc)o.scale.set(...sc);o.castShadow=true;H.attach(o);return o};
  const hair=m(L.hair),brow=L.veil?m('#2a1d18'):hair,dark=m('#1b1b1f'),r=s.x*.5;
  if(!L.veil)add(new THREE.SphereGeometry(1,24,16,0,7,0,1.45),hair,0,.12,-.06,-.32,0,[r*1.1,s.y*.44,s.z*.55]);
  if(L.long){add(new THREE.CapsuleGeometry(r*.98,r*1.5,6,18),hair,0,-.2,-.2,.1,0,[1.04,1,.62]);}if(L.veil){add(new THREE.SphereGeometry(1,28,20),hair,0,.03,-.17,-.1,0,[r*1.24,s.y*.64,s.z*.56]);add(new THREE.TorusGeometry(r*.88,r*.2,12,32),hair,0,-.03,.2,0,0,[.98,s.y/s.x*1.0,1.3]);add(new THREE.CylinderGeometry(r*.8,r*1.35,r*1.2,24,1,true),m(L.hair,{side:THREE.DoubleSide}),0,-.62,-.04)}
  for(const d of[-1,1]){add(new THREE.SphereGeometry(r*.17,12,10),m('#fff'),d*.21,.06,.4);add(new THREE.SphereGeometry(r*.09,10,8),dark,d*.21,.06,.475);{const b=add(new THREE.BoxGeometry(r*.46,r*.09,r*.12),brow,d*.22,.17,.44,0,d*-.1),HQ=H.getWorldQuaternion(new THREE.Quaternion()).invert();b.userData={q:b.quaternion.clone(),p:b.position.clone(),up:V(0,1,0).applyQuaternion(HQ),r};(a.brows??=[]).push(b)}if(!L.veil)add(new THREE.SphereGeometry(r*.2,10,8),m(L.skin),d*.52,.02,-.02)}
  add(new THREE.SphereGeometry(r*.17,12,10),m(L.skin),0,-.05,.5,0,0,[.9,1.2,1.1]);
  a.mouth=add(new THREE.SphereGeometry(r*.24,16,10),m('#7c3a32'),0,-.215,.47,0,0,[1,.14,.45]);a.mouth.userData=a.mouth.scale.clone();a.arc=add(new THREE.TorusGeometry(r*.26,r*.045,8,18,Math.PI),m('#7c3a32'),0,-.2,.52,0,Math.PI);a.arc.userData={s:a.arc.scale.x};a.arc.visible=false;
  if(L.glasses){for(const d of[-1,1])add(new THREE.TorusGeometry(r*.27,r*.035,8,20),dark,d*.21,.06,.49);add(new THREE.BoxGeometry(r*.2,r*.05,r*.05),dark,0,.07,.51)}
  if(L.stache)add(new THREE.CapsuleGeometry(r*.13,r*.5,4,10),hair,0,-.155,.47,0,Math.PI/2);
  /* البالطو والقميص */
  const wp=n=>a.b[n].getWorldPosition(V()),on=(bn,geo,mat,p,rot)=>{const o=new THREE.Mesh(geo,mat);o.position.copy(p);if(rot)o.rotation.set(...rot);o.castShadow=true;a.b[bn].attach(o);return o},ch=wp('DEF-spine003'),fz=a.chest;
  if(L.coat){const cm=m(L.coat,{side:THREE.DoubleSide});/* ديل البالطو: مشدود على الوسط والفخدين فبيتحرك معاهم */
    const tL=wp('DEF-thighL'),kn=wp('DEF-shinL').y,y1=tL.y+.13,y0=kn-.02,H0=y1-y0,g=new THREE.CylinderGeometry(1,1,H0,36,10,true,.09,Math.PI*2-.18),P=g.attributes.position,n=P.count,I=new Uint16Array(n*4),Wt=new Float32Array(n*4),sk=[a.b['DEF-hips'],a.b['DEF-thighL'],a.b['DEF-thighR']];
    for(let q=0;q<n;q++){const y=P.getY(q)+(y0+y1)/2,d=cl((y1-y)/H0),x=P.getX(q)*(.165+.05*d),z=P.getZ(q)*(.125+.055*d)+tL.z-.005;P.setXYZ(q,x,y,z);const w=sm((d-.12)/.45)*.92,l=sm((x+.1)/.2);I.set([0,1,2,0],q*4);Wt.set([1-w,w*l,w*(1-l),0],q*4)}
    g.setAttribute('skinIndex',new THREE.BufferAttribute(I,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(Wt,4));g.computeVertexNormals();const co=new THREE.SkinnedMesh(g,cm);co.castShadow=co.receiveShadow=true;co.frustumCulled=false;a.obj.add(co);co.updateMatrixWorld(true);co.bind(new THREE.Skeleton(sk),new THREE.Matrix4());
}
  /* المسدس */
  const h=a.b['DEF-handR'],hp=h.getWorldPosition(V()),g=new THREE.Group(),gm=m(L.gun||'#22252b',{roughness:.4});const b=(x,y,z,w,hh,d)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,hh,d),gm);o.position.set(x,y,z);o.castShadow=true;g.add(o)};b(0,.05,.09,.035,.05,.22);b(0,-.02,.0,.032,.12,.05);
  a.gun=g;a.gunHand=h;
  /* حاجات في الإيد */
  const mk=(...L)=>{const q=new THREE.Group();for(const[geo,c,x=0,y=0,z=0]of L){const o=new THREE.Mesh(geo,m(c,{side:THREE.DoubleSide}));o.position.set(x,y,z);o.castShadow=true;q.add(o)}q.visible=false;return q},B=(x,y,z)=>new THREE.BoxGeometry(x,y,z),Y=(a,b,h)=>new THREE.CylinderGeometry(a,b,h,16);
  a.props={pen:mk([Y(.006,.004,.15),'#1b1b1f']),paper:mk([B(.16,.22,.003),'#ffffff',0,.06,0],[B(.11,.006,.005),'#5b6b7a',0,.12,0],[B(.11,.006,.005),'#5b6b7a',0,.09,0],[B(.11,.006,.005),'#5b6b7a',0,.06,0]),phone:mk([B(.075,.15,.012),'#1c2026']),cup:mk([Y(.04,.032,.1),'#e8f0f2'],[Y(.036,.036,.004),'#7a4a2b',0,.05,0]),food:mk([B(.1,.05,.07),'#d9a35a'],[B(.104,.014,.074),'#5d9a3c']),bottle:mk([Y(.035,.035,.11),'#8a5a22'],[Y(.016,.016,.03),'#ffffff',0,.07,0],[Y(.0362,.0362,.05),'#ffffff']),med:mk([B(.12,.08,.05),'#ffffff'],[B(.122,.025,.052),'#0f7f78']),cash:mk([B(.15,.075,.012),'#6fa37a']),cloth:mk([B(.17,.02,.13),'#f0b429'])}}
/* ---------- الأوامر ---------- */
const WALK={walk:['Walk_Loop',1.15],slow:['Walk_Loop',.7],fast:['Walk_Loop',1.7],run:['Jog_Fwd_Loop',3.4],jog:['Jog_Fwd_Loop',2.9],sneak:['Crouch_Fwd_Loop',.95]};
export class World{
  constructor(){this.cmds=[];this.ac={}}
  list(){return Object.values(this.ac)}
  other(a){return(a.tg&&a.tg!==a.id&&this.ac[a.tg])||this.list().find(x=>x!==a)||a}
  others(a){return this.list().filter(x=>x!==a)}
  stand(a,t){if(!a.last.seated)return t;const D=dur.Sitting_Exit;a.add({t0:t,dur:D,clip:'Sitting_Exit',seated:false,fade:.15});a.rest(t+D);return t+D}
  /* الاتنين ما يعدّوش جوه بعض: يلف حواليه لو واقف، ويستنى لحظة لو بيتحرك */
  go(a,t,to,mode='walk',face=null,rest=true){t=this.stand(a,t);const e=a.at(t),os=this.others(a),raw=Array.isArray(to[0]);let A=[e.x,e.z];const end=raw?to[to.length-1]:to,of=os.map(o=>{const q=o.at(Math.max(o.end,t));return[q.x,q.z,.55]});
    const[clip,v]=WALK[mode],R=.44;
    const hit1=(o,p,t0)=>{const n=plen(p)/v,E=p[p.length-1];for(let k=0;k<n;k+=.1){const q=pat(p,k*v),u=o.at(t0+k);if(Math.hypot(q[0]-u.x,q[1]-u.z)<R&&Math.hypot(A[0]-u.x,A[1]-u.z)>R&&u.y<.05)return true}for(let k=t0+n;rest&&k<=Math.max(o.end,t0+n)+.1;k+=.15){const u=o.at(k);if(Math.hypot(E[0]-u.x,E[1]-u.z)<R)return true}return false},hit=(p,t0)=>os.some(o=>hit1(o,p,t0));
    let path=raw?to:findPath(A,to),wait=0;
    /* الكاونتر قافل الطريق: ينط من فوقه بدل ما يعدي من جواه */
    if(!path&&!this.vaulting&&L.counter&&this.behind(e)!==this.behind({x:end[0],z:end[1]})){t=this.over(a,t);const n=a.at(t);A=[n.x,n.z];path=findPath(A,to)}
    if(!path)return t;
    if(hit(path,t)){let best=1e9;const T=[[0,0]];if(rest)for(let k=0;k<8;k++)T.push([Math.cos(k*Math.PI/4)*.7,Math.sin(k*Math.PI/4)*.7]);
      for(const D of T)for(const cx of[null,of]){if(raw&&!cx&&!D[0]&&!D[1]){for(let w=.25;w<=5;w+=.25)if(!hit(to,t+w)){if(w<best){best=w;var bp=to;wait=w}break}continue}
        const e2=[end[0]+D[0],end[1]+D[1]];if((D[0]||D[1])&&!free(...e2))continue;dyn=cx;let p=null;try{p=findPath(A,e2)}finally{dyn=null}if(!p)continue;const c0=(plen(p)-plen(path))/v+(D[0]||D[1]?.8:0);if(c0>=best)continue;
        for(let w=0;w<=5&&c0+w<best;w+=.25)if(!hit(p,t+w)){best=c0+w;var bp=p;wait=w;break}}
      if(bp)path=bp}
    if(wait){if(!a.last.hold)a.rest(t);t+=wait}
    const Q=plen(path);if(Q<.12){if(face!=null)a.rest(t,{ry:face});return t+.4}
    a.add({t0:t,dur:Q/v,path,v,clip,fade:.25,gun:0});t+=Q/v;if(rest)a.rest(t,{gun:0,...(mode==='sneak'?{clip:'Crouch_Idle_Loop'}:{}),...(face!=null?{ry:face}:{})});return t+(rest?.35:0)}
  /* لو واقف لازق في الكرسي أو الكاونتر: ياخد خطوة لأقرب مكان فاضي في نفس الناحية الأول */
  clear(a,t,dir){const q=a.at(t);if(free(q.x,q.z))return t;const bh=this.behind(q),p=nearestFree(q.x,q.z,(X,Z)=>this.behind({x:X,z:Z})===bh&&(!dir||(X-q.x)*dir[0]+(Z-q.z)*dir[1]>-.05)),D=Math.hypot(p[0]-q.x,p[1]-q.z);if(D<.02||D>1.2)return t;
    a.add({t0:t,dur:D/.9,to:p,ry:q.ry,clip:'Walk_Loop',loop:1,fade:.15});a.rest(t+D/.9,{ry:q.ry});return t+D/.9}
  over(a,t){this.vaulting=1;t=this.run({who:a.id,do:'vault',t});this.vaulting=0;return t}
  behind(q){if(!L.counter)return false;const[s,n]=toL(q.x,q.z);return n<0&&Math.abs(s)<L.hw+1.6&&n>-(L.hd+3)}
  near(a,t,gap=.72){const o=this.other(a),q=o.at(Math.max(t,o.end)),p=a.at(t),d=Math.hypot(q.x-p.x,q.z-p.z);if(o.last.seated)this.stand(o,Math.max(o.end,t));if(d<gap+.12&&d>gap-.15)return t;const path=findPath([p.x,p.z],[q.x,q.z]);if(!path)return t;const K=Math.max(.1,plen(path)-gap),c=[];for(let k=0;k<K;k+=.1)c.push(pat(path,k));c.push(pat(path,K));return this.go(a,t,c,'jog')}
  /* حركة تمثيل فوق الوقوف أو القعاد */
  gest(a,t,g,d,p){const st=a.last.seated;a.add({t0:t,dur:d,loop:1,g,prop:p,seated:st,seat:a.last.seat,clip:st?'Sitting_Idle_Loop':'Idle_Loop',gun:0});a.rest(t+d,{gun:0,...(st?{}:{clip:'Idle_Loop'})});return t+d}
  /* يقرّب منه؛ ولو الكاونتر بينهم وهم قريبين يفضل مكانه */
  meet(a,t,gap){const o=this.other(a),p=a.at(t),q=o.at(Math.max(t,o.end));if(this.behind(p)!==this.behind(q)&&Math.hypot(p.x-q.x,p.z-q.z)<2.4)return t;if(Math.hypot(p.x-q.x,p.z-q.z)<=gap+.12)return t;const path=findPath([p.x,p.z],[q.x,q.z]);if(!path)return t;t=this.stand(a,t);const K=Math.max(.1,plen(path)-gap),c=[];for(let k=0;k<K;k+=.1)c.push(pat(path,k));c.push(pat(path,K));t=this.go(a,t,c,'walk');a.last.ry=this.face(a,o,Math.max(t,o.end));return t}
  shelf(a,t){const q=a.at(t);let b=null,bd=1e9;for(const s of L.shelves)for(const k of[0,.25,-.25,.5,-.5]){const p=[s.c[0]+s.al[0]*s.w*k+s.f[0]*(s.d/2+.36),s.c[1]+s.al[1]*s.w*k+s.f[1]*(s.d/2+.36)];if(!free(...p))continue;const h=findPath([q.x,q.z],p);if(h&&plen(h)<bd){bd=plen(h);b={p,ry:Math.atan2(-s.f[0],-s.f[1])}}}return b}
  face(a,b,t){const p=a.at(t),q=b.at(t);return Math.atan2(q.x-p.x,q.z-p.z)}
  run(c){const a=this.ac[c.who];if(!a)return 0;let t=Math.max(a.end,c.t||0);if(c.to_&&this.ac[c.to_])a.tg=c.to_;else if(!a.tg){const p=a.at(t),n=this.others(a).sort((x,y)=>{const f=o=>{const q=o.at(Math.max(t,o.end));return Math.hypot(q.x-p.x,q.z-p.z)};return f(x)-f(y)})[0];a.tg=n?.id}const one=(clip,x={},r={})=>{const d=dur[clip]/(x.rate||1);a.add({t0:t,dur:d,clip,seated:a.last.seated,seat:a.last.seat,...x});a.rest(t+d,r);return t+d};const o=this.other(a);
    switch(c.do){
      case'go':return this.go(a,t,c.to,c.mode);
      case'customer':{if(!L.spots.length)return this.go(a,t,[L.room.x,L.room.z],c.mode);const used=this.list().filter(x=>x!==a).map(x=>x.at(Math.max(t,x.end))),s=L.spots.find(s=>free(...s)&&!used.some(u=>Math.hypot(u.x-s[0],u.z-s[1])<.7))||L.spots[0];return this.go(a,t,s,c.mode||'walk',L.ry+Math.PI)}
      case'sit':{const BH=c.behind||(!c.on&&VERBS[c.v]?.x.behind),busy=q=>this.others(a).some(x=>x.last.seat===q.id&&x.last.seated),all=L.seats.filter(q=>c.on?q.name===c.on:BH?q.behind:1),cur=L.seats.find(q=>q.id===a.last.seat);if(a.last.seated&&(!c.on&&!BH||all.includes(cur)))return t;
        if(!all.length){c.no=BH?'مفيش كرسي ورا '+(L.cname||'الكاونتر'):'مفيش كرسي في المكان ده';return t}const av=all.filter(q=>!busy(q));if(!av.length){c.no='الكرسي مشغول، قوّم اللي قاعد الأول';return t}t=this.stand(a,t);
        const side=q=>this.behind({x:q[0],z:q[1]}),seek=()=>{const p=a.at(t);let b=null;for(const C of av){const cs=side(C.p),f=[Math.sin(C.ry),Math.cos(C.ry)],st=[C.p[0]+f[0]*SEAT.back*a.k,C.p[1]+f[1]*SEAT.back*a.k],sd=[f[1],-f[0]],cand=[[st[0]+f[0]*.2,st[1]+f[1]*.2]];for(const g of[1,-1])cand.push([C.p[0]+sd[0]*.56*g+f[0]*.12,C.p[1]+sd[1]*.56*g+f[1]*.12]);
          let near=cand.filter(q=>free(...q)&&side(q)===cs);if(!near.length)near=[nearestFree(...st,(X,Z)=>side([X,Z])===cs)].filter(q=>side(q)===cs);for(const q of near){const h=findPath([p.x,p.z],q);if(!h)continue;const l=plen(h)+(C.behind&&!BH&&!c.on?3:0);if(!b||l<b.l)b={l,q,C,st}}}return b};
        let b=seek();if(!b&&av.some(C=>side(C.p)!==this.behind(a.at(t)))){t=this.over(a,t);b=seek()}
        if(!b){c.no='مش عارف أوصل للكرسي';return t}const{C,st}=b;t=this.go(a,t,b.q,c.mode||'walk',null,false);const e=a.at(t),D=Math.max(.05,Math.hypot(e.x-st[0],e.z-st[1]));a.add({t0:t,dur:D/1.1,path:[[e.x,e.z],st],v:1.1,clip:'Walk_Loop'});t+=D/1.1;a.rest(t,{ry:C.ry});t+=.45;
        a.add({t0:t,dur:dur.Sitting_Enter,clip:'Sitting_Enter',seated:true,seat:C.id,ry:C.ry,fade:.2});t+=dur.Sitting_Enter;a.rest(t,{ry:C.ry,seat:C.id});return t}
      case'goto':{const all=L.objs.filter(x=>x.name===c.on);if(!all.length){c.no='«'+c.on+'» مش في المكان ده';return t}const p=a.at(t);let b=null;for(const O of all){const sd=[O.f[1],-O.f[0]];let ok=false;for(const g of[.38,.6,.9]){for(const[u,v]of[[0,O.d/2+g],[O.w/2+g,0],[-O.w/2-g,0],[0,-O.d/2-g]]){const q=[O.p[0]+sd[0]*u+O.f[0]*v,O.p[1]+sd[1]*u+O.f[1]*v];if(!free(...q))continue;const h=findPath([p.x,p.z],q);if(!h)continue;ok=true;const l=plen(h)+(v>0?0:1.2);if(!b||l<b.l)b={l,q,O}}if(ok)break}}
        if(!b){c.no='مش عارف أوصل لـ'+c.on;return t}return this.go(a,t,b.q,c.mode||'walk',Math.atan2(b.O.p[0]-b.q[0],b.O.p[1]-b.q[1]))}
      case'stand':return this.stand(a,t);
      case'leaveCounter':{if(!L.counter){c.no='المكان ده مفيهوش كاونتر';return t}const p=a.at(t);let b=null,bl=1e9;for(const g of[1,-1]){const q=W(g*(L.hw-.05),L.hd+1.15);if(!free(...q))continue;const h=findPath([p.x,p.z],q);if(h&&plen(h)<bl){bl=plen(h);b=q}}return b?this.go(a,t,b,c.mode||'walk'):t}
      case'exit':{const D=L.door,k=c.x??(c.who==='f'?.5:-.5);return this.go(a,t,[L.street[0]+(D.al?k:0),L.street[1]+(D.al?0:k)],c.mode||'walk')}
      case'vault':{if(!L.counter){c.no='المكان ده مفيهوش كاونتر';return t}t=this.stand(a,t);const q=a.at(t),bh=this.behind(q),[qs]=toL(q.x,q.z),E=L.hw-.35,m=L.hd+.44,sg=bh?-1:1;let S=null,best=1e9;
        for(let s=-E;s<=E;s+=.05){const from=W(s,sg*m),to=W(s,-sg*m);if(!free(...from)||!free(...to)||L.on.some(([a,b])=>s>a-.24&&s<b+.24))continue;const d=Math.abs(s-(c.s??qs));if(d<best){best=d;S=s}}
        if(S==null){c.no='مفيش مكان فاضي للنط فوق الكاونتر';return t}const A=W(S,sg*m),B=W(S,-sg*m),ry=L.ry+(bh?0:Math.PI);if(Math.hypot(q.x-A[0],q.z-A[1])>.25)t=this.go(a,t,A,'run',null,false);const e=a.at(t);
        /* الرجلين تروح الناحية الفاضية من سطح الكاونتر */const room=g=>Math.min(E+.35,...L.on.map(([x,y])=>g>0?(x>S?x:9):(y<S?-y:9)))-g*S,sw=room(1)>=room(-1)?1:-1,rt=Math.cos(ry)*L.s[0]-Math.sin(ry)*L.s[1]>0?1:-1;
        a.add({t0:t,dur:.8,p:[e.x,e.z],to:B,ry,jump:Math.max(.2,L.h-.6),side:sw*rt,clip:'Jump_Loop',loop:1,fade:.16});t+=.8;
        if(!c.flow){a.add({t0:t,dur:.5,clip:'Jump_Land',ph:.05,ry,fade:.12});t+=.5;a.rest(t)}return t}
      case'roll':{t=this.stand(a,t);const q=a.at(t);let to=null;for(let d=2.4;d>.7&&!to;d-=.4)for(const g of[0,.8,-.8,1.6,-1.6,2.4,-2.4,3.1]){const h=q.ry+g,p=[q.x+Math.sin(h)*d,q.z+Math.cos(h)*d];if(los([q.x,q.z],p)&&free(...p)){to=p;q.ry=h;break}}to??=[q.x,q.z];a.rest(t,{ry:q.ry});t+=.3;a.add({t0:t,dur:dur.Roll/1.25,rate:1.25,to,ry:q.ry,clip:'Roll',fade:.12});t+=dur.Roll/1.25;a.rest(t,{gun:0});return t}
      case'talk':{const d=c.dur||2.4;a.add({t0:t,say:c.say,...(c.mood?{g:c.mood,talk:1}:{}),dur:d,loop:1,clip:a.last.seated?'Sitting_Talking_Loop':a.last.gun?'Pistol_Idle_Loop':'Idle_Talking_Loop',seated:a.last.seated,seat:a.last.seat,gun:a.last.gun,up:a.last.up});a.rest(t+d);return t+d}
      /* ---------- أوامر القاموس ---------- */
      case'g':{const X={...VERBS[c.v].x};if(c.p)X.p=c.p;if(X.st)t=this.stand(a,t);if(X.f&&!a.last.seated){a.rest(t,{ry:this.face(a,o,t),gun:0});t+=.35}return this.gest(a,t,X.g,c.dur||X.d,X.p)}
      case'step':{const X=VERBS[c.v].x;const sat=a.last.seated;t=this.stand(a,t);const h=a.at(t).ry,dx=X.x*Math.cos(h)+X.z*Math.sin(h),dz=-X.x*Math.sin(h)+X.z*Math.cos(h);t=this.clear(a,t,[dx,dz]);const q=a.at(t),esc=!free(q.x,q.z),u=o.at(Math.max(t,o.end));let D=0;for(let d=.1;d<=X.d+.001;d+=.05){const p=[q.x+dx*d,q.z+dz*d];if(!free(...p)&&!(esc&&X.x&&d<.6)||Math.hypot(p[0]-u.x,p[1]-u.z)<.5&&Math.hypot(q.x-u.x,q.z-u.z)>.5)break;D=d}
        if(D<.25||!free(q.x+dx*D,q.z+dz*D)){c.no=X.z<0?(sat||esc?'الكرسي وراه، مفيش مكان يرجع':'وراه حاجة، مفيش مكان يرجع'):X.z>0?'قدامه حاجة، مفيش مكان يتقدم':'مفيش مكان في الناحية دي';return t}const v=.95;a.add({t0:t,dur:D/v,to:[q.x+dx*D,q.z+dz*D],ry:q.ry,clip:'Walk_Loop',loop:1,rate:(X.z<0?-1:1)*v/spd.Walk_Loop,gun:0,fade:.2});a.rest(t+D/v,{ry:q.ry,gun:0});return t+D/v}
      case'enter':{const D=L.door,p=[D.x-D.n[0]*1.5,D.z-D.n[1]*1.5];return this.go(a,t,nearestFree(...p),c.mode||'walk')}
      case'approach':return this.meet(a,t,.85);
      case'spin':{t=this.stand(a,t);const q=a.at(t);a.add({t0:t,dur:1.1,ry:q.ry,spin:Math.PI*2,clip:'Walk_Loop',loop:1,rate:.7});a.rest(t+1.1,{ry:q.ry});return t+1.1}
      case'away':t=this.stand(a,t);a.rest(t,{ry:this.face(a,o,t)+Math.PI});return t+.5;
      case'hop':{t=this.stand(a,t);const q=a.at(t);a.add({t0:t,dur:.62,ry:q.ry,hop:.36,clip:'Jump_Loop',loop:1,fade:.12});a.add({t0:t+.62,dur:.5,clip:'Jump_Land',ph:.05,ry:q.ry,fade:.1});a.rest(t+1.12);return t+1.12}
      case'pace':{t=this.stand(a,t);t=this.clear(a,t);const q=a.at(t);let to=null;for(const g of[1.57,-1.57,.8,-.8,0,3.14]){for(let d=2;d>=1&&!to;d-=.25){const p=[q.x+Math.sin(q.ry+g)*d,q.z+Math.cos(q.ry+g)*d];if(los([q.x,q.z],p)&&free(...p))to=p}if(to)break}if(!to){c.no='المكان ضيق على التمشية';return t}for(const p of[to,[q.x,q.z],to,[q.x,q.z]])t=this.go(a,t,p,'walk',null,false);a.rest(t,{ry:q.ry});return t+.4}
      case'fall':{t=this.stand(a,t);const q=a.at(t);a.add({t0:t,dur:dur.Death01,clip:'Death01',ry:q.ry,fade:.15});a.add({t0:t+dur.Death01-.01,dur:0,hold:1,clip:'Death01',ph:dur.Death01-.05,ry:q.ry,fade:0});return t+dur.Death01}
      case'shake':case'hug':case'give':{const G=c.do,X=VERBS[c.v]?.x||{};t=this.meet(a,t,G==='hug'?.42:.95);if(G!=='give'&&o.last.seated)t=Math.max(t,this.stand(o,Math.max(o.end,t)));t=Math.max(t,o.end);const f=this.face(a,o,t);if(!a.last.seated)a.rest(t,{ry:f,gun:0});if(!o.last.seated)o.rest(t,{ry:f+Math.PI,gun:0});t+=.45;
        if(G==='give'){this.gest(a,t,'give',1.5,X.p||'med');this.gest(o,t+.55,'take',1.7,X.p||'med');return t+2.3}const d=G==='hug'?2.6:2.2;this.gest(a,t,G,d);this.gest(o,t,G,d);return t+d}
      case'throw':{t=Math.max(t,o.end);const f=this.face(a,o,t);if(!a.last.seated)a.rest(t,{ry:f,gun:0});t+=.35;const st=a.last.seated;
        const pr=c.p||'med';this.gest(a,t,'pick',1.2,pr);t+=1.2;this.gest(a,t,'windup',.7,pr);const rel=t+.7;this.gest(a,rel,'fling',.6);
        const p=a.at(rel),q=o.at(rel),D=Math.hypot(q.x-p.x,q.z-p.z)||1,u=[(q.x-p.x)/D,(q.z-p.z)/D],d=Math.min(1.2,Math.max(.7,D/2.6)),low=o.last.seated?.45:0;
        a.flies.push({t0:rel,d,pr,from:[p.x+u[0]*.35,1.45*a.k-(st?.45:0),p.z+u[1]*.35],to:[q.x-u[0]*.15,1.2*o.k-low,q.z-u[1]*.15],down:[q.x-u[0]*.5,.04,q.z-u[1]*.5]});
        const hit=rel+d;if(!o.last.seated){o.add({t0:hit,dur:dur.Hit_Chest,clip:'Hit_Chest',ry:f+Math.PI,fade:.08});o.rest(hit+dur.Hit_Chest,{ry:f+Math.PI})}return hit+.6}
      case'fetch':case'tidy':{const q=a.at(t);t=this.stand(a,t);const s=this.shelf(a,t);if(!s){c.no='مفيش رف قريب';return t}t=this.go(a,t,s.p,c.mode||'walk',s.ry);a.last.ry=s.ry;t=this.gest(a,t+.2,c.do==='fetch'?'pick':'tidy',c.do==='fetch'?1.6:3.2,'med');return t}
      case'slap':case'kick':{t=this.near(a,this.stand(a,t),c.do==='kick'?.95:.68);t=Math.max(t,o.end);const f=this.face(a,o,t),bk=f+Math.PI;a.rest(t,{ry:f,gun:0});o.rest(t,{ry:bk,gun:0,up:0});t+=.4;const D=c.do==='kick'?.95:.8,hit=t+D*.45,n=c.do==='kick'?'Hit_Chest':'Hit_Head';this.gest(a,t,c.do,D);o.add({t0:hit,dur:dur[n],clip:n,ry:bk,fade:.08});o.rest(hit+dur[n],{ry:bk});return t+D}
      case'shoot':{if(!a.last.gun)t=this.run({who:c.who,do:'gun',t});a.add({t0:t,dur:dur.Pistol_Shoot,clip:'Pistol_Shoot',gun:1,fade:.08});a.rest(t+dur.Pistol_Shoot,{gun:1});return t+dur.Pistol_Shoot}
      case'write':{if(a.last.seated){const d=1.4;a.add({t0:t,dur:d,loop:1,clip:'Sitting_Talking_Loop',seated:true,seat:a.last.seat});a.rest(t+d);return t+d}return one('Interact')}
      case'gun':{t=this.stand(a,t);const f=this.face(a,o,t);a.rest(t,{gun:1,clip:'Pistol_Idle_Loop',ry:f,fade:.45});return t+.8}
      case'hide':a.rest(t,{gun:0,clip:a.last.seated?'Sitting_Idle_Loop':'Idle_Loop'});return t+.4;
      case'hands':a.rest(t,{up:1,gun:0});return t+.7;
      case'down':a.rest(t,{up:0});return t+.5;
      case'crouch':t=this.stand(a,t);a.rest(t,{clip:'Crouch_Idle_Loop',gun:0});return t+.4;
      case'look':a.rest(t,{ry:this.face(a,o,t)});return t+.45;
      case'chase':{const q=o.at(Math.max(o.end,t)),p=a.at(t),path=findPath([p.x,p.z],[q.x,q.z]);if(!path)return t;const K=Math.max(.1,plen(path)-.85),cut=[];for(let d=0;d<K;d+=.1)cut.push(pat(path,d));cut.push(pat(path,K));t=this.go(a,t,cut,'run');a.last.ry=null;a.last.ry=this.face(a,o,Math.max(t,o.end));return t}
      case'punch':case'ko':case'shove':case'grab':{t=this.near(a,this.stand(a,t));t=Math.max(t,o.end);const f=this.face(a,o,t),bk=f+Math.PI;a.rest(t,{ry:f,gun:0});o.rest(t,{ry:bk,gun:0,up:0});t+=.4;
        if(c.do==='grab'){a.rest(t,{ry:f,grab:1,fade:.3});o.add({t0:t+.22,dur:dur.Hit_Chest,clip:'Hit_Chest',ry:bk,fade:.1});o.rest(t+.22+dur.Hit_Chest,{ry:bk});return t+.8}
        if(c.do==='shove'){a.add({t0:t,dur:.55,clip:'Push_Loop',ry:f,fade:.15,loop:1,grab:1});a.rest(t+.55,{ry:f});const p=o.at(t);let to=null;for(let d=.9;d>.1&&!to;d-=.2){const e=[p.x+Math.sin(f)*d,p.z+Math.cos(f)*d];if(los([p.x,p.z],e))to=e}o.add({t0:t+.25,dur:.5,clip:'Hit_Chest',rate:.66,ry:bk,to:to||[p.x,p.z],fade:.1});o.rest(t+.75,{ry:bk});return t+.9}
        const n=c.do==='ko'?'Punch_Cross':'Punch_Jab',hit=t+.34;a.add({t0:t,dur:dur[n],clip:n,ry:f,fade:.12});a.rest(t+dur[n]);
        if(c.do==='ko'){o.add({t0:hit,dur:dur.Death01,clip:'Death01',ry:bk,fade:.12});o.add({t0:hit+dur.Death01-.01,dur:0,hold:1,clip:'Death01',ph:dur.Death01-.05,fade:0})}else{o.add({t0:hit,dur:dur.Hit_Head,clip:'Hit_Head',ry:bk,fade:.08});o.rest(hit+dur.Hit_Head,{ry:bk})}return t+dur[n]}
    }return t}
  build(){this.list().forEach(a=>{a.w=this;a.tg=null;a.reset()});this.cams=[{t:0,c:'wide'}];let e=0;
    const asked=[],acts=[];let open=null;
    for(const c of this.cmds){if(c.cam){if(!this.ac[c.who])c.who=this.list()[0].id;if(open)open.end=c.t;open=null;if(c.cam==='auto')continue;
        open={t:c.t,c:c.cam,who:c.who,to:c.to,end:1e9,keep:c.keep,dur:c.dur||(camDur(c.cam)?camDur(c.cam)*({calm:1.6,fast:.5}[this.style]||1):undefined)};asked.push(open);continue}delete c.no;if(!this.ac[c.who]){c.no='الشخصية دي مش موجودة';c.start=c.t||0;continue}c.start=Math.max(this.ac[c.who].end,c.t||0);this.run(c);if(c.no)continue;acts.push(c);
      /* الكاميرا المطلوبة تفضل للفعل اللي بعدها (وكلامه)، وبعدين ترجع تلقائية. «تثبت» تفضل لحد ما يطلب غيرها */
      if(open&&open.c!=='still'&&!open.keep){if(!open.first){open.first=c;open.end=this.ac[c.who].end}else if(c.do==='talk'&&c.who===open.first.who)open.end=this.ac[c.who].end;else{open.end=Math.min(open.end,c.start);open=null}}}
    this.cams=this.direct(asked,acts);
    for(const a of this.list())if(a.segs.length>1)e=Math.max(e,a.end+.6);this.act=e;const lc=this.cams[this.cams.length-1];this.end=Math.max(e,camDur(lc.c)?lc.t+(lc.dur||camDur(lc.c))+.3:0);return this.end}
  /* المخرج التلقائي: لقطة لكل فعل، من غير قطع أسرع من ثانية وربع */
  direct(asked,acts){const A=[{t:0,c:'wide',who:this.list()[0]?.id}];let talk=0;
    for(const c of [...acts].sort((x,y)=>x.start-y.start)){const t=c.start,a=this.ac[c.who],o=(c.to_&&this.ac[c.to_])||this.other(a);if(asked.some(u=>t>=u.t-.05&&t<u.end-.05))continue;
      const p=a.at(t+.5),q=o.at(t+.5),d=Math.hypot(p.x-q.x,p.z-q.z),cat=VERBS[c.v]?.cat;let k='wide';
      if(/^(go|goto|customer|approach|chase|exit|pace|leaveCounter|sit|fetch|tidy)$/.test(c.do))k='follow';
      else if(c.do==='talk')k=talk++%2&&d<3.5&&o!==a?'two':'close';
      else if(/^(vault|roll|fall)$/.test(c.do))k='side';
      else if(/^(punch|ko|slap|kick|shove|grab|shake|hug|give|throw|shoot|hands)$/.test(c.do))k='two';
      else if(c.do==='gun')k=o!==a?'two':'close';
      else if(c.do==='g')k=cat===4||cat===5?'high':cat===6?'two':VERBS[c.v].x.st?'wide':'close';
      const last=A[A.length-1];if(last.c===k&&last.who===c.who)continue;if(A.length>1&&t-last.t<1.25)continue;
      if(t<.05)A[0]={t:0,c:k,who:c.who};else A.push({t,c:k,who:c.who})}
    /* طلبات هشام فوق التلقائي، وبعد ما تخلص نرجع لآخر لقطة تلقائية */
    for(const u of asked){const back=[...A].reverse().find(x=>x.t<=u.end)||A[0];for(let i=A.length-1;i>=0;i--)if(A[i].t>=u.t-.05&&A[i].t<u.end-.05)A.splice(i,1);A.push({t:u.t,c:u.c,who:u.who,to:u.to,dur:u.dur});
      if(u.end<1e8&&!A.some(x=>Math.abs(x.t-u.end)<.05)&&!asked.some(v=>v!==u&&Math.abs(v.t-u.end)<.05)&&acts.some(c=>c.start>=u.end-.05)){const nx=A.find(x=>x.t>=u.end&&x.t<u.end+1.25);if(nx)nx.t=u.end;else A.push({...back,t:u.end,g:undefined})}A.sort((x,y)=>x.t-y.t)}
    return A}
  camAt(t){let r=this.cams[0];for(const c of this.cams)if(c.t<=t+1e-4)r=c;return r}
}
/* ---------- رسم المكان بنفس محرك «ادخل المكان» ---------- */
export function buildScene(rn){
  const S=new THREE.Scene(),M=L.M,P=PLACE3D({T:THREE,R:rn,X:{id:'game',name:M.name||'المكان',desc:M.look||''},M}),world=P.all();
  world.updateMatrixWorld(true);const out=new THREE.Group(),ceil=new THREE.Group(),hang=new THREE.Group(),G={};S.add(out,ceil,hang);const lamps=(M.props||[]).filter(p=>/pendant/.test(spec(M,p).k)).map(p=>[p.x,p.z]);
  /* دمج القطع الثابتة علشان الموبايل ما يتقلش */
  const leaves=[];world.traverse(o=>{if(o.userData.leaf)leaves.push(o)});for(const q of leaves){const m=q.matrixWorld.clone();q.parent.remove(q);m.decompose(q.position,q.quaternion,q.scale);q.rotation.set(0,q.userData.leaf.shut,0);S.add(q)}
  world.traverse(o=>{if(!o.isMesh)return;if(Array.isArray(o.material)||o.isInstancedMesh||o.isSkinnedMesh){const c=o.clone();c.applyMatrix4(o.parent.matrixWorld);out.add(c);return}const bx=new THREE.Box3().setFromObject(o),bc=bx.getCenter(V()),up=bx.min.y>1.9&&lamps.some(l=>Math.hypot(bc.x-l[0],bc.z-l[1])<.25)?2:o.userData.ceil!=null||bx.min.y>L.H-.45?1:0,k=o.material.uuid+(o.castShadow?1:0)+(o.receiveShadow?1:0)+up+o.renderOrder;(G[k]??={o,up,g:[]}).g.push(o)});
  for(const k in G){const{o,up,g}=G[k],gs=g.map(m=>{let q=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();for(const n in q.attributes)if(!/^(position|normal|uv)$/.test(n))q.deleteAttribute(n);if(!q.attributes.normal)q.computeVertexNormals();if(!q.attributes.uv)q.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(q.attributes.position.count*2),2));q.morphAttributes={};q.applyMatrix4(m.matrixWorld);return q}),x=new THREE.Mesh(mergeBufferGeometries(gs),o.material);x.castShadow=o.castShadow;x.receiveShadow=o.receiveShadow;x.renderOrder=o.renderOrder;[out,ceil,hang][up].add(x)}
  const N=L.door.n,c=[(L.X0+L.X1)/2,(L.Z0+L.Z1)/2],a=Math.atan2(N[0],N[1])+.5,sun=new THREE.DirectionalLight('#fff1d8',.95),el=.75;S.background=new THREE.Color('#bcd6ea');
  sun.target.position.set(c[0],.6,c[1]);sun.position.set(c[0]+Math.sin(a)*Math.cos(el)*18,Math.sin(el)*18,c[1]+Math.cos(a)*Math.cos(el)*18);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);const q=Math.hypot(L.X1-L.X0,L.Z1-L.Z0)*.65;Object.assign(sun.shadow.camera,{left:-q,right:q,top:q,bottom:-q,near:1,far:45});sun.shadow.bias=-.0005;sun.shadow.normalBias=.03;S.add(sun,sun.target,new THREE.HemisphereLight('#f1f6fb','#b5a48c',.3));
  const lp=P.lampPos,st=Math.max(1,Math.ceil(lp.length/3));lp.filter((_,i)=>i%st===0).forEach(p=>{const l=new THREE.PointLight('#fff3df',.16,0,1.4);l.position.set(p[0],p[1]-.35,p[2]);S.add(l)});
  const es=new THREE.Scene(),mb=(c,k)=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k),side:THREE.BackSide});es.add(new THREE.Mesh(new THREE.BoxGeometry(12,6,12),mb(M.rooms[0].wall||'#ddd',.75)));for(let i=0;i<3;i++){const p=new THREE.Mesh(new THREE.BoxGeometry(2.4,.1,1),new THREE.MeshBasicMaterial({color:new THREE.Color(2.4,2.3,2.1)}));p.position.set(i*3-3,2.9,0);es.add(p)}
  const pm=new THREE.PMREMGenerator(rn);S.environment=pm.fromScene(es,.03).texture;Object.values(P.MM).forEach(m=>{m.envMapIntensity=(m.envMapIntensity||1)*.42});
  if(L.chair?.own){const g=new THREE.Group(),H=SEAT.h,m=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.7,...o}),b=(w,h,d,x,y,z,mt)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mt);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o)},k=m('#26333f'),r=m('#8a9097',{metalness:.6,roughness:.4});b(.48,.07,.46,0,H-.035,0,k);b(.46,.5,.06,0,H+.4,-.27,k);b(.05,H-.1,.05,0,(H-.05)/2,0,r);b(.5,.04,.06,0,.04,0,r);b(.06,.04,.5,0,.04,0,r);g.position.set(L.chair.p[0],0,L.chair.p[1]);g.rotation.y=L.ry;S.add(g)}
  return{S,ceil,hang,lamps,leaves}}
/* الباب يفتح لما حد يقرّب، ويفضل مفتوح شوية ورا اللي عدّى، وبعدها يقفل لوحده. محسوب من الوقت، فبيطلع نفسه في كل إعادة */
const nearDoor=(w,d,t)=>t>=0&&w.list().some(a=>{const g=a.segs[a.idx(t)];if(!g.path&&!g.to)return false;const q=a.at(t),u=(q.x-d.x)*d.n[0]+(q.z-d.z)*d.n[1],v=(q.x-d.x)*d.n[1]-(q.z-d.z)*d.n[0];return Math.abs(u)<.8&&Math.abs(v)<1.1});
export function swingDoors(w,view,t){for(const q of view.leaves){const d=q.userData.leaf;let k=0;for(let u=0;u<=3.4&&k<1;u+=.1)if(nearDoor(w,d,t-u))k=Math.max(k,u<.35?.25+u*2.14:u<2.5?1:1-(u-2.5)/.9);q.rotation.y=d.shut+(d.open-d.shut)*sm(k)}}
/* ---------- الكاميرات: محسوبة من مكان الكاونتر والباب، وما بتخرجش بره الحيطان ---------- */
const v2=(p,y)=>V(p[0],y,p[1]),inRoom=(p,l)=>{const r=L.rooms.find(q=>Math.abs(l.x-q.x)<=q.w/2&&Math.abs(l.z-q.z)<=q.d/2)||L.room,q=p.clone(),bad=()=>Math.abs(q.x-r.x)>r.w/2-.3||Math.abs(q.z-r.z)>r.d/2-.3||BL.some(b=>b[4]>q.y-.1&&q.x>b[0]-.15&&q.x<b[1]+.15&&q.z>b[2]-.15&&q.z<b[3]+.15);for(let i=0;i<500&&bad();i++)q.lerp(V(l.x,q.y,l.z),.005);q.y=Math.min(q.y,L.H-.3);return q};
const C3=(p,l,f)=>({p:inRoom(p,l),l,f});
const CAMS={
  wide:()=>!L.counter?C3(V(L.room.x+L.n[0]*L.room.w*.45+L.s[0]*1,2.1,L.room.z+L.n[1]*L.room.d*.45+L.s[1]*1),V(L.room.x,.9,L.room.z),64):C3(v2(W(1.0,5.2),2.5),v2(W(-.05,-.2),.98),50),
  door:()=>{const D=L.door;if(D.in)return CAMS.wide();if(!L.counter)return C3(V(D.x-D.n[0]*3.6+D.n[1]*.9,1.9,D.z-D.n[1]*3.6+D.n[0]*.9),V(D.x,1.1,D.z),54);return C3(v2(W(L.hw+.55,-(L.hd+.55)),2.35),V(D.x*.7+L.C[0]*.3,.7,D.z*.62+L.C[1]*.38),58)},
  side:()=>!L.counter?C3(V(L.room.x+L.s[0]*(L.room.w*.42)+L.n[0]*1.2,1.8,L.room.z+L.s[1]*(L.room.d*.42)+L.n[1]*1.2),V(L.room.x,1,L.room.z),62):C3(v2(W(L.hw+1.0,L.hd+3.0),1.95),v2(W(.15,-.15),.95),56),
  top:()=>({p:V(L.room.x,L.H+7,L.room.z+.01),l:V(L.room.x,0,L.room.z),f:Math.min(75,2*Math.atan(Math.max(L.room.d/2+.4,(L.room.w/2+.3)*16/9)/(L.H+7))/DEG)}),
  close:(w,t,a,c)=>{const h=avg(a,t),d=h.ry+pickG(c||{t},a,[.42,-.42,.85,-.85,1.35,-1.35,1.9,-1.9,2.6],1.2,h.hy+.26);return{p:V(h.x+Math.sin(d)*1.2,h.hy+.26,h.z+Math.cos(d)*1.2),l:V(h.x,h.hy-.04,h.z),f:36}},
  ots:(w,t,a)=>{const o=w.other(a),h=avg(a,t),q=avg(o,t),d=Math.atan2(q.x-h.x,q.z-h.z);return{p:V(h.x-Math.sin(d)*.95+Math.cos(d)*-.46,h.hy+.24,h.z-Math.cos(d)*.95-Math.sin(d)*-.46),l:V(q.x,q.hy-.08,q.z),f:46}},
  follow:(w,t,a)=>{const h=avg(a,t,.8),l=V(h.x,.95,h.z);return outOK(V(h.x+L.n[0]*3.1+L.s[0]*1.1,2.05,h.z+L.n[1]*3.1+L.s[1]*1.1),l,56)}};
/* مكان الراس الحقيقي (القاعد راسه أورا من رجليه)، متوسط على لحظات حوالين الوقت */
function avg(a,t,w=.3){let x=0,z=0,n=0,s=0,c=0,y=0;for(let k=-3;k<=3;k++){const T=Math.max(0,t+k*w/3),q=a.at(T),g=a.segs[a.idx(T)],e=g.seated?SEAT.hz:0;x+=q.x+Math.sin(q.ry)*e;z+=q.z+Math.cos(q.ry)*e;y+=g.seated?SEAT.head-(1-a.k)*(SEAT.head-SEAT.h):(/Crouch/.test(g.clip)?1.1:/Death/.test(g.clip)?.3:1.62)*a.k;s+=Math.sin(q.ry);c+=Math.cos(q.ry);n++}return{x:x/n,z:z/n,ry:Math.atan2(s,c),hy:y/n}}
/* المتابعة برّه الباب: الكاميرا تعدّي من فتحة الباب نفسها */
const outOK=(p,l,f)=>{const D=L.door,dp=-((p.x-D.x)*D.n[0]+(p.z-D.z)*D.n[1]);if(D.in||dp>1.6)return C3(p,l,f);const k=1-cl((dp-.1)/1.5),q=p.clone();if(D.al)q.x+=(D.x-q.x)*k;else q.z+=(D.z-q.z)*k;return{p:dp<.5?q:inRoom(q,l),l,f}};
const walled=(p,q)=>{for(let k=.05;k<.95;k+=.04){const u=p.clone().lerp(q,k);if(BL.some(b=>b[4]>u.y&&u.x>b[0]&&u.x<b[1]&&u.z>b[2]&&u.z<b[3]))return true}return false};
/* زاوية فاضية تتختار مرة واحدة وتثبت */
const pickG=(c,a,L_,d,y)=>c.g??=L_.reduce((b,g)=>{const h=avg(a,c.t),p=V(h.x+Math.sin(h.ry+g)*d,y,h.z+Math.cos(h.ry+g)*d),D=inRoom(p,V(h.x,0,h.z)).distanceTo(p)+(walled(p,V(h.x,h.hy,h.z))?3:0);return D<b[1]-.15?[g,D]:b},[L_[0],1e9])[0];
/* حركات الكاميرا: بتبدأ من الكادر اللي قبلها وتتحرك منه */
const lerpC=(a,b,k)=>({p:a.p.clone().lerp(b.p,k),l:a.l.clone().lerp(b.l,k),f:a.f+(b.f-a.f)*k});
const headV=(a,t)=>{const h=avg(a,t);return V(h.x,h.hy-.03,h.z)};
/* متوسط كذا لحظة علشان الكاميرا تمشي ناعمة */
const soft=(f,t)=>{const r=[-.4,-.2,0,.2,.4].map(d=>f(Math.max(0,t+d))),q=r[2];q.p=r.reduce((s,x)=>s.add(x.p),V()).multiplyScalar(.2);return q};
const front=(a,t,g,d,y,f,dy=0)=>{const h=avg(a,t),l=V(h.x,h.hy+dy,h.z);return outOK(V(h.x+Math.sin(h.ry+g)*d,y,h.z+Math.cos(h.ry+g)*d),l,f)};
const hides=(p,q,o,t)=>{const u=headV(o,t),d=q.clone().sub(p),k=cl(u.clone().sub(p).dot(d)/d.lengthSq());return k>.05&&k<.95&&p.clone().addScaledVector(d,k).distanceTo(u)<.45};
const MOV={
  zoom:(w,t,c,a,b,k)=>{const h=headV(a,t),o=w.other(a);if(hides(b.p,h,o,t)||b.p.distanceTo(h)<1.1)return lerpC(b,CAMS.close(w,t,a,c),k);return lerpC(b,{p:b.p,l:h,f:2*Math.atan(.3/b.p.distanceTo(h))/DEG},k)},
  zoomout:(w,t,c,a,b,k)=>lerpC(b,CAMS.wide(w,t,a),k),
  push:(w,t,c,a,b,k)=>{const h=headV(a,t),D=b.p.distanceTo(h),g=D>1.6?Math.min(.5,(D-1.2)/D):0,p=b.p.clone().lerp(h.clone().setY(Math.max(h.y+.15,1.5)),g);return lerpC(b,{p:inRoom(p,h),l:h,f:Math.min(b.f,44)},k)},
  pan:(w,t,c,a,b,k)=>{const o=w.ac[c.to]||w.other(a);return{p:b.p,l:headV(a,t).lerp(headV(o,t),k),f:Math.min(b.f,46)}},
  orbit:(w,t,c,a,b,k)=>soft(u=>{const g=-1.15+2.3*cl((u-c.t)/(c.dur||5));return front(a,u,g,2.1,1.75,48,-.3)},t),
  still:(w,t,c,a,b)=>b,
  eyes:(w,t,c,a)=>{const h=avg(a,t),d=h.ry+pickG(c,a,[.12,.6,-.6,1.1,-1.1],1.05,h.hy+.1);return{p:V(h.x+Math.sin(d)*1.05,h.hy+.1,h.z+Math.cos(d)*1.05),l:V(h.x,h.hy+.035,h.z),f:15}},
  hands:(w,t,c,a)=>{const q=a.b['DEF-handR'].getWorldPosition(V()),h=avg(a,t),d=h.ry-.75;return{p:V(q.x+Math.sin(d)*.95,q.y+.32,q.z+Math.cos(d)*.95),l:q,f:36}},
  behind:(w,t,c,a)=>soft(u=>{const h=avg(a,u,.6);return outOK(V(h.x-Math.sin(h.ry)*2.1-Math.cos(h.ry)*.45,1.95,h.z-Math.cos(h.ry)*2.1+Math.sin(h.ry)*.45),V(h.x+Math.sin(h.ry)*.8,1.25,h.z+Math.cos(h.ry)*.8),56)},t),
  pov:(w,t,c,a)=>{const h=avg(a,t),o=w.other(a),q=headV(o,t),d=Math.atan2(q.x-h.x,q.z-h.z);return{p:V(h.x+Math.sin(d)*.3,h.hy+.02,h.z+Math.cos(d)*.3),l:q.setY(q.y-.12),f:58}},
  low:(w,t,c,a)=>{const y=L.counter&&w.behind(a.at(t))?1.3:.4;return front(a,t,pickG(c,a,[.35,-.35,.8,-.8,1.3,-1.3,1.9,-1.9],1.75,y),1.75,y,50,-.12)},
  high:(w,t,c,a)=>front(a,t,.45,2.1,2.5,48,-.25),
  two:(w,t,c,a)=>soft(u=>{const p=avg(a,u),q=avg(w.other(a),u),m=V((p.x+q.x)/2,1.25,(p.z+q.z)/2),d=Math.hypot(q.x-p.x,q.z-p.z)||1,n=[(q.z-p.z)/d,-(q.x-p.x)/d],D=Math.max(2.3,d*1.5+1);const mk=g=>C3(V(m.x+n[0]*D*g,1.75,m.z+n[1]*D*g),m,56);if(c.g==null)c.g=mk(1).p.distanceTo(m)+.3>=mk(-1).p.distanceTo(m)?1:-1;const b=mk(c.g??1),bd=b.p.distanceTo(m);const h=Math.atan((d/2+.45)/Math.max(.6,bd));b.f=cl(2*Math.atan(Math.tan(h)*16/9)/DEG,38,84);return b},t)};
function shakeC(b,t){const n=(k,f)=>Math.sin(t*f+k)*.6+Math.sin(t*f*2.3+k*3)*.4,x={p:b.p.clone(),l:b.l.clone(),f:b.f};x.p.add(V(n(1,7)*.03,n(2,8)*.03,n(3,6)*.03));x.l.add(V(n(4,9)*.05,n(5,10)*.05,0));return x}
function camPose(w,i,t){const c=w.cams[i],a=w.ac[c.who]||w.list()[0];
  if(c.c==='shake'){return shakeC(i?camPose(w,i-1,t):CAMS.wide(w,t,a),t)}
  const M=MOV[c.c];if(!M)return c.c==='follow'?soft(u=>CAMS.follow(w,u,a),t):/close|ots/.test(c.c)?soft(u=>CAMS[c.c](w,u,a,c),t):CAMS[c.c](w,t,a);
  const need=/zoom|push|pan|still/.test(c.c);if(need)c.base??=i?camPose(w,i-1,c.t):CAMS.wide(w,c.t,a);const go=u=>M(w,u,c,a,c.base,sm((t-c.t)/(c.dur||camDur(c.c)||1)));return/eyes|pov|low|high|push/.test(c.c)?soft(go,t):go(t)}
export function aimCam(cam,w,t,view,forced){let r;if(forced){const k=w.cams;w.cams=[{t:0,...forced}];r=camPose(w,0,t);w.cams=k}else{let i=0;w.cams.forEach((c,k)=>{if(c.t<=t+1e-4)i=k});r=camPose(w,i,t);if(w.style==='shaky'&&w.cams[i].c!=='shake')r=shakeC(r,t)}
  cam.position.copy(r.p);cam.fov=r.f;cam.updateProjectionMatrix();cam.lookAt(r.l);view.ceil.visible=r.p.y<L.H;view.hang.visible=r.p.y<L.H&&!view.lamps.some(l=>Math.hypot(l[0]-r.p.x,l[1]-r.p.z)<3)}
/* ---------- تحميل ---------- */
let grip=null;async function boot(){if(proto)return;
  const rs=await fetch(new URL('model.glb',import.meta.url));if(!rs.ok)throw new Error('ملف الشخصيات ما اتحملش');const bin=await rs.arrayBuffer(),g=await new Promise((o,e)=>new GLTFLoader().parse(bin,'',o,e));proto=g.scene;
  for(const c of g.animations){clips[c.name]=c;dur[c.name]=c.duration}
  /* قياس سرعة كل مشية من القدم نفسها علشان الرجل ما تتزحلقش */
  const o=clone(proto),mx=new THREE.AnimationMixer(o),b={};o.traverse(x=>{if(x.isBone)b[x.name]=x});
  const samp=(n,t)=>{mx.stopAllAction();const a=mx.clipAction(clips[n]);a.reset().play();a.time=t;mx.update(0);o.updateMatrixWorld(true)};
  for(const n of['Walk_Loop','Sprint_Loop','Jog_Fwd_Loop','Crouch_Fwd_Loop']){let v=[],pv={};const N=60,dt=dur[n]/N;for(let i=0;i<=N;i++){samp(n,Math.min(i*dt,dur[n]-.001));for(const f of['DEF-footL','DEF-footR']){const q=b[f].getWorldPosition(V());if(pv[f])v.push([(q.y+pv[f].y)/2,(pv[f].z-q.z)/dt]);pv[f]=q}}
    v=v.filter(x=>x[1]>0).sort((a,c)=>a[0]-c[0]).slice(0,24).map(x=>x[1]).sort((a,c)=>a-c);spd[n]=v[v.length>>1]}
  samp('Sitting_Idle_Loop',0);const h=b['DEF-hips'].getWorldPosition(V());SEAT={hz:b['DEF-head'].getWorldPosition(V()).z+.04,back:-h.z,h:h.y-.1,head:b['DEF-head'].getWorldPosition(V()).y+.1};
  samp('Pistol_Idle_Loop',0);const gh=b['DEF-handR'],gw=new THREE.Matrix4().copy(gh.matrixWorld).invert(),mid=b['DEF-f_middle01R'].getWorldPosition(V());grip={gw,mid}}

/* أشكال جاهزة للشخصيات */
const K=(skin,body,arm,leg,shoe,hair,x={})=>({skin,body,arm,hip:x.coat||leg,leg,shoe,hair,...x});
export const LOOKS={doctor:['دكتور',K('#d9a27c','#f7f9fb','#f7f9fb','#2b3f5c','#22252b','#1f1a18',{glasses:1,coat:'#f7f9fb'})],lady:['دكتورة',K('#dba884','#f7f9fb','#f7f9fb','#39424f','#22252b','#33506b',{veil:1,coat:'#f7f9fb'})],
  old:['راجل كبير',K('#c98f68','#7a4a2b','#efe3c8','#5c6068','#3b2a1f','#d8d8d6',{stache:1})],man:['راجل',K('#c98f68','#3f6fa3','#3f6fa3','#2f3338','#1f1f22','#241c18')],woman:['ست محجبة',K('#dba884','#8c3f5a','#8c3f5a','#3a2f3d','#2a2228','#5a2b52',{veil:1,coat:'#8c3f5a'})],girl:['شابة',K('#e0b08c','#d98a3d','#d98a3d','#3c4a63','#f0efe9','#3a2418',{long:1})],
  boy:['ولد صغير',K('#d6a07a','#d9483b','#d9483b','#2f4a6b','#e9e9e6','#2a1d16',{k:.7})],kid:['بنت صغيرة',K('#e0b08c','#e58fae','#e58fae','#7a5bb0','#f3f0ee','#3a2418',{k:.68,long:1})]};
export async function load(M,cast){await boot();setPlace(M);const w=new World(),used=[];
  cast.forEach((q,i)=>{let st;const seat=i===0&&L.seats.find(x=>x.behind);if(seat){const f=[Math.sin(seat.ry),Math.cos(seat.ry)];st={p:[seat.p[0]+f[0]*SEAT.back,seat.p[1]+f[1]*SEAT.back],ry:seat.ry,seated:1,seat:seat.id}}
    else if(L.door.in||i===0){const c=[L.room.x+(i%2?1:-1)*(.8+.5*(i>>1)),L.room.z+(i>1?1:0)];st={p:nearestFree(...c),ry:L.door.in?(i%2?-Math.PI/2:Math.PI/2):Math.atan2(L.door.n[0],L.door.n[1])}}
    else{const D=L.door,k=(i-1)*.8*(i%2?1:-1);st={p:[L.street[0]+(D.al?k:0)+D.n[0]*(i>1?.5:0),L.street[1]+(D.al?0:k)+D.n[1]*(i>1?.5:0)],ry:L.inRy}}
    const a=w.ac[q.id]=new Actor(q.id,q.name,(LOOKS[q.look]||LOOKS.man)[1],st),{gw,mid}=grip;
    a.obj.scale.setScalar(1);a.obj.updateMatrixWorld(true);a.gun.position.copy(mid).add(V(0,0,-.02));a.gun.updateMatrix();a.gun.matrix.premultiply(gw);a.gun.matrix.decompose(a.gun.position,a.gun.quaternion,a.gun.scale);a.gunHand.add(a.gun);a.gun.visible=false;for(const n in a.props){a.props[n].position.copy(a.gun.position);a.gunHand.add(a.props[n])}a.obj.scale.setScalar(a.k)});
  w.info={spd,SEAT,dur};w.L=L;return w}
export const DEMO=()=>([
  {cam:'wide',t:0},{who:'h',do:'write',t:.2},{cam:'door',t:1.2},{who:'f',do:'customer',t:.8},{cam:'wide',t:4.6},
  {cam:'ots',who:'f',t:7.6},{who:'f',do:'talk',dur:2,t:7.6},{cam:'close',who:'h',t:9.6},{who:'h',do:'talk',dur:1.6,t:9.6},
  {cam:'wide',t:11.2},{cam:'follow',who:'h',t:12.5},{who:'h',do:'leaveCounter',t:11.3},{who:'f',do:'look',t:14.2},
  {who:'f',do:'go',to:W(-.3,2.3),mode:'run',t:15.6},{who:'f',do:'vault',flow:1},{who:'f',do:'exit',mode:'run',x:-1.6},
  {who:'h',do:'go',to:W(-.1,2.1),mode:'run',t:16.6},{who:'h',do:'vault',flow:1},{who:'h',do:'exit',mode:'run',x:-.8},
  {cam:'side',t:15.5},{cam:'door',t:18.5}]).map(c=>c.cam?{...c,keep:1}:c);
export{GEST};
export const blocks=()=>BL;
