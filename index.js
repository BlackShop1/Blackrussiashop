layout("home");
(function(){
  const s=$("#mySrv"),m=$("#srvMsg");
  SERVERS.forEach(n=>{const o=document.createElement("option");o.value=n;o.textContent=n;s.append(o)});
  s.value=getSrv();
  const say=()=>m.textContent=s.value?"Выбран сервер: "+s.value+". Он сохранён и подставится на всех страницах.":"Показываются все серверы.";
  say();
  s.onchange=()=>{setSrv(s.value);say();layout("home");toast("Сервер сохранён")};
})();
/* ---------- баннеры ---------- */
const BN=$("#bn"),BSEC=$("#banners");
let bns=[],bi=0,bTimer=0,bPaused=false,bSeen,bSig="";
const okLink=u=>/^https?:\/\/\S+$/i.test(u||"");
const okMedia=(u,k)=>typeof u==="string"&&(k==="video"?/^(data:video\/(mp4|webm);base64,|https:\/\/\S|banners\/\S)/i:/^(data:image\/(jpeg|png|webp|gif);base64,|https:\/\/\S|banners\/\S)/i).test(u);
function cleanB(b,id){
  if(!b||typeof b!=="object")return null;
  const kind=b.kind==="video"?"video":"image",src=typeof b.src==="string"?b.src.slice(0,600):"";
  const o={id:String(b.id||id).slice(0,40),order:Number(b.order)||0,kind,src,up:b.up?1:0,link:okLink(b.link)?String(b.link).slice(0,600):"",sec:Math.min(30,Math.max(3,Number(b.sec)||6)),ts:Number(b.ts)||0};
  return o.up||(src&&okMedia(src,kind))?o:null;
}
async function bMedia(b){
  if(b.url)return b.url;
  if(b.up){
    const r=await net(DB+"/bmedia/"+encodeURIComponent(b.id)+".json");
    if(r.ok){const j=await r.json();if(typeof j==="string"&&j.startsWith("data:")&&okMedia(j,b.kind))b.url=j}
  }else b.url=b.src;
  return b.url||"";
}
function bPrep(b){
  return b.pr||(b.pr=(async()=>{
    const u=await bMedia(b).catch(()=>"");
    if(!u){b.bad=1;return}
    const m=document.createElement(b.kind==="video"?"video":"img");
    await new Promise(ok=>{
      const t=setTimeout(ok,12000),done=()=>{clearTimeout(t);ok()};
      if(b.kind==="video"){
        m.muted=true;m.defaultMuted=true;m.playsInline=true;m.setAttribute("playsinline","");m.setAttribute("muted","");
        m.preload="auto";m.loop=bns.length===1;m.setAttribute("aria-hidden","true");
        m.onloadeddata=done;m.onerror=()=>{b.bad=1;done()};
        m.onended=()=>{if(bns[bi]!==b)return;if(bPaused){m.currentTime=0;m.play().catch(()=>{})}else bGo(bi+1)};
        b.v=m;m.src=u;
      }else{m.alt="";m.decoding="async";m.onload=done;m.onerror=()=>{b.bad=1;done()};m.src=u}
    });
    if(!b.bad)b.el.append(m);
  })());
}
function bArm(i){
  clearTimeout(bTimer);
  if(bns.length<2||bPaused||document.hidden)return;
  const b=bns[i];bTimer=setTimeout(()=>bGo(i+1),b.kind==="video"?45000:b.sec*1000);
}
async function bGo(i){
  if(!bns.length)return;
  clearTimeout(bTimer);i=(i+bns.length)%bns.length;bi=i;const b=bns[i];
  bns.forEach((x,k)=>{x.el.classList.toggle("on",k===i);x.el.setAttribute("aria-hidden",k!==i);if(k!==i&&x.v)x.v.pause()});
  BN.querySelectorAll(".bnd button").forEach((d,k)=>d.setAttribute("aria-current",k===i));
  await bPrep(b);
  if(bi!==i)return;
  if(bns.every(x=>x.pr&&x.bad)){BSEC.hidden=true;return}
  if(b.bad){if(bns.length>1)bTimer=setTimeout(()=>bGo(i+1),400);return}
  if(b.v){b.v.currentTime=0;b.v.play().catch(()=>{})}
  bArm(i);
  if(bns.length>1)bPrep(bns[(i+1)%bns.length]);
}
function bBuild(){
  clearTimeout(bTimer);BN.textContent="";
  if(!bns.length){BSEC.hidden=true;return}
  BSEC.hidden=false;
  bns.forEach(b=>{
    const s=document.createElement(b.link?"a":"div");s.className="bs";s.setAttribute("aria-hidden","true");
    if(b.link){s.href=b.link;s.target="_blank";s.rel="noopener noreferrer"}
    b.el=s;BN.append(s);
  });
  if(bns.length>1){
    [["l","‹",-1,"Предыдущий баннер"],["r","›",1,"Следующий баннер"]].forEach(([c,t,d,l])=>{const x=document.createElement("button");x.type="button";x.className="bna "+c;x.textContent=t;x.setAttribute("aria-label",l);x.onclick=()=>bGo(bi+d);BN.append(x)});
    const dots=document.createElement("div");dots.className="bnd";
    bns.forEach((b,k)=>{const d=document.createElement("button");d.type="button";d.setAttribute("aria-label","Баннер "+(k+1));d.onclick=()=>bGo(k);dots.append(d)});
    BN.append(dots);
  }
  bGo(0);
}
async function loadBanners(force){
  try{
    let v=null;
    try{const r=await net(DB+"/bts.json",{cache:"no-store"});if(r.ok)v=await r.json()}catch(e){}
    if(!force&&bSeen!==undefined&&v!==null&&v===bSeen)return;
    const r=await net(DB+"/banners.json",{cache:"no-store"});
    if(!r.ok)return;
    const j=await r.json();bSeen=v;
    const list=Object.entries(j&&typeof j==="object"?j:{}).map(([k,x])=>cleanB(x,k)).filter(Boolean).sort((a,b)=>a.order-b.order||a.ts-b.ts).slice(0,5);
    const sig=JSON.stringify(list.map(b=>[b.id,b.order,b.kind,b.src,b.up,b.link,b.sec,b.ts]));
    if(sig===bSig)return;
    bSig=sig;bns=list;bBuild();
  }catch(e){}
}
BN.addEventListener("mouseenter",()=>{bPaused=true;clearTimeout(bTimer)});
BN.addEventListener("mouseleave",()=>{bPaused=false;bArm(bi)});
(function(){let x0=0,y0=0;
  BN.addEventListener("touchstart",e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
  BN.addEventListener("touchend",e=>{const t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;if(bns.length>1&&Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)bGo(bi+(dx<0?1:-1))},{passive:true});
})();
document.addEventListener("visibilitychange",()=>{
  if(!bns.length)return;
  if(document.hidden){clearTimeout(bTimer);const v=bns[bi]&&bns[bi].v;if(v)v.pause()}
  else bGo(bi);
});


loadBanners(true);setInterval(()=>{if(!document.hidden)loadBanners()},45000);
