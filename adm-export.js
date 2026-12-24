/* adm-export.js — 🎬 تصدير الفيديو كادر بكادر (WebCodecs) بدل تسجيل الشاشة لايف.
   كل كادر بيترسم في وقته بالظبط ويتشفّر، والصوت بيتحسب كامل لوحده، فمهما كان الموبايل بطيء مفيش كادر بيقع والصوت ما بيفارقش الصورة.
   لو المتصفح مش بيدعم الطريقة دي، بنرجع للتسجيل القديم. تجميع ملف MP4 بمكتبة mp4-muxer (رخصة MIT، نسخة ثابتة في vendor). */
(function(){
const mc=new MessageChannel(),Q=[];mc.port1.onmessage=()=>{const f=Q.shift();f&&f()};const tick=()=>new Promise(r=>{Q.push(r);mc.port2.postMessage(0)}),nap=ms=>new Promise(r=>setTimeout(r,ms));
let busy=false,stop=false;
async function vcodec(w,h,fps,bitrate){if(!window.VideoEncoder||!window.VideoFrame||!window.Mp4Muxer)return null;const big=w*h>1280*736;
 for(const hw of['no-preference','prefer-software'])for(const c of big?['avc1.640028','avc1.4d0028','avc1.42e028','avc1.64002a']:['avc1.64001f','avc1.4d001f','avc1.42e01f','avc1.640028']){const g={codec:fps>30?c.slice(0,-2)+'2a':c,width:w,height:h,bitrate,framerate:fps,hardwareAcceleration:hw,avc:{format:'avc'}};try{const s=await VideoEncoder.isConfigSupported(g);if(s&&s.supported)return g}catch(e){}}return null}
async function acodec(){if(!window.AudioEncoder)return null;for(const[c,m]of[['mp4a.40.2','aac'],['opus','opus']]){const g={codec:c,sampleRate:48000,numberOfChannels:2,bitrate:160000};try{const s=await AudioEncoder.isConfigSupported(g);if(s&&s.supported)return[g,m]}catch(e){}}return null}
/* الصوت كله بيتحسب مرة واحدة: مؤثرات وموسيقى وتعليق على نفس الخط الزمني */
async function sound(D){if(window.ADM_MUS)await ADM_MUS.ready();const c=new OfflineAudioContext(2,Math.ceil(D*48000),48000);audioStart(0,D,null,c);return c.startRendering()}
/* لقطات الفيديو اللي جوه الإعلان: نستنى الكادر المظبوط قبل الرسم */
function seek(v,t){return new Promise(r=>{if(Math.abs(v.currentTime-t)<.004&&v.readyState>=2&&!v.seeking)return r();let d=0;const f=()=>{if(!d){d=1;clearTimeout(k);v.removeEventListener('seeked',f);r()}},k=setTimeout(f,1500);v.addEventListener('seeked',f);try{v.pause();v.currentTime=t}catch(e){f()}})}
async function clips(t){const{i,lt}=locate(t),need=[[P.scenes[i],lt]];if(i>0&&lt<TR)need.push([P.scenes[i-1],P.scenes[i-1].dur+lt]);for(const[s,l]of need)for(const L of s.layers||[])if(L.type==='video'&&!L.hidden&&VIDS[L.vidId]){const v=VIDS[L.vidId].el;await seek(v,l%(v.duration||10))}}
async function build(o,say){const D=total(),fps=+$('exFps').value||30,small=+$('exRes').value===720;stopPlay();cur.layer=null;sizeCanvas(small?1280:1920);
 if(cv.width%2)cv.width--;if(cv.height%2)cv.height--;const w=cv.width,h=cv.height,vg=await vcodec(w,h,fps,(small?6e6:11e6)*(fps>30?1.4:1));if(!vg)return null;
 const snd=hasAudio(),ag=snd?await acodec():null;if(snd&&!ag)return null;try{await Promise.race([document.fonts.ready,nap(4000)])}catch(e){}
 let bad=null;const mux=new Mp4Muxer.Muxer({target:new Mp4Muxer.ArrayBufferTarget(),fastStart:'in-memory',firstTimestampBehavior:'offset',video:{codec:'avc',width:w,height:h,frameRate:fps},...(ag?{audio:{codec:ag[1],sampleRate:48000,numberOfChannels:2}}:{})});
 const ve=new VideoEncoder({output:(c,m)=>mux.addVideoChunk(c,m),error:e=>bad=e});let ae=null;
 try{ve.configure(vg);
  if(ag){const b=await sound(D);ae=new AudioEncoder({output:(c,m)=>mux.addAudioChunk(c,m),error:e=>bad=e});ae.configure(ag[0]);const n=4800,L=b.getChannelData(0),R=b.getChannelData(1);for(let i=0;i<b.length&&!bad;i+=n){const k=Math.min(n,b.length-i),d=new Float32Array(k*2);d.set(L.subarray(i,i+k),0);d.set(R.subarray(i,i+k),k);const a=new AudioData({format:'f32-planar',sampleRate:48000,numberOfFrames:k,numberOfChannels:2,timestamp:Math.round(i/48000*1e6),data:d});ae.encode(a);a.close()}await ae.flush()}
  const N=Math.round(D*fps),t0=performance.now(),vid=P.scenes.some(s=>(s.layers||[]).some(l=>l.type==='video'));cur.mode='time';
  for(let n=0;n<N;n++){if(bad)throw bad;if(stop)throw Object.assign(new Error('stop'),{stop:1});const t=n/fps;if(vid)await clips(t);const s=locate(t).i;if(s!==cur.scene)cur.scene=s;cur.t=t;renderTime(t);
   const f=new VideoFrame(cv,{timestamp:Math.round(n*1e6/fps),duration:Math.round(1e6/fps),alpha:'discard'});ve.encode(f,{keyFrame:n%(fps*2)===0});f.close();
   const w0=performance.now();while(ve.encodeQueueSize>3&&!bad){await nap(4);if(performance.now()-w0>20000)throw new Error('المشفّر وقف')}
   if(n%3===0){const p=(n+1)/N,el=(performance.now()-t0)/1000;say(p,n>fps?Math.ceil(el/p-el):0);await tick()}}
  await ve.flush();if(bad)throw bad;mux.finalize();return new Blob([mux.target.buffer],{type:'video/mp4'})}
 finally{try{ve.state!=='closed'&&ve.close()}catch(e){}try{ae&&ae.state!=='closed'&&ae.close()}catch(e){}}}
async function go(o,old){if(busy){stop=true;return}busy=true;stop=false;const st=$('recStatus'),prog=$('recProg'),bar=prog.firstElementChild,b=$('rec'),name=b.textContent;let wl=null,blob=null,err=null;
 st.className='status';st.textContent='بجهّز الفيديو…';prog.style.display='block';bar.style.width='0%';b.textContent='⏹️ وقّف التصدير';try{wl=await navigator.wakeLock.request('screen')}catch(e){}
 try{blob=await build(o,(p,left)=>{bar.style.width=Math.round(p*100)+'%';st.textContent='بيصدّر '+Math.round(p*100)+'%'+(left>1?' • فاضل حوالي '+left+' ث':'')})}catch(e){err=e;console.warn('export',e)}
 try{wl&&wl.release()}catch(e){}busy=false;b.textContent=name;pauseAllVideos();sizeCanvas();cur.mode='edit';cur.t=0;refresh();
 if(err&&err.stop){prog.style.display='none';st.textContent='وقفت التصدير.';if(o.fail)o.fail();return}
 if(!blob){old();return}
 lastBlob=blob;const v=$('vid');v.src=URL.createObjectURL(blob);v.style.display='block';$('dlVid').style.display='block';bar.style.width='100%';st.className='status ok';st.textContent='الفيديو جاهز ✓ كل الكادرات كاملة والصوت مظبوط على الصورة.'+(!AU.voice&&!AU.music&&(!P.audio.music||P.audio.music==='none')?' ملاحظة: الإعلان فيه مؤثرات بس، من غير موسيقى ولا تعليق. اكتب «ضع موسيقى» في «اطلب تعديل».':'');if(o.done)o.done(blob)}
/* تحسين الرسومات العامة في الإعلانات المحفوظة قبل كده */
{let k=0;const up=()=>{try{const id=P.brand.logoId;if(id&&!IMGS[id]&&k++<30){setTimeout(up,400);return}let ch=ADM_PRO.fixGlow();if(P.scenes.some(s=>ADM_PRO.isPro(s)&&s.content&&s.content.art==='heart')&&ADM_ART.freshen())ch=true;if(ch){P.scenes.forEach(s=>{if(ADM_PRO.isPro(s)){const c=s.content||{};s.content=Object.assign(extract(s),{art:c.art,artU:c.artU})}});ADM_PRO.relayAll(true);rebuildAll();save();ADM_PRO.panel()}}catch(e){console.warn(e)}};setTimeout(up,700)}
window.ADM_X={go,sound,busy:()=>busy};
})();
