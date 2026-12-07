layout("home");

/* ---------- описание: свернуть / развернуть ---------- */
(function(){
  const d=$("#dsc"),t=$("#dscT");if(!d||!t)return;
  const lab=t.querySelector("span");let open=false;
  t.onclick=()=>{
    open=!open;t.setAttribute("aria-expanded",open);lab.textContent=open?"Свернуть":"Подробнее";
    if(open){d.classList.add("open");d.style.maxHeight=d.scrollHeight+"px";setTimeout(()=>{if(open)d.style.maxHeight="none"},480)}
    else{d.style.maxHeight=d.scrollHeight+"px";d.offsetHeight;d.classList.remove("open");d.style.maxHeight=""}
  };
})();

/* ---------- логотип: прилетает издалека, делает круг, взрывается и встаёт на место ---------- */
(function(){
  const box=document.querySelector(".hr"),img=box&&box.querySelector("img"),hero=document.querySelector(".hero");
  if(!img||!hero)return;
  const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(reduce||!img.animate){img.classList.remove("pre");return}
  const easeIO=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,easeO=t=>1-Math.pow(1-t,3);
  const SH=getComputedStyle(img).filter;let run=0,anims=[];
  const flt=x=>(SH&&SH!=="none"?SH+" ":"")+x;
  function stop(){anims.forEach(a=>{try{a.cancel()}catch(e){}});anims=[];box.querySelectorAll(".fx").forEach(e=>e.remove())}
  function fx(css){const e=document.createElement("div");e.className="fx";e.style.cssText=css;box.append(e);return e}
  function burst(W){
    const cols=["#ff5a1f","#d71920","#ffffff","#ffb347","#ff3b1f"];
    const ring=(c,w,sc,ms,dl)=>{const e=fx("width:"+W*.3+"px;height:"+W*.3+"px;margin:"+(-W*.15)+"px 0 0 "+(-W*.15)+"px;border-radius:50%;border:"+w+"px solid "+c);
      anims.push(e.animate([{transform:"scale(.2)",opacity:.95},{transform:"scale("+sc+")",opacity:0}],{duration:ms,delay:dl,easing:"cubic-bezier(.1,.7,.2,1)",fill:"both"}))};
    ring("#fff",4,6,700,0);ring("#ff5a1f",6,9,950,70);
    const fl=fx("width:"+W*1.6+"px;height:"+W*1.6+"px;margin:"+(-W*.8)+"px 0 0 "+(-W*.8)+"px;border-radius:50%;background:radial-gradient(circle,#fff,rgba(255,140,40,.8) 35%,transparent 70%)");
    anims.push(fl.animate([{transform:"scale(.2)",opacity:1},{transform:"scale(1.2)",opacity:0}],{duration:520,easing:"ease-out",fill:"both"}));
    for(let k=0;k<44;k++){
      const w=4+Math.random()*7,h=w*(1.5+Math.random()*2),c=cols[k%cols.length];
      const e=fx("width:"+w+"px;height:"+h+"px;background:"+c+";clip-path:polygon(50% 0,100% 100%,0 100%);box-shadow:0 0 8px "+c);
      const a=Math.random()*Math.PI*2,d=W*(.5+Math.random()*1.1),dx=Math.cos(a)*d,dy=Math.sin(a)*d,r=Math.random()*720-360;
      anims.push(e.animate([{transform:"translate(-50%,-50%) translate(0,0) rotate(0) scale(1)",opacity:1},
        {transform:"translate(-50%,-50%) translate("+dx+"px,"+dy+"px) rotate("+r+"deg) scale(.2)",opacity:0}],
        {duration:650+Math.random()*650,easing:"cubic-bezier(.1,.8,.3,1)",fill:"both"}));
    }
    const boom=img.animate([
      {transform:"translate(0,0) scale(1.15) rotate(-4deg)",filter:flt("brightness(1)"),offset:0},
      {transform:"translate(0,0) scale(.7) rotate(-4deg)",filter:flt("brightness(1.8)"),offset:.18},
      {transform:"translate(0,0) scale(1.5) rotate(-4deg)",filter:flt("brightness(3.2) saturate(1.6)"),offset:.34},
      {transform:"translate(0,0) scale(.93) rotate(-4deg)",filter:flt("brightness(1.2)"),offset:.62},
      {transform:"translate(0,0) scale(1.04) rotate(-4deg)",filter:flt("brightness(1)"),offset:.82},
      {transform:"translate(0,0) scale(1) rotate(-4deg)",filter:flt("brightness(1)"),offset:1}
    ],{duration:900,easing:"ease-out"});
    anims.push(boom);
    hero.animate([{transform:"translate(0,0)"},{transform:"translate(-4px,3px)"},{transform:"translate(4px,-3px)"},{transform:"translate(-2px,2px)"},{transform:"translate(0,0)"}],{duration:380,delay:300});
  }
  function play(){
    stop();const my=++run,W=img.offsetWidth||150;
    const R=W*.8,S={x:-W*2.2,y:-W*1.5},E={x:-R,y:0},N=90,fr=[];
    for(let i=0;i<=N;i++){
      const t=i/N;let x,y,s,rot;
      if(t<.4){const u=easeO(t/.4);x=S.x+(E.x-S.x)*u;y=S.y+(E.y-S.y)*u-Math.sin(u*Math.PI)*W*.35;s=.04+.5*u;rot=-40+36*u}
      else{const k=(t-.4)/.6,th=Math.PI+Math.PI*2*k,r=R*(1-easeIO(k));x=r*Math.cos(th);y=r*Math.sin(th);s=.54+.61*easeIO(k);rot=-4-22*Math.sin(Math.PI*2*k)}
      fr.push({transform:"translate("+x.toFixed(1)+"px,"+y.toFixed(1)+"px) scale("+s.toFixed(3)+") rotate("+rot.toFixed(1)+"deg)",opacity:Math.min(1,t/.1),offset:t});
    }
    const fly=img.animate(fr,{duration:2500,easing:"linear",fill:"forwards"});
    anims.push(fly);img.classList.remove("pre");
    fly.finished.then(()=>{if(my!==run)return;burst(W);fly.cancel()}).catch(()=>{});
  }
  let started=false;
  const go=()=>{if(started)return;started=true;play()};
  (img.decode?img.decode():Promise.resolve()).catch(()=>{}).then(()=>requestAnimationFrame(go));
  setTimeout(()=>{go();img.classList.remove("pre")},3500); /* страховка: логотип никогда не останется скрытым */
  img.addEventListener("click",()=>{if(started)play()});
})();
(function(){
  const s=$("#mySrv"),m=$("#srvMsg");
  SERVERS.forEach(n=>{const o=document.createElement("option");o.value=n;o.textContent=n;s.append(o)});
  s.value=getSrv();
  const say=()=>m.textContent=s.value?"Выбран: "+s.value+". Сайт запомнит.":"Показываются все серверы.";
  say();
  s.onchange=()=>{setSrv(s.value);say();layout("home");toast("Сервер сохранён")};
})();
/* ---------- баннеры ---------- */
const BN=$("#bn"),BSEC=$("#banners");
let bRest=0,bns=[],bi=0,bTimer=0,bPaused=false,bSeen,bSig="";
const okLink=u=>/^https?:\/\/\S+$/i.test(u||"");
const okMedia=(u,k)=>typeof u==="string"&&(k==="video"?/^(data:video\/(mp4|webm);base64,|https:\/\/\S|banners\/\S)/i:/^(data:image\/(jpeg|png|webp|gif);base64,|https:\/\/\S|banners\/\S)/i).test(u);
function cleanB(b,id){
  if(!b||typeof b!=="object")return null;
  const kind=b.kind==="video"?"video":"image",src=typeof b.src==="string"?b.src.slice(0,600):"";
  const o={id:String(b.id||id).slice(0,40),order:Number(b.order)||0,kind,src,up:b.up?1:0,link:okLink(b.link)?String(b.link).slice(0,600):"",sec:Math.min(30,Math.max(3,Number(b.sec)||6)),ts:Number(b.ts)||0};
  return o.up||(src&&okMedia(src,kind))?o:null;
}
const mkey=b=>location.protocol.startsWith("http")?location.origin+"/__bm/"+encodeURIComponent(b.id)+"."+b.ts:"";
async function mGet(b){try{const k=mkey(b);if(!k||!window.caches)return null;const c=await caches.open("bm-media-12"),r=await c.match(k);return r?await r.blob():null}catch(e){return null}}
async function mSet(b,blob){try{const k=mkey(b);if(!k||!window.caches)return;const c=await caches.open("bm-media-12");
  (await c.keys()).forEach(q=>{if(q.url.includes("/__bm/"+encodeURIComponent(b.id)+".")&&q.url!==k)c.delete(q)});
  await c.put(k,new Response(blob,{headers:{"content-type":blob.type||"application/octet-stream"}}))}catch(e){}}
async function bMedia(b){
  if(b.url)return b.url;
  if(b.up){
    /* загруженное в базу уже лежало у человека на устройстве — берём оттуда, без повторного скачивания */
    const hit=await mGet(b);if(hit){b.url=URL.createObjectURL(hit);return b.url}
    const r=await net(DB+"/bmedia/"+encodeURIComponent(b.id)+".json");
    if(r.ok){const j=await r.json();if(typeof j==="string"&&j.startsWith("data:")&&okMedia(j,b.kind))b.url=j}
    /* data: превращаем в blob — стартует заметно быстрее — и запоминаем на устройстве */
    if(b.url&&b.url.startsWith("data:")){
      try{const bl=await (await fetch(b.url)).blob();b.url=URL.createObjectURL(bl);mSet(b,bl)}catch(e){}
    }
  }else b.url=b.src;
  return b.url||"";
}
function bPrep(b){
  return b.pr||(b.pr=(async()=>{
    const u=await bMedia(b).catch(()=>"");
    if(!u){b.bad=1;return}
    const m=document.createElement(b.kind==="video"?"video":"img");
    b.el.append(m); /* сразу в страницу (скрыто) — браузер грузит ролик заранее */
    await new Promise(ok=>{
      const t=setTimeout(ok,15000),done=()=>{clearTimeout(t);ok()};
      if(b.kind==="video"){
        m.muted=true;m.defaultMuted=true;m.playsInline=true;m.setAttribute("playsinline","");m.setAttribute("muted","");
        m.preload=b===bns[0]?"auto":"auto";m.loop=bns.length===1;m.setAttribute("aria-hidden","true");
        m.onloadeddata=done;m.onerror=()=>{b.bad=1;done()};
        m.onended=()=>{if(bns[bi]!==b)return;if(bPaused){m.currentTime=0;m.play().catch(()=>{})}else bGo(bi+1)};
        b.v=m;m.src=u;m.load();
      }else{m.alt="";m.decoding="async";if(b===bns[0])m.fetchPriority="high";m.onload=done;m.onerror=()=>{b.bad=1;done()};m.src=u}
    });
    if(b.bad)m.remove();
  })());
}
function bArm(i){
  clearTimeout(bTimer);
  if(bns.length<2||bPaused||document.hidden)return;
  const b=bns[i];bTimer=setTimeout(()=>bGo(i+1),b.kind==="video"?45000:b.sec*1000);
}
/* запускаем ролик и ждём, пока пойдёт первый кадр — только потом показываем слайд */
function bStart(v){
  return new Promise(ok=>{
    let d=0;const f=()=>{if(!d){d=1;ok()}};
    setTimeout(f,900);
    v.addEventListener("playing",()=>setTimeout(f,40),{once:true});
    try{v.currentTime=0}catch(e){}
    const p=v.play();if(p&&p.catch)p.catch(f);
  });
}
let bTok=0;
async function bGo(i){
  if(!bns.length)return;
  clearTimeout(bTimer);i=(i+bns.length)%bns.length;const my=++bTok,b=bns[i];
  await bPrep(b);
  if(my!==bTok)return;
  if(bns.every(x=>x.pr&&x.bad)){BSEC.hidden=true;return}
  if(b.bad){if(bns.length>1)bTimer=setTimeout(()=>bGo(i+1),300);return}
  if(b.v)await bStart(b.v);
  if(my!==bTok)return;
  bi=i;BN.classList.add("rdy");
  bns.forEach((x,k)=>{
    x.el.classList.toggle("on",k===i);x.el.setAttribute("aria-hidden",k!==i);
    /* ушедший ролик после затухания ставим на начало — к следующему показу он уже готов */
    if(k!==i&&x.v)setTimeout(()=>{if(bi!==k){x.v.pause();try{x.v.currentTime=0}catch(e){}}},700);
  });
  BN.querySelectorAll(".bnd button").forEach((d,k)=>d.setAttribute("aria-current",k===i));
  bArm(i);
  if(!bRest){bRest=1;(async()=>{for(const x of bns.slice())await bPrep(x)})()} /* первый показан — остальные догружаем по очереди, не мешая друг другу */
}
function bBuild(){
  clearTimeout(bTimer);bTok++;bRest=0;BN.textContent="";BN.classList.remove("rdy");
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
const BCK="bm_bn_cache";
function applyList(list,fromCache){
  const sig=JSON.stringify(list.map(b=>[b.id,b.order,b.kind,b.src,b.up,b.link,b.sec,b.ts]));
  if(sig===bSig)return;
  bSig=sig;bns=list;bBuild();
}
async function loadBanners(force){
  try{
    const tsP=net(DB+"/bts.json",{cache:"no-store"}).then(r=>r.ok?r.json():null).catch(()=>null);
    const bnP=(force||bSeen===undefined)?net(DB+"/banners.json",{cache:"no-store"}):null;
    const v=await tsP;
    if(!force&&bSeen!==undefined&&v!==null&&v===bSeen)return;
    const r=await (bnP||net(DB+"/banners.json",{cache:"no-store"}));
    if(!r.ok)return;
    const j=await r.json();bSeen=v;
    const list=Object.entries(j&&typeof j==="object"?j:{}).map(([k,x])=>cleanB(x,k)).filter(Boolean).sort((a,b)=>a.order-b.order||a.ts-b.ts).slice(0,5);
    try{localStorage.setItem(BCK,JSON.stringify(list))}catch(e){}
    applyList(list);
  }catch(e){}
}
/* список баннеров с прошлого визита — показываем сразу, не дожидаясь базы */
(function(){
  try{
    const c=JSON.parse(localStorage.getItem(BCK)||"[]");
    const list=(Array.isArray(c)?c:[]).map(x=>cleanB(x,x&&x.id)).filter(Boolean).slice(0,5);
    if(list.length)applyList(list,true);
  }catch(e){}
})();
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

const cnt=async p=>{try{const x=await net(DB+"/"+p+".json?shallow=true",{cache:"no-store"});const o=await x.json();return Object.keys(o&&typeof o==="object"?o:{}).filter(k=>k[0]!=="_")}catch(e){return null}};
let ids=[];
async function stats(){
  ids=await cnt("ads")||[];const b=await cnt("buyouts");
  $("#stA").textContent=ids.length;$("#stB").textContent=b?b.length:0;
  const sv=await Promise.all(ids.map(id=>net(DB+"/ads/"+encodeURIComponent(id)+"/srv.json").then(x=>x.json()).catch(()=>null)));
  const m={};sv.forEach(v=>{if(typeof v==="string"&&v)m[v]=(m[v]||0)+1});
  const top=Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,5),box=$("#stTop");box.textContent="";
  if(!top.length)box.textContent="Пока нет данных.";
  top.forEach(([n,k])=>{const r=document.createElement("div");r.className="sbar";const a=document.createElement("span"),i=document.createElement("i"),c=document.createElement("b");a.textContent=n;i.style.width=Math.round(k/top[0][1]*100)+"%";c.textContent=k;r.append(a,i,c);box.append(r)});
  rnd();
}
async function rnd(){
  const box=$("#rnd");if(!ids.length){box.textContent="Пока нет объявлений.";return}
  try{
    const id=ids[Math.floor(Math.random()*ids.length)],v=await (await net(DB+"/ads/"+encodeURIComponent(id)+".json",{cache:"no-store"})).json(),a=keep(v&&{...v,id:v.id||id});if(!a)throw 0;
    const c=document.createElement("article");c.className="card"+(a.type==="buy"?" buy":"");
    const ph=document.createElement("div");ph.className="ph";
    if(a.photos[0]){const im=document.createElement("img");im.src=a.photos[0];im.alt=a.title;ph.append(im)}else{const n=document.createElement("div");n.className="none";n.textContent=a.cat;ph.append(n)}
    const bd=document.createElement("div");bd.className="body";
    const cat=document.createElement("div");cat.className="cat";cat.textContent=a.cat+(a.srv?" · "+a.srv:"");
    const h=document.createElement("h3");h.textContent=a.title;
    const pr=document.createElement("div");pr.className="price"+(a.price?"":" neg");pr.textContent=a.price?fmt(a.price):"Цена договорная";
    const l=document.createElement("a");l.className="btn";l.href="ads.html";l.textContent="Все объявления";
    bd.append(cat,h,pr,l);c.append(ph,bd);box.textContent="";box.append(c);
  }catch(e){box.textContent="Не удалось загрузить объявление."}
}
$("#rndBtn").onclick=rnd;stats();

/* тех-админ открывается только по адресу сайта + #tehadmin */
$("#toSite").onclick=e=>{e.preventDefault();location.hash=""};

