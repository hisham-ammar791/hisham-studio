/* حماية شغل ماكينة الإعلانات ونقل الإعلان كامل من استوديو الإعلانات.
   بيتحمّل بعد كود الماكينة وقبل بدء التشغيل. */
(function(){
  const FB='project_fallback',BK='xfer_backups',IN='adm_in',KEY='hs_adm',TS='hs_adm_ts';
  const S_={ready:false};window.ADM_SAFE=S_;
  let release;S_.readyP=new Promise(r=>release=r);
  const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
  const escH=x=>String(x==null?'':x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  /* ---------- تنبيه ثابت (مش رسالة بتختفي) ---------- */
  function banner(id,msg){
    let b=document.getElementById(id);
    if(!msg){if(b)b.remove();return}
    let box=document.getElementById('safeBox');
    if(!box){box=document.createElement('div');box.id='safeBox';box.style.cssText='position:fixed;top:0;left:0;right:0;z-index:99999;display:flex;flex-direction:column';document.body.appendChild(box)}
    if(!b){b=document.createElement('div');b.id=id;b.setAttribute('role','alert');b.style.cssText='background:#b91c1c;color:#fff;padding:10px;font-weight:700;text-align:center;font-size:14px';box.appendChild(b)}
    b.innerHTML='<div>⚠️ '+escH(msg)+'</div><button type="button" data-s="dl" style="margin:6px 4px 0">⬇️ نزّل نسخة المشروع</button><button type="button" data-s="x" style="margin:6px 4px 0">إخفاء</button>';
    b.querySelector('[data-s=dl]').onclick=()=>$('btnSaveProj').click();
    b.querySelector('[data-s=x]').onclick=()=>b.remove();
  }
  S_.banner=banner;

  /* ---------- المخزن الكبير: بنستنى نتيجة الكتابة الفعلية ---------- */
  async function put(key,val){
    const db=await openDB();if(!db)return false;
    return new Promise(res=>{try{const tx=db.transaction('media','readwrite');tx.oncomplete=()=>res(true);tx.onerror=tx.onabort=()=>res(false);tx.objectStore('media').put(val,key)}catch(e){res(false)}});
  }
  dbPut=async function(key,val){
    const ok=await put(key,val);
    if(!ok)banner('safeMedia','ملف (صورة أو صوت) ما اتحفظش على الجهاز. هيضيع لو قفلت الصفحة.');
    return ok;
  };

  /* ---------- حفظ المشروع ---------- */
  let failing=false,chain=Promise.resolve();
  S_.write=function(){
    const json=snapshot(),ts=Date.now();
    try{
      localStorage.setItem(KEY,json);
      try{localStorage.setItem(TS,String(ts))}catch(e){}
      if(failing){failing=false;banner('safeProj','')}
      chain=chain.then(()=>dbDel(FB));
      return true;
    }catch(e){
      failing=true;
      chain=chain.then(()=>put(FB,{ts,json})).then(ok=>{if(failing)banner('safeProj',ok?'مساحة المتصفح مليانة. المشروع اتحفظ في نسخة احتياطية على الجهاز، ونزّل نسخة كمان للأمان.':'المشروع ما اتحفظش خالص. نزّل نسخة دلوقتي قبل ما تقفل الصفحة.')});
      return false;
    }
  };
  addEventListener('pagehide',()=>{if(S_.ready&&failing)S_.write()});
  addEventListener('hs-quiet',()=>{if(S_.ready){clearTimeout(saveT);S_.write()}});

  async function apply(d){
    delete P.src;P.adType='';Object.assign(P,d.P);cur.scene=Math.max(0,Math.min(d.sel|0,P.scenes.length-1));cur.layer=null;cur.mode='edit';
    await restoreImages();sanitizeMedia();syncTopControls();rebuildAll();
  }
  /* لو آخر حفظ عادي فشل، النسخة الاحتياطية أحدث: نرجّعها قبل أي حفظ جديد */
  let recovering=null;
  S_.recover=function(){return recovering||(recovering=(async()=>{
    let got=false;
    try{const fb=await dbGet(FB);if(fb&&fb.ts>+(lsGet(TS)||0)){await apply(JSON.parse(fb.json));got=true}}
    catch(e){banner('safeProj','تعذّرت استعادة النسخة الاحتياطية.')}
    finally{S_.ready=true;release();panel()}
    if(got){save();toast('رجّعنا آخر شغلك من النسخة الاحتياطية',5000)}
  })())};
  setTimeout(()=>S_.recover(),8000);

  /* ---------- نسخة قبل النقل ---------- */
  S_.backup=async function(){
    const rec={ts:Date.now(),json:snapshot(),voice:await dbGet('aud_voice'),music:await dbGet('aud_music')};
    const old=await dbGet(BK)||[];
    return put(BK,[rec,...old].slice(0,3));
  };
  S_.restore=async function(){
    const L=await dbGet(BK)||[];const rec=L[0];
    if(!rec){toast('مفيش نسخة قبل النقل');return}
    if(!confirm('ترجّع مشروع الماكينة زي ما كان قبل آخر نقل؟ الإعلان المنقول هيتشال من الماكينة (هيفضل في استوديو الإعلانات).'))return;
    clearTimeout(saveT);S_.ready=false;
    for(const k of ['voice','music']){if(rec[k])await put('aud_'+k,rec[k]);else await dbDel('aud_'+k)}
    try{localStorage.setItem(KEY,rec.json);localStorage.setItem(TS,String(Date.now()));await dbDel(FB)}
    catch(e){if(!await put(FB,{ts:Date.now(),json:rec.json})){S_.ready=true;alert('مقدرتش أرجّع المشروع: المساحة مليانة.');return}}
    await put(BK,L.slice(1));
    location.reload();
  };

  /* ---------- استلام الإعلان كامل ---------- */
  S_.takeIncoming=async function(){const x=await dbGet(IN);if(x)await dbDel(IN);return x||null};
  S_.receive=async function(x){
    let miss=0;
    const keep=async data=>{if(!data)return '';const id='src_'+uid();if(await put(id,data))return id;miss++;return ''};
    const src={ts:x.ts,kind:x.kind,sec:x.sec,aspect:x.aspect,adType:x.adType||'',script:x.script,brand:x.brand,shots:[],refs:[]};
    for(const s of x.shots||[])src.shots.push(Object.assign({},s,{img:undefined,imgId:await keep(s.img)}));
    for(const r of x.refs||[])src.refs.push(Object.assign({},r,{img:undefined,imgId:await keep(r.img)}));
    P.src=src;
    const b=x.brand||{},c=b.contacts||{};
    if(b.name)P.brand.name=b.name;
    P.brand.handle=c.mig||c.mfb||'';
    if(+x.sec>0&&(x.kind==='video'||x.kind==='audio')){P.target=+x.sec;durOption();$('target').value=String(P.target)}
    return miss;
  };
  function durOption(){
    const s=$('target'),v=String(P.target);
    if(+v>0&&![...s.options].some(o=>o.value===v)){const o=document.createElement('option');o.value=v;o.textContent=v+' ثانية';s.appendChild(o)}
  }
  const _sync=syncTopControls;syncTopControls=function(){durOption();return _sync.apply(this,arguments)};

  /* ---------- لوحة الإعلان المنقول (بتظهر بس لو فيه إعلان منقول) ---------- */
  async function thumb(id){const d=id&&await dbGet(id);return d?'<img src="'+escH(d)+'" alt="" style="width:64px;height:64px;object-fit:cover;border-radius:8px;flex:none">':''}
  let turn=0;
  /* طريقة تنفيذ كل لقطة، وتركيب ناتجها في مشهدها */
  function way(s,i){
    const k=ADT.exec(Object.assign({},s,{img:s.imgId}),P.adType),n=(ADT.EX.find(e=>e[0]===k)||['',''])[1],sc=P.scenes.find(q=>q.si===i),has=sc&&sc.content&&(sc.content.vid&&VIDS[sc.content.vid]||sc.content.img&&sc.content.img!==s.imgId);
    const need=['ai','blender','real'].includes(k)||k==='img'&&!s.imgId||k==='p3'&&!s.imgId;
    return '<div style="margin-top:4px;display:flex;gap:6px;align-items:center;flex-wrap:wrap"><span style="border:1px solid '+(has||!need?'#2fd3a4':'#eab54f')+';border-radius:999px;padding:2px 9px">'+escH(n)+(has?' ✓ اتركّب':'')+'</span><label class="btnl" style="padding:4px 10px;cursor:pointer">📎 '+(has?'غيّر الناتج':'ركّب الناتج')+'<input type="file" accept="image/*,video/*" data-att="'+i+'" style="display:none"></label></div>';
  }
  async function panel(){
    const my=++turn,src=P.src;let el=document.getElementById('srcBox');
    if(!src){if(el)el.remove();return}
    const names={chars:'شخصية',places:'مكان',props:'غرض',frames:'مرجع كادر'},b=src.brand||{},c=b.contacts||{};
    const brand=[['الاسم',b.name],['الفئة',b.cat],['الجمهور',b.audience],['العرض',b.offer],['الهوية',b.identity],['تليفون',c.mphone],['أرضي',c.mland],['العنوان',c.mloc],['فيسبوك',c.mfb],['إنستجرام',c.mig],['تيك توك',c.mtt]].filter(x=>x[1]).map(x=>'<div>'+x[0]+': '+escH(x[1])+'</div>').join('');
    let shots='';for(let i=0;i<src.shots.length;i++){const s=src.shots[i];shots+='<div style="display:flex;gap:8px;margin-top:8px">'+await thumb(s.imgId)+'<div><b>لقطة '+(i+1)+' • '+escH(s.dur)+'ث</b><div>'+escH(s.lyric)+'</div><div style="opacity:.75">'+[s.screen&&'على الشاشة: '+s.screen,s.desc,s.cam,s.move,s.light,s.look,s.frame].filter(Boolean).map(escH).join(' — ')+'</div>'+way(s,i)+'</div></div>'}
    let refs='';for(const r of src.refs)refs+='<div style="display:flex;gap:8px;margin-top:8px">'+await thumb(r.imgId)+'<div><b>'+escH(names[r.type]||'')+': '+escH(r.name)+'</b><div style="opacity:.75">'+escH(r.note)+'</div></div></div>';
    if(my!==turn)return;
    el=document.getElementById('srcBox');
    if(!el){el=document.createElement('details');el.id='srcBox';el.open=true;el.style.cssText='margin:8px 0;padding:10px;border:1px solid #2fd3a4;border-radius:12px;font-size:13px';$('tab-idea').prepend(el)}
    el.innerHTML='<summary><b>📦 الإعلان المنقول'+(b.name?' «'+escH(b.name)+'»':'')+'</b> — '+src.shots.length+' لقطة، '+src.refs.length+' مرجع'+(ADT.get(src.adType)?'، '+escH(ADT.name(src.adType)):'')+(+src.sec?'، '+escH(src.sec)+' ثانية':'')+'</summary>'
      +brand+shots+refs
      +(src.shots.length?'<button type="button" data-s="build" style="width:100%;margin-top:10px">🎬 ابنِ مشهد لكل لقطة</button><button type="button" data-s="studio" style="width:100%;margin-top:6px">🔁 ابعت تعديلاتي للاستوديو</button>':'')
      +'<button type="button" data-s="back" style="width:100%;margin-top:6px">↩️ رجّع مشروع الماكينة اللي قبل النقل</button>';
    const bb=el.querySelector('[data-s=build]');if(bb)bb.onclick=()=>ADM_TYPES.build();
    const bk=el.querySelector('[data-s=studio]');if(bk)bk.onclick=()=>ADM_TYPES.back();
    el.querySelectorAll('[data-att]').forEach(e=>e.onchange=()=>{const f=e.files[0];e.value='';ADM_TYPES.attach(+e.dataset.att,f)});
    el.querySelector('[data-s=back]').onclick=S_.restore;
  }
  S_.panel=panel;
  /* إعلان جديد أو فتح مشروع: ما يفضلش إعلان منقول من قبله */
  $('newAd2').addEventListener('click',()=>{if(!P.scenes.length){delete P.src;panel();save()}});
  const _apply=applySnapshot;applySnapshot=function(str){delete P.src;_apply(str);panel()};
})();
