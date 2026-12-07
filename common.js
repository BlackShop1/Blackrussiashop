const CATS=["Дома","Квартиры","Бизнесы","Машины","Скины","Сим карты","Номерные знаки","Аксессуары"];
const SERVERS=["RED", "GREEN", "BLUE", "YELLOW", "ORANGE", "PURPLE", "LIME", "PINK", "CHERRY", "BLACK", "INDIGO", "WHITE", "MAGENTA", "CRIMSON", "GOLD", "AZURE", "PLATINUM", "AQUA", "GRAY", "ICE", "CHILLI", "CHOCO", "MOSCOW", "SPB", "UFA", "SOCHI", "KAZAN", "SAMARA", "ROSTOV", "ANAPA", "EKB", "KRASNODAR", "ARZAMAS", "NOVOSIB", "GROZNY", "SARATOV", "OMSK", "IRKUTSK", "VOLGOGRAD", "VORONEZH", "BELGOROD", "MAKHACHKALA", "VLADIKAVKAZ", "VLADIVOSTOK", "KALININGRAD", "CHELYABINSK", "KRASNOYARSK", "CHEBOKSARY", "KHABAROVSK", "PERM", "TULA", "RYAZAN", "MURMANSK", "PENZA", "KURSK", "ARKHANGELSK", "ORENBURG", "KIROV", "KEMEROVO", "TYUMEN", "TOLYATTI", "IVANOVO", "STAVROPOL", "SMOLENSK", "PSKOV", "BRYANSK", "OREL", "YAROSLAVL", "BARNAUL", "LIPETSK", "ULYANOVSK", "YAKUTSK", "TAMBOV", "BRATSK", "ASTRAKHAN", "CHITA", "KOSTROMA", "VLADIMIR", "KALUGA", "NOVGOROD (N.NOVGOROD)", "TAGANROG", "VOLOGDA", "TVER", "TOMSK", "IZHEVSK", "SURGUT", "PODOLSK", "MAGADAN", "CHEREPOVETS", "NORILSK", "ASTANA", "TASHKENT", "MINSK"];
const $=s=>document.querySelector(s);
const getSrv=()=>{try{const v=localStorage.getItem("bm_srv")||"";return SERVERS.includes(v)?v:""}catch(e){return""}};
const setSrv=v=>{try{localStorage.setItem("bm_srv",v)}catch(e){}};
const st={cat:"",type:"",srv:getSrv(),q:"",sort:"new",kind:"sell",photos:[]};
let ads=[],mine=[];
try{mine=JSON.parse(localStorage.getItem("bm_mine")||"[]")}catch(e){}
let tok={};try{tok=JSON.parse(localStorage.getItem("bm_tok")||"{}")}catch(e){}
const saveMine=()=>{try{localStorage.setItem("bm_mine",JSON.stringify(mine));localStorage.setItem("bm_tok",JSON.stringify(tok))}catch(e){}};
function toast(t){const e=$("#toast");e.textContent=t;e.style.display="block";clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display="none",3200)}
const fmt=n=>Number(n).toLocaleString("ru-RU")+" $";
function ago(ts){const m=Math.floor((Date.now()-ts)/6e4);if(m<1)return"только что";if(m<60)return m+" мин назад";const h=Math.floor(m/60);if(h<24)return h+" ч назад";return Math.floor(h/24)+" дн назад"}

const NODE=(window.CFG||{}).node||"ads",PH=NODE==="ads"?"photos":NODE+"_ph",LAST=NODE==="ads"?"last":NODE+"_last";
/* ---------- данные ---------- */
/* Общая база: Firebase Realtime Database (бесплатно). Адрес базы вписывается сюда один раз:
   откройте сайт с адресом ...#setup, проверьте базу и скачайте готовый index.html. */
const DB_URL="https://market-eea9b-default-rtdb.firebaseio.com";
const DB=DB_URL.replace(/\/+$/,"");
const REMOTE=!!DB;
let loc=[];
function clean(a){
  if(!a||typeof a!=="object")return null;
  const s=(v,n)=>String(v==null?"":v).slice(0,n);
  const o={id:s(a.id,40),type:a.type==="buy"?"buy":"sell",cat:CATS.includes(a.cat)?a.cat:null,srv:SERVERS.includes(a.srv)?a.srv:"",title:s(a.title,60),nick:s(a.nick,30),desc:s(a.desc!=null?a.desc:a.descr,600),tg:s(a.tg,32),
    price:Math.max(0,Math.floor(Number(a.price))||0),ts:Number(a.ts)||0,
    photos:(Array.isArray(a.photos)?a.photos:[]).filter(p=>typeof p==="string"&&p.startsWith("data:image/jpeg;base64,")&&p.length<80000).slice(0,3),hq:a.hq?1:0};
  return o.id&&o.cat&&o.title&&/^[A-Za-z0-9_]{5,32}$/.test(o.tg)?o:null;
}
const keep=a=>{const c=clean(a);return c?{...c,th:String(a.th||"").slice(0,64)}:null};
/* crypto.randomUUID и crypto.subtle есть только на https и в новых браузерах — без них публикация падала */
function uid(){
  try{if(crypto.randomUUID)return crypto.randomUUID()}catch(e){}
  const b=new Uint8Array(16);
  try{crypto.getRandomValues(b)}catch(e){for(let i=0;i<16;i++)b[i]=Math.random()*256}
  b[6]=b[6]&15|64;b[8]=b[8]&63|128;
  const h=[...b].map(x=>x.toString(16).padStart(2,"0")).join("");
  return h.slice(0,8)+"-"+h.slice(8,12)+"-"+h.slice(12,16)+"-"+h.slice(16,20)+"-"+h.slice(20);
}
function sha256(s){
  const K="428a2f98 71374491 b5c0fbcf e9b5dba5 3956c25b 59f111f1 923f82a4 ab1c5ed5 d807aa98 12835b01 243185be 550c7dc3 72be5d74 80deb1fe 9bdc06a7 c19bf174 e49b69c1 efbe4786 0fc19dc6 240ca1cc 2de92c6f 4a7484aa 5cb0a9dc 76f988da 983e5152 a831c66d b00327c8 bf597fc7 c6e00bf3 d5a79147 06ca6351 14292967 27b70a85 2e1b2138 4d2c6dfc 53380d13 650a7354 766a0abb 81c2c92e 92722c85 a2bfe8a1 a81a664b c24b8b70 c76c51a3 d192e819 d6990624 f40e3585 106aa070 19a4c116 1e376c08 2748774c 34b0bcb5 391c0cb3 4ed8aa4a 5b9cca4f 682e6ff3 748f82ee 78a5636f 84c87814 8cc70208 90befffa a4506ceb bef9a3f7 c67178f2".split(" ").map(x=>parseInt(x,16)),
  H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19],
  m=new TextEncoder().encode(s),l=m.length,n=(l+72>>6)<<6,p=new Uint8Array(n),v=new DataView(p.buffer),w=new Array(64);
  p.set(m);p[l]=128;v.setUint32(n-8,Math.floor(l/536870912));v.setUint32(n-4,(l<<3)>>>0);
  for(let o=0;o<n;o+=64){
    for(let i=0;i<16;i++)w[i]=v.getUint32(o+i*4);
    for(let i=16;i<64;i++){const q=w[i-15],r=w[i-2];
      w[i]=(w[i-16]+((q>>>7|q<<25)^(q>>>18|q<<14)^(q>>>3))+w[i-7]+((r>>>17|r<<15)^(r>>>19|r<<13)^(r>>>10)))|0}
    let [a,b,c,d,e,f,g,h]=H;
    for(let i=0;i<64;i++){
      const t1=(h+((e>>>6|e<<26)^(e>>>11|e<<21)^(e>>>25|e<<7))+((e&f)^(~e&g))+K[i]+w[i])|0,
      t2=(((a>>>2|a<<30)^(a>>>13|a<<19)^(a>>>22|a<<10))+((a&b)^(a&c)^(b&c)))|0;
      h=g;g=f;f=e;e=(d+t1)|0;d=c;c=b;b=a;a=(t1+t2)|0}
    [a,b,c,d,e,f,g,h].forEach((x,i)=>{H[i]=(H[i]+x)|0})}
  return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("");
}
async function sha(s){
  try{if(crypto.subtle)return [...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,"0")).join("")}catch(e){}
  return sha256(s);
}
/* запрос к хранилищу: при обрыве связи и ответах 5xx/429 повторяем до 3 раз */
async function net(url,opt){
  let last;
  for(let i=0;i<3;i++){
    try{
      const r=await fetch(url,opt);
      if(r.ok||(r.status<500&&r.status!==429&&r.status!==408))return r;
      last=r;
    }catch(e){last=e}
    if(i<2)await new Promise(ok=>setTimeout(ok,600*(i+1)));
  }
  if(last&&typeof last.status==="number")return last;
  throw last;
}
const rowUrl=id=>DB+"/"+NODE+"/"+encodeURIComponent(id)+".json";
const parseAll=j=>Object.entries(j&&typeof j==="object"?j:{}).map(([k,v])=>keep(v&&typeof v==="object"?{...v,id:v.id||k}:null)).filter(Boolean).sort((a,b)=>b.ts-a.ts);
const CKEY="bm-v12";
function cSet(url,txt){try{if(window.caches)caches.open(CKEY).then(c=>c.put(url,new Response(txt,{headers:{"content-type":"application/json"}}))).catch(()=>{})}catch(e){}}
async function cGet(url){try{if(!window.caches)return null;const c=await caches.open(CKEY),r=await c.match(url);return r?await r.text():null}catch(e){return null}}
async function readCached(){const t=await cGet(DB+"/"+NODE+".json");if(!t)return null;try{return parseAll(JSON.parse(t))}catch(e){return null}}
async function readAll(){
  const u=DB+"/"+NODE+".json",r=await net(u,{cache:"no-store"});
  if(!r.ok)throw new Error("GET "+r.status);
  const t=await r.text();cSet(u,t);
  return parseAll(JSON.parse(t));
}
async function readOne(id){
  const r=await net(rowUrl(id),{cache:"no-store"});
  if(!r.ok)throw new Error("GET "+r.status);
  return r.json();
}
async function saveOne(rec){
  const r=await net(rowUrl(rec.id),{method:"PUT",body:JSON.stringify(rec)});
  if(!r.ok)throw new Error("PUT "+r.status);
}
const photosUrl=id=>DB+"/"+PH+"/"+encodeURIComponent(id)+".json";
const dropPhotos=id=>net(photosUrl(id),{method:"DELETE"}).catch(()=>{});
async function dropOne(id){
  const r=await net(rowUrl(id),{method:"DELETE"});
  if(!r.ok)throw new Error("DELETE "+r.status);
  dropPhotos(id);
}
/* полные фото хранятся отдельно и грузятся только когда человек открывает снимок */
async function savePhotos(id,arr){
  const r=await net(photosUrl(id),{method:"PUT",body:JSON.stringify(arr)});
  if(!r.ok)throw new Error("PUT photos "+r.status);
}
async function readPhotos(id){
  const r=await net(photosUrl(id),{cache:"no-store"});
  if(!r.ok)return null;
  const j=await r.json();
  const a=Array.isArray(j)?j:(j&&typeof j==="object"?Object.values(j):[]);
  return a.map(p=>typeof p==="string"&&p.startsWith("data:image/jpeg;base64,")&&p.length<1200000?p:"").slice(0,3);
}
/* метка «база менялась»: страницы опрашивают только её и не качают все фото каждые 45 секунд */
async function touch(){try{await fetch(DB+"/"+LAST+".json",{method:"PUT",body:String(Date.now())})}catch(e){}}
function saveLocal(){try{localStorage.setItem("bm_ads",JSON.stringify(loc));return true}catch(e){return false}}
function showLoc(){ads=loc.map(a=>({...a,local:true}));render()}
let seen;
async function fetchAds(){
  try{
    const lp=net(DB+"/"+LAST+".json",{cache:"no-store"}).then(r=>r.ok?r.json():null).catch(()=>null);
    if(seen===undefined){
      /* первая загрузка: метку и объявления тянем одновременно, а не по очереди */
      const [v,list]=await Promise.all([lp,readAll()]);
      ads=list;window.gotAds=1;seen=v;setNote(false);render();return;
    }
    const v=await lp;
    if(v!==null&&v===seen)return;
    ads=await readAll();window.gotAds=1;seen=v;setNote(false);render()
  }catch(e){if(!window.gotAds)setNote(true)}
}
/* мгновенно показываем то, что видели в прошлый раз, пока грузится свежее */
async function showCache(){
  const c=await readCached();
  if(c&&c.length&&!window.gotAds){ads=c;render()}
}
function setNote(on){
  const n=$("#note");n.textContent="";if(!on)return;
  const d=document.createElement("div");d.className="note";
  d.textContent=REMOTE?"Не удалось загрузить объявления. Проверьте интернет и обновите страницу.":"Общая доска ещё не подключена: объявления сохраняются только в этом браузере.";
  n.append(d);
}

const PAGES=[["index.html","Главная","home"],["staff.html","Админы","staff"],["ads.html","Объявления","ads"],["buyout.html","Скупка","buyout"]];
const ICON={home:'<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',ads:'<path d="M4 6h16M4 12h16M4 18h10"/>',buyout:'<path d="M12 3v18M16 7h-5a3 3 0 0 0 0 6h2a3 3 0 0 1 0 6H7"/>',staff:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'};
function layout(p){
  const hd=document.getElementById("hdr"),ft=document.getElementById("ftr");
  if(hd)hd.innerHTML='<div class="top wrap"><div class="bw"><img src="logo.png" alt="Логотип"><div><a class="bn2" href="index.html">Black Market</a><div class="vs"><span>Всего: <b id="vTot">…</b></span><span class="on">Онлайн: <b id="vOn">…</b></span></div></div></div><a class="chip" href="index.html#server" title="Сменить сервер">Сервер:<b>'+(getSrv()||"все")+'</b></a><a class="btn tg" href="https://t.me/+uDWKd4z_j41kMDk6" target="_blank" rel="noopener noreferrer">Наш чат</a></div><div class="flag"></div>';
  if(ft)ft.innerHTML='<div class="wrap">Black Market · <a href="https://t.me/+uDWKd4z_j41kMDk6" target="_blank" rel="noopener noreferrer">Наш чат в Telegram</a></div>';
  let tb=document.getElementById("tabbar");
  if(!tb){tb=document.createElement("nav");tb.id="tabbar";tb.className="tabbar";tb.setAttribute("aria-label","Страницы");document.body.append(tb)}
  tb.innerHTML=PAGES.map(x=>'<a href="'+x[0]+'"'+(x[2]===p?' class="on" aria-current="page"':'')+'><svg viewBox="0 0 24 24" aria-hidden="true">'+ICON[x[2]]+'</svg><span>'+x[1]+'</span></a>').join("");
}

/* счётчики: всего посетителей (+1 один раз на устройство) и «сейчас на сайте» (сигнал каждые 30 сек) */
(function(){
  let id="";try{id=localStorage.getItem("bm_vid")||""}catch(e){}
  const fresh=!id;if(!id){id=uid();try{localStorage.setItem("bm_vid",id)}catch(e){}}
  if(fresh)setTimeout(()=>net(DB+"/stats/visits.json",{method:"PUT",body:JSON.stringify({".sv":{increment:1}})}).catch(()=>{}),3000);
  const beat=()=>{if(!document.hidden)net(DB+"/online/"+encodeURIComponent(id)+".json",{method:"PUT",body:JSON.stringify({".sv":"timestamp"})}).catch(()=>{})};
  setTimeout(beat,2500);setInterval(beat,30000);document.addEventListener("visibilitychange",beat);
})();

async function vis(){
  if(!document.getElementById("vTot"))return;
  try{
    const a=await net(DB+"/stats/visits.json",{cache:"no-store"}),b=await net(DB+"/online.json",{cache:"no-store"});
    if(!a.ok||!b.ok)throw 0;
    $("#vTot").textContent=Number(await a.json()||0).toLocaleString("ru-RU");
    const o=(await b.json())||{},now=Date.now(),e=Object.entries(o);
    $("#vOn").textContent=Math.max(1,e.filter(([k,v])=>now-Number(v)<90000).length);
    e.filter(([k,v])=>now-Number(v)>600000).slice(0,20).forEach(([k])=>net(DB+"/online/"+encodeURIComponent(k)+".json",{method:"DELETE"}).catch(()=>{}));
  }catch(x){const t=$("#vTot"),n=$("#vOn");if(t&&t.textContent==="…")t.textContent="—";if(n&&n.textContent==="…")n.textContent="—"}
}
setTimeout(vis,1500);setInterval(()=>{if(!document.hidden)vis()},60000);


/* ---------- зима: включается из админ-панели (#tehadmin → Оформление) ---------- */
(function(){
  let cur=false,snow=null;
  try{cur=localStorage.getItem("bm_winter")==="1"}catch(e){}
  function start(){
    if(snow||(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches))return;
    const cv=document.createElement("canvas");cv.id="snow";cv.setAttribute("aria-hidden","true");
    const ctx=cv.getContext&&cv.getContext("2d");if(!ctx)return;
    document.body.append(cv);
    /* слабые телефоны: меньше снежинок и в два раза меньше разрешение холста */
    const weak=(navigator.hardwareConcurrency||4)<=4||(navigator.deviceMemory||4)<=2,sc=weak?.5:.6;
    let W=0,H=0,fl=[],raf=0,last=0,prev=0,ema=16,n=0;
    const spr=[2,3,4.5,6].map(r=>{const c=document.createElement("canvas");c.width=c.height=Math.ceil(r*2+2);const x=c.getContext("2d"),m=c.width/2,g=x.createRadialGradient(m,m,0,m,m,r);g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(.6,"rgba(255,255,255,.85)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,c.width,c.height);return c});
    const mk=top=>({x:Math.random()*W,y:top?-12:Math.random()*H,s:Math.random()<.4?0:Math.random()<.6?1:Math.random()<.8?2:3,v:(18+Math.random()*26)*sc,a:Math.random()*6.28,w:.6+Math.random()*1.2,r:(4+Math.random()*10)*sc,o:.55+Math.random()*.45});
    function size(){W=Math.ceil(innerWidth*sc);H=Math.ceil(innerHeight*sc);cv.width=W;cv.height=H}
    function fill(k){while(fl.length<k)fl.push(mk(0));fl.length=k}
    size();fill(weak?38:85);
    function frame(t){
      raf=requestAnimationFrame(frame);
      const d=t-prev;prev=t;if(d>0&&d<500)ema=ema*.92+d*.08;
      if(document.hidden||document.body.classList.contains("admin-mode")||t-last<33)return;
      const dt=Math.min(.08,(t-last)/1000);last=t;
      ctx.clearRect(0,0,W,H);
      for(let i=0;i<fl.length;i++){
        const f=fl[i];f.y+=f.v*dt;f.a+=f.w*dt;
        if(f.y>H+12){f.y=-12;f.x=Math.random()*W}
        const s=spr[f.s];ctx.globalAlpha=f.o;ctx.drawImage(s,f.x+Math.sin(f.a)*f.r-s.width/2,f.y-s.height/2);
      }
      /* если телефон не тянет — сами уменьшаем снегопад, а в крайнем случае выключаем */
      if(++n>90){n=0;if(ema>42){if(fl.length>14)fill(Math.max(14,fl.length*.7|0));else stop()}}
    }
    let rt=0;const onr=()=>{clearTimeout(rt);rt=setTimeout(()=>{size();fl.forEach(f=>{f.x=Math.random()*W})},250)};
    addEventListener("resize",onr);
    snow={stop(){cancelAnimationFrame(raf);removeEventListener("resize",onr);cv.remove()}};
    function stop(){if(snow){snow.stop();snow=null}}
    raf=requestAnimationFrame(frame);
  }
  function stop(){if(snow){snow.stop();snow=null}}
  let tk=0;
  function later(f){const g=()=>window.requestIdleCallback?requestIdleCallback(f,{timeout:2500}):setTimeout(f,700);document.readyState==="complete"?g():addEventListener("load",g,{once:true})}
  function apply(v){document.documentElement.classList.toggle("winter",v);const my=++tk;if(v)later(()=>{if(my===tk)start()});else stop()}
  async function poll(){
    try{
      const r=await net(DB+"/settings/winter.json",{cache:"no-store"});if(!r.ok)return;
      const j=await r.json(),v=j===true||j==="1"||j===1;
      try{localStorage.setItem("bm_winter",v?"1":"0")}catch(e){}
      if(v!==cur){cur=v;apply(v)}
    }catch(e){}
  }
  apply(cur);setTimeout(poll,1500);
  setInterval(()=>{if(!document.hidden)poll()},90000);
})();

/* ---------- баннер «Установите приложение» ----------
   «Скачать» качает BR-MARKET.apk (лежит рядом с index.html), «Уже скачал» запоминает выбор и больше не показывает баннер.
   Не показываем: после «Уже скачал», внутри самого приложения (WebView), на iPhone/iPad (APK там не ставится), в панели #tehadmin. */
(function(){
  try{
    const KEY="bm_app_ok",APK="BR-MARKET.apk",ua=navigator.userAgent||"";
    let done=false;try{done=localStorage.getItem(KEY)==="1"}catch(e){}
    if(done||/; wv\)/.test(ua)||/iPhone|iPad|iPod/i.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1)||location.hash.toLowerCase()==="#tehadmin")return;
    const show=()=>{
      if(document.getElementById("appbn"))return;
      const b=document.createElement("div");
      b.id="appbn";b.className="appbn";b.setAttribute("role","region");b.setAttribute("aria-label","Установка приложения");
      b.innerHTML='<img class="appbn-i" src="logo.png" alt="" width="44" height="44"><div class="appbn-b"><strong>Чтобы не потерять нас</strong><p id="appbnT">Установите наше приложение — Black Market всегда будет под рукой.</p><div class="appbn-a"><a class="btn" id="appbnGo" href="'+APK+'" download>Скачать</a><button class="btn sec" id="appbnOk" type="button">Уже скачал</button></div></div>';
      document.body.append(b);
      b.querySelector("#appbnGo").addEventListener("click",()=>{b.querySelector("#appbnT").textContent="Файл скачивается. Откройте его и разрешите установку, если Android спросит. Потом нажмите «Уже скачал»."});
      b.querySelector("#appbnOk").addEventListener("click",()=>{try{localStorage.setItem(KEY,"1")}catch(e){}b.remove()});
    };
    const go=()=>setTimeout(show,1200);
    document.readyState==="complete"?go():addEventListener("load",go,{once:true});
  }catch(e){}
})();
